import { useEffect, useState } from 'react';
import { AlertTriangle, Grid, Send } from 'lucide-react';
import { AiSubnavHeader } from '../components/ai/AiSubnavHeader.tsx';
import { AiResponsePanel } from '../components/ai/AiResponsePanel.tsx';
import type {
  AiAssistantStructuredResponse,
  AiProviderStatusResponse,
  AiSharedProjectContext,
} from '../types/aiAssistant.ts';
import type { RoutingExecutionResponse } from '../types/routing.ts';
import type { VerificationExecutionResponse } from '../types/verification.ts';
import {
  callAiEndpoint,
  DEFAULT_AI_PRIVACY,
  fetchAiProviderStatus,
} from '../utils/aiClient.ts';

interface AiPhysicalDesignAssistantPageProps {
  onNavigate: (path: string) => void;
  projectContext: AiSharedProjectContext;
  routingRuns: RoutingExecutionResponse[];
  verificationRuns: VerificationExecutionResponse[];
}

const PD_CATEGORIES = [
  'Floorplanning',
  'Placement',
  'Clock Tree Synthesis (CTS)',
  'Detailed Routing',
  'DRC',
  'LVS',
  'Antenna',
  'Post-Route Timing',
  'GDSII / OASIS Handoff',
] as const;

export function AiPhysicalDesignAssistantPage({
  onNavigate,
  projectContext,
  routingRuns,
  verificationRuns,
}: AiPhysicalDesignAssistantPageProps) {
  const [providerStatus, setProviderStatus] = useState<AiProviderStatusResponse | null>(null);
  const [category, setCategory] = useState<(typeof PD_CATEGORIES)[number]>('Detailed Routing');
  const [reportText, setReportText] = useState('');
  const [selectedSourceLabel, setSelectedSourceLabel] = useState('Manual Report Input');
  const [question, setQuestion] = useState(
    'Interpret the concrete metrics, warnings, and violations in this physical design report. Clearly flag any missing PDK/tool data and recommend the appropriate physical design stage for fixes.',
  );
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AiAssistantStructuredResponse | null>(null);

  useEffect(() => {
    void fetchAiProviderStatus().then(setProviderStatus);
  }, []);

  const loadRoutingRun = (run: RoutingExecutionResponse) => {
    setCategory('Detailed Routing');
    setSelectedSourceLabel(`Stage 6.11 Routing Run ${run.jobId}`);
    setReportText(
      JSON.stringify(
        {
          stage: 'Stage 6.11 Detailed Routing',
          jobId: run.jobId,
          status: run.status,
          topModule: run.lineage.topModule,
          pdkId: run.lineage.pdkId,
          globalRouteSummary: run.globalRouteSummary,
          detailedRouteStats: run.detailedRouteSummary.layout?.stats ?? null,
          drcViolationCount: run.detailedRouteSummary.drcViolations.length,
          drcViolationsSample: run.detailedRouteSummary.drcViolations.slice(0, 12),
          antennaViolationCount: run.detailedRouteSummary.antennaViolations.length,
          postRouteTiming: run.detailedRouteSummary.postRouteTiming,
          warnings: run.warnings,
          errors: run.errors,
        },
        null,
        2,
      ),
    );
  };

  const loadVerificationRun = (run: VerificationExecutionResponse) => {
    setCategory('DRC');
    setSelectedSourceLabel(`Stage 6.12 Verification Run ${run.lineage.verificationRunId}`);
    setReportText(
      JSON.stringify(
        {
          stage: 'Stage 6.12 Physical Verification',
          verificationRunId: run.lineage.verificationRunId,
          readinessVerdict: run.readinessVerdict,
          topModule: run.lineage.topModule,
          pdkId: run.lineage.pdkId,
          checksExecuted: run.checksExecuted,
          checksNotSupported: run.checksNotSupported,
          drc: {
            status: run.drc.status,
            engine: run.drc.engine,
            violationCount: run.drc.violationCount,
            violationsSample: run.drc.violations.slice(0, 10),
          },
          lvs: {
            status: run.lvs.status,
            engine: run.lvs.engine,
            circuitsMatched: run.lvs.circuitsMatched,
            discrepancyCount: run.lvs.discrepancyCount,
          },
          antenna: {
            status: run.antenna.status,
            violationCount: run.antenna.violationCount,
          },
          erc: {
            status: run.erc.status,
            violationCount: run.erc.violationCount,
          },
          signoffDisclaimer: run.signoffDisclaimer,
        },
        null,
        2,
      ),
    );
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || loading) return;
    setLoading(true);
    try {
      const res = await callAiEndpoint('/api/ai/physical-design/analyze', {
        prompt: `[Physical Design Stage: ${category}] ${question.trim()}`,
        code: reportText.trim() || undefined,
        context: {
          ...projectContext,
          physicalReport: {
            stage: category,
            toolName: selectedSourceLabel,
            summaryText: reportText.trim()
              ? `${selectedSourceLabel} (${reportText.length} chars)`
              : `No report text supplied for ${category}`,
            rawReportExcerpt: reportText.slice(0, 6000) || undefined,
          },
        },
        privacy: {
          ...DEFAULT_AI_PRIVACY,
          sharePhysicalReport: true,
        },
      });
      setResponse(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <AiSubnavHeader
        currentPath="/ai/physical-design-assistant"
        onNavigate={onNavigate}
        title="AI Physical Design Report Assistant"
        subtitle="Interpret genuine floorplanning, placement, CTS, routing, DRC, LVS, antenna, timing, and GDSII/OASIS handoff reports from Stages 6.8–6.13."
        projectTitle={projectContext.projectTitle}
        providerConfigured={providerStatus?.configured ?? null}
        rightSlot={
          <button
            type="button"
            onClick={() => onNavigate('/physical-design/verification')}
            className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Grid className="h-3.5 w-3.5 text-cyan-400" />
            <span>Open Verification Hub</span>
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/35 bg-amber-950/15 px-4 py-2.5 text-xs text-amber-100/90">
          <AlertTriangle className="mt-0.5 h-4 w-4 text-amber-400 shrink-0" />
          <div>
            <strong className="text-amber-300">Non-Signoff Authority Notice: </strong>
            AI explanations never constitute foundry or manufacturing signoff. Only qualified
            physical verification tools (Magic, KLayout, Netgen, OpenROAD, OpenSTA) executed
            with valid PDK rule decks can determine clean DRC/LVS/timing readiness.
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Stored Runs & Stage Selector */}
          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2.5">
              <h2 className="text-xs font-semibold text-slate-100">Report Stage Category</h2>
              <div className="flex flex-wrap gap-1.5">
                {PD_CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`cursor-pointer rounded border px-2.5 py-1 text-[11px] font-medium ${
                      category === c
                        ? 'border-blue-500/60 bg-blue-600/20 text-blue-200'
                        : 'border-slate-800 bg-[#0D1119] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2.5">
              <h2 className="text-xs font-semibold text-slate-100">
                Session Routing Runs ({routingRuns.length})
              </h2>
              {routingRuns.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No Stage 6.11 routing runs recorded in this session. You can paste any genuine
                  OpenROAD/DEF/DRC report on the right.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {routingRuns.map((run) => (
                    <button
                      key={run.jobId}
                      type="button"
                      onClick={() => loadRoutingRun(run)}
                      className="w-full cursor-pointer rounded-md border border-slate-800 bg-[#0D1119] p-2.5 text-left text-xs hover:border-cyan-500/40"
                    >
                      <div className="font-medium text-slate-200">
                        {run.lineage.topModule} · {run.stage} ({run.status})
                      </div>
                      <div className="font-mono text-[10px] text-slate-400">
                        DRC: {run.detailedRouteSummary.drcViolations.length} · Antenna:{' '}
                        {run.detailedRouteSummary.antennaViolations.length}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2.5">
              <h2 className="text-xs font-semibold text-slate-100">
                Session Verification Runs ({verificationRuns.length})
              </h2>
              {verificationRuns.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No Stage 6.12 verification runs recorded in this session yet.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {verificationRuns.map((run) => (
                    <button
                      key={run.lineage.verificationRunId}
                      type="button"
                      onClick={() => loadVerificationRun(run)}
                      className="w-full cursor-pointer rounded-md border border-slate-800 bg-[#0D1119] p-2.5 text-left text-xs hover:border-cyan-500/40"
                    >
                      <div className="font-medium text-slate-200">
                        {run.lineage.topModule} · {run.readinessVerdict}
                      </div>
                      <div className="font-mono text-[10px] text-slate-400">
                        DRC: {run.drc.status} ({run.drc.violationCount}) · LVS: {run.lvs.status}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Report Text + Ask AI */}
          <div className="space-y-4 lg:col-span-8">
            <form
              onSubmit={(e) => void handleAnalyze(e)}
              className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-100">
                  Physical Design Report Input — {category}
                </span>
                <span className="font-mono text-[11px] text-cyan-300">
                  Source: {selectedSourceLabel}
                </span>
              </div>
              <textarea
                value={reportText}
                onChange={(e) => {
                  setReportText(e.target.value);
                  setSelectedSourceLabel('Manual Report Input');
                }}
                rows={10}
                placeholder="Paste genuine OpenROAD floorplan, placement density, CTS skew/insertion delay, routing congestion, Magic/KLayout DRC, Netgen LVS, antenna, or OpenSTA timing report..."
                className="w-full rounded-md border border-slate-800 bg-[#0B0E14] p-3 font-mono text-xs text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />

              <div className="flex flex-wrap gap-1.5">
                {[
                  'Explain the root causes of any DRC spacing, short, or via violations in this report.',
                  'Explain what CTS clock skew and insertion delay mean and how they impact setup/hold.',
                  'Explain LVS net/device mismatch causes and how to trace them back to layout.',
                  'Explain routing congestion overflow and which floorplan or placement adjustments relieve it.',
                ].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuestion(q)}
                    className="cursor-pointer rounded border border-slate-800 bg-[#0D1119] px-2.5 py-1 text-[11px] text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <div className="flex items-end gap-2">
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  rows={2}
                  className="flex-1 resize-none rounded-md border border-slate-700 bg-[#0B0E14] px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !question.trim()}
                  className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{loading ? 'Analyzing...' : 'Interpret Report'}</span>
                </button>
              </div>
            </form>

            <AiResponsePanel response={response} loading={loading} />
          </div>
        </div>
      </div>
    </div>
  );
}
