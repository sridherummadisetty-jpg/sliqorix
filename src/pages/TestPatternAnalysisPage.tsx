import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  ListChecks,
  Play,
  Search,
} from 'lucide-react';
import { FaultAnalysisSubnavHeader } from '../components/faultAnalysis/FaultAnalysisSubnavHeader.tsx';
import { SILICON_DEFECT_DISCLAIMER } from '../data/faultModelsCatalog.ts';
import type { AtpgRunResult } from '../types/dft.ts';
import type { FaultSimulationRunRecord } from '../types/faultAnalysis.ts';

interface TestPatternAnalysisPageProps {
  onNavigate: (path: string) => void;
  activeFaultRun: FaultSimulationRunRecord | null;
  activeAtpgRun: AtpgRunResult | null;
  onQuickCreateSampleRun: () => void;
}

export function TestPatternAnalysisPage({
  onNavigate,
  activeFaultRun,
  activeAtpgRun,
  onQuickCreateSampleRun,
}: TestPatternAnalysisPageProps) {
  const [sourceTab, setSourceTab] = useState<'fault_sim' | 'atpg'>(
    activeAtpgRun && activeAtpgRun.patterns.length > 0 && !activeFaultRun ? 'atpg' : 'fault_sim',
  );
  const [query, setQuery] = useState('');
  const [effectiveOnly, setEffectiveOnly] = useState(false);

  const patterns = activeFaultRun?.patterns ?? [];
  const atpgPatterns = activeAtpgRun?.patterns ?? [];

  const filteredSimPatterns = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patterns.filter((p) => {
      if (effectiveOnly && p.newlyDetectedFaults === 0) return false;
      if (
        q &&
        !p.patternId.toLowerCase().includes(q) &&
        !p.vectorSummary.toLowerCase().includes(q) &&
        !p.detectedFaultIds.some((id) => id.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [patterns, query, effectiveOnly]);

  const stats = useMemo(() => {
    const total = patterns.length;
    const effective = patterns.filter((p) => p.newlyDetectedFaults > 0).length;
    const redundant = total - effective;
    const topPattern =
      patterns.length > 0
        ? patterns.reduce((best, cur) =>
            cur.newlyDetectedFaults > best.newlyDetectedFaults ? cur : best,
          )
        : null;
    const finalCumulative =
      patterns.length > 0 ? patterns[patterns.length - 1].cumulativeCoveragePercent : null;
    return { total, effective, redundant, topPattern, finalCumulative };
  }, [patterns]);

  const svgPoints = useMemo(() => {
    if (patterns.length === 0) return '';
    const w = 640;
    const h = 160;
    const padX = 36;
    const padY = 18;
    const plotW = w - padX * 2;
    const plotH = h - padY * 2;
    return patterns
      .map((p, idx) => {
        const x =
          patterns.length === 1
            ? padX + plotW / 2
            : padX + (idx / (patterns.length - 1)) * plotW;
        const pct = p.cumulativeCoveragePercent ?? 0;
        const y = padY + plotH - (Math.min(100, Math.max(0, pct)) / 100) * plotH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [patterns]);

  const activeMode =
    sourceTab === 'atpg'
      ? 'eda_tool_backed'
      : (activeFaultRun?.executionMode ?? 'educational_simulation');

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <FaultAnalysisSubnavHeader
        currentPath="/dft/test-pattern-analysis"
        onNavigate={onNavigate}
        title="ATPG & Test Pattern Effectiveness Analysis"
        subtitle="Inspect per-pattern new fault detections, cumulative coverage progression, redundant vectors, and genuine ATPG pattern logs without fabricating pattern counts."
        mode={activeMode}
        rightSlot={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onQuickCreateSampleRun}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Run Sample Pattern Sim</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/dft/fault-simulator')}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>Open Fault Simulator</span>
            </button>
          </div>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {/* Source Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#11151E] px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSourceTab('fault_sim')}
              className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                sourceTab === 'fault_sim'
                  ? 'border-blue-500/50 bg-blue-600/15 text-blue-200'
                  : 'border-slate-800 bg-[#0D1119] text-slate-400 hover:text-slate-200'
              }`}
            >
              Fault Simulation Patterns ({patterns.length})
            </button>
            <button
              type="button"
              onClick={() => setSourceTab('atpg')}
              className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                sourceTab === 'atpg'
                  ? 'border-amber-500/50 bg-amber-600/15 text-amber-200'
                  : 'border-slate-800 bg-[#0D1119] text-slate-400 hover:text-slate-200'
              }`}
            >
              Real ATPG Patterns ({atpgPatterns.length})
            </button>
          </div>
          <div className="text-xs text-slate-400 font-mono">
            {sourceTab === 'fault_sim'
              ? activeFaultRun
                ? `Run ${activeFaultRun.runId} · ${activeFaultRun.lineage.designTitle} · ${activeFaultRun.faultCategory.toUpperCase()}`
                : 'No fault simulation run loaded'
              : activeAtpgRun
                ? `ATPG ${activeAtpgRun.jobId} · Tool: ${activeAtpgRun.toolName}`
                : 'No real ATPG run imported or executed'}
          </div>
        </div>

        {sourceTab === 'fault_sim' ? (
          !activeFaultRun ? (
            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-8 text-center">
              <ListChecks className="mx-auto h-7 w-7 text-slate-500" />
              <h2 className="mt-3 text-sm font-semibold text-slate-100">
                No Pattern Effectiveness Data Available Yet
              </h2>
              <p className="mx-auto mt-1.5 max-w-xl text-xs text-slate-400">
                VLSI Studio does not fabricate pattern IDs, vector counts, or cumulative coverage
                curves. Run an educational fault simulation or import a tool-backed report to
                inspect pattern-by-pattern detection.
              </p>
              <div className="mt-4 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={onQuickCreateSampleRun}
                  className="cursor-pointer rounded-md border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25"
                >
                  Run Sample Full-Adder Simulation
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/dft/fault-simulator')}
                  className="cursor-pointer rounded-md border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
                >
                  Configure Custom Vectors
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* KPI Strip */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                <div className="rounded-lg border border-slate-800 bg-[#11151E] p-3.5">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">
                    Applied Patterns
                  </div>
                  <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-100">
                    {stats.total}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    Mode: {activeFaultRun.isEducationalSimulation ? 'Educational' : 'EDA Tool'}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#11151E] p-3.5">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">
                    Effective Patterns
                  </div>
                  <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-emerald-400">
                    {stats.effective}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    Detected ≥1 new fault
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#11151E] p-3.5">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">
                    Redundant Patterns
                  </div>
                  <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-amber-300">
                    {stats.redundant}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    0 new faults added
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#11151E] p-3.5">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">
                    Top Contributor
                  </div>
                  <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-cyan-300">
                    {stats.topPattern ? stats.topPattern.patternId : 'N/A'}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    {stats.topPattern
                      ? `+${stats.topPattern.newlyDetectedFaults} new fault(s)`
                      : 'No detections'}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#11151E] p-3.5">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">
                    Cumulative Fault Cov.
                  </div>
                  <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-blue-300">
                    {stats.finalCumulative !== null ? `${stats.finalCumulative.toFixed(2)}%` : 'N/A'}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                    {activeFaultRun.coverage.detectedFaults}/{activeFaultRun.coverage.totalSimulatedFaults} simulated
                  </div>
                </div>
              </div>

              {/* Cumulative Detection Curve */}
              <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-100">
                      Cumulative Fault Detection Progression
                    </h2>
                    <p className="text-xs text-slate-400">
                      Exact step-by-step cumulative fault coverage (%) across executed patterns.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('/dft/fault-coverage-viewer')}
                    className="flex cursor-pointer items-center gap-1 text-xs text-cyan-300 hover:text-cyan-200 whitespace-nowrap"
                  >
                    <span>Open Full Coverage Charts</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {patterns.length > 0 ? (
                  <div className="mt-3 overflow-x-auto">
                    <svg
                      viewBox="0 0 640 180"
                      className="h-44 w-full min-w-[460px]"
                      role="img"
                      aria-label="Cumulative Fault Coverage by Pattern"
                    >
                      {[0, 25, 50, 75, 100].map((tick) => {
                        const y = 18 + (160 - 36) * (1 - tick / 100);
                        return (
                          <g key={tick}>
                            <line
                              x1={36}
                              y1={y}
                              x2={604}
                              y2={y}
                              stroke="#1E293B"
                              strokeDasharray="3 3"
                            />
                            <text
                              x={30}
                              y={y + 3}
                              textAnchor="end"
                              fill="#64748B"
                              fontSize="9"
                              fontFamily="monospace"
                            >
                              {tick}%
                            </text>
                          </g>
                        );
                      })}
                      <polyline
                        fill="none"
                        stroke="#38BDF8"
                        strokeWidth="2"
                        points={svgPoints}
                      />
                      {patterns.map((p, idx) => {
                        const w = 640;
                        const padX = 36;
                        const plotW = w - padX * 2;
                        const plotH = 160 - 36;
                        const x =
                          patterns.length === 1
                            ? padX + plotW / 2
                            : padX + (idx / (patterns.length - 1)) * plotW;
                        const pct = p.cumulativeCoveragePercent ?? 0;
                        const y = 18 + plotH - (Math.min(100, Math.max(0, pct)) / 100) * plotH;
                        return (
                          <g key={p.patternId}>
                            <circle
                              cx={x}
                              cy={y}
                              r={p.newlyDetectedFaults > 0 ? 4 : 2.5}
                              fill={p.newlyDetectedFaults > 0 ? '#34D399' : '#64748B'}
                            />
                            {(patterns.length <= 14 || idx % 2 === 0 || idx === patterns.length - 1) && (
                              <text
                                x={x}
                                y={172}
                                textAnchor="middle"
                                fill="#94A3B8"
                                fontSize="9"
                                fontFamily="monospace"
                              >
                                {p.patternId}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-500">
                    No executed patterns recorded in this run.
                  </p>
                )}
              </div>

              {/* Filter & Table */}
              <div className="rounded-lg border border-slate-800 bg-[#11151E]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <h2 className="text-sm font-semibold text-slate-100">
                      Pattern-by-Pattern Effectiveness Table
                    </h2>
                    <span className="font-mono text-xs text-slate-400">
                      {filteredSimPatterns.length} / {patterns.length} shown
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={effectiveOnly}
                        onChange={(e) => setEffectiveOnly(e.target.checked)}
                        className="rounded border-slate-700 bg-slate-900"
                      />
                      <span>Effective patterns only</span>
                    </label>
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-500" />
                      <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Filter ID, vector, fault..."
                        className="rounded-md border border-slate-700 bg-[#0D1119] py-1 pr-3 pl-8 text-xs text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 bg-[#0D1119] text-[11px] uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-4 py-2.5">Pattern ID</th>
                        <th className="px-4 py-2.5">Input Vector / Step</th>
                        <th className="px-4 py-2.5">Status</th>
                        <th className="px-4 py-2.5 text-right">Total Hits</th>
                        <th className="px-4 py-2.5 text-right">Newly Detected</th>
                        <th className="px-4 py-2.5 text-right">Cumulative</th>
                        <th className="px-4 py-2.5 text-right">Cum. Cov %</th>
                        <th className="px-4 py-2.5">Newly Caught Fault IDs</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 font-mono">
                      {filteredSimPatterns.map((p) => (
                        <tr key={p.patternId} className="hover:bg-slate-800/30">
                          <td className="px-4 py-2 font-semibold text-slate-100">{p.patternId}</td>
                          <td className="px-4 py-2 text-slate-300">{p.vectorSummary}</td>
                          <td className="px-4 py-2 uppercase text-slate-400">{p.status}</td>
                          <td className="px-4 py-2 text-right tabular-nums text-slate-300">
                            {p.faultsDetectedByPattern}
                          </td>
                          <td
                            className={`px-4 py-2 text-right font-semibold tabular-nums ${
                              p.newlyDetectedFaults > 0 ? 'text-emerald-400' : 'text-slate-500'
                            }`}
                          >
                            +{p.newlyDetectedFaults}
                          </td>
                          <td className="px-4 py-2 text-right tabular-nums text-slate-200">
                            {p.cumulativeDetectedFaults}
                          </td>
                          <td className="px-4 py-2 text-right tabular-nums text-cyan-300">
                            {p.cumulativeCoveragePercent !== null
                              ? `${p.cumulativeCoveragePercent.toFixed(2)}%`
                              : 'N/A'}
                          </td>
                          <td className="max-w-xs truncate px-4 py-2 text-slate-400">
                            {p.detectedFaultIds.length > 0 ? p.detectedFaultIds.join(', ') : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )
        ) : (
          /* Real ATPG Patterns Inspector */
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-5">
            {!activeAtpgRun || atpgPatterns.length === 0 ? (
              <div className="py-6 text-center">
                <AlertTriangle className="mx-auto h-7 w-7 text-amber-400" />
                <h2 className="mt-2.5 text-sm font-semibold text-slate-100">
                  No Real ATPG Patterns Loaded
                </h2>
                <p className="mx-auto mt-1.5 max-w-xl text-xs text-slate-400">
                  No real ATPG pattern set (from Fault, Atalanta, or external STIL/WGL report) is
                  currently attached to this workspace. Pattern IDs and counts are never fabricated
                  when host ATPG tools are unavailable.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('/dft/atpg')}
                  className="mt-4 cursor-pointer rounded-md border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
                >
                  Open Stage 6.14 ATPG &amp; Pattern Import
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      Real ATPG Pattern Set: {activeAtpgRun.patternCount} pattern(s) · Tool:{' '}
                      {activeAtpgRun.toolName} · Fault Model: {activeAtpgRun.config.faultModel}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-slate-400">
                    Coverage:{' '}
                    {activeAtpgRun.coverage.faultCoveragePercent !== null
                      ? `${activeAtpgRun.coverage.faultCoveragePercent.toFixed(2)}%`
                      : 'Unavailable'}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="border-b border-slate-800 bg-[#0D1119] text-[11px] uppercase text-slate-400">
                      <tr>
                        <th className="px-3 py-2">#</th>
                        <th className="px-3 py-2">Primary Inputs</th>
                        <th className="px-3 py-2">Scan Load Bits</th>
                        <th className="px-3 py-2">Expected Outputs</th>
                        <th className="px-3 py-2 text-right">Faults Detected</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {atpgPatterns.map((pat) => (
                        <tr key={pat.patternIndex} className="hover:bg-slate-800/30">
                          <td className="px-3 py-2 text-slate-300">#{pat.patternIndex}</td>
                          <td className="px-3 py-2 text-cyan-300">{pat.primaryInputs}</td>
                          <td className="px-3 py-2 text-slate-300">{pat.scanLoadBits || '—'}</td>
                          <td className="px-3 py-2 text-emerald-300">
                            {pat.expectedOutputs || 'Not reported'}
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums text-slate-300">
                            {pat.faultsDetectedByPattern !== null
                              ? pat.faultsDetectedByPattern
                              : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="rounded-lg border border-slate-800 bg-[#11151E] px-4 py-3 text-xs text-slate-400">
          <strong className="text-slate-200">Engineering Scope Note:</strong>{' '}
          {SILICON_DEFECT_DISCLAIMER}
        </div>
      </div>
    </div>
  );
}
