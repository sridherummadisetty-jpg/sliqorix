import React, { useMemo, useState } from 'react';
import { Scale } from 'lucide-react';
import type { PpaDataSource, PpaDesignRunRecord } from '../types/ppa.ts';
import { comparePpaRuns } from '../utils/ppaAnalytics.ts';
import { PpaSubnavHeader } from '../components/ppa/PpaSubnavHeader.tsx';

interface PpaTradeoffExplorerPageProps {
  onNavigate: (path: string) => void;
  runs: PpaDesignRunRecord[];
  activeRun: PpaDesignRunRecord | null;
  onSelectRun: (runId: string) => void;
}

const EXPLORER_METRICS = [
  { key: 'area_um2', label: 'Cell Area (µm²)', get: (r: PpaDesignRunRecord) => r.area.totalCellAreaUm2 },
  { key: 'cell_count', label: 'Cells', get: (r: PpaDesignRunRecord) => r.area.standardCellCount },
  { key: 'buf_count', label: 'Buffers/Inv', get: (r: PpaDesignRunRecord) => r.area.bufferInverterCount },
  { key: 'crit_ns', label: 'Critical Delay (ns)', get: (r: PpaDesignRunRecord) => r.timing.criticalPathDelayNs },
  { key: 'slack_ns', label: 'Setup Slack (ns)', get: (r: PpaDesignRunRecord) => r.timing.setupSlackNs },
  { key: 'power_uw', label: 'Total Power (µW)', get: (r: PpaDesignRunRecord) => r.power.totalPowerUw },
  { key: 'clk_uw', label: 'Clock Power (µW)', get: (r: PpaDesignRunRecord) => r.power.clockNetworkPowerUw },
  { key: 'wl_um', label: 'Wirelength (µm)', get: (r: PpaDesignRunRecord) => r.routing.totalWirelengthUm },
];

