import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  Bot,
  Code2,
  Cpu,
  FlaskConical,
  Gauge,
  GitBranch,
  Grid,
  ScanLine,
} from 'lucide-react';

interface AiSubnavHeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  title: string;
  subtitle: string;
  projectTitle: string;
  providerConfigured?: boolean | null;
  rightSlot?: React.ReactNode;
}

const AI_TABS = [
  { path: '/ai/assistant', label: 'AI Workspace', icon: Bot },
  { path: '/ai/hdl-assistant', label: 'HDL Assistant', icon: Code2 },
  { path: '/ai/error-explainer', label: 'Error Explainer', icon: AlertTriangle },
  { path: '/ai/testbench-generator', label: 'Testbench Gen', icon: FlaskConical },
  { path: '/ai/waveform-assistant', label: 'Waveform AI', icon: Activity },
  { path: '/ai/rtl-explainer', label: 'RTL Explainer', icon: GitBranch },
  { path: '/ai/synthesis-assistant', label: 'Synthesis AI', icon: Cpu },
  { path: '/ai/ppa-optimizer', label: 'PPA Optimizer', icon: Gauge },
  { path: '/ai/dft-assistant', label: 'DFT & BIST AI', icon: ScanLine },
  { path: '/ai/physical-design-assistant', label: 'Physical AI', icon: Grid },
  { path: '/ai/learning-mode', label: 'VLSI Tutor', icon: BookOpen },
] as const;

export function AiSubnavHeader({
  currentPath,
  onNavigate,
  title,
  subtitle,
  projectTitle,
  providerConfigured,
  rightSlot,
}: AiSubnavHeaderProps) {
  return (
    <div className="border-b border-slate-800/80 bg-[#0D1119]">
      <div className="mx-auto max-w-[1600px] px-5 pt-4 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <button
                type="button"
                onClick={() => onNavigate('/hdl-studio')}
                className="cursor-pointer transition-colors hover:text-cyan-300 whitespace-nowrap"
              >
                HDL Studio
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-slate-300">AI Engineering Suite</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-slate-300 truncate max-w-[220px]">
                {projectTitle}
              </span>
              {providerConfigured !== undefined && providerConfigured !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      providerConfigured
                        ? 'font-medium text-emerald-400'
                        : 'font-medium text-amber-300'
                    }
                  >
                    {providerConfigured ? 'Gemini Server Connected' : 'AI Provider Unconfigured'}
                  </span>
                </>
              )}
            </div>
            <h1 className="mt-1 text-lg font-semibold tracking-tight text-slate-100">{title}</h1>
            <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
          </div>
          {rightSlot && <div className="flex items-center gap-2 shrink-0">{rightSlot}</div>}
        </div>

        <nav
          aria-label="AI VLSI Assistant Navigation"
          className="mt-3.5 flex items-center gap-1 overflow-x-auto pb-1"
        >
          {AI_TABS.map((tab) => {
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
            className="ml-auto flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-800 bg-[#11151E] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <BarChart3 className="h-3.5 w-3.5 shrink-0" />
            <span>Fault &amp; Test Suite</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
