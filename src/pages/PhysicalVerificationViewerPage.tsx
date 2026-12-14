import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Layers,
  Maximize2,
  ShieldAlert,
  Wrench,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { EdaCapabilitiesResponse } from '../types/platform.ts';
import type { DefRoutedNet } from '../types/routing.ts';
import type {
  PhysicalDrcViolation,
  VerificationExecutionResponse,
} from '../types/verification.ts';
import type { ActiveWorkspaceProject } from '../utils/hdlProjectSerialization.ts';

interface PhysicalVerificationViewerPageProps {
  project: ActiveWorkspaceProject;
  edaCapabilities: EdaCapabilitiesResponse | null;
  activeVerificationRun: VerificationExecutionResponse | null;
  focusedViolation: PhysicalDrcViolation | null;
  onClearFocusedViolation: () => void;
  onNavigate: (path: string) => void;
}

const LAYER_COLORS: Record<string, string> = {
  li1: '#94A3B8',
  met1: '#38BDF8',
  met2: '#F59E0B',
  met3: '#34D399',
  met4: '#A78BFA',
  met5: '#FB7185',
};

function layerColor(layerName: string, idx: number): string {
  const lower = layerName.toLowerCase();
  if (LAYER_COLORS[lower]) return LAYER_COLORS[lower];
  const fallback = ['#38BDF8', '#F59E0B', '#34D399', '#A78BFA', '#FB7185', '#2DD4BF'];
  return fallback[idx % fallback.length];
}

