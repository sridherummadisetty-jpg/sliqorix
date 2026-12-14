import {
  Activity,
  BarChart3,
  BookOpen,
  Cpu,
  Database,
  GitBranch,
  Layers,
  ListChecks,
  Repeat,
  ShieldCheck,
} from 'lucide-react';
import type { BistExecutionMode } from '../../types/bist.ts';

interface BistSubnavHeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  title: string;
  subtitle: string;
  mode: BistExecutionMode;
  rightSlot?: React.ReactNode;
}

const BIST_TABS = [
  { path: '/dft/bist-dashboard', label: 'BIST Hub', icon: BookOpen },
  { path: '/dft/lbist', label: 'LBIST', icon: Cpu },
  { path: '/dft/lfsr-simulator', label: 'LFSR Lab', icon: Repeat },
  { path: '/dft/misr-simulator', label: 'MISR Lab', icon: Layers },
  { path: '/dft/lbist-controller', label: 'LBIST FSM', icon: GitBranch },
  { path: '/dft/mbist', label: 'MBIST', icon: Database },
  { path: '/dft/memory-test-algorithms', label: 'March Algos', icon: ListChecks },
  { path: '/dft/memory-test-lab', label: 'Memory Lab', icon: Activity },
  { path: '/dft/mbist-controller', label: 'MBIST FSM', icon: ShieldCheck },
  { path: '/dft/bist-results', label: 'BIST Results', icon: BarChart3 },
] as const;

export function BistSubnavHeader({
  currentPath,
  onNavigate,
  title,
  subtitle,
  mode,
  rightSlot,
}: BistSubnavHeaderProps) {
  return (
    <div className="border-b border-slate-800/80 bg-[#0D1119]">
      <div className="mx-auto max-w-[1600px] px-5 pt-4 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <button
                type="button"
                onClick={() => onNavigate('/dft/dashboard')}
                className="cursor-pointer hover:text-cyan-300 transition-colors whitespace-nowrap"
              >
                DFT Suite
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-slate-300">BIST &amp; MBIST</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  mode === 'educational_simulation'
                    ? 'font-medium text-cyan-300'
                    : 'font-medium text-amber-300'
                }
              >
                {mode === 'educational_simulation'
                  ? 'Educational Simulation Model'
                  : 'Tool-Backed EDA Implementation'}
              </span>
            </div>
            <h1 className="mt-1 text-lg font-semibold tracking-tight text-slate-100">{title}</h1>
            <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
          </div>
          {rightSlot && <div className="flex items-center gap-2 shrink-0">{rightSlot}</div>}
        </div>

        <nav
          aria-label="BIST and MBIST Module Navigation"
          className="mt-3.5 flex items-center gap-1 overflow-x-auto pb-1"
        >
          {BIST_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = currentPath === tab.path;
            return (
              <button
                key={tab.path}
                type="button"
                onClick={() => onNavigate(tab.path)}
                className={`flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'border-blue-500/50 bg-blue-600/15 text-blue-200'
                    : 'border-transparent bg-transparent text-slate-400 hover:border-slate-800 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onNavigate('/dft/fault-analysis-dashboard')}
            className="ml-auto flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap shrink-0 transition-colors"
          >
            <Activity className="h-3.5 w-3.5 shrink-0" />
            <span>Fault Sim &amp; Quality →</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
