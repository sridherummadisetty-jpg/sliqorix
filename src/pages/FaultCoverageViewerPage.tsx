import { useMemo, useState } from 'react';
import { BarChart3, FilterX, Play } from 'lucide-react';
import { FaultAnalysisSubnavHeader } from '../components/faultAnalysis/FaultAnalysisSubnavHeader.tsx';
import { SILICON_DEFECT_DISCLAIMER } from '../data/faultModelsCatalog.ts';
import type {
  FaultClassificationStatus,
  FaultSimulationRunRecord,
  SimulatedFaultEntry,
} from '../types/faultAnalysis.ts';

interface FaultCoverageViewerPageProps {
  onNavigate: (path: string) => void;
  faultRuns: FaultSimulationRunRecord[];
  activeFaultRun: FaultSimulationRunRecord | null;
  onQuickCreateSampleRun: () => void;
}

const STATUS_META: {
  key: FaultClassificationStatus;
  label: string;
  barColor: string;
  textColor: string;
}[] = [
  { key: 'detected', label: 'Detected', barColor: '#10B981', textColor: 'text-emerald-400' },
  { key: 'undetected', label: 'Undetected', barColor: '#F43F5E', textColor: 'text-rose-400' },
  { key: 'untestable', label: 'Untestable', barColor: '#94A3B8', textColor: 'text-slate-300' },
  { key: 'aborted', label: 'Aborted', barColor: '#F59E0B', textColor: 'text-amber-300' },
  { key: 'not_simulated', label: 'Not Simulated', barColor: '#64748B', textColor: 'text-slate-400' },
  { key: 'unsupported', label: 'Unsupported', barColor: '#FB923C', textColor: 'text-orange-300' },
];

