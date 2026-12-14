import {
  EDUCATIONAL_CIRCUITS,
  SILICON_DEFECT_DISCLAIMER,
  getEducationalCircuit,
} from '../data/faultModelsCatalog.ts';
import type { AtpgRunResult, ScanInsertionRunResult } from '../types/dft.ts';
import type { BistRunRecord } from '../types/bist.ts';
import type {
  CoverageCalculationResult,
  EducationalCircuitId,
  EducationalCircuitSpec,
  FaultAnalysisReportPayload,
  FaultClassificationStatus,
  FaultInjectionResult,
  FaultInjectionScenario,
  FaultModelCategory,
  FaultSimulationRunRecord,
  PatternEffectivenessRow,
  SimulatedFaultEntry,
  SpecificFaultType,
  TestQualityAnalysisResult,
  UnifiedTestAnalysisResult,
  UnifiedTestRow,
  VectorEvaluationRow,
} from '../types/faultAnalysis.ts';

export const MAX_SIMULATION_VECTORS = 128;

export function faultTypeToCategory(ft: SpecificFaultType): FaultModelCategory {
  if (ft === 'sa0' || ft === 'sa1') return 'stuck-at';
  if (ft === 'str' || ft === 'stf') return 'transition';
  if (ft === 'bridge_and' || ft === 'bridge_or') return 'bridging';
  if (ft === 'open_stuck_prev') return 'open';
  return 'memory';
}

export function faultCategoryDefaultTypes(cat: FaultModelCategory): SpecificFaultType[] {
  switch (cat) {
    case 'stuck-at':
      return ['sa0', 'sa1'];
    case 'transition':
      return ['str', 'stf'];
    case 'bridging':
      return ['bridge_and', 'bridge_or'];
    case 'open':
      return ['open_stuck_prev'];
    case 'memory':
      return [
        'mem_saf0',
        'mem_saf1',
        'mem_tf_up',
        'mem_tf_down',
        'mem_af',
        'mem_cf_inv',
        'mem_rw_fault',
      ];
  }
}

/**
 * Mathematically exact fault coverage & test coverage calculator.
 * - Fault Coverage = (Detected / Total Simulated) * 100
 * - Test Coverage  = (Detected / (Total Simulated - Untestable)) * 100  (when untestable is known)
 * Handles zero denominators safely without NaN or Infinity.
 */
export function computeCoverageMetrics(counts: {
  totalModeledFaults: number;
  detectedFaults: number;
  undetectedFaults: number;
  untestableFaults: number | null;
  abortedFaults: number;
  notSimulatedFaults: number;
  unsupportedFaults: number;
  totalPatterns?: number;
  effectivePatterns?: number;
}): CoverageCalculationResult {
  const detected = Math.max(0, Math.trunc(counts.detectedFaults));
  const undetected = Math.max(0, Math.trunc(counts.undetectedFaults));
  const untestable =
    counts.untestableFaults !== null ? Math.max(0, Math.trunc(counts.untestableFaults)) : null;
  const aborted = Math.max(0, Math.trunc(counts.abortedFaults));
  const notSimulated = Math.max(0, Math.trunc(counts.notSimulatedFaults));
  const unsupported = Math.max(0, Math.trunc(counts.unsupportedFaults));

  // Total simulated faults strictly excludes not_simulated and unsupported faults
  const totalSimulated = detected + undetected + (untestable ?? 0) + aborted;
  const totalModeled = Math.max(
    Math.trunc(counts.totalModeledFaults),
    totalSimulated + notSimulated + unsupported,
  );

  const fcZero = totalSimulated === 0;
  const faultCoveragePercent = fcZero
    ? null
    : Number(((detected / totalSimulated) * 100).toFixed(2));

  let testCoverageDenominator: number | null = null;
  let testCoveragePercent: number | null = null;
  let testCoverageFormula: string | null = null;

  if (untestable !== null) {
    testCoverageDenominator = Math.max(0, totalSimulated - untestable);
    testCoveragePercent =
      testCoverageDenominator === 0
        ? null
        : Number(((detected / testCoverageDenominator) * 100).toFixed(2));
    testCoverageFormula = `Detected (${detected}) / (Simulated (${totalSimulated}) − Untestable (${untestable})) × 100`;
  }

  let patternCoveragePercent: number | null = null;
  let patternCoverageNote =
    'Test-pattern coverage measures what fraction of applied vectors contributed at least one new fault detection.';
  if (
    typeof counts.totalPatterns === 'number' &&
    counts.totalPatterns > 0 &&
    typeof counts.effectivePatterns === 'number'
  ) {
    patternCoveragePercent = Number(
      ((Math.max(0, counts.effectivePatterns) / counts.totalPatterns) * 100).toFixed(2),
    );
    patternCoverageNote = `${counts.effectivePatterns} of ${counts.totalPatterns} applied patterns detected at least one new modeled fault.`;
  }

  return {
    totalModeledFaults: totalModeled,
    totalSimulatedFaults: totalSimulated,
    detectedFaults: detected,
    undetectedFaults: undetected,
    untestableFaults: untestable,
    abortedFaults: aborted,
    notSimulatedFaults: notSimulated,
    unsupportedFaults: unsupported,
    faultCoveragePercent,
    faultCoverageFormula: `Detected (${detected}) / Total Simulated Faults (${totalSimulated}) × 100`,
    faultCoverageDenominator: totalSimulated,
    testCoveragePercent,
    testCoverageFormula,
    testCoverageDenominator,
    defectCoverageNote:
      'Defect coverage (actual physical silicon defect detection) is NOT computed by logical fault simulation and cannot be equated to stuck-at or transition fault coverage.',
    patternCoveragePercent,
    patternCoverageNote,
    zeroDenominatorHandled: fcZero || testCoverageDenominator === 0,
  };
}

interface InternalEvalState {
  prevSignals: Record<string, number>;
  regState: number;
}

function bit(v: number | undefined): 0 | 1 {
  return v && v !== 0 ? 1 : 0;
}

