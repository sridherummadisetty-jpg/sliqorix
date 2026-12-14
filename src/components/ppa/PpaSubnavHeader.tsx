import React from 'react';
import {
  Activity,
  BarChart3,
  Clock,
  FileText,
  FlaskConical,
  GitCompare,
  Layers,
  Scale,
  Sliders,
  Zap,
} from 'lucide-react';
import type { PpaDesignRunRecord } from '../../types/ppa.ts';

export const PPA_SUBNAV_ITEMS = [
  { path: '/analysis/ppa-dashboard', label: 'PPA Dashboard', icon: BarChart3 },
  { path: '/analysis/area-analysis', label: 'Area', icon: Layers },
  { path: '/analysis/timing-analysis', label: 'Timing', icon: Clock },
  { path: '/analysis/power-analysis', label: 'Power', icon: Zap },
  { path: '/analysis/design-comparison', label: 'Comparison', icon: GitCompare },
  { path: '/analysis/ppa-optimizer', label: 'Optimizer', icon: Sliders },
  { path: '/analysis/pareto-analysis', label: 'Pareto', icon: Activity },
  { path: '/analysis/tradeoff-explorer', label: 'Trade-Offs', icon: Scale },
  { path: '/analysis/optimization-experiments', label: 'Experiments', icon: FlaskConical },
  { path: '/analysis/ppa-reports', label: 'Reports', icon: FileText },
];

interface PpaSubnavHeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  title: string;
  subtitle: string;
  runs: PpaDesignRunRecord[];
  activeRun: PpaDesignRunRecord | null;
  onSelectRun: (runId: string) => void;
  rightSlot?: React.ReactNode;
}

export const PpaSubnavHeader: React.FC<PpaSubnavHeaderProps> = ({
  currentPath,
  onNavigate,
  title,
  subtitle,
  runs,
  activeRun,
  onSelectRun,
  rightSlot,
}) => {
  const edaRuns = runs.filter((r) => r.dataSource === 'eda_tool_report');
  const refRuns = runs.filter((r) => r.dataSource === 'educational_reference');

  return (
    <div className="border-b border-[#1E2430] bg-[#0D1119]">
      {/* Sub-navigation bar */}
      <div className="flex items-center gap-1 overflow-x-auto px-5 pt-2.5 pb-2 border-b border-[#1A202C]">
        {PPA_SUBNAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = currentPath === item.path;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => onNavigate(item.path)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 rounded transition-colors ${
                active
                  ? 'bg-[#172133] text-cyan-300 border border-cyan-500/35'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-[#141A24] border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Header bar with run lineage & selector */}
      <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-base font-semibold text-slate-100 tracking-tight">{title}</h1>
            {activeRun && (
              <span className="text-xs font-mono text-slate-400">
                ·{' '}
                <span
                  className={
                    activeRun.dataSource === 'eda_tool_report'
                      ? 'text-emerald-400'
                      : 'text-amber-300'
                  }
                  title={
                    activeRun.dataSource === 'eda_tool_report'
                      ? 'Parsed directly from genuine EDA tool reports'
                      : 'Educational Reference dataset — never mixed silently with genuine EDA signoff measurements'
                  }
                >
                  {activeRun.dataSource === 'eda_tool_report'
                    ? 'EDA Tool Report'
                    : 'Educational Reference'}
                </span>{' '}
                · {activeRun.lineage.pdkId} / {activeRun.lineage.libraryId}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          <label className="flex items-center gap-2 text-xs text-slate-400">
            <span className="whitespace-nowrap">Active Run:</span>
            <select
              value={activeRun?.runId ?? ''}
              onChange={(e) => onSelectRun(e.target.value)}
              className="bg-[#11151E] border border-[#263042] rounded px-2.5 py-1.5 text-xs text-slate-100 font-mono max-w-[320px] focus:outline-none focus:border-cyan-500"
            >
              {edaRuns.length > 0 && (
                <optgroup label="Genuine EDA Tool Runs">
                  {edaRuns.map((r) => (
                    <option key={r.runId} value={r.runId}>
                      [EDA] {r.label}
                    </option>
                  ))}
                </optgroup>
              )}
              {refRuns.length > 0 && (
                <optgroup label="Educational Reference Runs (Clearly Separated)">
                  {refRuns.map((r) => (
                    <option key={r.runId} value={r.runId}>
                      [REF] {r.label}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </label>
          {rightSlot}
        </div>
      </div>
    </div>
  );
};
