import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import type { VlsiCareerTopic } from '../../data/vlsiCareers/index.ts';

interface VlsiCareersMotionVisualProps {
  topic: VlsiCareerTopic;
}

const SECTION_THEMES = {
  'understanding-vlsi-careers': {
    stroke: '#fbbf24',
    softFill: 'rgba(251, 191, 36, 0.14)',
    textClass: 'text-amber-400',
    btnBg: 'bg-amber-500 text-slate-950 hover:bg-amber-400',
    dotBg: 'bg-amber-400',
    tags: ['Ecosystem', 'Design', 'Silicon', 'Impact'],
  },
  'digital-frontend-careers': {
    stroke: '#38bdf8',
    softFill: 'rgba(56, 189, 248, 0.14)',
    textClass: 'text-sky-400',
    btnBg: 'bg-sky-500 text-slate-950 hover:bg-sky-400',
    dotBg: 'bg-sky-400',
    tags: ['Spec / Arch', 'RTL / UVM', 'Debug / Proof', 'Sign-Off'],
  },
  'backend-implementation-careers': {
    stroke: '#34d399',
    softFill: 'rgba(16, 185, 129, 0.14)',
    textClass: 'text-emerald-400',
    btnBg: 'bg-emerald-500 text-slate-950 hover:bg-emerald-400',
    dotBg: 'bg-emerald-400',
    tags: ['Constraints', 'Physical Opt', 'Closure', 'Tape-Out'],
  },
  'specialist-careers': {
    stroke: '#a78bfa',
    softFill: 'rgba(167, 139, 250, 0.14)',
    textClass: 'text-violet-400',
    btnBg: 'bg-violet-500 text-slate-950 hover:bg-violet-400',
    dotBg: 'bg-violet-400',
    tags: ['Architecture', 'Physics / Sim', 'Hardware', 'Qualification'],
  },
  'career-prep-growth': {
    stroke: '#fb7185',
    softFill: 'rgba(251, 113, 133, 0.14)',
    textClass: 'text-rose-400',
    btnBg: 'bg-rose-500 text-slate-950 hover:bg-rose-400',
    dotBg: 'bg-rose-400',
    tags: ['Foundations', 'Portfolio', 'Interviews', 'Leadership'],
  },
} as const;

