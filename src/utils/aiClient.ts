import { authFetch } from '../lib/firebase.ts';
import type {
  AiAssistantStructuredResponse,
  AiContextPrivacyConfig,
  AiDifficultyLevel,
  AiProviderStatusResponse,
  AiSharedProjectContext,
} from '../types/aiAssistant.ts';

export const DEFAULT_AI_PRIVACY: AiContextPrivacyConfig = {
  shareActiveHdlFile: true,
  shareCompilerDiagnostics: true,
  shareSimulationLogs: false,
  shareWaveformSummary: false,
  shareRtlSummary: false,
  shareSynthesisReport: false,
  shareDftSummary: false,
  sharePhysicalReport: false,
};

export async function fetchAiProviderStatus(): Promise<AiProviderStatusResponse | null> {
  try {
    const res = await fetch('/api/ai/status');
    if (!res.ok) return null;
    return (await res.json()) as AiProviderStatusResponse;
  } catch {
    return null;
  }
}

export async function callAiEndpoint(
  endpoint: string,
  body: {
    prompt: string;
    code?: string;
    secondaryReport?: string;
    difficulty?: AiDifficultyLevel;
    liveAssessmentMode?: boolean;
    context?: AiSharedProjectContext;
    privacy?: Partial<AiContextPrivacyConfig>;
    conversationHistory?: { role: 'user' | 'assistant'; content: string }[];
  },
  useAuth = true,
): Promise<AiAssistantStructuredResponse> {
  const fetcher = useAuth ? authFetch : fetch;
  const res = await fetcher(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = (await res.json().catch(() => null)) as AiAssistantStructuredResponse | null;
  if (data && typeof data.ok === 'boolean') {
    return data;
  }

  return {
    ok: false,
    task: 'chat',
    provider: 'Google Gemini (Server Proxy)',
    model: 'gemini-4-hydrogen',
    providerConfigured: false,
    generatedAt: new Date().toISOString(),
    answerMarkdown: '',
    codeVerificationStatus: 'not_applicable',
    reliability: {
      verifiedFacts: [],
      aiSuggestions: [],
      assumptions: [],
      unsupportedOrMissingData: ['Unexpected server response.'],
      recommendedValidationSteps: ['Retry or continue using local EDA tools.'],
      confidenceLevel: 'limited',
      confidenceReason: `HTTP ${res.status}`,
    },
    sharedContextKeys: [],
    error: `AI request failed with HTTP ${res.status}.`,
  };
}
