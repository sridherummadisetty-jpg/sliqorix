import crypto from 'node:crypto';
import { BIST_VERILOG_EXAMPLES } from '../../data/bistEducationalContent.ts';
import type {
  BistCapabilitiesResponse,
  BistReportPayload,
  BistRunRecord,
  DataBackgroundMode,
  LbistCutFaultMode,
  LbistRunResult,
  LfsrSimulationResult,
  MarchAlgorithmId,
  MemoryFaultKind,
  MemoryTestResult,
  MisrSimulationResult,
} from '../../types/bist.ts';
import {
  LFSR_MAX_CYCLES,
  MEMORY_MAX_DEPTH,
  MEMORY_MAX_WIDTH,
  MISR_MAX_VECTORS,
  runLbistSimulation,
  runLfsrSimulation,
  runMemoryMarchTest,
  runMisrSimulation,
  SIGNATURE_ALIASING_EXPLANATION,
} from '../../utils/bistEngine.ts';
import { inspectEdaCapabilities, WORKER_SANDBOX_POLICY } from './edaProbe.ts';
import {
  runSandboxedHdlCompile,
  runSandboxedHdlSimulate,
  validateHdlJobPayload,
} from './hdlSandbox.ts';

const SAFE_ID_REGEX = /^[A-Za-z0-9_.-]{1,64}$/;

const POST_BIST_PHYSICAL_NOTICE =
  'Adding LBIST/MBIST hardware (LFSR, MISR, BIST controller, test multiplexers) modifies the gate-level netlist, silicon area, routing congestion, and timing paths. Pre-BIST synthesis, timing, routing, and DRC/LVS runs are INVALIDATED for the BIST-enabled revision and must be re-executed on the new netlist.';

const BIST_SETUP_GUIDANCE = [
  'Install Icarus Verilog (iverilog + vvp) on the worker host to compile and simulate the 8 BIST/MBIST Verilog examples and inspect real IEEE 1364 VCD waveforms.',
  'Install Yosys and SkyWater SKY130A PDK to synthesize BIST RTL modules into gate-level standard cells and measure actual cell counts and area.',
  'Install OpenROAD to re-run floorplanning, placement, CTS, and routing after integrating BIST hardware into your design revision.',
];

export async function inspectBistCapabilities(): Promise<BistCapabilitiesResponse> {
  const eda = await inspectEdaCapabilities();
  const iverilog = eda.tools.find((t) => t.id === 'iverilog');
  const vvp = eda.tools.find((t) => t.id === 'vvp');
  const yosys = eda.tools.find((t) => t.id === 'yosys');
  const openroad = eda.tools.find((t) => t.id === 'openroad');

  const hasHdlSim = Boolean(iverilog?.installed && vvp?.installed);
  const hasSynth = Boolean(yosys?.installed);
  const hasPnr = Boolean(openroad?.installed);

  const missingEdaTools: string[] = [];
  if (!iverilog?.installed) missingEdaTools.push('iverilog');
  if (!vvp?.installed) missingEdaTools.push('vvp');
  if (!yosys?.installed) missingEdaTools.push('yosys');
  if (!openroad?.installed) missingEdaTools.push('openroad');

  return {
    checkedAt: new Date().toISOString(),
    capabilities: [
      {
        id: 'educational_simulators',
        label: 'Interactive Educational BIST & MBIST Simulators',
        available: true,
        engine: 'VLSI Studio Deterministic BIST Engine',
        reasonIfUnavailable: null,
      },
      {
        id: 'hdl_compile_sim',
        label: 'Real BIST Verilog Compilation & VCD Simulation',
        available: hasHdlSim,
        engine: hasHdlSim ? 'Icarus Verilog (iverilog + vvp)' : null,
        reasonIfUnavailable: hasHdlSim
          ? null
          : 'Icarus Verilog (iverilog / vvp) is not installed on this host. Compilation and waveform execution fail closed without fabricating output.',
      },
      {
        id: 'bist_synthesis',
        label: 'BIST RTL Synthesis & Cell Overhead Analysis',
        available: hasSynth,
        engine: hasSynth ? 'Yosys Open Synthesis Suite' : null,
        reasonIfUnavailable: hasSynth
          ? null
          : 'Yosys is not installed on this host. Synthesizing BIST hardware into standard cells requires Yosys + SKY130A.',
      },
      {
        id: 'post_bist_pnr',
        label: 'Post-BIST Physical Design Re-Implementation',
        available: hasPnr,
        engine: hasPnr ? 'OpenROAD Physical Design' : null,
        reasonIfUnavailable: hasPnr
          ? null
          : 'OpenROAD is not installed on this host. Re-implementing physical layouts for post-BIST netlists requires OpenROAD.',
      },
    ],
    missingEdaTools,
    setupGuidance: BIST_SETUP_GUIDANCE,
    sandboxPolicy: WORKER_SANDBOX_POLICY,
  };
}

