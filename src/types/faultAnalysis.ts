import type { WorkerSandboxLimits } from './platform.ts';
import type { AtpgRunResult, ScanInsertionRunResult } from './dft.ts';
import type { BistRunRecord } from './bist.ts';

export type FaultExecutionMode = 'educational_simulation' | 'eda_tool_backed';

export type FaultModelCategory =
  | 'stuck-at'
  | 'transition'
  | 'bridging'
  | 'open'
  | 'memory';

export type SpecificFaultType =
  | 'sa0'
  | 'sa1'
  | 'str'
  | 'stf'
  | 'bridge_and'
  | 'bridge_or'
  | 'open_stuck_prev'
  | 'mem_saf0'
  | 'mem_saf1'
  | 'mem_tf_up'
  | 'mem_tf_down'
  | 'mem_af'
  | 'mem_cf_inv'
  | 'mem_rw_fault';

export type FaultClassificationStatus =
  | 'detected'
  | 'undetected'
  | 'untestable'
  | 'aborted'
  | 'not_simulated'
  | 'unsupported';

export type EducationalCircuitId =
  | 'and_gate'
  | 'or_gate'
  | 'xor_gate'
  | 'mux2to1'
  | 'half_adder'
  | 'full_adder'
  | 'counter_3bit'
  | 'register_4bit';

export interface FaultModelDocumentation {
  id: FaultModelCategory;
  name: string;
  subtypes: {
    code: SpecificFaultType;
    label: string;
    behaviorSummary: string;
    educationalSupport: boolean;
    edaHostSupport: boolean;
  }[];
  overview: string;
  evaluationExplanation: string;
  assumptions: string[];
  limitations: string;
  siliconDisclaimer: string;
}

export interface EducationalSignalSpec {
  id: string;
  label: string;
  direction: 'input' | 'internal' | 'output' | 'state';
  moduleName: string;
  logicBlock: string;
  verilogLineRef: number | null;
  supportedFaults: SpecificFaultType[];
  /** Educational SCOAP-like combinational controllability & observability metrics */
  cc0: number;
  cc1: number;
  co: number;
}

export interface EducationalCircuitSpec {
  id: EducationalCircuitId;
  name: string;
  category: 'combinational' | 'sequential';
  moduleName: string;
  summary: string;
  inputs: string[];
  outputs: string[];
  signals: EducationalSignalSpec[];
  defaultVectors: Record<string, number>[];
  defaultVerilog: string;
}

export interface FaultInjectionScenario {
  circuitId: EducationalCircuitId;
  signalId: string;
  secondarySignalId?: string;
  faultType: SpecificFaultType;
  vectors?: Record<string, number>[];
}

export interface VectorEvaluationRow {
  vectorIndex: number;
  patternId: string;
  inputs: Record<string, number>;
  referenceOutputs: Record<string, number>;
  faultFreeOutputs: Record<string, number>;
  faultedOutputs: Record<string, number>;
  mismatchDetected: boolean;
  differingOutputs: string[];
}

export interface FaultInjectionResult {
  valid: boolean;
  isEducationalSimulation: true;
  error: string | null;
  scenario: FaultInjectionScenario;
  circuitName: string;
  signalLabel: string;
  status: FaultClassificationStatus;
  detectedByVectorIndex: number | null;
  detectingPatternId: string | null;
  rows: VectorEvaluationRow[];
  summary: string;
  timestamp: string;
}

export interface SimulatedFaultEntry {
  faultId: string;
  circuitId: string;
  moduleName: string;
  logicBlock: string;
  signal: string;
  faultCategory: FaultModelCategory;
  faultType: SpecificFaultType;
  status: FaultClassificationStatus;
  detectingPatternId: string | null;
  detectingPatternIndex: number | null;
  testSource: 'educational_fault_sim' | 'atpg' | 'lbist' | 'mbist' | 'scan_atpg';
  rtlLineRef: number | null;
  waveformSignalRef: string | null;
  reason?: string;
}

export interface PatternEffectivenessRow {
  patternIndex: number;
  patternId: string;
  vectorSummary: string;
  status: 'executed' | 'aborted' | 'not_run';
  faultsDetectedByPattern: number;
  newlyDetectedFaults: number;
  cumulativeDetectedFaults: number;
  cumulativeCoveragePercent: number | null;
  detectedFaultIds: string[];
}

