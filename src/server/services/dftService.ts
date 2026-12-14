import crypto from 'node:crypto';
import { execFile, spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import type {
  AtpgConfig,
  AtpgRunResult,
  DftCapabilitiesResponse,
  DftCapabilityStatus,
  DftJobStatusSnapshot,
  DftRunLineage,
  DftToolProbe,
  FaultCoverageMetrics,
  FaultModelId,
  ScanArchitecture,
  ScanCellDefinition,
  ScanInsertionConfig,
  ScanInsertionRunResult,
  ScanInsertionValidationResult,
  ScanLibraryAvailability,
} from '../../types/dft.ts';
import {
  detectSequentialCellsInNetlist,
  extractScanChainsFromNetlist,
  parseAtpgAndFaultReport,
} from '../../utils/dftParsers.ts';
import { WORKER_SANDBOX_POLICY } from './edaProbe.ts';
import { assertConfinedPath, sanitizeCompilerText } from './hdlSandbox.ts';

const execFileAsync = promisify(execFile);

const DFT_TIMEOUT_MS = 30_000;
const MAX_NETLIST_BYTES = 2 * 1024 * 1024;
const SAFE_ID_REGEX = /^[A-Za-z0-9_.-]{1,64}$/;
const SAFE_PORT_REGEX = /^[A-Za-z_][A-Za-z0-9_]{0,31}$/;

const DFT_SETUP_INSTRUCTIONS = [
  'Install open-source DFT & synthesis tools on the worker host: Yosys (RTL synthesis) and Fault (open-source scan-chain insertion, ATPG, and fault simulation) or Atalanta + HOPE.',
  'Install the SkyWater SKY130A PDK via open_pdks / volare and configure PDK_ROOT so sky130_fd_sc_hd__tt_025C_1v80.lib (containing sky130_fd_sc_hd__sdfxtp_1 / sdfrtp_1 scan cells) is readable.',
  'Without host DFT binaries, use the Educational Scan-Chain Lab to study shift/capture behavior or import real scan-inserted Verilog netlists and ATPG/fault-simulation logs generated externally.',
];

interface ActiveDftJob {
  child: ChildProcess | null;
  stopped: boolean;
  snapshot: DftJobStatusSnapshot;
}

const dftJobs = new Map<string, ActiveDftJob>();

export function getDftJobStatus(jobId: string): DftJobStatusSnapshot | null {
  return dftJobs.get(jobId)?.snapshot ?? null;
}

export function stopSandboxedDftJob(jobId: string): boolean {
  const entry = dftJobs.get(jobId);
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
            // Process already terminated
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

/**
 * Inspects a real Liberty (.lib) file for muxed-D scan flip-flop cell definitions (SKY130 sdf*).
 */
function parseScanCellsFromLibertyFile(libertyPath: string, libraryName: string): ScanCellDefinition[] {
  const cells: ScanCellDefinition[] = [];
  try {
    const content = fs.readFileSync(libertyPath, 'utf8');
    const cellRegex = /cell\s*\(\s*"?([A-Za-z0-9_]*sdf[A-Za-z0-9_]*)"?\s*\)\s*\{([\s\S]{0,4000}?)\n\s*\}/gi;
    let m: RegExpExecArray | null;
    while ((m = cellRegex.exec(content)) !== null && cells.length < 32) {
      const cellName = m[1];
      const block = m[2];
      const areaMatch = block.match(/area\s*:\s*([0-9.]+)/i);
      const areaUm2 = areaMatch ? Number.parseFloat(areaMatch[1]) : null;
      const lower = cellName.toLowerCase();
      cells.push({
        cellName,
        library: libraryName,
        architecture: 'muxed-d',
        hasReset: lower.includes('sdfr') || lower.includes('sdfb'),
        hasSet: lower.includes('sdfs') || lower.includes('sdfb'),
        areaUm2: Number.isFinite(areaUm2 ?? NaN) ? areaUm2 : null,
        pins: {
          d: 'D',
          si: 'SCD',
          se: 'SCE',
          clk: 'CLK',
          q: 'Q',
        },
      });
    }
  } catch {
    // Unreadable Liberty file
  }
  return cells;
}

function probeSky130ScanLibrary(): ScanLibraryAvailability {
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
      libraryName: 'sky130_fd_sc_hd',
      version: 'not-installed',
      installed: false,
      libertyPath: null,
      scanCellsDetected: [],
      missingFiles: [
        'sky130_fd_sc_hd__tt_025C_1v80.lib (SkyWater SKY130A Liberty library with sdfxtp/sdfrtp scan cells)',
        'sky130_fd_sc_hd.v (SkyWater SKY130A Verilog cell models for ATPG/fault simulation)',
      ],
    };
  }

  const libertyPath = findFirstExisting([
    path.join(rootPath, 'libs.ref/sky130_fd_sc_hd/lib/sky130_fd_sc_hd__tt_025C_1v80.lib'),
  ]);
  const verilogLibPath = findFirstExisting([
    path.join(rootPath, 'libs.ref/sky130_fd_sc_hd/verilog/sky130_fd_sc_hd.v'),
  ]);

  const missingFiles: string[] = [];
  if (!libertyPath) missingFiles.push('sky130_fd_sc_hd__tt_025C_1v80.lib');
  if (!verilogLibPath) missingFiles.push('sky130_fd_sc_hd.v');

  let version = 'sky130A';
  const sourcesPath = path.join(rootPath, 'SOURCES');
  if (fs.existsSync(sourcesPath)) {
    try {
      const first = fs.readFileSync(sourcesPath, 'utf8').split(/\r?\n/)[0]?.trim();
      if (first) version = first.slice(0, 64);
    } catch {
      // Ignore read error
    }
  }

  const scanCellsDetected = libertyPath
    ? parseScanCellsFromLibertyFile(libertyPath, 'sky130_fd_sc_hd')
    : [];

  return {
    pdkId: 'sky130A',
    libraryName: 'sky130_fd_sc_hd',
    version,
    installed: Boolean(libertyPath && scanCellsDetected.length > 0),
    libertyPath,
    scanCellsDetected,
    missingFiles,
  };
}

