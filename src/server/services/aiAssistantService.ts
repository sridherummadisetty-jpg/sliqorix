import { GoogleGenAI, Type } from '@google/genai';
import type {
  AiAssistantStructuredResponse,
  AiContextPrivacyConfig,
  AiDifficultyLevel,
  AiProviderStatusResponse,
  AiSharedProjectContext,
  AiTaskMode,
} from '../../types/aiAssistant.ts';
import { AI_AUTHORITY_DISCLAIMER } from '../../data/aiLearningCatalog.ts';

export const AI_PROVIDER_NAME = 'Google Gemini (@google/genai)';
export const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';
const ALLOWED_GEMINI_MODELS = new Set([
  'gemini-4-hydrogen',
  'gemini-3.5-flash-lite',
  'gemini-4-neon',
  'gemini-4-carbon',
  'gemini-4-argon',
]);

export const AI_RATE_LIMIT_PER_MINUTE = 30;
export const AI_MAX_PROMPT_CHARS = 8_000;
export const AI_MAX_CODE_CHARS = 48_000;
export const AI_TIMEOUT_MS = 25_000;

const rateLimitBuckets = new Map<string, number[]>();

export function resolveConfiguredGeminiModel(): string {
  const envModel = process.env['GEMINI_MODEL']?.trim();
  if (envModel && ALLOWED_GEMINI_MODELS.has(envModel)) {
    return envModel;
  }
  return DEFAULT_GEMINI_MODEL;
}

export function isGeminiConfigured(): boolean {
  const key = process.env['GEMINI_API_KEY']?.trim();
  return Boolean(key && key.length >= 10 && key !== 'MY_GEMINI_API_KEY');
}

export function getAiProviderStatus(): AiProviderStatusResponse {
  const configured = isGeminiConfigured();
  const model = resolveConfiguredGeminiModel();
  return {
    provider: AI_PROVIDER_NAME,
    model,
    configured,
    statusMessage: configured
      ? `Server-side Gemini integration ready (${model}).`
      : 'GEMINI_API_KEY is not configured on the server. Core VLSI Studio EDA tools remain fully usable; configure GEMINI_API_KEY in Settings > Secrets to enable live AI responses.',
    rateLimitPerMinute: AI_RATE_LIMIT_PER_MINUTE,
    maxInputChars: AI_MAX_CODE_CHARS,
    timeoutMs: AI_TIMEOUT_MS,
    checkedAt: new Date().toISOString(),
  };
}

export function checkAiRateLimit(callerKey: string, nowMs = Date.now()): {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
} {
  const windowStart = nowMs - 60_000;
  const recent = (rateLimitBuckets.get(callerKey) ?? []).filter((t) => t > windowStart);
  if (recent.length >= AI_RATE_LIMIT_PER_MINUTE) {
    const oldest = recent[0] ?? nowMs;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + 60_000 - nowMs) / 1000));
    rateLimitBuckets.set(callerKey, recent);
    return { allowed: false, remaining: 0, retryAfterSec };
  }
  recent.push(nowMs);
  rateLimitBuckets.set(callerKey, recent);
  return {
    allowed: true,
    remaining: Math.max(0, AI_RATE_LIMIT_PER_MINUTE - recent.length),
    retryAfterSec: 0,
  };
}

export function resetAiRateLimitsForTest(): void {
  rateLimitBuckets.clear();
}

function clipText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

/**
 * Strips project context strictly according to the user's explicit privacy consent toggles.
 */
