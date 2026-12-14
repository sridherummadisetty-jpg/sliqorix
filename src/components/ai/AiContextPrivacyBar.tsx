import { ShieldCheck } from 'lucide-react';
import type { AiContextPrivacyConfig } from '../../types/aiAssistant.ts';

interface AiContextPrivacyBarProps {
  projectTitle: string;
  projectId: number | null;
  privacy: AiContextPrivacyConfig;
  onChange: (next: AiContextPrivacyConfig) => void;
  availableFlags?: Partial<Record<keyof AiContextPrivacyConfig, boolean>>;
}

const CONTEXT_ITEMS: { key: keyof AiContextPrivacyConfig; label: string }[] = [
  { key: 'shareActiveHdlFile', label: 'Active HDL File' },
  { key: 'shareCompilerDiagnostics', label: 'Compiler Diagnostics' },
  { key: 'shareSimulationLogs', label: 'Sim Logs' },
  { key: 'shareWaveformSummary', label: 'Waveform Data' },
  { key: 'shareRtlSummary', label: 'RTL Netlist' },
  { key: 'shareSynthesisReport', label: 'Synthesis Report' },
  { key: 'shareDftSummary', label: 'DFT / BIST / Fault' },
  { key: 'sharePhysicalReport', label: 'Physical Reports' },
];

export function AiContextPrivacyBar({
  projectTitle,
  projectId,
  privacy,
  onChange,
  availableFlags,
}: AiContextPrivacyBarProps) {
  const toggle = (key: keyof AiContextPrivacyConfig) => {
    onChange({ ...privacy, [key]: !privacy[key] });
  };

  return (
    <div className="rounded-lg border border-slate-800 bg-[#11151E] px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <ShieldCheck className="h-4 w-4 text-cyan-400 shrink-0" />
          <span className="font-semibold text-slate-200">
            Minimal Project Context Sharing
          </span>
          <span className="text-slate-500" aria-hidden="true">·</span>
          <span className="font-mono text-slate-400">
            {projectTitle} {projectId ? `(DB #${projectId})` : '(Local Workspace)'}
          </span>
        </div>
        <span className="text-[11px] text-slate-400">
          Only checked slices are sent to the server AI endpoint. Unrelated projects are isolated.
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        {CONTEXT_ITEMS.map((item) => {
          const checked = privacy[item.key];
          const available = availableFlags ? availableFlags[item.key] !== false : true;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => toggle(item.key)}
              disabled={!available}
              className={`cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                checked
                  ? 'border-cyan-500/45 bg-cyan-500/10 text-cyan-200'
                  : 'border-slate-800 bg-[#0D1119] text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {checked ? 'Sharing: ' : 'Excluded: '}
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
