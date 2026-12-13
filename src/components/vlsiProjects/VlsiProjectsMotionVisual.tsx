import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { VlsiProjectSectionId, VlsiProjectTopic } from '../../data/vlsiProjects/types.ts';

interface VlsiProjectsMotionVisualProps {
  topic: VlsiProjectTopic;
}

const SECTION_NODES: Record<
  VlsiProjectSectionId,
  Array<{ label: string; sub: string; color: string }>
> = {
  'project-foundations': [
    { label: 'Spec & Scope', sub: 'Ports & PPA', color: '#34d399' },
    { label: 'Workspace', sub: 'Git & Make', color: '#22d3ee' },
    { label: 'RTL & Verify', sub: 'Lint & TB', color: '#818cf8' },
    { label: 'Portfolio', sub: 'Docs & Proof', color: '#fbbf24' },
  ],
  'beginner-projects': [
    { label: 'Design Math', sub: 'Truth Table', color: '#38bdf8' },
    { label: 'Circuit / HDL', sub: 'SPICE / SV', color: '#22d3ee' },
    { label: 'Exhaustive TB', sub: 'All Vectors', color: '#34d399' },
    { label: 'Verify Proof', sub: 'Waves & Logs', color: '#fbbf24' },
  ],
  'intermediate-projects': [
    { label: 'Microarch', sub: 'FSM / Bus', color: '#22d3ee' },
    { label: 'Subsystem SV', sub: 'Parameterized', color: '#38bdf8' },
    { label: 'Protocol TB', sub: 'Scoreboard', color: '#a78bfa' },
    { label: 'Synth & PPA', sub: 'Area / Fmax', color: '#34d399' },
  ],
  'rtl-verification-projects': [
    { label: 'Bus IP RTL', sub: 'AXI / Arbiter', color: '#a78bfa' },
    { label: 'Layered TB', sub: 'Drv / Mon / SB', color: '#38bdf8' },
    { label: 'SVA & Cov', sub: 'Assertions', color: '#22d3ee' },
    { label: '100% Closure', sub: 'Zero Bugs', color: '#34d399' },
  ],
  'advanced-implementation-projects': [
    { label: 'SDC & Synth', sub: 'Std Cells', color: '#fbbf24' },
    { label: 'STA Closure', sub: 'Setup / Hold', color: '#f97316' },
    { label: 'Floorplan/P&R', sub: 'CTS & Route', color: '#22d3ee' },
    { label: 'DRC / GDSII', sub: 'Sign-Off', color: '#34d399' },
  ],
  'industry-capstone': [
    { label: 'SoC Spec', sub: 'Mem Map', color: '#fb7185' },
    { label: 'RV32I + IPs', sub: 'Firmware Sim', color: '#a78bfa' },
    { label: 'Synth & P&R', sub: 'Macro Die', color: '#fbbf24' },
    { label: 'Tape-Out', sub: 'Final GDSII', color: '#34d399' },
  ],
};

