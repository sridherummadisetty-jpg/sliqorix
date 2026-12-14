import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, GitCompare } from 'lucide-react';
import type { PpaDesignRunRecord } from '../types/ppa.ts';
import { comparePpaRuns } from '../utils/ppaAnalytics.ts';
import { PpaSubnavHeader } from '../components/ppa/PpaSubnavHeader.tsx';
import { PpaAiExplainPanel } from '../components/ppa/PpaAiExplainPanel.tsx';

interface PpaDesignComparisonPageProps {
  onNavigate: (path: string) => void;
  runs: PpaDesignRunRecord[];
  activeRun: PpaDesignRunRecord | null;
  onSelectRun: (runId: string) => void;
}

export const PpaDesignComparisonPage: React.FC<PpaDesignComparisonPageProps> = ({
  onNavigate,
  runs,
  activeRun,
  onSelectRun,
}) => {
  const [baselineId, setBaselineId] = useState<string>(runs[0]?.runId ?? '');
  const [candidateId, setCandidateId] = useState<string>(
    runs[3]?.runId ?? runs[1]?.runId ?? runs[0]?.runId ?? '',
  );

  const baseline = useMemo(
    () => runs.find((r) => r.runId === baselineId) ?? runs[0] ?? null,
    [runs, baselineId],
  );
  const candidate = useMemo(
    () => runs.find((r) => r.runId === candidateId) ?? runs[1] ?? runs[0] ?? null,
    [runs, candidateId],
  );

  const comparison = useMemo(
    () => (baseline && candidate ? comparePpaRuns(baseline, candidate) : null),
    [baseline, candidate],
  );

  // Compatible RTL-to-Physical stage progression for baseline's design version
  const progressionRuns = useMemo(() => {
    if (!baseline) return [];
    const order = ['rtl_estimate', 'synthesis', 'placement', 'post_cts', 'post_route'];
    return runs
      .filter(
        (r) =>
          r.lineage.designId === baseline.lineage.designId &&
          r.lineage.designVersion === baseline.lineage.designVersion &&
          r.dataSource === baseline.dataSource &&
          r.lineage.pdkId === baseline.lineage.pdkId,
      )
      .sort((a, b) => order.indexOf(a.stage) - order.indexOf(b.stage));
  }, [runs, baseline]);

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100">
      <PpaSubnavHeader
        currentPath="/analysis/design-comparison"
        onNavigate={onNavigate}
        title="RTL-to-Physical PPA Comparison"
        subtitle="Compare compatible synthesis, placement, CTS, and post-route runs with automatic PDK/library/constraint validation."
        runs={runs}
        activeRun={activeRun}
        onSelectRun={onSelectRun}
      />

      <div className="max-w-7xl mx-auto p-5 space-y-5">
        {/* Run Pair Selector */}
        <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <label className="space-y-1">
            <span className="text-slate-400">Baseline Run (Reference)</span>
            <select
              value={baseline?.runId ?? ''}
              onChange={(e) => setBaselineId(e.target.value)}
              className="w-full bg-[#0B0E14] border border-[#263042] rounded px-3 py-2 font-mono text-slate-100"
            >
              {runs.map((r) => (
                <option key={r.runId} value={r.runId}>
                  [{r.dataSource === 'eda_tool_report' ? 'EDA' : 'REF'}] {r.label} ({r.runId})
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">Candidate Run (Compare Against Baseline)</span>
            <select
              value={candidate?.runId ?? ''}
              onChange={(e) => setCandidateId(e.target.value)}
              className="w-full bg-[#0B0E14] border border-[#263042] rounded px-3 py-2 font-mono text-slate-100"
            >
              {runs.map((r) => (
                <option key={r.runId} value={r.runId}>
                  [{r.dataSource === 'eda_tool_report' ? 'EDA' : 'REF'}] {r.label} ({r.runId})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Compatibility Validation Banner */}
        {comparison && (
          <>
            {comparison.compatibility.compatible ? (
              <div className="border border-emerald-500/30 bg-emerald-950/15 rounded-lg p-3 text-xs text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Compatible comparison verified: matching Design, PDK ({baseline?.lineage.pdkId}),
                  Library ({baseline?.lineage.libraryId}), Constraints, Corner, and Data Source.
                </span>
              </div>
            ) : (
              <div className="border border-amber-500/40 bg-amber-950/20 rounded-lg p-3.5 text-xs text-amber-200 space-y-1.5">
                <div className="flex items-center gap-2 font-semibold text-amber-300">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    Compatibility Warnings ({comparison.compatibility.mismatchedFields.join(', ')})
                  </span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-amber-100/90">
                  {comparison.compatibility.warnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Delta Comparison Table */}
            <div className="border border-[#1E2430] bg-[#11151E] rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-[#1E2430] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                  <GitCompare className="w-4 h-4 text-cyan-400" />
                  <span>Metric Delta Table (With Exact Run Provenance)</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  {comparison.baselineRunId} → {comparison.candidateRunId}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#0D1119] text-slate-400 font-mono text-[11px] border-b border-[#1E2430]">
                    <tr>
                      <th className="text-left px-4 py-2">Metric</th>
                      <th className="text-right px-4 py-2">Baseline</th>
                      <th className="text-right px-4 py-2">Candidate</th>
                      <th className="text-right px-4 py-2">Delta</th>
                      <th className="text-right px-4 py-2">% Change</th>
                      <th className="text-left px-4 py-2">Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1A202C] font-mono tabular-nums">
                    {comparison.deltas.map((row) => (
                      <tr key={row.metricKey} className="hover:bg-[#151B27]">
                        <td className="px-4 py-2 text-slate-200 font-sans">
                          {row.label} <span className="text-slate-500">({row.unit})</span>
                        </td>
                        <td className="px-4 py-2 text-right text-slate-300">
                          {row.baselineValue !== null ? row.baselineValue : 'Unavailable'}
                        </td>
                        <td className="px-4 py-2 text-right text-slate-100">
                          {row.candidateValue !== null ? row.candidateValue : 'Unavailable'}
                        </td>
                        <td className="px-4 py-2 text-right">
                          {row.delta !== null
                            ? `${row.delta >= 0 ? '+' : ''}${row.delta}`
                            : '—'}
                        </td>
                        <td className="px-4 py-2 text-right text-slate-300">
                          {row.deltaPercent !== null
                            ? `${row.deltaPercent >= 0 ? '+' : ''}${row.deltaPercent}%`
                            : '—'}
                        </td>
                        <td className="px-4 py-2">
                          <span
                            className={
                              row.direction === 'improved'
                                ? 'text-emerald-400'
                                : row.direction === 'regressed'
                                  ? 'text-rose-400'
                                  : 'text-slate-500'
                            }
                          >
                            {row.direction}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Config Differences & Missing Data Notes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4">
                <h3 className="text-sm font-semibold text-slate-100 mb-2">
                  Configuration &amp; Stage Differences
                </h3>
                {comparison.configDifferences.length === 0 ? (
                  <div className="text-slate-400">Identical stage, tool, PDK, and constraint metadata.</div>
                ) : (
                  <div className="space-y-1.5 font-mono">
                    {comparison.configDifferences.map((diff) => (
                      <div key={diff.field} className="flex justify-between gap-2 border-b border-[#1A202C] pb-1">
                        <span className="text-slate-400">{diff.field}</span>
                        <span className="text-slate-200">
                          {diff.baseline} → {diff.candidate}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4">
                <h3 className="text-sm font-semibold text-slate-100 mb-2">
                  Missing Data &amp; Measurement Caveats
                </h3>
                {comparison.missingDataNotes.length === 0 ? (
                  <div className="text-emerald-400">
                    Both runs provide area, timing, power, and routing measurements.
                  </div>
                ) : (
                  <ul className="list-disc pl-4 space-y-1 text-slate-300">
                    {comparison.missingDataNotes.map((n, i) => (
                      <li key={i}>{n}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </>
        )}

        {/* Multi-Stage Progression Matrix */}
        {progressionRuns.length > 1 && (
          <div className="border border-[#1E2430] bg-[#11151E] rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-[#1E2430] flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-100">
                RTL-to-Physical Stage Evolution ({baseline?.lineage.designName} ·{' '}
                {baseline?.lineage.designVersion})
              </h2>
              <span className="text-[11px] font-mono text-slate-400">
                Synthesis → Placement → Post-CTS → Post-Route
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono tabular-nums">
                <thead className="bg-[#0D1119] text-slate-400 text-[11px] border-b border-[#1E2430]">
                  <tr>
                    <th className="text-left px-4 py-2">Stage</th>
                    <th className="text-left px-4 py-2">Run ID</th>
                    <th className="text-right px-4 py-2">Area (µm²)</th>
                    <th className="text-right px-4 py-2">Cells (Bufs)</th>
                    <th className="text-right px-4 py-2">Crit Delay (ns)</th>
                    <th className="text-right px-4 py-2">Setup Slack</th>
                    <th className="text-right px-4 py-2">Total Power (µW)</th>
                    <th className="text-right px-4 py-2">Wirelength (µm)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1A202C]">
                  {progressionRuns.map((r) => (
                    <tr key={r.runId} className="hover:bg-[#151B27]">
                      <td className="px-4 py-2 text-cyan-300">{r.stage}</td>
                      <td className="px-4 py-2 text-slate-400">{r.runId}</td>
                      <td className="px-4 py-2 text-right">{r.area.totalCellAreaUm2 ?? '—'}</td>
                      <td className="px-4 py-2 text-right">
                        {r.area.standardCellCount ?? '—'} ({r.area.bufferInverterCount ?? '—'})
                      </td>
                      <td className="px-4 py-2 text-right">{r.timing.criticalPathDelayNs ?? '—'}</td>
                      <td className="px-4 py-2 text-right text-emerald-400">
                        {r.timing.setupSlackNs !== null ? `+${r.timing.setupSlackNs}` : '—'}
                      </td>
                      <td className="px-4 py-2 text-right">{r.power.totalPowerUw ?? '—'}</td>
                      <td className="px-4 py-2 text-right">{r.routing.totalWirelengthUm ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <PpaAiExplainPanel run={candidate} comparison={comparison} />
      </div>
    </div>
  );
};