export async function inspectDftCapabilities(): Promise<DftCapabilitiesResponse> {
  const [yosysPath, faultPath, atalantaPath, hopePath, openroadPath] = await Promise.all([
    probeBinary('yosys'),
    probeBinary('fault'),
    probeBinary('atalanta'),
    probeBinary('hope'),
    probeBinary('openroad'),
  ]);

  const [yosysVer, faultVer, atalantaVer, hopeVer, openroadVer] = await Promise.all([
    yosysPath ? probeVersion(yosysPath, ['-V']) : Promise.resolve(null),
    faultPath ? probeVersion(faultPath, ['--version']) : Promise.resolve(null),
    atalantaPath ? probeVersion(atalantaPath, ['-v']) : Promise.resolve(null),
    hopePath ? probeVersion(hopePath, ['-v']) : Promise.resolve(null),
    openroadPath ? probeVersion(openroadPath, ['-version']) : Promise.resolve(null),
  ]);

  const tools: DftToolProbe[] = [
    {
      id: 'yosys',
      name: 'Yosys Open Synthesis Suite',
      binary: 'yosys',
      installed: yosysPath !== null,
      path: yosysPath,
      version: yosysVer,
      capabilities: ['synthesis', 'scan_insertion'],
    },
    {
      id: 'fault',
      name: 'Fault Open-Source DFT Suite',
      binary: 'fault',
      installed: faultPath !== null,
      path: faultPath,
      version: faultVer,
      capabilities: ['scan_insertion', 'atpg', 'fault_simulation'],
    },
    {
      id: 'atalanta',
      name: 'Atalanta Stuck-At ATPG',
      binary: 'atalanta',
      installed: atalantaPath !== null,
      path: atalantaPath,
      version: atalantaVer,
      capabilities: ['atpg'],
    },
    {
      id: 'hope',
      name: 'HOPE Parallel Fault Simulator',
      binary: 'hope',
      installed: hopePath !== null,
      path: hopePath,
      version: hopeVer,
      capabilities: ['fault_simulation'],
    },
    {
      id: 'openroad',
      name: 'OpenROAD Physical Design',
      binary: 'openroad',
      installed: openroadPath !== null,
      path: openroadPath,
      version: openroadVer,
      capabilities: ['post_dft_pnr'],
    },
  ];

  const sky130Lib = probeSky130ScanLibrary();
  const scanLibraries = [sky130Lib];

  const hasScanEngine = Boolean(faultPath && yosysPath && sky130Lib.installed);
  const hasAtpgEngine = Boolean(faultPath || atalantaPath);
  const hasFaultSimEngine = Boolean(faultPath || hopePath);
  const hasPostDftPnr = Boolean(openroadPath && sky130Lib.installed);

  const capabilities: DftCapabilityStatus[] = [
    {
      id: 'scan_insertion',
      label: 'Real Scan-Chain Insertion (Muxed-D)',
      supportedOnHost: hasScanEngine,
      engine: hasScanEngine ? 'Fault + Yosys + SKY130A' : null,
      supportedArchitectures: hasScanEngine ? ['muxed-d'] : [],
      reasonIfUnsupported: hasScanEngine
        ? null
        : [
            !yosysPath ? 'yosys binary not installed' : null,
            !faultPath ? 'fault DFT binary not installed' : null,
            !sky130Lib.installed ? 'SKY130A scan-cell Liberty library (sdfxtp/sdfrtp) not installed' : null,
          ]
            .filter(Boolean)
            .join('; '),
    },
    {
      id: 'atpg',
      label: 'Automatic Test Pattern Generation (ATPG)',
      supportedOnHost: hasAtpgEngine,
      engine: faultPath ? 'Fault ATPG' : atalantaPath ? 'Atalanta' : null,
      supportedFaultModels: hasAtpgEngine ? ['stuck-at'] : [],
      reasonIfUnsupported: hasAtpgEngine
        ? null
        : 'Neither Fault nor Atalanta ATPG binary is installed on this host.',
    },
    {
      id: 'fault_simulation',
      label: 'Fault Simulation & Coverage Analysis',
      supportedOnHost: hasFaultSimEngine,
      engine: faultPath ? 'Fault Simulator' : hopePath ? 'HOPE' : null,
      supportedFaultModels: hasFaultSimEngine ? ['stuck-at'] : [],
      reasonIfUnsupported: hasFaultSimEngine
        ? null
        : 'Neither Fault nor HOPE fault simulation binary is installed on this host.',
    },
    {
      id: 'post_dft_integration',
      label: 'Post-DFT Physical Design Re-Implementation',
      supportedOnHost: hasPostDftPnr,
      engine: hasPostDftPnr ? 'OpenROAD + SKY130A' : null,
      reasonIfUnsupported: hasPostDftPnr
        ? null
        : 'OpenROAD and SKY130A PDK are required on host to re-run floorplanning/placement/routing on post-DFT netlists.',
    },
  ];

  const missingTools = tools.filter((t) => !t.installed).map((t) => t.binary);

  return {
    checkedAt: new Date().toISOString(),
    tools,
    scanLibraries,
    capabilities,
    missingTools,
    setupInstructions: DFT_SETUP_INSTRUCTIONS,
    sandboxPolicy: WORKER_SANDBOX_POLICY,
  };
}

export interface ValidatedScanInsertionPayload {
  jobId: string;
  projectId: number | null;
  projectTitle: string;
  topModule: string;
  sourceRevision: string;
  synthesisRunId: string;
  netlistContent: string;
  config: ScanInsertionConfig;
}

