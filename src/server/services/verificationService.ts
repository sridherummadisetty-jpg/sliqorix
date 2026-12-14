import crypto from 'node:crypto';
import { execFile, spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import type {
  CheckSupportDescriptor,
  DrcVerificationSummary,
  ErcVerificationSummary,
  LvsVerificationSummary,
  PdkVerificationRuleDeck,
  PipelineDependencyStep,
  PowerIntegritySummary,
  VerificationCapabilitiesResponse,
  VerificationCheckId,
  VerificationConfig,
  VerificationExecutionResponse,
  VerificationJobStatusSnapshot,
  VerificationToolProbe,
  VerificationValidationResult,
} from '../../types/verification.ts';
import { parseRoutedDef, parseTechLefLayers } from '../../utils/routingParsers.ts';
import {
  parseAntennaVerification,
  parseAnyDrcReport,
  parseErcVerification,
  parseNetgenLvsReport,
  parsePowerIntegrityReport,
} from '../../utils/verificationParsers.ts';
import { WORKER_SANDBOX_POLICY } from './edaProbe.ts';
import { assertConfinedPath, sanitizeCompilerText } from './hdlSandbox.ts';

const execFileAsync = promisify(execFile);

const VERIFICATION_TIMEOUT_MS = 30_000;
const MAX_ARTIFACT_BYTES = 2 * 1024 * 1024;
const SAFE_ID_REGEX = /^[A-Za-z0-9_.-]{1,64}$/;
const SAFE_NET_REGEX = /^[A-Za-z_][A-Za-z0-9_$.[\]-]{0,47}$/;

export const EDUCATIONAL_SIGNOFF_DISCLAIMER =
  'Educational Physical Verification Readiness Only: Passing checks in VLSI Studio verifies layout rules supported by the configured open-source tools, and does NOT constitute foundry-certified manufacturing signoff for GDSII/OASIS tapeout.';

const VERIFICATION_SETUP_INSTRUCTIONS = [
  'Install open-source physical verification tools on the worker host: Magic VLSI (DRC + SPICE extraction), KLayout (DRC), Netgen (LVS), and OpenROAD/OpenSTA (antenna, ERC, PSM power grid).',
  'Install the SkyWater SKY130A PDK via open_pdks (volare) and set PDK_ROOT (e.g., /usr/share/pdk) so sky130A.magicrc, sky130A_mr.drc, sky130A_setup.tcl, LEF, and Liberty decks are available.',
  'Alternatively, upload genuine routed DEF and real tool reports (.rpt, .drc, .lyrdb, Netgen LVS .out, OpenSTA ERC, OpenROAD PSM) via Import Verification Artifacts to inspect actual violations linked to layout coordinates.',
];

interface ActiveVerificationJob {
  child: ChildProcess | null;
  stopped: boolean;
  snapshot: VerificationJobStatusSnapshot;
}

const verificationJobs = new Map<string, ActiveVerificationJob>();

export function getVerificationJobStatus(jobId: string): VerificationJobStatusSnapshot | null {
  return verificationJobs.get(jobId)?.snapshot ?? null;
}

export function stopSandboxedVerificationJob(jobId: string): boolean {
  const entry = verificationJobs.get(jobId);
  if (!entry) return false;
  entry.stopped = true;
  entry.snapshot = {
    ...entry.snapshot,
    status: 'stopped',
    activeStep: 'Stopped by user request',
    finishedAt: new Date().toISOString(),
  };
  if (entry.child) {
    try {
      entry.child.kill('SIGTERM');
      const childRef = entry.child;
      setTimeout(() => {
        if (!childRef.killed) {
          try {
            childRef.kill('SIGKILL');
          } catch {
            // Already exited
          }
        }
      }, 250);
    } catch {
      // Ignore exit race
    }
  }
  return true;
}

async function probeBinary(binary: string): Promise<string | null> {
  try {
    const { stdout } = await execFileAsync('which', [binary], { timeout: 1500 });
    const resolved = stdout.trim();
    return resolved.length > 0 ? resolved : null;
  } catch {
    return null;
  }
}

async function probeVersion(binaryPath: string, args: string[]): Promise<string | null> {
  try {
    const { stdout, stderr } = await execFileAsync(binaryPath, args, {
      timeout: 2000,
      env: { PATH: '/usr/bin:/bin:/usr/local/bin', LC_ALL: 'C' },
    });
    const firstLine = `${stdout}\n${stderr}`
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l.length > 0);
    return firstLine ? firstLine.slice(0, 96) : null;
  } catch {
    return null;
  }
}

