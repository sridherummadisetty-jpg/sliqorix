import React from 'react';
import { ArrowLeft } from 'lucide-react';
import type { EdaCapabilitiesResponse, RouteDefinition } from '../types/platform.ts';
import { PageHeader } from '../components/ui/PageHeader.tsx';
import { SurfacePanel } from '../components/ui/SurfacePanel.tsx';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';

interface ModulePlaceholderPageProps {
  route: RouteDefinition;
  edaCapabilities: EdaCapabilitiesResponse | null;
  onNavigate: (path: string) => void;
}

export const ModulePlaceholderPage: React.FC<ModulePlaceholderPageProps> = ({
  route,
  edaCapabilities,
  onNavigate,
}) => {
  return (
    <div className="space-y-5">
      <PageHeader
        kicker={`${route.stageTarget} Module`}
        title={route.label}
        description={route.summary}
        statusKind="planned"
        statusLabel="Planned"
        actions={
          <button
            type="button"
            onClick={() => onNavigate('/dashboard')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#131720] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-blue-500/50 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Dashboard</span>
          </button>
        }
      />

      <SurfacePanel className="border-amber-500/30 bg-amber-950/15">
        <p className="text-xs font-semibold text-amber-300">Module Scheduled ({route.stageTarget})</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-300">
          This module is intentionally marked <strong className="text-slate-100">Planned</strong>.
          No fake simulation outputs, synthetic waveforms, or mock chip layouts are shown before
          real tool integration. You can still write and inspect Verilog syntax in{' '}
          <button
            type="button"
            onClick={() => onNavigate('/hdl-studio')}
            className="cursor-pointer font-semibold text-sky-400 underline hover:text-sky-300"
          >
            HDL Coding
          </button>
          .
        </p>
      </SurfacePanel>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <SurfacePanel className="space-y-2">
          <h2 className="font-display text-xs font-semibold uppercase tracking-wide text-slate-400">
            Inputs
          </h2>
          <ul className="space-y-1.5 text-xs text-slate-200">
            {route.inputs.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </SurfacePanel>

        <SurfacePanel className="space-y-2">
          <h2 className="font-display text-xs font-semibold uppercase tracking-wide text-slate-400">
            Outputs
          </h2>
          <ul className="space-y-1.5 text-xs text-slate-200">
            {route.outputs.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </SurfacePanel>

        <SurfacePanel className="space-y-2">
          <h2 className="font-display text-xs font-semibold uppercase tracking-wide text-slate-400">
            Planned Toolchain
          </h2>
          <ul className="space-y-1.5 font-mono text-xs text-sky-300">
            {route.edaToolchain.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </SurfacePanel>
      </div>

      {edaCapabilities && (
        <SurfacePanel className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-slate-400">
            Server EDA Tool Readiness:{' '}
            <strong className="font-mono text-slate-200">
              {edaCapabilities.tools.filter((t) => t.installed).length}/
              {edaCapabilities.tools.length} installed
            </strong>
          </span>
          <StatusIndicator kind="planned" label={`Scheduled for ${route.stageTarget}`} />
        </SurfacePanel>
      )}
    </div>
  );
};
