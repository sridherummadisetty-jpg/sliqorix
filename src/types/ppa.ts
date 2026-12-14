import type { WorkerSandboxLimits } from './platform.ts';

export type PpaStage =
  | 'rtl_estimate'
  | 'synthesis'
  | 'placement'
  | 'post_cts'
  | 'post_route';

export type PpaDataSource = 'eda_tool_report' | 'educational_reference';

export type PpaMetricProvenance =
  | 'measured'
  | 'tool_reported'
  | 'calculated'
  | 'estimated'
  | 'unavailable';

export type PowerAnalysisMethod =
  | 'vector_based'
  | 'vectorless'
  | 'tool_reported'
  | 'estimated'
  | 'unavailable';

export type PpaOptimizationGoal =
  | 'min_area'
  | 'max_performance'
  | 'low_power'
  | 'balanced';

export type PpaOptimizationCategory =
  | 'logic_restructuring'
  | 'boolean_simplification'
  | 'resource_sharing'
  | 'register_optimization'
  | 'fanout_reduction'
  | 'buffer_optimization'
  | 'logic_depth_reduction'
  | 'clock_optimization'
  | 'placement_optimization';

export interface PpaMetricValue {
  value: number | null;
  unit: string;
  provenance: PpaMetricProvenance;
  sourceRunId: string | null;
  sourceTool: string | null;
  note?: string;
}

export interface PpaCellTypeEntry {
  cellType: string;
  category: 'combinational' | 'sequential' | 'buffer_inverter' | 'macro' | 'other';
  count: number;
  unitAreaUm2: number | null;
  totalAreaUm2: number | null;
}

export interface PpaAreaMetrics {
  available: boolean;
  provenance: PpaMetricProvenance;
  libraryBacked: boolean;
  totalCellAreaUm2: number | null;
  combinationalAreaUm2: number | null;
  sequentialAreaUm2: number | null;
  bufferInverterAreaUm2: number | null;
  macroAreaUm2: number | null;
  standardCellCount: number | null;
  combinationalCellCount: number | null;
  sequentialCellCount: number | null;
  bufferInverterCount: number | null;
  dieAreaUm2: number | null;
  coreAreaUm2: number | null;
  placementUtilizationPercent: number | null;
  cellDistribution: PpaCellTypeEntry[];
  missingReason: string | null;
  rawReportExcerpt?: string;
}

export interface PpaTimingPathSegment {
  instanceOrNet: string;
  cellType: string;
  segmentKind: 'cell' | 'net' | 'clock' | 'port';
  incrementalDelayNs: number;
  cumulativeArrivalNs: number;
}

export interface PpaTimingPathDetail {
  pathId: string;
  stage: 'pre_placement' | 'post_placement' | 'post_cts' | 'post_route';
  classification: 'reg2reg' | 'in2reg' | 'reg2out' | 'in2out' | 'other';
  pathType: 'setup' | 'hold';
  startpoint: string;
  endpoint: string;
  clockName: string | null;
  dataArrivalTimeNs: number | null;
  requiredArrivalTimeNs: number | null;
  slackNs: number | null;
  cellDelayNs: number | null;
  netDelayNs: number | null;
  logicDepth: number | null;
  segments: PpaTimingPathSegment[];
}

export interface PpaTimingMetrics {
  available: boolean;
  provenance: PpaMetricProvenance;
  timingStage: 'pre_placement' | 'post_placement' | 'post_cts' | 'post_route';
  constraintsProvided: boolean;
  sdcReference: string | null;
  clockPeriodNs: number | null;
  clockFrequencyMhz: number | null;
  setupSlackNs: number | null;
  holdSlackNs: number | null;
  wnsNs: number | null;
  tnsNs: number | null;
  criticalPathDelayNs: number | null;
  dataArrivalTimeNs: number | null;
  requiredArrivalTimeNs: number | null;
  clockInsertionDelayNs: number | null;
  clockSkewNs: number | null;
  maxTransitionViolations: number | null;
  maxCapacitanceViolations: number | null;
  paths: PpaTimingPathDetail[];
  missingReason: string | null;
  rawReportExcerpt?: string;
}

export interface PpaPowerAssumptions {
  supplyVoltageV: number | null;
  operatingTempC: number | null;
  clockFrequencyMhz: number | null;
  switchingActivityDescription: string;
  libraryName: string | null;
  powerTool: string | null;
  activitySource: 'vcd' | 'saif' | 'vectorless_default' | 'none';
  activityFileRef: string | null;
}

export interface PpaCellPowerEntry {
  instanceOrGroup: string;
  internalPowerUw: number;
  switchingPowerUw: number;
  leakagePowerUw: number;
  totalPowerUw: number;
}

export interface PpaPowerMetrics {
  available: boolean;
  provenance: PpaMetricProvenance;
  method: PowerAnalysisMethod;
  totalPowerUw: number | null;
  dynamicPowerUw: number | null;
  internalPowerUw: number | null;
  switchingPowerUw: number | null;
  leakagePowerUw: number | null;
  clockNetworkPowerUw: number | null;
  cellPowerBreakdown: PpaCellPowerEntry[];
  netPowerAvailable: boolean;
  assumptions: PpaPowerAssumptions;
  missingReason: string | null;
  rawReportExcerpt?: string;
}

export interface PpaRoutingSummary {
  available: boolean;
  totalWirelengthUm: number | null;
  viaCount: number | null;
  drcViolations: number | null;
  overflowCount: number | null;
}

