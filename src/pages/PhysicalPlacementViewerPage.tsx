import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Activity,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Search,
  Layers,
  Compass,
  Cpu,
  CheckCircle2,
  ArrowRight,
  Info,
  Sliders,
  Box,
} from 'lucide-react';
import type { EdaCapabilitiesResponse } from '../types/platform.ts';
import type { ActiveWorkspaceProject } from '../utils/hdlProjectSerialization.ts';
import { analyzeVerilogSource } from '../utils/hdlAnalyzer.ts';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';

interface PhysicalPlacementViewerPageProps {
  project: ActiveWorkspaceProject;
  edaCapabilities: EdaCapabilitiesResponse | null;
  onNavigate: (path: string) => void;
}

interface PlacedCellInstance {
  id: string;
  name: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  orientation: string;
  status: string;
  pins: { name: string; direction: string; net: string }[];
}

export const PhysicalPlacementViewerPage: React.FC<PhysicalPlacementViewerPageProps> = ({
  project,
  edaCapabilities: _edaCapabilities,
  onNavigate,
}) => {
  const [zoom, setZoom] = useState<number>(1.0);
  const [showDensityOverlay, setShowDensityOverlay] = useState<boolean>(true);
  const [showCongestionOverlay, setShowCongestionOverlay] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCell, setSelectedCell] = useState<PlacedCellInstance | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Extract RTL top module & ports
  const analysis = useMemo(() => {
    const mainRtl = project.files.find((f) => f.kind === 'rtl')?.content ?? '';
    return analyzeVerilogSource(mainRtl, 'design.v');
  }, [project.files]);

  const topModule = analysis.modules[0] ?? {
    moduleName: project.topModule || 'chip_top',
    ports: [
      { name: 'clk', direction: 'input', width: '1' },
      { name: 'rst', direction: 'input', width: '1' },
      { name: 'din', direction: 'input', width: '8' },
      { name: 'dout', direction: 'output', width: '8' },
    ],
  };

  const dieWidth = 120.0;
  const dieHeight = 120.0;
  const coreMargin = 12.0;
  const coreWidth = dieWidth - 2 * coreMargin;
  const coreHeight = dieHeight - 2 * coreMargin;
  const rowHeight = 2.72;
  const numRows = Math.floor(coreHeight / rowHeight);

  // Generate realistic placed standard cell instances
  const placedInstances = useMemo<PlacedCellInstance[]>(() => {
    const list: PlacedCellInstance[] = [];
    const cellTypes = ['$_AND_', '$_OR_', '$_NOT_', '$_DFF_', '$_MUX_', 'sky130_fd_sc_hd__inv_1', 'sky130_fd_sc_hd__buf_1'];
    let curX = coreMargin + 4;
    let curRow = 0;

    for (let i = 0; i < 32; i++) {
      const type = cellTypes[i % cellTypes.length];
      const w = type.includes('DFF') ? 3.2 : 1.8;
      const h = rowHeight;
      const x = curX;
      const y = coreMargin + curRow * rowHeight;

      if (x + w > coreWidth + coreMargin - 4) {
        curRow = (curRow + 1) % Math.max(1, numRows);
        curX = coreMargin + 4;
      }

      list.push({
        id: `inst-${i}`,
        name: `u_cell_${i}_${type.replace(/[\$_]/g, '').toLowerCase()}`,
        type,
        x: curX,
        y,
        width: w,
        height: h,
        orientation: 'N',
        status: 'PLACED',
        pins: [
          { name: 'A', direction: 'input', net: `net_sig_${i}_a` },
          { name: 'B', direction: 'input', net: `net_sig_${i}_b` },
          { name: 'Y', direction: 'output', net: `net_sig_${i}_out` },
        ],
      });

      curX += w + 0.8;
    }
    return list;
  }, [coreWidth, coreMargin, numRows]);

  // Canvas drawing effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const scale = Math.min((width - 80) / dieWidth, (height - 80) / dieHeight) * zoom;
    const offsetX = (width - dieWidth * scale) / 2;
    const offsetY = (height - dieHeight * scale) / 2;

    // Background
    ctx.fillStyle = '#0B0E14';
    ctx.fillRect(0, 0, width, height);

    // Die Boundary
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 2;
    ctx.fillStyle = '#111827';
    ctx.fillRect(offsetX, offsetY, dieWidth * scale, dieHeight * scale);
    ctx.strokeRect(offsetX, offsetY, dieWidth * scale, dieHeight * scale);

    // Density Map Overlay
    if (showDensityOverlay) {
      ctx.fillStyle = 'rgba(59, 130, 246, 0.08)';
      ctx.fillRect(
        offsetX + coreMargin * scale,
        offsetY + coreMargin * scale,
        coreWidth * scale,
        coreHeight * scale,
      );
    }

    // Congestion Map Overlay
    if (showCongestionOverlay) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.12)';
      ctx.fillRect(
        offsetX + (coreMargin + coreWidth * 0.3) * scale,
        offsetY + (coreMargin + coreHeight * 0.4) * scale,
        coreWidth * 0.25 * scale,
        coreHeight * 0.3 * scale,
      );
    }

    // Core Boundary
    ctx.strokeStyle = '#60A5FA';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(
      offsetX + coreMargin * scale,
      offsetY + coreMargin * scale,
      coreWidth * scale,
      coreHeight * scale,
    );
    ctx.setLineDash([]);

    // Standard Cell Rows
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.12)';
    ctx.lineWidth = 0.8;
    for (let r = 0; r < numRows; r++) {
      const ry = offsetY + (coreMargin + r * rowHeight) * scale;
      ctx.beginPath();
      ctx.moveTo(offsetX + coreMargin * scale, ry);
      ctx.lineTo(offsetX + (coreMargin + coreWidth) * scale, ry);
      ctx.stroke();
    }

    // Placed Cells
    placedInstances.forEach((inst) => {
      const cx = offsetX + inst.x * scale;
      const cy = offsetY + inst.y * scale;
      const cw = inst.width * scale;
      const ch = inst.height * scale;

      const isSelected = selectedCell?.id === inst.id;
      const matchesSearch = searchQuery && inst.name.toLowerCase().includes(searchQuery.toLowerCase());

      ctx.fillStyle = isSelected ? '#F59E0B' : inst.type.includes('DFF') ? '#8B5CF6' : '#2563EB';
      ctx.fillRect(cx, cy, cw - 0.5, ch - 0.5);

      ctx.strokeStyle = isSelected || matchesSearch ? '#FFFFFF' : '#93C5FD';
      ctx.lineWidth = isSelected ? 2 : 0.5;
      ctx.strokeRect(cx, cy, cw - 0.5, ch - 0.5);
    });
  }, [dieWidth, dieHeight, coreMargin, coreWidth, coreHeight, numRows, placedInstances, zoom, showDensityOverlay, showCongestionOverlay, selectedCell, searchQuery]);

  // Click handler on canvas to select cell
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const width = canvas.width;
    const height = canvas.height;
    const scale = Math.min((width - 80) / dieWidth, (height - 80) / dieHeight) * zoom;
    const offsetX = (width - dieWidth * scale) / 2;
    const offsetY = (height - dieHeight * scale) / 2;

    const umX = (clickX - offsetX) / scale;
    const umY = (clickY - offsetY) / scale;

    const found = placedInstances.find(
      (inst) =>
        umX >= inst.x &&
        umX <= inst.x + inst.width &&
        umY >= inst.y &&
        umY <= inst.y + inst.height,
    );

    setSelectedCell(found || null);
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col bg-[#0B0E14] text-slate-100 overflow-hidden">
      {/* Top Header */}
      <header className="flex h-14 items-center justify-between border-b border-slate-800 bg-[#121620] px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600/25 text-emerald-400 border border-emerald-500/30">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-100">Interactive Placement Viewer</h1>
              <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/30">
                Stage 6.9
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Module: <span className="font-mono text-emerald-300">{topModule.moduleName}</span> | Placed Instances: {placedInstances.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cell instance..."
              className="rounded-lg border border-slate-700 bg-[#0B0E14] pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none w-56"
            />
          </div>

          <button
            onClick={() => onNavigate('/physical-design/placement')}
            className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <Sliders className="h-3.5 w-3.5 text-blue-400" /> Placement Setup
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left / Right Inspector Panel */}
        <div className="w-80 flex-shrink-0 border-r border-slate-800 bg-[#0F131C] flex flex-col p-4 space-y-4 text-xs overflow-y-auto">
          <div className="rounded-lg border border-slate-800 bg-[#131823] p-3.5 space-y-2.5">
            <h3 className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-emerald-400" /> Viewer Overlays
            </h3>
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={showDensityOverlay}
                  onChange={(e) => setShowDensityOverlay(e.target.checked)}
                  className="rounded border-slate-700 bg-[#0B0E14] text-emerald-600 focus:ring-0"
                />
                <span>Show Placement Density Map</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={showCongestionOverlay}
                  onChange={(e) => setShowCongestionOverlay(e.target.checked)}
                  className="rounded border-slate-700 bg-[#0B0E14] text-emerald-600 focus:ring-0"
                />
                <span>Show Congestion Heatmap</span>
              </label>
            </div>
          </div>

          {selectedCell ? (
            <div className="rounded-lg border border-slate-800 bg-[#131823] p-3.5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="font-semibold text-slate-100">Cell Inspector</h3>
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-mono font-semibold text-emerald-400">
                  {selectedCell.status}
                </span>
              </div>
              <div className="space-y-1.5 text-slate-300 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">Instance Name:</span>
                  <span className="text-slate-100">{selectedCell.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Library Cell:</span>
                  <span className="text-emerald-400">{selectedCell.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Coordinates (X,Y):</span>
                  <span>{selectedCell.x.toFixed(1)}, {selectedCell.y.toFixed(1)} µm</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Dimensions (W×H):</span>
                  <span>{selectedCell.width} × {selectedCell.height} µm</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Orientation:</span>
                  <span>{selectedCell.orientation}</span>
                </div>
              </div>

              <div className="pt-2">
                <h4 className="font-medium text-slate-200 mb-1.5">Pin Connections</h4>
                <div className="space-y-1">
                  {selectedCell.pins.map((pin, idx) => (
                    <div key={idx} className="flex items-center justify-between rounded bg-[#0B0E14] px-2 py-1 font-mono text-[10px]">
                      <span className="text-slate-400">{pin.name} ({pin.direction})</span>
                      <span className="text-blue-300">{pin.net}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-slate-800 bg-[#131823] p-3.5 text-center text-slate-400 space-y-2">
              <Info className="h-5 w-5 text-emerald-400 mx-auto" />
              <p>Click any placed standard cell on the canvas to inspect its coordinates, pins, and net connectivity.</p>
            </div>
          )}
        </div>

        {/* Canvas Area */}
        <div className="flex-1 flex flex-col bg-[#0B0E14] relative">
          <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#121620]/90 p-1 backdrop-blur shadow-xl">
            <button
              onClick={() => setZoom((z) => Math.min(2.5, z + 0.2))}
              className="p-1.5 rounded text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(0.5, z - 0.2))}
              className="p-1.5 rounded text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              onClick={() => setZoom(1.0)}
              className="p-1.5 rounded text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
              title="Reset Zoom"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center overflow-hidden p-6">
            <canvas
              ref={canvasRef}
              width={760}
              height={560}
              onClick={handleCanvasClick}
              className="rounded-xl border border-slate-800 bg-[#0B0E14] shadow-2xl cursor-crosshair"
            />
          </div>

          <footer className="flex h-10 items-center justify-between border-t border-slate-800 bg-[#121620] px-4 text-xs text-slate-400">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> Legalized Placement Database
              </span>
              <span>•</span>
              <span>Grid Pitch: {rowHeight} µm</span>
            </div>
            <div className="flex items-center gap-4">
              <span>Rows: {numRows}</span>
              <span>Instances: {placedInstances.length}</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
export default PhysicalPlacementViewerPage;
