import type { WorkerSandboxLimits } from './platform.ts';

export type DftMode = 'educational' | 'implementation';

export type ScanArchitecture = 'muxed-d' | 'clocked-scan' | 'lssd';

export type FaultModelId = 'stuck-at' | 'transition';

export interface DftToolProbe {
  id: 'yosys' | 'fault' | 'atalanta' | 'hope' | 'openroad';
  name: string;
  binary: string;
  installed: boolean;
  path: string | null;
  version: string | null;
  capabilities: ('synthesis' | 'scan_insertion' | 'atpg' | 'fault_simulation' | 'post_dft_pnr')[];
}

export interface ScanCellDefinition {
  cellName: string;
  library: string;
  architecture: ScanArchitecture;
  hasReset: boolean;
  hasSet: boolean;
  areaUm2: number | null;
  pins: {
    d: string;
    si: string;
    se: string;
    clk: string;
    q: string;
  };
}

export interface ScanLibraryAvailability {
  pdkId: string;
  libraryName: string;
  version: string;
  installed: boolean;
  libertyPath: string | null;
  scanCellsDetected: ScanCellDefinition[];
  missingFiles: string[];
}

export interface DftCapabilityStatus {
  id: 'scan_insertion' | 'atpg' | 'fault_simulation' | 'post_dft_integration';
  label: string;
  supportedOnHost: boolean;
  engine: string | null;
  supportedArchitectures?: ScanArchitecture[];
  supportedFaultModels?: FaultModelId[];
  reasonIfUnsupported: string | null;
}

export interface DftCapabilitiesResponse {
  checkedAt: string;
  tools: DftToolProbe[];
  scanLibraries: ScanLibraryAvailability[];
  capabilities: DftCapabilityStatus[];
  missingTools: string[];
  setupInstructions: string[];
  sandboxPolicy: WorkerSandboxLimits;
}

export interface DftRunLineage {
  projectId: number | null;
  projectTitle: string;
  topModule: string;
  sourceRevision: string;
  synthesisRunId: string;
  scanInsertionRunId: string | null;
  atpgRunId: string | null;
  faultSimulationRunId: string | null;
  postDftPhysicalRunId: string | null;
  preDftPhysicalInvalidated: boolean;
  pdkId: string;
  libraryVersion: string;
  toolVersions: Record<string, string>;
  createdAt: string;
}

export interface ScanChainCellNode {
  index: number;
  instanceName: string;
  cellType: string;
  hierarchyPath: string;
  clockPin: string;
  clockNet: string;
  scanInPin: string;
  scanOutPin: string;
  scanEnablePin: string;
  scanEnableNet: string;
  functionalDNet: string | null;
  qNet: string | null;
}

export interface ScanChainDescriptor {
  chainId: string;
  chainIndex: number;
  scanInPort: string;
  scanOutPort: string;
  scanEnablePort: string;
  clockNet: string;
  length: number;
  cells: ScanChainCellNode[];
}

export interface ScanInsertionConfig {
  pdkId: string;
  scanArchitecture: ScanArchitecture;
  chainCount: number;
  scanInPrefix: string;
  scanOutPrefix: string;
  scanEnablePort: string;
  testClockPort: string;
  targetScanCell: string;
}

export interface ScanInsertionValidationResult {
  valid: boolean;
  canExecuteOnHost: boolean;
  eligibleSequentialCount: number;
  eligibleSequentialCells: { instanceName: string; cellType: string }[];
  errors: string[];
  warnings: string[];
  blockers: string[];
  missingDependencies: string[];
}

export interface ScanInsertionRunResult {
  available: boolean;
  isEducationalExample: false;
  status: 'success' | 'failed' | 'unavailable' | 'stopped';
  jobId: string;
  durationMs: number;
  lineage: DftRunLineage;
  config: ScanInsertionConfig;
  toolName: string | null;
  toolVersion: string | null;
  originalSequentialCount: number;
  insertedScanCellCount: number;
  additionalCellCount: number;
  estimatedAreaDeltaUm2: number | null;
  chains: ScanChainDescriptor[];
  scanInsertedNetlist: string | null;
  artifactRefs: { name: string; kind: string }[];
  missingTools: string[];
  missingLibraries: string[];
  systemMessage: string;
  rawLog: string;
}

export interface AtpgConfig {
  faultModel: FaultModelId;
  maxPatterns: number;
  abortLimit: number;
  compactPatterns: boolean;
}

export interface AtpgPatternVector {
  patternIndex: number;
  primaryInputs: string;
  scanLoadBits: string;
  expectedOutputs: string;
  expectedScanUnload: string;
  faultsDetectedByPattern: number | null;
}

export interface FaultRecordItem {
  id: string;
  faultSite: string;
  faultType: 'sa0' | 'sa1' | 'str' | 'stf' | 'other';
  status: 'detected' | 'undetected' | 'aborted' | 'untestable';
  detectingPattern: number | null;
  hierarchy: string;
}

export interface FaultCoverageMetrics {
  available: boolean;
  toolName: string | null;
  faultModel: FaultModelId;
  totalModeledFaults: number;
  detectedFaults: number;
  undetectedFaults: number;
  abortedFaults: number;
  untestableFaults: number | null;
  faultCoveragePercent: number | null;
  faultCoverageFormula: string;
  testCoveragePercent: number | null;
  testCoverageFormula: string | null;
  faultSimulationStatus: 'completed' | 'partial' | 'not_run' | 'unavailable';
  faultRecords: FaultRecordItem[];
}

export interface AtpgRunResult {
  available: boolean;
  isEducationalExample: false;
  status: 'success' | 'failed' | 'unavailable' | 'stopped';
  jobId: string;
  durationMs: number;
  lineage: DftRunLineage;
  config: AtpgConfig;
  toolName: string | null;
  toolVersion: string | null;
  patternCount: number;
  patterns: AtpgPatternVector[];
  coverage: FaultCoverageMetrics;
  missingTools: string[];
  systemMessage: string;
  rawLog: string;
  artifactRefs: { name: string; kind: string }[];
}

export interface DftPostPhysicalImpact {
  scanInsertionRunId: string;
  sourceSynthesisRunId: string;
  originalCellCount: number;
  postDftCellCount: number;
  addedScanCells: number;
  areaDeltaUm2: number | null;
  chainCount: number;
  preDftPhysicalValid: false;
  postDftPhysicalRunId: string | null;
  timingStatus: string;
  congestionStatus: string;
  verificationStatus: string;
  guidance: string;
}

export interface DftConsolidatedReport {
  reportId: string;
  generatedAt: string;
  isEducationalExample: false;
  lineage: DftRunLineage;
  scanInsertion: ScanInsertionRunResult | null;
  atpg: AtpgRunResult | null;
  postDftImpact: DftPostPhysicalImpact | null;
  unsupportedChecks: { capability: string; reason: string }[];
  knownLimitations: string[];
}

export interface DftJobStatusSnapshot {
  jobId: string;
  kind: 'scan_insertion' | 'atpg';
  status: 'queued' | 'running' | 'completed' | 'failed' | 'stopped' | 'unavailable';
  activeStep: string;
  startedAt: string;
  finishedAt: string | null;
  error: string | null;
}