export const VlsiProjectsMotionVisual: React.FC<VlsiProjectsMotionVisualProps> = ({ topic }) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    setStepIdx(0);
  }, [topic.id]);

  useEffect(() => {
    if (!playing || topic.visualSteps.length <= 1) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % topic.visualSteps.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [playing, topic.visualSteps.length]);

  const currentStep = topic.visualSteps[stepIdx] ?? topic.visualSteps[0];
  const nodes = SECTION_NODES[topic.sectionId];
  const activeNode = Math.max(0, Math.min(nodes.length - 1, currentStep?.highlightNode ?? 0));

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">
            Interactive Build Pipeline
          </span>
          <h3 className="text-base font-semibold text-white">{topic.visualTitle}</h3>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setStepIdx((prev) => (prev - 1 + topic.visualSteps.length) % topic.visualSteps.length)
            }
            aria-label="Previous step"
            className="cursor-pointer rounded-lg border border-slate-700 bg-[#0B0F17] p-1.5 text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause animation' : 'Play animation'}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 font-mono text-xs text-slate-200 transition-colors hover:border-emerald-500/60 hover:text-emerald-300"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={() => setStepIdx((prev) => (prev + 1) % topic.visualSteps.length)}
            aria-label="Next step"
            className="cursor-pointer rounded-lg border border-slate-700 bg-[#0B0F17] p-1.5 text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#080C14] p-3">
        <svg viewBox="0 0 760 154" className="h-auto w-full" role="img" aria-label={topic.visualTitle}>
          <defs>
            <pattern id={`proj-grid-${topic.id}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1e293b" strokeWidth="0.5" opacity="0.45" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="760" height="154" fill={`url(#proj-grid-${topic.id})`} />

          {[0, 1, 2].map((i) => {
            const x1 = 158 + i * 188;
            const x2 = x1 + 42;
            const isPast = i < activeNode;
            const isActiveLink = i === activeNode - 1 || (activeNode === 0 && i === 0);
            return (
              <g key={i}>
                <line
                  x1={x1}
                  y1={76}
                  x2={x2}
                  y2={76}
                  stroke={isPast ? '#34d399' : '#334155'}
                  strokeWidth={isPast ? 2.5 : 1.75}
                />
                <polygon
                  points={`${x2},76 ${x2 - 7},71 ${x2 - 7},81`}
                  fill={isPast ? '#34d399' : '#475569'}
                />
                {isActiveLink && playing && (
                  <circle r="3.5" cy="76" fill="#6ee7b7">
                    <animate
                      attributeName="cx"
                      from={x1 + 2}
                      to={x2 - 6}
                      dur="1.1s"
                      repeatCount="indefinite"
                    />
                  </circle>
                )}
              </g>
            );
          })}

          {nodes.map((node, idx) => {
            const x = 14 + idx * 188;
            const isActive = idx === activeNode;
            const isDone = idx < activeNode;
            return (
              <g
                key={node.label}
                onClick={() => {
                  const target = topic.visualSteps.findIndex((s) => s.highlightNode === idx);
                  if (target >= 0) setStepIdx(target);
                }}
                className="cursor-pointer"
              >
                <rect
                  x={x}
                  y={32}
                  width={144}
                  height={88}
                  rx={12}
                  fill={isActive ? '#0f2021' : '#0b101a'}
                  stroke={isActive ? node.color : isDone ? '#059669' : '#1e293b'}
                  strokeWidth={isActive ? 2.25 : 1.25}
                />
                <rect
                  x={x + 12}
                  y={42}
                  width={isActive ? 42 : 24}
                  height={3}
                  rx={1.5}
                  fill={isActive ? node.color : isDone ? '#34d399' : '#334155'}
                />
                <text
                  x={x + 12}
                  y={69}
                  fill={isActive ? '#ffffff' : '#cbd5e1'}
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="ui-sans-serif, system-ui, sans-serif"
                >
                  {node.label}
                </text>
                <text
                  x={x + 12}
                  y={89}
                  fill={isActive ? node.color : '#64748b'}
                  fontSize="10.5"
                  fontFamily="ui-monospace, SFMono-Regular, monospace"
                >
                  {node.sub}
                </text>
                <text
                  x={x + 12}
                  y={109}
                  fill={isActive ? '#6ee7b7' : isDone ? '#34d399' : '#475569'}
                  fontSize="9.5"
                  fontWeight="600"
                  fontFamily="ui-monospace, SFMono-Regular, monospace"
                >
                  {isActive ? 'IN PROGRESS' : isDone ? 'GATE PASSED' : 'UPCOMING'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="font-mono text-xs font-semibold text-emerald-300">
            Step {stepIdx + 1} of {topic.visualSteps.length}: {currentStep?.title}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">{currentStep?.caption}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {topic.visualSteps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={`cursor-pointer rounded-md border px-2 py-1 font-mono text-[11px] tabular-nums transition-colors ${
                idx === stepIdx
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-500 hover:border-slate-600 hover:text-slate-300'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