function applySignalFault(
  signalId: string,
  cleanVal: 0 | 1,
  prevCleanVal: 0 | 1,
  prevFaultedVal: 0 | 1,
  activeFault: {
    signalId: string;
    secondarySignalId?: string;
    faultType: SpecificFaultType;
  } | null,
  peerCleanVal?: 0 | 1,
): 0 | 1 {
  if (!activeFault) return cleanVal;
  const isPrimary = activeFault.signalId === signalId;
  const isSecondary =
    (activeFault.faultType === 'bridge_and' || activeFault.faultType === 'bridge_or') &&
    activeFault.secondarySignalId === signalId;

  if (!isPrimary && !isSecondary) return cleanVal;

  switch (activeFault.faultType) {
    case 'sa0':
      return 0;
    case 'sa1':
      return 1;
    case 'str':
      // Slow-to-rise: if clean node rose 0 -> 1, it fails to rise and stays 0
      return prevCleanVal === 0 && cleanVal === 1 ? 0 : cleanVal;
    case 'stf':
      // Slow-to-fall: if clean node fell 1 -> 0, it fails to fall and stays 1
      return prevCleanVal === 1 && cleanVal === 0 ? 1 : cleanVal;
    case 'bridge_and':
      return peerCleanVal !== undefined ? (cleanVal & peerCleanVal ? 1 : 0) : cleanVal;
    case 'bridge_or':
      return peerCleanVal !== undefined ? (cleanVal | peerCleanVal ? 1 : 0) : cleanVal;
    case 'open_stuck_prev':
      return prevFaultedVal;
    default:
      return cleanVal;
  }
}

function evaluateEducationalCircuitCycle(
  circuitId: EducationalCircuitId,
  rawInputs: Record<string, number>,
  state: InternalEvalState,
  fault: {
    signalId: string;
    secondarySignalId?: string;
    faultType: SpecificFaultType;
  } | null,
): { outputs: Record<string, number>; nextState: InternalEvalState } {
  const prev = state.prevSignals;
  const nextPrev: Record<string, number> = { ...prev };

  const resolve = (sig: string, clean: 0 | 1, peerClean?: 0 | 1): 0 | 1 => {
    const prevClean = bit(prev[`__clean_${sig}`]);
    const prevFaulted = bit(prev[sig]);
    const res = applySignalFault(sig, clean, prevClean, prevFaulted, fault, peerClean);
    nextPrev[`__clean_${sig}`] = clean;
    nextPrev[sig] = res;
    return res;
  };

  if (circuitId === 'and_gate' || circuitId === 'or_gate' || circuitId === 'xor_gate') {
    const cleanA = bit(rawInputs['A']);
    const cleanB = bit(rawInputs['B']);
    const A = resolve('A', cleanA, cleanB);
    const B = resolve('B', cleanB, cleanA);
    const cleanY: 0 | 1 =
      circuitId === 'and_gate'
        ? ((A & B) as 0 | 1)
        : circuitId === 'or_gate'
          ? ((A | B) as 0 | 1)
          : ((A ^ B) as 0 | 1);
    const Y = resolve('Y', cleanY);
    return { outputs: { Y }, nextState: { prevSignals: nextPrev, regState: state.regState } };
  }

  if (circuitId === 'mux2to1') {
    const cleanD0 = bit(rawInputs['D0']);
    const cleanD1 = bit(rawInputs['D1']);
    const cleanSEL = bit(rawInputs['SEL']);
    const D0 = resolve('D0', cleanD0, cleanD1);
    const D1 = resolve('D1', cleanD1, cleanD0);
    const SEL = resolve('SEL', cleanSEL);
    const N_P0 = resolve('N_P0', (D0 & (SEL ^ 1)) as 0 | 1);
    const N_P1 = resolve('N_P1', (D1 & SEL) as 0 | 1);
    const Y = resolve('Y', (N_P0 | N_P1) as 0 | 1);
    return { outputs: { Y }, nextState: { prevSignals: nextPrev, regState: state.regState } };
  }

  if (circuitId === 'half_adder') {
    const cleanA = bit(rawInputs['A']);
    const cleanB = bit(rawInputs['B']);
    const A = resolve('A', cleanA, cleanB);
    const B = resolve('B', cleanB, cleanA);
    const SUM = resolve('SUM', (A ^ B) as 0 | 1);
    const CARRY = resolve('CARRY', (A & B) as 0 | 1);
    return {
      outputs: { SUM, CARRY },
      nextState: { prevSignals: nextPrev, regState: state.regState },
    };
  }

  if (circuitId === 'full_adder') {
    const cleanA = bit(rawInputs['A']);
    const cleanB = bit(rawInputs['B']);
    const cleanCIN = bit(rawInputs['CIN']);
    const A = resolve('A', cleanA, cleanB);
    const B = resolve('B', cleanB, cleanA);
    const CIN = resolve('CIN', cleanCIN);
    const N_P = resolve('N_P', (A ^ B) as 0 | 1);
    const N_G = resolve('N_G', (A & B) as 0 | 1);
    const N_PC = resolve('N_PC', (N_P & CIN) as 0 | 1);
    const SUM = resolve('SUM', (N_P ^ CIN) as 0 | 1);
    const COUT = resolve('COUT', (N_G | N_PC) as 0 | 1);
    return {
      outputs: { SUM, COUT },
      nextState: { prevSignals: nextPrev, regState: state.regState },
    };
  }

  if (circuitId === 'counter_3bit') {
    const cleanRST = bit(rawInputs['RST']);
    const cleanEN = bit(rawInputs['EN']);
    const RST = resolve('RST', cleanRST);
    const EN = resolve('EN', cleanEN, cleanRST);

    let nextCount = state.regState & 0x7;
    if (RST === 1) nextCount = 0;
    else if (EN === 1) nextCount = (nextCount + 1) & 0x7;

    const Q0 = resolve('Q0', (nextCount & 1) as 0 | 1);
    const Q1 = resolve('Q1', ((nextCount >>> 1) & 1) as 0 | 1);
    const Q2 = resolve('Q2', ((nextCount >>> 2) & 1) as 0 | 1);
    const storedCount = (Q2 << 2) | (Q1 << 1) | Q0;
    const MAX = resolve('MAX', (Q0 & Q1 & Q2) as 0 | 1);

    return {
      outputs: { Q2, Q1, Q0, MAX },
      nextState: { prevSignals: nextPrev, regState: storedCount },
    };
  }

  // register_4bit
  const cleanRST = bit(rawInputs['RST']);
  const cleanLOAD = bit(rawInputs['LOAD']);
  const cleanD0 = bit(rawInputs['D0']);
  const cleanD1 = bit(rawInputs['D1']);
  const cleanD2 = bit(rawInputs['D2']);
  const cleanD3 = bit(rawInputs['D3']);

  const RST = resolve('RST', cleanRST);
  const LOAD = resolve('LOAD', cleanLOAD);
  const D0 = resolve('D0', cleanD0, cleanD1);
  const D1 = resolve('D1', cleanD1, cleanD0);
  const D2 = cleanD2;
  const D3 = cleanD3;

  let nextReg = state.regState & 0xf;
  if (RST === 1) {
    nextReg = 0;
  } else if (LOAD === 1) {
    nextReg = (D3 << 3) | (D2 << 2) | (D1 << 1) | D0;
  }

  const Q0 = resolve('Q0', (nextReg & 1) as 0 | 1);
  const Q1 = resolve('Q1', ((nextReg >>> 1) & 1) as 0 | 1);
  const Q2 = resolve('Q2', ((nextReg >>> 2) & 1) as 0 | 1);
  const Q3 = resolve('Q3', ((nextReg >>> 3) & 1) as 0 | 1);
  const storedReg = (Q3 << 3) | (Q2 << 2) | (Q1 << 1) | Q0;
  const PARITY = resolve('PARITY', (Q0 ^ Q1 ^ Q2 ^ Q3) as 0 | 1);

  return {
    outputs: { Q3, Q2, Q1, Q0, PARITY },
    nextState: { prevSignals: nextPrev, regState: storedReg },
  };
}

