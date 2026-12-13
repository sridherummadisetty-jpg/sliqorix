import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import type { VlsiDomainSectionId, VlsiDomainTopic } from '../../data/vlsiDomains/types.ts';

interface VlsiDomainsMotionVisualProps {
  topic: VlsiDomainTopic;
}

const SECTION_ACCENTS: Record<VlsiDomainSectionId, { primary: string; secondary: string; soft: string }> = {
  'understanding-domains': { primary: '#38BDF8', secondary: '#7DD3FC', soft: 'rgba(56,189,248,0.16)' },
  'frontend-specializations': { primary: '#F59E0B', secondary: '#FCD34D', soft: 'rgba(245,158,11,0.16)' },
  'backend-implementation': { primary: '#A78BFA', secondary: '#C4B5FD', soft: 'rgba(167,139,250,0.16)' },
  'other-specializations': { primary: '#10B981', secondary: '#34D399', soft: 'rgba(16,185,129,0.16)' },
};

export const VlsiDomainsMotionVisual: React.FC<VlsiDomainsMotionVisualProps> = ({ topic }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const steps = topic.visualSteps;
  const totalSteps = steps.length;
  const activeStep = steps[Math.min(stepIndex, totalSteps - 1)];
  const accent = SECTION_ACCENTS[topic.sectionId];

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

  const handlePrev = () => {
    setIsPlaying(false);
    setStepIndex((prev) => (prev - 1 + totalSteps) % totalSteps);
  };

  const handleNext = () => {
    setIsPlaying(false);
    setStepIndex((prev) => (prev + 1) % totalSteps);
  };

  const handleReplay = () => {
    setStepIndex(0);
    setIsPlaying(true);
  };

  const renderSectionSvg = () => {
    if (topic.sectionId === 'understanding-domains') {
      const pillars = [
        { x: 30, title: 'Architecture', sub: 'Specs & Models' },
        { x: 192, title: 'Front-End', sub: 'RTL · DV · Formal' },
        { x: 354, title: 'Back-End', sub: 'Synth · PD · STA' },
        { x: 516, title: 'AMS / Post-Si', sub: 'Fab · Lab · ATE' },
      ];
      return (
        <svg viewBox="0 0 680 225" className="h-auto w-full" role="img" aria-label={activeStep.title}>
          <rect x="8" y="8" width="664" height="209" rx="12" fill="#0A0F1A" stroke="#1E293B" />
          <text x="26" y="34" fill="#94A3B8" fontSize="11" fontFamily="monospace">
            VLSI DOMAIN ECOSYSTEM · {topic.title.toUpperCase()}
          </text>
          {pillars.map((node, idx) => {
            const active = idx === stepIndex;
            return (
              <g key={node.title}>
                {idx < pillars.length - 1 && (
                  <line
                    x1={node.x + 134}
                    y1={112}
                    x2={pillars[idx + 1].x - 4}
                    y2={112}
                    stroke={idx < stepIndex ? accent.primary : '#334155'}
                    strokeWidth="2.5"
                    className={idx < stepIndex ? 'vlsi-flow-dash' : undefined}
                  />
                )}
                <rect
                  x={node.x}
                  y={64}
                  width="134"
                  height="96"
                  rx="10"
                  fill={active ? accent.soft : '#111827'}
                  stroke={active ? accent.primary : idx <= stepIndex ? '#475569' : '#1E293B'}
                  strokeWidth={active ? 2.2 : 1.2}
                />
                <text x={node.x + 67} y={102} textAnchor="middle" fill={active ? '#FFF' : '#CBD5E1'} fontSize="12.5" fontWeight="600">
                  {node.title}
                </text>
                <text x={node.x + 67} y={124} textAnchor="middle" fill={active ? accent.secondary : '#64748B'} fontSize="10" fontFamily="monospace">
                  {node.sub}
                </text>
                <text x={node.x + 67} y={146} textAnchor="middle" fill="#64748B" fontSize="9" fontFamily="monospace">
                  STEP 0{idx + 1}
                </text>
              </g>
            );
          })}
          {/* Concurrent feedback arc */}
          <path
            d="M 583 164 Q 340 205 97 164"
            fill="none"
            stroke={stepIndex >= 2 ? accent.primary : '#1E293B'}
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          <text x="340" y="198" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
            CONTINUOUS FEEDBACK LOOP · SDC / UPF / ECO / SILICON CORRELATION
          </text>
        </svg>
      );
    }

    if (topic.sectionId === 'frontend-specializations') {
      const blocks = [
        { x: 30, title: 'Arch / Spec', sub: 'MAS & C++ Model' },
        { x: 192, title: 'Digital / RTL', sub: 'SystemVerilog' },
        { x: 354, title: 'UVM & Formal', sub: 'SVA · Coverage' },
        { x: 516, title: 'CDC / UPF', sub: 'Sync & Low-Power' },
      ];
      return (
        <svg viewBox="0 0 680 225" className="h-auto w-full" role="img" aria-label={activeStep.title}>
          <rect x="8" y="8" width="664" height="209" rx="12" fill="#0A0F1A" stroke="#1E293B" />
          <text x="26" y="34" fill="#94A3B8" fontSize="11" fontFamily="monospace">
            FRONT-END ENGINEERING WORKFLOW · {topic.title.toUpperCase()}
          </text>
          {blocks.map((b, idx) => {
            const active = idx === stepIndex;
            return (
              <g key={b.title}>
                {idx < blocks.length - 1 && (
                  <line
                    x1={b.x + 134}
                    y1={108}
                    x2={blocks[idx + 1].x - 4}
                    y2={108}
                    stroke={idx < stepIndex ? accent.primary : '#334155'}
                    strokeWidth="2.5"
                    className={idx < stepIndex ? 'vlsi-flow-dash' : undefined}
                  />
                )}
                <rect
                  x={b.x}
                  y={60}
                  width="134"
                  height="96"
                  rx="10"
                  fill={active ? accent.soft : '#111827'}
                  stroke={active ? accent.primary : idx <= stepIndex ? '#475569' : '#1E293B'}
                  strokeWidth={active ? 2.2 : 1.2}
                />
                <text x={b.x + 67} y={96} textAnchor="middle" fill={active ? '#FFF' : '#CBD5E1'} fontSize="12" fontWeight="600">
                  {b.title}
                </text>
                <text x={b.x + 67} y={118} textAnchor="middle" fill={active ? accent.secondary : '#64748B'} fontSize="10" fontFamily="monospace">
                  {b.sub}
                </text>
                <rect x={b.x + 16} y={134} width="102" height="8" rx="4" fill="#0B0F17" />
                <rect
                  x={b.x + 16}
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
            SIGN-OFF TARGET: ZERO LINT · 100% COVERAGE · FORMAL PROVEN · CDC/RDC/UPF CLEAN
          </text>
        </svg>
      );
    }

    if (topic.sectionId === 'backend-implementation') {
      const stages = [
        { x: 30, title: 'Synthesis', sub: 'RTL → Std Cells' },
        { x: 192, title: 'DFT & Scan', sub: 'ATPG · MBIST' },
        { x: 354, title: 'Place & Route', sub: 'FP · CTS · Metal' },
        { x: 516, title: 'STA & DRC/LVS', sub: 'MMMC Sign-Off' },
      ];
      return (
        <svg viewBox="0 0 680 225" className="h-auto w-full" role="img" aria-label={activeStep.title}>
          <rect x="8" y="8" width="664" height="209" rx="12" fill="#0A0F1A" stroke="#1E293B" />
          <text x="26" y="34" fill="#94A3B8" fontSize="11" fontFamily="monospace">
            BACK-END IMPLEMENTATION PIPELINE · {topic.title.toUpperCase()}
          </text>
          {stages.map((s, idx) => {
            const active = idx === stepIndex;
            return (
              <g key={s.title}>
                {idx < stages.length - 1 && (
                  <line
                    x1={s.x + 134}
                    y1={110}
                    x2={stages[idx + 1].x - 4}
                    y2={110}
                    stroke={idx < stepIndex ? accent.primary : '#334155'}
                    strokeWidth="2.5"
                    className={idx < stepIndex ? 'vlsi-flow-dash' : undefined}
                  />
                )}
                <rect
                  x={s.x}
                  y={62}
                  width="134"
                  height="96"
                  rx="10"
                  fill={active ? accent.soft : '#111827'}
                  stroke={active ? accent.primary : idx <= stepIndex ? '#475569' : '#1E293B'}
                  strokeWidth={active ? 2.2 : 1.2}
                />
                <text x={s.x + 67} y={100} textAnchor="middle" fill={active ? '#FFF' : '#CBD5E1'} fontSize="12" fontWeight="600">
                  {s.title}
                </text>
                <text x={s.x + 67} y={122} textAnchor="middle" fill={active ? accent.secondary : '#64748B'} fontSize="10" fontFamily="monospace">
                  {s.sub}
                </text>
                <text x={s.x + 67} y={144} textAnchor="middle" fill="#64748B" fontSize="9" fontFamily="monospace">
                  {idx <= stepIndex ? 'CONVERGING' : 'NEXT'}
                </text>
              </g>
            );
          })}
          <rect x="30" y="174" width="620" height="28" rx="6" fill="#0F172A" stroke="#1E293B" />
          <text x="48" y="192" fill={accent.secondary} fontSize="10" fontFamily="monospace">
            DELIVERABLE: TIMING-CLEAN (WNS ≥ 0) · IR/EM SAFE · DRC &amp; LVS CLEAN GDSII
          </text>
        </svg>
      );
    }

    // Section 4: Specialized Silicon Domains (AMS, Memory, FPGA, Post-Silicon)
    const specNodes = [
      { x: 30, title: 'Analog / AMS', sub: 'PLL · ADC · SerDes' },
      { x: 192, title: 'Memory (SRAM)', sub: '6T · HBM · SenseAmp' },
      { x: 354, title: 'FPGA Proto', sub: 'LUT · Early OS Boot' },
      { x: 516, title: 'Post-Silicon', sub: 'EVB · ATE · Shmoo' },
    ];
    return (
      <svg viewBox="0 0 680 225" className="h-auto w-full" role="img" aria-label={activeStep.title}>
        <rect x="8" y="8" width="664" height="209" rx="12" fill="#0A0F1A" stroke="#1E293B" />
        <text x="26" y="34" fill="#94A3B8" fontSize="11" fontFamily="monospace">
          SPECIALIZED SEMICONDUCTOR DOMAINS · {topic.title.toUpperCase()}
        </text>
        {specNodes.map((n, idx) => {
          const active = idx === stepIndex;
          return (
            <g key={n.title}>
              {idx < specNodes.length - 1 && (
                <line
                  x1={n.x + 134}
                  y1={110}
                  x2={specNodes[idx + 1].x - 4}
                  y2={110}
                  stroke={idx < stepIndex ? accent.primary : '#334155'}
                  strokeWidth="2.5"
                  className={idx < stepIndex ? 'vlsi-flow-dash' : undefined}
                />
              )}
              <rect
                x={n.x}
                y={62}
                width="134"
                height="96"
                rx="10"
                fill={active ? accent.soft : '#111827'}
                stroke={active ? accent.primary : idx <= stepIndex ? '#475569' : '#1E293B'}
                strokeWidth={active ? 2.2 : 1.2}
              />
              <text x={n.x + 67} y={100} textAnchor="middle" fill={active ? '#FFF' : '#CBD5E1'} fontSize="12" fontWeight="600">
                {n.title}
              </text>
              <text x={n.x + 67} y={122} textAnchor="middle" fill={active ? accent.secondary : '#64748B'} fontSize="10" fontFamily="monospace">
                {n.sub}
              </text>
              <text x={n.x + 67} y={144} textAnchor="middle" fill="#64748B" fontSize="9" fontFamily="monospace">
                STEP 0{idx + 1}
              </text>
            </g>
          );
        })}
        <rect x="30" y="174" width="620" height="28" rx="6" fill="#0F172A" stroke="#1E293B" />
        <text x="48" y="192" fill={accent.secondary} fontSize="10" fontFamily="monospace">
          STEP {stepIndex + 1}/{totalSteps}: {activeStep.title.toUpperCase()}
        </text>
      </svg>
    );
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Animated Domain Workflow Visualizer
          </span>
          <h3 className="text-base font-semibold text-white">
            Step {stepIndex + 1} of {totalSteps}: {activeStep.title}
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrev}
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
            onClick={handleNext}
            aria-label="Next step"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-700 bg-[#0B0F17] text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay animation"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-700 bg-[#0B0F17] text-slate-400 transition-colors hover:border-slate-500 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-800/90 bg-[#0A0F1A]">
        {renderSectionSvg()}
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