export function executeLfsrApi(raw: unknown):
  | { ok: true; result: LfsrSimulationResult }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Request payload must be a JSON object.' };
  }
  const body = raw as Record<string, unknown>;
  const width = Number(body.width ?? 4);
  const seed = Number(body.seed ?? 9);
  const cycles = Number(body.cycles ?? 15);
  const polynomialId = typeof body.polynomialId === 'string' ? body.polynomialId.trim() : 'p4-max';

  if (!Number.isFinite(width) || !Number.isFinite(seed) || !Number.isFinite(cycles)) {
    return { ok: false, error: 'Numeric width, seed, and cycles are required.' };
  }
  if (cycles < 1 || cycles > LFSR_MAX_CYCLES) {
    return { ok: false, error: `Cycles must be between 1 and ${LFSR_MAX_CYCLES}.` };
  }

  const result = runLfsrSimulation({ width, seed, polynomialId, cycles });
  if (!result.valid) {
    return { ok: false, error: result.error ?? 'Invalid LFSR configuration.' };
  }
  return { ok: true, result };
}

export function executeMisrApi(raw: unknown):
  | { ok: true; result: MisrSimulationResult }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Request payload must be a JSON object.' };
  }
  const body = raw as Record<string, unknown>;
  const width = Number(body.width ?? 4);
  const seed = Number(body.seed ?? 0);
  const polynomialId = typeof body.polynomialId === 'string' ? body.polynomialId.trim() : 'p4-max';
  const rawVectors = Array.isArray(body.inputVectors) ? body.inputVectors : [];
  if (rawVectors.length === 0 || rawVectors.length > MISR_MAX_VECTORS) {
    return { ok: false, error: `Provide between 1 and ${MISR_MAX_VECTORS} input vectors.` };
  }
  const inputVectors = rawVectors.map((v) => Number(v));
  if (inputVectors.some((v) => !Number.isFinite(v))) {
    return { ok: false, error: 'All inputVectors must be valid numbers.' };
  }
  const expectedSignature =
    body.expectedSignature !== undefined && body.expectedSignature !== null
      ? Number(body.expectedSignature)
      : null;

  const result = runMisrSimulation({
    width,
    seed,
    polynomialId,
    inputVectors,
    expectedSignature: expectedSignature !== null && Number.isFinite(expectedSignature) ? expectedSignature : null,
  });
  if (!result.valid) {
    return { ok: false, error: result.error ?? 'Invalid MISR configuration.' };
  }
  return { ok: true, result };
}

export function executeLbistApi(raw: unknown):
  | { ok: true; result: LbistRunResult; record: BistRunRecord }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Request payload must be a JSON object.' };
  }
  const body = raw as Record<string, unknown>;
  const width = Number(body.width ?? 4);
  const seed = Number(body.seed ?? 9);
  const polynomialId = typeof body.polynomialId === 'string' ? body.polynomialId.trim() : 'p4-max';
  const testCycles = Number(body.testCycles ?? 15);
  const cutFaultRaw = typeof body.cutFaultMode === 'string' ? body.cutFaultMode : 'fault_free';
  const cutFaultMode: LbistCutFaultMode =
    cutFaultRaw === 'cut_out0_sa0' ||
    cutFaultRaw === 'cut_out1_sa1' ||
    cutFaultRaw === 'cut_xor_invert'
      ? cutFaultRaw
      : 'fault_free';

  const result = runLbistSimulation({
    width,
    seed,
    polynomialId,
    testCycles,
    cutFaultMode,
  });
  if (!result.valid) {
    return { ok: false, error: result.error ?? 'Invalid LBIST configuration.' };
  }

  const projectId =
    typeof body.projectId === 'number' && Number.isInteger(body.projectId) && body.projectId > 0
      ? body.projectId
      : null;
  const designId =
    typeof body.designId === 'string' && SAFE_ID_REGEX.test(body.designId.trim())
      ? body.designId.trim()
      : 'edu-lbist-cut';
  const designTitle =
    typeof body.designTitle === 'string' && body.designTitle.trim()
      ? body.designTitle.trim().slice(0, 120)
      : 'Educational LBIST CUT';
  const sourceRtlRunId =
    typeof body.sourceRtlRunId === 'string' && SAFE_ID_REGEX.test(body.sourceRtlRunId.trim())
      ? body.sourceRtlRunId.trim()
      : 'rtl-edu-model';

  const record: BistRunRecord = {
    bistRunId: `lbist-${crypto.randomBytes(4).toString('hex')}`,
    projectId,
    designId,
    designTitle,
    sourceRtlRunId,
    bistType: 'lbist',
    executionMode: 'educational_simulation',
    toolName: 'VLSI Studio Educational LBIST Simulator',
    toolVersion: 'stage-6.15',
    configuration: {
      width,
      seed,
      polynomialId,
      testCycles,
      cutFaultMode,
    },
    cyclesExecuted: result.totalCyclesExecuted,
    completionStatus: 'completed',
    passed: result.passed,
    expectedSignature: result.expectedSignatureHex,
    actualSignature: result.actualSignatureHex,
    detectedFailureCount: result.passed ? 0 : 1,
    failureAddresses: [],
    preBistSynthesisInvalidated: true,
    artifactRefs: [],
    notes: result.aliasingOccurred
      ? 'Signature aliasing occurred: CUT mismatch produced the same MISR signature.'
      : result.passed
        ? 'Actual MISR signature matched golden signature in educational LBIST simulation.'
        : `CUT fault (${cutFaultMode}) caused MISR signature mismatch (${result.actualSignatureHex} != ${result.expectedSignatureHex}).`,
    createdAt: new Date().toISOString(),
  };

  return { ok: true, result, record };
}

