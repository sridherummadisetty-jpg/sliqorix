import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { VlsiLabSectionId, VlsiLabTopic } from '../../data/vlsiLabs/types.ts';

interface VlsiLabsMotionVisualProps {
  topic: VlsiLabTopic;
}

const SECTION_NODES: Record<
  VlsiLabSectionId,
  Array<{ label: string; sub: string; color: string }>
> = {
  'intro-vlsi-labs': [
    { label: 'Stimulus', sub: 'Inputs & Clocks', color: '#22d3ee' },
    { label: 'DUT Model', sub: 'SPICE / RTL', color: '#38bdf8' },
    { label: 'Sim Kernel', sub: 'Solver Engine', color: '#818cf8' },
    { label: 'Probes', sub: 'VCD / Waveform', color: '#34d399' },
  ],
  'semiconductor-physics-labs': [
    { label: 'Silicon Lattice', sub: 'Doping & Temp', color: '#a78bfa' },
    { label: 'PN Junction', sub: 'Depletion Zone', color: '#c084fc' },
    { label: 'MOSFET', sub: 'Channel & I_D', color: '#38bdf8' },
    { label: 'CMOS Gate', sub: 'VTC & Margins', color: '#34d399' },
  ],
  'digital-circuit-labs': [
    { label: 'RC Network', sub: 'Delay & Slew', color: '#38bdf8' },
    { label: 'Logic Gates', sub: 'Boolean Ops', color: '#22d3ee' },
    { label: 'Comb. Block', sub: 'Adder / MUX', color: '#fbbf24' },
    { label: 'Seq. & FSM', sub: 'Clocked State', color: '#34d399' },
  ],
  'hdl-verification-labs': [
    { label: 'SV RTL', sub: 'Coding & Lint', color: '#34d399' },
    { label: 'Sim Trace', sub: 'Waveforms', color: '#22d3ee' },
    { label: 'Testbench', sub: 'SVA & Cov', color: '#a78bfa' },
    { label: 'Gate Netlist', sub: 'Std Cells', color: '#fbbf24' },
  ],
  'physical-design-labs': [
    { label: 'Floorplan', sub: 'Die & Macros', color: '#fbbf24' },
    { label: 'Place & CTS', sub: 'Clock Tree', color: '#f97316' },
    { label: 'Route & STA', sub: 'Timing / Pwr', color: '#22d3ee' },
    { label: 'Sign-Off', sub: 'DRC / GDSII', color: '#34d399' },
  ],
};

export const VlsiLabsMotionVisual: React.FC<VlsiLabsMotionVisualProps> = ({ topic }) => {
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
          <span className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
            Interactive Experiment Flow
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
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 font-mono text-xs text-slate-200 transition-colors hover:border-cyan-500/60 hover:text-cyan-300"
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

      {/* Animated SVG Pipeline */}
      <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#080C14] p-3">
        <svg
          viewBox="0 0 760 154"
          className="h-auto w-full"
          role="img"
          aria-label={topic.visualTitle}
        >
          {/* Subtle grid */}
          <defs>
            <pattern id={`lab-grid-${topic.id}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1e293b" strokeWidth="0.5" opacity="0.45" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="760" height="154" fill={`url(#lab-grid-${topic.id})`} />

          {/* Connecting traces & animated signal pulses */}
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
                  stroke={isPast ? '#22d3ee' : '#334155'}
                  strokeWidth={isPast ? 2.5 : 1.75}
                />
                <polygon
                  points={`${x2},76 ${x2 - 7},71 ${x2 - 7},81`}
                  fill={isPast ? '#22d3ee' : '#475569'}
                />
                {isActiveLink && playing && (
                  <circle r="3.5" cy="76" fill="#67e8f9">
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

          {/* 4 Lab Stage Nodes */}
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
                  fill={isActive ? '#0f1b2e' : '#0b101a'}
                  stroke={isActive ? node.color : isDone ? '#0e7490' : '#1e293b'}
                  strokeWidth={isActive ? 2.25 : 1.25}
                />
                {/* Top indicator bar */}
                <rect
                  x={x + 12}
                  y={42}
                  width={isActive ? 42 : 24}
                  height={3}
                  rx={1.5}
                  fill={isActive ? node.color : isDone ? '#22d3ee' : '#334155'}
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
                  fill={isActive ? '#67e8f9' : isDone ? '#34d399' : '#475569'}
                  fontSize="9.5"
                  fontWeight="600"
                  fontFamily="ui-monospace, SFMono-Regular, monospace"
                >
                  {isActive ? 'ACTIVE STAGE' : isDone ? 'COMPLETED' : 'QUEUED'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Step Selector & Caption */}
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="font-mono text-xs font-semibold text-cyan-300">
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
                  ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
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
