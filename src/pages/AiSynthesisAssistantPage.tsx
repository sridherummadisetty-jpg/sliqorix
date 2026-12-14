import { useEffect, useMemo, useState } from 'react';
import { Cpu, GitCompare, Send } from 'lucide-react';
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

interface AiSynthesisAssistantPageProps {
  onNavigate: (path: string) => void;
  projectContext: AiSharedProjectContext;
}

interface ParsedSynthesisSnapshot {
  totalCells: number | null;
  sequentialCells: number | null;
  combinationalCells: number | null;
  areaUm2: number | null;
  wnsNs: number | null;
  warningCount: number;
}

function extractSynthesisMetrics(reportText: string): ParsedSynthesisSnapshot {
  const num = (re: RegExp): number | null => {
    const m = reportText.match(re);
    if (!m) return null;
    const val = Number(m[1]);
    return Number.isFinite(val) ? val : null;
  };
  const totalCells = num(/Number of cells:\s*(\d+)/i) ?? num(/Total cells:\s*(\d+)/i);
  const sequentialCells =
    num(/Sequential cells:\s*(\d+)/i) ?? num(/\$_DFF\w*\s+(\d+)/i);
  const combinationalCells =
    num(/Combinational cells:\s*(\d+)/i) ??
    (totalCells !== null && sequentialCells !== null
      ? Math.max(0, totalCells - sequentialCells)
      : null);
  const areaUm2 =
    num(/Chip area for module[^:]*:\s*([\d.]+)/i) ??
    num(/Area\s*\(?u?m2\)?:\s*([\d.]+)/i);
  const wnsNs = num(/WNS(?:\s*\(ns\))?:\s*(-?[\d.]+)/i);
  const warningCount = (reportText.match(/\bwarning\b/gi) ?? []).length;

  return {
    totalCells,
    sequentialCells,
    combinationalCells,
    areaUm2,
    wnsNs,
    warningCount,
  };
}

