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

export interface ProjectSummaryItem {
  id: number;
  title: string;
  description: string;
  verilogCode: string;
  testbenchCode: string;
  lastSimSummary: string;
  updatedAt: string;
  createdAt: string;
}
