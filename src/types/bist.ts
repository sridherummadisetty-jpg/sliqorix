import type { WorkerSandboxLimits } from './platform.ts';

export type BistExecutionMode = 'educational_simulation' | 'eda_implementation';

export type BistType = 'lfsr' | 'misr' | 'lbist' | 'mbist' | 'memory_algorithm';

export interface LfsrPolynomialSpec {
  id: string;
  width: number;
  label: string;
  notation: string;
  /** 1-indexed bit tap positions (MSB = width, LSB = 1) included in external-XOR feedback */
  taps: number[];
  isPrimitive: boolean;
  expectedMaxPeriod: number;
  note: string;
}

export interface LfsrConfig {
  width: number;
  seed: number;
  polynomialId: string;
  cycles: number;
}

export interface LfsrStepRecord {
  cycle: number;
  stateBefore: number;
  stateBeforeBin: string;
  tappedBits: { bitPos: number; value: 0 | 1 }[];
  feedbackBit: 0 | 1;
  stateAfter: number;
  stateAfterBin: string;
  outputHex: string;
}

export interface LfsrSimulationResult {
  valid: boolean;
  isEducationalSimulation: true;
  error: string | null;
  config: LfsrConfig;
  polynomial: LfsrPolynomialSpec | null;
  convention: string;
  steps: LfsrStepRecord[];
  sequenceHex: string[];
  detectedPeriod: number | null;
  isMaximalLength: boolean;
  theoreticalMaxPeriod: number;
}

export interface MisrConfig {
  width: number;
  seed: number;
  polynomialId: string;
  inputVectors: number[];
  expectedSignature: number | null;
}

export interface MisrStepRecord {
  cycle: number;
  stateBefore: number;
  stateBeforeBin: string;
  inputVector: number;
  inputVectorBin: string;
  feedbackBit: 0 | 1;
  stateAfter: number;
  stateAfterBin: string;
  stateAfterHex: string;
}

export interface MisrSimulationResult {
  valid: boolean;
  isEducationalSimulation: true;
  error: string | null;
  config: MisrConfig;
  polynomial: LfsrPolynomialSpec | null;
  convention: string;
  steps: MisrStepRecord[];
  finalSignature: number;
  finalSignatureBin: string;
  finalSignatureHex: string;
  expectedSignatureHex: string | null;
  signatureMatch: boolean | null;
  aliasingNote: string;
}

export type LbistControllerState =
  | 'IDLE'
  | 'INITIALIZE'
  | 'TEST'
  | 'SIGNATURE_ANALYSIS'
  | 'PASS'
  | 'FAIL';

export type LbistCutFaultMode =
  | 'fault_free'
  | 'cut_out0_sa0'
  | 'cut_out1_sa1'
  | 'cut_xor_invert';

export interface LbistConfig {
  width: number;
  seed: number;
  polynomialId: string;
  testCycles: number;
  cutFaultMode: LbistCutFaultMode;
}

export interface LbistCycleRecord {
  cycle: number;
  fsmState: LbistControllerState;
  lfsrPattern: number;
  lfsrPatternBin: string;
  goldenCutResponse: number;
  actualCutResponse: number;
  actualCutResponseBin: string;
  misrState: number;
  misrStateHex: string;
  controls: {
    lfsrEn: 0 | 1;
    misrEn: 0 | 1;
    cmpEn: 0 | 1;
    bistDone: 0 | 1;
    bistPass: 0 | 1;
    bistFail: 0 | 1;
  };
}

export interface LbistRunResult {
  valid: boolean;
  isEducationalSimulation: true;
  error: string | null;
  config: LbistConfig;
  finalState: LbistControllerState;
  expectedSignatureHex: string;
  actualSignatureHex: string;
  passed: boolean;
  faultDetected: boolean;
  aliasingOccurred: boolean;
  totalCyclesExecuted: number;
  cycles: LbistCycleRecord[];
}

export type MarchAlgorithmId =
  | 'march-c-minus'
  | 'march-a'
  | 'march-b'
  | 'march-x'
  | 'march-y';

export type MemoryFaultKind =
  | 'none'
  | 'saf0'
  | 'saf1'
  | 'tf_up'
  | 'tf_down'
  | 'cf_inv';

