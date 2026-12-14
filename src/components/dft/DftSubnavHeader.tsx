import {
  Activity,
  BookOpen,
  Cpu,
  FileBarChart2,
  GitBranch,
  Layers,
  ScanLine,
  ShieldCheck,
} from 'lucide-react';
import type { DftMode } from '../../types/dft.ts';

interface DftSubnavHeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  title: string;
  subtitle: string;
  mode: DftMode;
  rightSlot?: React.ReactNode;
}

const DFT_TABS = [
  { path: '/dft/dashboard', label: 'Learning Hub', icon: BookOpen, kind: 'edu' },
  { path: '/dft/architecture', label: 'Architecture', icon: Layers, kind: 'both' },
  { path: '/dft/scan-chain-lab', label: 'Scan-Chain Lab', icon: ScanLine, kind: 'edu' },
  { path: '/dft/scan-insertion', label: 'Scan Insertion', icon: Cpu, kind: 'impl' },
  { path: '/dft/scan-chain-viewer', label: 'Chain Viewer', icon: GitBranch, kind: 'impl' },
  { path: '/dft/atpg', label: 'ATPG', icon: Activity, kind: 'impl' },
  { path: '/dft/fault-analysis', label: 'Fault Coverage', icon: ShieldCheck, kind: 'impl' },
  { path: '/dft/reports', label: 'Reports & PnR', icon: FileBarChart2, kind: 'impl' },
] as const;

export function DftSubnavHeader({
  currentPath,
  onNavigate,
  title,
  subtitle,
  mode,
  rightSlot,
}: DftSubnavHeaderProps) {
  const normalized = currentPath === '/dft-lab' ? '/dft/dashboard' : currentPath;

  return (
    <div className="border-b border-slate-800/80 bg-[#0D1119]">
      <div className="mx-auto max-w-[1600px] px-5 pt-4 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                STAGE 6.14 · DFT SUITE
              </span>
              <span
                className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide uppercase whitespace-nowrap shrink-0 ${
                  mode === 'educational'
                    ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                }`}
              >
                {mode === 'educational' ? 'Educational Mode' : 'Tool-Backed Implementation'}
              </span>
            </div>
            <h1 className="mt-1 text-lg font-semibold tracking-tight text-slate-100">{title}</h1>
            <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
          </div>
          {rightSlot && <div className="flex items-center gap-2 shrink-0">{rightSlot}</div>}
        </div>

        <nav
          aria-label="DFT Module Navigation"
          className="mt-3.5 flex items-center gap-1 overflow-x-auto pb-1"
        >
          {DFT_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = normalized === tab.path;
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
            onClick={() => onNavigate('/dft/bist-dashboard')}
            className="ml-auto flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap shrink-0 transition-colors"
          >
            <Cpu className="h-3.5 w-3.5 shrink-0" />
            <span>BIST &amp; MBIST Suite →</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