export function executeMemoryTestApi(raw: unknown):
  | { ok: true; result: MemoryTestResult; record: BistRunRecord }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Request payload must be a JSON object.' };
  }
  const body = raw as Record<string, unknown>;
  const depth = Number(body.depth ?? 8);
  const wordWidth = Number(body.wordWidth ?? 4);
  if (!Number.isFinite(depth) || depth < 4 || depth > MEMORY_MAX_DEPTH) {
    return { ok: false, error: `Memory depth must be between 4 and ${MEMORY_MAX_DEPTH} words.` };
  }
  if (!Number.isFinite(wordWidth) || wordWidth < 1 || wordWidth > MEMORY_MAX_WIDTH) {
    return { ok: false, error: `Word width must be between 1 and ${MEMORY_MAX_WIDTH} bits.` };
  }

  const algoRaw = typeof body.algorithmId === 'string' ? body.algorithmId : 'march-c-minus';
  const algorithmId: MarchAlgorithmId =
    algoRaw === 'march-a' ||
    algoRaw === 'march-b' ||
    algoRaw === 'march-x' ||
    algoRaw === 'march-y'
      ? algoRaw
      : 'march-c-minus';

  const bgRaw = typeof body.dataBackground === 'string' ? body.dataBackground : 'solid_0_1';
  const dataBackground: DataBackgroundMode =
    bgRaw === 'checkerboard_5_a' ? 'checkerboard_5_a' : 'solid_0_1';

  const initialFill = Number(body.initialFill ?? 0);
  const stopOnFirstFailure = body.stopOnFirstFailure === true;

  const fiRaw =
    body.faultInjection && typeof body.faultInjection === 'object'
      ? (body.faultInjection as Record<string, unknown>)
      : {};
  const kindRaw = typeof fiRaw.kind === 'string' ? fiRaw.kind : 'none';
  const kind: MemoryFaultKind =
    kindRaw === 'saf0' ||
    kindRaw === 'saf1' ||
    kindRaw === 'tf_up' ||
    kindRaw === 'tf_down' ||
    kindRaw === 'cf_inv'
      ? kindRaw
      : 'none';

  const targetAddress = Number(fiRaw.targetAddress ?? 0);
  const bitIndex = Number(fiRaw.bitIndex ?? 0);
  const aggressorAddress =
    fiRaw.aggressorAddress !== undefined ? Number(fiRaw.aggressorAddress) : undefined;

  const result = runMemoryMarchTest({
    depth,
    wordWidth,
    algorithmId,
    dataBackground,
    initialFill: Number.isFinite(initialFill) ? initialFill : 0,
    stopOnFirstFailure,
    faultInjection: {
      kind,
      targetAddress: Number.isFinite(targetAddress) ? targetAddress : 0,
      bitIndex: Number.isFinite(bitIndex) ? bitIndex : 0,
      aggressorAddress:
        aggressorAddress !== undefined && Number.isFinite(aggressorAddress)
          ? aggressorAddress
          : undefined,
    },
  });

  if (!result.valid) {
    return { ok: false, error: result.error ?? 'Invalid memory test configuration.' };
  }

  const projectId =
    typeof body.projectId === 'number' && Number.isInteger(body.projectId) && body.projectId > 0
      ? body.projectId
      : null;
  const designId =
    typeof body.designId === 'string' && SAFE_ID_REGEX.test(body.designId.trim())
      ? body.designId.trim()
      : `edu-mem-${depth}x${wordWidth}`;
  const designTitle =
    typeof body.designTitle === 'string' && body.designTitle.trim()
      ? body.designTitle.trim().slice(0, 120)
      : `Educational ${depth}x${wordWidth} Memory (${result.algorithm?.name ?? algorithmId})`;
  const sourceRtlRunId =
    typeof body.sourceRtlRunId === 'string' && SAFE_ID_REGEX.test(body.sourceRtlRunId.trim())
      ? body.sourceRtlRunId.trim()
      : 'rtl-edu-memory';

  const bistType = body.bistType === 'memory_algorithm' ? 'memory_algorithm' : 'mbist';

  const record: BistRunRecord = {
    bistRunId: `mbist-${crypto.randomBytes(4).toString('hex')}`,
    projectId,
    designId,
    designTitle,
    sourceRtlRunId,
    bistType,
    executionMode: 'educational_simulation',
    toolName: 'VLSI Studio Educational MBIST Simulator',
    toolVersion: 'stage-6.15',
    configuration: {
      depth,
      wordWidth,
      algorithmId,
      dataBackground,
      faultInjection: result.config.faultInjection,
      stopOnFirstFailure,
    },
    cyclesExecuted: result.totalOperations,
    completionStatus: 'completed',
    passed: result.passed,
    expectedSignature: null,
    actualSignature: null,
    detectedFailureCount: result.failures.length,
    failureAddresses: result.failureAddresses,
    preBistSynthesisInvalidated: true,
    artifactRefs: [],
    notes: result.passed
      ? `${result.algorithm?.name ?? algorithmId} completed ${result.totalOperations} operations with 0 failures on educational memory model.`
      : `${result.algorithm?.name ?? algorithmId} detected ${result.failures.length} failure(s) at address(es): ${result.failureAddresses.join(', ')}.`,
    createdAt: new Date().toISOString(),
  };

  return { ok: true, result, record };
}

