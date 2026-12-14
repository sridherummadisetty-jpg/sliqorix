import type { WorkerSandboxLimits } from './platform.ts';
import type {
  AntennaViolationItem,
  DefBox,
  ParsedDefLayout,
} from './routing.ts';

export type VerificationCheckId = 'drc' | 'lvs' | 'antenna' | 'erc' | 'powerIntegrity';

export type VerificationCheckStatus =
  | 'passed'
  | 'failed'
  | 'unsupported'
  | 'skipped'
  | 'blocked';

export interface VerificationToolProbe {
  id: 'magic' | 'klayout' | 'netgen' | 'openroad' | 'opensta';
  name: string;
  binary: string;
  installed: boolean;
  path: string | null;
  version: string | null;
  supportedChecks: VerificationCheckId[];
}

export interface PdkVerificationRuleDeck {
  pdkId: string;
  pdkName: string;
  pdkVersion: string;
  installed: boolean;
  rootPath: string | null;
  techLefPath: string | null;
  stdCellLefPath: string | null;
  libertyPath: string | null;
  magicRcPath: string | null;
  magicTechPath: string | null;
  klayoutDrcDeckPath: string | null;
  netgenSetupPath: string | null;
  missingFiles: string[];
}

export interface CheckSupportDescriptor {
  checkId: VerificationCheckId;
  label: string;
  supportedOnHost: boolean;
  engine: string | null;
  reasonIfUnsupported: string | null;
}

export interface VerificationCapabilitiesResponse {
  checkedAt: string;
  tools: VerificationToolProbe[];
  availablePdks: PdkVerificationRuleDeck[];
  supportedPdkInstalled: boolean;
  checkSupport: CheckSupportDescriptor[];
  missingTools: string[];
  setupInstructions: string[];
  signoffDisclaimer: string;
  sandboxPolicy: WorkerSandboxLimits;
}

export interface VerificationConfig {
  pdkId: string;
  drcEngine: 'auto' | 'magic' | 'klayout' | 'openroad';
  runDrc: boolean;
  runLvs: boolean;
  runAntenna: boolean;
  runErc: boolean;
  runPowerIntegrity: boolean;
  nominalVoltageV: number | null;
  operatingTempC: number | null;
  powerNetName: string;
  groundNetName: string;
}

export interface VerificationLineage {
  projectId: number | null;
  projectTitle: string;
  topModule: string;
  sourceRevision: string;
  synthesisRunId: string;
  floorplanRunId: string;
  placementRunId: string;
  ctsRunId: string;
  routingRunId: string;
  verificationRunId: string;
  parentVerificationRunId: string | null;
  pdkId: string;
  pdkVersion: string;
  toolVersions: Record<string, string>;
  createdAt: string;
  stale: boolean;
  staleReason: string | null;
}

export interface PipelineDependencyStep {
  id: 'rtl' | 'synthesis' | 'floorplan' | 'placement' | 'cts' | 'routing' | 'verification';
  label: string;
  status: 'completed' | 'incomplete' | 'unavailable' | 'active';
  runId: string | null;
  routePath: string;
  detail: string;
}

export type DrcRuleCategory =
  | 'width'
  | 'spacing'
  | 'via'
  | 'enclosure'
  | 'area'
  | 'overlap'
  | 'short'
  | 'other';

export interface PhysicalDrcViolation {
  id: string;
  ruleName: string;
  category: DrcRuleCategory;
  layer: string;
  bbox: DefBox;
  description: string;
  sourceReportRef: string;
  severity: 'error' | 'warning' | 'info';
  affectedNets: string[];
  beginnerExplanation: string;
  repairGuidance: string | null;
  recommendedStagePath: string;
  recommendedStageLabel: string;
}

export interface DrcVerificationSummary {
  status: VerificationCheckStatus;
  engine: string | null;
  ruleDeckRef: string | null;
  violationCount: number;
  errorCount: number;
  warningCount: number;
  violations: PhysicalDrcViolation[];
  reasonIfNotRun: string | null;
  sourceReportRef: string | null;
  isFoundrySignoff: false;
}

export type LvsDiscrepancyType =
  | 'missing_connection'
  | 'extra_connection'
  | 'incorrect_connection'
  | 'missing_device'
  | 'extra_device'
  | 'parameter_mismatch'
  | 'pin_mismatch'
  | 'other';

