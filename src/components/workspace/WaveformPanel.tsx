import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Eye,
  Maximize2,
  Search,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  categorizeVcdSignal,
  extractVectorBitChanges,
  formatVectorDisplay,
  getSignalValueAtTime,
  parseVcdContent,
  type ParsedVcdResult,
  type VcdChange,
  type VcdSignal,
  type VcdSignalGroupKey,
} from '../../utils/vcdParser.ts';
import { EmptyState } from '../ui/EmptyState.tsx';

interface WaveformPanelProps {
  externalVcdContent?: string | null;
  externalVcdName?: string | null;
  onClearExternalVcd?: () => void;
  selectedSignalPath?: string | null;
  onSelectSignal?: (sig: VcdSignal, valueAtCursor: string) => void;
  onCursorTimeChange?: (time: number, snapshot: Record<string, string>) => void;
  portDirections?: Record<string, 'input' | 'output' | 'inout'>;
}

const GROUP_LABELS: { key: VcdSignalGroupKey; label: string }[] = [
  { key: 'clocks', label: 'Clocks & Resets' },
  { key: 'inputs', label: 'Inputs' },
  { key: 'outputs', label: 'Outputs' },
  { key: 'internal', label: 'Internal / Sub-Modules' },
];

function renderScalarSegments(
  changes: VcdChange[],
  maxTime: number,
  widthPx: number,
) {
  if (changes.length === 0) {
    return (
      <line x1="0" y1="14" x2={widthPx} y2="14" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="3 2" />
    );
  }

  const mapY = (v: string) => (v === '1' ? 5 : v === '0' ? 23 : 14);
  const elements: React.ReactNode[] = [];

  for (let i = 0; i < changes.length; i++) {
    const chg = changes[i];
    const nextTime = i + 1 < changes.length ? changes[i + 1].time : maxTime;
    const x1 = (chg.time / maxTime) * widthPx;
    const x2 = Math.max(x1 + 1, (nextTime / maxTime) * widthPx);
    const val = chg.value.toLowerCase();
    const y = mapY(val);

    const stroke =
      val === 'x' ? '#F59E0B' : val === 'z' ? '#A78BFA' : '#38BDF8';

    if (val === 'x') {
      elements.push(
        <rect
          key={`seg-${i}`}
          x={x1}
          y={6}
          width={Math.max(2, x2 - x1)}
          height={16}
          fill="rgba(245, 158, 11, 0.16)"
          stroke="#F59E0B"
          strokeWidth="1"
        />,
      );
    } else if (val === 'z') {
      elements.push(
        <line
          key={`seg-${i}`}
          x1={x1}
          y1={14}
          x2={x2}
          y2={14}
          stroke="#A78BFA"
          strokeWidth="1.6"
          strokeDasharray="4 2"
        />,
      );
    } else {
      elements.push(
        <line
          key={`seg-${i}`}
          x1={x1}
          y1={y}
          x2={x2}
          y2={y}
          stroke={stroke}
          strokeWidth="1.75"
        />,
      );
    }

    if (i > 0) {
      const prevY = mapY(changes[i - 1].value.toLowerCase());
      elements.push(
        <line
          key={`edge-${i}`}
          x1={x1}
          y1={prevY}
          x2={x1}
          y2={y}
          stroke="#38BDF8"
          strokeWidth="1.4"
        />,
      );
    }
  }

  return elements;
}

