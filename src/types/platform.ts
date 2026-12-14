export type NavGroupId =
  | 'home'
  | 'learn'
  | 'design'
  | 'verify'
  | 'optimize'
  | 'explore'
  | 'assist';

export type ModuleReadiness = 'Active' | 'Workspace Ready' | 'Planned';

export interface RouteDefinition {
  id: string;
  path: string;
  label: string;
  group: NavGroupId;
  iconName: string;
  showInSidebar?: boolean;
  readiness: ModuleReadiness;
  stageTarget: string;
  summary: string;
  edaToolchain: string[];
  inputs: string[];
  outputs: string[];
  relatedPlatformModules: number[];
}

export interface DashboardCategoryItem {
  id: string;
  title: string;
  description: string;
  routePath: string;
  status: ModuleReadiness;
  iconName: string;
}

export interface DashboardCategoryGroup {
  code: string;
  title: string;
  items: DashboardCategoryItem[];
}

export interface PlatformModuleSpec {
  id: number;
  name: string;
  domain: 'Fundamentals' | 'Front-End & HDL' | 'Verification' | 'Synthesis & Back-End' | 'Platform & AI';
  routePath: string;
  status: ModuleReadiness;
  targetStage: string;
  description: string;
  dependencies: string;
}

export interface WorkflowStepSpec {
  step: number;
  title: string;
  processGroup: 'Front-End' | 'Simulation' | 'Synthesis' | 'Physical Design';
  routePath: string;
  artifactIn: string;
  artifactOut: string;
  toolEngine: string;
}

export interface EdaToolCapability {
  id: string;
  name: string;
  binary: string;
  role: string;
  processCategory: 'Simulation' | 'Synthesis' | 'Waveform' | 'Physical Design' | 'PDK';
  installed: boolean;
  resolvedPath: string | null;
  plannedStage: string;
}

export interface WorkerSandboxLimits {
  executionModel: string;
  cpuLimit: string;
  memoryLimitMb: number;
  timeoutSeconds: number;
  maxFileSizeKb: number;
  networkAccess: string;
  filesystemPolicy: string;
  cleanupPolicy: string;
}

export interface EdaCapabilitiesResponse {
  checkedAt: string;
  hostPlatform: string;
  nodeVersion: string;
  tools: EdaToolCapability[];
  sandboxPolicy: WorkerSandboxLimits;
}

export interface HealthStatusResponse {
  status: 'ok' | 'degraded';
  service: string;
  timestamp: string;
  database: {
    configured: boolean;
    connected: boolean;
    message: string;
  };
}

export interface HdlWorkspaceFilePayload {
  id: string;
  name: string;
  kind: 'rtl' | 'testbench';
  content: string;
}

export interface ProjectSummaryItem {
  id: number;
  title: string;
  description: string;
  verilogCode: string;
  testbenchCode: string;
  lastSimSummary: string;
  topModule?: string;
  files?: HdlWorkspaceFilePayload[];
  updatedAt: string;
  createdAt: string;
}

export type HdlExecutionPhase =
  | 'compile'
  | 'elaboration'
  | 'simulation'
  | 'unavailable';

export interface HdlStructuredDiagnostic {
  phase: 'compile' | 'elaboration' | 'simulation';
  severity: 'error' | 'warning' | 'info';
  fileName: string;
  line: number | null;
  message: string;
  raw: string;
}

export interface HdlBackendStatusResponse {
  checkedAt: string;
  iverilogInstalled: boolean;
  vvpInstalled: boolean;
  yosysInstalled: boolean;
  sandboxAvailable: boolean;
  sandboxMechanism: string;
  missingTools: string[];
  setupInstructions: string[];
  limits: WorkerSandboxLimits;
}

export interface HdlCompileResponse {
  available: boolean;
  status: 'success' | 'error' | 'unavailable';
  phase: HdlExecutionPhase;
  topModule: string | null;
  durationMs: number;
  timestamp: string;
  compilerEngine: string;
  missingTools: string[];
  setupInstructions: string[];
  errors: HdlStructuredDiagnostic[];
  warnings: HdlStructuredDiagnostic[];
  rawOutput: string;
  systemMessage: string;
}

export interface HdlSimulateResponse extends HdlCompileResponse {
  jobId?: string;
  stopped?: boolean;
  simulationOutput: string;
  vcdContent: string | null;
  vcdFileName: string | null;
}

export interface RtlSourceLocation {
  fileName: string;
  line: number;
  endLine?: number | null;
}

export type RtlCellKind =
  | 'gate'
  | 'mux'
  | 'adder'
  | 'comparator'
  | 'register'
  | 'memory'
  | 'instance'
  | 'operator';

export interface RtlPortInfo {
  name: string;
  direction: 'input' | 'output' | 'inout';
  width: number;
  bits: (number | string)[];
  src: RtlSourceLocation | null;
}

export interface RtlCellPortConn {
  portName: string;
  direction: 'input' | 'output' | 'inout';
  width: number;
  netIds: string[];
  constantValue: string | null;
}

export interface RtlCellInfo {
  id: string;
  instanceName: string;
  type: string;
  kind: RtlCellKind;
  label: string;
  hideName: boolean;
  parameters: Record<string, string>;
  src: RtlSourceLocation | null;
  connections: RtlCellPortConn[];
}

export interface RtlNetInfo {
  id: string;
  name: string;
  width: number;
  bits: (number | string)[];
  hideName: boolean;
  isInternalSynthesized: boolean;
  isPort: boolean;
  portDirection?: 'input' | 'output' | 'inout';
  src: RtlSourceLocation | null;
}

export interface RtlEdgeInfo {
  id: string;
  netId: string;
  netName: string;
  width: number;
  sourceId: string;
  sourcePin: string;
  targetId: string;
  targetPin: string;
  isInternalSynthesized: boolean;
}

export interface RtlHierarchyNode {
  instancePath: string;
  instanceName: string;
  moduleName: string;
  cellCount: number;
  children: RtlHierarchyNode[];
}

export interface RtlModuleData {
  name: string;
  isTop: boolean;
  src: RtlSourceLocation | null;
  ports: RtlPortInfo[];
  cells: RtlCellInfo[];
  nets: RtlNetInfo[];
  edges: RtlEdgeInfo[];
  stats: {
    portCount: number;
    cellCount: number;
    gateCount: number;
    registerCount: number;
    muxCount: number;
    instanceCount: number;
    netCount: number;
  };
}

export interface RtlGenerationResponse {
  available: boolean;
  status: 'success' | 'error' | 'unavailable';
  phase: 'rtl' | 'elaboration' | 'syntax' | 'unavailable';
  revisionHash: string;
  topModule: string | null;
  availableModules: string[];
  flattened: boolean;
  cached: boolean;
  durationMs: number;
  timestamp: string;
  engine: string;
  missingTools: string[];
  setupInstructions: string[];
  errors: HdlStructuredDiagnostic[];
  warnings: HdlStructuredDiagnostic[];
  rawOutput: string;
  systemMessage: string;
  modules: Record<string, RtlModuleData>;
  hierarchy: RtlHierarchyNode | null;
}
