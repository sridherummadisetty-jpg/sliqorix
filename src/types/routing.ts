import type { WorkerSandboxLimits } from './platform.ts';

export type RoutingStageStatus =
  | 'idle'
  | 'running'
  | 'completed'
  | 'failed'
  | 'unavailable'
  | 'stopped';

export interface TechRoutingLayerSpec {
  name: string;
  type: 'ROUTING' | 'CUT';
  direction: 'HORIZONTAL' | 'VERTICAL' | 'UNKNOWN';
  widthUm: number | null;
  spacingUm: number | null;
  pitchUm: number | null;
  minAreaUm2: number | null;
}

export interface PdkRoutingAvailability {
  id: string;
  name: string;
  installed: boolean;
  rootPath: string | null;
  techLefPath: string | null;
  stdCellLefPath: string | null;
  libertyPath: string | null;
  rcRulesPath: string | null;
  missingFiles: string[];
  routingLayers: TechRoutingLayerSpec[];
}

export interface RoutingCapabilitiesResponse {
  checkedAt: string;
  openroadInstalled: boolean;
  openroadPath: string | null;
  openroadVersion: string | null;
  openstaInstalled: boolean;
  openstaPath: string | null;
  yosysInstalled: boolean;
  availablePdks: PdkRoutingAvailability[];
  supportedPdkInstalled: boolean;
  missingTools: string[];
  setupInstructions: string[];
  sandboxPolicy: WorkerSandboxLimits;
}

export interface RoutingConfig {
  pdkId: string;
  minRoutingLayer: string;
  maxRoutingLayer: string;
  clockMinLayer: string;
  clockMaxLayer: string;
  globalRoutingAdjustment: number;
  allowCongestion: boolean;
  overflowIterations: number;
  detailedRouteIterations: number;
  viaInPinBottomLayer: string;
  viaInPinTopLayer: string;
  enableAntennaCheck: boolean;
  enableAntennaRepair: boolean;
  antennaDiodeCell: string;
  enableParasiticExtraction: boolean;
  enablePostRouteTiming: boolean;
}

export interface RoutingArtifactLineage {
  projectId: number | null;
  projectTitle: string;
  topModule: string;
  sourceRevision: string;
  synthesisRunId: string;
  floorplanRunId: string;
  placementRunId: string;
  ctsRunId: string;
  routingRunId: string;
  parentRoutingRunId: string | null;
  pdkId: string;
  toolVersion: string;
  createdAt: string;
  stale: boolean;
  staleReason: string | null;
}

export interface DefPoint {
  x: number;
  y: number;
}

export interface DefBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface DefComponent {
  name: string;
  macro: string;
  status: 'PLACED' | 'FIXED' | 'COVER' | 'UNPLACED';
  x: number;
  y: number;
  orientation: string;
  widthUm: number;
  heightUm: number;
  isMacro: boolean;
}

export interface DefPin {
  name: string;
  netName: string;
  direction: 'INPUT' | 'OUTPUT' | 'INOUT' | 'FEEDTHRU' | 'UNKNOWN';
  use: 'SIGNAL' | 'CLOCK' | 'POWER' | 'GROUND' | 'UNKNOWN';
  layer: string | null;
  x: number;
  y: number;
  status: string;
}

export interface DefWireSegment {
  layer: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  widthUm: number | null;
  netName: string;
  netUse: 'SIGNAL' | 'CLOCK' | 'POWER' | 'GROUND';
  lengthUm: number;
}

export interface DefViaInstance {
  id: string;
  viaType: string;
  netName: string;
  netUse: 'SIGNAL' | 'CLOCK' | 'POWER' | 'GROUND';
  x: number;
  y: number;
  lowerLayer: string;
  upperLayer: string;
}

export interface DefNetConnection {
  instance: string;
  pin: string;
  isIoPin: boolean;
}

export interface DefRoutedNet {
  name: string;
  use: 'SIGNAL' | 'CLOCK' | 'POWER' | 'GROUND';
  isSpecial: boolean;
  routed: boolean;
  connections: DefNetConnection[];
  driver: DefNetConnection | null;
  sinks: DefNetConnection[];
  segments: DefWireSegment[];
  vias: DefViaInstance[];
  layersUsed: string[];
  wirelengthUm: number;
}

export interface DefLayerUsage {
  layer: string;
  type: 'ROUTING' | 'CUT';
  direction: 'HORIZONTAL' | 'VERTICAL' | 'UNKNOWN';
  widthUm: number | null;
  spacingUm: number | null;
  wireCount: number;
  wirelengthUm: number;
}