export const PhysicalVerificationViewerPage: React.FC<PhysicalVerificationViewerPageProps> = ({
  project,
  activeVerificationRun,
  focusedViolation,
  onClearFocusedViolation,
  onNavigate,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const [cursorUm, setCursorUm] = useState<{ x: number; y: number } | null>(null);

  const [visibleLayers, setVisibleLayers] = useState<Record<string, boolean>>({});
  const [showCells, setShowCells] = useState(true);
  const [showPins, setShowPins] = useState(true);
  const [showVias, setShowVias] = useState(true);
  const [showDrcMarkers, setShowDrcMarkers] = useState(true);

  const [selectedViolationId, setSelectedViolationId] = useState<string | null>(null);
  const [highlightedNetName, setHighlightedNetName] = useState<string | null>(null);

  const layout = activeVerificationRun?.layout ?? null;
  const violations = activeVerificationRun?.drc.violations ?? [];

  const allNets = useMemo<DefRoutedNet[]>(() => {
    if (!layout) return [];
    return [...layout.nets, ...layout.specialNets];
  }, [layout]);

  const selectedViolation = useMemo(
    () => violations.find((v) => v.id === selectedViolationId) ?? null,
    [violations, selectedViolationId],
  );

  const selectedViolationIndex = useMemo(
    () => (selectedViolation ? violations.findIndex((v) => v.id === selectedViolation.id) : -1),
    [violations, selectedViolation],
  );

  // Initialize metal layer toggles whenever layout changes
  useEffect(() => {
    if (!layout) return;
    const next: Record<string, boolean> = {};
    for (const l of layout.layerUsage) {
      next[l.layer] = true;
    }
    setVisibleLayers(next);
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
  }, [layout]);

  const getTransform = useCallback(
    (width: number, height: number) => {
      if (!layout) return { scale: 1, offsetX: 0, offsetY: 0, dieW: 1, dieH: 1 };
      const pad = 42;
      const dieW = Math.max(layout.dieArea.x2 - layout.dieArea.x1, 1);
      const dieH = Math.max(layout.dieArea.y2 - layout.dieArea.y1, 1);
      const baseScale = Math.min((width - pad * 2) / dieW, (height - pad * 2) / dieH);
      const scale = baseScale * zoom;
      const offsetX = (width - dieW * scale) / 2 + pan.x;
      const offsetY = (height - dieH * scale) / 2 + pan.y;
      return { scale, offsetX, offsetY, dieW, dieH };
    },
    [layout, zoom, pan],
  );

  const focusOnViolation = useCallback(
    (v: PhysicalDrcViolation) => {
      setSelectedViolationId(v.id);
      if (v.affectedNets.length > 0) {
        setHighlightedNetName(v.affectedNets[0]);
      } else {
        setHighlightedNetName(null);
      }
      if (!layout || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const width = rect.width || 800;
      const height = rect.height || 600;
      const pad = 42;
      const dieW = Math.max(layout.dieArea.x2 - layout.dieArea.x1, 1);
      const dieH = Math.max(layout.dieArea.y2 - layout.dieArea.y1, 1);
      const baseScale = Math.min((width - pad * 2) / dieW, (height - pad * 2) / dieH);
      const targetZoom = 3.0;
      const scale = baseScale * targetZoom;

      const cxUm = (v.bbox.x1 + v.bbox.x2) / 2;
      const cyUm = (v.bbox.y1 + v.bbox.y2) / 2;
      const targetPanX = (dieW / 2 - (cxUm - layout.dieArea.x1)) * scale;
      const targetPanY = ((cyUm - layout.dieArea.y1) - dieH / 2) * scale;
      setZoom(targetZoom);
      setPan({ x: targetPanX, y: targetPanY });
    },
    [layout],
  );

  // Focus automatically when navigating from dashboard "Locate in Viewer"
  useEffect(() => {
    if (focusedViolation && layout) {
      focusOnViolation(focusedViolation);
      onClearFocusedViolation();
    }
  }, [focusedViolation, layout, focusOnViolation, onClearFocusedViolation]);

  const handleStepViolation = (delta: number) => {
    if (violations.length === 0) return;
    const baseIdx = selectedViolationIndex >= 0 ? selectedViolationIndex : 0;
    const nextIdx = (baseIdx + delta + violations.length) % violations.length;
    focusOnViolation(violations[nextIdx]);
  };

  // Render genuine DEF layout + DRC violation markers
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !layout) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(rect.width, 320);
    const height = Math.max(rect.height, 320);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#090C12';
    ctx.fillRect(0, 0, width, height);

    const { scale, offsetX, offsetY } = getTransform(width, height);
    const toPxX = (xUm: number) => offsetX + (xUm - layout.dieArea.x1) * scale;
    const toPxY = (yUm: number) => height - (offsetY + (yUm - layout.dieArea.y1) * scale);

    // Die boundary
    const dieX1 = toPxX(layout.dieArea.x1);
    const dieY1 = toPxY(layout.dieArea.y2);
    const dieWpx = (layout.dieArea.x2 - layout.dieArea.x1) * scale;
    const dieHpx = (layout.dieArea.y2 - layout.dieArea.y1) * scale;
    ctx.fillStyle = '#0F141F';
    ctx.fillRect(dieX1, dieY1, dieWpx, dieHpx);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(dieX1, dieY1, dieWpx, dieHpx);

    // Core boundary if present
    if (layout.coreArea) {
      const cx1 = toPxX(layout.coreArea.x1);
      const cy1 = toPxY(layout.coreArea.y2);
      const cw = (layout.coreArea.x2 - layout.coreArea.x1) * scale;
      const ch = (layout.coreArea.y2 - layout.coreArea.y1) * scale;
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx1, cy1, cw, ch);
      ctx.restore();
    }

    // Standard cells / macros
    if (showCells) {
      for (const comp of layout.components) {
        const x = toPxX(comp.x);
        const y = toPxY(comp.y + comp.heightUm);
        const w = Math.max(comp.widthUm * scale, 2);
        const h = Math.max(comp.heightUm * scale, 2);
        ctx.fillStyle = comp.isMacro ? 'rgba(59, 130, 246, 0.22)' : 'rgba(100, 116, 139, 0.18)';
        ctx.strokeStyle = comp.isMacro ? '#60A5FA' : '#334155';
        ctx.lineWidth = 0.8;
        ctx.fillRect(x, y, w, h);
        ctx.strokeRect(x, y, w, h);
      }
    }

    // Routed metal segments per layer
    const activeNetsSet = new Set<string>(
      selectedViolation?.affectedNets ?? (highlightedNetName ? [highlightedNetName] : []),
    );

    const layerIndexMap = new Map<string, number>();
    layout.layerUsage.forEach((l, i) => layerIndexMap.set(l.layer, i));

    for (const seg of layout.segments) {
      if (visibleLayers[seg.layer] === false) continue;
      const isHighlighted = activeNetsSet.size > 0 && activeNetsSet.has(seg.netName);
      const dimmed = activeNetsSet.size > 0 && !isHighlighted;
      const col = layerColor(seg.layer, layerIndexMap.get(seg.layer) ?? 0);

      ctx.beginPath();
      ctx.moveTo(toPxX(seg.x1), toPxY(seg.y1));
      ctx.lineTo(toPxX(seg.x2), toPxY(seg.y2));
      ctx.strokeStyle = isHighlighted ? '#22D3EE' : col;
      ctx.globalAlpha = dimmed ? 0.2 : isHighlighted ? 1 : 0.85;
      ctx.lineWidth = isHighlighted
        ? Math.max(3, (seg.widthUm ?? 0.2) * scale)
        : Math.max(1.2, (seg.widthUm ?? 0.14) * scale);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Vias
    if (showVias) {
      for (const via of layout.vias) {
        if (visibleLayers[via.lowerLayer] === false && visibleLayers[via.upperLayer] === false) {
          continue;
        }
        const vx = toPxX(via.x);
        const vy = toPxY(via.y);
        const r = Math.max(2, Math.min(4.5, 0.18 * scale));
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(vx - r / 2, vy - r / 2, r, r);
      }
    }

    // I/O Pins
    if (showPins) {
      for (const pin of layout.pins) {
        const px = toPxX(pin.x);
        const py = toPxY(pin.y);
        ctx.fillStyle = pin.use === 'CLOCK' ? '#38BDF8' : '#CBD5E1';
        ctx.fillRect(px - 3, py - 3, 6, 6);
        if (zoom >= 1.2) {
          ctx.fillStyle = '#94A3B8';
          ctx.font = '10px monospace';
          ctx.fillText(pin.name, px + 5, py + 3);
        }
      }
    }

    // DRC Violation Bounding Boxes
    if (showDrcMarkers) {
      for (const v of violations) {
        const x1 = toPxX(v.bbox.x1);
        const y1 = toPxY(v.bbox.y2);
        const w = Math.max((v.bbox.x2 - v.bbox.x1) * scale, 10);
        const h = Math.max((v.bbox.y2 - v.bbox.y1) * scale, 10);
        const isSel = v.id === selectedViolationId;

        ctx.fillStyle = isSel ? 'rgba(244, 63, 94, 0.35)' : 'rgba(244, 63, 94, 0.20)';
        ctx.strokeStyle = isSel ? '#FDA4AF' : '#F43F5E';
        ctx.lineWidth = isSel ? 2.5 : 1.5;
        ctx.fillRect(x1, y1, w, h);
        ctx.strokeRect(x1, y1, w, h);

        // X cross marker inside violation box
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 + w, y1 + h);
        ctx.moveTo(x1 + w, y1);
        ctx.lineTo(x1, y1 + h);
        ctx.stroke();

        ctx.fillStyle = isSel ? '#FFF1F2' : '#FDA4AF';
        ctx.font = isSel ? 'bold 11px monospace' : '10px monospace';
        ctx.fillText(v.id, x1, Math.max(12, y1 - 4));
      }
    }
  }, [
    layout,
    zoom,
    pan,
    visibleLayers,
    showCells,
    showPins,
    showVias,
    showDrcMarkers,
    violations,
    selectedViolationId,
    selectedViolation,
    highlightedNetName,
    getTransform,
  ]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!layout || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const { scale, offsetX, offsetY } = getTransform(rect.width, rect.height);
    const xUm = layout.dieArea.x1 + (px - offsetX) / scale;
    const yUm = layout.dieArea.y1 + (rect.height - py - offsetY) / scale;

    // 1. Check DRC violation hit first
    const hitTolUm = Math.max(0.8, 12 / scale);
    const hitViolation = violations.find(
      (v) =>
        xUm >= v.bbox.x1 - hitTolUm &&
        xUm <= v.bbox.x2 + hitTolUm &&
        yUm >= v.bbox.y1 - hitTolUm &&
        yUm <= v.bbox.y2 + hitTolUm,
    );
    if (hitViolation) {
      setSelectedViolationId(hitViolation.id);
      setHighlightedNetName(hitViolation.affectedNets[0] ?? null);
      return;
    }

    // 2. Otherwise check routed segment hit to highlight net
    const segTol = Math.max(0.5, 7 / scale);
    for (const seg of layout.segments) {
      if (visibleLayers[seg.layer] === false) continue;
      const minX = Math.min(seg.x1, seg.x2) - segTol;
      const maxX = Math.max(seg.x1, seg.x2) + segTol;
      const minY = Math.min(seg.y1, seg.y2) - segTol;
      const maxY = Math.max(seg.y1, seg.y2) + segTol;
      if (xUm >= minX && xUm <= maxX && yUm >= minY && yUm <= maxY) {
        setHighlightedNetName(seg.netName);
        return;
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!layout || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    if (dragging && dragStartRef.current) {
      setPan({
        x: dragStartRef.current.panX + (e.clientX - dragStartRef.current.x),
        y: dragStartRef.current.panY + (e.clientY - dragStartRef.current.y),
      });
      return;
    }

    const { scale, offsetX, offsetY } = getTransform(rect.width, rect.height);
    const xUm = layout.dieArea.x1 + (px - offsetX) / scale;
    const yUm = layout.dieArea.y1 + (rect.height - py - offsetY) / scale;
    setCursorUm({ x: Number(xUm.toFixed(3)), y: Number(yUm.toFixed(3)) });
  };

  return (
    <div className="flex h-full min-h-[calc(100vh-3.5rem)] flex-col bg-[#0B0E14] text-slate-100">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 bg-[#11151E] px-5 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('/physical-design/verification')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-300 hover:text-white whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Verification Dashboard
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold text-slate-100">
              Physical Verification Layout Viewer
            </h1>
            <div className="truncate text-xs text-slate-400">
              <span>{project.title}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono">
                {activeVerificationRun
                  ? `${activeVerificationRun.lineage.topModule} (${activeVerificationRun.lineage.verificationRunId})`
                  : 'No layout loaded'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {violations.length > 0 && (
            <div className="flex items-center gap-1 rounded-md border border-slate-700 bg-[#151A26] px-1.5 py-1 text-xs">
              <button
                type="button"
                onClick={() => handleStepViolation(-1)}
                title="Previous Violation"
                className="cursor-pointer rounded p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="px-1.5 font-mono tabular-nums text-slate-200">
                {selectedViolationIndex >= 0
                  ? `${selectedViolationIndex + 1} / ${violations.length}`
                  : `${violations.length} DRC`}
              </span>
              <button
                type="button"
                onClick={() => handleStepViolation(1)}
                title="Next Violation"
                className="cursor-pointer rounded p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(z * 1.25, 16))}
            className="cursor-pointer rounded-md border border-slate-700 bg-[#171C28] p-1.5 text-slate-300 hover:text-white"
            title="Zoom In"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(z / 1.25, 0.3))}
            className="cursor-pointer rounded-md border border-slate-700 bg-[#171C28] p-1.5 text-slate-300 hover:text-white"
            title="Zoom Out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1.0);
              setPan({ x: 0, y: 0 });
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-300 hover:text-white whitespace-nowrap shrink-0"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Fit Die
          </button>
        </div>
      </div>

      {!layout ? (
        <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
          <div className="max-w-md space-y-3 rounded-lg border border-slate-800 bg-[#111622] p-6">
            <Layers className="mx-auto h-7 w-7 text-cyan-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              No Routed Layout Geometry Loaded
            </h2>
            <p className="text-xs leading-relaxed text-slate-400">
              The verification viewer renders only actual routed DEF geometry and real DRC/LVS violation coordinates. It does not draw artificial layouts when routed artifacts are missing.
            </p>
            <div className="flex justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/physical-design/verification')}
                className="cursor-pointer rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Open Verification Dashboard
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/physical-design/routing')}
                className="cursor-pointer rounded-lg border border-slate-700 bg-[#171C28] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
              >
                Open Stage 6.11 Routing
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid flex-1 grid-cols-1 lg:grid-cols-12">
          {/* Left Layer & Visibility Controls */}
          <aside className="flex flex-col gap-4 border-b border-slate-800/80 bg-[#10141D] p-4 lg:col-span-2 lg:border-r lg:border-b-0">
            <div>
              <h2 className="text-xs font-semibold text-slate-200">Metal Layers</h2>
              <div className="mt-2 space-y-1.5 text-xs">
                {layout.layerUsage.map((l, idx) => (
                  <label
                    key={l.layer}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded px-1.5 py-1 hover:bg-slate-800/40"
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={visibleLayers[l.layer] !== false}
                        onChange={(e) =>
                          setVisibleLayers((prev) => ({ ...prev, [l.layer]: e.target.checked }))
                        }
                        className="h-3.5 w-3.5 accent-cyan-500"
                      />
                      <span
                        className="h-2.5 w-2.5 rounded-xs"
                        style={{ backgroundColor: layerColor(l.layer, idx) }}
                      />
                      <span className="font-mono text-slate-200">{l.layer}</span>
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-slate-500">
                      {l.wireCount}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <hr className="border-slate-800" />

            <div>
              <h2 className="text-xs font-semibold text-slate-200">Overlays</h2>
              <div className="mt-2 space-y-1.5 text-xs text-slate-300">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={showDrcMarkers}
                    onChange={(e) => setShowDrcMarkers(e.target.checked)}
                    className="h-3.5 w-3.5 accent-rose-500"
                  />
                  <span>DRC Violations ({violations.length})</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={showVias}
                    onChange={(e) => setShowVias(e.target.checked)}
                    className="h-3.5 w-3.5 accent-cyan-500"
                  />
                  <span>Vias ({layout.vias.length})</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={showCells}
                    onChange={(e) => setShowCells(e.target.checked)}
                    className="h-3.5 w-3.5 accent-cyan-500"
                  />
                  <span>Standard Cells ({layout.components.length})</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={showPins}
                    onChange={(e) => setShowPins(e.target.checked)}
                    className="h-3.5 w-3.5 accent-cyan-500"
                  />
                  <span>I/O Pins ({layout.pins.length})</span>
                </label>
              </div>
            </div>

            {highlightedNetName && (
              <>
                <hr className="border-slate-800" />
                <div className="space-y-1 text-xs">
                  <div className="text-slate-400">Highlighted Net</div>
                  <div className="font-mono text-cyan-300">{highlightedNetName}</div>
                  <button
                    type="button"
                    onClick={() => setHighlightedNetName(null)}
                    className="cursor-pointer text-[11px] text-slate-400 underline hover:text-slate-200"
                  >
                    Clear net highlight
                  </button>
                </div>
              </>
            )}
          </aside>

          {/* Center Interactive Layout Canvas */}
          <div className="relative flex flex-col bg-[#090C12] lg:col-span-7">
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              onMouseDown={(e) => {
                setDragging(true);
                dragStartRef.current = {
                  x: e.clientX,
                  y: e.clientY,
                  panX: pan.x,
                  panY: pan.y,
                };
              }}
              onMouseUp={() => {
                setDragging(false);
                dragStartRef.current = null;
              }}
              onMouseLeave={() => {
                setDragging(false);
                dragStartRef.current = null;
              }}
              onMouseMove={handleMouseMove}
              onWheel={(e) => {
                e.preventDefault();
                setZoom((z) =>
                  Math.min(Math.max(z * (e.deltaY < 0 ? 1.12 : 0.88), 0.3), 16),
                );
              }}
              className={`h-[560px] w-full flex-1 ${dragging ? 'cursor-grabbing' : 'cursor-crosshair'}`}
            />

            {/* Coordinate Readout Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#10141D] px-4 py-2 font-mono text-[11px] text-slate-400 tabular-nums">
              <span>
                Die: ({layout.dieArea.x1}, {layout.dieArea.y1}) – ({layout.dieArea.x2},{' '}
                {layout.dieArea.y2}) µm
              </span>
              <span>
                Cursor: {cursorUm ? `(${cursorUm.x} µm, ${cursorUm.y} µm)` : '—'} · Zoom{' '}
                {Math.round(zoom * 100)}%
              </span>
            </div>
          </div>

          {/* Right Violation Inspector & Navigator */}
          <aside className="flex flex-col border-t border-slate-800/80 bg-[#10141D] lg:col-span-3 lg:border-t-0 lg:border-l">
            <div className="border-b border-slate-800 px-4 py-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-slate-100">
                  Violation Inspector ({violations.length})
                </h2>
                {selectedViolation && (
                  <button
                    type="button"
                    onClick={() => focusOnViolation(selectedViolation)}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-cyan-300 hover:underline"
                  >
                    <Crosshair className="h-3 w-3" />
                    Center
                  </button>
                )}
              </div>
            </div>

            {selectedViolation ? (
              <div className="space-y-3 border-b border-slate-800 bg-[#131824] p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold text-rose-300">
                    {selectedViolation.id}
                  </span>
                  <span className="font-mono text-slate-400">Layer {selectedViolation.layer}</span>
                </div>
                <div className="font-medium text-slate-100">{selectedViolation.ruleName}</div>
                <div className="font-mono text-[11px] tabular-nums text-slate-300">
                  BBox: ({selectedViolation.bbox.x1}, {selectedViolation.bbox.y1}) – (
                  {selectedViolation.bbox.x2}, {selectedViolation.bbox.y2}) µm
                </div>
                <p className="leading-relaxed text-slate-400">
                  {selectedViolation.beginnerExplanation}
                </p>
                {selectedViolation.affectedNets.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-[11px] text-slate-400">Affected Nets (click to highlight)</div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedViolation.affectedNets.map((netName) => (
                        <button
                          key={netName}
                          type="button"
                          onClick={() => setHighlightedNetName(netName)}
                          className="cursor-pointer rounded border border-cyan-500/40 bg-cyan-500/10 px-2 py-0.5 font-mono text-[11px] text-cyan-200 hover:bg-cyan-500/20"
                        >
                          {netName}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {selectedViolation.repairGuidance && (
                  <p className="text-[11px] text-slate-300">
                    Guidance: {selectedViolation.repairGuidance}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate(selectedViolation.recommendedStagePath)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-[11px] font-medium text-cyan-300 hover:border-cyan-500/50"
                >
                  <Wrench className="h-3 w-3" />
                  Return to {selectedViolation.recommendedStageLabel}
                </button>
              </div>
            ) : (
              <div className="border-b border-slate-800 p-4 text-xs text-slate-400">
                Select a DRC violation below or click any marker on the layout to inspect coordinates and repair steps.
              </div>
            )}

            {/* Violation List */}
            <div className="flex-1 overflow-y-auto p-3">
              {violations.length === 0 ? (
                <div className="flex items-start gap-2 rounded-md border border-slate-800 bg-[#131824] p-3 text-xs text-slate-400">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                  <span>
                    No DRC violations in this verification run. Click any routed wire on the layout canvas to highlight its net ({allNets.length} nets in DEF).
                  </span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {violations.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => focusOnViolation(v)}
                      className={`w-full cursor-pointer rounded-md border p-2.5 text-left text-xs transition-colors ${
                        v.id === selectedViolationId
                          ? 'border-rose-500/60 bg-rose-500/10'
                          : 'border-slate-800 bg-[#131824] hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-rose-300">{v.id}</span>
                        <span className="font-mono text-[11px] text-slate-400">{v.layer}</span>
                      </div>
                      <div className="mt-0.5 truncate font-medium text-slate-200">
                        {v.ruleName}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] tabular-nums text-slate-500">
                        ({v.bbox.x1}, {v.bbox.y1}) – ({v.bbox.x2}, {v.bbox.y2}) µm
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