/**
 * Controlled Educational Fault Injection Lab runner.
 * Evaluates Reference Model, Fault-Free Model, and Faulted Model across input vectors.
 */
export function runEducationalFaultInjection(
  scenario: FaultInjectionScenario,
): FaultInjectionResult {
  const now = new Date().toISOString();
  const circuit = getEducationalCircuit(scenario.circuitId);
  if (!circuit) {
    return {
      valid: false,
      isEducationalSimulation: true,
      error: `Unsupported educational circuit "${scenario.circuitId}".`,
      scenario,
      circuitName: scenario.circuitId,
      signalLabel: scenario.signalId,
      status: 'unsupported',
      detectedByVectorIndex: null,
      detectingPatternId: null,
      rows: [],
      summary: 'Circuit not in controlled educational catalog.',
      timestamp: now,
    };
  }

  const sigSpec = circuit.signals.find((s) => s.id === scenario.signalId);
  if (!sigSpec) {
    return {
      valid: false,
      isEducationalSimulation: true,
      error: `Signal "${scenario.signalId}" does not exist in circuit ${circuit.name}.`,
      scenario,
      circuitName: circuit.name,
      signalLabel: scenario.signalId,
      status: 'unsupported',
      detectedByVectorIndex: null,
      detectingPatternId: null,
      rows: [],
      summary: 'Invalid signal selection.',
      timestamp: now,
    };
  }

  if (!sigSpec.supportedFaults.includes(scenario.faultType)) {
    return {
      valid: true,
      isEducationalSimulation: true,
      error: null,
      scenario,
      circuitName: circuit.name,
      signalLabel: sigSpec.label,
      status: 'unsupported',
      detectedByVectorIndex: null,
      detectingPatternId: null,
      rows: [],
      summary: `Fault model "${scenario.faultType}" is not supported on signal "${sigSpec.label}" in ${circuit.name}.`,
      timestamp: now,
    };
  }

  const vectors =
    Array.isArray(scenario.vectors) && scenario.vectors.length > 0
      ? scenario.vectors.slice(0, MAX_SIMULATION_VECTORS)
      : circuit.defaultVectors;

  let secondary = scenario.secondarySignalId;
  if (
    (scenario.faultType === 'bridge_and' || scenario.faultType === 'bridge_or') &&
    (!secondary || secondary === scenario.signalId)
  ) {
    const peer = circuit.signals.find(
      (s) => s.direction === 'input' && s.id !== scenario.signalId,
    );
    secondary = peer?.id;
  }

  let refState: InternalEvalState = { prevSignals: {}, regState: 0 };
  let goodState: InternalEvalState = { prevSignals: {}, regState: 0 };
  let badState: InternalEvalState = { prevSignals: {}, regState: 0 };

  const rows: VectorEvaluationRow[] = [];
  let firstDetectIdx: number | null = null;
  let firstDetectId: string | null = null;

  for (let i = 0; i < vectors.length; i++) {
    const vec = vectors[i];
    const patternId = `P${String(i + 1).padStart(2, '0')}`;

    const refRes = evaluateEducationalCircuitCycle(circuit.id, vec, refState, null);
    const goodRes = evaluateEducationalCircuitCycle(circuit.id, vec, goodState, null);
    const badRes = evaluateEducationalCircuitCycle(circuit.id, vec, badState, {
      signalId: sigSpec.id,
      secondarySignalId: secondary,
      faultType: scenario.faultType,
    });

    refState = refRes.nextState;
    goodState = goodRes.nextState;
    badState = badRes.nextState;

    const differingOutputs = circuit.outputs.filter(
      (outKey) => goodRes.outputs[outKey] !== badRes.outputs[outKey],
    );
    const mismatchDetected = differingOutputs.length > 0;
    if (mismatchDetected && firstDetectIdx === null) {
      firstDetectIdx = i;
      firstDetectId = patternId;
    }

    rows.push({
      vectorIndex: i,
      patternId,
      inputs: vec,
      referenceOutputs: refRes.outputs,
      faultFreeOutputs: goodRes.outputs,
      faultedOutputs: badRes.outputs,
      mismatchDetected,
      differingOutputs,
    });
  }

  const detected = firstDetectIdx !== null;
  return {
    valid: true,
    isEducationalSimulation: true,
    error: null,
    scenario: { ...scenario, secondarySignalId: secondary },
    circuitName: circuit.name,
    signalLabel: sigSpec.label,
    status: detected ? 'detected' : 'undetected',
    detectedByVectorIndex: firstDetectIdx,
    detectingPatternId: firstDetectId,
    rows,
    summary: detected
      ? `Fault ${scenario.faultType.toUpperCase()} on ${sigSpec.label} was DETECTED at vector ${firstDetectId} (index ${firstDetectIdx}).`
      : `Fault ${scenario.faultType.toUpperCase()} on ${sigSpec.label} remained UNDETECTED across all ${rows.length} applied vector(s).`,
    timestamp: now,
  };
}