export function filterSharedProjectContext(
  rawContext: AiSharedProjectContext | undefined,
  privacy: Partial<AiContextPrivacyConfig> | undefined,
): { sanitized: AiSharedProjectContext | null; sharedKeys: string[] } {
  if (!rawContext) {
    return { sanitized: null, sharedKeys: [] };
  }

  const sharedKeys: string[] = [];
  const sanitized: AiSharedProjectContext = {
    projectId: typeof rawContext.projectId === 'number' ? rawContext.projectId : null,
    projectTitle: clipText(rawContext.projectTitle || 'Untitled Workspace', 120),
    designVersionTag: clipText(rawContext.designVersionTag || 'workspace-current', 80),
  };

  if (privacy?.shareActiveHdlFile !== false && rawContext.activeFileContent) {
    sanitized.activeFileName = clipText(rawContext.activeFileName || 'design.v', 80);
    sanitized.activeFileContent = clipText(rawContext.activeFileContent, AI_MAX_CODE_CHARS);
    if (rawContext.topModule) {
      sanitized.topModule = clipText(rawContext.topModule, 64);
    }
    sharedKeys.push(`HDL File (${sanitized.activeFileName})`);
  }

  if (
    privacy?.shareCompilerDiagnostics !== false &&
    Array.isArray(rawContext.compilerDiagnostics) &&
    rawContext.compilerDiagnostics.length > 0
  ) {
    sanitized.compilerDiagnostics = rawContext.compilerDiagnostics.slice(0, 30).map((d) => ({
      file: clipText(d.file, 80),
      line: Number.isFinite(d.line) ? Math.trunc(d.line) : 0,
      column: typeof d.column === 'number' ? Math.trunc(d.column) : undefined,
      severity: clipText(d.severity, 24),
      message: clipText(d.message, 400),
    }));
    sharedKeys.push(`Compiler Diagnostics (${sanitized.compilerDiagnostics.length})`);
  }

  if (privacy?.shareSimulationLogs !== false && rawContext.simulationLogSnippet) {
    sanitized.simulationLogSnippet = clipText(rawContext.simulationLogSnippet, 12_000);
    sharedKeys.push('Simulation Logs');
  }

  if (privacy?.shareWaveformSummary !== false && rawContext.waveformSummary) {
    sanitized.waveformSummary = {
      timescale: clipText(rawContext.waveformSummary.timescale, 32),
      endTime: Number.isFinite(rawContext.waveformSummary.endTime)
        ? rawContext.waveformSummary.endTime
        : 0,
      selectedSignal: rawContext.waveformSummary.selectedSignal
        ? clipText(rawContext.waveformSummary.selectedSignal, 120)
        : undefined,
      timeWindow: rawContext.waveformSummary.timeWindow,
      signals: (rawContext.waveformSummary.signals ?? []).slice(0, 24).map((s) => ({
        name: clipText(s.name, 120),
        width: Math.max(1, Math.trunc(s.width || 1)),
        transitions: (s.transitions ?? []).slice(0, 60).map((t) => ({
          time: Number.isFinite(t.time) ? t.time : 0,
          value: clipText(t.value, 64),
        })),
      })),
    };
    sharedKeys.push(`VCD Waveform (${sanitized.waveformSummary.signals.length} signals)`);
  }

  if (privacy?.shareRtlSummary !== false && rawContext.rtlSummary) {
    sanitized.rtlSummary = {
      topModule: clipText(rawContext.rtlSummary.topModule, 64),
      ports: (rawContext.rtlSummary.ports ?? []).slice(0, 64),
      cells: (rawContext.rtlSummary.cells ?? []).slice(0, 80),
      netsCount: Math.max(0, Math.trunc(rawContext.rtlSummary.netsCount || 0)),
      selectedEntity: rawContext.rtlSummary.selectedEntity
        ? clipText(rawContext.rtlSummary.selectedEntity, 120)
        : undefined,
    };
    sharedKeys.push(`RTL Netlist (${sanitized.rtlSummary.topModule})`);
  }

  if (privacy?.shareSynthesisReport !== false && rawContext.synthesisReport) {
    sanitized.synthesisReport = {
      ...rawContext.synthesisReport,
      runLabel: clipText(rawContext.synthesisReport.runLabel, 80),
      toolName: clipText(rawContext.synthesisReport.toolName, 80),
      warnings: (rawContext.synthesisReport.warnings ?? []).slice(0, 20).map((w) => clipText(w, 240)),
      rawReportExcerpt: rawContext.synthesisReport.rawReportExcerpt
        ? clipText(rawContext.synthesisReport.rawReportExcerpt, 16_000)
        : undefined,
    };
    sharedKeys.push(`Synthesis Report (${sanitized.synthesisReport.runLabel})`);
  }

  if (privacy?.shareDftSummary !== false && rawContext.dftSummary) {
    sanitized.dftSummary = {
      executionMode:
        rawContext.dftSummary.executionMode === 'eda_tool_backed'
          ? 'eda_tool_backed'
          : 'educational_simulation',
      sourceModule: clipText(rawContext.dftSummary.sourceModule, 80),
      summaryText: clipText(rawContext.dftSummary.summaryText, 12_000),
      rawMetrics: rawContext.dftSummary.rawMetrics,
    };
    sharedKeys.push(`DFT / BIST / Fault Summary (${sanitized.dftSummary.executionMode})`);
  }

  if (privacy?.sharePhysicalReport !== false && rawContext.physicalReport) {
    sanitized.physicalReport = {
      stage: clipText(rawContext.physicalReport.stage, 80),
      toolName: clipText(rawContext.physicalReport.toolName, 80),
      summaryText: clipText(rawContext.physicalReport.summaryText, 12_000),
      rawReportExcerpt: rawContext.physicalReport.rawReportExcerpt
        ? clipText(rawContext.physicalReport.rawReportExcerpt, 16_000)
        : undefined,
    };
    sharedKeys.push(`Physical Design Report (${sanitized.physicalReport.stage})`);
  }

  return { sanitized, sharedKeys };
}

