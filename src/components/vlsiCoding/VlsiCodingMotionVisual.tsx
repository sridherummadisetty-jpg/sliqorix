import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import type { VlsiCodingSectionId, VlsiCodingTopic } from '../../data/vlsiCoding/types.ts';

interface VlsiCodingMotionVisualProps {
  topic: VlsiCodingTopic;
}

const SECTION_ACCENT: Record<VlsiCodingSectionId, { primary: string; secondary: string; soft: string }> = {
  'intro-languages-formats': { primary: '#38BDF8', secondary: '#7DD3FC', soft: 'rgba(56,189,248,0.16)' },
  'hardware-description-languages': { primary: '#F59E0B', secondary: '#FCD34D', soft: 'rgba(245,158,11,0.16)' },
  'verification-simulation-languages': { primary: '#10B981', secondary: '#34D399', soft: 'rgba(16,185,129,0.16)' },
  'scripting-automation-languages': { primary: '#A78BFA', secondary: '#C4B5FD', soft: 'rgba(167,139,250,0.16)' },
  'engineering-formats-files': { primary: '#22D3EE', secondary: '#67E8F9', soft: 'rgba(34,211,238,0.16)' },
};

const SECTION_NODES: Record<
  VlsiCodingSectionId,
  { header: string; footer: string; nodes: { title: string; sub: string }[] }
> = {
  'intro-languages-formats': {
    header: 'MULTI-LANGUAGE VLSI STACK',
    footer: 'CONCURRENT HARDWARE (.sv) + CONSTRAINTS (.sdc/.upf) + AUTOMATION (.tcl/.py)',
    nodes: [
      { title: 'HDL Code', sub: '.sv · .v · .vhd' },
      { title: 'Verification', sub: 'UVM · C++ · Py' },
      { title: 'EDA Scripts', sub: 'Tcl · Bash · Make' },
      { title: 'Silicon Files', sub: 'LIB · DEF · OASIS' },
    ],
  },
  'hardware-description-languages': {
    header: 'HDL TO SILICON GATES FLOW',
    footer: 'PORT DECLARATION → COMBINATIONAL/SEQUENTIAL RTL → ASSERTIONS → STD CELLS',
    nodes: [
      { title: 'Module / Entity', sub: 'Ports & Params' },
      { title: 'Behavioral RTL', sub: 'always_ff / comb' },
      { title: 'SVA Assertions', sub: '|-> · |=> · bind' },
      { title: 'Gate Netlist', sub: 'NAND · DFF · SDF' },
    ],
  },
  'verification-simulation-languages': {
    header: 'VERIFICATION & CO-SIMULATION ARCHITECTURE',
    footer: 'RANDOMIZED SEEDS + DPI-C GOLDEN MODELS + COVERAGE CLOSURE + PYTHON ANALYTICS',
    nodes: [
      { title: 'SV Constraints', sub: 'rand · dist · seed' },
      { title: 'UVM Agents', sub: 'Seq · Drv · Mon' },
      { title: 'C++ / DPI-C', sub: 'Golden Reference' },
      { title: 'Python / Cov', sub: 'Cocotb · Reports' },
    ],
  },
  'scripting-automation-languages': {
    header: 'EDA AUTOMATION & LINUX FARM PIPELINE',
    footer: 'REPRODUCIBLE MAKEFILES + EDA TCL QUERIES + FAST AWK/PERL LOG SLICING',
    nodes: [
      { title: 'Linux & Make', sub: 'Env · Targets' },
      { title: 'EDA Tcl Shell', sub: 'get_cells · ECO' },
      { title: 'Compute Farm', sub: 'LSF / Slurm Jobs' },
      { title: 'AWK & Perl', sub: 'QoR & Log Parse' },
    ],
  },
  'engineering-formats-files': {
    header: 'END-TO-END SILICON FILE EXCHANGE',
    footer: 'GOLDEN GIT/CI RELEASES → LIB/LEF/DEF/SPEF → OASIS + STIL/STDF',
    nodes: [
      { title: 'RTL & Libs', sub: '.sv · .lib · .upf' },
      { title: 'Physical Views', sub: '.sdc · .lef · .def' },
      { title: 'Parasitics', sub: '.spef · .sdf' },
      { title: 'Mask & ATE', sub: '.oas · .stil · .stdf' },
    ],
  },
};

