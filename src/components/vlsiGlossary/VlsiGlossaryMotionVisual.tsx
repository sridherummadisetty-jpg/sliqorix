import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import type { VlsiGlossaryTopic } from '../../data/vlsiGlossary/index.ts';

interface VlsiGlossaryMotionVisualProps {
  topic: VlsiGlossaryTopic;
}

export const VlsiGlossaryMotionVisual: React.FC<VlsiGlossaryMotionVisualProps> = ({ topic }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setIsPlaying(false);
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    setActiveIndex(0);
  }, [topic.id]);

  useEffect(() => {
    if (!isPlaying || reducedMotion) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % topic.flowStages.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, [isPlaying, reducedMotion, topic.flowStages.length]);

  const stages = topic.flowStages;
  const activeStage = stages[activeIndex] ?? stages[0];

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-violet-400">
            Reference Architecture Flow
          </span>
          <h3 className="text-sm font-semibold text-white">
            How {topic.title.split(' ').slice(0, 5).join(' ')} Connects in Practice
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveIndex(0);
              setIsPlaying(false);
            }}
            aria-label="Reset flow stage"
            className="inline-flex cursor-pointer items-center rounded-lg border border-slate-700 bg-[#0B0F17] p-1.5 text-slate-400 transition-colors hover:border-slate-500 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Animated SVG Pipeline */}
      <div className="mt-4 overflow-x-auto rounded-lg border border-slate-800 bg-[#080C14] p-3">
        <svg
          viewBox="0 0 820 132"
          className="h-auto w-full min-w-[600px]"
          role="img"
          aria-label={`Four-stage engineering reference flow for ${topic.title}`}
        >
          <defs>
            <linearGradient id="glossaryFlowLine" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.35" />
              <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.55" />
            </linearGradient>
          </defs>

          {/* Connecting Track */}
          <line
            x1="100"
            y1="66"
            x2="720"
            y2="66"
            stroke="url(#glossaryFlowLine)"
            strokeWidth="2.5"
            strokeDasharray="6 6"
          />

          {/* Active Data Pulse */}
          {!reducedMotion && (
            <circle
              cx={100 + activeIndex * 206}
              cy="66"
              r="6"
              fill="#A78BFA"
              style={{ transition: 'cx 420ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
          )}

          {stages.map((stage, idx) => {
            const x = 16 + idx * 206;
            const isActive = idx === activeIndex;
            return (
              <g
                key={stage.label}
                onClick={() => {
                  setActiveIndex(idx);
                  setIsPlaying(false);
                }}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={x}
                  y="24"
                  width="174"
                  height="84"
                  rx="10"
                  fill={isActive ? '#171C2E' : '#0E1420'}
                  stroke={isActive ? '#8B5CF6' : '#1E293B'}
                  strokeWidth={isActive ? '2' : '1.2'}
                />
                <text
                  x={x + 14}
                  y="45"
                  fill={isActive ? '#C4B5FD' : '#64748B'}
                  fontSize="10"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  fontWeight="700"
                >
                  STAGE 0{idx + 1}
                </text>
                <text
                  x={x + 14}
                  y="68"
                  fill={isActive ? '#FFFFFF' : '#E2E8F0'}
                  fontSize="13"
                  fontFamily="system-ui, -apple-system, sans-serif"
                  fontWeight="700"
                >
                  {stage.label}
                </text>
                <text
                  x={x + 14}
                  y="90"
                  fill={isActive ? '#94A3B8' : '#64748B'}
                  fontSize="11"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {stage.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Active Stage Summary */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
        <div>
          <span className="font-mono font-semibold text-violet-300">
            Active Stage 0{activeIndex + 1}: {activeStage.label}
          </span>
          <span className="mx-2 text-slate-600">·</span>
          <span className="text-slate-400">{activeStage.sub}</span>
        </div>
        <span className="font-mono text-[11px] text-slate-500">
          Click any stage block to inspect
        </span>
      </div>
    </section>
  );
};