export interface PpaRunLineage {
  projectId: number | null;
  projectTitle: string;
  designId: string;
  designName: string;
  designVersion: string;
  runId: string;
  synthesisRunId: string | null;
  placementRunId: string | null;
  ctsRunId: string | null;
  routingRunId: string | null;
  verificationRunId: string | null;
  pdkId: string;
  libraryId: string;
  constraintRef: string | null;
  toolName: string;
  toolVersion: string;
  operatingCorner: string;
}

export interface PpaDesignRunRecord {
  runId: string;
  label: string;
  stage: PpaStage;
  dataSource: PpaDataSource;
  executionStatus: 'completed' | 'partial' | 'unavailable' | 'failed';
  lineage: PpaRunLineage;
  area: PpaAreaMetrics;
  timing: PpaTimingMetrics;
  power: PpaPowerMetrics;
  routing: PpaRoutingSummary;
  artifactRefs: { name: string; kind: string }[];
  notes: string;
  createdAt: string;
}

export interface PpaCompatibilityResult {
  compatible: boolean;
  warnings: string[];
  mismatchedFields: string[];
}

export interface PpaMetricDelta {
  metricKey: string;
  label: string;
  unit: string;
  baselineValue: number | null;
  candidateValue: number | null;
  delta: number | null;
  deltaPercent: number | null;
  direction: 'improved' | 'regressed' | 'unchanged' | 'unavailable';
  baselineProvenance: PpaMetricProvenance;
  candidateProvenance: PpaMetricProvenance;
  baselineRunId: string;
  candidateRunId: string;
}

export interface PpaComparisonResult {
  baselineRunId: string;
  candidateRunId: string;
  baselineLabel: string;
  candidateLabel: string;
  compatibility: PpaCompatibilityResult;
  deltas: PpaMetricDelta[];
  configDifferences: { field: string; baseline: string; candidate: string }[];
  missingDataNotes: string[];
}

export type ParetoObjectiveKey =
  | 'area_um2'
  | 'critical_path_ns'
  | 'total_power_uw'
  | 'cell_count'
  | 'wirelength_um';

export interface ParetoCandidatePoint {
  runId: string;
  label: string;
  designName: string;
  stage: PpaStage;
  dataSource: PpaDataSource;
  xValue: number;
  yValue: number;
  zValue: number | null;
  isParetoOptimal: boolean;
  dominatedByRunIds: string[];
  balancedScoreRank: number | null;
}

export interface ParetoAnalysisResult {
  xMetric: ParetoObjectiveKey;
  yMetric: ParetoObjectiveKey;
  xLabel: string;
  yLabel: string;
  xUnit: string;
  yUnit: string;
  compatibleGroupWarning: string | null;
  includedCandidates: ParetoCandidatePoint[];
  excludedCandidates: { runId: string; label: string; reason: string }[];
  paretoOptimalIds: string[];
  balancedCandidateId: string | null;
}

export interface PpaOptimizationProposal {
  id: string;
  originalRunId: string;
  goal: PpaOptimizationGoal;
  category: PpaOptimizationCategory;
  title: string;
  proposedChange: string;
  reason: string;
  expectedBenefit: string;
  possibleTradeOffs: string;
  requiredToolOrConfig: string;
  validationRequirements: string[];
  candidateRtlSnippet?: string;
  status: 'hypothesis_pending_measurement' | 'approved_for_experiment';
}

export interface PpaExperimentRecord {
  experimentId: string;
  projectId: number | null;
  projectTitle: string;
  designName: string;
  originalRunId: string;
  modifiedRunId: string | null;
  optimizationCategory: PpaOptimizationCategory;
  goal: PpaOptimizationGoal;
  hypothesisTitle: string;
  toolConfiguration: string;
  pdkId: string;
  libraryId: string;
  timingConstraints: string | null;
  powerConfiguration: string | null;
  executionStatus: 'planned' | 'measured' | 'invalidated' | 'failed';
  comparisonSummary: string;
  comparison: PpaComparisonResult | null;
  originalDesignPreserved: true;
  createdAt: string;
  updatedAt: string;
}

export interface PpaCapabilitiesResponse {
  checkedAt: string;
  tools: {
    id: 'yosys' | 'openroad' | 'opensta' | 'iverilog';
    name: string;
    binary: string;
    installed: boolean;
    version: string | null;
    role: string;
  }[];
  pdks: {
    id: string;
    name: string;
    installed: boolean;
    libertyAvailable: boolean;
    lefAvailable: boolean;
    missingFiles: string[];
  }[];
  supportedCapabilities: {
    areaReportParsing: boolean;
    timingReportParsing: boolean;
    powerReportParsing: boolean;
    liveSynthesisOnHost: boolean;
    liveTimingOnHost: boolean;
    livePowerOnHost: boolean;
  };
  missingDependencies: string[];
  setupInstructions: string[];
  sandboxPolicy: WorkerSandboxLimits;
}

export interface PpaReportPayload {
  reportId: string;
  generatedAt: string;
  projectTitle: string;
  designName: string;
  primaryRun: PpaDesignRunRecord;
  comparisonRuns: PpaDesignRunRecord[];
  comparisons: PpaComparisonResult[];
  paretoSummary: ParetoAnalysisResult | null;
  experiments: PpaExperimentRecord[];
  missingOrUnsupportedMetrics: string[];
  knownLimitations: string[];
  engineeringAuthorityNotice: string;
}
