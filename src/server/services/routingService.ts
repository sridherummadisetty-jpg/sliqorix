import crypto from 'node:crypto';
import { execFile, spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import type {
  PdkRoutingAvailability,
  RoutingArtifactLineage,
  RoutingCapabilitiesResponse,
  RoutingConfig,
  RoutingExecutionResponse,
  RoutingValidationResult,
  TechRoutingLayerSpec,
} from '../../types/routing.ts';
import {
  parseAntennaReport,
  parseDrcReport,
  parseGlobalRouteCongestion,
  parseOpenStaReport,
  parseRoutedDef,
  parseSpefContent,
  parseTechLefLayers,
} from '../../utils/routingParsers.ts';
import { WORKER_SANDBOX_POLICY } from './edaProbe.ts';
import { assertConfinedPath, sanitizeCompilerText } from './hdlSandbox.ts';

const execFileAsync = promisify(execFile);

const ROUTING_TIMEOUT_MS = 30_000;
const MAX_ARTIFACT_BYTES = 2 * 1024 * 1024; // 2 MB cap per uploaded/submitted DEF/SPEF/LEF
const SAFE_ID_REGEX = /^[A-Za-z0-9_.-]{1,64}$/;
const SAFE_LAYER_REGEX = /^[A-Za-z][A-Za-z0-9_.-]{0,31}$/;
const SAFE_CELL_REGEX = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;

interface ActiveRoutingJob {
  child: ChildProcess;
  stopped: boolean;
}

const activeRoutingJobs = new Map<string, ActiveRoutingJob>();

export function stopSandboxedRoutingJob(jobId: string): boolean {
  const entry = activeRoutingJobs.get(jobId);
  if (!entry) return false;
  entry.stopped = true;
  try {
    entry.child.kill('SIGTERM');
    setTimeout(() => {
      if (!entry.child.killed) {
        try {
          entry.child.kill('SIGKILL');
        } catch {
          // Process already exited
        }
      }
    }, 250);
  } catch {
    // Ignore race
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

async function probeOpenRoadVersion(openroadPath: string): Promise<string | null> {
  try {
    const { stdout, stderr } = await execFileAsync(openroadPath, ['-version'], {
      timeout: 2000,
      env: { PATH: '/usr/bin:/bin:/usr/local/bin', LC_ALL: 'C' },
    });
    const combined = `${stdout} ${stderr}`.trim().split(/\r?\n/)[0]?.trim();
    return combined || null;
  } catch {
    return null;
  }
}

function findFirstExisting(paths: string[]): string | null {
  for (const candidate of paths) {
    if (candidate && fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function probeSky130Pdk(): PdkRoutingAvailability {
  const envRoot = process.env['PDK_ROOT'] ? path.join(process.env['PDK_ROOT'], 'sky130A') : '';
  const rootPath = findFirstExisting([
    envRoot,
    '/usr/share/pdk/sky130A',
    '/opt/pdk/sky130A',
    '/pdk/sky130A',
  ]);

  if (!rootPath) {
    return {
      id: 'sky130A',
      name: 'SkyWater SKY130A (sky130_fd_sc_hd)',
      installed: false,
      rootPath: null,
      techLefPath: null,
      stdCellLefPath: null,
      libertyPath: null,
      rcRulesPath: null,
      missingFiles: [
        'sky130_fd_sc_hd.tlef (Technology LEF)',
        'sky130_fd_sc_hd.lef (Standard-Cell LEF)',
        'sky130_fd_sc_hd__tt_025C_1v80.lib (Liberty Timing Library)',
        'rcx_patterns.rules (OpenRCX Parasitic Extraction Rules)',
      ],
      routingLayers: [],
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
  const rcRulesPath = findFirstExisting([
    path.join(rootPath, 'libs.tech/openlane/rules.openrcx.sky130A.nom.magic'),
    path.join(rootPath, 'libs.tech/openroad/rcx_patterns.rules'),
  ]);

  const missingFiles: string[] = [];
  if (!techLefPath) missingFiles.push('sky130_fd_sc_hd.tlef (Technology LEF)');
  if (!stdCellLefPath) missingFiles.push('sky130_fd_sc_hd.lef (Standard-Cell LEF)');
  if (!libertyPath) missingFiles.push('sky130_fd_sc_hd__tt_025C_1v80.lib (Liberty Library)');
  if (!rcRulesPath) missingFiles.push('OpenRCX parasitic rules file (optional for routing, required for SPEF)');

  let routingLayers: TechRoutingLayerSpec[] = [];
  if (techLefPath) {
    try {
      const content = fs.readFileSync(techLefPath, 'utf8');
      routingLayers = parseTechLefLayers(content);
    } catch {
      routingLayers = [];
    }
  }

  return {
    id: 'sky130A',
    name: 'SkyWater SKY130A (sky130_fd_sc_hd)',
    installed: Boolean(techLefPath && stdCellLefPath && libertyPath),
    rootPath,
    techLefPath,
    stdCellLefPath,
    libertyPath,
    rcRulesPath,
    missingFiles,
    routingLayers,
  };
}

export const ROUTING_SETUP_INSTRUCTIONS = [
  'Install OpenROAD (includes TritonRoute detailed router, FastRoute global router, OpenRCX parasitic extractor, and OpenSTA) on the EDA worker host or container.',
  'Install the SkyWater SKY130A PDK (via volare or open_pdks) under /usr/share/pdk/sky130A, /opt/pdk/sky130A, or set PDK_ROOT.',
  'Ensure sky130_fd_sc_hd technology LEF, standard-cell LEF, Liberty (.lib), and OpenRCX rules are present.',
  'Alternatively, you can import genuine OpenROAD-generated .def, .spef, .drc, and .tlef artifacts directly in the Routing Workspace or Routing Viewer to inspect real metal geometries, vias, DRC markers, and extracted parasitics.',
];

export async function inspectRoutingCapabilities(): Promise<RoutingCapabilitiesResponse> {
  const [openroadPath, openstaPath, yosysPath] = await Promise.all([
    probeBinary('openroad'),
    probeBinary('sta'),
    probeBinary('yosys'),
  ]);

  const openroadVersion = openroadPath ? await probeOpenRoadVersion(openroadPath) : null;
  const sky130 = probeSky130Pdk();
  const availablePdks = [sky130];
  const supportedPdkInstalled = availablePdks.some((p) => p.installed);

  const missingTools: string[] = [];
  if (!openroadPath) missingTools.push('openroad');
  if (!supportedPdkInstalled) missingTools.push('sky130A PDK (tech LEF, stdcell LEF, Liberty)');

  return {
    checkedAt: new Date().toISOString(),
    openroadInstalled: openroadPath !== null,
    openroadPath,
    openroadVersion,
    openstaInstalled: openstaPath !== null || openroadPath !== null,
    openstaPath: openstaPath ?? openroadPath,
    yosysInstalled: yosysPath !== null,
    availablePdks,
    supportedPdkInstalled,
    missingTools,
    setupInstructions: ROUTING_SETUP_INSTRUCTIONS,
    sandboxPolicy: WORKER_SANDBOX_POLICY,
  };
}

export interface ValidatedRoutingJobPayload {
  stage: 'global' | 'detailed' | 'repair';
  jobId: string;
  projectId: number | null;
  projectTitle: string;
  topModule: string;
  sourceRevision: string;
  synthesisRunId: string;
  floorplanRunId: string;
  placementRunId: string;
  ctsRunId: string;
  parentRoutingRunId: string | null;
  config: RoutingConfig;
  inputDefContent: string;
  sdcContent: string;
  techLefOverrideContent: string | null;
  previousViolationsCount: number | null;
  previousViaCount: number | null;
  previousWirelengthUm: number | null;
}

export function validateRoutingJobPayload(
  rawBody: unknown,
  stage: 'global' | 'detailed' | 'repair',
): { ok: true; data: ValidatedRoutingJobPayload } | { ok: false; error: string } {
  if (!rawBody || typeof rawBody !== 'object') {
    return { ok: false, error: 'Invalid request body. Expected JSON payload.' };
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

  const jobId = sanitizeId(body.jobId, `rt-${crypto.randomBytes(6).toString('hex')}`);
  if (!jobId) {
    return { ok: false, error: 'Invalid jobId format.' };
  }

  const topModule = sanitizeId(body.topModule, '');
  if (!topModule) {
    return { ok: false, error: 'A valid topModule identifier is required.' };
  }

  const synthesisRunId = sanitizeId(body.synthesisRunId, 'synth-unlinked');
  const floorplanRunId = sanitizeId(body.floorplanRunId, 'fp-unlinked');
  const placementRunId = sanitizeId(body.placementRunId, 'place-unlinked');
  const ctsRunId = sanitizeId(body.ctsRunId, 'cts-unlinked');
  const sourceRevision = sanitizeId(body.sourceRevision, 'rev-local');
  const parentRoutingRunId =
    typeof body.parentRoutingRunId === 'string' && body.parentRoutingRunId.trim()
      ? sanitizeId(body.parentRoutingRunId, '')
      : null;

  if (!synthesisRunId || !floorplanRunId || !placementRunId || !ctsRunId) {
    return { ok: false, error: 'Upstream run IDs contain invalid characters.' };
  }
  if (stage === 'repair' && !parentRoutingRunId) {
    return { ok: false, error: 'Routing repair requires a valid parentRoutingRunId so prior runs are never overwritten.' };
  }

  const pdkId = sanitizeId(rawConfig.pdkId, 'sky130A');
  const minRoutingLayer =
    typeof rawConfig.minRoutingLayer === 'string' && SAFE_LAYER_REGEX.test(rawConfig.minRoutingLayer.trim())
      ? rawConfig.minRoutingLayer.trim()
      : 'met1';
  const maxRoutingLayer =
    typeof rawConfig.maxRoutingLayer === 'string' && SAFE_LAYER_REGEX.test(rawConfig.maxRoutingLayer.trim())
      ? rawConfig.maxRoutingLayer.trim()
      : 'met5';
  const clockMinLayer =
    typeof rawConfig.clockMinLayer === 'string' && SAFE_LAYER_REGEX.test(rawConfig.clockMinLayer.trim())
      ? rawConfig.clockMinLayer.trim()
      : 'met3';
  const clockMaxLayer =
    typeof rawConfig.clockMaxLayer === 'string' && SAFE_LAYER_REGEX.test(rawConfig.clockMaxLayer.trim())
      ? rawConfig.clockMaxLayer.trim()
      : 'met5';
  const viaInPinBottomLayer =
    typeof rawConfig.viaInPinBottomLayer === 'string' && SAFE_LAYER_REGEX.test(rawConfig.viaInPinBottomLayer.trim())
      ? rawConfig.viaInPinBottomLayer.trim()
      : 'met1';
  const viaInPinTopLayer =
    typeof rawConfig.viaInPinTopLayer === 'string' && SAFE_LAYER_REGEX.test(rawConfig.viaInPinTopLayer.trim())
      ? rawConfig.viaInPinTopLayer.trim()
      : 'met1';
  const antennaDiodeCell =
    typeof rawConfig.antennaDiodeCell === 'string' && SAFE_CELL_REGEX.test(rawConfig.antennaDiodeCell.trim())
      ? rawConfig.antennaDiodeCell.trim()
      : 'sky130_fd_sc_hd__diode_2';

  const globalRoutingAdjustment = Number(rawConfig.globalRoutingAdjustment ?? 0.3);
  if (!Number.isFinite(globalRoutingAdjustment) || globalRoutingAdjustment < 0 || globalRoutingAdjustment > 0.9) {
    return { ok: false, error: 'globalRoutingAdjustment must be between 0.0 and 0.9.' };
  }

  const overflowIterations = Math.round(Number(rawConfig.overflowIterations ?? 50));
  if (!Number.isFinite(overflowIterations) || overflowIterations < 1 || overflowIterations > 200) {
    return { ok: false, error: 'overflowIterations must be between 1 and 200.' };
  }

  const detailedRouteIterations = Math.round(Number(rawConfig.detailedRouteIterations ?? 32));
  if (!Number.isFinite(detailedRouteIterations) || detailedRouteIterations < 1 || detailedRouteIterations > 64) {
    return { ok: false, error: 'detailedRouteIterations must be between 1 and 64.' };
  }

  const inputDefContent = typeof body.inputDefContent === 'string' ? body.inputDefContent : '';
  if (Buffer.byteLength(inputDefContent, 'utf8') > MAX_ARTIFACT_BYTES) {
    return { ok: false, error: 'Input post-CTS DEF exceeds 2 MB sandbox limit.' };
  }

  const sdcContent = typeof body.sdcContent === 'string' ? body.sdcContent : '';
  if (Buffer.byteLength(sdcContent, 'utf8') > 128 * 1024) {
    return { ok: false, error: 'SDC timing constraints file exceeds 128 KB limit.' };
  }

  const techLefOverrideContent =
    typeof body.techLefOverrideContent === 'string' && body.techLefOverrideContent.trim().length > 0
      ? body.techLefOverrideContent
      : null;
  if (techLefOverrideContent && Buffer.byteLength(techLefOverrideContent, 'utf8') > MAX_ARTIFACT_BYTES) {
    return { ok: false, error: 'Tech LEF file exceeds 2 MB limit.' };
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
      stage,
      jobId,
      projectId,
      projectTitle,
      topModule,
      sourceRevision,
      synthesisRunId,
      floorplanRunId,
      placementRunId,
      ctsRunId,
      parentRoutingRunId,
      config: {
        pdkId,
        minRoutingLayer,
        maxRoutingLayer,
        clockMinLayer,
        clockMaxLayer,
        globalRoutingAdjustment,
        allowCongestion: Boolean(rawConfig.allowCongestion),
        overflowIterations,
        detailedRouteIterations,
        viaInPinBottomLayer,
        viaInPinTopLayer,
        enableAntennaCheck: rawConfig.enableAntennaCheck !== false,
        enableAntennaRepair: Boolean(rawConfig.enableAntennaRepair),
        antennaDiodeCell,
        enableParasiticExtraction: rawConfig.enableParasiticExtraction !== false,
        enablePostRouteTiming: rawConfig.enablePostRouteTiming !== false,
      },
      inputDefContent,
      sdcContent,
      techLefOverrideContent,
      previousViolationsCount:
        typeof body.previousViolationsCount === 'number' ? body.previousViolationsCount : null,
      previousViaCount: typeof body.previousViaCount === 'number' ? body.previousViaCount : null,
      previousWirelengthUm:
        typeof body.previousWirelengthUm === 'number' ? body.previousWirelengthUm : null,
    },
  };
}

export async function validateRoutingInputs(
  payload: ValidatedRoutingJobPayload,
): Promise<RoutingValidationResult> {
  const caps = await inspectRoutingCapabilities();
  const errors: string[] = [];
  const warnings: string[] = [];
  const blockers: string[] = [];

  if (!caps.openroadInstalled) {
    blockers.push('OpenROAD binary ("openroad") is not installed on this server environment.');
  }

  const pdk = caps.availablePdks.find((p) => p.id === payload.config.pdkId);
  if (!pdk) {
    errors.push(`Unsupported PDK identifier "${payload.config.pdkId}".`);
  } else if (!pdk.installed) {
    blockers.push(
      `PDK "${pdk.name}" is not installed on this server. Missing: ${pdk.missingFiles.join(', ')}.`,
    );
  } else if (pdk.routingLayers.length > 0) {
    const routingNames = pdk.routingLayers.filter((l) => l.type === 'ROUTING').map((l) => l.name);
    if (!routingNames.includes(payload.config.minRoutingLayer)) {
      errors.push(`Minimum routing layer "${payload.config.minRoutingLayer}" is not defined in ${pdk.id} tech LEF.`);
    }
    if (!routingNames.includes(payload.config.maxRoutingLayer)) {
      errors.push(`Maximum routing layer "${payload.config.maxRoutingLayer}" is not defined in ${pdk.id} tech LEF.`);
    }
    if (
      routingNames.includes(payload.config.minRoutingLayer) &&
      routingNames.includes(payload.config.maxRoutingLayer) &&
      routingNames.indexOf(payload.config.minRoutingLayer) >
        routingNames.indexOf(payload.config.maxRoutingLayer)
    ) {
      errors.push('Minimum routing layer must not be above maximum routing layer.');
    }
  }

  if (!payload.inputDefContent.trim()) {
    errors.push('No valid post-CTS DEF input provided. Complete Stage 6.10 CTS or load a post-CTS DEF file.');
  } else {
    const parsedDef = parseRoutedDef(payload.inputDefContent);
    if (!parsedDef.ok) {
      errors.push(`Invalid post-CTS DEF input: ${parsedDef.error}`);
    } else if (parsedDef.layout.components.length === 0) {
      errors.push('Input DEF contains zero placed components. Standard-cell placement and CTS must complete first.');
    }
  }

  if (payload.config.enablePostRouteTiming && !payload.sdcContent.trim()) {
    warnings.push('No SDC timing constraints provided; post-route setup/hold slack analysis will be unconstrained.');
  }

  if (payload.config.enableParasiticExtraction && pdk && !pdk.rcRulesPath) {
    warnings.push('OpenRCX parasitic extraction rules file not found; SPEF extraction will be unavailable.');
  }

  return {
    valid: errors.length === 0,
    readyForExecution: errors.length === 0 && blockers.length === 0,
    errors,
    warnings,
    blockers,
  };
}

function buildOpenRoadRoutingTcl(
  payload: ValidatedRoutingJobPayload,
  pdk: PdkRoutingAvailability,
): string {
  const { config, stage } = payload;
  const lines: string[] = [
    `read_lef "${pdk.techLefPath}"`,
    `read_lef "${pdk.stdCellLefPath}"`,
    `read_liberty "${pdk.libertyPath}"`,
    'read_def "input_cts.def"',
  ];

  if (payload.sdcContent.trim()) {
    lines.push('read_sdc "constraints.sdc"');
  }

  lines.push(`set_global_routing_layer_adjustment ${config.minRoutingLayer}-${config.maxRoutingLayer} ${config.globalRoutingAdjustment}`);
  lines.push(`set_routing_layers -signal ${config.minRoutingLayer}-${config.maxRoutingLayer} -clock ${config.clockMinLayer}-${config.clockMaxLayer}`);

  const grtFlags = [
    '-guide_file "route.guide"',
    `-overflow_iterations ${config.overflowIterations}`,
    ...(config.allowCongestion ? ['-allow_congestion'] : []),
    '-verbose',
  ].join(' ');
  lines.push(`global_route ${grtFlags}`);

  if (stage === 'detailed' || stage === 'repair') {
    const drtFlags = [
      `-output_drc "route.drc"`,
      `-output_maze "route.maze"`,
      `-droute_end_iter ${config.detailedRouteIterations}`,
      `-via_in_pin_bottom_layer ${config.viaInPinBottomLayer}`,
      `-via_in_pin_top_layer ${config.viaInPinTopLayer}`,
      '-verbose 1',
    ].join(' ');
    lines.push(`detailed_route ${drtFlags}`);

    if (config.enableAntennaCheck) {
      lines.push('check_antennas -report_file "antenna.rpt"');
    }
    if (stage === 'repair' || config.enableAntennaRepair) {
      lines.push(`repair_antennas ${config.antennaDiodeCell}`);
      lines.push('check_antennas -report_file "antenna_after.rpt"');
    }

    lines.push('write_def "routed.def"');

    if (config.enableParasiticExtraction && pdk.rcRulesPath) {
      lines.push(`define_process_corner -ext_model_index 0 X`);
      lines.push(`extract_parasitics -ext_model_file "${pdk.rcRulesPath}"`);
      lines.push('write_spef "routed.spef"');
    }

    if (config.enablePostRouteTiming && payload.sdcContent.trim()) {
      lines.push('report_checks -path_delay max -fields {slew cap input_pins nets} -digits 4 > "sta_setup.rpt"');
      lines.push('report_checks -path_delay min -fields {slew cap input_pins nets} -digits 4 > "sta_hold.rpt"');
      lines.push('report_wns >> "sta_setup.rpt"');
      lines.push('report_tns >> "sta_setup.rpt"');
    }
  }

  return `${lines.join('\n')}\n`;
}

export async function runSandboxedRouting(
  payload: ValidatedRoutingJobPayload,
): Promise<RoutingExecutionResponse> {
  const startedAt = Date.now();
  const caps = await inspectRoutingCapabilities();
  const routingRunId = `route-${crypto.randomBytes(5).toString('hex')}`;
  const selectedPdk = caps.availablePdks.find((p) => p.id === payload.config.pdkId);

  const lineage: RoutingArtifactLineage = {
    projectId: payload.projectId,
    projectTitle: payload.projectTitle,
    topModule: payload.topModule,
    sourceRevision: payload.sourceRevision,
    synthesisRunId: payload.synthesisRunId,
    floorplanRunId: payload.floorplanRunId,
    placementRunId: payload.placementRunId,
    ctsRunId: payload.ctsRunId,
    routingRunId,
    parentRoutingRunId: payload.parentRoutingRunId,
    pdkId: payload.config.pdkId,
    toolVersion: caps.openroadVersion ?? 'OpenROAD unavailable on host',
    createdAt: new Date().toISOString(),
    stale: false,
    staleReason: null,
  };

  const emptyResponseBase = (
    status: RoutingExecutionResponse['status'],
    available: boolean,
    systemMessage: string,
    errors: string[] = [],
    warnings: string[] = [],
    rawLog = '',
  ): RoutingExecutionResponse => ({
    available,
    status,
    stage: payload.stage,
    jobId: payload.jobId,
    durationMs: Date.now() - startedAt,
    lineage,
    config: payload.config,
    missingTools: caps.openroadInstalled ? [] : ['openroad'],
    missingTechFiles: selectedPdk?.missingFiles ?? ['Unsupported PDK'],
    setupInstructions: ROUTING_SETUP_INSTRUCTIONS,
    systemMessage,
    rawLog,
    warnings,
    errors,
    globalRouteSummary: {
      completed: false,
      estimatedWirelengthUm: null,
      estimatedViaCount: null,
      routedNets: null,
      unroutedNets: null,
      guideLineCount: 0,
      congestion: {
        source: 'global_route',
        available: false,
        horizontalOverflow: null,
        verticalOverflow: null,
        totalOverflow: null,
        layers: [],
        warnings: [],
      },
    },
    detailedRouteSummary: {
      completed: false,
      layout: null,
      drcViolations: [],
      drcSignoffNote:
        'OpenROAD TritonRoute DRC checks verify router-level rules only and are not equivalent to foundry signoff DRC (Magic/KLayout).',
      antennaViolations: [],
      antennaCheckAvailable: false,
      parasitics: {
        available: false,
        designName: null,
        capacitanceUnit: '1 PF',
        resistanceUnit: '1 OHM',
        nets: [],
        totalNetCount: 0,
      },
      postRouteTiming: {
        stage: 'post-route',
        available: false,
        wnsNs: null,
        tnsNs: null,
        worstHoldSlackNs: null,
        holdTnsNs: null,
        violationCount: 0,
        paths: [],
        notes: [
          'Post-route timing requires completed detailed routing, extracted SPEF parasitics, and valid SDC timing constraints.',
        ],
      },
      repairDelta: null,
    },
    artifacts: {
      defContent: null,
      spefContent: null,
      drcReportContent: null,
      guideContent: null,
    },
  });

  if (!caps.openroadInstalled || !selectedPdk || !selectedPdk.installed || !caps.openroadPath) {
    const missingSummary = [
      ...(!caps.openroadInstalled ? ['OpenROAD binary ("openroad")'] : []),
      ...(!selectedPdk?.installed
        ? [`PDK "${payload.config.pdkId}" technology/Liberty files`]
        : []),
    ].join(' and ');

    return emptyResponseBase(
      'unavailable',
      false,
      `Physical routing backend unavailable: ${missingSummary} not installed on this host. No synthetic wires, vias, DRC reports, or post-route timing metrics were generated.`,
      [],
      [],
      '',
    );
  }

  const validation = await validateRoutingInputs(payload);
  if (!validation.valid) {
    return emptyResponseBase(
      'error',
      true,
      `Routing validation failed: ${validation.errors[0]}`,
      validation.errors,
      validation.warnings,
    );
  }

  const sandboxDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vlsi-route-'));
  try {
    const defPath = assertConfinedPath(sandboxDir, 'input_cts.def');
    fs.writeFileSync(defPath, payload.inputDefContent, 'utf8');

    if (payload.sdcContent.trim()) {
      const sdcPath = assertConfinedPath(sandboxDir, 'constraints.sdc');
      fs.writeFileSync(sdcPath, payload.sdcContent, 'utf8');
    }

    const tclScript = buildOpenRoadRoutingTcl(payload, selectedPdk);
    const tclPath = assertConfinedPath(sandboxDir, 'route.tcl');
    fs.writeFileSync(tclPath, tclScript, 'utf8');

    const execResult = await new Promise<{
      code: number | null;
      stdout: string;
      stderr: string;
      timedOut: boolean;
      stopped: boolean;
    }>((resolve) => {
      const child = spawn(caps.openroadPath!, ['-exit', 'route.tcl'], {
        cwd: sandboxDir,
        env: { PATH: '/usr/bin:/bin:/usr/local/bin', LC_ALL: 'C' },
      });

      const jobEntry: ActiveRoutingJob = { child, stopped: false };
      activeRoutingJobs.set(payload.jobId, jobEntry);

      let stdout = '';
      let stderr = '';
      let timedOut = false;

      const timer = setTimeout(() => {
        timedOut = true;
        try {
          child.kill('SIGTERM');
        } catch {
          // ignore
        }
      }, ROUTING_TIMEOUT_MS);

      child.stdout?.on('data', (chunk: Buffer) => {
        if (stdout.length < 256 * 1024) stdout += chunk.toString('utf8');
      });
      child.stderr?.on('data', (chunk: Buffer) => {
        if (stderr.length < 256 * 1024) stderr += chunk.toString('utf8');
      });

      child.on('close', (code) => {
        clearTimeout(timer);
        activeRoutingJobs.delete(payload.jobId);
        resolve({ code, stdout, stderr, timedOut, stopped: jobEntry.stopped });
      });

      child.on('error', (err) => {
        clearTimeout(timer);
        activeRoutingJobs.delete(payload.jobId);
        resolve({ code: 1, stdout, stderr: `${stderr}\n${err.message}`, timedOut, stopped: jobEntry.stopped });
      });
    });

    const rawLog = sanitizeCompilerText(`${execResult.stdout}\n${execResult.stderr}`, sandboxDir);

    if (execResult.stopped) {
      return emptyResponseBase('stopped', true, 'Routing job was stopped by user request.', [], validation.warnings, rawLog);
    }

    if (execResult.timedOut) {
      return emptyResponseBase(
        'error',
        true,
        `OpenROAD routing exceeded the ${ROUTING_TIMEOUT_MS / 1000}s sandbox execution timeout.`,
        ['OpenROAD routing job timed out.'],
        validation.warnings,
        rawLog,
      );
    }

    const guidePath = assertConfinedPath(sandboxDir, 'route.guide');
    const routedDefPath = assertConfinedPath(sandboxDir, 'routed.def');
    const drcPath = assertConfinedPath(sandboxDir, 'route.drc');
    const spefPath = assertConfinedPath(sandboxDir, 'routed.spef');
    const antennaAfterPath = assertConfinedPath(sandboxDir, 'antenna_after.rpt');
    const antennaPath = assertConfinedPath(sandboxDir, 'antenna.rpt');
    const staSetupPath = assertConfinedPath(sandboxDir, 'sta_setup.rpt');
    const staHoldPath = assertConfinedPath(sandboxDir, 'sta_hold.rpt');

    const guideContent = fs.existsSync(guidePath) ? fs.readFileSync(guidePath, 'utf8') : null;
    const routedDefContent = fs.existsSync(routedDefPath) ? fs.readFileSync(routedDefPath, 'utf8') : null;
    const drcContent = fs.existsSync(drcPath) ? fs.readFileSync(drcPath, 'utf8') : null;
    const spefContent = fs.existsSync(spefPath) ? fs.readFileSync(spefPath, 'utf8') : null;
    const antennaContent = fs.existsSync(antennaAfterPath)
      ? fs.readFileSync(antennaAfterPath, 'utf8')
      : fs.existsSync(antennaPath)
        ? fs.readFileSync(antennaPath, 'utf8')
        : null;
    const staContent = [
      fs.existsSync(staSetupPath) ? fs.readFileSync(staSetupPath, 'utf8') : '',
      fs.existsSync(staHoldPath) ? fs.readFileSync(staHoldPath, 'utf8') : '',
    ]
      .filter(Boolean)
      .join('\n');

    const congestion = parseGlobalRouteCongestion(rawLog);
    const grtWlMatch = rawLog.match(/Total\s+wirelength:\s*([0-9.]+)\s*um/i);
    const grtViaMatch = rawLog.match(/Total\s+(?:number\s+of\s+)?vias:\s*(\d+)/i);

    const parsedDef = routedDefContent
      ? parseRoutedDef(routedDefContent, selectedPdk.routingLayers)
      : null;
    const drcViolations = drcContent ? parseDrcReport(drcContent) : [];
    const antennaViolations = parseAntennaReport(antennaContent ?? rawLog);
    const parasitics = spefContent ? parseSpefContent(spefContent) : parseSpefContent('');
    const postRouteTiming =
      routedDefContent && parasitics.available && staContent
        ? parseOpenStaReport(staContent, 'post-route')
        : {
            stage: 'post-route' as const,
            available: false,
            wnsNs: null,
            tnsNs: null,
            worstHoldSlackNs: null,
            holdTnsNs: null,
            violationCount: 0,
            paths: [],
            notes: [
              'Post-route timing unavailable (requires detailed routing, SPEF parasitic extraction, and SDC constraints).',
            ],
          };

    const succeeded = execResult.code === 0 && (payload.stage === 'global' ? Boolean(guideContent) : Boolean(parsedDef?.ok));
    const response = emptyResponseBase(
      succeeded ? 'success' : 'error',
      true,
      succeeded
        ? `OpenROAD ${payload.stage} routing completed in ${Date.now() - startedAt} ms.`
        : `OpenROAD ${payload.stage} routing exited with code ${execResult.code}. Inspect tool logs for exact diagnostics.`,
      succeeded ? [] : [`OpenROAD exited with code ${execResult.code}`],
      validation.warnings,
      rawLog,
    );

    response.globalRouteSummary = {
      completed: Boolean(guideContent),
      estimatedWirelengthUm: grtWlMatch ? Number.parseFloat(grtWlMatch[1]) : null,
      estimatedViaCount: grtViaMatch ? Number.parseInt(grtViaMatch[1], 10) : null,
      routedNets: parsedDef?.ok ? parsedDef.layout.stats.routedNets : null,
      unroutedNets: parsedDef?.ok ? parsedDef.layout.stats.unroutedNets : null,
      guideLineCount: guideContent ? guideContent.split(/\r?\n/).length : 0,
      congestion,
    };

    const layout = parsedDef && parsedDef.ok ? parsedDef.layout : null;
    response.detailedRouteSummary = {
      completed: Boolean(layout),
      layout,
      drcViolations,
      drcSignoffNote:
        'OpenROAD TritonRoute DRC reports router-level checks only and is not equivalent to foundry signoff DRC.',
      antennaViolations,
      antennaCheckAvailable: payload.config.enableAntennaCheck && Boolean(antennaContent || /check_antennas/i.test(rawLog)),
      parasitics,
      postRouteTiming,
      repairDelta:
        payload.stage === 'repair' && payload.parentRoutingRunId && layout
          ? {
              parentRoutingRunId: payload.parentRoutingRunId,
              violationsBefore: payload.previousViolationsCount ?? 0,
              violationsAfter: drcViolations.length,
              modifiedNetCount: layout.stats.routedNets,
              viasDelta:
                payload.previousViaCount !== null
                  ? layout.stats.totalViaCount - payload.previousViaCount
                  : 0,
              wirelengthDeltaUm:
                payload.previousWirelengthUm !== null
                  ? Number((layout.stats.totalWirelengthUm - payload.previousWirelengthUm).toFixed(4))
                  : 0,
              remainingViolations: drcViolations.length,
            }
          : null,
    };

    response.artifacts = {
      defContent: routedDefContent,
      spefContent,
      drcReportContent: drcContent,
      guideContent,
    };

    return response;
  } finally {
    fs.rmSync(sandboxDir, { recursive: true, force: true });
  }
}

export interface ImportedArtifactsInput {
  defContent: string;
  lefContent?: string;
  spefContent?: string;
  drcContent?: string;
  staReportContent?: string;
  globalRouteLogContent?: string;
  projectId?: number | null;
  projectTitle?: string;
  topModule?: string;
  sourceRevision?: string;
  synthesisRunId?: string;
  floorplanRunId?: string;
  placementRunId?: string;
  ctsRunId?: string;
  pdkId?: string;
}

/**
 * Parses real external/uploaded OpenROAD DEF, LEF, SPEF, DRC, Congestion, and OpenSTA artifacts
 * so students can inspect genuine physical routing outputs even on hosts without OpenROAD installed.
 */
export function parseImportedRoutingArtifacts(
  input: ImportedArtifactsInput,
): { ok: true; response: RoutingExecutionResponse } | { ok: false; error: string } {
  if (!input.defContent || typeof input.defContent !== 'string') {
    return { ok: false, error: 'A valid routed DEF file is required.' };
  }
  if (Buffer.byteLength(input.defContent, 'utf8') > MAX_ARTIFACT_BYTES) {
    return { ok: false, error: 'DEF artifact exceeds 2 MB limit.' };
  }

  const techLayers = input.lefContent ? parseTechLefLayers(input.lefContent) : [];
  const parsedDef = parseRoutedDef(input.defContent, techLayers);
  if (!parsedDef.ok) {
    return { ok: false, error: parsedDef.error };
  }

  const layout = parsedDef.layout;
  const drcViolations = input.drcContent ? parseDrcReport(input.drcContent) : [];
  const parasitics = input.spefContent ? parseSpefContent(input.spefContent) : parseSpefContent('');
  const congestion = input.globalRouteLogContent
    ? parseGlobalRouteCongestion(input.globalRouteLogContent)
    : parseGlobalRouteCongestion('');
  const antennaViolations = input.globalRouteLogContent
    ? parseAntennaReport(input.globalRouteLogContent)
    : [];
  const postRouteTiming =
    input.staReportContent && parasitics.available
      ? parseOpenStaReport(input.staReportContent, 'post-route')
      : {
          stage: 'post-route' as const,
          available: false,
          wnsNs: null,
          tnsNs: null,
          worstHoldSlackNs: null,
          holdTnsNs: null,
          violationCount: 0,
          paths: [],
          notes: [
            parasitics.available
              ? 'Provide an OpenSTA post-route report to inspect setup and hold slacks.'
              : 'Post-route timing requires both extracted SPEF parasitics and an OpenSTA timing report.',
          ],
        };

  const routingLayers = layout.layerUsage.map((l) => l.layer);
  const minLayer = routingLayers[0] ?? 'met1';
  const maxLayer = routingLayers[routingLayers.length - 1] ?? 'met5';
  const routingRunId = `import-${crypto.randomBytes(5).toString('hex')}`;

  return {
    ok: true,
    response: {
      available: true,
      status: 'success',
      stage: 'imported',
      jobId: routingRunId,
      durationMs: 0,
      lineage: {
        projectId: input.projectId ?? null,
        projectTitle: input.projectTitle || layout.designName,
        topModule: input.topModule || layout.designName,
        sourceRevision: input.sourceRevision || 'imported-def',
        synthesisRunId: input.synthesisRunId || 'imported',
        floorplanRunId: input.floorplanRunId || 'imported',
        placementRunId: input.placementRunId || 'imported',
        ctsRunId: input.ctsRunId || 'imported',
        routingRunId,
        parentRoutingRunId: null,
        pdkId: input.pdkId || 'sky130A',
        toolVersion: `Imported DEF ${layout.defVersion}`,
        createdAt: new Date().toISOString(),
        stale: false,
        staleReason: null,
      },
      config: {
        pdkId: input.pdkId || 'sky130A',
        minRoutingLayer: minLayer,
        maxRoutingLayer: maxLayer,
        clockMinLayer: minLayer,
        clockMaxLayer: maxLayer,
        globalRoutingAdjustment: 0.3,
        allowCongestion: false,
        overflowIterations: 50,
        detailedRouteIterations: 32,
        viaInPinBottomLayer: minLayer,
        viaInPinTopLayer: minLayer,
        enableAntennaCheck: antennaViolations.length > 0,
        enableAntennaRepair: false,
        antennaDiodeCell: 'sky130_fd_sc_hd__diode_2',
        enableParasiticExtraction: parasitics.available,
        enablePostRouteTiming: postRouteTiming.available,
      },
      missingTools: [],
      missingTechFiles: [],
      setupInstructions: [],
      systemMessage: `Parsed real DEF design "${layout.designName}" (${layout.stats.routedNets}/${layout.stats.totalNets} routed nets, ${layout.stats.totalViaCount} vias, ${layout.stats.totalWirelengthUm} µm wirelength).`,
      rawLog: input.globalRouteLogContent || `Imported DEF ${layout.designName} (${layout.segments.length} metal segments, ${layout.vias.length} vias).`,
      warnings: techLayers.length === 0 ? ['No technology LEF provided; layer width/spacing specifications are shown only where present in DEF.'] : [],
      errors: [],
      globalRouteSummary: {
        completed: congestion.available,
        estimatedWirelengthUm: null,
        estimatedViaCount: null,
        routedNets: congestion.available ? layout.stats.routedNets : null,
        unroutedNets: congestion.available ? layout.stats.unroutedNets : null,
        guideLineCount: 0,
        congestion,
      },
      detailedRouteSummary: {
        completed: true,
        layout,
        drcViolations,
        drcSignoffNote:
          'Router DRC reports verify detailed-routing rules only and do not constitute foundry signoff DRC.',
        antennaViolations,
        antennaCheckAvailable: Boolean(input.globalRouteLogContent && /antenna/i.test(input.globalRouteLogContent)),
        parasitics,
        postRouteTiming,
        repairDelta: null,
      },
      artifacts: {
        defContent: input.defContent,
        spefContent: input.spefContent ?? null,
        drcReportContent: input.drcContent ?? null,
        guideContent: null,
      },
    },
  };
}