export const VlsiCareersMotionVisual: React.FC<VlsiCareersMotionVisualProps> = ({ topic }) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const steps = topic.visualSteps;
  const theme = SECTION_THEMES[topic.sectionId];

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    if (mq.matches) setIsPlaying(false);
    const handler = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) setIsPlaying(false);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(!reducedMotion);
  }, [topic.id, reducedMotion]);

  useEffect(() => {
    if (!isPlaying || steps.length <= 1) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % steps.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [isPlaying, steps.length]);

  const current = steps[stepIdx] ?? steps[0];
  const activeNode = current ? current.highlightNode : 0;

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className={`font-mono text-[11px] uppercase tracking-wider ${theme.textClass}`}>
            Animated Career &amp; Role Workflow
          </span>
          <h3 className="text-base font-semibold text-white">{topic.visualTitle}</h3>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((prev) => (prev - 1 + steps.length) % steps.length);
            }}
            aria-label="Previous step"
            className="cursor-pointer rounded-lg border border-slate-800 bg-[#0B0F17] p-1.5 text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${theme.btnBg}`}
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((prev) => (prev + 1) % steps.length);
            }}
            aria-label="Next step"
            className="cursor-pointer rounded-lg border border-slate-800 bg-[#0B0F17] p-1.5 text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setStepIdx(0);
              setIsPlaying(!reducedMotion);
            }}
            aria-label="Replay animation"
            className="cursor-pointer rounded-lg border border-slate-800 bg-[#0B0F17] p-1.5 text-slate-400 transition-colors hover:border-slate-600 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive SVG Career Flow */}
      <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#080C14] p-3">
        <svg
          viewBox="0 0 840 190"
          className="h-auto w-full"
          role="img"
          aria-label={`${topic.visualTitle} step ${stepIdx + 1} of ${steps.length}`}
        >
          <defs>
            <pattern id={`career-grid-${topic.id}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="rgba(148,163,184,0.06)"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="840" height="190" fill={`url(#career-grid-${topic.id})`} />

          {/* Connecting progression paths */}
          {[0, 1, 2].map((connIdx) => {
            const x1 = 178 + connIdx * 206;
            const x2 = 224 + connIdx * 206;
            const isLit = activeNode > connIdx;
            const isCurrentEdge = activeNode === connIdx + 1;
            return (
              <g key={connIdx}>
                <line
                  x1={x1}
                  y1={92}
                  x2={x2}
                  y2={92}
                  stroke={isLit ? theme.stroke : '#334155'}
                  strokeWidth={isCurrentEdge ? 3 : 2}
                  strokeDasharray={isCurrentEdge ? '6 4' : undefined}
                />
                <polygon
                  points={`${x2},92 ${x2 - 8},87 ${x2 - 8},97`}
                  fill={isLit ? theme.stroke : '#475569'}
                />
                {!reducedMotion && isCurrentEdge && (
                  <circle r="4" cy={92} fill={theme.stroke}>
                    <animate
                      attributeName="cx"
                      from={x1}
                      to={x2 - 4}
                      dur="1.1s"
                      repeatCount="indefinite"
                    />
                  </circle>
                )}
              </g>
            );
          })}

          {/* 4 Interactive Milestone Cards */}
          {steps.map((s, idx) => {
            const x = 18 + idx * 206;
            const isActive = idx === activeNode;
            const isPassed = idx < activeNode;
            return (
              <g
                key={s.title}
                className="cursor-pointer"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx(idx);
                }}
              >
                <rect
                  x={x}
                  y={36}
                  width={160}
                  height={112}
                  rx={12}
                  fill={isActive ? theme.softFill : '#0E1420'}
                  stroke={isActive ? theme.stroke : isPassed ? 'rgba(148,163,184,0.45)' : '#1e293b'}
                  strokeWidth={isActive ? 2 : 1.2}
                />
                <text
                  x={x + 14}
                  y={58}
                  fill={isActive ? theme.stroke : '#64748b'}
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {`0${idx + 1} · ${theme.tags[idx] ?? 'STEP'}`}
                </text>
                <foreignObject x={x + 12} y={66} width={136} height={74}>
                  <div className="flex h-full flex-col justify-between">
                    <div
                      className={`text-[12px] font-semibold leading-snug ${
                        isActive ? 'text-white' : 'text-slate-300'
                      }`}
                    >
                      {s.title}
                    </div>
                    <div className="font-mono text-[10px] text-slate-400">
                      {isActive ? 'IN FOCUS' : isPassed ? 'MILESTONE MET' : 'UP NEXT'}
                    </div>
                  </div>
                </foreignObject>
              </g>
            );
          })}

          <path
            d="M 716 148 L 716 172 L 98 172 L 98 148"
            fill="none"
            stroke="rgba(148,163,184,0.22)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <text
            x="420"
            y="168"
            textAnchor="middle"
            fill="#64748b"
            fontSize="10"
            fontFamily="monospace"
          >
            CONTINUOUS SILICON ITERATION · TAPE-OUT TO NEXT-GEN ARCHITECTURE
          </text>
        </svg>
      </div>

      {/* Caption & Step Selector */}
      <div className="mt-3 flex flex-col gap-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
            <span className={`font-semibold ${theme.textClass}`}>
              Step {stepIdx + 1} / {steps.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-white">{current?.title}</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">{current?.caption}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(idx);
              }}
              aria-label={`Jump to step ${idx + 1}`}
              className={`h-2.5 cursor-pointer rounded-full transition-all ${
                idx === stepIdx ? `w-7 ${theme.dotBg}` : 'w-2.5 bg-slate-700 hover:bg-slate-500'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