export function validateScanInsertionPayload(
  raw: unknown,
): { ok: true; data: ValidatedScanInsertionPayload } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Request payload must be a JSON object.' };
  }

  const body = raw as Record<string, unknown>;
  const netlistContent = typeof body.netlistContent === 'string' ? body.netlistContent : '';
  if (!netlistContent.trim()) {
    return {
      ok: false,
      error: 'A synthesized gate-level Verilog netlist is required for scan insertion.',
    };
  }
  if (Buffer.byteLength(netlistContent, 'utf8') > MAX_NETLIST_BYTES) {
    return { ok: false, error: 'Netlist exceeds maximum allowed size of 2 MB.' };
  }

  const topModuleRaw = typeof body.topModule === 'string' ? body.topModule.trim() : '';
  const topModule = topModuleRaw || 'top_module';
  if (!SAFE_ID_REGEX.test(topModule)) {
    return {
      ok: false,
      error: 'Invalid topModule name. Use only letters, numbers, underscores, dots, or hyphens.',
    };
  }

  const synthesisRunIdRaw =
    typeof body.synthesisRunId === 'string' ? body.synthesisRunId.trim() : 'synth-unlinked';
  if (!SAFE_ID_REGEX.test(synthesisRunIdRaw)) {
    return { ok: false, error: 'Invalid synthesisRunId identifier.' };
  }

  const jobIdRaw = typeof body.jobId === 'string' ? body.jobId.trim() : '';
  const jobId =
    jobIdRaw && SAFE_ID_REGEX.test(jobIdRaw)
      ? jobIdRaw
      : `scan-${crypto.randomBytes(6).toString('hex')}`;

  const projectId =
    typeof body.projectId === 'number' && Number.isInteger(body.projectId) && body.projectId > 0
      ? body.projectId
      : null;

  const projectTitle =
    typeof body.projectTitle === 'string' && body.projectTitle.trim().length > 0
      ? body.projectTitle.trim().slice(0, 120)
      : topModule;

  const sourceRevision =
    typeof body.sourceRevision === 'string' && body.sourceRevision.trim().length > 0
      ? body.sourceRevision.trim().slice(0, 48)
      : 'rev-1';

  const cfgRaw =
    body.config && typeof body.config === 'object'
      ? (body.config as Record<string, unknown>)
      : {};

  const pdkId =
    typeof cfgRaw.pdkId === 'string' && SAFE_ID_REGEX.test(cfgRaw.pdkId.trim())
      ? cfgRaw.pdkId.trim()
      : 'sky130A';

  const archRaw = typeof cfgRaw.scanArchitecture === 'string' ? cfgRaw.scanArchitecture : 'muxed-d';
  const scanArchitecture: ScanArchitecture =
    archRaw === 'clocked-scan' || archRaw === 'lssd' ? archRaw : 'muxed-d';

  const chainCount = Number(cfgRaw.chainCount ?? 1);
  if (!Number.isInteger(chainCount) || chainCount < 1 || chainCount > 32) {
    return { ok: false, error: 'chainCount must be an integer between 1 and 32.' };
  }

  const scanInPrefix =
    typeof cfgRaw.scanInPrefix === 'string' && cfgRaw.scanInPrefix.trim()
      ? cfgRaw.scanInPrefix.trim()
      : 'sin';
  const scanOutPrefix =
    typeof cfgRaw.scanOutPrefix === 'string' && cfgRaw.scanOutPrefix.trim()
      ? cfgRaw.scanOutPrefix.trim()
      : 'sout';
  const scanEnablePort =
    typeof cfgRaw.scanEnablePort === 'string' && cfgRaw.scanEnablePort.trim()
      ? cfgRaw.scanEnablePort.trim()
      : 'shift';
  const testClockPort =
    typeof cfgRaw.testClockPort === 'string' && cfgRaw.testClockPort.trim()
      ? cfgRaw.testClockPort.trim()
      : 'clk';
  const targetScanCell =
    typeof cfgRaw.targetScanCell === 'string' && cfgRaw.targetScanCell.trim()
      ? cfgRaw.targetScanCell.trim()
      : 'sky130_fd_sc_hd__sdfxtp_1';

  for (const [label, portName] of [
    ['scanInPrefix', scanInPrefix],
    ['scanOutPrefix', scanOutPrefix],
    ['scanEnablePort', scanEnablePort],
    ['testClockPort', testClockPort],
  ] as const) {
    if (!SAFE_PORT_REGEX.test(portName)) {
      return {
        ok: false,
        error: `Invalid ${label} port identifier. Use standard Verilog identifier characters only.`,
      };
    }
  }

  if (!SAFE_ID_REGEX.test(targetScanCell)) {
    return { ok: false, error: 'Invalid targetScanCell identifier.' };
  }

  return {
    ok: true,
    data: {
      jobId,
      projectId,
      projectTitle,
      topModule,
      sourceRevision,
      synthesisRunId: synthesisRunIdRaw,
      netlistContent,
      config: {
        pdkId,
        scanArchitecture,
        chainCount,
        scanInPrefix,
        scanOutPrefix,
        scanEnablePort,
        testClockPort,
        targetScanCell,
      },
    },
  };
}

export async function validateScanInsertionInputs(
  payload: ValidatedScanInsertionPayload,
): Promise<ScanInsertionValidationResult> {
  const caps = await inspectDftCapabilities();
  const detected = detectSequentialCellsInNetlist(payload.netlistContent);

  const errors: string[] = [];
  const warnings: string[] = [];
  const blockers: string[] = [];
  const missingDependencies: string[] = [];

  if (!/\bmodule\b/.test(payload.netlistContent) || !/\bendmodule\b/.test(payload.netlistContent)) {
    errors.push('Netlist does not appear to contain a valid Verilog module / endmodule definition.');
  }

  if (payload.config.scanArchitecture !== 'muxed-d') {
    errors.push(
      `Scan architecture "${payload.config.scanArchitecture}" is not supported by the open-source SKY130A / Fault toolchain (only "muxed-d" scan flip-flops are supported).`,
    );
  }

  if (detected.regularSequential.length === 0) {
    if (detected.scanCells.length > 0) {
      warnings.push(
        `Netlist already contains ${detected.scanCells.length} scan flip-flop instance(s) and 0 regular flip-flops. You can import it directly into the Real Scan Chain Viewer.`,
      );
    } else {
      warnings.push(
        'No standard sequential flip-flop cells ($_DFF_* or SKY130 dfxtp/dfrtp/dfstp) were detected in this netlist. Purely combinational designs do not require scan chains.',
      );
    }
  }

  if (
    detected.regularSequential.length > 0 &&
    payload.config.chainCount > detected.regularSequential.length
  ) {
    warnings.push(
      `Requested ${payload.config.chainCount} scan chains, but only ${detected.regularSequential.length} eligible sequential cells were found.`,
    );
  }

  const scanCap = caps.capabilities.find((c) => c.id === 'scan_insertion');
  const lib = caps.scanLibraries.find((l) => l.pdkId === payload.config.pdkId) ?? caps.scanLibraries[0];

  if (!lib || !lib.installed) {
    blockers.push(
      `Scan-cell standard library (${payload.config.pdkId} / sky130_fd_sc_hd) is not installed on this host.`,
    );
    missingDependencies.push(...(lib?.missingFiles ?? ['sky130_fd_sc_hd__tt_025C_1v80.lib']));
  }

  if (!scanCap?.supportedOnHost) {
    if (scanCap?.reasonIfUnsupported) {
      blockers.push(scanCap.reasonIfUnsupported);
    }
    for (const toolId of ['yosys', 'fault'] as const) {
      const t = caps.tools.find((item) => item.id === toolId);
      if (t && !t.installed) {
        missingDependencies.push(`${t.binary} (${t.name})`);
      }
    }
  }

  const valid = errors.length === 0;
  const canExecuteOnHost =
    valid && blockers.length === 0 && detected.regularSequential.length > 0;

  return {
    valid,
    canExecuteOnHost,
    eligibleSequentialCount: detected.regularSequential.length,
    eligibleSequentialCells: detected.regularSequential,
    errors,
    warnings,
    blockers,
    missingDependencies: Array.from(new Set(missingDependencies)),
  };
}