function findFirstExisting(paths: string[]): string | null {
  for (const candidate of paths) {
    if (candidate && fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function probeSky130VerificationPdk(): PdkVerificationRuleDeck {
  const envRoot = process.env['PDK_ROOT'] ? path.join(process.env['PDK_ROOT'], 'sky130A') : '';
  const rootPath = findFirstExisting([
    envRoot,
    '/usr/share/pdk/sky130A',
    '/opt/pdk/sky130A',
    '/pdk/sky130A',
  ]);

  if (!rootPath) {
    return {
      pdkId: 'sky130A',
      pdkName: 'SkyWater SKY130A (sky130_fd_sc_hd)',
      pdkVersion: 'not-installed',
      installed: false,
      rootPath: null,
      techLefPath: null,
      stdCellLefPath: null,
      libertyPath: null,
      magicRcPath: null,
      magicTechPath: null,
      klayoutDrcDeckPath: null,
      netgenSetupPath: null,
      missingFiles: [
        'sky130A.magicrc (Magic PDK startup)',
        'sky130A.tech (Magic DRC & extraction techfile)',
        'sky130A_mr.drc (KLayout DRC rule deck)',
        'sky130A_setup.tcl (Netgen LVS setup deck)',
        'sky130_fd_sc_hd.tlef / .lef (LEF technology & cells)',
        'sky130_fd_sc_hd__tt_025C_1v80.lib (Liberty timing & power library)',
      ],
    };
  }

  const techLefPath = findFirstExisting([
    path.join(rootPath, 'libs.ref/sky130_fd_sc_hd/techlef/sky130_fd_sc_hd__nom.tlef'),
    path.join(rootPath, 'libs.ref/sky130_fd_sc_hd/techlef/sky130_fd_sc_hd.tlef'),
  ]);
  const stdCellLefPath = findFirstExisting([
    path.join(rootPath, 'libs.ref/sky130_fd_sc_hd/lef/sky130_fd_sc_hd.lef'),
  ]);
  const libertyPath = findFirstExisting([
    path.join(rootPath, 'libs.ref/sky130_fd_sc_hd/lib/sky130_fd_sc_hd__tt_025C_1v80.lib'),
  ]);
  const magicRcPath = findFirstExisting([
    path.join(rootPath, 'libs.tech/magic/sky130A.magicrc'),
  ]);
  const magicTechPath = findFirstExisting([
    path.join(rootPath, 'libs.tech/magic/sky130A.tech'),
  ]);
  const klayoutDrcDeckPath = findFirstExisting([
    path.join(rootPath, 'libs.tech/klayout/drc/sky130A_mr.drc'),
    path.join(rootPath, 'libs.tech/klayout/sky130A.lydrc'),
  ]);
  const netgenSetupPath = findFirstExisting([
    path.join(rootPath, 'libs.tech/netgen/sky130A_setup.tcl'),
  ]);

  const missingFiles: string[] = [];
  if (!magicRcPath) missingFiles.push('sky130A.magicrc');
  if (!magicTechPath) missingFiles.push('sky130A.tech');
  if (!klayoutDrcDeckPath) missingFiles.push('sky130A_mr.drc');
  if (!netgenSetupPath) missingFiles.push('sky130A_setup.tcl');
  if (!techLefPath) missingFiles.push('sky130_fd_sc_hd.tlef');
  if (!stdCellLefPath) missingFiles.push('sky130_fd_sc_hd.lef');
  if (!libertyPath) missingFiles.push('sky130_fd_sc_hd__tt_025C_1v80.lib');

  let pdkVersion = 'sky130A';
  const sourcesPath = path.join(rootPath, 'SOURCES');
  if (fs.existsSync(sourcesPath)) {
    try {
      const first = fs.readFileSync(sourcesPath, 'utf8').split(/\r?\n/)[0]?.trim();
      if (first) pdkVersion = first.slice(0, 64);
    } catch {
      // Ignore read error
    }
  }

  return {
    pdkId: 'sky130A',
    pdkName: 'SkyWater SKY130A (sky130_fd_sc_hd)',
    pdkVersion,
    installed: Boolean(techLefPath && stdCellLefPath),
    rootPath,
    techLefPath,
    stdCellLefPath,
    libertyPath,
    magicRcPath,
    magicTechPath,
    klayoutDrcDeckPath,
    netgenSetupPath,
    missingFiles,
  };
}

export async function inspectVerificationCapabilities(): Promise<VerificationCapabilitiesResponse> {
  const [magicPath, klayoutPath, netgenPath, openroadPath, staPath] = await Promise.all([
    probeBinary('magic'),
    probeBinary('klayout'),
    probeBinary('netgen'),
    probeBinary('openroad'),
    probeBinary('sta'),
  ]);

  const [magicVer, klayoutVer, netgenVer, openroadVer, staVer] = await Promise.all([
    magicPath ? probeVersion(magicPath, ['--version']) : Promise.resolve(null),
    klayoutPath ? probeVersion(klayoutPath, ['-v']) : Promise.resolve(null),
    netgenPath ? probeVersion(netgenPath, ['-version']) : Promise.resolve(null),
    openroadPath ? probeVersion(openroadPath, ['-version']) : Promise.resolve(null),
    staPath ? probeVersion(staPath, ['-version']) : Promise.resolve(null),
  ]);

  const tools: VerificationToolProbe[] = [
    {
      id: 'magic',
      name: 'Magic VLSI',
      binary: 'magic',
      installed: magicPath !== null,
      path: magicPath,
      version: magicVer,
      supportedChecks: ['drc', 'antenna'],
    },
    {
      id: 'klayout',
      name: 'KLayout DRC',
      binary: 'klayout',
      installed: klayoutPath !== null,
      path: klayoutPath,
      version: klayoutVer,
      supportedChecks: ['drc'],
    },
    {
      id: 'netgen',
      name: 'Netgen LVS',
      binary: 'netgen',
      installed: netgenPath !== null,
      path: netgenPath,
      version: netgenVer,
      supportedChecks: ['lvs'],
    },
    {
      id: 'openroad',
      name: 'OpenROAD',
      binary: 'openroad',
      installed: openroadPath !== null,
      path: openroadPath,
      version: openroadVer,
      supportedChecks: ['drc', 'antenna', 'erc', 'powerIntegrity'],
    },
    {
      id: 'opensta',
      name: 'OpenSTA',
      binary: 'sta',
      installed: staPath !== null,
      path: staPath,
      version: staVer,
      supportedChecks: ['erc'],
    },
  ];

  const sky130 = probeSky130VerificationPdk();
  const availablePdks = [sky130];

  const drcSupported = Boolean(
    (magicPath && sky130.magicRcPath && sky130.magicTechPath) ||
      (klayoutPath && sky130.klayoutDrcDeckPath) ||
      (openroadPath && sky130.techLefPath && sky130.stdCellLefPath),
  );
  const drcEngine =
    magicPath && sky130.magicRcPath
      ? 'Magic VLSI'
      : klayoutPath && sky130.klayoutDrcDeckPath
        ? 'KLayout'
        : openroadPath && sky130.techLefPath
          ? 'OpenROAD'
          : null;

  const lvsSupported = Boolean(
    magicPath && netgenPath && sky130.magicRcPath && sky130.netgenSetupPath,
  );
  const antennaSupported = Boolean(
    (openroadPath && sky130.techLefPath && sky130.stdCellLefPath) ||
      (magicPath && sky130.magicRcPath),
  );
  const ercSupported = Boolean(
    (openroadPath || staPath) && sky130.libertyPath,
  );
  const piSupported = Boolean(
    openroadPath && sky130.techLefPath && sky130.stdCellLefPath && sky130.libertyPath,
  );

  const checkSupport: CheckSupportDescriptor[] = [
    {
      checkId: 'drc',
      label: 'Design Rule Check (DRC)',
      supportedOnHost: drcSupported,
      engine: drcEngine,
      reasonIfUnsupported: drcSupported
        ? null
        : 'Requires Magic + sky130A.magicrc/tech, KLayout + sky130A_mr.drc, or OpenROAD + SKY130A LEF files on the worker host.',
    },
    {
      checkId: 'lvs',
      label: 'Layout Versus Schematic (LVS)',
      supportedOnHost: lvsSupported,
      engine: lvsSupported ? 'Magic Extractor + Netgen LVS' : null,
      reasonIfUnsupported: lvsSupported
        ? null
        : 'Requires Magic (for layout SPICE extraction), Netgen (for netlist comparison), SKY130A setup deck (sky130A_setup.tcl), and a reference gate/SPICE netlist.',
    },
    {
      checkId: 'antenna',
      label: 'Antenna Rule Checking',
      supportedOnHost: antennaSupported,
      engine: openroadPath ? 'OpenROAD Antenna Checker' : magicPath ? 'Magic Antenna' : null,
      reasonIfUnsupported: antennaSupported
        ? null
        : 'Requires OpenROAD with PDK LEF antenna ratios or Magic with SKY130A techfile.',
    },
    {
      checkId: 'erc',
      label: 'Electrical Rule Checking (ERC)',
      supportedOnHost: ercSupported,
      engine: openroadPath ? 'OpenROAD / OpenSTA' : staPath ? 'OpenSTA' : null,
      reasonIfUnsupported: ercSupported
        ? null
        : 'Electrical slew/capacitance/fanout checks require OpenSTA/OpenROAD and SKY130A Liberty files. Structural DEF connectivity checks can still audit uploaded routed DEF files.',
    },
    {
      checkId: 'powerIntegrity',
      label: 'Power Integrity (IR-Drop / EM)',
      supportedOnHost: piSupported,
      engine: piSupported ? 'OpenROAD PSM' : null,
      reasonIfUnsupported: piSupported
        ? null
        : 'Requires OpenROAD PSM, SKY130A LEF + Liberty power models, routed PDN specialnets, and operating voltage/corner settings.',
    },
  ];

  const missingTools = tools
    .filter((t) => !t.installed)
    .map((t) => `${t.name} (${t.binary})`);

  return {
    checkedAt: new Date().toISOString(),
    tools,
    availablePdks,
    supportedPdkInstalled: sky130.installed,
    checkSupport,
    missingTools,
    setupInstructions: VERIFICATION_SETUP_INSTRUCTIONS,
    signoffDisclaimer: EDUCATIONAL_SIGNOFF_DISCLAIMER,
    sandboxPolicy: WORKER_SANDBOX_POLICY,
  };
}

export interface ValidatedVerificationJobPayload {
  jobId: string;
  projectId: number | null;
  projectTitle: string;
  topModule: string;
  sourceRevision: string;
  synthesisRunId: string;
  floorplanRunId: string;
  placementRunId: string;
  ctsRunId: string;
  routingRunId: string;
  parentVerificationRunId: string | null;
  config: VerificationConfig;
  routedDefContent: string;
  referenceNetlistContent: string;
  sdcContent: string;
  techLefOverrideContent: string | null;
}

export function validateVerificationJobPayload(
  rawBody: unknown,
): { ok: true; data: ValidatedVerificationJobPayload } | { ok: false; error: string } {
  if (!rawBody || typeof rawBody !== 'object') {
    return { ok: false, error: 'Invalid request body. Expected JSON object.' };
  }

  const body = rawBody as Record<string, unknown>;
  const rawConfig = (body.config && typeof body.config === 'object'
    ? (body.config as Record<string, unknown>)
    : {}) as Record<string, unknown>;

  const sanitizeId = (val: unknown, fallback: string): string => {
    if (typeof val !== 'string') return fallback;
    const trimmed = val.trim();
    return SAFE_ID_REGEX.test(trimmed) ? trimmed : '';
  };

  const jobId = sanitizeId(body.jobId, `ver-${crypto.randomBytes(6).toString('hex')}`);
  if (!jobId) return { ok: false, error: 'Invalid jobId format.' };

  const topModule = sanitizeId(body.topModule, '');
  if (!topModule) return { ok: false, error: 'A valid topModule identifier is required.' };

  const synthesisRunId = sanitizeId(body.synthesisRunId, 'synth-unlinked');
  const floorplanRunId = sanitizeId(body.floorplanRunId, 'fp-unlinked');
  const placementRunId = sanitizeId(body.placementRunId, 'place-unlinked');
  const ctsRunId = sanitizeId(body.ctsRunId, 'cts-unlinked');
  const routingRunId = sanitizeId(body.routingRunId, '');
  const sourceRevision = sanitizeId(body.sourceRevision, 'rev-local');
  const parentVerificationRunId =
    typeof body.parentVerificationRunId === 'string' && body.parentVerificationRunId.trim()
      ? sanitizeId(body.parentVerificationRunId, '')
      : null;

  if (!synthesisRunId || !floorplanRunId || !placementRunId || !ctsRunId) {
    return { ok: false, error: 'Upstream physical design run IDs contain invalid characters.' };
  }
  if (!routingRunId) {
    return {
      ok: false,
      error: 'A valid Stage 6.11 source routingRunId is required before physical verification.',
    };
  }

  const pdkId = sanitizeId(rawConfig.pdkId, 'sky130A');
  if (!pdkId) return { ok: false, error: 'Invalid PDK identifier.' };

  const rawEngine = rawConfig.drcEngine;
  const drcEngine: VerificationConfig['drcEngine'] =
    rawEngine === 'magic' || rawEngine === 'klayout' || rawEngine === 'openroad'
      ? rawEngine
      : 'auto';

  const powerNetName =
    typeof rawConfig.powerNetName === 'string' && SAFE_NET_REGEX.test(rawConfig.powerNetName.trim())
      ? rawConfig.powerNetName.trim()
      : 'VPWR';
  const groundNetName =
    typeof rawConfig.groundNetName === 'string' && SAFE_NET_REGEX.test(rawConfig.groundNetName.trim())
      ? rawConfig.groundNetName.trim()
      : 'VGND';

  let nominalVoltageV: number | null = null;
  if (rawConfig.nominalVoltageV !== undefined && rawConfig.nominalVoltageV !== null && rawConfig.nominalVoltageV !== '') {
    const v = Number(rawConfig.nominalVoltageV);
    if (!Number.isFinite(v) || v < 0.3 || v > 5.5) {
      return { ok: false, error: 'nominalVoltageV must be between 0.3 V and 5.5 V.' };
    }
    nominalVoltageV = v;
  }

  let operatingTempC: number | null = null;
  if (rawConfig.operatingTempC !== undefined && rawConfig.operatingTempC !== null && rawConfig.operatingTempC !== '') {
    const t = Number(rawConfig.operatingTempC);
    if (!Number.isFinite(t) || t < -40 || t > 150) {
      return { ok: false, error: 'operatingTempC must be between -40 °C and 150 °C.' };
    }
    operatingTempC = t;
  }

  const routedDefContent = typeof body.routedDefContent === 'string' ? body.routedDefContent : '';
  if (Buffer.byteLength(routedDefContent, 'utf8') > MAX_ARTIFACT_BYTES) {
    return { ok: false, error: 'Routed DEF file exceeds 2 MB sandbox limit.' };
  }

  const referenceNetlistContent =
    typeof body.referenceNetlistContent === 'string' ? body.referenceNetlistContent : '';
  if (Buffer.byteLength(referenceNetlistContent, 'utf8') > MAX_ARTIFACT_BYTES) {
    return { ok: false, error: 'Reference netlist exceeds 2 MB sandbox limit.' };
  }

  const sdcContent = typeof body.sdcContent === 'string' ? body.sdcContent : '';
  if (Buffer.byteLength(sdcContent, 'utf8') > 128 * 1024) {
    return { ok: false, error: 'SDC constraints file exceeds 128 KB limit.' };
  }

  const techLefOverrideContent =
    typeof body.techLefOverrideContent === 'string' && body.techLefOverrideContent.trim()
      ? body.techLefOverrideContent
      : null;
  if (techLefOverrideContent && Buffer.byteLength(techLefOverrideContent, 'utf8') > MAX_ARTIFACT_BYTES) {
    return { ok: false, error: 'Technology LEF override exceeds 2 MB limit.' };
  }

  const projectId =
    typeof body.projectId === 'number' && Number.isInteger(body.projectId) && body.projectId > 0
      ? body.projectId
      : null;
  const projectTitle =
    typeof body.projectTitle === 'string' ? body.projectTitle.trim().slice(0, 120) : topModule;

  return {
    ok: true,
    data: {
      jobId,
      projectId,
      projectTitle,
      topModule,
      sourceRevision,
      synthesisRunId,
      floorplanRunId,
      placementRunId,
      ctsRunId,
      routingRunId,
      parentVerificationRunId,
      config: {
        pdkId,
        drcEngine,
        runDrc: rawConfig.runDrc !== false,
        runLvs: Boolean(rawConfig.runLvs),
        runAntenna: rawConfig.runAntenna !== false,
        runErc: rawConfig.runErc !== false,
        runPowerIntegrity: Boolean(rawConfig.runPowerIntegrity),
        nominalVoltageV,
        operatingTempC,
        powerNetName,
        groundNetName,
      },
      routedDefContent,
      referenceNetlistContent,
      sdcContent,
      techLefOverrideContent,
    },
  };
}

export function buildPipelineSteps(params: {
  synthesisRunId: string;
  floorplanRunId: string;
  placementRunId: string;
  ctsRunId: string;
  routingRunId: string;
  verificationRunId: string | null;
  hasValidRoutedDef: boolean;
  verificationDone: boolean;
}): PipelineDependencyStep[] {
  const isLinked = (id: string) => Boolean(id && !id.includes('unlinked'));
  return [
    {
      id: 'rtl',
      label: 'RTL',
      status: 'completed',
      runId: null,
      routePath: '/hdl-studio',
      detail: 'Verilog HDL source in workspace',
    },
    {
      id: 'synthesis',
      label: 'Synthesis',
      status: isLinked(params.synthesisRunId) ? 'completed' : 'incomplete',
      runId: isLinked(params.synthesisRunId) ? params.synthesisRunId : null,
      routePath: '/synthesis/rtl-synthesis',
      detail: isLinked(params.synthesisRunId)
        ? `Linked run ${params.synthesisRunId}`
        : 'Synthesized gate-level netlist not linked',
    },
    {
      id: 'floorplan',
      label: 'Floorplanning',
      status: isLinked(params.floorplanRunId) ? 'completed' : 'incomplete',
      runId: isLinked(params.floorplanRunId) ? params.floorplanRunId : null,
      routePath: '/physical-design',
      detail: isLinked(params.floorplanRunId)
        ? `Linked run ${params.floorplanRunId}`
        : 'Floorplan run not linked',
    },
    {
      id: 'placement',
      label: 'Placement',
      status: isLinked(params.placementRunId) ? 'completed' : 'incomplete',
      runId: isLinked(params.placementRunId) ? params.placementRunId : null,
      routePath: '/physical-design/placement',
      detail: isLinked(params.placementRunId)
        ? `Linked run ${params.placementRunId}`
        : 'Standard-cell placement not linked',
    },
    {
      id: 'cts',
      label: 'CTS',
      status: isLinked(params.ctsRunId) ? 'completed' : 'incomplete',
      runId: isLinked(params.ctsRunId) ? params.ctsRunId : null,
      routePath: '/physical-design/clock-tree-synthesis',
      detail: isLinked(params.ctsRunId)
        ? `Linked run ${params.ctsRunId}`
        : 'Clock tree synthesis not linked',
    },
    {
      id: 'routing',
      label: 'Routing',
      status: params.hasValidRoutedDef ? 'completed' : 'incomplete',
      runId: params.routingRunId || null,
      routePath: '/physical-design/routing',
      detail: params.hasValidRoutedDef
        ? `Routed DEF attached (${params.routingRunId})`
        : 'Missing Stage 6.11 routed DEF layout artifact',
    },
    {
      id: 'verification',
      label: 'Physical Verification',
      status: params.verificationDone ? 'completed' : 'active',
      runId: params.verificationRunId,
      routePath: '/physical-design/verification',
      detail: params.verificationDone
        ? `Verification run ${params.verificationRunId}`
        : 'Ready for dependency validation & verification',
    },
  ];
}

export async function validateVerificationInputs(
  payload: ValidatedVerificationJobPayload,
): Promise<VerificationValidationResult> {
  const caps = await inspectVerificationCapabilities();
  const errors: string[] = [];
  const warnings: string[] = [];
  const blockers: string[] = [];
  const missingDependencies: string[] = [];

  const pdk = caps.availablePdks.find((p) => p.pdkId === payload.config.pdkId);
  if (!pdk) {
    errors.push(`Unsupported PDK "${payload.config.pdkId}". Supported PDK: sky130A.`);
    missingDependencies.push(`PDK ${payload.config.pdkId}`);
  } else if (!pdk.installed) {
    blockers.push(
      `PDK "${pdk.pdkName}" rule decks are not installed on this server (${pdk.missingFiles.join(', ')}).`,
    );
    missingDependencies.push(...pdk.missingFiles);
  }

  let hasValidRoutedDef = false;
  if (!payload.routedDefContent.trim()) {
    errors.push(
      'Missing routed DEF artifact from Stage 6.11. Select a routed Stage 6.11 run or upload a valid routed .def file.',
    );
    missingDependencies.push('Stage 6.11 routed DEF layout (.def)');
  } else {
    const techLayers = payload.techLefOverrideContent
      ? parseTechLefLayers(payload.techLefOverrideContent)
      : [];
    const parsedDef = parseRoutedDef(payload.routedDefContent, techLayers);
    if (!parsedDef.ok) {
      errors.push(`Routed DEF validation failed: ${parsedDef.error}`);
    } else if (parsedDef.layout.components.length === 0) {
      errors.push('Routed DEF contains zero placed COMPONENTS.');
    } else if (parsedDef.layout.segments.length === 0) {
      errors.push(
        'Input DEF contains zero routed wire segments (+ ROUTED). Complete Stage 6.11 detailed routing before running physical verification.',
      );
    } else {
      hasValidRoutedDef = true;
      if (parsedDef.layout.stats.unroutedNets > 0) {
        warnings.push(
          `Routed DEF has ${parsedDef.layout.stats.unroutedNets} unrouted net(s); ERC and LVS will flag open connections.`,
        );
      }
    }
  }

  const checkMap = new Map(caps.checkSupport.map((c) => [c.checkId, c]));

  if (payload.config.runDrc) {
    const drcCap = checkMap.get('drc');
    if (!drcCap?.supportedOnHost) {
      blockers.push(`DRC unavailable on host: ${drcCap?.reasonIfUnsupported}`);
      missingDependencies.push('DRC tool & rule deck (Magic/KLayout/OpenROAD + SKY130A)');
    }
  }
  if (payload.config.runLvs) {
    if (!payload.referenceNetlistContent.trim()) {
      errors.push(
        'LVS requires a reference gate-level Verilog or SPICE netlist from Stage 6.7 synthesis.',
      );
      missingDependencies.push('Reference netlist (.v / .spice) for LVS');
    }
    const lvsCap = checkMap.get('lvs');
    if (!lvsCap?.supportedOnHost) {
      blockers.push(`LVS unavailable on host: ${lvsCap?.reasonIfUnsupported}`);
      missingDependencies.push('Magic + Netgen + sky130A_setup.tcl');
    }
  }
  if (payload.config.runAntenna && !checkMap.get('antenna')?.supportedOnHost) {
    warnings.push(`Antenna check unavailable on host: ${checkMap.get('antenna')?.reasonIfUnsupported}`);
  }
  if (payload.config.runErc && !checkMap.get('erc')?.supportedOnHost) {
    warnings.push(`Electrical OpenSTA ERC unavailable on host: ${checkMap.get('erc')?.reasonIfUnsupported}`);
  }
  if (payload.config.runPowerIntegrity && !checkMap.get('powerIntegrity')?.supportedOnHost) {
    warnings.push(`Power Integrity unavailable on host: ${checkMap.get('powerIntegrity')?.reasonIfUnsupported}`);
  }

  const stagePipeline = buildPipelineSteps({
    synthesisRunId: payload.synthesisRunId,
    floorplanRunId: payload.floorplanRunId,
    placementRunId: payload.placementRunId,
    ctsRunId: payload.ctsRunId,
    routingRunId: payload.routingRunId,
    verificationRunId: null,
    hasValidRoutedDef,
    verificationDone: false,
  });

  return {
    valid: errors.length === 0,
    canExecuteOnHost: errors.length === 0 && blockers.length === 0,
    errors,
    warnings,
    blockers,
    missingDependencies: Array.from(new Set(missingDependencies)),
    stagePipeline,
  };
}

function makeEmptyDrc(status: DrcVerificationSummary['status'], reason: string): DrcVerificationSummary {
  return {
    status,
    engine: null,
    ruleDeckRef: null,
    violationCount: 0,
    errorCount: 0,
    warningCount: 0,
    violations: [],
    reasonIfNotRun: reason,
    sourceReportRef: null,
    isFoundrySignoff: false,
  };
}

function makeEmptyLvs(
  status: LvsVerificationSummary['status'],
  refProvided: boolean,
  reason: string,
): LvsVerificationSummary {
  return {
    status,
    engine: null,
    referenceNetlistProvided: refProvided,
    layoutNetlistExtracted: false,
    circuitsMatched: null,
    discrepancyCount: 0,
    discrepancies: [],
    reasonIfNotRun: reason,
    sourceReportRef: null,
    rawExcerpt: null,
  };
}

function runToolSubprocess(
  jobId: string,
  binaryPath: string,
  args: string[],
  cwd: string,
): Promise<{ exitCode: number | null; stdout: string; stderr: string; timedOut: boolean; stopped: boolean }> {
  return new Promise((resolve) => {
    const child = spawn(binaryPath, args, {
      cwd,
      shell: false,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        PATH: '/usr/bin:/bin:/usr/local/bin',
        HOME: cwd,
        TMPDIR: cwd,
        LC_ALL: 'C',
      },
    });

    const job = verificationJobs.get(jobId);
    if (job) job.child = child;

    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      try {
        child.kill('SIGTERM');
        setTimeout(() => {
          if (!child.killed) child.kill('SIGKILL');
        }, 300);
      } catch {
        // Ignore
      }
    }, VERIFICATION_TIMEOUT_MS);

    child.stdout?.on('data', (chunk: Buffer) => {
      if (stdout.length < 256 * 1024) stdout += chunk.toString('utf8');
    });
    child.stderr?.on('data', (chunk: Buffer) => {
      if (stderr.length < 128 * 1024) stderr += chunk.toString('utf8');
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      const stopped = Boolean(verificationJobs.get(jobId)?.stopped);
      resolve({ exitCode: code, stdout, stderr, timedOut, stopped });
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({
        exitCode: -1,
        stdout,
        stderr: `${stderr}\n${err.message}`,
        timedOut,
        stopped: false,
      });
    });
  });
}

