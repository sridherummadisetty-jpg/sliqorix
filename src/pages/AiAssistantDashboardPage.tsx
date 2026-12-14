import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Bot,
  CloudUpload,
  Code2,
  Cpu,
  FlaskConical,
  Gauge,
  GitBranch,
  Grid,
  RefreshCw,
  ScanLine,
  Send,
} from 'lucide-react';
import { AiSubnavHeader } from '../components/ai/AiSubnavHeader.tsx';
import { AiContextPrivacyBar } from '../components/ai/AiContextPrivacyBar.tsx';
import { AiResponsePanel } from '../components/ai/AiResponsePanel.tsx';
import { authFetch } from '../lib/firebase.ts';
import type {
  AiAssistantStructuredResponse,
  AiContextPrivacyConfig,
  AiConversationMessage,
  AiConversationRecord,
  AiProviderStatusResponse,
  AiSharedProjectContext,
} from '../types/aiAssistant.ts';
import {
  callAiEndpoint,
  DEFAULT_AI_PRIVACY,
  fetchAiProviderStatus,
} from '../utils/aiClient.ts';

interface AiAssistantDashboardPageProps {
  onNavigate: (path: string) => void;
  projectContext: AiSharedProjectContext;
  isAuthenticated: boolean;
  onInsertIntoEditor: (code: string, filename?: string) => void;
  onCreateNewFile: (code: string, filename: string) => void;
}

const AI_WORKFLOW_CARDS = [
  {
    path: '/ai/hdl-assistant',
    title: 'Verilog Code Assistant',
    desc: 'Generate RTL, explain line by line, convert Boolean expressions, compare diffs.',
    icon: Code2,
  },
  {
    path: '/ai/error-explainer',
    title: 'Syntax & Error Explainer',
    desc: 'Inspect real Stage 6.3/6.6 compiler diagnostics separately from AI suggestions.',
    icon: AlertTriangle,
  },
  {
    path: '/ai/testbench-generator',
    title: 'Testbench Generator',
    desc: 'Generate self-checking testbenches and validate them in the real simulator.',
    icon: FlaskConical,
  },
  {
    path: '/ai/waveform-assistant',
    title: 'Waveform Assistant',
    desc: 'Explain real parsed VCD transitions, clock/reset behavior, and X/Z states.',
    icon: Activity,
  },
  {
    path: '/ai/rtl-explainer',
    title: 'RTL Schematic Explainer',
    desc: 'Explain parsed RTL ports, cells, hierarchy, and combinational/sequential paths.',
    icon: GitBranch,
  },
  {
    path: '/ai/synthesis-assistant',
    title: 'Synthesis Report AI',
    desc: 'Interpret real cell counts, warnings, Liberty area, timing, and run comparisons.',
    icon: Cpu,
  },
  {
    path: '/ai/ppa-optimizer',
    title: 'PPA Optimization Lab',
    desc: 'Structured optimization hypotheses with Original vs Suggested verification workflow.',
    icon: Gauge,
  },
  {
    path: '/ai/dft-assistant',
    title: 'DFT, BIST & Fault AI',
    desc: 'Explain stored Scan, ATPG, LBIST, MBIST, March, and Fault Coverage results.',
    icon: ScanLine,
  },
  {
    path: '/ai/physical-design-assistant',
    title: 'Physical Design AI',
    desc: 'Interpret floorplan, placement, CTS, routing, DRC, LVS, antenna, and GDS reports.',
    icon: Grid,
  },
  {
    path: '/ai/learning-mode',
    title: 'Interactive VLSI Tutor',
    desc: '14 VLSI categories with beginner/intermediate/advanced depth and knowledge checks.',
    icon: BookOpen,
  },
];