function runSpawnedCommand(
  binaryPath: string,
  args: string[],
  cwd: string,
  jobEntry: ActiveDftJob,
): Promise<{ code: number | null; stdout: string; stderr: string; timedOut: boolean }> {
  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const child = spawn(binaryPath, args, {
      cwd,
      shell: false,
      env: {
        PATH: '/usr/bin:/bin:/usr/local/bin',
        LC_ALL: 'C',
        HOME: cwd,
        TMPDIR: cwd,
      },
    });
    jobEntry.child = child;

    const timer = setTimeout(() => {
      timedOut = true;
      try {
        child.kill('SIGTERM');
      } catch {
        // Ignore
      }
    }, DFT_TIMEOUT_MS);

    child.stdout.on('data', (chunk: Buffer) => {
      if (stdout.length < 256_000) stdout += chunk.toString('utf8');
    });
    child.stderr.on('data', (chunk: Buffer) => {
      if (stderr.length < 256_000) stderr += chunk.toString('utf8');
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      jobEntry.child = null;
      resolve({ code: -1, stdout, stderr: `${stderr}\n${err.message}`, timedOut });
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      jobEntry.child = null;
      resolve({ code, stdout, stderr, timedOut });
    });
  });
}

export async function runSandboxedScanInsertion(
  payload: ValidatedScanInsertionPayload,
): Promise<ScanInsertionRunResult> {
  const startedAt = Date.now();
  const caps = await inspectDftCapabilities();
  const validation = await validateScanInsertionInputs(payload);

  const lib = caps.scanLibraries.find((l) => l.pdkId === payload.config.pdkId) ?? caps.scanLibraries[0];
  const faultTool = caps.tools.find((t) => t.id === 'fault');
  const yosysTool = caps.tools.find((t) => t.id === 'yosys');

  const toolVersions: Record<string, string> = {};
  if (yosysTool?.version) toolVersions['yosys'] = yosysTool.version;
  if (faultTool?.version) toolVersions['fault'] = faultTool.version;

  const lineage: DftRunLineage = {
    projectId: payload.projectId,
    projectTitle: payload.projectTitle,
    topModule: payload.topModule,
    sourceRevision: payload.sourceRevision,
    synthesisRunId: payload.synthesisRunId,
    scanInsertionRunId: payload.jobId,
    atpgRunId: null,
    faultSimulationRunId: null,
    postDftPhysicalRunId: null,
    preDftPhysicalInvalidated: true,
    pdkId: payload.config.pdkId,
    libraryVersion: lib?.version ?? 'not-installed',
    toolVersions,
    createdAt: new Date().toISOString(),
  };

  // Fail closed when validation fails or host DFT tools/libraries are absent.
  // Never fabricate a fake scan-inserted netlist or synthetic chains.
  if (!validation.valid || !faultTool?.installed || !faultTool.path || !yosysTool?.installed || !lib?.installed || !lib.libertyPath) {
    const missingTools = [
      !yosysTool?.installed ? 'yosys' : null,
      !faultTool?.installed ? 'fault' : null,
    ].filter((x): x is string => Boolean(x));

    const missingLibraries = !lib?.installed ? lib?.missingFiles ?? ['sky130_fd_sc_hd__tt_025C_1v80.lib'] : [];

    const reasonParts = [...validation.errors, ...validation.blockers];
    const message =
      reasonParts.length > 0
        ? reasonParts.join(' ')
        : 'Host scan-insertion toolchain is unavailable. No synthetic scan-inserted netlist was generated.';

    return {
      available: false,
      isEducationalExample: false,
      status: validation.valid ? 'unavailable' : 'failed',
      jobId: payload.jobId,
      durationMs: Date.now() - startedAt,
      lineage,
      config: payload.config,
      toolName: faultTool?.installed ? 'Fault + Yosys' : null,
      toolVersion: faultTool?.version ?? null,
      originalSequentialCount: validation.eligibleSequentialCount,
      insertedScanCellCount: 0,
      additionalCellCount: 0,
      estimatedAreaDeltaUm2: null,
      chains: [],
      scanInsertedNetlist: null,
      artifactRefs: [],
      missingTools,
      missingLibraries,
      systemMessage: message,
      rawLog: `Scan insertion blocked (fail-closed):\n${message}\nEligible regular flip-flops detected in input netlist: ${validation.eligibleSequentialCount}`,
    };
  }

  const jobEntry: ActiveDftJob = {
    child: null,
    stopped: false,
    snapshot: {
      jobId: payload.jobId,
      kind: 'scan_insertion',
      status: 'running',
      activeStep: 'Preparing ephemeral DFT sandbox workspace',
      startedAt: new Date().toISOString(),
      finishedAt: null,
      error: null,
    },
  };
  dftJobs.set(payload.jobId, jobEntry);

  const sandboxDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vlsi-dft-scan-'));
  try {
    const inputNetlistPath = assertConfinedPath(sandboxDir, 'synth_in.v');
    const outputNetlistPath = assertConfinedPath(sandboxDir, 'scan_out.v');
    fs.writeFileSync(inputNetlistPath, payload.netlistContent, 'utf8');

    jobEntry.snapshot.activeStep = 'Executing Fault scan-chain stitching against SKY130A Liberty';

    const args = [
      'chain',
      '-l',
      lib.libertyPath,
      '-c',
      payload.config.testClockPort,
      '--sin',
      payload.config.scanInPrefix,
      '--sout',
      payload.config.scanOutPrefix,
      '--shift',
      payload.config.scanEnablePort,
      '-o',
      outputNetlistPath,
      inputNetlistPath,
    ];

    const execResult = await runSpawnedCommand(faultTool.path, args, sandboxDir, jobEntry);
    const combinedLog = sanitizeCompilerText(`${execResult.stdout}\n${execResult.stderr}`, sandboxDir);

    if (jobEntry.stopped) {
      return {
        available: true,
        isEducationalExample: false,
        status: 'stopped',
        jobId: payload.jobId,
        durationMs: Date.now() - startedAt,
        lineage,
        config: payload.config,
        toolName: 'Fault',
        toolVersion: faultTool.version,
        originalSequentialCount: validation.eligibleSequentialCount,
        insertedScanCellCount: 0,
        additionalCellCount: 0,
        estimatedAreaDeltaUm2: null,
        chains: [],
        scanInsertedNetlist: null,
        artifactRefs: [],
        missingTools: [],
        missingLibraries: [],
        systemMessage: 'Scan insertion job was stopped by user request.',
        rawLog: combinedLog,
      };
    }

    if (execResult.timedOut || execResult.code !== 0 || !fs.existsSync(outputNetlistPath)) {
      const errMsg = execResult.timedOut
        ? 'Scan insertion exceeded the 30-second sandbox execution limit.'
        : `Fault scan-chain insertion exited with status ${execResult.code}.`;
      jobEntry.snapshot = {
        ...jobEntry.snapshot,
        status: 'failed',
        activeStep: 'Failed',
        finishedAt: new Date().toISOString(),
        error: errMsg,
      };

      return {
        available: true,
        isEducationalExample: false,
        status: 'failed',
        jobId: payload.jobId,
        durationMs: Date.now() - startedAt,
        lineage,
        config: payload.config,
        toolName: 'Fault',
        toolVersion: faultTool.version,
        originalSequentialCount: validation.eligibleSequentialCount,
        insertedScanCellCount: 0,
        additionalCellCount: 0,
        estimatedAreaDeltaUm2: null,
        chains: [],
        scanInsertedNetlist: null,
        artifactRefs: [],
        missingTools: [],
        missingLibraries: [],
        systemMessage: errMsg,
        rawLog: combinedLog,
      };
    }

    const scanInsertedNetlist = fs.readFileSync(outputNetlistPath, 'utf8');
    const chains = extractScanChainsFromNetlist(
      scanInsertedNetlist,
      payload.config.scanInPrefix,
      payload.config.scanOutPrefix,
      payload.config.scanEnablePort,
    );
    const postDetect = detectSequentialCellsInNetlist(scanInsertedNetlist);
    const preDetect = detectSequentialCellsInNetlist(payload.netlistContent);
    const insertedScanCellCount =
      chains.reduce((acc, c) => acc + c.length, 0) || postDetect.scanCells.length;
    const additionalCellCount = Math.max(0, postDetect.totalCellCount - preDetect.totalCellCount);

    const matchedLibCell = lib.scanCellsDetected.find(
      (c) => c.cellName === payload.config.targetScanCell,
    );
    const estimatedAreaDeltaUm2 =
      matchedLibCell?.areaUm2 != null && insertedScanCellCount > 0
        ? Number((matchedLibCell.areaUm2 * 0.25 * insertedScanCellCount).toFixed(2))
        : null;

    jobEntry.snapshot = {
      ...jobEntry.snapshot,
      status: 'completed',
      activeStep: 'Completed',
      finishedAt: new Date().toISOString(),
      error: null,
    };

    return {
      available: true,
      isEducationalExample: false,
      status: 'success',
      jobId: payload.jobId,
      durationMs: Date.now() - startedAt,
      lineage,
      config: payload.config,
      toolName: 'Fault',
      toolVersion: faultTool.version,
      originalSequentialCount: validation.eligibleSequentialCount,
      insertedScanCellCount,
      additionalCellCount,
      estimatedAreaDeltaUm2,
      chains,
      scanInsertedNetlist,
      artifactRefs: [{ name: `${payload.topModule}_scan.v`, kind: 'scan_netlist' }],
      missingTools: [],
      missingLibraries: [],
      systemMessage: `Scan insertion succeeded: ${insertedScanCellCount} scan flip-flops stitched across ${chains.length} chain(s).`,
      rawLog: combinedLog,
    };
  } finally {
    try {
      fs.rmSync(sandboxDir, { recursive: true, force: true });
    } catch {
      // Best-effort cleanup
    }
  }
}