export function AiSynthesisAssistantPage({
  onNavigate,
  projectContext,
}: AiSynthesisAssistantPageProps) {
  const [providerStatus, setProviderStatus] = useState<AiProviderStatusResponse | null>(null);
  const [runALabel, setRunALabel] = useState('Baseline Synthesis Run');
  const [runAReport, setRunAReport] = useState(
    projectContext.synthesisReport?.rawReportExcerpt ?? '',
  );
  const [compareEnabled, setCompareEnabled] = useState(false);
  const [runBLabel, setRunBLabel] = useState('Optimized Synthesis Run');
  const [runBReport, setRunBReport] = useState('');
  const [question, setQuestion] = useState(
    'Interpret the genuine cell breakdown, warnings, and any reported area or timing metrics. Flag any missing Liberty area or SDC timing inputs without fabricating values.',
  );
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AiAssistantStructuredResponse | null>(null);

  useEffect(() => {
    void fetchAiProviderStatus().then(setProviderStatus);
  }, []);

  const parsedA = useMemo(() => extractSynthesisMetrics(runAReport), [runAReport]);
  const parsedB = useMemo(() => extractSynthesisMetrics(runBReport), [runBReport]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!runAReport.trim() || loading) return;
    setLoading(true);
    try {
      const res = await callAiEndpoint('/api/ai/synthesis/analyze', {
        prompt: `${question.trim()}${
          compareEnabled && runBReport.trim()
            ? ` Compare "${runALabel}" against "${runBLabel}" strictly on comparable reported metrics.`
            : ''
        }`,
        code: `[${runALabel}]\n${runAReport.trim()}`,
        secondaryReport:
          compareEnabled && runBReport.trim()
            ? `[${runBLabel}]\n${runBReport.trim()}`
            : undefined,
        context: {
          ...projectContext,
          synthesisReport: {
            runLabel: runALabel,
            toolName: 'Yosys / Supplied Synthesis Report',
            totalCells: parsedA.totalCells,
            combinationalCells: parsedA.combinationalCells,
            sequentialCells: parsedA.sequentialCells,
            areaUm2: parsedA.areaUm2,
            wnsNs: parsedA.wnsNs,
            warnings:
              parsedA.warningCount > 0
                ? [`${parsedA.warningCount} warning line(s) detected in Run A text`]
                : [],
            rawReportExcerpt: runAReport.slice(0, 6000),
          },
        },
        privacy: {
          ...DEFAULT_AI_PRIVACY,
          shareSynthesisReport: true,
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
        currentPath="/ai/synthesis-assistant"
        onNavigate={onNavigate}
        title="AI Synthesis Report Assistant"
        subtitle="Explain real Stage 6.7 Yosys cell statistics, Liberty area (when mapped), SDC timing (when constrained), warnings, and side-by-side compatible synthesis runs."
        projectTitle={projectContext.projectTitle}
        providerConfigured={providerStatus?.configured ?? null}
        rightSlot={
          <button
            type="button"
            onClick={() => onNavigate('/synthesis/rtl-synthesis')}
            className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Cpu className="h-3.5 w-3.5 text-cyan-400" />
            <span>Open Stage 6.7 Synthesis</span>
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {/* Extracted Genuine Metrics Strip */}
        <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5 text-xs">
            <span className="font-semibold text-slate-100">
              Parsed Metrics from Supplied Report (Run A) — Unreported Fields Remain N/A
            </span>
            <label className="flex cursor-pointer items-center gap-2 text-slate-300">
              <input
                type="checkbox"
                checked={compareEnabled}
                onChange={(e) => setCompareEnabled(e.target.checked)}
                className="rounded border-slate-700 bg-slate-900"
              />
              <GitCompare className="h-3.5 w-3.5 text-cyan-400" />
              <span>Compare with Second Compatible Run (Run B)</span>
            </label>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 text-xs">
            {[
              { label: 'Total Cells', a: parsedA.totalCells, b: parsedB.totalCells, unit: '' },
              { label: 'Combinational', a: parsedA.combinationalCells, b: parsedB.combinationalCells, unit: '' },
              { label: 'Sequential (FF)', a: parsedA.sequentialCells, b: parsedB.sequentialCells, unit: '' },
              { label: 'Liberty Area', a: parsedA.areaUm2, b: parsedB.areaUm2, unit: ' µm²' },
              { label: 'SDC WNS', a: parsedA.wnsNs, b: parsedB.wnsNs, unit: ' ns' },
              { label: 'Warnings', a: runAReport.trim() ? parsedA.warningCount : null, b: runBReport.trim() ? parsedB.warningCount : null, unit: '' },
            ].map((m) => (
              <div
                key={m.label}
                className="rounded-md border border-slate-800 bg-[#0D1119] p-2.5"
              >
                <div className="text-[11px] text-slate-400">{m.label}</div>
                <div className="mt-1 font-mono text-sm font-semibold text-slate-100 tabular-nums">
                  {m.a !== null ? `${m.a}${m.unit}` : 'Not reported'}
                </div>
                {compareEnabled && (
                  <div className="mt-0.5 font-mono text-[11px] text-cyan-300 tabular-nums">
                    B: {m.b !== null ? `${m.b}${m.unit}` : 'Not reported'}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Report Inputs */}
        <form onSubmit={(e) => void handleAnalyze(e)} className="space-y-4">
          <div
            className={`grid grid-cols-1 gap-4 ${
              compareEnabled ? 'lg:grid-cols-2' : ''
            }`}
          >
            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <input
                  type="text"
                  value={runALabel}
                  onChange={(e) => setRunALabel(e.target.value)}
                  className="rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1 font-semibold text-slate-100 focus:border-blue-500 focus:outline-none"
                />
                <span className="font-mono text-[11px] text-slate-500">
                  Paste real Yosys `stat` / synthesis log
                </span>
              </div>
              <textarea
                value={runAReport}
                onChange={(e) => setRunAReport(e.target.value)}
                rows={10}
                placeholder={`Paste genuine Yosys synthesis statistics or report text here, e.g.:\n=== up_counter_4bit ===\n   Number of wires:                 18\n   Number of cells:                 14\n     $_DFF_P_                        4\n     $_XOR_                          4\n     $_AND_                          3`}
                className="w-full rounded-md border border-slate-800 bg-[#0B0E14] p-3 font-mono text-xs text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {compareEnabled && (
              <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <input
                    type="text"
                    value={runBLabel}
                    onChange={(e) => setRunBLabel(e.target.value)}
                    className="rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1 font-semibold text-cyan-200 focus:border-blue-500 focus:outline-none"
                  />
                  <span className="font-mono text-[11px] text-slate-500">
                    Must target same technology &amp; design scope
                  </span>
                </div>
                <textarea
                  value={runBReport}
                  onChange={(e) => setRunBReport(e.target.value)}
                  rows={10}
                  placeholder="Paste second genuine synthesis report (Run B) to compare cell count, combinational/sequential split, Liberty area, or warnings..."
                  className="w-full rounded-md border border-slate-800 bg-[#0B0E14] p-3 font-mono text-xs text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                'Explain the cell breakdown, flip-flop count, and combinational complexity.',
                'Explain every synthesis warning and identify any latch inference or undriven net risks.',
                'What additional inputs (Liberty .lib, SDC constraints) are required to measure silicon area and timing?',
                'Compare Run A and Run B strictly on metrics present in both reports.',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setQuestion(preset)}
                  className="cursor-pointer rounded border border-slate-800 bg-[#0D1119] px-2.5 py-1 text-[11px] text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200"
                >
                  {preset}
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
                disabled={loading || !runAReport.trim()}
                className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{loading ? 'Interpreting...' : 'Analyze Synthesis Report'}</span>
              </button>
            </div>
          </div>
        </form>

        <AiResponsePanel response={response} loading={loading} />
      </div>
    </div>
  );
}