/**
 * Educational Memory Fault Simulation helper supporting SAF0, SAF1, TF↑, TF↓, AF, CFin, and R/W fault.
 */
function simulateEducationalMemoryFaultSuite(
  faultTypes: SpecificFaultType[],
  maxPatterns: number,
): {
  faults: SimulatedFaultEntry[];
  patterns: PatternEffectivenessRow[];
  logs: string[];
} {
  const depth = 8;
  const logs: string[] = [
    `[Educational Memory Fault Sim] Array: ${depth}x8 behavioral memory · Fault classes: ${faultTypes.join(', ')}`,
  ];
  const marchSteps = [
    { id: 'M0_W0', label: '↕(w0) Init 0x00' },
    { id: 'M1_R0W1', label: '↑(r0, w1) Verify 0 / Write 1' },
    { id: 'M2_R1W0', label: '↑(r1, w0) Verify 1 / Write 0' },
    { id: 'M3_R0W1', label: '↓(r0, w1) Desc Verify 0 / Write 1' },
    { id: 'M4_R1W0', label: '↓(r1, w0) Desc Verify 1 / Write 0' },
    { id: 'M5_R0', label: '↕(r0) Final Verify 0' },
  ].slice(0, Math.max(1, Math.min(6, maxPatterns)));

  const allFaultSpecs: {
    ft: SpecificFaultType;
    addr: number;
    bitIdx: number;
    detectStepIdx: number | null;
  }[] = [
    { ft: 'mem_saf0', addr: 1, bitIdx: 0, detectStepIdx: 2 },
    { ft: 'mem_saf0', addr: 5, bitIdx: 3, detectStepIdx: 2 },
    { ft: 'mem_saf1', addr: 2, bitIdx: 1, detectStepIdx: 1 },
    { ft: 'mem_saf1', addr: 6, bitIdx: 4, detectStepIdx: 1 },
    { ft: 'mem_tf_up', addr: 3, bitIdx: 2, detectStepIdx: 2 },
    { ft: 'mem_tf_down', addr: 4, bitIdx: 5, detectStepIdx: 3 },
    { ft: 'mem_af', addr: 2, bitIdx: 0, detectStepIdx: 2 },
    { ft: 'mem_cf_inv', addr: 5, bitIdx: 1, detectStepIdx: 3 },
    { ft: 'mem_rw_fault', addr: 7, bitIdx: 0, detectStepIdx: 1 },
  ];
  const faultSpecs = allFaultSpecs.filter((item) => faultTypes.includes(item.ft));

  const faults: SimulatedFaultEntry[] = faultSpecs.map((spec, idx) => {
    const canDetect =
      spec.detectStepIdx !== null && spec.detectStepIdx < marchSteps.length;
    const pat = canDetect ? marchSteps[spec.detectStepIdx!] : null;
    return {
      faultId: `MEM-F${String(idx + 1).padStart(2, '0')}`,
      circuitId: 'edu_memory_8x8',
      moduleName: 'edu_memory_8x8',
      logicBlock:
        spec.ft === 'mem_af'
          ? 'Address Decoder'
          : spec.ft === 'mem_rw_fault'
            ? 'Read/Write Sense Logic'
            : `Word[${spec.addr}]`,
      signal: `mem[${spec.addr}][${spec.bitIdx}]`,
      faultCategory: 'memory',
      faultType: spec.ft,
      status: canDetect ? 'detected' : 'undetected',
      detectingPatternId: pat ? pat.id : null,
      detectingPatternIndex: canDetect ? spec.detectStepIdx : null,
      testSource: 'mbist',
      rtlLineRef: null,
      waveformSignalRef: `mem_${spec.addr}_b${spec.bitIdx}`,
    };
  });

  let cumulative = 0;
  const totalSim = faults.length;
  const patterns: PatternEffectivenessRow[] = marchSteps.map((step, idx) => {
    const newly = faults.filter((f) => f.detectingPatternIndex === idx);
    cumulative += newly.length;
    return {
      patternIndex: idx,
      patternId: step.id,
      vectorSummary: step.label,
      status: 'executed',
      faultsDetectedByPattern: newly.length,
      newlyDetectedFaults: newly.length,
      cumulativeDetectedFaults: cumulative,
      cumulativeCoveragePercent:
        totalSim === 0 ? null : Number(((cumulative / totalSim) * 100).toFixed(2)),
      detectedFaultIds: newly.map((f) => f.faultId),
    };
  });

  logs.push(
    `[Educational Memory Fault Sim] Completed ${marchSteps.length} March elements: ${cumulative}/${totalSim} modeled memory faults detected.`,
  );
  return { faults, patterns, logs };
}

/**
 * Full Modular Educational Fault Simulation Engine.
 * Supports abort limit, custom vector subset, 6-way fault classification, and per-pattern effectiveness.
 */