export interface MemoryFaultInjection {
  kind: MemoryFaultKind;
  targetAddress: number;
  bitIndex: number;
  aggressorAddress?: number;
}

export interface MarchOperationAtom {
  op: 'W' | 'R';
  value: 0 | 1;
}

export interface MarchElementSpec {
  id: string;
  notation: string;
  direction: 'up' | 'down' | 'any';
  operations: MarchOperationAtom[];
  purpose: string;
}

export interface MarchAlgorithmSpec {
  id: MarchAlgorithmId;
  name: string;
  notation: string;
  complexity: string;
  purpose: string;
  detectedFaultClasses: string[];
  limitations: string;
  elements: MarchElementSpec[];
}

export type MbistControllerState =
  | 'IDLE'
  | 'INITIALIZE'
  | 'ADDRESS_GENERATION'
  | 'WRITE'
  | 'READ'
  | 'COMPARE'
  | 'NEXT_ADDRESS'
  | 'COMPLETE'
  | 'FAIL';

export type DataBackgroundMode = 'solid_0_1' | 'checkerboard_5_a';

export interface MemoryTestConfig {
  depth: number;
  wordWidth: number;
  algorithmId: MarchAlgorithmId;
  dataBackground: DataBackgroundMode;
  initialFill: number;
  faultInjection: MemoryFaultInjection;
  stopOnFirstFailure: boolean;
}

export interface MemoryOpRecord {
  stepIndex: number;
  elementIndex: number;
  elementNotation: string;
  direction: 'up' | 'down' | 'any';
  controllerState: MbistControllerState;
  address: number;
  op: 'W' | 'R';
  writeValue: number | null;
  expectedValue: number | null;
  actualValue: number | null;
  comparatorPass: boolean | null;
  memoryAfter: number[];
}

export interface MemoryFailureRecord {
  stepIndex: number;
  elementNotation: string;
  address: number;
  expectedHex: string;
  actualHex: string;
  differingBitsHex: string;
}

export interface MemoryTestResult {
  valid: boolean;
  isEducationalSimulation: true;
  error: string | null;
  config: MemoryTestConfig;
  algorithm: MarchAlgorithmSpec | null;
  finalControllerState: MbistControllerState;
  passed: boolean;
  totalOperations: number;
  readCount: number;
  writeCount: number;
  failures: MemoryFailureRecord[];
  failureAddresses: number[];
  initialMemory: number[];
  finalMemory: number[];
  operations: MemoryOpRecord[];
  disclaimer: string;
}

export interface BistVerilogExample {
  id: string;
  title: string;
  category: 'LBIST' | 'MBIST' | 'Shared Building Block';
  topModule: string;
  summary: string;
  keySignals: string[];
  verilogCode: string;
  testbenchCode: string;
}

export interface BistRunRecord {
  bistRunId: string;
  projectId: number | null;
  designId: string;
  designTitle: string;
  sourceRtlRunId: string;
  bistType: BistType;
  executionMode: BistExecutionMode;
  toolName: string;
  toolVersion: string;
  configuration: Record<string, unknown>;
  cyclesExecuted: number;
  completionStatus: 'completed' | 'failed' | 'unavailable';
  passed: boolean | null;
  expectedSignature: string | null;
  actualSignature: string | null;
  detectedFailureCount: number;
  failureAddresses: number[];
  preBistSynthesisInvalidated: boolean;
  artifactRefs: { name: string; kind: string }[];
  notes: string;
  createdAt: string;
}

export interface BistCapabilityEntry {
  id: 'hdl_compile_sim' | 'bist_synthesis' | 'post_bist_pnr' | 'educational_simulators';
  label: string;
  available: boolean;
  engine: string | null;
  reasonIfUnavailable: string | null;
}

export interface BistCapabilitiesResponse {
  checkedAt: string;
  capabilities: BistCapabilityEntry[];
  missingEdaTools: string[];
  setupGuidance: string[];
  sandboxPolicy: WorkerSandboxLimits;
}

export interface BistReportPayload {
  reportId: string;
  generatedAt: string;
  run: BistRunRecord;
  aliasingLimitationNotice: string;
  postBistPhysicalNotice: string;
  unsupportedEdaChecks: { capability: string; reason: string }[];
}