/**
 * Compiles and simulates a BIST Verilog example strictly through the real sandboxed
 * Icarus Verilog (iverilog + vvp) worker. Never fabricates compiler or VCD waveform output.
 */
export async function compileAndSimulateBistVerilog(raw: unknown): Promise<
  | {
      ok: true;
      exampleId: string;
      topModule: string;
      compile: Awaited<ReturnType<typeof runSandboxedHdlCompile>>;
      simulate: Awaited<ReturnType<typeof runSandboxedHdlSimulate>> | null;
    }
  | { ok: false; error: string }
> {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Request payload must be a JSON object.' };
  }
  const body = raw as Record<string, unknown>;
  const exampleId = typeof body.exampleId === 'string' ? body.exampleId.trim() : '';
  const preset = BIST_VERILOG_EXAMPLES.find((e) => e.id === exampleId) ?? null;

  const verilogCode =
    typeof body.verilogCode === 'string' && body.verilogCode.trim()
      ? body.verilogCode
      : preset?.verilogCode ?? '';
  const testbenchCode =
    typeof body.testbenchCode === 'string' && body.testbenchCode.trim()
      ? body.testbenchCode
      : preset?.testbenchCode ?? '';
  const topModule =
    typeof body.topModule === 'string' && SAFE_ID_REGEX.test(body.topModule.trim())
      ? body.topModule.trim()
      : preset?.topModule ?? 'bist_module';

  const validated = validateHdlJobPayload({
    topModule,
    files: [
      { id: 'rtl', name: `${topModule}.v`, kind: 'rtl', content: verilogCode },
      { id: 'tb', name: `tb_${topModule}.v`, kind: 'testbench', content: testbenchCode },
    ],
  });

  if (!validated.ok) {
    return { ok: false, error: validated.error };
  }

  const compile = await runSandboxedHdlCompile(validated.data);
  let simulate: Awaited<ReturnType<typeof runSandboxedHdlSimulate>> | null = null;
  if (compile.available && compile.status === 'success') {
    simulate = await runSandboxedHdlSimulate(validated.data);
  }

  return {
    ok: true,
    exampleId: preset?.id ?? 'custom-bist',
    topModule,
    compile,
    simulate,
  };
}

export async function buildBistReportPayload(run: BistRunRecord): Promise<BistReportPayload> {
  const caps = await inspectBistCapabilities();
  const unsupportedEdaChecks = caps.capabilities
    .filter((c) => !c.available)
    .map((c) => ({
      capability: c.label,
      reason: c.reasonIfUnavailable ?? 'Required EDA tool is not installed on host.',
    }));

  return {
    reportId: `bist-rpt-${crypto.randomBytes(4).toString('hex')}`,
    generatedAt: new Date().toISOString(),
    run,
    aliasingLimitationNotice: SIGNATURE_ALIASING_EXPLANATION,
    postBistPhysicalNotice: POST_BIST_PHYSICAL_NOTICE,
    unsupportedEdaChecks,
  };
}
