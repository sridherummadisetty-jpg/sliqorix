import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Play, Sparkles } from 'lucide-react';
import { AiSubnavHeader } from '../components/ai/AiSubnavHeader.tsx';
import { AiResponsePanel } from '../components/ai/AiResponsePanel.tsx';
import type {
  AiAssistantStructuredResponse,
  AiProviderStatusResponse,
  AiSharedProjectContext,
} from '../types/aiAssistant.ts';
import type { HdlCompileResponse, HdlStructuredDiagnostic } from '../types/platform.ts';
import { callAiEndpoint, fetchAiProviderStatus } from '../utils/aiClient.ts';

interface AiErrorExplainerPageProps {
  onNavigate: (path: string) => void;
  projectContext: AiSharedProjectContext;
}

export function AiErrorExplainerPage({
  onNavigate,
  projectContext,
}: AiErrorExplainerPageProps) {
  const [providerStatus, setProviderStatus] = useState<AiProviderStatusResponse | null>(null);
  const [rtlCode, setRtlCode] = useState(projectContext.activeFileContent ?? '');
  const [compileResult, setCompileResult] = useState<HdlCompileResponse | null>(null);
  const [compiling, setCompiling] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [pastedDiagnostic, setPastedDiagnostic] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [response, setResponse] = useState<AiAssistantStructuredResponse | null>(null);

  useEffect(() => {
    void fetchAiProviderStatus().then((st) => setProviderStatus(st));
  }, []);

  const diagnostics: HdlStructuredDiagnostic[] = [
    ...(compileResult?.errors ?? []),
    ...(compileResult?.warnings ?? []),
  ];

  const handleRunCompiler = async () => {
    setCompiling(true);
    setCompileResult(null);
    try {
      const res = await fetch('/api/hdl/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          files: [
            {
              id: 'rtl-check',
              name: projectContext.activeFileName ?? 'design.v',
              kind: 'rtl',
              content: rtlCode,
            },
          ],
          topModule: projectContext.topModule,
        }),
      });
      const data = (await res.json()) as HdlCompileResponse;
      setCompileResult(data);
      setSelectedIdx(0);
    } finally {
      setCompiling(false);
    }
  };

  const handleExplainDiagnostic = async () => {
    const selectedDiag = diagnostics[selectedIdx];
    const hasActual = Boolean(selectedDiag || pastedDiagnostic.trim());
    setLoadingAi(true);
    try {
      const diagList = selectedDiag
        ? [
            {
              file: selectedDiag.fileName,
              line: selectedDiag.line ?? 0,
              severity: selectedDiag.severity,
              message: selectedDiag.message,
            },
          ]
        : pastedDiagnostic.trim()
          ? [
              {
                file: projectContext.activeFileName ?? 'design.v',
                line: 0,
                severity: 'error',
                message: pastedDiagnostic.trim(),
              },
            ]
          : [];

      const res = await callAiEndpoint('/api/ai/error-explain', {
        prompt: hasActual
          ? 'Explain the selected actual compiler diagnostic in beginner-friendly language: state exact cause, suggested correction, and the relevant Verilog concept. Do NOT invent extra compiler errors; keep any potential AI-noticed style issues strictly separate.'
          : 'No compiler errors were returned. Review the provided Verilog source for potential coding issues and mark them strictly as ai_suggested_potential_issue (never as compiler diagnostics).',
        code: rtlCode,
        context: {
          ...projectContext,
          activeFileContent: rtlCode,
          compilerDiagnostics: diagList,
        },
        privacy: {
          shareActiveHdlFile: true,
          shareCompilerDiagnostics: true,
        },
      });
      setResponse(res);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <AiSubnavHeader
        currentPath="/ai/error-explainer"
        onNavigate={onNavigate}
        title="AI Syntax & Compiler Error Explainer"
        subtitle="Runs the real Stage 6.3/6.6 HDL compiler first and strictly separates actual compiler diagnostics from AI-suggested potential issues."
        projectTitle={projectContext.projectTitle}
        providerConfigured={providerStatus?.configured ?? null}
        rightSlot={
          <button
            type="button"
            onClick={() => void handleRunCompiler()}
            disabled={compiling}
            className="flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5" />
            <span>{compiling ? 'Compiling...' : 'Run Real Compiler Check'}</span>
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Source Editor */}
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2.5 lg:col-span-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-100">
                Verilog Source ({projectContext.activeFileName ?? 'design.v'})
              </span>
              <button
                type="button"
                onClick={() => onNavigate('/debug/hdl-debugger')}
                className="cursor-pointer text-cyan-300 hover:underline"
              >
                Open Stage 6.6 Debugger
              </button>
            </div>
            <textarea
              value={rtlCode}
              onChange={(e) => setRtlCode(e.target.value)}
              rows={13}
              className="w-full rounded-md border border-slate-800 bg-[#0B0E14] p-3 font-mono text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Real Compiler Diagnostics List */}
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-3 lg:col-span-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-100">
                Actual Compiler Diagnostics (Never Invented by AI)
              </span>
              {compileResult && (
                <span
                  className={`font-mono ${
                    !compileResult.available
                      ? 'text-amber-300'
                      : compileResult.status === 'success'
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                  }`}
                >
                  {!compileResult.available
                    ? 'Host iverilog unavailable'
                    : compileResult.status === 'success'
                      ? '0 errors'
                      : `${diagnostics.length} diagnostic(s)`}
                </span>
              )}
            </div>

            {compileResult && !compileResult.available && (
              <div className="rounded border border-amber-500/35 bg-amber-950/20 p-3 text-xs text-amber-200">
                {compileResult.systemMessage ??
                  'Icarus Verilog is not installed on this host. You may paste a real compiler error message below to request an AI explanation.'}
              </div>
            )}

            {diagnostics.length > 0 ? (
              <div className="max-h-44 space-y-1.5 overflow-y-auto">
                {diagnostics.map((d, idx) => (
                  <button
                    key={`${d.fileName}-${d.line ?? 0}-${idx}`}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`w-full cursor-pointer rounded-md border p-2.5 text-left font-mono text-xs ${
                      selectedIdx === idx
                        ? 'border-blue-500/60 bg-blue-950/30 text-slate-100'
                        : 'border-slate-800 bg-[#0D1119] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-rose-400 uppercase">{d.severity}</span>
                      <span className="text-slate-400">
                        {d.fileName}
                        {d.line !== null ? `:${d.line}` : ''}
                      </span>
                    </div>
                    <div className="mt-1">{d.message}</div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded border border-slate-800 bg-[#0D1119] p-3 text-xs text-slate-400">
                Click &ldquo;Run Real Compiler Check&rdquo; to collect actual diagnostics, or paste a
                real Icarus Verilog / Verilator / Yosys error below.
              </div>
            )}

            <div>
              <label className="block text-[11px] text-slate-400">
                Or paste a real compiler diagnostic (e.g. from local iverilog / Verilator)
              </label>
              <textarea
                value={pastedDiagnostic}
                onChange={(e) => setPastedDiagnostic(e.target.value)}
                rows={3}
                placeholder="design.v:12: syntax error — I give up."
                className="mt-1 w-full rounded-md border border-slate-800 bg-[#0B0E14] p-2.5 font-mono text-xs text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => void handleExplainDiagnostic()}
              disabled={loadingAi}
              className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{loadingAi ? 'Explaining...' : 'Explain Selected Diagnostic with AI'}</span>
            </button>
          </div>
        </div>

        {/* Structured Diagnostic Explanation Cards */}
        {response?.ok &&
          response.diagnosticExplanations &&
          response.diagnosticExplanations.length > 0 && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {response.diagnosticExplanations.map((item, idx) => (
                <div
                  key={`${item.file}-${idx}`}
                  className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`font-semibold ${
                        item.source === 'actual_compiler_diagnostic'
                          ? 'text-rose-400'
                          : 'text-amber-300'
                      }`}
                    >
                      {item.source === 'actual_compiler_diagnostic'
                        ? 'Actual Compiler Diagnostic'
                        : 'AI-Suggested Potential Issue (Not a Compiler Error)'}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {item.file}
                      {item.line ? `:${item.line}` : ''}
                      {item.column ? `:${item.column}` : ''}
                    </span>
                  </div>
                  <div className="rounded bg-[#0B0E14] p-2 font-mono text-[11px] text-slate-200">
                    {item.originalMessage}
                  </div>
                  <p className="text-slate-200">
                    <strong>Explanation:</strong> {item.beginnerExplanation}
                  </p>
                  <p className="text-slate-300">
                    <strong>Possible Cause:</strong> {item.possibleCause}
                  </p>
                  <p className="text-emerald-300">
                    <strong>Suggested Correction:</strong> {item.suggestedCorrection}
                  </p>
                  <div className="flex items-center gap-1.5 text-[11px] text-cyan-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Verilog Concept: {item.verilogConcept}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

        {response && (
          <AiResponsePanel response={response} loading={loadingAi} />
        )}
      </div>
    </div>
  );
}
