import { useEffect, useState } from 'react';
import { CheckCircle2, Code2, Play, Sparkles } from 'lucide-react';
import { AiSubnavHeader } from '../components/ai/AiSubnavHeader.tsx';
import { AiResponsePanel } from '../components/ai/AiResponsePanel.tsx';
import type {
  AiAssistantStructuredResponse,
  AiDifficultyLevel,
  AiProviderStatusResponse,
  AiSharedProjectContext,
} from '../types/aiAssistant.ts';
import { callAiEndpoint, fetchAiProviderStatus } from '../utils/aiClient.ts';
import type { HdlCompileResponse } from '../types/platform.ts';

interface AiHdlAssistantPageProps {
  onNavigate: (path: string) => void;
  projectContext: AiSharedProjectContext;
  onInsertIntoEditor: (code: string, filename?: string) => void;
  onCreateNewFile: (code: string, filename: string) => void;
}

type HdlAssistantAction =
  | 'generate_spec'
  | 'boolean_to_verilog'
  | 'explain_line_by_line'
  | 'review_blocking_and_style';

export function AiHdlAssistantPage({
  onNavigate,
  projectContext,
  onInsertIntoEditor,
  onCreateNewFile,
}: AiHdlAssistantPageProps) {
  const [providerStatus, setProviderStatus] = useState<AiProviderStatusResponse | null>(null);
  const [action, setAction] = useState<HdlAssistantAction>('generate_spec');
  const [difficulty, setDifficulty] = useState<AiDifficultyLevel>('beginner');
  const [specInput, setSpecInput] = useState(
    'Design an 8-bit synchronous up/down counter with active-high reset, enable, direction input, and terminal count output.',
  );
  const [sourceCode, setSourceCode] = useState(projectContext.activeFileContent ?? '');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AiAssistantStructuredResponse | null>(null);
  const [compileResult, setCompileResult] = useState<HdlCompileResponse | null>(null);
  const [compiling, setCompiling] = useState(false);
  const [insertNotice, setInsertNotice] = useState<string | null>(null);

  useEffect(() => {
    void fetchAiProviderStatus().then((st) => setProviderStatus(st));
  }, []);

  const handleRunAi = async () => {
    setLoading(true);
    setCompileResult(null);
    setInsertNotice(null);
    try {
      const endpoint =
        action === 'generate_spec' || action === 'boolean_to_verilog'
          ? '/api/ai/hdl/generate'
          : '/api/ai/hdl/explain';

      const promptPrefix: Record<HdlAssistantAction, string> = {
        generate_spec:
          'Generate clean, synthesizable Verilog-2001 RTL from this specification (clearly comment ports, always blocks, and parameters):',
        boolean_to_verilog:
          'Convert this Boolean expression into a clean combinational Verilog module with continuous assign and explain the gate-level structure:',
        explain_line_by_line:
          'Explain this Verilog code line by line, clearly covering always blocks, blocking (=) vs non-blocking (<=) assignments, wires, regs, and parameters:',
        review_blocking_and_style:
          'Review this Verilog code for readability improvements, possible coding mistakes (latches, blocking in clocked always, width mismatches), without silently altering intent:',
      };

      const res = await callAiEndpoint(endpoint, {
        prompt: `${promptPrefix[action]}\n${specInput}`,
        code:
          action === 'explain_line_by_line' || action === 'review_blocking_and_style'
            ? sourceCode
            : undefined,
        difficulty,
        context: projectContext,
        privacy: {
          shareActiveHdlFile:
            action === 'explain_line_by_line' || action === 'review_blocking_and_style',
        },
      });
      setResponse(res);
    } finally {
      setLoading(false);
    }
  };

  const handleCompileValidate = async (codeToVerify: string) => {
    setCompiling(true);
    setCompileResult(null);
    try {
      const res = await fetch('/api/hdl/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          files: [{ id: 'ai-candidate', name: 'ai_candidate.v', kind: 'rtl', content: codeToVerify }],
        }),
      });
      const data = (await res.json()) as HdlCompileResponse;
      setCompileResult(data);
    } catch {
      setCompileResult({
        available: false,
        status: 'unavailable',
        phase: 'unavailable',
        topModule: null,
        durationMs: 0,
        timestamp: new Date().toISOString(),
        compilerEngine: 'iverilog',
        missingTools: ['iverilog'],
        setupInstructions: [],
        errors: [],
        warnings: [],
        rawOutput: '',
        systemMessage: 'Failed to contact /api/hdl/compile.',
      });
    } finally {
      setCompiling(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <AiSubnavHeader
        currentPath="/ai/hdl-assistant"
        onNavigate={onNavigate}
        title="AI Verilog Code Assistant"
        subtitle="Generate synthesizable combinational/sequential RTL, convert Boolean expressions, explain code line by line, diff against workspace source, and compile-check candidates."
        projectTitle={projectContext.projectTitle}
        providerConfigured={providerStatus?.configured ?? null}
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {/* Mode Selector */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#11151E] px-4 py-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['generate_spec', 'Spec → Verilog RTL'],
                ['boolean_to_verilog', 'Boolean → Verilog'],
                ['explain_line_by_line', 'Explain Line-by-Line'],
                ['review_blocking_and_style', 'Code Quality & Mistakes'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setAction(key)}
                className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  action === key
                    ? 'border-blue-500/50 bg-blue-600/15 text-blue-200'
                    : 'border-slate-800 bg-[#0D1119] text-slate-400 hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Depth:</span>
            {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setDifficulty(lvl)}
                className={`cursor-pointer rounded border px-2 py-1 text-[11px] capitalize ${
                  difficulty === lvl
                    ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                    : 'border-slate-800 bg-[#0D1119] text-slate-400 hover:text-slate-200'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="hdl-spec-input" className="text-xs font-semibold text-slate-100">
                {action === 'boolean_to_verilog'
                  ? 'Boolean Expression Input'
                  : action === 'generate_spec'
                    ? 'Natural-Language RTL Specification'
                    : 'Explanation / Review Focus'}
              </label>
              <div className="flex items-center gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setAction('boolean_to_verilog');
                    setSpecInput('F(A, B, C, D) = (A & ~B) | (C & D) ^ (A & C)');
                  }}
                  className="cursor-pointer text-cyan-300 hover:underline"
                >
                  Sample Boolean
                </button>
                <span className="text-slate-600">·</span>
                <button
                  type="button"
                  onClick={() => {
                    setAction('generate_spec');
                    setSpecInput(
                      'Create a parameterized N-bit barrel shifter (default N=8) with shift amount, left/right control, and combinational output.',
                    );
                  }}
                  className="cursor-pointer text-cyan-300 hover:underline"
                >
                  Sample RTL Spec
                </button>
              </div>
            </div>
            <textarea
              id="hdl-spec-input"
              value={specInput}
              onChange={(e) => setSpecInput(e.target.value)}
              rows={7}
              className="w-full rounded-md border border-slate-800 bg-[#0B0E14] p-3 text-xs text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => void handleRunAi()}
              disabled={loading}
              className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{loading ? 'Running AI Assistant...' : 'Run HDL Assistant'}</span>
            </button>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-100">
                <Code2 className="h-4 w-4 text-cyan-400" />
                <span>Workspace Source Code (Preserved Until You Approve Changes)</span>
              </div>
              <button
                type="button"
                onClick={() => setSourceCode(projectContext.activeFileContent ?? '')}
                className="cursor-pointer text-[11px] text-cyan-300 hover:underline"
              >
                Reload from Workspace
              </button>
            </div>
            <textarea
              value={sourceCode}
              onChange={(e) => setSourceCode(e.target.value)}
              rows={10}
              placeholder="Active Verilog source code..."
              className="w-full rounded-md border border-slate-800 bg-[#0B0E14] p-3 font-mono text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {insertNotice && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/20 px-4 py-2.5 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{insertNotice}</span>
          </div>
        )}

        <AiResponsePanel
          response={response}
          loading={loading}
          existingCodeForDiff={sourceCode}
          onInsertIntoEditor={(code, filename) => {
            onInsertIntoEditor(code, filename);
            setInsertNotice(
              `Inserted approved code into the HDL workspace (${filename ?? 'active file'}). Original files are never overwritten silently.`,
            );
          }}
          onCreateNewFile={(code, filename) => {
            onCreateNewFile(code, filename);
            setInsertNotice(`Created new HDL workspace file "${filename}".`);
          }}
          onValidateCode={(code) => void handleCompileValidate(code)}
        />

        {/* Real Compiler Validation Result */}
        {(compiling || compileResult) && (
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-slate-100">
                <Play className="h-4 w-4 text-cyan-400" />
                <span>Real HDL Compiler Validation Result (/api/hdl/compile)</span>
              </div>
              {compileResult && (
                <span
                  className={`font-mono font-semibold ${
                    !compileResult.available
                      ? 'text-amber-300'
                      : compileResult.status === 'success'
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                  }`}
                >
                  {!compileResult.available
                    ? 'COMPILER UNAVAILABLE ON HOST'
                    : compileResult.status === 'success'
                      ? `COMPILED CLEANLY (${compileResult.durationMs}ms)`
                      : `COMPILE FAILED (${compileResult.errors.length} error(s))`}
                </span>
              )}
            </div>
            {compiling ? (
              <p className="text-slate-400">Running sandboxed Icarus Verilog compiler...</p>
            ) : (
              compileResult && (
                <pre className="max-h-48 overflow-auto rounded bg-[#0B0E14] p-3 font-mono text-[11px] text-slate-300">
                  {compileResult.rawOutput ||
                    compileResult.systemMessage ||
                    'Compilation finished with no console output.'}
                </pre>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