export const WaveformPanel: React.FC<WaveformPanelProps> = ({
  externalVcdContent,
  externalVcdName,
  onClearExternalVcd,
  selectedSignalPath,
  onSelectSignal,
  onCursorTimeChange,
  portDirections,
}) => {
  const [uploadedTrace, setUploadedTrace] = useState<{
    fileName: string;
    parsed: ParsedVcdResult;
  } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [cursorTime, setCursorTime] = useState(0);
  const [refMarkerTime, setRefMarkerTime] = useState<number | null>(null);
  const [signalFilter, setSignalFilter] = useState('');
  const [groupByCategory, setGroupByCategory] = useState(true);
  const [hiddenPaths, setHiddenPaths] = useState<Set<string>>(new Set());
  const [expandedBuses, setExpandedBuses] = useState<Set<string>>(new Set());
  const [showSignalManager, setShowSignalManager] = useState(false);

  useEffect(() => {
    if (externalVcdContent) {
      setUploadedTrace(null);
      setCursorTime(0);
      setRefMarkerTime(null);
      setHiddenPaths(new Set());
    }
  }, [externalVcdContent]);

  const activeTrace = useMemo(() => {
    if (uploadedTrace) return uploadedTrace;
    if (externalVcdContent) {
      return {
        fileName: externalVcdName || 'simulation.vcd',
        parsed: parseVcdContent(externalVcdContent),
      };
    }
    return null;
  }, [uploadedTrace, externalVcdContent, externalVcdName]);

  useEffect(() => {
    if (!activeTrace?.parsed.valid || !onCursorTimeChange) return;
    const clamped = Math.max(0, Math.min(activeTrace.parsed.maxTime, cursorTime));
    const snapshot: Record<string, string> = {};
    for (const sig of activeTrace.parsed.signals) {
      const val = getSignalValueAtTime(sig, clamped);
      snapshot[sig.name] = formatVectorDisplay(val, sig.width);
    }
    onCursorTimeChange(clamped, snapshot);
  }, [activeTrace, cursorTime, onCursorTimeChange]);

  const handleVcdUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseVcdContent(text);
    setUploadedTrace({ fileName: file.name, parsed });
    setCursorTime(0);
    setRefMarkerTime(null);
    setHiddenPaths(new Set());
  };

  if (!activeTrace) {
    return (
      <div className="space-y-3 p-3">
        <EmptyState
          title="No VCD simulation waveform loaded"
          description="Waveforms appear automatically when Icarus Verilog (iverilog + vvp) finishes a simulation, or you can open an authentic .vcd dump file from your computer."
        />
        <div className="flex justify-center">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-[#131720] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-blue-500/50">
            <Upload className="h-3.5 w-3.5 text-sky-400" />
            <span>Open Real .vcd File</span>
            <input
              type="file"
              accept=".vcd"
              onChange={(e) => void handleVcdUpload(e)}
              className="hidden"
            />
          </label>
        </div>
      </div>
    );
  }

  if (!activeTrace.parsed.valid) {
    return (
      <div className="space-y-3 rounded-lg border border-rose-500/30 bg-rose-950/20 p-4 text-xs">
        <p className="font-semibold text-rose-300">Failed to parse {activeTrace.fileName}</p>
        <p className="text-slate-300">{activeTrace.parsed.error}</p>
        <button
          type="button"
          onClick={() => {
            setUploadedTrace(null);
            onClearExternalVcd?.();
          }}
          className="cursor-pointer rounded border border-slate-700 px-3 py-1 text-slate-200 hover:bg-slate-800"
        >
          Dismiss
        </button>
      </div>
    );
  }

  const { signals, maxTime, timescale } = activeTrace.parsed;

  const visibleSignals = signals.filter((sig) => {
    if (hiddenPaths.has(sig.fullPath)) return false;
    const q = signalFilter.trim().toLowerCase();
    if (!q) return true;
    return sig.name.toLowerCase().includes(q) || sig.fullPath.toLowerCase().includes(q);
  });

  const groupedSections: { key: string; label: string; items: VcdSignal[] }[] = groupByCategory
    ? GROUP_LABELS.map((grp) => ({
        key: grp.key,
        label: grp.label,
        items: visibleSignals.filter(
          (s) => categorizeVcdSignal(s, portDirections) === grp.key,
        ),
      })).filter((g) => g.items.length > 0)
    : [{ key: 'all', label: 'All Signals', items: visibleSignals }];

  const canvasWidth = Math.round(640 * zoom);
  const clampedCursor = Math.max(0, Math.min(maxTime, cursorTime));
  const cursorX = (clampedCursor / maxTime) * canvasWidth;
  const delta = refMarkerTime !== null ? clampedCursor - refMarkerTime : null;

  const toggleVisibility = (fullPath: string) => {
    setHiddenPaths((prev) => {
      const next = new Set(prev);
      if (next.has(fullPath)) next.delete(fullPath);
      else next.add(fullPath);
      return next;
    });
  };

  const toggleBusExpand = (fullPath: string) => {
    setExpandedBuses((prev) => {
      const next = new Set(prev);
      if (next.has(fullPath)) next.delete(fullPath);
      else next.add(fullPath);
      return next;
    });
  };

  return (
    <div className="space-y-2.5 text-xs">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-slate-200">{activeTrace.fileName}</span>
          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
            {visibleSignals.length}/{signals.length} signals · 0–{maxTime} ({timescale})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2 top-1.5 h-3 w-3 text-slate-500" />
            <input
              type="text"
              value={signalFilter}
              onChange={(e) => setSignalFilter(e.target.value)}
              placeholder="Filter signals..."
              className="w-32 rounded border border-slate-800 bg-[#0B0E14] py-1 pl-7 pr-2 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowSignalManager((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-1 text-[11px] whitespace-nowrap ${
              showSignalManager
                ? 'border-blue-500/50 bg-blue-600/20 text-sky-300'
                : 'border-slate-800 bg-[#0B0E14] text-slate-300 hover:border-slate-700'
            }`}
          >
            <Eye className="h-3 w-3" />
            <span>Signals ({visibleSignals.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setGroupByCategory((v) => !v)}
            className="cursor-pointer rounded border border-slate-800 bg-[#0B0E14] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-700 whitespace-nowrap"
          >
            {groupByCategory ? 'Grouped' : 'Flat List'}
          </button>

          <button
            type="button"
            onClick={() => setRefMarkerTime(clampedCursor)}
            className="cursor-pointer rounded border border-slate-800 bg-[#0B0E14] px-2 py-1 font-mono text-[11px] text-sky-300 hover:border-slate-700 whitespace-nowrap"
          >
            Pin M1 ({clampedCursor})
          </button>

          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
            aria-label="Zoom out waveform"
            className="cursor-pointer rounded border border-slate-800 bg-[#0B0E14] p-1 text-slate-400 hover:text-slate-100"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
            aria-label="Zoom in waveform"
            className="cursor-pointer rounded border border-slate-800 bg-[#0B0E14] p-1 text-slate-400 hover:text-slate-100"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Reset waveform zoom"
            className="cursor-pointer rounded border border-slate-800 bg-[#0B0E14] p-1 text-slate-400 hover:text-slate-100"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>

          <label className="cursor-pointer rounded border border-slate-800 bg-[#0B0E14] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-700 whitespace-nowrap">
            <span>Open .vcd</span>
            <input
              type="file"
              accept=".vcd"
              onChange={(e) => void handleVcdUpload(e)}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => {
              setUploadedTrace(null);
              onClearExternalVcd?.();
            }}
            className="cursor-pointer text-[11px] text-slate-400 underline hover:text-slate-200 whitespace-nowrap"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Signal Add/Remove Manager */}
      {showSignalManager && (
        <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-2.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-300">
              Add / Remove Signals from Waveform
            </span>
            <div className="flex items-center gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => setHiddenPaths(new Set())}
                className="cursor-pointer text-sky-400 hover:underline"
              >
                Show All
              </button>
              <button
                type="button"
                onClick={() =>
                  setHiddenPaths(
                    new Set(
                      signals.filter((s) => s.scope.includes('.')).map((s) => s.fullPath),
                    ),
                  )
                }
                className="cursor-pointer text-slate-400 hover:underline"
              >
                Top Scope Only
              </button>
            </div>
          </div>
          <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
            {signals.map((sig) => {
              const visible = !hiddenPaths.has(sig.fullPath);
              return (
                <button
                  key={sig.fullPath}
                  type="button"
                  onClick={() => toggleVisibility(sig.fullPath)}
                  className={`cursor-pointer rounded border px-2 py-0.5 font-mono text-[10px] transition-colors ${
                    visible
                      ? 'border-blue-500/40 bg-blue-600/15 text-sky-200'
                      : 'border-slate-800 bg-[#131720] text-slate-500'
                  }`}
                >
                  {visible ? '✓ ' : '+ '}
                  {sig.fullPath}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Cursor Scrubber */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-800/80 bg-[#0B0E14] px-3 py-1.5 text-[11px]">
        <span className="font-mono text-slate-400">
          Cursor t = <strong className="text-sky-300 tabular-nums">{clampedCursor}</strong>
        </span>
        <input
          type="range"
          min={0}
          max={maxTime}
          step={1}
          value={clampedCursor}
          onChange={(e) => setCursorTime(Number(e.target.value))}
          aria-label="Waveform time cursor"
          className="h-1.5 flex-1 cursor-pointer accent-sky-400"
        />
        {delta !== null && (
          <span className="font-mono text-amber-300 tabular-nums">
            Δt from M1 ({refMarkerTime}): {delta >= 0 ? `+${delta}` : delta}
          </span>
        )}
      </div>

      {/* Signals Grid */}
      <div className="overflow-x-auto rounded-lg border border-slate-800 bg-[#0B0E14] p-2.5">
        <div className="space-y-2.5" style={{ minWidth: `${canvasWidth + 240}px` }}>
          {groupedSections.map((group) => (
            <div key={group.key} className="space-y-1">
              {groupByCategory && (
                <div className="border-b border-slate-800/80 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {group.label} ({group.items.length})
                </div>
              )}

              {group.items.map((sig) => {
                const valAtCursor = getSignalValueAtTime(sig, clampedCursor);
                const displayVal = formatVectorDisplay(valAtCursor, sig.width);
                const isSelected =
                  selectedSignalPath === sig.fullPath || selectedSignalPath === sig.name;
                const isExpanded = sig.width > 1 && expandedBuses.has(sig.fullPath);

                return (
                  <React.Fragment key={sig.fullPath}>
                    <div
                      onClick={() => onSelectSignal?.(sig, displayVal)}
                      className={`flex cursor-pointer items-center gap-2 rounded px-1 py-0.5 transition-colors ${
                        isSelected
                          ? 'bg-blue-600/15 ring-1 ring-sky-400/40'
                          : 'hover:bg-slate-800/40'
                      }`}
                    >
                      <div
                        className="flex w-44 shrink-0 items-center gap-1 font-mono text-[11px] text-slate-300"
                        title={sig.fullPath}
                      >
                        {sig.width > 1 ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleBusExpand(sig.fullPath);
                            }}
                            aria-label={`Toggle bits for ${sig.name}`}
                            className="cursor-pointer rounded p-0.5 text-slate-400 hover:bg-slate-700 hover:text-white"
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-3 w-3" />
                            ) : (
                              <ChevronRight className="h-3 w-3" />
                            )}
                          </button>
                        ) : (
                          <span className="inline-block w-4 shrink-0" />
                        )}
                        <span className="truncate">
                          {sig.scope.includes('.') ? `${sig.scope}.${sig.name}` : sig.name}
                          {sig.width > 1 ? ` [${sig.width - 1}:0]` : ''}
                        </span>
                      </div>

                      <div className="w-16 shrink-0 truncate text-right font-mono text-[11px] font-semibold text-sky-300 tabular-nums">
                        {displayVal}
                      </div>

                      <svg
                        width={canvasWidth}
                        height={28}
                        viewBox={`0 0 ${canvasWidth} 28`}
                        className="shrink-0 cursor-crosshair rounded bg-[#080B10]"
                        onClick={(e) => {
                          e.stopPropagation();
                          const rect = e.currentTarget.getBoundingClientRect();
                          const relX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
                          const clickedTime = Math.round((relX / rect.width) * maxTime);
                          setCursorTime(clickedTime);
                          onSelectSignal?.(sig, displayVal);
                        }}
                      >
                        {sig.width === 1 ? (
                          renderScalarSegments(sig.changes, maxTime, canvasWidth)
                        ) : (
                          sig.changes.map((chg, idx) => {
                            const nextTime =
                              idx + 1 < sig.changes.length ? sig.changes[idx + 1].time : maxTime;
                            const x1 = (chg.time / maxTime) * canvasWidth;
                            const x2 = Math.max(x1 + 2, (nextTime / maxTime) * canvasWidth);
                            const segWidth = x2 - x1;
                            const lower = chg.value.toLowerCase();
                            const hasX = lower.includes('x');
                            const hasZ = lower.includes('z');
                            const label = formatVectorDisplay(chg.value, sig.width);
                            return (
                              <g key={`${chg.time}-${idx}`}>
                                <rect
                                  x={x1}
                                  y={4}
                                  width={segWidth}
                                  height={20}
                                  rx={3}
                                  fill={
                                    hasX
                                      ? 'rgba(245, 158, 11, 0.14)'
                                      : hasZ
                                        ? 'rgba(167, 139, 250, 0.14)'
                                        : '#0F172A'
                                  }
                                  stroke={hasX ? '#F59E0B' : hasZ ? '#A78BFA' : '#3B82F6'}
                                  strokeWidth="1.25"
                                />
                                {segWidth > 28 && (
                                  <text
                                    x={x1 + segWidth / 2}
                                    y={17}
                                    textAnchor="middle"
                                    fill="#E2E8F0"
                                    fontSize="9.5"
                                    fontFamily="JetBrains Mono, monospace"
                                  >
                                    {label}
                                  </text>
                                )}
                              </g>
                            );
                          })
                        )}

                        {refMarkerTime !== null && (
                          <line
                            x1={(refMarkerTime / maxTime) * canvasWidth}
                            y1="0"
                            x2={(refMarkerTime / maxTime) * canvasWidth}
                            y2="28"
                            stroke="#F59E0B"
                            strokeWidth="1"
                            strokeDasharray="2 2"
                          />
                        )}
                        <line
                          x1={cursorX}
                          y1="0"
                          x2={cursorX}
                          y2="28"
                          stroke="#F43F5E"
                          strokeWidth="1.25"
                        />
                      </svg>
                    </div>

                    {/* Expanded individual bus bit traces */}
                    {isExpanded &&
                      Array.from({ length: sig.width }).map((_, idx) => {
                        const bitIndex = sig.width - 1 - idx;
                        const bitChanges = extractVectorBitChanges(sig, bitIndex);
                        const bitVal =
                          bitChanges.length > 0
                            ? bitChanges.reduce(
                                (acc, c) => (c.time <= clampedCursor ? c.value : acc),
                                bitChanges[0].value,
                              )
                            : 'x';
                        return (
                          <div
                            key={`${sig.fullPath}-bit-${bitIndex}`}
                            className="flex items-center gap-2 pl-4 opacity-90"
                          >
                            <div className="w-40 shrink-0 truncate font-mono text-[10px] text-slate-400">
                              └ {sig.name}[{bitIndex}]
                            </div>
                            <div className="w-16 shrink-0 text-right font-mono text-[10px] text-slate-300 tabular-nums">
                              {bitVal}
                            </div>
                            <svg
                              width={canvasWidth}
                              height={24}
                              viewBox={`0 0 ${canvasWidth} 28`}
                              className="shrink-0 rounded bg-[#07090D]"
                            >
                              {renderScalarSegments(bitChanges, maxTime, canvasWidth)}
                              <line
                                x1={cursorX}
                                y1="0"
                                x2={cursorX}
                                y2="28"
                                stroke="#F43F5E"
                                strokeWidth="1"
                              />
                            </svg>
                          </div>
                        );
                      })}
                  </React.Fragment>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
