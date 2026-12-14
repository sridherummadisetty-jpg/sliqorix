import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Crosshair,
  FileUp,
  GitBranch,
  Layers,
  Loader2,
  Maximize2,
  Search,
  ShieldAlert,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { EdaCapabilitiesResponse } from '../types/platform.ts';
import type {
  DefComponent,
  DefRoutedNet,
  DefViaInstance,
  DrcViolationItem,
  RoutingExecutionResponse,
} from '../types/routing.ts';
import type { ActiveWorkspaceProject } from '../utils/hdlProjectSerialization.ts';

interface PhysicalRoutingViewerPageProps {
  project: ActiveWorkspaceProject;
  edaCapabilities: EdaCapabilitiesResponse | null;
  activeRoutingRun: RoutingExecutionResponse | null;
  focusedViolation: DrcViolationItem | null;
  onClearFocusedViolation: () => void;
  onRecordRoutingRun: (run: RoutingExecutionResponse) => void;
  onNavigate: (path: string) => void;
}

const LAYER_PALETTE = [
  '#38BDF8', // met1 / li1
  '#F59E0B', // met2
  '#34D399', // met3
  '#A78BFA', // met4
  '#FB7185', // met5
  '#2DD4BF', // met6
  '#FBBF24', // met7
];

function getLayerColor(layerName: string, index: number): string {
  const lower = layerName.toLowerCase();
  if (lower === 'li1') return '#94A3B8';
  if (lower.includes('1')) return '#38BDF8';
  if (lower.includes('2')) return '#F59E0B';
  if (lower.includes('3')) return '#34D399';
  if (lower.includes('4')) return '#A78BFA';
  if (lower.includes('5')) return '#FB7185';
  return LAYER_PALETTE[index % LAYER_PALETTE.length];
}