export function FaultCoverageViewerPage({
  onNavigate,
  faultRuns,
  activeFaultRun,
  onQuickCreateSampleRun,
}: FaultCoverageViewerPageProps) {
  const run = activeFaultRun ?? faultRuns[0] ?? null;

  const [selectedStatus, setSelectedStatus] = useState<FaultClassificationStatus | 'all'>('all');
  const [selectedBlock, setSelectedBlock] = useState<string>('all');
  const [selectedPattern, setSelectedPattern] = useState<string>('all');

  const statusCounts = useMemo(() => {
    const map: Record<FaultClassificationStatus, number> = {
      detected: 0,
      undetected: 0,
      untestable: 0,
      aborted: 0,
      not_simulated: 0,
      unsupported: 0,
    };
    if (!run) return map;
    for (const f of run.faults) {
      map[f.status] = (map[f.status] ?? 0) + 1;
    }
    // Include summary-only runs (e.g., imported external EDA tool report without per-fault lines)
    if (run.faults.length === 0) {
      map.detected = run.coverage.detectedFaults;
      map.undetected = run.coverage.undetectedFaults;
      map.untestable = run.coverage.untestableFaults ?? 0;
      map.aborted = run.coverage.abortedFaults;
      map.not_simulated = run.coverage.notSimulatedFaults;
      map.unsupported = run.coverage.unsupportedFaults;
    }
    return map;
  }, [run]);

  const blockBreakdown = useMemo(() => {
    if (!run) return [];
    const grouped = new Map<string, { block: string; detected: number; simulated: number; total: number }>();
    for (const f of run.faults) {
      const cur = grouped.get(f.logicBlock) ?? {
        block: f.logicBlock,
        detected: 0,
        simulated: 0,
        total: 0,
      };
      cur.total += 1;
      if (f.status !== 'not_simulated' && f.status !== 'unsupported') {
        cur.simulated += 1;
      }
      if (f.status === 'detected') {
        cur.detected += 1;
      }
      grouped.set(f.logicBlock, cur);
    }
    return Array.from(grouped.values()).map((item) => ({
      ...item,
      pct: item.simulated === 0 ? null : Number(((item.detected / item.simulated) * 100).toFixed(1)),
    }));
  }, [run]);

  const modelComparison = useMemo(() => {
    const byModel = new Map<string, { model: string; runs: number; latestPct: number | null; detected: number; simulated: number }>();
    for (const r of faultRuns) {
      if (!byModel.has(r.faultCategory)) {
        byModel.set(r.faultCategory, {
          model: r.faultCategory,
          runs: 1,
          latestPct: r.coverage.faultCoveragePercent,
          detected: r.coverage.detectedFaults,
          simulated: r.coverage.totalSimulatedFaults,
        });
      } else {
        byModel.get(r.faultCategory)!.runs += 1;
      }
    }
    return Array.from(byModel.values());
  }, [faultRuns]);

  const drilledFaults: SimulatedFaultEntry[] = useMemo(() => {
    if (!run) return [];
    return run.faults.filter((f) => {
      if (selectedStatus !== 'all' && f.status !== selectedStatus) return false;
      if (selectedBlock !== 'all' && f.logicBlock !== selectedBlock) return false;
      if (selectedPattern !== 'all' && f.detectingPatternId !== selectedPattern) return false;
      return true;
    });
  }, [run, selectedStatus, selectedBlock, selectedPattern]);

  const maxStatusCount = Math.max(1, ...Object.values(statusCounts));
  const hasDrillFilter =
    selectedStatus !== 'all' || selectedBlock !== 'all' || selectedPattern !== 'all';

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <FaultAnalysisSubnavHeader
        currentPath="/dft/fault-coverage-viewer"
        onNavigate={onNavigate}
        title="Interactive Fault Coverage Visualization"
        subtitle="Inspect coverage distribution, block-level coverage, pattern contribution, and multi-run history. Click any chart bar to filter underlying fault records."
        mode={run?.executionMode ?? 'educational_simulation'}
        rightSlot={
          <button
            type="button"
            onClick={onQuickCreateSampleRun}
            className="flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Run Sample Coverage Sim</span>
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {!run ? (
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-8 text-center">
            <BarChart3 className="mx-auto h-7 w-7 text-slate-500" />
            <h2 className="mt-3 text-sm font-semibold text-slate-100">
              No Fault Coverage Data to Visualize
            </h2>
            <p className="mx-auto mt-1.5 max-w-xl text-xs text-slate-400">
              Charts are generated strictly from verified educational or EDA fault simulation runs.
              Launch a simulation to view interactive coverage charts and drill down into fault
              records.
            </p>
            <button
              type="button"
              onClick={onQuickCreateSampleRun}
              className="mt-4 cursor-pointer rounded-md border border-cyan-500/40 bg-cyan-500/15 px-4 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25"
            >
              Run Educational Full-Adder Fault Simulation
            </button>
          </div>
        ) : (
          <>
            {/* Top Summary Banner */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {/* 1. Coverage Summary Gauge / Breakdown */}
              <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
                <div className="text-xs font-semibold text-slate-100">
                  Coverage Summary ({run.lineage.designTitle})
                </div>
                <div className="mt-1 font-mono text-[11px] text-slate-400">
                  Run {run.runId} · Model: {run.faultCategory.toUpperCase()}
                </div>
                <div className="mt-4 flex items-center gap-5">
                  <svg viewBox="0 0 110 110" className="h-28 w-28 shrink-0" role="img" aria-label="Fault Coverage Donut">
                    <circle
                      cx="55"
                      cy="55"
                      r="42"
                      fill="none"
                      stroke="#1E293B"
                      strokeWidth="12"
                    />
                    <circle
                      cx="55"
                      cy="55"
                      r="42"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="12"
                      strokeDasharray={`${((run.coverage.faultCoveragePercent ?? 0) / 100) * 263.89} 263.89`}
                      transform="rotate(-90 55 55)"
                    />
                    <text
                      x="55"
                      y="53"
                      textAnchor="middle"
                      fill="#F1F5F9"
                      fontSize="15"
                      fontWeight="600"
                      fontFamily="monospace"
                    >
                      {run.coverage.faultCoveragePercent !== null
                        ? `${run.coverage.faultCoveragePercent.toFixed(1)}%`
                        : 'N/A'}
                    </text>
                    <text
                      x="55"
                      y="67"
                      textAnchor="middle"
                      fill="#94A3B8"
                      fontSize="8.5"
                      fontFamily="monospace"
                    >
                      FAULT COV
                    </text>
                  </svg>
                  <div className="space-y-1.5 text-xs font-mono">
                    <div>
                      <span className="text-slate-400">Fault Cov: </span>
                      <span className="text-emerald-400 font-semibold">
                        {run.coverage.faultCoveragePercent !== null
                          ? `${run.coverage.faultCoveragePercent.toFixed(2)}%`
                          : 'N/A'}
                      </span>{' '}
                      <span className="text-slate-500">
                        ({run.coverage.detectedFaults}/{run.coverage.totalSimulatedFaults})
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Test Cov: </span>
                      <span className="text-cyan-300 font-semibold">
                        {run.coverage.testCoveragePercent !== null
                          ? `${run.coverage.testCoveragePercent.toFixed(2)}%`
                          : 'N/A'}
                      </span>{' '}
                      <span className="text-slate-500">
                        ({run.coverage.detectedFaults}/{run.coverage.testCoverageDenominator ?? 'N/A'})
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Pattern Cov: </span>
                      <span className="text-blue-300 font-semibold">
                        {run.coverage.patternCoveragePercent !== null
                          ? `${run.coverage.patternCoveragePercent.toFixed(2)}%`
                          : 'N/A'}
                      </span>
                    </div>
                    <div className="pt-1 text-[11px] font-sans text-slate-400">
                      Defect coverage is NOT computed from logical fault models.
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. 6-Way Fault Status Distribution (Interactive Click) */}
              <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 lg:col-span-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xs font-semibold text-slate-100">
                      6-Way Fault Classification Distribution (Click Bar to Filter)
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      Aborted, not-simulated, and unsupported faults are strictly separated from
                      undetected faults.
                    </p>
                  </div>
                  {selectedStatus !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setSelectedStatus('all')}
                      className="cursor-pointer text-xs text-cyan-300 hover:underline"
                    >
                      Clear status filter
                    </button>
                  )}
                </div>

                <div className="mt-3 space-y-2">
                  {STATUS_META.map((item) => {
                    const count = statusCounts[item.key];
                    const widthPct = (count / maxStatusCount) * 100;
                    const active = selectedStatus === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() =>
                          setSelectedStatus(active ? 'all' : item.key)
                        }
                        className={`flex w-full cursor-pointer items-center gap-3 rounded-md border px-2.5 py-1.5 text-left transition-colors ${
                          active
                            ? 'border-blue-500/60 bg-blue-950/30'
                            : 'border-transparent hover:border-slate-800 hover:bg-slate-800/40'
                        }`}
                      >
                        <span className={`w-28 text-xs font-medium ${item.textColor}`}>
                          {item.label}
                        </span>
                        <div className="h-3 flex-1 overflow-hidden rounded bg-slate-900">
                          <div
                            className="h-full transition-all"
                            style={{
                              width: `${widthPct}%`,
                              backgroundColor: item.barColor,
                            }}
                          />
                        </div>
                        <span className="w-12 text-right font-mono text-xs tabular-nums text-slate-200">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Middle Row: Block-Level Coverage & Pattern-Level Contribution */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* Block-Level Coverage */}
              <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xs font-semibold text-slate-100">
                      Logic-Block Fault Coverage (Click Block to Inspect)
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      Detected vs total simulated faults per structural logic block.
                    </p>
                  </div>
                  {selectedBlock !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setSelectedBlock('all')}
                      className="cursor-pointer text-xs text-cyan-300 hover:underline"
                    >
                      Clear block
                    </button>
                  )}
                </div>

                {blockBreakdown.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">
                    Per-block fault records are not available in this run.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {blockBreakdown.map((blk) => {
                      const active = selectedBlock === blk.block;
                      return (
                        <button
                          key={blk.block}
                          type="button"
                          onClick={() => setSelectedBlock(active ? 'all' : blk.block)}
                          className={`flex w-full cursor-pointer items-center gap-3 rounded-md border px-2.5 py-1.5 text-left transition-colors ${
                            active
                              ? 'border-cyan-500/60 bg-cyan-950/30'
                              : 'border-transparent hover:border-slate-800 hover:bg-slate-800/40'
                          }`}
                        >
                          <span className="w-36 truncate text-xs text-slate-200">{blk.block}</span>
                          <div className="h-3 flex-1 overflow-hidden rounded bg-slate-900">
                            <div
                              className="h-full bg-cyan-500"
                              style={{ width: `${blk.pct ?? 0}%` }}
                            />
                          </div>
                          <span className="w-28 text-right font-mono text-xs tabular-nums text-slate-300">
                            {blk.pct !== null ? `${blk.pct.toFixed(1)}%` : 'N/A'} ({blk.detected}/
                            {blk.simulated})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Pattern-Level Contribution */}
              <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xs font-semibold text-slate-100">
                      Pattern Contribution (Click Pattern Bar to Filter)
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      Newly detected faults added by each vector in sequence.
                    </p>
                  </div>
                  {selectedPattern !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setSelectedPattern('all')}
                      className="cursor-pointer text-xs text-cyan-300 hover:underline"
                    >
                      Clear pattern
                    </button>
                  )}
                </div>

                {run.patterns.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">
                    No per-pattern contribution data in this run.
                  </p>
                ) : (
                  <div className="mt-3 overflow-x-auto">
                    {(() => {
                      const maxNew = Math.max(
                        1,
                        ...run.patterns.map((p) => p.newlyDetectedFaults),
                      );
                      return (
                        <div className="flex items-end gap-2 pt-3 pb-1" style={{ minHeight: 132 }}>
                          {run.patterns.map((p) => {
                            const hPx = Math.max(
                              6,
                              Math.round((p.newlyDetectedFaults / maxNew) * 86),
                            );
                            const active = selectedPattern === p.patternId;
                            return (
                              <button
                                key={p.patternId}
                                type="button"
                                onClick={() =>
                                  setSelectedPattern(active ? 'all' : p.patternId)
                                }
                                title={`${p.patternId}: +${p.newlyDetectedFaults} new faults (Cum: ${p.cumulativeCoveragePercent ?? 'N/A'}%)`}
                                className="flex min-w-[34px] flex-1 cursor-pointer flex-col items-center gap-1"
                              >
                                <span className="font-mono text-[10px] text-slate-400">
                                  +{p.newlyDetectedFaults}
                                </span>
                                <div
                                  className={`w-full max-w-[26px] rounded-t transition-colors ${
                                    active
                                      ? 'bg-cyan-400'
                                      : p.newlyDetectedFaults > 0
                                        ? 'bg-blue-500/80 hover:bg-blue-400'
                                        : 'bg-slate-800'
                                  }`}
                                  style={{ height: `${hPx}px` }}
                                />
                                <span className="font-mono text-[10px] text-slate-400">
                                  {p.patternId}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            </div>

            {/* Model Comparison & Run History Strip */}
            {faultRuns.length > 0 && (
              <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
                <h2 className="text-xs font-semibold text-slate-100">
                  Fault-Model Coverage Comparison Across Recorded Session Runs
                </h2>
                <p className="text-[11px] text-slate-400">
                  Displayed side-by-side per fault model without merging incompatible universes.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                  {modelComparison.map((m) => (
                    <div
                      key={m.model}
                      className="rounded-md border border-slate-800 bg-[#0D1119] p-3"
                    >
                      <div className="text-[11px] uppercase tracking-wider text-slate-400">
                        {m.model}
                      </div>
                      <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-100">
                        {m.latestPct !== null ? `${m.latestPct.toFixed(1)}%` : 'N/A'}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                        {m.detected}/{m.simulated} sim · {m.runs} run(s)
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Underlying Fault Records Table */}
            <div className="rounded-lg border border-slate-800 bg-[#11151E]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">
                    Underlying Fault Records
                  </h2>
                  <p className="font-mono text-xs text-slate-400">
                    Showing {drilledFaults.length} of {run.faults.length} fault(s)
                    {selectedStatus !== 'all' ? ` · Status=${selectedStatus}` : ''}
                    {selectedBlock !== 'all' ? ` · Block=${selectedBlock}` : ''}
                    {selectedPattern !== 'all' ? ` · Pattern=${selectedPattern}` : ''}
                  </p>
                </div>
                {hasDrillFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedStatus('all');
                      setSelectedBlock('all');
                      setSelectedPattern('all');
                    }}
                    className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-700"
                  >
                    <FilterX className="h-3.5 w-3.5" />
                    <span>Reset Chart Filters</span>
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="sticky top-0 border-b border-slate-800 bg-[#0D1119] text-[11px] uppercase text-slate-400">
                    <tr>
                      <th className="px-4 py-2">Fault ID</th>
                      <th className="px-4 py-2">Signal</th>
                      <th className="px-4 py-2">Logic Block</th>
                      <th className="px-4 py-2">Fault Type</th>
                      <th className="px-4 py-2">Status</th>
                      <th className="px-4 py-2">Detecting Pattern</th>
                      <th className="px-4 py-2">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {drilledFaults.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-6 text-center font-sans text-slate-500">
                          No fault records match the active chart filter.
                        </td>
                      </tr>
                    ) : (
                      drilledFaults.map((f) => {
                        const meta = STATUS_META.find((m) => m.key === f.status);
                        return (
                          <tr key={f.faultId} className="hover:bg-slate-800/30">
                            <td className="px-4 py-2 font-semibold text-slate-100">{f.faultId}</td>
                            <td className="px-4 py-2 text-cyan-300">{f.signal}</td>
                            <td className="px-4 py-2 text-slate-300">{f.logicBlock}</td>
                            <td className="px-4 py-2 uppercase text-slate-300">{f.faultType}</td>
                            <td className={`px-4 py-2 font-semibold uppercase ${meta?.textColor ?? 'text-slate-300'}`}>
                              {f.status.replace('_', ' ')}
                            </td>
                            <td className="px-4 py-2 text-slate-300">
                              {f.detectingPatternId ?? '—'}
                            </td>
                            <td className="px-4 py-2 font-sans text-slate-400">
                              {f.reason ?? 'Evaluated against fault-free reference'}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        <div className="rounded-lg border border-slate-800 bg-[#11151E] px-4 py-3 text-xs text-slate-400">
          <strong className="text-slate-200">Coverage Interpretation Disclaimer:</strong>{' '}
          {SILICON_DEFECT_DISCLAIMER}
        </div>
      </div>
    </div>
  );
}
