import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  Eye,
  FileCode2,
  Filter,
  GitBranch,
  Maximize2,
  Search,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { EdaCapabilitiesResponse } from '../types/platform.ts';
import type { ActiveWorkspaceProject } from '../utils/hdlProjectSerialization.ts';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';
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
} from '../utils/vcdParser.ts';
import { EmptyState } from '../components/ui/EmptyState.tsx';

interface WaveformViewerPageProps {
  project: ActiveWorkspaceProject;
  edaCapabilities: EdaCapabilitiesResponse | null;
  onNavigate: (path: string) => void;
  externalVcdContent?: string | null;
  externalVcdName?: string | null;
}

const GROUP_LABELS: { key: VcdSignalGroupKey; label: string }[] = [
  { key: 'clocks', label: 'Clocks & Resets' },
  { key: 'inputs', label: 'Inputs' },
  { key: 'outputs', label: 'Outputs' },
  { key: 'internal', label: 'Internal / Sub-Modules' },
];

function renderScalarSegments(changes: VcdChange[], maxTime: number, widthPx: number) {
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
    const x1 = maxTime > 0 ? (chg.time / maxTime) * widthPx : 0;
    const x2 = maxTime > 0 ? Math.max(x1 + 1, (nextTime / maxTime) * widthPx) : widthPx;
    const val = chg.value.toLowerCase();
    const y = mapY(val);

    const stroke = val === 'x' ? '#F59E0B' : val === 'z' ? '#A78BFA' : '#38BDF8';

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

export const WaveformViewerPage: React.FC<WaveformViewerPageProps> = ({
  edaCapabilities,
  onNavigate,
  externalVcdContent,
  externalVcdName,
}) => {
  const [traceData, setTraceData] = useState<{
    fileName: string;
    parsed: ParsedVcdResult;
  } | null>(() => {
    if (externalVcdContent) {
      return {
        fileName: externalVcdName || 'simulation.vcd',
        parsed: parseVcdContent(externalVcdContent),
      };
    }
    return null;
  });

  const [zoom, setZoom] = useState(1);
  const [cursorTime, setCursorTime] = useState(0);
  const [refMarkerTime, setRefMarkerTime] = useState<number | null>(null);
  const [signalFilter, setSignalFilter] = useState('');
  const [groupByCategory, setGroupByCategory] = useState(true);
  const [hiddenPaths, setHiddenPaths] = useState<Set<string>>(new Set());
  const [expandedBuses, setExpandedBuses] = useState<Set<string>>(new Set());
  const [selectedSignal, setSelectedSignal] = useState<VcdSignal | null>(null);
  const [valueDisplayFormat, setValueDisplayFormat] = useState<'hex' | 'bin' | 'dec'>('hex');

  const handleVcdUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseVcdContent(text);
    setTraceData({ fileName: file.name, parsed });
    setCursorTime(0);
    setRefMarkerTime(null);
    if (parsed.valid && parsed.signals.length > 0) {
      setSelectedSignal(parsed.signals[0]);
    }
  };

  const activeParsed = traceData?.parsed ?? null;

  const visibleSignals = useMemo(() => {
    if (!activeParsed || !activeParsed.valid) return [];
    return activeParsed.signals.filter((sig) => {
      if (hiddenPaths.has(sig.fullPath)) return false;
      const q = signalFilter.trim().toLowerCase();
      if (!q) return true;
      return sig.name.toLowerCase().includes(q) || sig.fullPath.toLowerCase().includes(q);
    });
  }, [activeParsed, hiddenPaths, signalFilter]);

  const groupedSections = useMemo(() => {
    if (groupByCategory) {
      return GROUP_LABELS.map((grp) => ({
        key: grp.key,
        label: grp.label,
        items: visibleSignals.filter((s) => categorizeVcdSignal(s) === grp.key),
      })).filter((g) => g.items.length > 0);
    }
    return [{ key: 'all', label: 'All Signals', items: visibleSignals }];
  }, [groupByCategory, visibleSignals]);

  const canvasWidth = Math.round(760 * zoom);
  const maxTime = activeParsed?.maxTime ?? 100;
  const clampedCursor = Math.max(0, Math.min(maxTime, cursorTime));
  const cursorX = maxTime > 0 ? (clampedCursor / maxTime) * canvasWidth : 0;
  const delta = refMarkerTime !== null ? clampedCursor - refMarkerTime : null;

  const currentSelectedValue = selectedSignal
    ? getSignalValueAtTime(selectedSignal, clampedCursor)
    : '0';

  const formatVal = (val: string, width: number) => {
    if (valueDisplayFormat === 'hex') return formatVectorDisplay(val, width);
    if (valueDisplayFormat === 'bin') return `b${val.toLowerCase()}`;
    const lower = val.toLowerCase();
    if (/^[01]+$/.test(lower)) {
      const dec = Number.parseInt(lower, 2);
      return Number.isNaN(dec) ? val : dec.toString(10);
    }
    return val;
  };

  const toggleVisibility = (fullPath: string) => {
    setHiddenPaths((prev) => {
      const next = new Set(prev);
      if (next.has(fullPath)) next.delete(fullPath);
      else next.add(fullPath);
      return next;
    });
  };

  const jumpToPreviousTransition = () => {
    if (!selectedSignal || selectedSignal.changes.length === 0) return;
    const prev = [...selectedSignal.changes].reverse().find((c) => c.time < clampedCursor);
    if (prev) setCursorTime(prev.time);
  };

  const jumpToNextTransition = () => {
    if (!selectedSignal || selectedSignal.changes.length === 0) return;
    const nxt = selectedSignal.changes.find((c) => c.time > clampedCursor);
    if (nxt) setCursorTime(nxt.time);
  };

  const handleExportCsv = () => {
    if (!activeParsed) return;
    const rows = ['Time,' + activeParsed.signals.map((s) => s.fullPath).join(',')];
    for (const t of activeParsed.timestamps) {
      const vals = activeParsed.signals.map((s) => getSignalValueAtTime(s, t));
      rows.push(`${t},` + vals.join(','));
    }
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${traceData?.fileName || 'simulation'}_signals.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col overflow-hidden bg-[#0B0E14] text-slate-100">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#131720] px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 shrink-0 text-sky-400" />
            <h1 className="font-display text-sm font-bold text-white whitespace-nowrap">
              Interactive VCD Waveform Viewer
            </h1>
          </div>

          <StatusIndicator
            kind={activeParsed?.valid ? 'ready' : 'warning'}
            label={activeParsed?.valid ? `VCD Active (${traceData?.fileName})` : 'No VCD Loaded'}
          />

          {activeParsed && (
            <span className="font-mono text-[11px] text-slate-400">
              Timescale: <strong className="text-sky-300">{activeParsed.timescale}</strong> · Duration: 0–{activeParsed.maxTime}
            </span>
          )}
        </div>

        {/* Toolbar Actions */}
        <div className="flex flex-wrap items-center gap-1.5">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-sky-500/40 bg-sky-950/30 px-2.5 py-1 text-xs font-semibold text-sky-200 hover:bg-sky-950/50 whitespace-nowrap">
            <Upload className="h-3.5 w-3.5 text-sky-300" />
            <span>Load VCD</span>
            <input
              type="file"
              accept=".vcd"
              onChange={(e) => void handleVcdUpload(e)}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={jumpToPreviousTransition}
            disabled={!selectedSignal}
            className="cursor-pointer rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white disabled:opacity-50 whitespace-nowrap"
          >
            ← Prev Edge
          </button>

          <button
            type="button"
            onClick={jumpToNextTransition}
            disabled={!selectedSignal}
            className="cursor-pointer rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white disabled:opacity-50 whitespace-nowrap"
          >
            Next Edge →
          </button>

          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
            aria-label="Zoom out"
            className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] p-1 text-slate-400 hover:text-white"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="font-mono text-[11px] text-slate-300 tabular-nums">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
            aria-label="Zoom in"
            className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] p-1 text-slate-400 hover:text-white"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Fit to window"
            className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] p-1 text-slate-400 hover:text-white"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!activeParsed}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/simulation/hdl-simulator')}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white whitespace-nowrap"
          >
            <span>Back to Simulation</span>
          </button>
        </div>
      </div>

      {!activeParsed || !activeParsed.valid ? (
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="max-w-md space-y-4 rounded-xl border border-slate-800 bg-[#11151E] p-6 text-center">
            <EmptyState
              title="No VCD Simulation Trace Loaded"
              description="Run a testbench simulation in the HDL Simulation Engine to capture genuine VCD traces, or load a VCD file from disk."
            />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500">
              <Upload className="h-4 w-4" />
              <span>Load .vcd Waveform File</span>
              <input
                type="file"
                accept=".vcd"
                onChange={(e) => void handleVcdUpload(e)}
                className="hidden"
              />
            </label>
          </div>
        </div>
      ) : (
        /* 4-Zone Layout: Left Signal Explorer, Center Waveform Canvas, Right Properties, Bottom Metadata */
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Left Panel: Signal Explorer */}
          <aside className="w-72 shrink-0 flex-col border-r border-slate-800/80 bg-[#11151E] flex">
            <div className="border-b border-slate-800/80 px-3 py-2 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-display text-xs font-semibold text-white">Signal Explorer</span>
                <span className="rounded bg-blue-600/20 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                  {visibleSignals.length} signals
                </span>
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute left-2 top-2 h-3.5 w-3.5 text-slate-500" />
                <input
                  type="text"
                  value={signalFilter}
                  onChange={(e) => setSignalFilter(e.target.value)}
                  placeholder="Search signals..."
                  className="w-full rounded-md border border-slate-800 bg-[#0B0E14] py-1 pl-7 pr-2 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-2.5 text-xs">
              <div className="flex items-center justify-between px-1 text-[10px] text-slate-400">
                <button
                  type="button"
                  onClick={() => setGroupByCategory((v) => !v)}
                  className="cursor-pointer text-sky-400 hover:underline"
                >
                  {groupByCategory ? 'Switch to Flat List' : 'Switch to Grouped'}
                </button>
                <button
                  type="button"
                  onClick={() => setHiddenPaths(new Set())}
                  className="cursor-pointer text-slate-400 hover:underline"
                >
                  Show All
                </button>
              </div>

              {groupedSections.map((group) => (
                <div key={group.key} className="space-y-1">
                  {groupByCategory && (
                    <div className="px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      {group.label} ({group.items.length})
                    </div>
                  )}
                  <div className="space-y-0.5">
                    {group.items.map((sig) => {
                      const isSelected = selectedSignal?.fullPath === sig.fullPath;
                      return (
                        <button
                          key={sig.fullPath}
                          type="button"
                          onClick={() => setSelectedSignal(sig)}
                          className={`flex w-full cursor-pointer items-center justify-between rounded px-2 py-1.5 text-left font-mono text-xs ${
                            isSelected
                              ? 'bg-blue-600/25 text-sky-300 font-semibold ring-1 ring-sky-400/40'
                              : 'text-slate-300 hover:bg-slate-800/60'
                          }`}
                        >
                          <span className="truncate">{sig.name}</span>
                          <span className="text-[10px] text-slate-500">
                            {sig.width > 1 ? `[${sig.width - 1}:0]` : 'scalar'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* Center Panel: Waveform Canvas & Time Cursor */}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#080B10]">
            {/* Time Cursor & Scrubber Bar */}
            <div className="flex flex-wrap items-center gap-3 border-b border-slate-800/80 bg-[#11151E] px-3 py-2 text-xs">
              <span className="font-mono text-slate-300">
                Time Cursor: <strong className="text-sky-300 tabular-nums">{clampedCursor}</strong> {activeParsed.timescale}
              </span>
              <input
                type="range"
                min={0}
                max={maxTime}
                step={1}
                value={clampedCursor}
                onChange={(e) => setCursorTime(Number(e.target.value))}
                aria-label="Simulation time cursor"
                className="h-1.5 flex-1 cursor-pointer accent-sky-400"
              />
              <button
                type="button"
                onClick={() => setRefMarkerTime(clampedCursor)}
                className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] px-2 py-0.5 font-mono text-[11px] text-amber-300 hover:border-slate-600"
              >
                Set M1 ({clampedCursor})
              </button>
              {delta !== null && (
                <span className="font-mono text-amber-400 tabular-nums">
                  Δt: {delta >= 0 ? `+${delta}` : delta} {activeParsed.timescale}
                </span>
              )}
            </div>

            {/* Traces Canvas */}
            <div className="min-h-0 flex-1 overflow-auto p-3">
              <div className="space-y-3" style={{ minWidth: `${canvasWidth + 240}px` }}>
                {visibleSignals.map((sig) => {
                  const valAtCursor = getSignalValueAtTime(sig, clampedCursor);
                  const displayVal = formatVal(valAtCursor, sig.width);
                  const isSelected = selectedSignal?.fullPath === sig.fullPath;
                  const isExpanded = sig.width > 1 && expandedBuses.has(sig.fullPath);

                  return (
                    <div
                      key={sig.fullPath}
                      onClick={() => setSelectedSignal(sig)}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border px-2.5 py-1.5 transition-colors ${
                        isSelected
                          ? 'border-sky-500/50 bg-blue-600/15'
                          : 'border-slate-800/60 bg-[#11151E] hover:border-slate-700'
                      }`}
                    >
                      <div className="w-48 shrink-0 flex items-center justify-between font-mono text-xs">
                        <span className="truncate text-slate-200 font-semibold" title={sig.fullPath}>
                          {sig.name}
                        </span>
                        <span className="text-[10px] text-slate-400 tabular-nums">
                          {sig.width > 1 ? `${sig.width}b` : '1b'}
                        </span>
                      </div>

                      <div className="w-20 shrink-0 truncate text-right font-mono text-xs font-bold text-sky-300 tabular-nums">
                        {displayVal}
                      </div>

                      <svg
                        width={canvasWidth}
                        height={32}
                        viewBox={`0 0 ${canvasWidth} 32`}
                        className="shrink-0 cursor-crosshair rounded bg-[#07090D]"
                        onClick={(e) => {
                          e.stopPropagation();
                          const rect = e.currentTarget.getBoundingClientRect();
                          const relX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
                          const clickedTime = Math.round((relX / rect.width) * maxTime);
                          setCursorTime(clickedTime);
                          setSelectedSignal(sig);
                        }}
                      >
                        {sig.width === 1 ? (
                          renderScalarSegments(sig.changes, maxTime, canvasWidth)
                        ) : (
                          sig.changes.map((chg, idx) => {
                            const nextTime =
                              idx + 1 < sig.changes.length ? sig.changes[idx + 1].time : maxTime;
                            const x1 = maxTime > 0 ? (chg.time / maxTime) * canvasWidth : 0;
                            const x2 = maxTime > 0 ? Math.max(x1 + 2, (nextTime / maxTime) * canvasWidth) : canvasWidth;
                            const segWidth = x2 - x1;
                            const label = formatVal(chg.value, sig.width);
                            return (
                              <g key={`${chg.time}-${idx}`}>
                                <rect
                                  x={x1}
                                  y={4}
                                  width={segWidth}
                                  height={24}
                                  rx={3}
                                  fill="#0F172A"
                                  stroke="#3B82F6"
                                  strokeWidth="1.25"
                                />
                                {segWidth > 28 && (
                                  <text
                                    x={x1 + segWidth / 2}
                                    y={20}
                                    textAnchor="middle"
                                    fill="#E2E8F0"
                                    fontSize="10"
                                    fontFamily="JetBrains Mono, monospace"
                                  >
                                    {label}
                                  </text>
                                )}
                              </g>
                            );
                          })
                        )}

                        {refMarkerTime !== null && maxTime > 0 && (
                          <line
                            x1={(refMarkerTime / maxTime) * canvasWidth}
                            y1="0"
                            x2={(refMarkerTime / maxTime) * canvasWidth}
                            y2="32"
                            stroke="#F59E0B"
                            strokeWidth="1"
                            strokeDasharray="2 2"
                          />
                        )}
                        <line
                          x1={cursorX}
                          y1="0"
                          x2={cursorX}
                          y2="32"
                          stroke="#F43F5E"
                          strokeWidth="1.5"
                        />
                      </svg>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Panel: Signal Properties & Analysis */}
          <aside className="w-80 shrink-0 flex-col border-l border-slate-800/80 bg-[#11151E] flex">
            <div className="border-b border-slate-800/80 px-3 py-2">
              <h2 className="font-display text-xs font-semibold text-white">Signal Properties</h2>
              <p className="text-[10px] text-slate-500">Value at cursor, transitions &amp; radix</p>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-3 text-xs">
              {!selectedSignal ? (
                <p className="text-slate-400">Select any signal trace to inspect properties.</p>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-white">
                        {selectedSignal.name}
                      </span>
                      <span className="rounded bg-blue-950/80 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                        {selectedSignal.varType}
                      </span>
                    </div>

                    <div className="font-mono text-[11px] text-slate-300 space-y-1">
                      <div>Full Path: <span className="text-sky-300">{selectedSignal.fullPath}</span></div>
                      <div>Width: <span className="text-sky-300">{selectedSignal.width}-bit</span></div>
                      <div>ID Code: <span className="text-sky-300">{selectedSignal.idCode}</span></div>
                      <div>Transitions: <span className="text-sky-300">{selectedSignal.changes.length}</span></div>
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-300">Value at t = {clampedCursor}</span>
                      <div className="flex gap-1 text-[10px]">
                        {(['hex', 'bin', 'dec'] as const).map((fmt) => (
                          <button
                            key={fmt}
                            type="button"
                            onClick={() => setValueDisplayFormat(fmt)}
                            className={`cursor-pointer rounded px-1.5 py-0.5 font-mono uppercase ${
                              valueDisplayFormat === fmt
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-800 text-slate-400 hover:text-white'
                            }`}
                          >
                            {fmt}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="rounded bg-[#0B0E14] p-2 text-center font-mono text-base font-bold text-sky-300 tabular-nums">
                      {formatVal(currentSelectedValue, selectedSignal.width)}
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-2">
                    <div className="font-medium text-slate-300">Simulation Metadata</div>
                    <div className="space-y-1 font-mono text-[11px] text-slate-400">
                      <div>File: <span className="text-slate-200">{traceData?.fileName || 'simulation.vcd'}</span></div>
                      <div>Timescale: <span className="text-slate-200">{activeParsed.timescale}</span></div>
                      <div>Max Time: <span className="text-slate-200">{activeParsed.maxTime}</span></div>
                      <div>Total Signals: <span className="text-slate-200">{activeParsed.signals.length}</span></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