export interface CoverageCalculationResult {
  totalModeledFaults: number;
  totalSimulatedFaults: number;
  detectedFaults: number;
  undetectedFaults: number;
  untestableFaults: number | null;
  abortedFaults: number;
  notSimulatedFaults: number;
  unsupportedFaults: number;
  faultCoveragePercent: number | null;
  faultCoverageFormula: string;
  faultCoverageDenominator: number;
  testCoveragePercent: number | null;
  testCoverageFormula: string | null;
  testCoverageDenominator: number | null;
  defectCoverageNote: string;
  patternCoveragePercent: number | null;
  patternCoverageNote: string;
  zeroDenominatorHandled: boolean;
}

export interface FaultSimulationLineage {
  projectId: number | null;
  projectTitle: string;
  designId: string;
  designTitle: string;
  sourceNetlistId: string;
  synthesisRunId: string | null;
  scanInsertionRunId: string | null;
  atpgRunId: string | null;
  bistRunId: string | null;
  faultSimulationRunId: string;
  designVersionHash: string;
}

export interface FaultSimulationRunRecord {
  runId: string;
  executionMode: FaultExecutionMode;
  isEducationalSimulation: boolean;
  lineage: FaultSimulationLineage;
  faultCategory: FaultModelCategory;
  faultTypesEvaluated: SpecificFaultType[];
  toolName: string;
  toolVersion: string;
  status: 'completed' | 'partial' | 'aborted' | 'failed' | 'unavailable';
  durationMs: number;
  configuration: Record<string, unknown>;
  coverage: CoverageCalculationResult;
  faults: SimulatedFaultEntry[];
  patterns: PatternEffectivenessRow[];
  logs: string[];
  artifactRefs: { name: string; kind: string; refId: string }[];
  limitations: string[];
  createdAt: string;
}

export interface UnifiedTestRow {
  rowId: string;
  testSource: 'Scan Insertion' | 'ATPG' | 'LBIST' | 'MBIST' | 'Fault Simulation';
  executionMode: FaultExecutionMode;
  designId: string;
  designRunId: string;
  testRunId: string;
  faultModel: string;
  patternOrCycleCount: number;
  detectedCount: number | null;
  undetectedCount: number | null;
  coverageSummary: string;
  metricDefinition: string;
  status: string;
  compatibleGroupKey: string;
}

export interface UnifiedTestAnalysisResult {
  generatedAt: string;
  rows: UnifiedTestRow[];
  compatibilityMatrix: {
    groupKey: string;
    designId: string;
    faultModel: string;
    comparableSources: string[];
    canCompareDirectly: boolean;
    explanation: string;
  }[];
  incompatibilityWarnings: string[];
  noMergedPercentagePolicy: string;
}

export interface TestQualityAnalysisResult {
  runId: string;
  executionMode: FaultExecutionMode;
  faultCoveragePercent: number | null;
  testCoveragePercent: number | null;
  patternCount: number;
  effectivePatternCount: number;
  executionDurationMs: number;
  averageNewFaultsPerPattern: number | null;
  firstThreePatternSharePercent: number | null;
  consistencyStatus: 'deterministic_verified' | 'partial' | 'not_verified';
  testabilityMeasures: {
    available: boolean;
    method: string;
    signals: {
      signal: string;
      cc0: number;
      cc1: number;
      co: number;
      difficultyNote: string;
    }[];
    limitations: string;
  };
  educationalQualityIndex: {
    label: string;
    value: number | null;
    formula: string;
    disclaimer: string;
  };
  limitations: string[];
}

export interface FaultAnalysisCapabilitiesResponse {
  checkedAt: string;
  educationalEngineAvailable: true;
  edaFaultSimAvailable: boolean;
  edaTools: {
    id: string;
    name: string;
    installed: boolean;
    version: string | null;
    supportedModels: FaultModelCategory[];
  }[];
  missingTools: string[];
  setupGuidance: string[];
  sandboxPolicy: WorkerSandboxLimits;
}

export interface FaultAnalysisJobSnapshot {
  jobId: string;
  executionMode: FaultExecutionMode;
  status: 'queued' | 'running' | 'completed' | 'aborted' | 'failed' | 'unavailable';
  faultModel: FaultModelCategory;
  startedAt: string;
  finishedAt: string | null;
  message: string;
  run: FaultSimulationRunRecord | null;
}

export interface FaultAnalysisReportPayload {
  reportId: string;
  generatedAt: string;
  faultRun: FaultSimulationRunRecord;
  scanRunRef: ScanInsertionRunResult | null;
  atpgRunRef: AtpgRunResult | null;
  bistRunRef: BistRunRecord | null;
  qualitySummary: TestQualityAnalysisResult;
  originalToolReportRefs: { source: string; ref: string; available: boolean }[];
  unsupportedChecks: { check: string; reason: string }[];
  knownLimitations: string[];
  siliconDisclaimer: string;
}
