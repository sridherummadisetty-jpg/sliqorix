import React, { useMemo, useState } from 'react';
import { AlertTriangle, Award } from 'lucide-react';
import type { ParetoObjectiveKey, PpaDesignRunRecord } from '../types/ppa.ts';
import { computeParetoFrontier } from '../utils/ppaAnalytics.ts';
import { PpaSubnavHeader } from '../components/ppa/PpaSubnavHeader.tsx';
import { PpaParetoChartSvg } from '../components/ppa/PpaParetoChartSvg.tsx';

interface PpaParetoAnalysisPageProps {
  onNavigate: (path: string) => void;
  runs: PpaDesignRunRecord[];
  activeRun: PpaDesignRunRecord | null;
  onSelectRun: (runId: string) => void;
}

const METRIC_OPTIONS: { key: ParetoObjectiveKey; label: string }[] = [
  { key: 'area_um2', label: 'Total Cell Area (µm²)' },
  { key: 'critical_path_ns', label: 'Critical Path Delay (ns)' },
  { key: 'total_power_uw', label: 'Total Power (µW)' },
  { key: 'cell_count', label: 'Standard-Cell Count' },
  { key: 'wirelength_um', label: 'Total Wirelength (µm)' },
];

export const PpaParetoAnalysisPage: React.FC<PpaParetoAnalysisPageProps> = ({
  onNavigate,
  runs,
  activeRun,
  onSelectRun,
}) => {
  const [xMetric, setXMetric] = useState<ParetoObjectiveKey>('area_um2');
  const [yMetric, setYMetric] = useState<ParetoObjectiveKey>('critical_path_ns');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'eda_tool_report' | 'educational_reference'>(
    'educational_reference',
  );
  const [stageFilter, setStageFilter] = useState<'all' | 'post_route'>('post_route');

  const filteredRuns = useMemo(() => {
    return runs.filter((r) => {
      if (sourceFilter !== 'all' && r.dataSource !== sourceFilter) return false;
      if (stageFilter === 'post_route' && r.stage !== 'post_route') return false;
      return true;
    });
  }, [runs, sourceFilter, stageFilter]);

  const pareto = useMemo(
    () => computeParetoFrontier(filteredRuns, xMetric, yMetric),
    [filteredRuns, xMetric, yMetric],
  );

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100">
      <PpaSubnavHeader
        currentPath="/analysis/pareto-analysis"
        onNavigate={onNavigate}
        title="PPA Pareto Analysis"
        subtitle="Multi-objective dominance frontier distinguishing Pareto-optimal, balanced, and dominated implementation runs."
        runs={runs}
        activeRun={activeRun}
        onSelectRun={onSelectRun}
      />

      <div className="max-w-7xl mx-auto p-5 space-y-5">
        {/* Axis Presets & Source Filter */}
        <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-400">Presets:</span>
            <button
              type="button"
              onClick={() => {
                setXMetric('area_um2');
                setYMetric('critical_path_ns');
              }}
              className="px-2.5 py-1 rounded border border-[#263042] bg-[#0D1119] hover:border-cyan-500/40 text-slate-200"
            >
              Area vs Timing
            </button>
            <button
              type="button"
              onClick={() => {
                setXMetric('area_um2');
                setYMetric('total_power_uw');
              }}
              className="px-2.5 py-1 rounded border border-[#263042] bg-[#0D1119] hover:border-cyan-500/40 text-slate-200"
            >
              Area vs Power
            </button>
            <button
              type="button"
              onClick={() => {
                setXMetric('total_power_uw');
                setYMetric('critical_path_ns');
              }}
              className="px-2.5 py-1 rounded border border-[#263042] bg-[#0D1119] hover:border-cyan-500/40 text-slate-200"
            >
              Power vs Performance
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5 text-slate-400">
              <span>X:</span>
              <select
                value={xMetric}
                onChange={(e) => setXMetric(e.target.value as ParetoObjectiveKey)}
                className="bg-[#0B0E14] border border-[#263042] rounded px-2 py-1 text-slate-100"
              >
                {METRIC_OPTIONS.map((o) => (
                  <option key={o.key} value={o.key} disabled={o.key === yMetric}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-1.5 text-slate-400">
              <span>Y:</span>
              <select
                value={yMetric}
                onChange={(e) => setYMetric(e.target.value as ParetoObjectiveKey)}
                className="bg-[#0B0E14] border border-[#263042] rounded px-2 py-1 text-slate-100"
              >
                {METRIC_OPTIONS.map((o) => (
                  <option key={o.key} value={o.key} disabled={o.key === xMetric}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <select
              value={sourceFilter}
              onChange={(e) =>
                setSourceFilter(
                  e.target.value as 'all' | 'eda_tool_report' | 'educational_reference',
                )
              }
              className="bg-[#0B0E14] border border-[#263042] rounded px-2 py-1 text-slate-100"
            >
              <option value="educational_reference">Educational Reference Runs Only</option>
              <option value="eda_tool_report">Genuine EDA Runs Only</option>
              <option value="all">All Runs (Warn on Mismatch)</option>
            </select>
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value as 'all' | 'post_route')}
              className="bg-[#0B0E14] border border-[#263042] rounded px-2 py-1 text-slate-100"
            >
              <option value="post_route">Post-Route Stage Only</option>
              <option value="all">All Flow Stages</option>
            </select>
          </div>
        </div>

        {pareto.compatibleGroupWarning && (
          <div className="border border-amber-500/35 bg-amber-950/20 rounded-lg p-3 text-xs text-amber-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>{pareto.compatibleGroupWarning}</span>
          </div>
        )}

        {/* Interactive SVG Scatter Plot */}
        <PpaParetoChartSvg
          pareto={pareto}
          selectedRunId={activeRun?.runId}
          onSelectRun={onSelectRun}
        />

        {/* Balanced Candidate Summary */}
        {pareto.balancedCandidateId && (
          <div className="border border-emerald-500/30 bg-emerald-950/15 rounded-lg p-3 text-xs text-emerald-200 flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Balanced Pareto Candidate:{' '}
              <strong className="font-mono text-emerald-300">{pareto.balancedCandidateId}</strong>{' '}
              (closest normalized Euclidean distance to utopia minimum across {pareto.xLabel} &amp;{' '}
              {pareto.yLabel}).
            </span>
          </div>
        )}

        {/* Dominance Table */}
        <div className="border border-[#1E2430] bg-[#11151E] rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-[#1E2430] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100">
              Candidate Dominance Analysis ({pareto.paretoOptimalIds.length} Optimal /{' '}
              {pareto.includedCandidates.length - pareto.paretoOptimalIds.length} Dominated)
            </h2>
            <span className="text-[11px] font-mono text-slate-400">
              Excluded due to missing metrics: {pareto.excludedCandidates.length}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#0D1119] text-slate-400 font-mono text-[11px] border-b border-[#1E2430]">
                <tr>
                  <th className="text-left px-4 py-2">Run ID</th>
                  <th className="text-left px-4 py-2">Label</th>
                  <th className="text-right px-4 py-2">
                    {pareto.xLabel} ({pareto.xUnit})
                  </th>
                  <th className="text-right px-4 py-2">
                    {pareto.yLabel} ({pareto.yUnit})
                  </th>
                  <th className="text-left px-4 py-2">Pareto Status</th>
                  <th className="text-left px-4 py-2">Dominated By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A202C] font-mono tabular-nums">
                {pareto.includedCandidates.map((pt) => (
                  <tr
                    key={pt.runId}
                    onClick={() => onSelectRun(pt.runId)}
                    className="hover:bg-[#151B27] cursor-pointer"
                  >
                    <td className="px-4 py-2 text-cyan-300">{pt.runId}</td>
                    <td className="px-4 py-2 font-sans text-slate-200">{pt.label}</td>
                    <td className="px-4 py-2 text-right">{pt.xValue}</td>
                    <td className="px-4 py-2 text-right">{pt.yValue}</td>
                    <td className="px-4 py-2">
                      {pt.runId === pareto.balancedCandidateId ? (
                        <span className="text-emerald-400">Pareto-Optimal · Balanced</span>
                      ) : pt.isParetoOptimal ? (
                        <span className="text-cyan-300">Pareto-Optimal</span>
                      ) : (
                        <span className="text-slate-500">Dominated</span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-slate-400">
                      {pt.dominatedByRunIds.length > 0 ? pt.dominatedByRunIds.join(', ') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Excluded Candidates */}
        {pareto.excludedCandidates.length > 0 && (
          <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 text-xs">
            <h3 className="text-sm font-semibold text-slate-100 mb-2">
              Excluded Candidates (Missing Required Metrics — Never Fabricated)
            </h3>
            <ul className="space-y-1 font-mono text-slate-400">
              {pareto.excludedCandidates.map((ex) => (
                <li key={ex.runId}>
                  <span className="text-slate-200">{ex.runId}</span> ({ex.label}) — {ex.reason}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
