import {
  Activity,
  BarChart3,
  BookOpen,
  Clock,
  Cpu,
  FileText,
  FlaskConical,
  Gauge,
  Layers,
  ListChecks,
} from 'lucide-react';
import type { FaultExecutionMode } from '../../types/faultAnalysis.ts';

interface FaultAnalysisSubnavHeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  title: string;
  subtitle: string;
  mode: FaultExecutionMode;
  rightSlot?: React.ReactNode;
}

const FAULT_TABS = [
  { path: '/dft/fault-analysis-dashboard', label: 'Fault Dashboard', icon: Activity },
  { path: '/dft/fault-models', label: 'Fault Models', icon: BookOpen },
  { path: '/dft/fault-injection-lab', label: 'Injection Lab', icon: FlaskConical },
  { path: '/dft/fault-simulator', label: 'Fault Simulator', icon: Cpu },
  { path: '/dft/test-pattern-analysis', label: 'Pattern Analysis', icon: ListChecks },
  { path: '/dft/fault-coverage-viewer', label: 'Coverage Charts', icon: BarChart3 },
  { path: '/dft/unified-test-analysis', label: 'Unified Test', icon: Layers },
  { path: '/dft/test-quality', label: 'Test Quality', icon: Gauge },
  { path: '/dft/fault-history', label: 'Run History', icon: Clock },
  { path: '/dft/test-analysis-reports', label: 'Reports', icon: FileText },
] as const;

export function FaultAnalysisSubnavHeader({
  currentPath,
  onNavigate,
  title,
  subtitle,
  mode,
  rightSlot,
}: FaultAnalysisSubnavHeaderProps) {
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
              <button
                type="button"
                onClick={() => onNavigate('/dft/bist-dashboard')}
                className="cursor-pointer hover:text-cyan-300 transition-colors whitespace-nowrap"
              >
                BIST &amp; MBIST
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-slate-300">Fault Simulation &amp; Test Quality</span>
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
                  : 'Tool-Backed EDA Analysis'}
              </span>
            </div>
            <h1 className="mt-1 text-lg font-semibold tracking-tight text-slate-100">{title}</h1>
            <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
          </div>
          {rightSlot && <div className="flex items-center gap-2 shrink-0">{rightSlot}</div>}
        </div>

        <nav
          aria-label="Fault Simulation and Test Quality Navigation"
          className="mt-3.5 flex items-center gap-1 overflow-x-auto pb-1"
        >
          {FAULT_TABS.map((tab) => {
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
        </nav>
      </div>
    </div>
  );
}