export function AiAssistantDashboardPage({
  onNavigate,
  projectContext,
  isAuthenticated,
  onInsertIntoEditor,
  onCreateNewFile,
}: AiAssistantDashboardPageProps) {
  const [providerStatus, setProviderStatus] = useState<AiProviderStatusResponse | null>(null);
  const [privacy, setPrivacy] = useState<AiContextPrivacyConfig>(DEFAULT_AI_PRIVACY);
  const [prompt, setPrompt] = useState('');
  const [codeSnippet, setCodeSnippet] = useState(projectContext.activeFileContent ?? '');
  const [loading, setLoading] = useState(false);
  const [latestResponse, setLatestResponse] = useState<AiAssistantStructuredResponse | null>(null);
  const [messages, setMessages] = useState<AiConversationMessage[]>([]);
  const [savedConversations, setSavedConversations] = useState<AiConversationRecord[]>([]);
  const [historyStatus, setHistoryStatus] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string>(
    () => `conv-${Date.now().toString(36)}`,
  );

  useEffect(() => {
    void fetchAiProviderStatus().then((st) => setProviderStatus(st));
  }, []);

  // Reset conversation when switching projects to maintain strict project context separation
  useEffect(() => {
    setMessages([]);
    setLatestResponse(null);
    setCodeSnippet(projectContext.activeFileContent ?? '');
    setConversationId(`conv-${Date.now().toString(36)}`);
  }, [projectContext.projectId, projectContext.projectTitle]);

  const handleLoadHistory = async () => {
    if (!isAuthenticated) {
      setHistoryStatus('Sign in to load or save conversation history in PostgreSQL.');
      return;
    }
    setHistoryStatus(null);
    try {
      const q = projectContext.projectId ? `?projectId=${projectContext.projectId}` : '';
      const res = await authFetch(`/api/ai/history${q}`);
      if (!res.ok) throw new Error('Unable to load history');
      const data = (await res.json()) as { conversations?: AiConversationRecord[] };
      setSavedConversations(data.conversations ?? []);
      setHistoryStatus(
        `Loaded ${(data.conversations ?? []).length} saved conversation(s) for this project scope.`,
      );
    } catch {
      setHistoryStatus('Failed to load conversation history.');
    }
  };

  const handleSaveConversation = async () => {
    if (!isAuthenticated) {
      setHistoryStatus('Sign in to save conversation history to PostgreSQL.');
      return;
    }
    if (messages.length === 0) {
      setHistoryStatus('Send at least one message before saving.');
      return;
    }
    try {
      const record: AiConversationRecord = {
        conversationId,
        projectId: projectContext.projectId,
        projectTitle: projectContext.projectTitle,
        title: messages[0].content.slice(0, 70),
        messages,
        updatedAt: new Date().toISOString(),
      };
      const res = await authFetch('/api/ai/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversation: record }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Save failed' }));
        throw new Error(err.error || 'Save failed');
      }
      setHistoryStatus('Conversation saved to PostgreSQL with project isolation.');
      void handleLoadHistory();
    } catch (err) {
      setHistoryStatus(err instanceof Error ? err.message : 'Unable to save conversation.');
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;

    const userMsg: AiConversationMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      task: 'chat',
      content: prompt.trim(),
      createdAt: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setPrompt('');
    setLoading(true);

    try {
      const res = await callAiEndpoint('/api/ai/chat', {
        prompt: userMsg.content,
        code: codeSnippet.trim() || undefined,
        context: projectContext,
        privacy,
        conversationHistory: nextHistory.slice(-8).map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });
      setLatestResponse(res);
      if (res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            task: 'chat',
            content: res.answerMarkdown,
            generatedCode: res.generatedCode,
            reliability: res.reliability,
            sharedContextKeys: res.sharedContextKeys,
            createdAt: res.generatedAt,
          },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <AiSubnavHeader
        currentPath="/ai/assistant"
        onNavigate={onNavigate}
        title="AI VLSI Assistant Workspace"
        subtitle="Project-aware HDL coding, diagnostics, waveform, RTL, synthesis, PPA, DFT, and physical-design guidance backed by server-side Gemini."
        projectTitle={projectContext.projectTitle}
        providerConfigured={providerStatus?.configured ?? null}
        rightSlot={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleLoadHistory()}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Load History</span>
            </button>
            <button
              type="button"
              onClick={() => void handleSaveConversation()}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
            >
              <CloudUpload className="h-3.5 w-3.5" />
              <span>Save Chat</span>
            </button>
          </div>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        <AiContextPrivacyBar
          projectTitle={projectContext.projectTitle}
          projectId={projectContext.projectId}
          privacy={privacy}
          onChange={setPrivacy}
          availableFlags={{
            shareActiveHdlFile: Boolean(projectContext.activeFileContent),
            shareCompilerDiagnostics: Boolean(projectContext.compilerDiagnostics?.length),
            shareSimulationLogs: Boolean(projectContext.simulationLogSnippet),
            shareWaveformSummary: Boolean(projectContext.waveformSummary),
            shareRtlSummary: Boolean(projectContext.rtlSummary),
            shareSynthesisReport: Boolean(projectContext.synthesisReport),
            shareDftSummary: Boolean(projectContext.dftSummary),
            sharePhysicalReport: Boolean(projectContext.physicalReport),
          }}
        />

        {historyStatus && (
          <div className="rounded-lg border border-slate-800 bg-[#11151E] px-4 py-2 text-xs text-cyan-300">
            {historyStatus}
          </div>
        )}

        {/* Main Integrated Split: Left Chat + Context Input, Right Specialized Tools & History */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {/* Chat Thread & Prompt */}
            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                  <Bot className="h-4 w-4 text-cyan-400" />
                  <span>Project-Aware Engineering Conversation</span>
                </div>
                <span className="font-mono text-[11px] text-slate-400">
                  {providerStatus ? `${providerStatus.model} · ${providerStatus.rateLimitPerMinute} req/min limit` : 'Checking AI provider...'}
                </span>
              </div>

              {messages.length > 0 ? (
                <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`rounded-md border p-3 text-xs ${
                        m.role === 'user'
                          ? 'border-blue-500/30 bg-blue-950/20 text-slate-100'
                          : 'border-slate-800 bg-[#0D1119] text-slate-200'
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between font-mono text-[10px] uppercase text-slate-400">
                        <span>{m.role === 'user' ? 'Student / Designer' : 'VLSI AI Assistant'}</span>
                        <span>{new Date(m.createdAt).toLocaleTimeString()}</span>
                      </div>
                      <div className="whitespace-pre-wrap leading-relaxed">{m.content}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-md border border-slate-800/80 bg-[#0D1119] p-4 text-xs text-slate-400 space-y-2">
                  <p className="text-slate-200 font-medium">
                    Ask a question about <span className="font-mono text-cyan-300">{projectContext.projectTitle}</span> or pick a quick starter:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'Explain how my active Verilog module works and identify any latch or reset risks.',
                      'How should I structure a self-checking testbench for this design?',
                      'What synthesis metrics should I inspect before floorplanning?',
                      'Compare stuck-at fault coverage vs test coverage for this project.',
                    ].map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => setPrompt(sample)}
                        className="cursor-pointer rounded border border-slate-800 bg-[#11151E] px-2.5 py-1.5 text-left text-[11px] text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200"
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Optional Scratch HDL Input */}
              <div>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <label htmlFor="ai-dash-code">HDL / Report Input (optional scratchpad)</label>
                  <button
                    type="button"
                    onClick={() => setCodeSnippet(projectContext.activeFileContent ?? '')}
                    className="cursor-pointer text-cyan-300 hover:underline"
                  >
                    Load active workspace RTL
                  </button>
                </div>
                <textarea
                  id="ai-dash-code"
                  value={codeSnippet}
                  onChange={(e) => setCodeSnippet(e.target.value)}
                  rows={5}
                  placeholder="Paste Verilog code, compiler logs, or report text here..."
                  className="mt-1 w-full rounded-md border border-slate-800 bg-[#0B0E14] p-2.5 font-mono text-xs text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <form onSubmit={(e) => void handleSend(e)} className="flex items-end gap-2">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={2}
                  placeholder="Ask about Verilog syntax, testbenches, waveforms, RTL schematics, synthesis, PPA, DFT, or physical design..."
                  className="flex-1 resize-none rounded-md border border-slate-700 bg-[#0B0E14] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !prompt.trim()}
                  className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{loading ? 'Analyzing...' : 'Ask AI'}</span>
                </button>
              </form>
            </div>

            <AiResponsePanel
              response={latestResponse}
              loading={loading}
              existingCodeForDiff={projectContext.activeFileContent}
              onInsertIntoEditor={onInsertIntoEditor}
              onCreateNewFile={onCreateNewFile}
              onValidateCode={() => onNavigate('/hdl-studio')}
            />
          </div>

          {/* Right Column: Specialized AI Workspaces + Saved History */}
          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2.5">
              <h2 className="text-sm font-semibold text-slate-100">Specialized AI Modules</h2>
              <div className="space-y-1.5">
                {AI_WORKFLOW_CARDS.map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.path}
                      type="button"
                      onClick={() => onNavigate(card.path)}
                      className="flex w-full cursor-pointer items-start gap-2.5 rounded-md border border-slate-800/80 bg-[#0D1119] p-2.5 text-left transition-colors hover:border-blue-500/40 hover:bg-slate-800/50"
                    >
                      <Icon className="mt-0.5 h-4 w-4 text-cyan-400 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-100">{card.title}</div>
                        <div className="text-[11px] text-slate-400">{card.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-100">Project Chat History</h2>
                <span className="font-mono text-[11px] text-slate-500">
                  {savedConversations.length} saved
                </span>
              </div>
              {savedConversations.length === 0 ? (
                <p className="text-xs text-slate-400">
                  {isAuthenticated
                    ? 'Click "Load History" to fetch saved sessions for this project.'
                    : 'Sign in to save and retrieve per-project AI conversations in PostgreSQL.'}
                </p>
              ) : (
                <div className="space-y-1.5 max-h-60 overflow-y-auto">
                  {savedConversations.map((c) => (
                    <button
                      key={c.conversationId}
                      type="button"
                      onClick={() => {
                        setConversationId(c.conversationId);
                        setMessages(c.messages);
                      }}
                      className="w-full cursor-pointer rounded-md border border-slate-800 bg-[#0D1119] p-2.5 text-left hover:border-cyan-500/40"
                    >
                      <div className="truncate text-xs font-medium text-slate-200">{c.title}</div>
                      <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                        {c.messages.length} msg(s) · {new Date(c.updatedAt).toLocaleDateString()}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