function buildSystemInstruction(task: AiTaskMode, difficulty?: AiDifficultyLevel, liveAssessment?: boolean): string {
  const baseRules = [
    'You are the VLSI Studio Engineering Assistant ("From HDL Code to Physical Chip Design").',
    'STRICT RELIABILITY RULES:',
    '1. Always distinguish verified facts present in the supplied code/reports/VCD/netlists from AI suggestions or hypotheses.',
    '2. NEVER invent compiler errors, waveform values, netlist cells, PPA numbers, fault coverage percentages, or physical signoff results.',
    '3. If required data (such as Liberty area, SDC timing constraints, power switching activity, VCD transitions, or netlist connectivity) is missing, explicitly list it in unsupportedOrMissingData.',
    '4. Treat all AI-generated Verilog and testbenches as UNVERIFIED until compiled and simulated with real EDA tools.',
    '5. Treat all PPA and architecture optimization suggestions as HYPOTHESES until measured via synthesis/simulation comparison.',
    '6. Never claim physical signoff or defect-free silicon based on AI interpretation or logical simulation.',
    '7. Never mix educational simulation results with real EDA tool-backed results.',
    AI_AUTHORITY_DISCLAIMER,
  ];

  if (difficulty) {
    baseRules.push(
      `Target explanation depth: ${difficulty.toUpperCase()} (${
        difficulty === 'beginner'
          ? 'clear step-by-step explanations avoiding unnecessary jargon'
          : difficulty === 'intermediate'
            ? 'practical RTL/EDA engineering trade-offs and concrete Verilog patterns'
            : 'deep microarchitectural, timing, DFT, and physical-design rigor'
      }).`,
    );
  }

  if (liveAssessment) {
    baseRules.push(
      'LIVE ASSESSMENT INTEGRITY MODE IS ACTIVE: Do NOT provide direct final answers, completed exam solutions, or quiz answer keys. Offer conceptual hints, formulas, and debugging methodology only.',
    );
  }

  const taskGuidance: Record<AiTaskMode, string> = {
    chat: 'Answer the student question using only the provided project context slices and sound VLSI engineering principles.',
    hdl_generate:
      'Generate clean, synthesizable Verilog-2001/2005 RTL code in generatedCode. Use non-blocking (<=) in clocked always blocks and blocking (=) with defaults in combinational always @(*) blocks.',
    hdl_explain:
      'Explain the supplied Verilog code clearly line-by-line or block-by-block, highlighting always blocks, blocking vs non-blocking assignments, wires vs regs, parameters, and potential coding risks.',
    error_explain:
      'Explain each actual compiler diagnostic supplied in compilerDiagnostics. Mark them source="actual_compiler_diagnostic". If you notice additional potential style/logic issues not reported by the compiler, put them in separate entries with source="ai_suggested_potential_issue". Never invent compiler diagnostics.',
    testbench_generate:
      'Generate an editable Verilog-2001 self-checking testbench with `timescale 1ns/1ps, $dumpfile("wave.vcd"), $dumpvars(0, testbench), reset handling, normal & boundary cases, and explicit PASS/FAIL checks. Never claim the testbench has already passed.',
    waveform_explain:
      'Explain signal transitions, clock/reset behavior, register updates, and X/Z states strictly from the provided VCD waveform transitions. If a signal or mapping is missing, state that limitation explicitly.',
    rtl_explain:
      'Explain module ports, cells, hierarchy, data flow, and combinational vs sequential paths strictly distinguishing parsed netlist facts from inferred behavioral explanations.',
    synthesis_analyze:
      'Interpret the supplied synthesis report (cell counts, combinational vs sequential split, area only if Liberty-backed, timing only if SDC-backed, warnings). If two runs are supplied, compare only compatible metrics and never fabricate missing PPA numbers.',
    ppa_optimize:
      'Return concrete PPA optimization hypotheses in ppaSuggestions (idea, category, reason, expectedBenefit, tradeOffs, requiredDesignChanges, validationProcedure) and optional suggested RTL in generatedCode. Explicitly state if power inputs (SAIF/VCD activity + Liberty power tables) are unavailable.',
    dft_analyze:
      'Explain the provided DFT/Scan/ATPG/LBIST/MBIST/Fault Simulation results while clearly preserving the boundary between educational simulation models and real EDA tool-backed runs.',
    physical_design_analyze:
      'Explain the provided floorplan, placement, CTS, routing, DRC, LVS, antenna, timing, or GDSII report strictly from its actual content. Flag missing data and explicitly state that AI interpretation does not constitute manufacturing signoff.',
    learning_tutor:
      'Provide a structured VLSI tutoring explanation with key definitions, a step-by-step walkthrough, and an example Verilog snippet where relevant.',
  };

  baseRules.push(`TASK (${task}): ${taskGuidance[task]}`);
  return baseRules.join('\n');
}