export interface ValidatedAtpgPayload {
  jobId: string;
  projectId: number | null;
  projectTitle: string;
  topModule: string;
  sourceRevision: string;
  synthesisRunId: string;
  scanInsertionRunId: string;
  scanNetlistContent: string;
  config: AtpgConfig;
}

export function validateAtpgPayload(
  raw: unknown,
): { ok: true; data: ValidatedAtpgPayload } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Request payload must be a JSON object.' };
  }

  const body = raw as Record<string, unknown>;
  const scanNetlistContent =
    typeof body.scanNetlistContent === 'string' ? body.scanNetlistContent : '';
  if (!scanNetlistContent.trim()) {
    return {
      ok: false,
      error: 'A scan-inserted gate-level Verilog netlist is required for ATPG execution.',
    };
  }
  if (Buffer.byteLength(scanNetlistContent, 'utf8') > MAX_NETLIST_BYTES) {
    return { ok: false, error: 'Scan netlist exceeds maximum allowed size of 2 MB.' };
  }

  const topModule =
    typeof body.topModule === 'string' && body.topModule.trim()
      ? body.topModule.trim()
      : 'top_module';
  if (!SAFE_ID_REGEX.test(topModule)) {
    return { ok: false, error: 'Invalid topModule identifier.' };
  }

  const synthesisRunId =
    typeof body.synthesisRunId === 'string' && body.synthesisRunId.trim()
      ? body.synthesisRunId.trim()
      : 'synth-unlinked';
  const scanInsertionRunId =
    typeof body.scanInsertionRunId === 'string' && body.scanInsertionRunId.trim()
      ? body.scanInsertionRunId.trim()
      : 'scan-unlinked';

  if (!SAFE_ID_REGEX.test(synthesisRunId) || !SAFE_ID_REGEX.test(scanInsertionRunId)) {
    return { ok: false, error: 'Invalid synthesisRunId or scanInsertionRunId.' };
  }

  const jobIdRaw = typeof body.jobId === 'string' ? body.jobId.trim() : '';
  const jobId =
    jobIdRaw && SAFE_ID_REGEX.test(jobIdRaw)
      ? jobIdRaw
      : `atpg-${crypto.randomBytes(6).toString('hex')}`;

  const projectId =
    typeof body.projectId === 'number' && Number.isInteger(body.projectId) && body.projectId > 0
      ? body.projectId
      : null;

  const projectTitle =
    typeof body.projectTitle === 'string' && body.projectTitle.trim().length > 0
      ? body.projectTitle.trim().slice(0, 120)
      : topModule;

  const sourceRevision =
    typeof body.sourceRevision === 'string' && body.sourceRevision.trim().length > 0
      ? body.sourceRevision.trim().slice(0, 48)
      : 'rev-1';

  const cfgRaw =
    body.config && typeof body.config === 'object'
      ? (body.config as Record<string, unknown>)
      : {};
  const faultModel: FaultModelId = cfgRaw.faultModel === 'transition' ? 'transition' : 'stuck-at';
  const maxPatterns = Number(cfgRaw.maxPatterns ?? 256);
  const abortLimit = Number(cfgRaw.abortLimit ?? 10);
  if (!Number.isInteger(maxPatterns) || maxPatterns < 1 || maxPatterns > 50_000) {
    return { ok: false, error: 'maxPatterns must be an integer between 1 and 50000.' };
  }
  if (!Number.isInteger(abortLimit) || abortLimit < 1 || abortLimit > 1000) {
    return { ok: false, error: 'abortLimit must be an integer between 1 and 1000.' };
  }

  return {
    ok: true,
    data: {
      jobId,
      projectId,
      projectTitle,
      topModule,
      sourceRevision,
      synthesisRunId,
      scanInsertionRunId,
      scanNetlistContent,
      config: {
        faultModel,
        maxPatterns,
        abortLimit,
        compactPatterns: cfgRaw.compactPatterns !== false,
      },
    },
  };
}