export const VlsiCodingMotionVisual: React.FC<VlsiCodingMotionVisualProps> = ({ topic }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const steps = topic.visualSteps;
  const totalSteps = steps.length;
  const activeStep = steps[Math.min(stepIndex, totalSteps - 1)];
  const accent = SECTION_ACCENT[topic.sectionId];
  const diagram = SECTION_NODES[topic.sectionId];

  useEffect(() => {
    setStepIndex(0);
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setIsPlaying(!reduced);
  }, [topic.id]);

  useEffect(() => {
    if (!isPlaying || totalSteps <= 1) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % totalSteps);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [isPlaying, totalSteps]);

  const xs = [30, 192, 354, 516];

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Animated Workflow Visualizer
          </span>
          <h3 className="text-base font-semibold text-white">
            Step {stepIndex + 1} of {totalSteps}: {activeStep.title}
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((prev) => (prev - 1 + totalSteps) % totalSteps);
            }}
            aria-label="Previous step"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-700 bg-[#0B0F17] text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-sky-500/50 bg-sky-500/15 px-3 text-xs font-medium text-sky-300 transition-colors hover:bg-sky-500/25"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((prev) => (prev + 1) % totalSteps);
            }}
            aria-label="Next step"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-700 bg-[#0B0F17] text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setStepIndex(0);
              setIsPlaying(true);
            }}
            aria-label="Replay animation"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-700 bg-[#0B0F17] text-slate-400 transition-colors hover:border-slate-500 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-800/90 bg-[#0A0F1A]">
        <svg viewBox="0 0 680 225" className="h-auto w-full" role="img" aria-label={activeStep.title}>
          <rect x="8" y="8" width="664" height="209" rx="12" fill="#0A0F1A" stroke="#1E293B" />
          <text x="26" y="34" fill="#94A3B8" fontSize="11" fontFamily="monospace">
            {diagram.header} · {topic.title.toUpperCase()}
          </text>
          {diagram.nodes.map((node, idx) => {
            const x = xs[idx];
            const active = idx === stepIndex;
            return (
              <g key={node.title}>
                {idx < diagram.nodes.length - 1 && (
                  <line
                    x1={x + 134}
                    y1={108}
                    x2={xs[idx + 1] - 4}
                    y2={108}
                    stroke={idx < stepIndex ? accent.primary : '#334155'}
                    strokeWidth="2.5"
                    className={idx < stepIndex ? 'vlsi-flow-dash' : undefined}
                  />
                )}
                <rect
                  x={x}
                  y={60}
                  width="134"
                  height="96"
                  rx="10"
                  fill={active ? accent.soft : '#111827'}
                  stroke={active ? accent.primary : idx <= stepIndex ? '#475569' : '#1E293B'}
                  strokeWidth={active ? 2.2 : 1.2}
                />
                <text x={x + 67} y={96} textAnchor="middle" fill={active ? '#FFF' : '#CBD5E1'} fontSize="12" fontWeight="600">
                  {node.title}
                </text>
                <text x={x + 67} y={118} textAnchor="middle" fill={active ? accent.secondary : '#64748B'} fontSize="10" fontFamily="monospace">
                  {node.sub}
                </text>
                <rect x={x + 16} y={134} width="102" height="8" rx="4" fill="#0B0F17" />
                <rect
                  x={x + 16}
                  y={134}
                  width={idx <= stepIndex ? 102 : 24}
                  height="8"
                  rx="4"
                  fill={idx <= stepIndex ? accent.primary : '#1E293B'}
                />
              </g>
            );
          })}
          <rect x="30" y="174" width="620" height="28" rx="6" fill="#0F172A" stroke="#1E293B" />
          <text x="48" y="192" fill={accent.secondary} fontSize="10" fontFamily="monospace">
            {diagram.footer}
          </text>
        </svg>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-4">
        {steps.map((s, idx) => {
          const active = idx === stepIndex;
          return (
            <button
              key={s.title}
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIndex(idx);
              }}
              className={`cursor-pointer rounded-lg border px-2.5 py-2 text-left transition-colors ${
                active
                  ? 'border-sky-500/60 bg-sky-500/10 text-white'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <div className="font-mono text-[10px] text-sky-400">STEP 0{idx + 1}</div>
              <div className="mt-0.5 line-clamp-1 text-xs font-medium">{s.title}</div>
            </button>
          );
        })}
      </div>

      <div className="mt-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
        <p className="text-sm leading-relaxed text-slate-200">{activeStep.narration}</p>
        <p className="mt-2 border-t border-slate-800/80 pt-2 text-xs text-sky-300">
          <span className="font-mono font-semibold uppercase tracking-wide text-sky-400">
            Key Takeaway:{' '}
          </span>
          {activeStep.takeaway}
        </p>
      </div>
    </section>
  );
};