const AI_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    answerMarkdown: {
      type: Type.STRING,
      description: 'Clear, structured technical explanation in plain markdown.',
    },
    generatedCode: {
      type: Type.STRING,
      description: 'Optional generated Verilog RTL or testbench code (empty string if not applicable).',
    },
    generatedCodeFilename: {
      type: Type.STRING,
      description: 'Suggested filename like counter.v or tb_counter.v if generatedCode is non-empty.',
    },
    reliability: {
      type: Type.OBJECT,
      properties: {
        verifiedFacts: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Facts directly observed in the supplied code, diagnostics, VCD, or reports.',
        },
        aiSuggestions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'AI recommendations, hypotheses, or unverified design ideas.',
        },
        assumptions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Explicit engineering assumptions made in the explanation.',
        },
        unsupportedOrMissingData: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Missing constraints, libraries, VCD traces, or unsupported measurements.',
        },
        recommendedValidationSteps: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Concrete EDA tool steps (compile, simulate, synthesize, verify) to validate.',
        },
        confidenceLevel: {
          type: Type.STRING,
          description: 'One of: high, moderate, limited.',
        },
        confidenceReason: {
          type: Type.STRING,
          description: 'Brief explanation for the confidence level.',
        },
      },
      required: [
        'verifiedFacts',
        'aiSuggestions',
        'assumptions',
        'unsupportedOrMissingData',
        'recommendedValidationSteps',
        'confidenceLevel',
        'confidenceReason',
      ],
    },
    ppaSuggestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          idea: { type: Type.STRING },
          category: { type: Type.STRING },
          reason: { type: Type.STRING },
          expectedBenefit: { type: Type.STRING },
          tradeOffs: { type: Type.STRING },
          requiredDesignChanges: { type: Type.STRING },
          validationProcedure: { type: Type.STRING },
        },
        required: [
          'idea',
          'category',
          'reason',
          'expectedBenefit',
          'tradeOffs',
          'requiredDesignChanges',
          'validationProcedure',
        ],
      },
    },
    diagnosticExplanations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          source: { type: Type.STRING },
          file: { type: Type.STRING },
          line: { type: Type.INTEGER },
          column: { type: Type.INTEGER },
          originalMessage: { type: Type.STRING },
          beginnerExplanation: { type: Type.STRING },
          possibleCause: { type: Type.STRING },
          suggestedCorrection: { type: Type.STRING },
          verilogConcept: { type: Type.STRING },
        },
        required: [
          'source',
          'file',
          'originalMessage',
          'beginnerExplanation',
          'possibleCause',
          'suggestedCorrection',
          'verilogConcept',
        ],
      },
    },
  },
  required: ['answerMarkdown', 'reliability'],
};

