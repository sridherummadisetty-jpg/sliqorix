export type AiTaskMode =
  | 'chat'
  | 'hdl_generate'
  | 'hdl_explain'
  | 'error_explain'
  | 'testbench_generate'
  | 'waveform_explain'
  | 'rtl_explain'
  | 'synthesis_analyze'
  | 'ppa_optimize'
  | 'dft_analyze'
  | 'physical_design_analyze'
  | 'learning_tutor';

export type AiDifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export interface AiContextPrivacyConfig {
  shareActiveHdlFile: boolean;
  shareCompilerDiagnostics: boolean;
  shareSimulationLogs: boolean;
  shareWaveformSummary: boolean;
  shareRtlSummary: boolean;
  shareSynthesisReport: boolean;
  shareDftSummary: boolean;
  sharePhysicalReport: boolean;
}

export interface AiSharedProjectContext {
  projectId: number | null;
  projectTitle: string;
  designVersionTag: string;
  activeFileName?: string;
  activeFileContent?: string;
  topModule?: string;
  compilerDiagnostics?: {
    file: string;
    line: number;
    column?: number;
    severity: string;
    message: string;
  }[];
  simulationLogSnippet?: string;
  waveformSummary?: {
    timescale: string;
    endTime: number;
    selectedSignal?: string;
    timeWindow?: { start: number; end: number };
    signals: {
      name: string;
      width: number;
      transitions: { time: number; value: string }[];
    }[];
  };
  rtlSummary?: {
    topModule: string;
    ports: { name: string; direction: string; width: number }[];
    cells: { name: string; type: string; category: string }[];
    netsCount: number;
    selectedEntity?: string;
  };
  synthesisReport?: {
    runLabel: string;
    toolName: string;
    totalCells: number | null;
    combinationalCells: number | null;
    sequentialCells: number | null;
    areaUm2: number | null;
    wnsNs: number | null;
    warnings: string[];
    rawReportExcerpt?: string;
  };
  dftSummary?: {
    executionMode: 'educational_simulation' | 'eda_tool_backed';
    sourceModule: string;
    summaryText: string;
    rawMetrics?: Record<string, unknown>;
  };
  physicalReport?: {
    stage: string;
    toolName: string;
    summaryText: string;
    rawReportExcerpt?: string;
  };
}

export interface AiReliabilitySection {
  verifiedFacts: string[];
  aiSuggestions: string[];
  assumptions: string[];
  unsupportedOrMissingData: string[];
  recommendedValidationSteps: string[];
  confidenceLevel: 'high' | 'moderate' | 'limited';
  confidenceReason: string;
}

export interface AiPpaSuggestionItem {
  idea: string;
  category: 'power' | 'performance' | 'area' | 'logic_depth' | 'fanout' | 'registers' | 'complexity';
  reason: string;
  expectedBenefit: string;
  tradeOffs: string;
  requiredDesignChanges: string;
  validationProcedure: string;
}

export interface AiDiagnosticExplanationItem {
  source: 'actual_compiler_diagnostic' | 'ai_suggested_potential_issue';
  file: string;
  line: number | null;
  column: number | null;
  originalMessage: string;
  beginnerExplanation: string;
  possibleCause: string;
  suggestedCorrection: string;
  verilogConcept: string;
}

export interface AiAssistantStructuredResponse {
  ok: boolean;
  task: AiTaskMode;
  provider: string;
  model: string;
  providerConfigured: boolean;
  generatedAt: string;
  answerMarkdown: string;
  generatedCode?: string | null;
  generatedCodeFilename?: string | null;
  codeVerificationStatus: 'unverified_until_compiled' | 'not_applicable';
  reliability: AiReliabilitySection;
  ppaSuggestions?: AiPpaSuggestionItem[];
  diagnosticExplanations?: AiDiagnosticExplanationItem[];
  sharedContextKeys: string[];
  error?: string;
}

export interface AiProviderStatusResponse {
  provider: string;
  model: string;
  configured: boolean;
  statusMessage: string;
  rateLimitPerMinute: number;
  maxInputChars: number;
  timeoutMs: number;
  checkedAt: string;
}

export interface AiConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  task: AiTaskMode;
  content: string;
  generatedCode?: string | null;
  reliability?: AiReliabilitySection;
  sharedContextKeys?: string[];
  createdAt: string;
}

export interface AiConversationRecord {
  conversationId: string;
  projectId: number | null;
  projectTitle: string;
  title: string;
  messages: AiConversationMessage[];
  updatedAt: string;
}

export interface AiLearningCategorySpec {
  id: string;
  title: string;
  stageRef: string;
  summary: string;
  keyDefinitions: { term: string; definition: string }[];
  stepByStepExample: string[];
  exampleVerilog: string;
  knowledgeCheck: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}