function buildUnavailableCoverage(faultModel: FaultModelId): FaultCoverageMetrics {
  return {
    available: false,
    toolName: null,
    faultModel,
    totalModeledFaults: 0,
    detectedFaults: 0,
    undetectedFaults: 0,
    abortedFaults: 0,
    untestableFaults: null,
    faultCoveragePercent: null,
    faultCoverageFormula: 'Detected / Total Modeled Faults',
    testCoveragePercent: null,
    testCoverageFormula: 'Detected / (Total Modeled - Untestable)',
    faultSimulationStatus: 'unavailable',
    faultRecords: [],
  };
}

export async function runSandboxedAtpg(payload: ValidatedAtpgPayload): Promise<AtpgRunResult> {
  const startedAt = Date.now();
  const caps = await inspectDftCapabilities();
  const faultTool = caps.tools.find((t) => t.id === 'fault');
  const atalantaTool = caps.tools.find((t) => t.id === 'atalanta');
  const sky130Lib = caps.scanLibraries[0];

  const toolVersions: Record<string, string> = {};
  if (faultTool?.version) toolVersions['fault'] = faultTool.version;
  if (atalantaTool?.version) toolVersions['atalanta'] = atalantaTool.version;

  const lineage: DftRunLineage = {
    projectId: payload.projectId,
    projectTitle: payload.projectTitle,
    topModule: payload.topModule,
    sourceRevision: payload.sourceRevision,
    synthesisRunId: payload.synthesisRunId,
    scanInsertionRunId: payload.scanInsertionRunId,
    atpgRunId: payload.jobId,
    faultSimulationRunId: payload.jobId,
    postDftPhysicalRunId: null,
    preDftPhysicalInvalidated: true,
    pdkId: sky130Lib?.pdkId ?? 'sky130A',
    libraryVersion: sky130Lib?.version ?? 'not-installed',
    toolVersions,
    createdAt: new Date().toISOString(),
  };

  if (payload.config.faultModel === 'transition') {
    const msg =
      'Transition-delay ATPG is not supported by the open-source Fault/Atalanta toolchain configured on this host (only single stuck-at fault modeling is supported when Fault or Atalanta is installed).';
    return {
      available: false,
      isEducationalExample: false,
      status: 'unavailable',
      jobId: payload.jobId,
      durationMs: Date.now() - startedAt,
      lineage,
      config: payload.config,
      toolName: null,
      toolVersion: null,
      patternCount: 0,
      patterns: [],
      coverage: buildUnavailableCoverage('transition'),
      missingTools: faultTool?.installed ? [] : ['fault', 'atalanta'],
      systemMessage: msg,
      rawLog: `ATPG blocked (unsupported fault model): ${msg}`,
      artifactRefs: [],
    };
  }

  const activeEngine = faultTool?.installed && faultTool.path ? faultTool : atalantaTool?.installed && atalantaTool.path ? atalantaTool : null;

  // Fail closed when no real ATPG engine is installed on host. Never fabricate vectors or coverage.
  if (!activeEngine || !activeEngine.path) {
    const msg =
      'No real ATPG engine (Fault or Atalanta) is installed on this host. Zero synthetic test patterns or fault coverage percentages were generated. Import a genuine Fault/Atalanta report to analyze real coverage.';
    return {
      available: false,
      isEducationalExample: false,
      status: 'unavailable',
      jobId: payload.jobId,
      durationMs: Date.now() - startedAt,
      lineage,
      config: payload.config,
      toolName: null,
      toolVersion: null,
      patternCount: 0,
      patterns: [],
      coverage: buildUnavailableCoverage(payload.config.faultModel),
      missingTools: ['fault', 'atalanta'],
      systemMessage: msg,
      rawLog: `ATPG unavailable (fail-closed):\n${msg}`,
      artifactRefs: [],
    };
  }

  const jobEntry: ActiveDftJob = {
    child: null,
    stopped: false,
    snapshot: {
      jobId: payload.jobId,
      kind: 'atpg',
      status: 'running',
      activeStep: `Running ${activeEngine.name} stuck-at ATPG`,
      startedAt: new Date().toISOString(),
      finishedAt: null,
      error: null,
    },
  };
  dftJobs.set(payload.jobId, jobEntry);

  const sandboxDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vlsi-dft-atpg-'));
  try {
    const scanNetlistPath = assertConfinedPath(sandboxDir, 'scan_netlist.v');
    const outReportPath = assertConfinedPath(sandboxDir, 'atpg_output.json');
    fs.writeFileSync(scanNetlistPath, payload.scanNetlistContent, 'utf8');

    const args =
      activeEngine.id === 'fault'
        ? [
            '-v',
            String(payload.config.maxPatterns),
            '-o',
            outReportPath,
            scanNetlistPath,
          ]
        : ['-t', outReportPath, scanNetlistPath];

    const execResult = await runSpawnedCommand(activeEngine.path, args, sandboxDir, jobEntry);
    const combinedLog = sanitizeCompilerText(`${execResult.stdout}\n${execResult.stderr}`, sandboxDir);

    if (jobEntry.stopped) {
      return {
        available: true,
        isEducationalExample: false,
        status: 'stopped',
        jobId: payload.jobId,
        durationMs: Date.now() - startedAt,
        lineage,
        config: payload.config,
        toolName: activeEngine.name,
        toolVersion: activeEngine.version,
        patternCount: 0,
        patterns: [],
        coverage: buildUnavailableCoverage(payload.config.faultModel),
        missingTools: [],
        systemMessage: 'ATPG job was stopped by user request.',
        rawLog: combinedLog,
        artifactRefs: [],
      };
    }

    const reportText = fs.existsSync(outReportPath)
      ? fs.readFileSync(outReportPath, 'utf8')
      : combinedLog;
    const parsed = parseAtpgAndFaultReport(reportText, payload.config.faultModel, activeEngine.name);

    if (execResult.timedOut || execResult.code !== 0) {
      const errMsg = execResult.timedOut
        ? 'ATPG exceeded the 30-second sandbox execution limit.'
        : `${activeEngine.name} exited with status ${execResult.code}.`;
      jobEntry.snapshot = {
        ...jobEntry.snapshot,
        status: 'failed',
        activeStep: 'Failed',
        finishedAt: new Date().toISOString(),
        error: errMsg,
      };
      return {
        available: true,
        isEducationalExample: false,
        status: 'failed',
        jobId: payload.jobId,
        durationMs: Date.now() - startedAt,
        lineage,
        config: payload.config,
        toolName: activeEngine.name,
        toolVersion: activeEngine.version,
        patternCount: parsed.patterns.length,
        patterns: parsed.patterns,
        coverage: parsed.coverage,
        missingTools: [],
        systemMessage: errMsg,
        rawLog: combinedLog,
        artifactRefs: [],
      };
    }

    jobEntry.snapshot = {
      ...jobEntry.snapshot,
      status: 'completed',
      activeStep: 'Completed',
      finishedAt: new Date().toISOString(),
      error: null,
    };

    return {
      available: true,
      isEducationalExample: false,
      status: 'success',
      jobId: payload.jobId,
      durationMs: Date.now() - startedAt,
      lineage,
      config: payload.config,
      toolName: activeEngine.name,
      toolVersion: activeEngine.version,
      patternCount: parsed.patterns.length,
      patterns: parsed.patterns,
      coverage: parsed.coverage,
      missingTools: [],
      systemMessage: `ATPG completed with ${parsed.patterns.length} pattern(s) via ${activeEngine.name}.`,
      rawLog: combinedLog,
      artifactRefs: [{ name: `${payload.topModule}_atpg.json`, kind: 'atpg_patterns' }],
    };
  } finally {
    try {
      fs.rmSync(sandboxDir, { recursive: true, force: true });
    } catch {
      // Best-effort cleanup
    }
  }
}