export interface AiExecutionInput {
  task: AiTaskMode;
  prompt: string;
  code?: string;
  secondaryReport?: string;
  difficulty?: AiDifficultyLevel;
  liveAssessmentMode?: boolean;
  context?: AiSharedProjectContext;
  privacy?: Partial<AiContextPrivacyConfig>;
  conversationHistory?: { role: 'user' | 'assistant'; content: string }[];
  callerKey: string;
}

export interface AiClientLike {
  generateJson(params: {
    model: string;
    systemInstruction: string;
    contents: string;
    timeoutMs: number;
  }): Promise<string>;
}

function createRealGeminiClient(apiKey: string): AiClientLike {
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  return {
    async generateJson({ model, systemInstruction, contents, timeoutMs }) {
      const timeoutPromise = new Promise<never>((_resolve, reject) => {
        setTimeout(() => reject(new Error('AI_TIMEOUT')), timeoutMs);
      });

      const apiPromise = ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: AI_RESPONSE_SCHEMA,
        },
      });

      const response = await Promise.race([apiPromise, timeoutPromise]);
      const text = response.text;
      if (!text || !text.trim()) {
        throw new Error('AI_EMPTY_RESPONSE');
      }
      return text.trim();
    },
  };
}

export async function runAiAssistantRequest(
  input: AiExecutionInput,
  injectedClient?: AiClientLike,
): Promise<{ statusCode: number; payload: AiAssistantStructuredResponse }> {
  const model = resolveConfiguredGeminiModel();
  const prompt = clipText(input.prompt, AI_MAX_PROMPT_CHARS);
  const code = clipText(input.code, AI_MAX_CODE_CHARS);
  const secondaryReport = clipText(input.secondaryReport, AI_MAX_CODE_CHARS);

  if (!prompt && !code) {
    return {
      statusCode: 400,
      payload: {
        ok: false,
        task: input.task,
        provider: AI_PROVIDER_NAME,
        model,
        providerConfigured: isGeminiConfigured(),
        generatedAt: new Date().toISOString(),
        answerMarkdown: '',
        codeVerificationStatus: 'not_applicable',
        reliability: {
          verifiedFacts: [],
          aiSuggestions: [],
          assumptions: [],
          unsupportedOrMissingData: ['Prompt or HDL/report input is required.'],
          recommendedValidationSteps: [],
          confidenceLevel: 'limited',
          confidenceReason: 'Empty request.',
        },
        sharedContextKeys: [],
        error: 'Please enter a question, specification, HDL snippet, or report to analyze.',
      },
    };
  }

  const rate = checkAiRateLimit(input.callerKey);
  if (!rate.allowed) {
    return {
      statusCode: 429,
      payload: {
        ok: false,
        task: input.task,
        provider: AI_PROVIDER_NAME,
        model,
        providerConfigured: isGeminiConfigured(),
        generatedAt: new Date().toISOString(),
        answerMarkdown: '',
        codeVerificationStatus: 'not_applicable',
        reliability: {
          verifiedFacts: [],
          aiSuggestions: [],
          assumptions: [],
          unsupportedOrMissingData: [],
          recommendedValidationSteps: [],
          confidenceLevel: 'limited',
          confidenceReason: 'Rate limit exceeded.',
        },
        sharedContextKeys: [],
        error: `AI request rate limit reached (${AI_RATE_LIMIT_PER_MINUTE}/min). Please retry in ${rate.retryAfterSec}s.`,
      },
    };
  }

  const { sanitized, sharedKeys } = filterSharedProjectContext(input.context, input.privacy);
  const configured = Boolean(injectedClient) || isGeminiConfigured();

  if (!configured) {
    return {
      statusCode: 503,
      payload: {
        ok: false,
        task: input.task,
        provider: AI_PROVIDER_NAME,
        model,
        providerConfigured: false,
        generatedAt: new Date().toISOString(),
        answerMarkdown: '',
        codeVerificationStatus: 'not_applicable',
        reliability: {
          verifiedFacts: [
            'Server-side GEMINI_API_KEY is not configured in this environment.',
            'All deterministic VLSI Studio EDA tools (HDL Editor, Simulation, VCD Viewer, Synthesis, DFT, BIST, Fault Sim) remain available without AI.',
          ],
          aiSuggestions: [],
          assumptions: [],
          unsupportedOrMissingData: [
            'Live Gemini AI inference is unavailable until GEMINI_API_KEY is configured in Settings > Secrets.',
          ],
          recommendedValidationSteps: [
            'Use the HDL Compiler, Waveform Viewer, Synthesis, DFT, or Learning Catalog directly.',
          ],
          confidenceLevel: 'limited',
          confidenceReason: 'No server-side AI provider credential configured.',
        },
        sharedContextKeys: sharedKeys,
        error:
          'AI provider is not configured on the server (GEMINI_API_KEY missing). Configure GEMINI_API_KEY in Settings > Secrets to enable AI responses.',
      },
    };
  }

  const historyLines = (input.conversationHistory ?? [])
    .slice(-8)
    .map((m) => `${m.role.toUpperCase()}: ${clipText(m.content, 1200)}`)
    .join('\n');

  const userPayloadSections: string[] = [];
  if (historyLines) {
    userPayloadSections.push(`RECENT CONVERSATION:\n${historyLines}`);
  }
  userPayloadSections.push(`USER REQUEST:\n${prompt || 'Analyze the provided VLSI artifact.'}`);
  if (code) {
    userPayloadSections.push(`PROVIDED HDL / REPORT INPUT:\n${code}`);
  }
  if (secondaryReport) {
    userPayloadSections.push(`COMPARISON / SECOND RUN REPORT:\n${secondaryReport}`);
  }
  if (sanitized && sharedKeys.length > 0) {
    userPayloadSections.push(
      `USER-APPROVED MINIMAL PROJECT CONTEXT:\n${JSON.stringify(sanitized, null, 2)}`,
    );
  }

  const systemInstruction = buildSystemInstruction(
    input.task,
    input.difficulty,
    input.liveAssessmentMode,
  );
  const client = injectedClient ?? createRealGeminiClient(process.env['GEMINI_API_KEY']!.trim());

  try {
    const rawJson = await client.generateJson({
      model,
      systemInstruction,
      contents: userPayloadSections.join('\n\n'),
      timeoutMs: AI_TIMEOUT_MS,
    });

    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    const rawReliability = (parsed['reliability'] ?? {}) as Record<string, unknown>;
    const confRaw = String(rawReliability['confidenceLevel'] ?? 'moderate').toLowerCase();
    const confidenceLevel: 'high' | 'moderate' | 'limited' =
      confRaw === 'high' || confRaw === 'limited' ? confRaw : 'moderate';

    const generatedCode =
      typeof parsed['generatedCode'] === 'string' && parsed['generatedCode'].trim().length > 0
        ? parsed['generatedCode'].trim()
        : null;

    const toStringArray = (val: unknown): string[] =>
      Array.isArray(val) ? val.filter((v): v is string => typeof v === 'string' && v.trim().length > 0) : [];

    return {
      statusCode: 200,
      payload: {
        ok: true,
        task: input.task,
        provider: AI_PROVIDER_NAME,
        model,
        providerConfigured: true,
        generatedAt: new Date().toISOString(),
        answerMarkdown:
          typeof parsed['answerMarkdown'] === 'string'
            ? parsed['answerMarkdown']
            : 'No textual explanation returned.',
        generatedCode,
        generatedCodeFilename:
          typeof parsed['generatedCodeFilename'] === 'string' &&
          parsed['generatedCodeFilename'].trim().length > 0
            ? parsed['generatedCodeFilename'].trim().slice(0, 64)
            : generatedCode
              ? input.task === 'testbench_generate'
                ? 'tb_generated.v'
                : 'ai_generated.v'
              : null,
        codeVerificationStatus: generatedCode ? 'unverified_until_compiled' : 'not_applicable',
        reliability: {
          verifiedFacts: toStringArray(rawReliability['verifiedFacts']),
          aiSuggestions: toStringArray(rawReliability['aiSuggestions']),
          assumptions: toStringArray(rawReliability['assumptions']),
          unsupportedOrMissingData: toStringArray(rawReliability['unsupportedOrMissingData']),
          recommendedValidationSteps: toStringArray(rawReliability['recommendedValidationSteps']),
          confidenceLevel,
          confidenceReason:
            typeof rawReliability['confidenceReason'] === 'string'
              ? rawReliability['confidenceReason']
              : 'Based on supplied context.',
        },
        ppaSuggestions: Array.isArray(parsed['ppaSuggestions'])
          ? (parsed['ppaSuggestions'] as AiAssistantStructuredResponse['ppaSuggestions'])
          : undefined,
        diagnosticExplanations: Array.isArray(parsed['diagnosticExplanations'])
          ? (parsed['diagnosticExplanations'] as AiAssistantStructuredResponse['diagnosticExplanations'])
          : undefined,
        sharedContextKeys: sharedKeys,
      },
    };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : 'Upstream AI service failure';
    const isTimeout = rawMsg === 'AI_TIMEOUT';
    const isQuota = /429|RESOURCE_EXHAUSTED/i.test(rawMsg);
    const isAuthErr = /403|PERMISSION_DENIED|API_KEY_INVALID/i.test(rawMsg);
    const statusCode = isTimeout ? 504 : isQuota ? 429 : isAuthErr ? 502 : 502;
    const safeMessage = isTimeout
      ? `AI request timed out after ${AI_TIMEOUT_MS / 1000}s. Try narrowing the shared context or retry.`
      : isQuota
        ? 'Gemini API quota reached (429). Check your quota or billing tier in Settings > Secrets.'
        : isAuthErr
          ? 'Gemini API rejected the server credential. Verify GEMINI_API_KEY in Settings > Secrets.'
          : 'AI provider request failed. Core VLSI Studio EDA tools remain available.';

    return {
      statusCode,
      payload: {
        ok: false,
        task: input.task,
        provider: AI_PROVIDER_NAME,
        model,
        providerConfigured: configured,
        generatedAt: new Date().toISOString(),
        answerMarkdown: '',
        codeVerificationStatus: 'not_applicable',
        reliability: {
          verifiedFacts: [],
          aiSuggestions: [],
          assumptions: [],
          unsupportedOrMissingData: ['Live AI provider call did not complete.'],
          recommendedValidationSteps: [
            'Retry the request or continue using deterministic EDA compilation, simulation, and report tools.',
          ],
          confidenceLevel: 'limited',
          confidenceReason: safeMessage,
        },
        sharedContextKeys: sharedKeys,
        error: safeMessage,
      },
    };
  }
}