/**
 * Executes sandboxed physical verification using real installed EDA verification tools.
 * Fails closed (`status: 'unavailable'`) with zero fabricated reports when required binaries
 * or PDK rule decks are missing.
 */
export async function runSandboxedVerification(
  payload: ValidatedVerificationJobPayload,
): Promise<VerificationExecutionResponse> {
  const startedAtMs = Date.now();
  const createdAt = new Date().toISOString();
  const verificationRunId = payload.jobId;

  const caps = await inspectVerificationCapabilities();
  const validation = await validateVerificationInputs(payload);
  const pdk = caps.availablePdks.find((p) => p.pdkId === payload.config.pdkId) ?? caps.availablePdks[0];

  const techLayers = payload.techLefOverrideContent
    ? parseTechLefLayers(payload.techLefOverrideContent)
    : [];
  const parsedDef = payload.routedDefContent.trim()
    ? parseRoutedDef(payload.routedDefContent, techLayers)
    : null;
  const layout = parsedDef && parsedDef.ok ? parsedDef.layout : null;

  const toolVersions: Record<string, string> = {};
  for (const t of caps.tools) {
    if (t.installed) toolVersions[t.name] = t.version ?? 'installed';
  }

  const checksNotSupported: { checkId: VerificationCheckId; reason: string }[] = [];
  for (const c of caps.checkSupport) {
    if (!c.supportedOnHost && c.reasonIfUnsupported) {
      checksNotSupported.push({ checkId: c.checkId, reason: c.reasonIfUnsupported });
    }
  }

  // If prerequisites failed OR host cannot execute any requested EDA verification tool, fail closed cleanly.
  if (!validation.valid || !validation.canExecuteOnHost) {
    const reasonText =
      validation.errors.length > 0
        ? validation.errors.join(' ')
        : validation.blockers.join(' ');

    verificationJobs.set(verificationRunId, {
      child: null,
      stopped: false,
      snapshot: {
        jobId: verificationRunId,
        status: 'unavailable',
        activeStep: 'Blocked by missing dependencies',
        startedAt: createdAt,
        finishedAt: new Date().toISOString(),
        error: reasonText,
      },
    });

    return {
      available: false,
      status: 'unavailable',
      readinessVerdict: 'blocked',
      jobId: verificationRunId,
      durationMs: Date.now() - startedAtMs,
      lineage: {
        projectId: payload.projectId,
        projectTitle: payload.projectTitle,
        topModule: payload.topModule,
        sourceRevision: payload.sourceRevision,
        synthesisRunId: payload.synthesisRunId,
        floorplanRunId: payload.floorplanRunId,
        placementRunId: payload.placementRunId,
        ctsRunId: payload.ctsRunId,
        routingRunId: payload.routingRunId,
        verificationRunId,
        parentVerificationRunId: payload.parentVerificationRunId,
        pdkId: payload.config.pdkId,
        pdkVersion: pdk?.pdkVersion ?? 'not-installed',
        toolVersions,
        createdAt,
        stale: false,
        staleReason: null,
      },
      config: payload.config,
      stagePipeline: validation.stagePipeline,
      checksExecuted: [],
      checksNotSupported,
      drc: makeEmptyDrc(
        'blocked',
        validation.errors[0] ?? validation.blockers[0] ?? 'DRC engine or PDK rule deck unavailable.',
      ),
      lvs: makeEmptyLvs(
        'blocked',
        Boolean(payload.referenceNetlistContent.trim()),
        caps.checkSupport.find((c) => c.checkId === 'lvs')?.reasonIfUnsupported ??
          'LVS tools or reference netlist unavailable.',
      ),
      antenna: {
        status: 'blocked',
        engine: null,
        violationCount: 0,
        violations: [],
        repairSuggestions: [],
        reasonIfNotRun:
          caps.checkSupport.find((c) => c.checkId === 'antenna')?.reasonIfUnsupported ??
          'Antenna checker unavailable.',
        sourceReportRef: null,
      },
      erc: {
        status: 'blocked',
        engines: [],
        violationCount: 0,
        warningCount: 0,
        items: [],
        reasonIfNotRun:
          caps.checkSupport.find((c) => c.checkId === 'erc')?.reasonIfUnsupported ??
          'ERC engine unavailable.',
        sourceReportRef: null,
      },
      powerIntegrity: parsePowerIntegrityReport(
        '',
        layout,
        payload.config.nominalVoltageV,
        payload.config.powerNetName,
        payload.config.groundNetName,
      ),
      layout,
      errorCount: validation.errors.length,
      warningCount: validation.warnings.length,
      missingTools: caps.missingTools,
      missingRuleDecks: pdk?.missingFiles ?? [],
      setupInstructions: caps.setupInstructions,
      systemMessage:
        validation.errors.length > 0
          ? `Verification prevented: ${validation.errors[0]}`
          : `Physical verification cannot execute on this server because required EDA verification tools or PDK rule decks are missing. No results were fabricated.`,
      signoffDisclaimer: EDUCATIONAL_SIGNOFF_DISCLAIMER,
      rawLog: [
        `[VLSI Studio Physical Verification] Job ${verificationRunId}`,
        ...validation.errors.map((e) => `[ERROR] ${e}`),
        ...validation.blockers.map((b) => `[BLOCKED] ${b}`),
        ...validation.warnings.map((w) => `[WARNING] ${w}`),
      ].join('\n'),
      reportReferences: [],
    };
  }

  // Ephemeral sandbox execution path when real tools & PDK decks ARE installed on the host
  const sandboxDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vlsi-verify-'));
  verificationJobs.set(verificationRunId, {
    child: null,
    stopped: false,
    snapshot: {
      jobId: verificationRunId,
      status: 'running',
      activeStep: 'Preparing sandboxed layout artifacts',
      startedAt: createdAt,
      finishedAt: null,
      error: null,
    },
  });

  try {
    const defPath = assertConfinedPath(sandboxDir, 'routed.def');
    fs.writeFileSync(defPath, payload.routedDefContent, 'utf8');

    const refNetlistPath = assertConfinedPath(sandboxDir, 'reference.v');
    if (payload.referenceNetlistContent.trim()) {
      fs.writeFileSync(refNetlistPath, payload.referenceNetlistContent, 'utf8');
    }

    const sdcPath = assertConfinedPath(sandboxDir, 'constraints.sdc');
    if (payload.sdcContent.trim()) {
      fs.writeFileSync(sdcPath, payload.sdcContent, 'utf8');
    }

    const logChunks: string[] = [];
    const checksExecuted: VerificationCheckId[] = [];
    const reportReferences: { name: string; tool: string; kind: string }[] = [];

    const openroadProbe = caps.tools.find((t) => t.id === 'openroad');
    const magicProbe = caps.tools.find((t) => t.id === 'magic');
    const netgenProbe = caps.tools.find((t) => t.id === 'netgen');

    let drc: DrcVerificationSummary = makeEmptyDrc('skipped', 'DRC check not requested.');
    let lvs: LvsVerificationSummary = makeEmptyLvs(
      'skipped',
      Boolean(payload.referenceNetlistContent.trim()),
      'LVS check not requested.',
    );
    let antenna = parseAntennaVerification('');
    let erc: ErcVerificationSummary = parseErcVerification(
      '',
      layout,
      payload.config.powerNetName,
      payload.config.groundNetName,
    );
    let powerIntegrity: PowerIntegritySummary = parsePowerIntegrityReport(
      '',
      layout,
      payload.config.nominalVoltageV,
      payload.config.powerNetName,
      payload.config.groundNetName,
    );

    // 1. Magic DRC & optional SPICE extraction
    if (payload.config.runDrc && magicProbe?.installed && magicProbe.path && pdk?.magicRcPath) {
      const magicScriptPath = assertConfinedPath(sandboxDir, 'run_magic.tcl');
      const magicDrcRpt = assertConfinedPath(sandboxDir, 'magic_drc.rpt');
      const extractSpice = payload.config.runLvs && Boolean(netgenProbe?.installed && pdk.netgenSetupPath);

      const magicTcl = [
        `lef read ${pdk.techLefPath}`,
        `lef read ${pdk.stdCellLefPath}`,
        `def read ${defPath}`,
        'select top cell',
        'drc on',
        'drc euclidean on',
        'drc check',
        'drc catchup',
        `set rpt [open ${magicDrcRpt} w]`,
        'puts $rpt [drc listall why]',
        'close $rpt',
        ...(extractSpice
          ? [
              'extract all',
              'ext2spice lvs',
              `ext2spice -o ${assertConfinedPath(sandboxDir, 'extracted_layout.spice')}`,
            ]
          : []),
        'quit -noprompt',
      ].join('\n');
      fs.writeFileSync(magicScriptPath, magicTcl, 'utf8');

      const res = await runToolSubprocess(
        verificationRunId,
        magicProbe.path,
        ['-dnull', '-noconsole', '-rcfile', pdk.magicRcPath, magicScriptPath],
        sandboxDir,
      );
      logChunks.push(`--- Magic VLSI (exit=${res.exitCode}) ---\n${res.stdout}\n${res.stderr}`);
      if (fs.existsSync(magicDrcRpt)) {
        const rptText = fs.readFileSync(magicDrcRpt, 'utf8');
        const parsed = parseAnyDrcReport(rptText, 'magic_drc.rpt');
        checksExecuted.push('drc');
        reportReferences.push({ name: 'magic_drc.rpt', tool: 'Magic VLSI', kind: 'DRC' });
        drc = {
          status: parsed.violations.length === 0 ? 'passed' : 'failed',
          engine: `Magic VLSI (${magicProbe.version ?? 'installed'})`,
          ruleDeckRef: path.basename(pdk.magicTechPath ?? 'sky130A.tech'),
          violationCount: parsed.violations.length,
          errorCount: parsed.violations.filter((v) => v.severity === 'error').length,
          warningCount: parsed.violations.filter((v) => v.severity === 'warning').length,
          violations: parsed.violations,
          reasonIfNotRun: null,
          sourceReportRef: 'magic_drc.rpt',
          isFoundrySignoff: false,
        };
      }
    }

    // 2. Netgen LVS (if extracted layout SPICE & reference netlist exist)
    const extractedSpicePath = assertConfinedPath(sandboxDir, 'extracted_layout.spice');
    if (
      payload.config.runLvs &&
      netgenProbe?.installed &&
      netgenProbe.path &&
      pdk?.netgenSetupPath &&
      fs.existsSync(extractedSpicePath) &&
      fs.existsSync(refNetlistPath)
    ) {
      const lvsOutPath = assertConfinedPath(sandboxDir, 'netgen_lvs.out');
      const res = await runToolSubprocess(
        verificationRunId,
        netgenProbe.path,
        [
          '-batch',
          'lvs',
          `${extractedSpicePath} ${payload.topModule}`,
          `${refNetlistPath} ${payload.topModule}`,
          pdk.netgenSetupPath,
          lvsOutPath,
        ],
        sandboxDir,
      );
      logChunks.push(`--- Netgen LVS (exit=${res.exitCode}) ---\n${res.stdout}\n${res.stderr}`);
      if (fs.existsSync(lvsOutPath)) {
        const lvsText = fs.readFileSync(lvsOutPath, 'utf8');
        checksExecuted.push('lvs');
        reportReferences.push({ name: 'netgen_lvs.out', tool: 'Netgen', kind: 'LVS' });
        lvs = parseNetgenLvsReport(lvsText, {
          referenceNetlistProvided: true,
          layoutNetlistExtracted: true,
          sourceReportRef: 'netgen_lvs.out',
        });
      }
    }

    // 3. OpenROAD Antenna, ERC, and optional PSM Power Integrity
    if (
      openroadProbe?.installed &&
      openroadProbe.path &&
      pdk?.techLefPath &&
      pdk.stdCellLefPath &&
      (payload.config.runAntenna || payload.config.runErc || payload.config.runPowerIntegrity)
    ) {
      const orScriptPath = assertConfinedPath(sandboxDir, 'run_openroad_verify.tcl');
      const orLines = [
        `read_lef ${pdk.techLefPath}`,
        `read_lef ${pdk.stdCellLefPath}`,
        ...(pdk.libertyPath ? [`read_liberty ${pdk.libertyPath}`] : []),
        `read_def ${defPath}`,
        ...(payload.sdcContent.trim() ? [`read_sdc ${sdcPath}`] : []),
      ];
      if (payload.config.runAntenna) {
        orLines.push('check_antennas -verbose');
      }
      if (payload.config.runErc && pdk.libertyPath) {
        orLines.push('report_checks -check_slew -check_capacitance -check_fanout');
      }
      if (payload.config.runPowerIntegrity && pdk.libertyPath) {
        orLines.push(`analyze_power_grid -net ${payload.config.powerNetName}`);
      }
      orLines.push('exit');
      fs.writeFileSync(orScriptPath, orLines.join('\n'), 'utf8');

      const res = await runToolSubprocess(
        verificationRunId,
        openroadProbe.path,
        ['-no_init', '-exit', orScriptPath],
        sandboxDir,
      );
      const combinedOr = `${res.stdout}\n${res.stderr}`;
      logChunks.push(`--- OpenROAD Verification (exit=${res.exitCode}) ---\n${combinedOr}`);

      if (payload.config.runAntenna) {
        antenna = parseAntennaVerification(combinedOr, 'openroad_antenna.log');
        if (antenna.status === 'passed' || antenna.status === 'failed') {
          checksExecuted.push('antenna');
          reportReferences.push({ name: 'openroad_antenna.log', tool: 'OpenROAD', kind: 'Antenna' });
        }
      }
      if (payload.config.runErc) {
        erc = parseErcVerification(
          combinedOr,
          layout,
          payload.config.powerNetName,
          payload.config.groundNetName,
          'openroad_erc.log',
        );
        checksExecuted.push('erc');
        reportReferences.push({ name: 'openroad_erc.log', tool: 'OpenROAD/OpenSTA', kind: 'ERC' });
      }
      if (payload.config.runPowerIntegrity) {
        powerIntegrity = parsePowerIntegrityReport(
          combinedOr,
          layout,
          payload.config.nominalVoltageV,
          payload.config.powerNetName,
          payload.config.groundNetName,
          'openroad_psm.log',
        );
        if (powerIntegrity.status === 'passed' || powerIntegrity.status === 'failed') {
          checksExecuted.push('powerIntegrity');
          reportReferences.push({ name: 'openroad_psm.log', tool: 'OpenROAD PSM', kind: 'Power Integrity' });
        }
      }
    }

    const errorCount =
      drc.errorCount +
      lvs.discrepancyCount +
      antenna.violationCount +
      erc.violationCount +
      powerIntegrity.emViolations.length;
    const warningCount = drc.warningCount + erc.warningCount;
    const anyFailed =
      drc.status === 'failed' ||
      lvs.status === 'failed' ||
      antenna.status === 'failed' ||
      erc.status === 'failed' ||
      powerIntegrity.status === 'failed';

    const status: VerificationExecutionResponse['status'] = anyFailed ? 'issues_found' : 'success';
    const readinessVerdict: VerificationExecutionResponse['readinessVerdict'] =
      checksExecuted.length === 0
        ? 'blocked'
        : anyFailed
          ? 'issues_found'
          : 'educational_checks_passed';

    const finalSnap = verificationJobs.get(verificationRunId);
    if (finalSnap) {
      finalSnap.snapshot = {
        ...finalSnap.snapshot,
        status: 'completed',
        activeStep: 'Completed',
        finishedAt: new Date().toISOString(),
      };
    }

    return {
      available: true,
      status,
      readinessVerdict,
      jobId: verificationRunId,
      durationMs: Date.now() - startedAtMs,
      lineage: {
        projectId: payload.projectId,
        projectTitle: payload.projectTitle,
        topModule: payload.topModule,
        sourceRevision: payload.sourceRevision,
        synthesisRunId: payload.synthesisRunId,
        floorplanRunId: payload.floorplanRunId,
        placementRunId: payload.placementRunId,
        ctsRunId: payload.ctsRunId,
        routingRunId: payload.routingRunId,
        verificationRunId,
        parentVerificationRunId: payload.parentVerificationRunId,
        pdkId: payload.config.pdkId,
        pdkVersion: pdk?.pdkVersion ?? 'sky130A',
        toolVersions,
        createdAt,
        stale: false,
        staleReason: null,
      },
      config: payload.config,
      stagePipeline: buildPipelineSteps({
        synthesisRunId: payload.synthesisRunId,
        floorplanRunId: payload.floorplanRunId,
        placementRunId: payload.placementRunId,
        ctsRunId: payload.ctsRunId,
        routingRunId: payload.routingRunId,
        verificationRunId,
        hasValidRoutedDef: Boolean(layout),
        verificationDone: true,
      }),
      checksExecuted,
      checksNotSupported,
      drc,
      lvs,
      antenna,
      erc,
      powerIntegrity,
      layout,
      errorCount,
      warningCount,
      missingTools: caps.missingTools,
      missingRuleDecks: pdk?.missingFiles ?? [],
      setupInstructions: caps.setupInstructions,
      systemMessage: anyFailed
        ? `Physical verification completed with ${errorCount} error(s) and ${warningCount} warning(s) across ${checksExecuted.length} check(s).`
        : `Completed ${checksExecuted.length} supported physical verification check(s) with zero reported errors.`,
      signoffDisclaimer: EDUCATIONAL_SIGNOFF_DISCLAIMER,
      rawLog: sanitizeCompilerText(logChunks.join('\n\n'), sandboxDir),
      reportReferences,
    };
  } finally {
    fs.rmSync(sandboxDir, { recursive: true, force: true });
  }
}