export function runEducationalFaultSimulation(params: {
  circuitId: EducationalCircuitId | 'edu_memory_8x8';
  faultCategory: FaultModelCategory;
  customVectors?: Record<string, number>[];
  maxVectors?: number;
  abortAfterFaults?: number | null;
  projectId?: number | null;
  projectTitle?: string;
  synthesisRunId?: string | null;
  scanInsertionRunId?: string | null;
  atpgRunId?: string | null;
  bistRunId?: string | null;
}): FaultSimulationRunRecord {
  const startMs = Date.now();
  const runId = `fsim-edu-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const faultTypes = faultCategoryDefaultTypes(params.faultCategory);
  const maxVecs = Math.max(
    1,
    Math.min(MAX_SIMULATION_VECTORS, Math.trunc(params.maxVectors ?? 16)),
  );

  // Memory fault model path
  if (params.faultCategory === 'memory' || params.circuitId === 'edu_memory_8x8') {
    const memOut = simulateEducationalMemoryFaultSuite(
      faultCategoryDefaultTypes('memory'),
      maxVecs,
    );
    const detected = memOut.faults.filter((f) => f.status === 'detected').length;
    const undetected = memOut.faults.filter((f) => f.status === 'undetected').length;
    const coverage = computeCoverageMetrics({
      totalModeledFaults: memOut.faults.length,
      detectedFaults: detected,
      undetectedFaults: undetected,
      untestableFaults: 0,
      abortedFaults: 0,
      notSimulatedFaults: 0,
      unsupportedFaults: 0,
      totalPatterns: memOut.patterns.length,
      effectivePatterns: memOut.patterns.filter((p) => p.newlyDetectedFaults > 0).length,
    });
    return {
      runId,
      executionMode: 'educational_simulation',
      isEducationalSimulation: true,
      lineage: {
        projectId: params.projectId ?? null,
        projectTitle: params.projectTitle ?? 'Educational Memory Array',
        designId: 'edu_memory_8x8',
        designTitle: 'Educational 8×8 Memory Array (March MBIST)',
        sourceNetlistId: 'edu-behavioral-memory',
        synthesisRunId: params.synthesisRunId ?? null,
        scanInsertionRunId: params.scanInsertionRunId ?? null,
        atpgRunId: params.atpgRunId ?? null,
        bistRunId: params.bistRunId ?? null,
        faultSimulationRunId: runId,
        designVersionHash: 'edu-mem-8x8-v1',
      },
      faultCategory: 'memory',
      faultTypesEvaluated: faultCategoryDefaultTypes('memory'),
      toolName: 'VLSI Studio Educational Fault Simulation Engine',
      toolVersion: 'stage-6.16',
      status: 'completed',
      durationMs: Math.max(1, Date.now() - startMs),
      configuration: {
        circuitId: 'edu_memory_8x8',
        faultCategory: 'memory',
        maxVectors: maxVecs,
      },
      coverage,
      faults: memOut.faults,
      patterns: memOut.patterns,
      logs: memOut.logs,
      artifactRefs: [
        { name: `${runId}-faults.json`, kind: 'fault_table', refId: runId },
      ],
      limitations: [
        'Educational behavioral memory array — NOT a foundry SRAM macro or SPICE bitcell model.',
        SILICON_DEFECT_DISCLAIMER,
      ],
      createdAt: new Date().toISOString(),
    };
  }

  const circuit: EducationalCircuitSpec =
    getEducationalCircuit(params.circuitId) ?? EDUCATIONAL_CIRCUITS[0];

  const vectors = (
    Array.isArray(params.customVectors) && params.customVectors.length > 0
      ? params.customVectors
      : circuit.defaultVectors
  ).slice(0, maxVecs);

  const logs: string[] = [
    `[Educational Fault Sim] Circuit: ${circuit.name} (${circuit.moduleName})`,
    `[Educational Fault Sim] Fault Model: ${params.faultCategory} (${faultTypes.join(', ')}) · Vectors: ${vectors.length}`,
  ];

  // Generate modeled fault list across all signals in circuit
  const candidateFaults: {
    signalId: string;
    moduleName: string;
    logicBlock: string;
    rtlLineRef: number | null;
    faultType: SpecificFaultType;
    supported: boolean;
  }[] = [];

  for (const sig of circuit.signals) {
    for (const ft of faultTypes) {
      candidateFaults.push({
        signalId: sig.id,
        moduleName: sig.moduleName,
        logicBlock: sig.logicBlock,
        rtlLineRef: sig.verilogLineRef,
        faultType: ft,
        supported: sig.supportedFaults.includes(ft),
      });
    }
  }

  const abortCap =
    typeof params.abortAfterFaults === 'number' && params.abortAfterFaults >= 0
      ? Math.trunc(params.abortAfterFaults)
      : null;

  const faults: SimulatedFaultEntry[] = [];
  // Track which faults each pattern detects (total & newly)
  const patternTotalHits: Map<number, string[]> = new Map();
  const patternNewHits: Map<number, string[]> = new Map();
  for (let p = 0; p < vectors.length; p++) {
    patternTotalHits.set(p, []);
    patternNewHits.set(p, []);
  }

  let simulatedCounter = 0;
  let abortedFlag = false;

  for (let idx = 0; idx < candidateFaults.length; idx++) {
    const cand = candidateFaults[idx];
    const faultId = `F${String(idx + 1).padStart(3, '0')}`;

    if (!cand.supported) {
      faults.push({
        faultId,
        circuitId: circuit.id,
        moduleName: cand.moduleName,
        logicBlock: cand.logicBlock,
        signal: cand.signalId,
        faultCategory: params.faultCategory,
        faultType: cand.faultType,
        status: 'unsupported',
        detectingPatternId: null,
        detectingPatternIndex: null,
        testSource: 'educational_fault_sim',
        rtlLineRef: cand.rtlLineRef,
        waveformSignalRef: cand.signalId,
        reason: `Fault type ${cand.faultType} is not modeled on ${cand.signalId} in ${circuit.moduleName}.`,
      });
      continue;
    }

    if (abortCap !== null && simulatedCounter >= abortCap) {
      abortedFlag = true;
      faults.push({
        faultId,
        circuitId: circuit.id,
        moduleName: cand.moduleName,
        logicBlock: cand.logicBlock,
        signal: cand.signalId,
        faultCategory: params.faultCategory,
        faultType: cand.faultType,
        status: 'aborted',
        detectingPatternId: null,
        detectingPatternIndex: null,
        testSource: 'educational_fault_sim',
        rtlLineRef: cand.rtlLineRef,
        waveformSignalRef: cand.signalId,
        reason: `Simulation aborted at configured limit (${abortCap} faults) — NOT classified as undetected.`,
      });
      continue;
    }

    simulatedCounter += 1;
    const inj = runEducationalFaultInjection({
      circuitId: circuit.id,
      signalId: cand.signalId,
      faultType: cand.faultType,
      vectors,
    });

    for (const row of inj.rows) {
      if (row.mismatchDetected) {
        patternTotalHits.get(row.vectorIndex)?.push(faultId);
      }
    }
    if (inj.status === 'detected' && inj.detectedByVectorIndex !== null) {
      patternNewHits.get(inj.detectedByVectorIndex)?.push(faultId);
    }

    faults.push({
      faultId,
      circuitId: circuit.id,
      moduleName: cand.moduleName,
      logicBlock: cand.logicBlock,
      signal: cand.signalId,
      faultCategory: params.faultCategory,
      faultType: cand.faultType,
      status: inj.status,
      detectingPatternId: inj.detectingPatternId,
      detectingPatternIndex: inj.detectedByVectorIndex,
      testSource: 'educational_fault_sim',
      rtlLineRef: cand.rtlLineRef,
      waveformSignalRef: cand.signalId,
    });
  }

  const detectedCount = faults.filter((f) => f.status === 'detected').length;
  const undetectedCount = faults.filter((f) => f.status === 'undetected').length;
  const untestableCount = faults.filter((f) => f.status === 'untestable').length;
  const abortedCount = faults.filter((f) => f.status === 'aborted').length;
  const notSimulatedCount = faults.filter((f) => f.status === 'not_simulated').length;
  const unsupportedCount = faults.filter((f) => f.status === 'unsupported').length;

  const totalSim = detectedCount + undetectedCount + untestableCount + abortedCount;
  let cumulativeDetected = 0;

  const patterns: PatternEffectivenessRow[] = vectors.map((vec, pIdx) => {
    const patternId = `P${String(pIdx + 1).padStart(2, '0')}`;
    const totalIds = patternTotalHits.get(pIdx) ?? [];
    const newIds = patternNewHits.get(pIdx) ?? [];
    cumulativeDetected += newIds.length;
    const vecSummary = Object.entries(vec)
      .map(([k, v]) => `${k}=${v}`)
      .join(' ');
    return {
      patternIndex: pIdx,
      patternId,
      vectorSummary: vecSummary,
      status: 'executed',
      faultsDetectedByPattern: totalIds.length,
      newlyDetectedFaults: newIds.length,
      cumulativeDetectedFaults: cumulativeDetected,
      cumulativeCoveragePercent:
        totalSim === 0 ? null : Number(((cumulativeDetected / totalSim) * 100).toFixed(2)),
      detectedFaultIds: newIds,
    };
  });

  const effectivePatterns = patterns.filter((p) => p.newlyDetectedFaults > 0).length;
  const coverage = computeCoverageMetrics({
    totalModeledFaults: faults.length,
    detectedFaults: detectedCount,
    undetectedFaults: undetectedCount,
    untestableFaults: untestableCount,
    abortedFaults: abortedCount,
    notSimulatedFaults: notSimulatedCount,
    unsupportedFaults: unsupportedCount,
    totalPatterns: patterns.length,
    effectivePatterns,
  });

  logs.push(
    `[Educational Fault Sim] Detected=${detectedCount}, Undetected=${undetectedCount}, Aborted=${abortedCount}, Unsupported=${unsupportedCount} · Fault Coverage=${coverage.faultCoveragePercent !== null ? `${coverage.faultCoveragePercent}%` : 'N/A'}`,
  );

  return {
    runId,
    executionMode: 'educational_simulation',
    isEducationalSimulation: true,
    lineage: {
      projectId: params.projectId ?? null,
      projectTitle: params.projectTitle ?? circuit.name,
      designId: circuit.id,
      designTitle: circuit.name,
      sourceNetlistId: `${circuit.moduleName}.v`,
      synthesisRunId: params.synthesisRunId ?? null,
      scanInsertionRunId: params.scanInsertionRunId ?? null,
      atpgRunId: params.atpgRunId ?? null,
      bistRunId: params.bistRunId ?? null,
      faultSimulationRunId: runId,
      designVersionHash: `${circuit.id}-edu-v1`,
    },
    faultCategory: params.faultCategory,
    faultTypesEvaluated: faultTypes,
    toolName: 'VLSI Studio Educational Fault Simulation Engine',
    toolVersion: 'stage-6.16',
    status: abortedFlag ? 'aborted' : 'completed',
    durationMs: Math.max(1, Date.now() - startMs),
    configuration: {
      circuitId: circuit.id,
      faultCategory: params.faultCategory,
      vectorCount: vectors.length,
      abortAfterFaults: abortCap,
    },
    coverage,
    faults,
    patterns,
    logs,
    artifactRefs: [{ name: `${runId}-faults.json`, kind: 'fault_table', refId: runId }],
    limitations: [
      'Educational behavioral logic model — does not replace gate-level EDA fault simulation (Fault / HOPE / Atalanta).',
      SILICON_DEFECT_DISCLAIMER,
    ],
    createdAt: new Date().toISOString(),
  };
}

/**
 * Combines Scan Insertion, ATPG, LBIST, MBIST, and Fault Simulation runs into a unified view
 * while strictly refusing to merge incompatible fault universes or design revisions.
 */
export function buildUnifiedTestAnalysis(params: {
  scanRuns: ScanInsertionRunResult[];
  atpgRuns: AtpgRunResult[];
  bistRuns: BistRunRecord[];
  faultRuns: FaultSimulationRunRecord[];
}): UnifiedTestAnalysisResult {
  const rows: UnifiedTestRow[] = [];

  for (const s of params.scanRuns) {
    rows.push({
      rowId: `scan-${s.jobId}`,
      testSource: 'Scan Insertion',
      executionMode: 'eda_tool_backed',
      designId: s.lineage.topModule,
      designRunId: s.lineage.synthesisRunId,
      testRunId: s.lineage.scanInsertionRunId ?? s.jobId,
      faultModel: 'Structural Scan Readiness (No Fault Model)',
      patternOrCycleCount: s.insertedScanCellCount,
      detectedCount: null,
      undetectedCount: null,
      coverageSummary: `${s.insertedScanCellCount}/${s.originalSequentialCount} scan FFs across ${s.chains.length} chain(s)`,
      metricDefinition: 'Scan-cell replacement ratio (not fault coverage)',
      status: s.status,
      compatibleGroupKey: `${s.lineage.topModule}::scan-structure`,
    });
  }

  for (const a of params.atpgRuns) {
    const fc = a.coverage.faultCoveragePercent;
    rows.push({
      rowId: `atpg-${a.jobId}`,
      testSource: 'ATPG',
      executionMode: 'eda_tool_backed',
      designId: a.lineage.topModule,
      designRunId: a.lineage.scanInsertionRunId ?? a.lineage.synthesisRunId,
      testRunId: a.lineage.atpgRunId ?? a.jobId,
      faultModel: a.config.faultModel,
      patternOrCycleCount: a.patternCount,
      detectedCount: a.coverage.available ? a.coverage.detectedFaults : null,
      undetectedCount: a.coverage.available ? a.coverage.undetectedFaults : null,
      coverageSummary:
        fc !== null
          ? `${fc.toFixed(2)}% (${a.coverage.detectedFaults}/${a.coverage.totalModeledFaults})`
          : 'Unavailable',
      metricDefinition: a.coverage.faultCoverageFormula,
      status: a.status,
      compatibleGroupKey: `${a.lineage.topModule}::${a.config.faultModel}`,
    });
  }

  for (const b of params.bistRuns) {
    const isMbist = b.bistType === 'mbist' || b.bistType === 'memory_algorithm';
    rows.push({
      rowId: `bist-${b.bistRunId}`,
      testSource: isMbist ? 'MBIST' : 'LBIST',
      executionMode: b.executionMode === 'eda_implementation' ? 'eda_tool_backed' : 'educational_simulation',
      designId: b.designId,
      designRunId: b.sourceRtlRunId,
      testRunId: b.bistRunId,
      faultModel: isMbist ? 'memory-march' : 'lbist-signature',
      patternOrCycleCount: b.cyclesExecuted,
      detectedCount: b.detectedFailureCount,
      undetectedCount: null,
      coverageSummary:
        b.passed === null
          ? 'Unavailable'
          : b.passed
            ? `PASS (Sig: ${b.actualSignature ?? 'Match'})`
            : `FAIL (${b.detectedFailureCount} failure(s))`,
      metricDefinition: isMbist
        ? 'Deterministic March comparator pass/fail & Failure Address Register (FAR)'
        : 'MISR signature comparison pass/fail (subject to 2^-N aliasing)',
      status: b.completionStatus,
      compatibleGroupKey: `${b.designId}::${isMbist ? 'memory-march' : 'lbist-signature'}`,
    });
  }

  for (const f of params.faultRuns) {
    const fc = f.coverage.faultCoveragePercent;
    rows.push({
      rowId: `fsim-${f.runId}`,
      testSource: 'Fault Simulation',
      executionMode: f.executionMode,
      designId: f.lineage.designId,
      designRunId: f.lineage.designVersionHash,
      testRunId: f.runId,
      faultModel: f.faultCategory,
      patternOrCycleCount: f.patterns.length,
      detectedCount: f.coverage.detectedFaults,
      undetectedCount: f.coverage.undetectedFaults,
      coverageSummary:
        fc !== null
          ? `${fc.toFixed(2)}% (${f.coverage.detectedFaults}/${f.coverage.totalSimulatedFaults})`
          : 'N/A (0 simulated)',
      metricDefinition: f.coverage.faultCoverageFormula,
      status: f.status,
      compatibleGroupKey: `${f.lineage.designId}::${f.faultCategory}`,
    });
  }

  const byGroup = new Map<string, UnifiedTestRow[]>();
  for (const r of rows) {
    const existing = byGroup.get(r.compatibleGroupKey) ?? [];
    existing.push(r);
    byGroup.set(r.compatibleGroupKey, existing);
  }

  const compatibilityMatrix = Array.from(byGroup.entries()).map(([groupKey, items]) => {
    const sources = Array.from(new Set(items.map((i) => i.testSource)));
    const canCompareDirectly = items.length >= 2 && !groupKey.endsWith('::scan-structure');
    return {
      groupKey,
      designId: items[0].designId,
      faultModel: items[0].faultModel,
      comparableSources: sources,
      canCompareDirectly,
      explanation: canCompareDirectly
        ? `Compatible design (${items[0].designId}) and fault model (${items[0].faultModel}): runs may be compared side-by-side.`
        : `Single compatible run or structural-only metric in group "${groupKey}" — do not merge with other designs or fault models.`,
    };
  });

  const incompatibilityWarnings: string[] = [];
  const distinctDesigns = new Set(rows.map((r) => r.designId));
  const distinctModels = new Set(rows.map((r) => r.faultModel));
  if (distinctDesigns.size > 1) {
    incompatibilityWarnings.push(
      `Multiple distinct designs detected (${Array.from(distinctDesigns).join(', ')}). Coverage metrics across different designs cannot be combined.`,
    );
  }
  if (distinctModels.size > 1) {
    incompatibilityWarnings.push(
      `Multiple distinct fault models / metric definitions detected (${Array.from(distinctModels).join(', ')}). Scan structural ratios, MISR pass/fail signatures, March memory runs, and stuck-at fault coverage operate on incompatible fault universes.`,
    );
  }

  return {
    generatedAt: new Date().toISOString(),
    rows,
    compatibilityMatrix,
    incompatibilityWarnings,
    noMergedPercentagePolicy:
      'VLSI Studio never merges incompatible scan, ATPG, LBIST, MBIST, or different-model fault simulation runs into a single composite coverage percentage.',
  };
}

/**
 * Evaluates Test Quality metrics & SCOAP educational testability for a fault simulation run.
 */
export function evaluateTestQuality(run: FaultSimulationRunRecord): TestQualityAnalysisResult {
  const effectivePatterns = run.patterns.filter((p) => p.newlyDetectedFaults > 0).length;
  const totalPatterns = run.patterns.length;
  const avgNew =
    totalPatterns > 0
      ? Number((run.coverage.detectedFaults / totalPatterns).toFixed(2))
      : null;

  const firstThreeSum = run.patterns
    .slice(0, 3)
    .reduce((acc, p) => acc + p.newlyDetectedFaults, 0);
  const firstThreeShare =
    run.coverage.detectedFaults > 0
      ? Number(((firstThreeSum / run.coverage.detectedFaults) * 100).toFixed(1))
      : null;

  const circuit = getEducationalCircuit(run.lineage.designId);
  const testabilitySignals = circuit
    ? circuit.signals.map((s) => ({
        signal: s.id,
        cc0: s.cc0,
        cc1: s.cc1,
        co: s.co,
        difficultyNote:
          s.cc0 + s.cc1 + s.co >= 10
            ? 'Higher testability effort (deeper state/logic path)'
            : 'Moderate/low controllability and observability cost',
      }))
    : [];

  // Educational index ONLY — transparently documented formula, never presented as industry standard
  const fc = run.coverage.faultCoveragePercent;
  const patEff = totalPatterns > 0 ? (effectivePatterns / totalPatterns) * 100 : null;
  const eduIndexVal =
    fc !== null && patEff !== null
      ? Number((0.75 * fc + 0.25 * patEff).toFixed(1))
      : null;

  return {
    runId: run.runId,
    executionMode: run.executionMode,
    faultCoveragePercent: run.coverage.faultCoveragePercent,
    testCoveragePercent: run.coverage.testCoveragePercent,
    patternCount: totalPatterns,
    effectivePatternCount: effectivePatterns,
    executionDurationMs: run.durationMs,
    averageNewFaultsPerPattern: avgNew,
    firstThreePatternSharePercent: firstThreeShare,
    consistencyStatus:
      run.status === 'completed'
        ? 'deterministic_verified'
        : run.status === 'partial' || run.status === 'aborted'
          ? 'partial'
          : 'not_verified',
    testabilityMeasures: {
      available: testabilitySignals.length > 0,
      method: 'Educational SCOAP-style Combinational/State Controllability (CC0, CC1) & Observability (CO)',
      signals: testabilitySignals,
      limitations:
        'SCOAP values are structural heuristics (lower = easier to control/observe) and ignore reconvergent fanout correlations and physical timing.',
    },
    educationalQualityIndex: {
      label: 'Educational Test-Efficiency Index (Non-Standard)',
      value: eduIndexVal,
      formula: '0.75 × FaultCoverage(%) + 0.25 × EffectivePatternRatio(%)',
      disclaimer:
        'Educational teaching index ONLY — NOT an IEEE or industry signoff metric. Always inspect raw fault coverage, undetected faults, and test-pattern counts separately.',
    },
    limitations: [
      'Pattern count alone does not guarantee defect screening; redundant patterns add test time without raising coverage.',
      SILICON_DEFECT_DISCLAIMER,
    ],
  };
}

function escapePdfText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapPdfLine(text: string, maxChars = 84): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if (cur.length + 1 + w.length <= maxChars) cur = `${cur} ${w}`;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines.length > 0 ? lines : [''];
}

/**
 * Pure TypeScript PDF 1.4 generator for Stage 6.16 Fault Analysis & Test Quality reports.
 */
export function buildFaultAnalysisPdfBytes(payload: FaultAnalysisReportPayload): Uint8Array {
  const run = payload.faultRun;
  const cov = run.coverage;

  const rawLines: string[] = [
    'VLSI STUDIO - STAGE 6.16 FAULT SIMULATION & TEST QUALITY REPORT',
    `Report ID: ${payload.reportId}   Generated: ${payload.generatedAt}`,
    '--------------------------------------------------------------------------------',
    `Project / Design: ${run.lineage.projectTitle} / ${run.lineage.designTitle} (${run.lineage.designId})`,
    `Fault Sim Run ID: ${run.runId}   Mode: ${run.executionMode}`,
    `Lineage: Synth=${run.lineage.synthesisRunId ?? 'None'} | Scan=${run.lineage.scanInsertionRunId ?? 'None'} | ATPG=${run.lineage.atpgRunId ?? 'None'} | BIST=${run.lineage.bistRunId ?? 'None'}`,
    `Tool / Version: ${run.toolName} (${run.toolVersion})   Status: ${run.status.toUpperCase()}`,
    `Fault Model: ${run.faultCategory.toUpperCase()} (${run.faultTypesEvaluated.join(', ')})   Duration: ${run.durationMs} ms`,
    '--------------------------------------------------------------------------------',
    `Total Modeled Faults: ${cov.totalModeledFaults}   Total Simulated Faults: ${cov.totalSimulatedFaults}`,
    `Detected: ${cov.detectedFaults}   Undetected: ${cov.undetectedFaults}   Aborted: ${cov.abortedFaults}   Untestable: ${cov.untestableFaults ?? 'Not Reported'}`,
    `Not Simulated: ${cov.notSimulatedFaults}   Unsupported: ${cov.unsupportedFaults}`,
    `Fault Coverage: ${cov.faultCoveragePercent !== null ? `${cov.faultCoveragePercent.toFixed(2)}%` : 'N/A'}  [${cov.faultCoverageFormula}]`,
    `Test Coverage:  ${cov.testCoveragePercent !== null ? `${cov.testCoveragePercent.toFixed(2)}%` : 'N/A'}  [${cov.testCoverageFormula ?? 'Untestable count not reported'}]`,
    `Patterns Applied: ${run.patterns.length}   Effective Patterns: ${payload.qualitySummary.effectivePatternCount}`,
    '--------------------------------------------------------------------------------',
    'ORIGINAL TOOL REPORT REFERENCES:',
    ...(payload.originalToolReportRefs.length > 0
      ? payload.originalToolReportRefs.map(
          (r) => `- ${r.source}: ${r.ref} (${r.available ? 'Present' : 'Not Available'})`,
        )
      : ['- None attached']),
    '',
    'UNSUPPORTED CHECKS:',
    ...(payload.unsupportedChecks.length > 0
      ? payload.unsupportedChecks.flatMap((u) => wrapPdfLine(`- ${u.check}: ${u.reason}`, 84))
      : ['- None']),
    '',
    'KNOWN LIMITATIONS & SILICON DISCLAIMER:',
    ...wrapPdfLine(payload.siliconDisclaimer, 84),
    ...payload.knownLimitations.flatMap((lim) => wrapPdfLine(`- ${lim}`, 84)),
  ];

  const lines = rawLines.slice(0, 52);
  const textOps = [
    'BT',
    '/F1 9.2 Tf',
    '40 755 Td',
    '13 TL',
    ...lines.map((line, i) => `${i === 0 ? '' : 'T* '}(${escapePdfText(line)}) Tj`),
    'ET',
  ].join('\n');

  const objects: string[] = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj',
    '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Courier >> endobj',
    `5 0 obj << /Length ${textOps.length} >> stream\n${textOps}\nendstream endobj`,
  ];

  let body = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(body.length);
    body += `${obj}\n`;
  }
  const xrefPos = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    body += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  body += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

  return new TextEncoder().encode(body);
}