export const PhysicalRoutingViewerPage: React.FC<PhysicalRoutingViewerPageProps> = ({
  project,
  activeRoutingRun,
  focusedViolation,
  onClearFocusedViolation,
  onRecordRoutingRun,
  onNavigate,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNetName, setSelectedNetName] = useState<string | null>(null);
  const [selectedViaId, setSelectedViaId] = useState<string | null>(null);
  const [selectedComponentName, setSelectedComponentName] = useState<string | null>(null);
  const [cursorUm, setCursorUm] = useState<{ x: number; y: number } | null>(null);

  const [visibleLayers, setVisibleLayers] = useState<Record<string, boolean>>({});
  const [showCells, setShowCells] = useState(true);
  const [showPins, setShowPins] = useState(true);
  const [showVias, setShowVias] = useState(true);
  const [showSignalNets, setShowSignalNets] = useState(true);
  const [showClockNets, setShowClockNets] = useState(true);
  const [showPowerNets, setShowPowerNets] = useState(true);
  const [showDrcMarkers, setShowDrcMarkers] = useState(true);

  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const layout = activeRoutingRun?.detailedRouteSummary.layout ?? null;
  const drcViolations = activeRoutingRun?.detailedRouteSummary.drcViolations ?? [];
  const parasitics = activeRoutingRun?.detailedRouteSummary.parasitics ?? null;

  // Initialize independent metal layer toggles when a new layout loads
  useEffect(() => {
    if (!layout) return;
    const next: Record<string, boolean> = {};
    for (const l of layout.layerUsage) {
      next[l.layer] = true;
    }
    setVisibleLayers(next);
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
    setSelectedNetName(null);
    setSelectedViaId(null);
    setSelectedComponentName(null);
  }, [layout]);

  const allNets = useMemo<DefRoutedNet[]>(() => {
    if (!layout) return [];
    return [...layout.nets, ...layout.specialNets];
  }, [layout]);

  const selectedNet = useMemo(
    () => allNets.find((n) => n.name === selectedNetName) ?? null,
    [allNets, selectedNetName],
  );

  const selectedNetParasitics = useMemo(() => {
    if (!selectedNet || !parasitics?.available) return null;
    return parasitics.nets.find((n) => n.netName === selectedNet.name) ?? null;
  }, [selectedNet, parasitics]);

  const selectedVia = useMemo<DefViaInstance | null>(() => {
    if (!layout || !selectedViaId) return null;
    return layout.vias.find((v) => v.id === selectedViaId) ?? null;
  }, [layout, selectedViaId]);

  const selectedComponent = useMemo<DefComponent | null>(() => {
    if (!layout || !selectedComponentName) return null;
    return layout.components.find((c) => c.name === selectedComponentName) ?? null;
  }, [layout, selectedComponentName]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !layout) return { nets: [] as DefRoutedNet[], cells: [] as DefComponent[] };
    return {
      nets: allNets.filter((n) => n.name.toLowerCase().includes(q)).slice(0, 10),
      cells: layout.components.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 10),
    };
  }, [searchQuery, layout, allNets]);

  const getTransform = useCallback(
    (canvasWidth: number, canvasHeight: number) => {
      if (!layout) return { scale: 1, offsetX: 0, offsetY: 0, dieW: 1, dieH: 1 };
      const dieW = Math.max(1, layout.dieArea.x2 - layout.dieArea.x1);
      const dieH = Math.max(1, layout.dieArea.y2 - layout.dieArea.y1);
      const pad = 48;
      const baseScale = Math.min((canvasWidth - pad * 2) / dieW, (canvasHeight - pad * 2) / dieH);
      const scale = baseScale * zoom;
      const offsetX = (canvasWidth - dieW * scale) / 2 + pan.x;
      const offsetY = (canvasHeight - dieH * scale) / 2 + pan.y;
      return { scale, offsetX, offsetY, dieW, dieH };
    },
    [layout, zoom, pan],
  );

  const toScreen = useCallback(
    (xUm: number, yUm: number, canvasWidth: number, canvasHeight: number) => {
      if (!layout) return { sx: 0, sy: 0 };
      const { scale, offsetX, offsetY, dieH } = getTransform(canvasWidth, canvasHeight);
      const sx = offsetX + (xUm - layout.dieArea.x1) * scale;
      // Flip Y so DEF origin (0,0) is bottom-left as in standard physical EDA viewers
      const sy = offsetY + (dieH - (yUm - layout.dieArea.y1)) * scale;
      return { sx, sy };
    },
    [layout, getTransform],
  );

  // Center on a clicked DRC violation from the Routing Workspace
  useEffect(() => {
    if (!focusedViolation || !layout || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const dieW = Math.max(1, layout.dieArea.x2 - layout.dieArea.x1);
    const dieH = Math.max(1, layout.dieArea.y2 - layout.dieArea.y1);
    const pad = 48;
    const baseScale = Math.min((canvas.width - pad * 2) / dieW, (canvas.height - pad * 2) / dieH);
    const targetZoom = 2.5;
    const scale = baseScale * targetZoom;

    const cx = (focusedViolation.bbox.x1 + focusedViolation.bbox.x2) / 2;
    const cy = (focusedViolation.bbox.y1 + focusedViolation.bbox.y2) / 2;
    const baseOffsetX = (canvas.width - dieW * scale) / 2;
    const baseOffsetY = (canvas.height - dieH * scale) / 2;
    const rawSx = baseOffsetX + (cx - layout.dieArea.x1) * scale;
    const rawSy = baseOffsetY + (dieH - (cy - layout.dieArea.y1)) * scale;

    setZoom(targetZoom);
    setPan({ x: canvas.width / 2 - rawSx, y: canvas.height / 2 - rawSy });
    setShowDrcMarkers(true);
  }, [focusedViolation, layout]);

  // Render real parsed DEF geometry on HTML5 Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !layout) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Canvas field
    ctx.fillStyle = '#090C11';
    ctx.fillRect(0, 0, w, h);

    const { scale, offsetX, offsetY, dieW, dieH } = getTransform(w, h);
    const layerColorMap = new Map<string, string>();
    layout.layerUsage.forEach((l, idx) => {
      layerColorMap.set(l.layer, getLayerColor(l.layer, idx));
    });

    // Die boundary
    ctx.fillStyle = '#0F141E';
    ctx.fillRect(offsetX, offsetY, dieW * scale, dieH * scale);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(offsetX, offsetY, dieW * scale, dieH * scale);

    // Core boundary
    if (layout.coreArea) {
      const topLeft = toScreen(layout.coreArea.x1, layout.coreArea.y2, w, h);
      const coreW = (layout.coreArea.x2 - layout.coreArea.x1) * scale;
      const coreH = (layout.coreArea.y2 - layout.coreArea.y1) * scale;
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(topLeft.sx, topLeft.sy, coreW, coreH);
      ctx.setLineDash([]);
    }

    // Standard cells & macros
    if (showCells) {
      for (const comp of layout.components) {
        const pt = toScreen(comp.x, comp.y + comp.heightUm, w, h);
        const cw = Math.max(2, comp.widthUm * scale);
        const ch = Math.max(2, comp.heightUm * scale);
        const isSelected = selectedComponentName === comp.name;
        const isConnectedToNet =
          selectedNet && selectedNet.connections.some((c) => c.instance === comp.name);

        ctx.fillStyle = isSelected
          ? 'rgba(245, 158, 11, 0.35)'
          : isConnectedToNet
            ? 'rgba(56, 189, 248, 0.25)'
            : comp.isMacro
              ? 'rgba(139, 92, 246, 0.22)'
              : 'rgba(30, 41, 59, 0.75)';
        ctx.fillRect(pt.sx, pt.sy, cw, ch);

        ctx.strokeStyle = isSelected
          ? '#F59E0B'
          : isConnectedToNet
            ? '#38BDF8'
            : comp.isMacro
              ? '#A78BFA'
              : '#334155';
        ctx.lineWidth = isSelected || isConnectedToNet ? 1.5 : 0.75;
        ctx.strokeRect(pt.sx, pt.sy, cw, ch);
      }
    }

    // Routed metal wire segments
    const highlightActive = Boolean(selectedNetName || selectedVia);
    const activeNetForVia = selectedVia?.netName ?? selectedNetName;

    for (const seg of layout.segments) {
      if (visibleLayers[seg.layer] === false) continue;
      if (seg.netUse === 'SIGNAL' && !showSignalNets) continue;
      if (seg.netUse === 'CLOCK' && !showClockNets) continue;
      if ((seg.netUse === 'POWER' || seg.netUse === 'GROUND') && !showPowerNets) continue;

      const p1 = toScreen(seg.x1, seg.y1, w, h);
      const p2 = toScreen(seg.x2, seg.y2, w, h);
      const isHighlighted = activeNetForVia === seg.netName;
      const baseColor = layerColorMap.get(seg.layer) ?? '#38BDF8';

      ctx.strokeStyle = isHighlighted ? '#FFFFFF' : baseColor;
      ctx.globalAlpha = highlightActive && !isHighlighted ? 0.2 : 0.92;
      ctx.lineWidth = isHighlighted
        ? Math.max(3, (seg.widthUm ?? 0.2) * scale)
        : Math.max(1.5, Math.min(6, (seg.widthUm ?? 0.14) * scale));
      ctx.lineCap = 'square';

      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy);
      ctx.lineTo(p2.sx, p2.sy);
      ctx.stroke();
    }
    ctx.globalAlpha = 1.0;

    // Vias
    if (showVias) {
      for (const via of layout.vias) {
        if (via.netUse === 'SIGNAL' && !showSignalNets) continue;
        if (via.netUse === 'CLOCK' && !showClockNets) continue;
        if ((via.netUse === 'POWER' || via.netUse === 'GROUND') && !showPowerNets) continue;

        const pt = toScreen(via.x, via.y, w, h);
        const isSelected = selectedViaId === via.id;
        const isHighlightedNet = activeNetForVia === via.netName;
        const size = isSelected ? 6 : 3.5;

        ctx.globalAlpha = highlightActive && !isHighlightedNet && !isSelected ? 0.2 : 1.0;
        ctx.fillStyle = isSelected ? '#F59E0B' : '#E2E8F0';
        ctx.fillRect(pt.sx - size / 2, pt.sy - size / 2, size, size);
        ctx.strokeStyle = isSelected ? '#FFFFFF' : '#0F172A';
        ctx.lineWidth = 1;
        ctx.strokeRect(pt.sx - size / 2, pt.sy - size / 2, size, size);
      }
      ctx.globalAlpha = 1.0;
    }

    // I/O Pins
    if (showPins) {
      for (const pin of layout.pins) {
        const pt = toScreen(pin.x, pin.y, w, h);
        const isHighlighted = activeNetForVia === pin.netName;
        ctx.fillStyle = pin.direction === 'INPUT' ? '#10B981' : '#F59E0B';
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, isHighlighted ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;
        ctx.stroke();

        if (zoom >= 0.85 || isHighlighted) {
          ctx.fillStyle = '#CBD5E1';
          ctx.font = '10px "JetBrains Mono", monospace';
          ctx.fillText(pin.name, pt.sx + 6, pt.sy + 3);
        }
      }
    }

    // DRC Violation Markers
    if (showDrcMarkers && drcViolations.length > 0) {
      for (const v of drcViolations) {
        const p1 = toScreen(v.bbox.x1, v.bbox.y2, w, h);
        const bw = Math.max(10, (v.bbox.x2 - v.bbox.x1) * scale);
        const bh = Math.max(10, (v.bbox.y2 - v.bbox.y1) * scale);
        const isFocused = focusedViolation?.id === v.id;

        ctx.strokeStyle = isFocused ? '#FFFFFF' : '#F43F5E';
        ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
        ctx.lineWidth = isFocused ? 2.5 : 1.5;
        ctx.fillRect(p1.sx - 2, p1.sy - 2, bw + 4, bh + 4);
        ctx.strokeRect(p1.sx - 2, p1.sy - 2, bw + 4, bh + 4);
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
    showSignalNets,
    showClockNets,
    showPowerNets,
    showDrcMarkers,
    selectedNetName,
    selectedNet,
    selectedViaId,
    selectedVia,
    selectedComponentName,
    drcViolations,
    focusedViolation,
    getTransform,
    toScreen,
  ]);

  const screenToUm = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !layout) return null;
    const rect = canvas.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * canvas.width;
    const sy = ((clientY - rect.top) / rect.height) * canvas.height;
    const { scale, offsetX, offsetY, dieH } = getTransform(canvas.width, canvas.height);
    const xUm = layout.dieArea.x1 + (sx - offsetX) / scale;
    const yUm = layout.dieArea.y1 + (dieH - (sy - offsetY) / scale);
    return { xUm, yUm, sx, sy };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!layout || !canvasRef.current) return;
    const coords = screenToUm(e.clientX, e.clientY);
    if (!coords) return;

    const w = canvasRef.current.width;
    const h = canvasRef.current.height;

    // 1. Check Vias first
    if (showVias) {
      for (const via of layout.vias) {
        const pt = toScreen(via.x, via.y, w, h);
        if (Math.hypot(coords.sx - pt.sx, coords.sy - pt.sy) <= 8) {
          setSelectedViaId(via.id);
          setSelectedNetName(via.netName);
          setSelectedComponentName(null);
          onClearFocusedViolation();
          return;
        }
      }
    }

    // 2. Check Wire Segments
    let bestNet: string | null = null;
    let bestDist = 8;
    for (const seg of layout.segments) {
      if (visibleLayers[seg.layer] === false) continue;
      const p1 = toScreen(seg.x1, seg.y1, w, h);
      const p2 = toScreen(seg.x2, seg.y2, w, h);
      const dx = p2.sx - p1.sx;
      const dy = p2.sy - p1.sy;
      const lenSq = dx * dx + dy * dy;
      const t = lenSq > 0 ? Math.max(0, Math.min(1, ((coords.sx - p1.sx) * dx + (coords.sy - p1.sy) * dy) / lenSq)) : 0;
      const projX = p1.sx + t * dx;
      const projY = p1.sy + t * dy;
      const dist = Math.hypot(coords.sx - projX, coords.sy - projY);
      if (dist < bestDist) {
        bestDist = dist;
        bestNet = seg.netName;
      }
    }
    if (bestNet) {
      setSelectedNetName(bestNet);
      setSelectedViaId(null);
      setSelectedComponentName(null);
      onClearFocusedViolation();
      return;
    }

    // 3. Check Standard Cells / Macros
    if (showCells) {
      const hitCell = layout.components.find(
        (c) =>
          coords.xUm >= c.x &&
          coords.xUm <= c.x + c.widthUm &&
          coords.yUm >= c.y &&
          coords.yUm <= c.y + c.heightUm,
      );
      if (hitCell) {
        setSelectedComponentName(hitCell.name);
        setSelectedViaId(null);
        return;
      }
    }

    setSelectedNetName(null);
    setSelectedViaId(null);
    setSelectedComponentName(null);
  };

  const handleUploadInViewer = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setImportError(null);
    let defContent = '';
    let lefContent = '';
    let spefContent = '';
    let drcContent = '';

    const readText = (f: File) =>
      new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
        reader.readAsText(f);
      });

    for (const file of Array.from(fileList)) {
      const lower = file.name.toLowerCase();
      const text = await readText(file);
      if (lower.endsWith('.def')) defContent = text;
      else if (lower.endsWith('.lef') || lower.endsWith('.tlef')) lefContent = text;
      else if (lower.endsWith('.spef')) spefContent = text;
      else if (lower.endsWith('.drc')) drcContent = text;
    }

    if (!defContent) {
      setImportError('Select an OpenROAD routed .def file (optionally alongside .tlef, .spef, .drc).');
      return;
    }

    setImporting(true);
    try {
      const res = await fetch('/api/physical-design/routing/parse-artifacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          defContent,
          lefContent: lefContent || undefined,
          spefContent: spefContent || undefined,
          drcContent: drcContent || undefined,
          projectId: project.id ?? null,
          projectTitle: project.title,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setImportError(data.error || 'Unable to parse DEF file.');
        return;
      }
      onRecordRoutingRun(data as RoutingExecutionResponse);
    } catch {
      setImportError('Failed to contact routing artifact parser.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col overflow-hidden bg-[#0B0E14] text-slate-100">
      {/* Header */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-800 bg-[#121620] px-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/15 text-sky-400">
            <Activity className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold text-slate-100">
              Interactive Routing Viewer
            </h1>
            <div className="flex items-center gap-2 truncate text-xs text-slate-400">
              <span>Stage 6.11</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-sky-300">
                {layout ? layout.designName : project.topModule || 'No Routed DEF Loaded'}
              </span>
              {layout && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {layout.segments.length} wires · {layout.vias.length} vias
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          {layout && (
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search net or cell..."
                className="w-52 rounded-lg border border-slate-700 bg-[#0B0E14] py-1.5 pl-8 pr-3 text-xs text-slate-200 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
            </div>
          )}

          <input
            ref={uploadInputRef}
            type="file"
            multiple
            accept=".def,.lef,.tlef,.spef,.drc"
            className="hidden"
            onChange={(e) => void handleUploadInViewer(e.target.files)}
          />
          <button
            type="button"
            disabled={importing}
            onClick={() => uploadInputRef.current?.click()}
            className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            {importing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileUp className="h-3.5 w-3.5 text-emerald-400" />}
            Load DEF
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/physical-design/routing')}
            className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Routing Workspace
          </button>
        </div>
      </header>

      {/* Main Split Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Layer & Inspector Panel */}
        <aside className="flex w-80 shrink-0 flex-col overflow-y-auto border-r border-slate-800 bg-[#0F131C] p-4 space-y-5 text-xs">
          {/* Search Results Quick Pick */}
          {searchQuery.trim() && layout && (
            <section className="space-y-2 rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
              <div className="font-semibold text-slate-300">Search Matches</div>
              {searchMatches.nets.length === 0 && searchMatches.cells.length === 0 ? (
                <div className="text-slate-500">No matching nets or cells.</div>
              ) : (
                <div className="space-y-1">
                  {searchMatches.nets.map((n) => (
                    <button
                      key={`sn-${n.name}`}
                      type="button"
                      onClick={() => {
                        setSelectedNetName(n.name);
                        setSelectedViaId(null);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded px-2 py-1 text-left font-mono text-[11px] text-sky-300 hover:bg-slate-800"
                    >
                      <span className="truncate">{n.name}</span>
                      <span className="text-slate-500">{n.use}</span>
                    </button>
                  ))}
                  {searchMatches.cells.map((c) => (
                    <button
                      key={`sc-${c.name}`}
                      type="button"
                      onClick={() => setSelectedComponentName(c.name)}
                      className="flex w-full cursor-pointer items-center justify-between rounded px-2 py-1 text-left font-mono text-[11px] text-amber-300 hover:bg-slate-800"
                    >
                      <span className="truncate">{c.name}</span>
                      <span className="text-slate-500">CELL</span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Layer Visibility Controls */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 font-semibold text-slate-200">
                <Layers className="h-3.5 w-3.5 text-sky-400" />
                Metal Layers
              </h2>
              {layout && (
                <span className="font-mono text-[11px] text-slate-500">
                  {layout.layerUsage.length} layer(s)
                </span>
              )}
            </div>

            {layout && layout.layerUsage.length > 0 ? (
              <div className="space-y-1.5">
                {layout.layerUsage.map((layer, idx) => {
                  const color = getLayerColor(layer.layer, idx);
                  const checked = visibleLayers[layer.layer] !== false;
                  return (
                    <label
                      key={layer.layer}
                      className="flex cursor-pointer items-center justify-between rounded-md border border-slate-800 bg-[#0B0E14] px-2.5 py-1.5"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setVisibleLayers((prev) => ({ ...prev, [layer.layer]: e.target.checked }))
                          }
                          className="rounded border-slate-700 bg-[#0B0E14] text-sky-500"
                        />
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-sm"
                          style={{ backgroundColor: color }}
                        />
                        <span className="font-mono font-medium text-slate-200">{layer.layer}</span>
                      </div>
                      <span className="font-mono text-[11px] tabular-nums text-slate-400">
                        {layer.wireCount} · {layer.wirelengthUm.toFixed(1)} µm
                      </span>
                    </label>
                  );
                })}
              </div>
            ) : (
              <p className="text-slate-500">Load a routed DEF file to toggle individual metal layers.</p>
            )}
          </section>

          {/* Structure & Net Type Toggles */}
          <section className="space-y-1.5 border-t border-slate-800 pt-4 text-slate-300">
            <div className="mb-2 font-semibold text-slate-200">Display Filters</div>
            {[
              { label: 'Standard Cells & Macros', checked: showCells, set: setShowCells },
              { label: 'I/O Pins', checked: showPins, set: setShowPins },
              { label: 'Via Cuts', checked: showVias, set: setShowVias },
              { label: 'Signal Nets', checked: showSignalNets, set: setShowSignalNets },
              { label: 'Clock Nets', checked: showClockNets, set: setShowClockNets },
              { label: 'Power / Ground Structures', checked: showPowerNets, set: setShowPowerNets },
              { label: `DRC Violation Markers (${drcViolations.length})`, checked: showDrcMarkers, set: setShowDrcMarkers },
            ].map((item) => (
              <label key={item.label} className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) => item.set(e.target.checked)}
                  className="rounded border-slate-700 bg-[#0B0E14] text-sky-500"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </section>

          {/* Net Tracing & Via Inspector */}
          <section className="space-y-3 border-t border-slate-800 pt-4">
            <h2 className="font-semibold text-slate-200">Selection Inspector</h2>

            {selectedVia && (
              <div className="rounded-lg border border-amber-500/30 bg-[#0B0E14] p-3 space-y-1.5 font-mono text-[11px]">
                <div className="font-sans font-semibold text-amber-300">Via Inspection</div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Type:</span>
                  <span className="text-slate-100">{selectedVia.viaType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Layers:</span>
                  <span className="text-sky-300">
                    {selectedVia.lowerLayer} ↔ {selectedVia.upperLayer}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Coord:</span>
                  <span className="tabular-nums">
                    ({selectedVia.x}, {selectedVia.y}) µm
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Net:</span>
                  <span className="text-slate-100">{selectedVia.netName}</span>
                </div>
              </div>
            )}

            {selectedNet ? (
              <div className="rounded-lg border border-sky-500/30 bg-[#0B0E14] p-3 space-y-2 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold text-sky-300">{selectedNet.name}</span>
                  <span className="font-mono text-slate-400">{selectedNet.use}</span>
                </div>
                <div className="space-y-1 font-mono tabular-nums text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Wirelength:</span>
                    <span>{selectedNet.wirelengthUm.toFixed(3)} µm</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Segments / Vias:</span>
                    <span>
                      {selectedNet.segments.length} / {selectedNet.vias.length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Layers:</span>
                    <span>{selectedNet.layersUsed.join(' → ') || 'Unrouted'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Driver:</span>
                    <span>
                      {selectedNet.driver
                        ? `${selectedNet.driver.instance}/${selectedNet.driver.pin}`
                        : 'Unresolved'}
                    </span>
                  </div>
                </div>

                {selectedNet.sinks.length > 0 && (
                  <div className="border-t border-slate-800 pt-2">
                    <div className="mb-1 text-slate-400">Connected Sinks ({selectedNet.sinks.length})</div>
                    <div className="max-h-24 space-y-0.5 overflow-y-auto font-mono text-[10px] text-slate-300">
                      {selectedNet.sinks.map((s, idx) => (
                        <div key={idx}>
                          {s.instance}/{s.pin}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedNetParasitics && (
                  <div className="border-t border-slate-800 pt-2 font-mono tabular-nums text-emerald-300">
                    <div>SPEF C: {selectedNetParasitics.totalCapacitancePf.toFixed(6)} pF</div>
                    <div>SPEF R: {selectedNetParasitics.totalResistanceOhm.toFixed(3)} Ω</div>
                  </div>
                )}
              </div>
            ) : selectedComponent ? (
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3 space-y-1.5 font-mono text-[11px]">
                <div className="font-sans font-semibold text-slate-200">Selected Instance</div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Name:</span>
                  <span className="text-amber-300">{selectedComponent.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Macro:</span>
                  <span>{selectedComponent.macro}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Location:</span>
                  <span className="tabular-nums">
                    ({selectedComponent.x}, {selectedComponent.y}) µm · {selectedComponent.orientation}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-slate-500">
                Click any routed wire segment, via, or standard cell on the canvas to trace driver/sink connectivity and parasitics.
              </p>
            )}

            {/* Cross-stage links */}
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('/synthesis/gate-level-viewer')}
                className="flex cursor-pointer items-center justify-between rounded border border-slate-800 bg-[#121620] px-2.5 py-1.5 text-[11px] text-slate-300 hover:bg-slate-800"
              >
                <span>Gate Viewer</span>
                <ArrowRight className="h-3 w-3 text-slate-500" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/physical-design/clock-tree-viewer')}
                className="flex cursor-pointer items-center justify-between rounded border border-slate-800 bg-[#121620] px-2.5 py-1.5 text-[11px] text-slate-300 hover:bg-slate-800"
              >
                <span>CTS Viewer</span>
                <ArrowRight className="h-3 w-3 text-slate-500" />
              </button>
            </div>
          </section>
        </aside>

        {/* Main Canvas Viewport */}
        <main className="relative flex flex-1 flex-col bg-[#090C11]">
          {layout ? (
            <>
              {/* Floating Zoom/Fit Controls */}
              <div className="absolute right-4 top-4 z-10 flex items-center gap-1 rounded-lg border border-slate-800 bg-[#121620]/95 p-1 shadow-lg">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(8, Number((z * 1.25).toFixed(2))))}
                  className="cursor-pointer rounded p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
                  title="Zoom In"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.4, Number((z / 1.25).toFixed(2))))}
                  className="cursor-pointer rounded p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
                  title="Zoom Out"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1.0);
                    setPan({ x: 0, y: 0 });
                    onClearFocusedViolation();
                  }}
                  className="cursor-pointer rounded p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
                  title="Fit to Screen"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-1 items-center justify-center overflow-hidden p-4">
                <canvas
                  ref={canvasRef}
                  width={960}
                  height={640}
                  onClick={handleCanvasClick}
                  onWheel={(e) => {
                    e.preventDefault();
                    setZoom((z) =>
                      e.deltaY < 0
                        ? Math.min(8, Number((z * 1.12).toFixed(2)))
                        : Math.max(0.4, Number((z / 1.12).toFixed(2))),
                    );
                  }}
                  onMouseDown={(e) => {
                    setDragging(true);
                    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
                  }}
                  onMouseMove={(e) => {
                    const pos = screenToUm(e.clientX, e.clientY);
                    if (pos) setCursorUm({ x: pos.xUm, y: pos.yUm });
                    if (dragging && dragStartRef.current) {
                      setPan({
                        x: dragStartRef.current.panX + (e.clientX - dragStartRef.current.x),
                        y: dragStartRef.current.panY + (e.clientY - dragStartRef.current.y),
                      });
                    }
                  }}
                  onMouseUp={() => setDragging(false)}
                  onMouseLeave={() => setDragging(false)}
                  className="max-h-full max-w-full cursor-crosshair rounded-xl border border-slate-800 bg-[#090C11]"
                />
              </div>

              <footer className="flex h-9 shrink-0 items-center justify-between border-t border-slate-800 bg-[#121620] px-4 font-mono text-[11px] tabular-nums text-slate-400">
                <div className="flex items-center gap-3">
                  <span>
                    Die: {(layout.dieArea.x2 - layout.dieArea.x1).toFixed(1)} ×{' '}
                    {(layout.dieArea.y2 - layout.dieArea.y1).toFixed(1)} µm
                  </span>
                  <span>·</span>
                  <span>DBU: {layout.dbuPerMicron}/µm</span>
                  <span>·</span>
                  <span>Zoom: {(zoom * 100).toFixed(0)}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <Crosshair className="h-3 w-3 text-slate-500" />
                  <span>
                    {cursorUm ? `X: ${cursorUm.x.toFixed(2)} µm, Y: ${cursorUm.y.toFixed(2)} µm` : 'Hover die to inspect coordinates'}
                  </span>
                </div>
              </footer>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <div className="max-w-md space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-800 bg-[#121620] text-sky-400">
                  <GitBranch className="h-6 w-6" />
                </div>
                <h2 className="text-base font-semibold text-slate-100">
                  No Routed Physical Layout Loaded
                </h2>
                <p className="text-xs leading-relaxed text-slate-400">
                  The Routing Viewer renders only genuine routed metal segments, vias, pins, and DRC markers parsed from real OpenROAD DEF artifacts. It never synthesizes fake schematic lines.
                </p>
                {importError && (
                  <div className="flex items-center justify-center gap-1.5 text-xs text-rose-400">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>{importError}</span>
                  </div>
                )}
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => uploadInputRef.current?.click()}
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500"
                  >
                    <FileUp className="h-3.5 w-3.5" />
                    Import Routed DEF
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/physical-design/routing')}
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#121620] px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
                  >
                    Open Routing Workspace
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default PhysicalRoutingViewerPage;