export interface ImportedDftArtifactsResult {
  scanResult: ScanInsertionRunResult | null;
  atpgResult: AtpgRunResult | null;
  warnings: string[];
}

export function parseImportedDftArtifacts(raw: unknown):
  | { ok: true; data: ImportedDftArtifactsResult }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Artifact import payload must be a JSON object.' };
  }

  const body = raw as Record<string, unknown>;
  const scanNetlistContent =
    typeof body.scanNetlistContent === 'string' ? body.scanNetlistContent : '';
  const atpgReportContent =
    typeof body.atpgReportContent === 'string' ? body.atpgReportContent : '';

  if (!scanNetlistContent.trim() && !atpgReportContent.trim()) {
    return {
      ok: false,
      error:
        'Provide at least one genuine artifact: a scan-inserted Verilog netlist or an ATPG/fault-simulation report.',
    };
  }

  if (
    Buffer.byteLength(scanNetlistContent, 'utf8') > MAX_NETLIST_BYTES ||
    Buffer.byteLength(atpgReportContent, 'utf8') > MAX_NETLIST_BYTES
  ) {
    return { ok: false, error: 'Uploaded artifact exceeds the 2 MB limit.' };
  }

  const topModule =
    typeof body.topModule === 'string' && SAFE_ID_REGEX.test(body.topModule.trim())
      ? body.topModule.trim()
      : 'imported_dft_design';
  const projectTitle =
    typeof body.projectTitle === 'string' && body.projectTitle.trim()
      ? body.projectTitle.trim().slice(0, 120)
      : topModule;
  const projectId =
    typeof body.projectId === 'number' && Number.isInteger(body.projectId) && body.projectId > 0
      ? body.projectId
      : null;
  const synthesisRunId =
    typeof body.synthesisRunId === 'string' && SAFE_ID_REGEX.test(body.synthesisRunId.trim())
      ? body.synthesisRunId.trim()
      : `synth-ext-${crypto.randomBytes(3).toString('hex')}`;
  const faultModel: FaultModelId = body.faultModel === 'transition' ? 'transition' : 'stuck-at';
  const toolNameHint =
    typeof body.toolNameHint === 'string' && body.toolNameHint.trim()
      ? body.toolNameHint.trim().slice(0, 48)
      : 'Imported External DFT Tool';

  const scanRunId = `scan-import-${crypto.randomBytes(4).toString('hex')}`;
  const atpgRunId = `atpg-import-${crypto.randomBytes(4).toString('hex')}`;
  const nowIso = new Date().toISOString();
  const warnings: string[] = [];

  let scanResult: ScanInsertionRunResult | null = null;
  if (scanNetlistContent.trim()) {
    const chains = extractScanChainsFromNetlist(scanNetlistContent);
    const detected = detectSequentialCellsInNetlist(scanNetlistContent);
    if (chains.length === 0) {
      warnings.push(
        'No scan flip-flop cells (sdf* / scan_dff / sff) were detected in the imported Verilog netlist.',
      );
    }

    const totalScanCells = chains.reduce((acc, c) => acc + c.length, 0);
    const lineage: DftRunLineage = {
      projectId,
      projectTitle,
      topModule,
      sourceRevision: 'imported-netlist',
      synthesisRunId,
      scanInsertionRunId: scanRunId,
      atpgRunId: atpgReportContent.trim() ? atpgRunId : null,
      faultSimulationRunId: atpgReportContent.trim() ? atpgRunId : null,
      postDftPhysicalRunId: null,
      preDftPhysicalInvalidated: true,
      pdkId: 'sky130A',
      libraryVersion: 'imported-external',
      toolVersions: { importedScanTool: toolNameHint },
      createdAt: nowIso,
    };

    scanResult = {
      available: chains.length > 0,
      isEducationalExample: false,
      status: chains.length > 0 ? 'success' : 'failed',
      jobId: scanRunId,
      durationMs: 0,
      lineage,
      config: {
        pdkId: 'sky130A',
        scanArchitecture: 'muxed-d',
        chainCount: Math.max(1, chains.length),
        scanInPrefix: chains[0]?.scanInPort ?? 'sin',
        scanOutPrefix: chains[0]?.scanOutPort ?? 'sout',
        scanEnablePort: chains[0]?.scanEnablePort ?? 'shift',
        testClockPort: chains[0]?.clockNet ?? 'clk',
        targetScanCell: chains[0]?.cells[0]?.cellType ?? 'sky130_fd_sc_hd__sdfxtp_1',
      },
      toolName: `${toolNameHint} (Imported Artifact)`,
      toolVersion: 'external-import',
      originalSequentialCount: totalScanCells + detected.regularSequential.length,
      insertedScanCellCount: totalScanCells,
      additionalCellCount: 0,
      estimatedAreaDeltaUm2: null,
      chains,
      scanInsertedNetlist: scanNetlistContent,
      artifactRefs: [{ name: `${topModule}_scan_imported.v`, kind: 'imported_scan_netlist' }],
      missingTools: [],
      missingLibraries: [],
      systemMessage:
        chains.length > 0
          ? `Imported scan-inserted netlist: extracted ${totalScanCells} scan cells across ${chains.length} chain(s).`
          : 'Imported netlist contained no recognized scan flip-flop cells.',
      rawLog: `Imported external scan-inserted netlist (${Buffer.byteLength(scanNetlistContent, 'utf8')} bytes).`,
    };
  }

  let atpgResult: AtpgRunResult | null = null;
  if (atpgReportContent.trim()) {
    const parsed = parseAtpgAndFaultReport(atpgReportContent, faultModel, toolNameHint);
    if (!parsed.coverage.available && parsed.patterns.length === 0) {
      warnings.push(
        'No recognized Fault JSON or Atalanta/HOPE fault-coverage records were found in the imported ATPG report.',
      );
    }

    const lineage: DftRunLineage = {
      projectId,
      projectTitle,
      topModule,
      sourceRevision: 'imported-report',
      synthesisRunId,
      scanInsertionRunId: scanResult?.jobId ?? (typeof body.scanInsertionRunId === 'string' && SAFE_ID_REGEX.test(body.scanInsertionRunId.trim()) ? body.scanInsertionRunId.trim() : null),
      atpgRunId,
      faultSimulationRunId: atpgRunId,
      postDftPhysicalRunId: null,
      preDftPhysicalInvalidated: true,
      pdkId: 'sky130A',
      libraryVersion: 'imported-external',
      toolVersions: { importedAtpgTool: parsed.coverage.toolName ?? toolNameHint },
      createdAt: nowIso,
    };

    atpgResult = {
      available: parsed.coverage.available || parsed.patterns.length > 0,
      isEducationalExample: false,
      status: parsed.coverage.available || parsed.patterns.length > 0 ? 'success' : 'failed',
      jobId: atpgRunId,
      durationMs: 0,
      lineage,
      config: {
        faultModel,
        maxPatterns: Math.max(parsed.patterns.length, 256),
        abortLimit: 10,
        compactPatterns: true,
      },
      toolName: parsed.coverage.toolName ?? toolNameHint,
      toolVersion: 'external-import',
      patternCount: parsed.patterns.length,
      patterns: parsed.patterns,
      coverage: parsed.coverage,
      missingTools: [],
      systemMessage:
        parsed.coverage.available
          ? `Imported real ATPG/fault report: ${parsed.coverage.detectedFaults}/${parsed.coverage.totalModeledFaults} faults detected (${parsed.patterns.length} pattern(s)).`
          : parsed.patterns.length > 0
            ? `Imported ${parsed.patterns.length} ATPG pattern(s) without fault summary counts.`
            : 'Unable to extract fault coverage or test patterns from uploaded report.',
      rawLog: atpgReportContent.slice(0, 8000),
      artifactRefs: [{ name: `${topModule}_atpg_imported.rpt`, kind: 'imported_atpg_report' }],
    };
  }

  return {
    ok: true,
    data: {
      scanResult,
      atpgResult,
      warnings,
    },
  };
}
