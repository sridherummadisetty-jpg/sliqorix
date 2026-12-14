import React, { useState } from 'react';
import type { ParetoAnalysisResult, ParetoCandidatePoint } from '../../types/ppa.ts';

interface PpaParetoChartSvgProps {
  pareto: ParetoAnalysisResult;
  selectedRunId?: string | null;
  onSelectRun?: (runId: string) => void;
}

export const PpaParetoChartSvg: React.FC<PpaParetoChartSvgProps> = ({
  pareto,
  selectedRunId,
  onSelectRun,
}) => {
  const [hovered, setHovered] = useState<ParetoCandidatePoint | null>(null);
  const pts = pareto.includedCandidates;

  if (pts.length === 0) {
    return (
      <div className="h-[340px] flex items-center justify-center border border-[#1E2430] rounded-lg bg-[#0D1119] text-xs text-slate-400 px-6 text-center">
        No candidate runs have valid measurements for both {pareto.xLabel} and {pareto.yLabel}.
        Missing metrics are never fabricated.
      </div>
    );
  }

  const width = 680;
  const height = 340;
  const padL = 72;
  const padR = 32;
  const padT = 26;
  const padB = 54;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const xs = pts.map((p) => p.xValue);
  const ys = pts.map((p) => p.yValue);
  const rawMinX = Math.min(...xs);
  const rawMaxX = Math.max(...xs);
  const rawMinY = Math.min(...ys);
  const rawMaxY = Math.max(...ys);

  const marginX = (rawMaxX - rawMinX) * 0.14 || Math.max(1, rawMinX * 0.15);
  const marginY = (rawMaxY - rawMinY) * 0.16 || Math.max(0.5, rawMinY * 0.15);

  const minX = Math.max(0, rawMinX - marginX);
  const maxX = rawMaxX + marginX;
  const minY = Math.max(0, rawMinY - marginY);
  const maxY = rawMaxY + marginY;

  const scaleX = (x: number) => padL + ((x - minX) / (maxX - minX || 1)) * plotW;
  const scaleY = (y: number) => padT + plotH - ((y - minY) / (maxY - minY || 1)) * plotH;

  const optimalPts = pts
    .filter((p) => p.isParetoOptimal)
    .sort((a, b) => a.xValue - b.xValue);

  const polylinePoints = optimalPts
    .map((p) => `${scaleX(p.xValue).toFixed(1)},${scaleY(p.yValue).toFixed(1)}`)
    .join(' ');

  const ticks = 4;
  const xTicks = Array.from({ length: ticks + 1 }, (_, i) => minX + ((maxX - minX) * i) / ticks);
  const yTicks = Array.from({ length: ticks + 1 }, (_, i) => minY + ((maxY - minY) * i) / ticks);

  return (
    <div className="border border-[#1E2430] rounded-lg bg-[#0D1119] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#1A202C] text-[11px] text-slate-400">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rotate-45 bg-cyan-400" />
            Pareto-Optimal
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-full border-2 border-emerald-400" />
            Balanced Candidate
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-500" />
            Dominated
          </span>
        </div>
        <span className="font-mono text-slate-500">Lower-left is better (minimization)</span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`Pareto chart of ${pareto.xLabel} versus ${pareto.yLabel}`}
      >
        {/* Gridlines */}
        {xTicks.map((val, idx) => {
          const x = scaleX(val);
          return (
            <g key={`xg-${idx}`}>
              <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke="#1B2230" strokeWidth={1} />
              <text
                x={x}
                y={padT + plotH + 18}
                textAnchor="middle"
                fill="#94A3B8"
                fontSize={10}
                fontFamily="monospace"
              >
                {val.toFixed(val >= 100 ? 0 : 2)}
              </text>
            </g>
          );
        })}
        {yTicks.map((val, idx) => {
          const y = scaleY(val);
          return (
            <g key={`yg-${idx}`}>
              <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#1B2230" strokeWidth={1} />
              <text
                x={padL - 10}
                y={y + 3}
                textAnchor="end"
                fill="#94A3B8"
                fontSize={10}
                fontFamily="monospace"
              >
                {val.toFixed(val >= 100 ? 0 : 2)}
              </text>
            </g>
          );
        })}

        {/* Axes */}
        <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#334155" strokeWidth={1.2} />
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#334155" strokeWidth={1.2} />

        {/* Axis labels */}
        <text
          x={padL + plotW / 2}
          y={height - 10}
          textAnchor="middle"
          fill="#CBD5E1"
          fontSize={11}
          fontFamily="sans-serif"
        >
          {pareto.xLabel} ({pareto.xUnit})
        </text>
        <text
          x={18}
          y={padT + plotH / 2}
          textAnchor="middle"
          fill="#CBD5E1"
          fontSize={11}
          fontFamily="sans-serif"
          transform={`rotate(-90 18 ${padT + plotH / 2})`}
        >
          {pareto.yLabel} ({pareto.yUnit})
        </text>

        {/* Pareto frontier polyline */}
        {optimalPts.length >= 2 && (
          <polyline
            fill="none"
            stroke="#22D3EE"
            strokeWidth={1.75}
            strokeDasharray="5 3"
            points={polylinePoints}
          />
        )}

        {/* Candidate markers */}
        {pts.map((pt) => {
          const cx = scaleX(pt.xValue);
          const cy = scaleY(pt.yValue);
          const isBalanced = pt.runId === pareto.balancedCandidateId;
          const isSelected = pt.runId === selectedRunId;

          return (
            <g
              key={pt.runId}
              className="cursor-pointer"
              onMouseEnter={() => setHovered(pt)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSelectRun?.(pt.runId)}
            >
              {isBalanced && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={11}
                  fill="none"
                  stroke="#34D399"
                  strokeWidth={2}
                />
              )}
              {isSelected && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={14}
                  fill="none"
                  stroke="#F8FAFC"
                  strokeWidth={1.2}
                  strokeDasharray="2 2"
                />
              )}
              {pt.isParetoOptimal ? (
                <polygon
                  points={`${cx},${cy - 6.5} ${cx + 6.5},${cy} ${cx},${cy + 6.5} ${cx - 6.5},${cy}`}
                  fill="#22D3EE"
                  stroke="#083344"
                  strokeWidth={1.2}
                />
              ) : (
                <circle
                  cx={cx}
                  cy={cy}
                  r={5.5}
                  fill="#64748B"
                  stroke="#0F172A"
                  strokeWidth={1.2}
                />
              )}
              <text
                x={cx + 9}
                y={cy - 6}
                fill={pt.isParetoOptimal ? '#E2E8F0' : '#94A3B8'}
                fontSize={10}
                fontFamily="monospace"
              >
                {pt.runId}
              </text>
            </g>
          );
        })}
      </svg>

      {hovered ? (
        <div className="mt-2 pt-2 border-t border-[#1A202C] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className="text-slate-200">{hovered.label}</span>
          <span className="text-slate-400">
            {pareto.xLabel}: <span className="text-cyan-300">{hovered.xValue} {pareto.xUnit}</span>
            {' · '}
            {pareto.yLabel}: <span className="text-cyan-300">{hovered.yValue} {pareto.yUnit}</span>
            {' · '}
            <span className={hovered.isParetoOptimal ? 'text-emerald-400' : 'text-amber-300'}>
              {hovered.isParetoOptimal
                ? 'Pareto-Optimal'
                : `Dominated by ${hovered.dominatedByRunIds.join(', ')}`}
            </span>
          </span>
        </div>
      ) : (
        <div className="mt-2 pt-2 border-t border-[#1A202C] text-[11px] text-slate-500">
          Hover or click any design point to inspect exact metrics and dominance relationships.
        </div>
      )}
    </div>
  );
};