export interface ImportedVerificationArtifactsInput {
  routedDefContent: string;
  techLefContent?: string;
  drcReportContent?: string;
  drcReportFilename?: string;
  lvsReportContent?: string;
  lvsReportFilename?: string;
  referenceNetlistProvided?: boolean;
  antennaLogContent?: string;
  ercLogContent?: string;
  powerIntegrityLogContent?: string;
  nominalVoltageV?: number | null;
  powerNetName?: string;
  groundNetName?: string;
  projectId?: number | null;
  projectTitle?: string;
  topModule?: string;
  sourceRevision?: string;
  synthesisRunId?: string;
  floorplanRunId?: string;
  placementRunId?: string;
  ctsRunId?: string;
  routingRunId?: string;
  pdkId?: string;
  pdkVersion?: string;
}

/**
 * Parses genuine externally-generated routed DEF + Magic/KLayout/OpenROAD DRC, Netgen LVS,
 * OpenROAD Antenna, OpenSTA ERC, and OpenROAD PSM reports into an auditable Stage 6.12 run.
 * Never fabricates any check that was not supplied.
 */
export function parseImportedVerificationArtifacts(
  input: ImportedVerificationArtifactsInput,
): { ok: true; response: VerificationExecutionResponse } | { ok: false; error: string } {
  if (!input.routedDefContent || typeof input.routedDefContent !== 'string') {
    return { ok: false, error: 'A valid Stage 6.11 routed DEF layout file is required.' };
  }
  if (Buffer.byteLength(input.routedDefContent, 'utf8') > MAX_ARTIFACT_BYTES) {
    return { ok: false, error: 'Routed DEF file exceeds 2 MB limit.' };
  }

  const techLayers = input.techLefContent ? parseTechLefLayers(input.techLefContent) : [];
  const parsedDef = parseRoutedDef(input.routedDefContent, techLayers);
  if (!parsedDef.ok) {
    return { ok: false, error: parsedDef.error };
  }
  const layout = parsedDef.layout;
  if (layout.segments.length === 0) {
    return {
      ok: false,
      error: 'Uploaded DEF contains no routed metal segments (+ ROUTED). Physical verification requires a routed Stage 6.11 layout.',
    };
  }

  const verificationRunId = `ver-imp-${crypto.randomBytes(5).toString('hex')}`;
  const createdAt = new Date().toISOString();
  const powerNetName = input.powerNetName || 'VPWR';
  const groundNetName = input.groundNetName || 'VGND';
  const nominalVoltageV = typeof input.nominalVoltageV === 'number' ? input.nominalVoltageV : null;

  const checksExecuted: VerificationCheckId[] = [];
  const checksNotSupported: { checkId: VerificationCheckId; reason: string }[] = [];
  const reportReferences: { name: string; tool: string; kind: string }[] = [];
  const toolVersions: Record<string, string> = {};

  // 1. DRC
  let drc: DrcVerificationSummary;
  if (input.drcReportContent && input.drcReportContent.trim()) {
    const drcRef = input.drcReportFilename || 'imported_drc.rpt';
    const parsed = parseAnyDrcReport(input.drcReportContent, drcRef);
    const engineLabel =
      parsed.detectedFormat === 'klayout'
        ? 'KLayout DRC (Imported Report)'
        : parsed.detectedFormat === 'openroad'
          ? 'OpenROAD Detailed-Route DRC (Imported Report)'
          : 'Magic VLSI DRC (Imported Report)';
    checksExecuted.push('drc');
    toolVersions[engineLabel] = 'imported-artifact';
    reportReferences.push({ name: drcRef, tool: engineLabel, kind: 'DRC' });
    drc = {
      status: parsed.violations.length === 0 ? 'passed' : 'failed',
      engine: engineLabel,
      ruleDeckRef: input.pdkId || 'sky130A',
      violationCount: parsed.violations.length,
      errorCount: parsed.violations.filter((v) => v.severity === 'error').length,
      warningCount: parsed.violations.filter((v) => v.severity === 'warning').length,
      violations: parsed.violations,
      reasonIfNotRun: null,
      sourceReportRef: drcRef,
      isFoundrySignoff: false,
    };
  } else {
    const reason = 'No DRC tool report (.rpt, .lyrdb, .drc) was supplied for this verification import.';
    checksNotSupported.push({ checkId: 'drc', reason });
    drc = makeEmptyDrc('skipped', reason);
  }

  // 2. LVS
  let lvs: LvsVerificationSummary;
  if (input.lvsReportContent && input.lvsReportContent.trim()) {
    const lvsRef = input.lvsReportFilename || 'netgen_lvs.out';
    lvs = parseNetgenLvsReport(input.lvsReportContent, {
      referenceNetlistProvided: input.referenceNetlistProvided !== false,
      layoutNetlistExtracted: true,
      sourceReportRef: lvsRef,
    });
    if (lvs.status === 'passed' || lvs.status === 'failed') {
      checksExecuted.push('lvs');
      toolVersions['Netgen LVS'] = 'imported-artifact';
      reportReferences.push({ name: lvsRef, tool: 'Netgen LVS', kind: 'LVS' });
    } else if (lvs.reasonIfNotRun) {
      checksNotSupported.push({ checkId: 'lvs', reason: lvs.reasonIfNotRun });
    }
  } else {
    const reason =
      'LVS was not run: no Netgen LVS report or extracted layout-vs-schematic comparison was supplied.';
    checksNotSupported.push({ checkId: 'lvs', reason });
    lvs = makeEmptyLvs('blocked', Boolean(input.referenceNetlistProvided), reason);
  }

  // 3. Antenna
  const antenna = parseAntennaVerification(
    input.antennaLogContent ?? '',
    'antenna_check.rpt',
  );
  if (antenna.status === 'passed' || antenna.status === 'failed') {
    checksExecuted.push('antenna');
    toolVersions[antenna.engine ?? 'Antenna Checker'] = 'imported-artifact';
    reportReferences.push({
      name: 'antenna_check.rpt',
      tool: antenna.engine ?? 'Antenna Checker',
      kind: 'Antenna',
    });
  } else {
    checksNotSupported.push({
      checkId: 'antenna',
      reason: antenna.reasonIfNotRun ?? 'No antenna check log supplied.',
    });
  }

  // 4. ERC (OpenSTA electrical + DEF implementation connectivity audit)
  const erc = parseErcVerification(
    input.ercLogContent ?? '',
    layout,
    powerNetName,
    groundNetName,
    input.ercLogContent?.trim() ? 'opensta_erc.rpt + routed.def' : 'routed.def (implementation audit)',
  );
  if (erc.status === 'passed' || erc.status === 'failed') {
    checksExecuted.push('erc');
    for (const eng of erc.engines) toolVersions[eng] = 'verified-parser';
    reportReferences.push({
      name: erc.sourceReportRef ?? 'erc_checks.rpt',
      tool: erc.engines.join(', '),
      kind: 'ERC',
    });
  }

  // 5. Power Integrity (Optional)
  const powerIntegrity = parsePowerIntegrityReport(
    input.powerIntegrityLogContent ?? '',
    layout,
    nominalVoltageV,
    powerNetName,
    groundNetName,
    'openroad_psm.rpt',
  );
  if (powerIntegrity.status === 'passed' || powerIntegrity.status === 'failed') {
    checksExecuted.push('powerIntegrity');
    toolVersions['OpenROAD PSM'] = 'imported-artifact';
    reportReferences.push({
      name: 'openroad_psm.rpt',
      tool: 'OpenROAD PSM',
      kind: 'Power Integrity',
    });
  } else {
    checksNotSupported.push({
      checkId: 'powerIntegrity',
      reason: powerIntegrity.reasonIfNotRun ?? 'Power integrity engine/log not supplied.',
    });
  }

  const errorCount =
    drc.errorCount +
    lvs.discrepancyCount +
    antenna.violationCount +
    erc.violationCount +
    powerIntegrity.emViolations.length;
  const warningCount = drc.warningCount + erc.warningCount;
  const anyFailed =
    drc.status === 'failed' ||
    lvs.status === 'failed' ||
    antenna.status === 'failed' ||
    erc.status === 'failed' ||
    powerIntegrity.status === 'failed';

  const status: VerificationExecutionResponse['status'] = anyFailed ? 'issues_found' : 'success';
  const readinessVerdict: VerificationExecutionResponse['readinessVerdict'] =
    checksExecuted.length === 0
      ? 'blocked'
      : anyFailed
        ? 'issues_found'
        : 'educational_checks_passed';

  const routingRunId = input.routingRunId || `rt-imp-${layout.designName}`;

  return {
    ok: true,
    response: {
      available: true,
      status,
      readinessVerdict,
      jobId: verificationRunId,
      durationMs: 0,
      lineage: {
        projectId: input.projectId ?? null,
        projectTitle: input.projectTitle || layout.designName,
        topModule: input.topModule || layout.designName,
        sourceRevision: input.sourceRevision || 'imported-artifacts',
        synthesisRunId: input.synthesisRunId || 'imported',
        floorplanRunId: input.floorplanRunId || 'imported',
        placementRunId: input.placementRunId || 'imported',
        ctsRunId: input.ctsRunId || 'imported',
        routingRunId,
        verificationRunId,
        parentVerificationRunId: null,
        pdkId: input.pdkId || 'sky130A',
        pdkVersion: input.pdkVersion || 'imported-pdk',
        toolVersions,
        createdAt,
        stale: false,
        staleReason: null,
      },
      config: {
        pdkId: input.pdkId || 'sky130A',
        drcEngine: 'auto',
        runDrc: Boolean(input.drcReportContent?.trim()),
        runLvs: Boolean(input.lvsReportContent?.trim()),
        runAntenna: Boolean(input.antennaLogContent?.trim()),
        runErc: true,
        runPowerIntegrity: Boolean(input.powerIntegrityLogContent?.trim()),
        nominalVoltageV,
        operatingTempC: null,
        powerNetName,
        groundNetName,
      },
      stagePipeline: buildPipelineSteps({
        synthesisRunId: input.synthesisRunId || 'imported',
        floorplanRunId: input.floorplanRunId || 'imported',
        placementRunId: input.placementRunId || 'imported',
        ctsRunId: input.ctsRunId || 'imported',
        routingRunId,
        verificationRunId,
        hasValidRoutedDef: true,
        verificationDone: true,
      }),
      checksExecuted,
      checksNotSupported,
      drc,
      lvs,
      antenna,
      erc,
      powerIntegrity,
      layout,
      errorCount,
      warningCount,
      missingTools: [],
      missingRuleDecks: [],
      setupInstructions: [],
      systemMessage: anyFailed
        ? `Parsed real verification artifacts for "${layout.designName}": ${errorCount} error(s) and ${warningCount} warning(s) identified across ${checksExecuted.length} executed check(s).`
        : `Parsed real verification artifacts for "${layout.designName}": ${checksExecuted.length} executed check(s) passed with ${warningCount} warning(s).`,
      signoffDisclaimer: EDUCATIONAL_SIGNOFF_DISCLAIMER,
      rawLog: [
        `Imported physical verification artifacts for ${layout.designName} (${layout.stats.routedNets}/${layout.stats.totalNets} routed nets, ${layout.stats.totalViaCount} vias).`,
        input.drcReportContent ? `\n--- DRC Report ---\n${input.drcReportContent.slice(0, 4000)}` : '',
        input.lvsReportContent ? `\n--- LVS Report ---\n${input.lvsReportContent.slice(0, 4000)}` : '',
        input.antennaLogContent ? `\n--- Antenna Log ---\n${input.antennaLogContent.slice(0, 2000)}` : '',
        input.ercLogContent ? `\n--- ERC Log ---\n${input.ercLogContent.slice(0, 2000)}` : '',
        input.powerIntegrityLogContent ? `\n--- Power Integrity Log ---\n${input.powerIntegrityLogContent.slice(0, 2000)}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
      reportReferences,
    },
  };
}