export interface ParsedDefLayout {
  designName: string;
  defVersion: string;
  dbuPerMicron: number;
  dieArea: DefBox;
  coreArea: DefBox | null;
  rowCount: number;
  components: DefComponent[];
  pins: DefPin[];
  nets: DefRoutedNet[];
  specialNets: DefRoutedNet[];
  segments: DefWireSegment[];
  vias: DefViaInstance[];
  layerUsage: DefLayerUsage[];
  viaCountByType: Record<string, number>;
  stats: {
    totalNets: number;
    routedNets: number;
    unroutedNets: number;
    routedSignalNets: number;
    clockNets: number;
    powerNets: number;
    totalWirelengthUm: number;
    totalViaCount: number;
    completionPercent: number | null;
    componentCount: number;
    fixedComponentCount: number;
    macroCount: number;
  };
}

export interface DrcViolationItem {
  id: string;
  violationType: string;
  description: string;
  layer: string;
  bbox: DefBox;
  affectedObjects: string[];
  severity: 'error' | 'warning';
}

export interface AntennaViolationItem {
  id: string;
  netName: string;
  pinName: string;
  layer: string;
  partialRatio: number | null;
  cumulativeRatio: number | null;
  maxAllowedRatio: number | null;
  repaired: boolean;
  rawLine: string;
}

export interface CongestionLayerSummary {
  layer: string;
  direction: 'HORIZONTAL' | 'VERTICAL' | 'UNKNOWN';
  resource: number;
  demand: number;
  usagePercent: number;
  totalOverflow: number;
  maxOverflow: number;
}

export interface CongestionReportData {
  source: 'global_route' | 'detailed_route';
  available: boolean;
  horizontalOverflow: number | null;
  verticalOverflow: number | null;
  totalOverflow: number | null;
  layers: CongestionLayerSummary[];
  warnings: string[];
}

export interface SpefNetParasitics {
  netName: string;
  totalCapacitancePf: number;
  couplingCapacitancePf: number;
  totalResistanceOhm: number;
  capacitorCount: number;
  resistorCount: number;
}

export interface ParsedSpefReport {
  available: boolean;
  designName: string | null;
  capacitanceUnit: string;
  resistanceUnit: string;
  nets: SpefNetParasitics[];
  totalNetCount: number;
}

export interface TimingPathSummary {
  stage: 'pre-cts' | 'post-cts' | 'post-route';
  pathType: 'setup' | 'hold';
  startpoint: string;
  endpoint: string;
  clockName: string | null;
  dataPathDelayNs: number | null;
  clockPathDelayNs: number | null;
  slackNs: number | null;
  violated: boolean;
}

export interface StageTimingSummary {
  stage: 'pre-cts' | 'post-cts' | 'post-route';
  available: boolean;
  wnsNs: number | null;
  tnsNs: number | null;
  worstHoldSlackNs: number | null;
  holdTnsNs: number | null;
  violationCount: number;
  paths: TimingPathSummary[];
  notes: string[];
}

export interface RoutingRepairDelta {
  parentRoutingRunId: string;
  violationsBefore: number;
  violationsAfter: number;
  modifiedNetCount: number;
  viasDelta: number;
  wirelengthDeltaUm: number;
  remainingViolations: number;
}

export interface RoutingExecutionResponse {
  available: boolean;
  status: 'success' | 'error' | 'unavailable' | 'stopped';
  stage: 'global' | 'detailed' | 'repair' | 'imported';
  jobId: string;
  durationMs: number;
  lineage: RoutingArtifactLineage;
  config: RoutingConfig;
  missingTools: string[];
  missingTechFiles: string[];
  setupInstructions: string[];
  systemMessage: string;
  rawLog: string;
  warnings: string[];
  errors: string[];
  globalRouteSummary: {
    completed: boolean;
    estimatedWirelengthUm: number | null;
    estimatedViaCount: number | null;
    routedNets: number | null;
    unroutedNets: number | null;
    guideLineCount: number;
    congestion: CongestionReportData;
  };
  detailedRouteSummary: {
    completed: boolean;
    layout: ParsedDefLayout | null;
    drcViolations: DrcViolationItem[];
    drcSignoffNote: string;
    antennaViolations: AntennaViolationItem[];
    antennaCheckAvailable: boolean;
    parasitics: ParsedSpefReport;
    postRouteTiming: StageTimingSummary;
    repairDelta: RoutingRepairDelta | null;
  };
  artifacts: {
    defContent: string | null;
    spefContent: string | null;
    drcReportContent: string | null;
    guideContent: string | null;
  };
}

export interface RoutingValidationResult {
  valid: boolean;
  readyForExecution: boolean;
  errors: string[];
  warnings: string[];
  blockers: string[];
}