export interface LvsDiscrepancy {
  id: string;
  type: LvsDiscrepancyType;
  objectName: string;
  expected: string;
  actual: string;
  description: string;
  beginnerExplanation: string;
  recommendedStagePath: string;
}

export interface LvsVerificationSummary {
  status: VerificationCheckStatus;
  engine: string | null;
  referenceNetlistProvided: boolean;
  layoutNetlistExtracted: boolean;
  circuitsMatched: boolean | null;
  discrepancyCount: number;
  discrepancies: LvsDiscrepancy[];
  reasonIfNotRun: string | null;
  sourceReportRef: string | null;
  rawExcerpt: string | null;
}

export interface AntennaVerificationSummary {
  status: VerificationCheckStatus;
  engine: string | null;
  violationCount: number;
  violations: AntennaViolationItem[];
  repairSuggestions: string[];
  reasonIfNotRun: string | null;
  sourceReportRef: string | null;
}

export type ErcConstraintType =
  | 'max_transition'
  | 'max_capacitance'
  | 'max_fanout'
  | 'floating_connection'
  | 'power_ground_connectivity';

export interface ErcConstraintItem {
  id: string;
  constraintType: ErcConstraintType;
  checkLevel: 'physical' | 'electrical' | 'implementation';
  sourceTool: string;
  target: string;
  measuredValue: string | null;
  limitValue: string | null;
  slack: string | null;
  status: 'pass' | 'violation' | 'warning';
  description: string;
  beginnerExplanation: string;
  recommendedStagePath: string;
}

export interface ErcVerificationSummary {
  status: VerificationCheckStatus;
  engines: string[];
  violationCount: number;
  warningCount: number;
  items: ErcConstraintItem[];
  reasonIfNotRun: string | null;
  sourceReportRef: string | null;
}

export interface PowerNetConnectivityItem {
  netName: string;
  use: 'POWER' | 'GROUND';
  presentInLayout: boolean;
  segmentCount: number;
  viaCount: number;
  notes: string;
}

export interface EmViolationItem {
  id: string;
  layer: string;
  netName: string;
  currentDensity: number | null;
  limit: number | null;
  bbox: DefBox | null;
  description: string;
}

export interface PowerIntegritySummary {
  status: VerificationCheckStatus;
  engine: string | null;
  isSignoffGrade: false;
  nominalVoltageV: number | null;
  worstVoltageV: number | null;
  worstIrDropMv: number | null;
  worstIrDropPercent: number | null;
  avgIrDropMv: number | null;
  powerNetworks: PowerNetConnectivityItem[];
  emViolations: EmViolationItem[];
  reasonIfNotRun: string | null;
  sourceReportRef: string | null;
  caveat: string;
}

export interface VerificationValidationResult {
  valid: boolean;
  canExecuteOnHost: boolean;
  errors: string[];
  warnings: string[];
  blockers: string[];
  missingDependencies: string[];
  stagePipeline: PipelineDependencyStep[];
}

export interface VerificationJobStatusSnapshot {
  jobId: string;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'stopped' | 'unavailable';
  activeStep: string;
  startedAt: string;
  finishedAt: string | null;
  error: string | null;
}

export interface VerificationExecutionResponse {
  available: boolean;
  status: 'success' | 'issues_found' | 'failed' | 'unavailable' | 'stopped';
  readinessVerdict:
    | 'not_run'
    | 'blocked'
    | 'issues_found'
    | 'educational_checks_passed';
  jobId: string;
  durationMs: number;
  lineage: VerificationLineage;
  config: VerificationConfig;
  stagePipeline: PipelineDependencyStep[];
  checksExecuted: VerificationCheckId[];
  checksNotSupported: { checkId: VerificationCheckId; reason: string }[];
  drc: DrcVerificationSummary;
  lvs: LvsVerificationSummary;
  antenna: AntennaVerificationSummary;
  erc: ErcVerificationSummary;
  powerIntegrity: PowerIntegritySummary;
  layout: ParsedDefLayout | null;
  errorCount: number;
  warningCount: number;
  missingTools: string[];
  missingRuleDecks: string[];
  setupInstructions: string[];
  systemMessage: string;
  signoffDisclaimer: string;
  rawLog: string;
  reportReferences: { name: string; tool: string; kind: string }[];
}