export const PpaTradeoffExplorerPage: React.FC<PpaTradeoffExplorerPageProps> = ({
  onNavigate,
  runs,
  activeRun,
  onSelectRun,
}) => {
  const [sourceTab, setSourceTab] = useState<PpaDataSource>('educational_reference');
  const [selectedMetricKeys, setSelectedMetricKeys] = useState<string[]>([
    'area_um2',
    'crit_ns',
    'power_uw',
    'buf_count',
    'wl_um',
  ]);
  const [selectedRunIds, setSelectedRunIds] = useState<string[]>([
    'edu-cnt4-route-v1',
    'edu-cnt4-route-area',
    'edu-cnt4-route-speed',
    'edu-cnt4-route-dominated',
  ]);

  const scopedRuns = useMemo(
    () => runs.filter((r) => r.dataSource === sourceTab),
    [runs, sourceTab],
  );

  const activeSelection = useMemo(() => {
    const matched = scopedRuns.filter((r) => selectedRunIds.includes(r.runId));
    return matched.length > 0 ? matched : scopedRuns.slice(0, 4);
  }, [scopedRuns, selectedRunIds]);

  const anchorRun = activeSelection[0] ?? null;

  const toggleRun = (id: string) => {
    setSelectedRunIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleMetric = (key: string) => {
    setSelectedMetricKeys((prev) =>
      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key],
    );
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100">
      <PpaSubnavHeader
        currentPath="/analysis/tradeoff-explorer"
        onNavigate={onNavigate}
        title="PPA Trade-Off Explorer"
        subtitle="Inspect exact trade-offs across runs with strict separation between Genuine EDA reports and Educational Reference datasets."
        runs={runs}
        activeRun={activeRun}
        onSelectRun={onSelectRun}
      />

      <div className="max-w-7xl mx-auto p-5 space-y-5">
        {/* Strict Data Source Separation Switch */}
        <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-semibold text-slate-200">Data Source Scope:</span>
            <button
              type="button"
              onClick={() => setSourceTab('eda_tool_report')}
              className={`px-3 py-1 text-xs rounded border ${
                sourceTab === 'eda_tool_report'
                  ? 'bg-[#172133] text-emerald-300 border-emerald-500/40'
                  : 'bg-[#0D1119] text-slate-400 border-[#242C3D]'
              }`}
            >
              Genuine EDA Tool Reports ({runs.filter((r) => r.dataSource === 'eda_tool_report').length})
            </button>
            <button
              type="button"
              onClick={() => setSourceTab('educational_reference')}
              className={`px-3 py-1 text-xs rounded border ${
                sourceTab === 'educational_reference'
                  ? 'bg-[#172133] text-amber-300 border-amber-500/40'
                  : 'bg-[#0D1119] text-slate-400 border-[#242C3D]'
              }`}
            >
              Educational Reference Runs ({runs.filter((r) => r.dataSource === 'educational_reference').length})
            </button>
          </div>
          <span className="text-[11px] font-mono text-slate-500">
            Educational and genuine runs are isolated to prevent misleading comparisons
          </span>
        </div>

        {/* Run Selector + Metric Toggles */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 space-y-2">
            <h2 className="text-sm font-semibold text-slate-100">Select Runs to Compare</h2>
            {scopedRuns.length === 0 ? (
              <div className="text-slate-400 py-2">
                No {sourceTab === 'eda_tool_report' ? 'genuine EDA' : 'educational reference'} runs
                in this workspace yet. Import Yosys/OpenROAD/OpenSTA reports on the PPA Dashboard.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {scopedRuns.map((r) => (
                  <label
                    key={r.runId}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-[#0D1119] border border-[#1E2430] cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <input
                        type="checkbox"
                        checked={activeSelection.some((x) => x.runId === r.runId)}
                        onChange={() => toggleRun(r.runId)}
                      />
                      <span className="truncate text-slate-200">{r.label}</span>
                    </span>
                    <span className="font-mono text-[10px] text-slate-500 shrink-0">{r.runId}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 space-y-2">
            <h2 className="text-sm font-semibold text-slate-100">Select Metrics to Inspect</h2>
            <div className="flex flex-wrap gap-2">
              {EXPLORER_METRICS.map((m) => {
                const on = selectedMetricKeys.includes(m.key);
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => toggleMetric(m.key)}
                    className={`px-2.5 py-1 rounded border text-xs ${
                      on
                        ? 'bg-[#172133] text-cyan-300 border-cyan-500/40'
                        : 'bg-[#0D1119] text-slate-400 border-[#242C3D]'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Side-by-Side Trade-Off Matrix */}
        {activeSelection.length > 0 && (
          <div className="border border-[#1E2430] bg-[#11151E] rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-[#1E2430] flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-100">
                Multi-Run Trade-Off Matrix (Anchor: {anchorRun?.runId})
              </h2>
              <span className="text-[11px] font-mono text-slate-400">
                Showing exact values &amp; engineering trade-off notes
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#0D1119] text-slate-400 font-mono text-[11px] border-b border-[#1E2430]">
                  <tr>
                    <th className="text-left px-4 py-2">Run / Version</th>
                    <th className="text-left px-4 py-2">Stage</th>
                    {EXPLORER_METRICS.filter((m) => selectedMetricKeys.includes(m.key)).map((m) => (
                      <th key={m.key} className="text-right px-4 py-2">
                        {m.label}
                      </th>
                    ))}
                    <th className="text-left px-4 py-2">Trade-Off vs Anchor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1A202C] font-mono tabular-nums">
                  {activeSelection.map((r, idx) => {
                    const cmp =
                      idx > 0 && anchorRun ? comparePpaRuns(anchorRun, r) : null;
                    const improved =
                      cmp?.deltas.filter((d) => d.direction === 'improved').map((d) => d.label) ?? [];
                    const regressed =
                      cmp?.deltas.filter((d) => d.direction === 'regressed').map((d) => d.label) ?? [];
                    return (
                      <tr key={r.runId} className="hover:bg-[#151B27]">
                        <td className="px-4 py-2.5">
                          <div className="font-sans font-medium text-slate-100">{r.label}</div>
                          <div className="text-[10px] text-slate-500">
                            {r.runId} · {r.lineage.designVersion}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-cyan-300">{r.stage}</td>
                        {EXPLORER_METRICS.filter((m) => selectedMetricKeys.includes(m.key)).map(
                          (m) => {
                            const val = m.get(r);
                            return (
                              <td key={m.key} className="px-4 py-2.5 text-right text-slate-200">
                                {val !== null ? val : 'Unavailable'}
                              </td>
                            );
                          },
                        )}
                        <td className="px-4 py-2.5 font-sans text-[11px]">
                          {idx === 0 ? (
                            <span className="text-slate-400">Anchor Baseline</span>
                          ) : (
                            <div className="space-y-0.5">
                              {improved.length > 0 && (
                                <div className="text-emerald-400">
                                  Better: {improved.slice(0, 3).join(', ')}
                                </div>
                              )}
                              {regressed.length > 0 && (
                                <div className="text-rose-400">
                                  Cost: {regressed.slice(0, 3).join(', ')}
                                </div>
                              )}
                              {!cmp?.compatibility.compatible && (
                                <div className="text-amber-300">
                                  Warning: {cmp?.compatibility.mismatchedFields.join(', ')} mismatch
                                </div>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
