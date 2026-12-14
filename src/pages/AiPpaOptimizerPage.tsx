import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, FilePlus2, Gauge, Play, Send } from 'lucide-react';
import { AiSubnavHeader } from '../components/ai/AiSubnavHeader.tsx';
import { AiResponsePanel } from '../components/ai/AiResponsePanel.tsx';
import type {
  AiAssistantStructuredResponse,
  AiProviderStatusResponse,
  AiSharedProjectContext,
} from '../types/aiAssistant.ts';
import {
  callAiEndpoint,
  DEFAULT_AI_PRIVACY,
  fetchAiProviderStatus,
} from '../utils/aiClient.ts';

interface AiPpaOptimizerPageProps {
  onNavigate: (path: string) => void;
  projectContext: AiSharedProjectContext;
  onCreateNewFile: (code: string, filename: string) => void;
}

const PPA_WORKFLOW_STEPS = [
  '1. Original RTL (Preserved)',
  '2. AI Hypothesis & Suggested RTL',
  '3. Compile Candidate',
  '4. Simulate Equivalence',
  '5. Re-Synthesize',
  '6. Measured PPA Comparison',
];

export function AiPpaOptimizerPage({
  onNavigate,
  projectContext,
  onCreateNewFile,
}: AiPpaOptimizerPageProps) {
  const [providerStatus, setProviderStatus] = useState<AiProviderStatusResponse | null>(null);
  const [originalRtl, setOriginalRtl] = useState(projectContext.activeFileContent ?? '');
  const [baselineReport, setBaselineReport] = useState(
    projectContext.synthesisReport?.rawReportExcerpt ?? '',
  );
  const [goal, setGoal] = useState<'balanced' | 'area' | 'performance' | 'power'>('balanced');
  const [prompt, setPrompt] = useState(
    'Suggest realistic RTL restructuring or coding optimizations for PPA. Explain trade-offs and exact verification steps without claiming unmeasured percentage improvements.',
  );
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AiAssistantStructuredResponse | null>(null);
  const [compileStatus, setCompileStatus] = useState<{
    checked: boolean;
    success: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    void fetchAiProviderStatus().then(setProviderStatus);
  }, []);

  const handleRequestOptimization = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!originalRtl.trim() || loading) return;
    setLoading(true);
    setCompileStatus(null);
    try {
      const res = await callAiEndpoint('/api/ai/ppa/optimize', {
        prompt: `[Target PPA Focus: ${goal.toUpperCase()}] ${prompt.trim()}`,
        code: originalRtl,
        secondaryReport: baselineReport.trim() || undefined,
        context: projectContext,
        privacy: {
          ...DEFAULT_AI_PRIVACY,
          shareActiveHdlFile: true,
          shareSynthesisReport: Boolean(baselineReport.trim()),
        },
      });
      setResponse(res);
    } finally {
      setLoading(false);
    }
  };

  const handleCompileCandidate = async (candidateCode: string) => {
    setCompileStatus({
      checked: false,
      success: false,
      message: 'Running real Stage 6.3 /api/hdl/compile verification...',
    });
    try {
      const res = await fetch('/api/hdl/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          files: [
            {
              id: 'ppa-candidate',
              name: 'candidate_ppa.v',
              kind: 'rtl',
              content: candidateCode,
            },
          ],
          topModule: projectContext.topModule || undefined,
        }),
      });
      const data = await res.json();
      if (!data.available) {
        setCompileStatus({
          checked: true,
          success: false,
          message:
            data.systemMessage ||
            'Icarus Verilog binary is not installed on this host — candidate remains unverified.',
        });
        return;
      }
      const isSuccess = data.status === 'success';
      setCompileStatus({
        checked: true,
        success: isSuccess,
        message: isSuccess
          ? 'Candidate RTL compiled cleanly in Icarus Verilog. Next step: verify functional equivalence via simulation and re-run Stage 6.7 Synthesis.'
          : `Compilation reported ${(data.errors ?? []).length} error(s). Inspect and fix before synthesis.`,
      });
    } catch {
      setCompileStatus({
        checked: true,
        success: false,
        message: 'Could not reach /api/hdl/compile validation service.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <AiSubnavHeader
        currentPath="/ai/ppa-optimizer"
        onNavigate={onNavigate}
        title="AI PPA Optimization Lab"
        subtitle="Generate structured Power, Performance, and Area optimization hypotheses without silently mutating original RTL. Every candidate must be compiled, simulated, and re-synthesized."
        projectTitle={projectContext.projectTitle}
        providerConfigured={providerStatus?.configured ?? null}
        rightSlot={
          <button
            type="button"
            onClick={() => onNavigate('/synthesis/rtl-synthesis')}
            className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Gauge className="h-3.5 w-3.5 text-cyan-400" />
            <span>Measure in Synthesis</span>
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {/* 6-Step Measured PPA Workflow Bar */}
        <div className="rounded-lg border border-slate-800 bg-[#11151E] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-100">
              Engineering Verification Workflow (Original RTL Is Never Auto-Overwritten)
            </span>
            <span className="font-mono text-[11px] text-amber-300">
              AI Suggestions = Hypothesis Until Measured
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {PPA_WORKFLOW_STEPS.map((step) => (
              <div
                key={step}
                className="rounded border border-slate-800 bg-[#0D1119] px-2.5 py-2 font-mono text-[11px] text-slate-300"
              >
                {step}
              </div>
            ))}
          </div>
        </div>

        {/* Explicit Power Estimation Availability Notice */}
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/35 bg-amber-950/15 px-4 py-3 text-xs text-amber-100/90">
          <AlertTriangle className="mt-0.5 h-4 w-4 text-amber-400 shrink-0" />
          <div>
            <span className="font-semibold text-amber-300">
              Power Estimation Input Notice:{' '}
            </span>
            Quantitative dynamic and leakage power verification requires technology Liberty
            power tables (`.lib`) and real switching activity (`VCD`/`SAIF`) from simulation.
            When those inputs are not supplied, power suggestions remain qualitative RTL
            hypotheses only (such as reducing redundant toggling or operand isolation).
          </div>
        </div>

        {/* Inputs */}
        <form onSubmit={(e) => void handleRequestOptimization(e)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2 lg:col-span-7">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-100">
                  Original RTL Source (Read-Only Baseline Reference)
                </span>
                <button
                  type="button"
                  onClick={() => setOriginalRtl(projectContext.activeFileContent ?? '')}
                  className="cursor-pointer text-[11px] text-cyan-300 hover:underline"
                >
                  Sync active workspace file
                </button>
              </div>
              <textarea
                value={originalRtl}
                onChange={(e) => setOriginalRtl(e.target.value)}
                rows={11}
                placeholder="Paste synthesizable Verilog RTL module..."
                className="w-full rounded-md border border-slate-800 bg-[#0B0E14] p-3 font-mono text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-3 lg:col-span-5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-100">
                  Baseline Synthesis / Timing Report (Optional)
                </span>
                <span className="font-mono text-[11px] text-slate-500">Yosys / OpenSTA</span>
              </div>
              <textarea
                value={baselineReport}
                onChange={(e) => setBaselineReport(e.target.value)}
                rows={6}
                placeholder="Paste genuine Stage 6.7 synthesis statistics or STA critical path report if available..."
                className="w-full rounded-md border border-slate-800 bg-[#0B0E14] p-2.5 font-mono text-xs text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />

              <div className="space-y-1.5 text-xs">
                <div className="font-medium text-slate-300">Primary Optimization Focus</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['balanced', 'area', 'performance', 'power'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGoal(g)}
                      className={`cursor-pointer rounded border px-2 py-1.5 text-[11px] font-medium capitalize ${
                        goal === g
                          ? 'border-blue-500/60 bg-blue-600/20 text-blue-200'
                          : 'border-slate-800 bg-[#0D1119] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-end gap-2 rounded-lg border border-slate-800 bg-[#11151E] p-3.5">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={2}
              className="flex-1 resize-none rounded-md border border-slate-700 bg-[#0B0E14] px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !originalRtl.trim()}
              className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{loading ? 'Analyzing PPA...' : 'Generate PPA Hypotheses'}</span>
            </button>
          </div>
        </form>

        {/* Structured PPA Optimization Cards */}
        {response?.ok && response.ppaSuggestions && response.ppaSuggestions.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <h2 className="text-sm font-semibold text-slate-100">
                Structured PPA Optimization Proposals ({response.ppaSuggestions.length})
              </h2>
              <span className="font-mono text-[11px] text-amber-300">
                Unverified Hypotheses — Measure in EDA Flow
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {response.ppaSuggestions.map((item, idx) => (
                <div
                  key={`${item.idea}-${idx}`}
                  className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2.5 text-xs"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-slate-800/80 pb-2">
                    <div className="font-semibold text-slate-100">{item.idea}</div>
                    <span className="font-mono text-[11px] uppercase text-cyan-300 shrink-0">
                      {item.category.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="space-y-1.5 text-slate-300 leading-relaxed">
                    <p>
                      <strong className="text-slate-100">Reason: </strong>
                      {item.reason}
                    </p>
                    <p>
                      <strong className="text-emerald-300">Expected Benefit (Hypothesis): </strong>
                      {item.expectedBenefit}
                    </p>
                    <p>
                      <strong className="text-amber-300">Trade-offs: </strong>
                      {item.tradeOffs}
                    </p>
                    <p>
                      <strong className="text-slate-100">Required Changes: </strong>
                      {item.requiredDesignChanges}
                    </p>
                    <p className="rounded border border-slate-800 bg-[#0D1119] p-2 text-[11px] text-cyan-200">
                      <strong>Validation Procedure: </strong>
                      {item.validationProcedure}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {compileStatus && (
          <div
            className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs ${
              compileStatus.success
                ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
                : 'border-amber-500/40 bg-amber-950/20 text-amber-200'
            }`}
          >
            {compileStatus.success ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <Play className="h-4 w-4 shrink-0" />
            )}
            <span>{compileStatus.message}</span>
            {response?.generatedCode && (
              <button
                type="button"
                onClick={() =>
                  onCreateNewFile(
                    response.generatedCode!,
                    response.generatedCodeFilename || 'ppa_candidate.v',
                  )
                }
                className="ml-auto flex cursor-pointer items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-medium text-cyan-200 hover:bg-cyan-500/25 whitespace-nowrap shrink-0"
              >
                <FilePlus2 className="h-3.5 w-3.5" />
                <span>Save Candidate as New File</span>
              </button>
            )}
          </div>
        )}

        <AiResponsePanel
          response={response}
          loading={loading}
          existingCodeForDiff={originalRtl}
          onCreateNewFile={onCreateNewFile}
          onValidateCode={(code) => void handleCompileCandidate(code)}
        />
      </div>
    </div>
  );
}
