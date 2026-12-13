import React from 'react';
import {
  Activity,
  ArrowRight,
  ChevronRight,
  Code2,
  Cpu,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import {
  HOME_FEATURE_CARDS,
  HOME_WORKFLOW_STEPS,
} from '../config/navigation.ts';
import type { EdaCapabilitiesResponse, HealthStatusResponse } from '../types/platform.ts';
import { VlsiStudioLogo } from '../components/VlsiStudioLogo.tsx';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';

const CARD_ICONS: Record<string, LucideIcon> = {
  Workflow,
  Code2,
  Activity,
  Cpu,
};

interface HomePageProps {
  onNavigate: (path: string) => void;
  onReplayOpening: () => void;
  edaCapabilities: EdaCapabilitiesResponse | null;
  healthStatus: HealthStatusResponse | null;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onReplayOpening,
  edaCapabilities,
  healthStatus,
}) => {
  const installedCount = edaCapabilities?.tools.filter((t) => t.installed).length ?? 0;
  const totalCount = edaCapabilities?.tools.length ?? 0;

  return (
    <div className="space-y-7">
      {/* Compact Hero Section */}
      <section className="rounded-xl border border-slate-800/80 bg-[#131720] p-6 sm:p-8">
        <div className="max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onReplayOpening}
              title="Play VLSI Studio opening animation"
              className="flex cursor-pointer items-center gap-2.5 rounded-md transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <VlsiStudioLogo className="h-8 w-8 rounded-md" />
              <span className="font-display text-sm font-bold tracking-wide text-slate-200">
                VLSI Studio
              </span>
            </button>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="text-xs text-slate-400">
              From HDL Code to Physical Chip Design
            </span>
          </div>

          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl [text-wrap:balance]">
            Learn. Design. Simulate. Build.
          </h1>

          <p className="text-sm leading-relaxed text-slate-300">
            An interactive VLSI engineering platform where students can write HDL code, visualize
            digital circuits, simulate designs and explore physical chip implementation.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/hdl-studio')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              <span>Open Workspace</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/dashboard')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-[#0B0E14] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-600 hover:text-white whitespace-nowrap shrink-0"
            >
              <span>Start Learning</span>
            </button>
          </div>
        </div>
      </section>

      {/* Compact Workflow Strip */}
      <section className="rounded-xl border border-slate-800/80 bg-[#131720] p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-sm font-semibold text-slate-100">
            VLSI Design Flow
          </h2>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 tabular-nums">
            <StatusIndicator
              kind={healthStatus?.status === 'ok' ? 'ready' : 'warning'}
              label={healthStatus?.status === 'ok' ? 'API Connected' : 'Checking API'}
            />
            <span aria-hidden="true">·</span>
            <span>
              Host EDA Tools: {edaCapabilities ? `${installedCount}/${totalCount}` : '—'}
            </span>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          {HOME_WORKFLOW_STEPS.map((step, idx) => (
            <React.Fragment key={step.label}>
              <button
                type="button"
                onClick={() => onNavigate(step.routePath)}
                className="cursor-pointer rounded-lg border border-slate-800 bg-[#0B0E14] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-blue-500/50 hover:text-sky-300 whitespace-nowrap shrink-0"
              >
                {step.label}
              </button>
              {idx < HOME_WORKFLOW_STEPS.length - 1 && (
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
              )}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* Four Feature Cards */}
      <section aria-label="Core capabilities" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {HOME_FEATURE_CARDS.map((card) => {
          const Icon = CARD_ICONS[card.iconName] ?? Code2;
          return (
            <button
              key={card.title}
              type="button"
              onClick={() => onNavigate(card.routePath)}
              className="group flex min-w-0 cursor-pointer flex-col justify-between rounded-xl border border-slate-800/80 bg-[#131720] p-4 text-left transition-colors hover:border-blue-500/45 hover:bg-[#171C28]"
            >
              <div className="min-w-0">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-[#0B0E14] text-sky-400">
                  <Icon className="h-4 w-4" />
                </div>
                <h2 className="mt-3 font-display text-sm font-semibold text-slate-100 group-hover:text-sky-300">
                  {card.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {card.description}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-sky-400">
                <span>Open</span>
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          );
        })}
      </section>
    </div>
  );
};
