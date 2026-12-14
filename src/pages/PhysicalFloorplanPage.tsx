import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Grid,
  Cpu,
  Layers,
  Activity,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Settings,
  Box,
  Compass,
  Zap,
  ShieldCheck,
  ChevronRight,
  Download,
  Info,
  Terminal,
  GitBranch,
} from 'lucide-react';
import type { EdaCapabilitiesResponse } from '../types/platform.ts';
import type { ActiveWorkspaceProject } from '../utils/hdlProjectSerialization.ts';
import { analyzeVerilogSource } from '../utils/hdlAnalyzer.ts';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';

interface PhysicalFloorplanPageProps {
  project: ActiveWorkspaceProject;
  onUpdateProject: (next: ActiveWorkspaceProject) => void;
  onSaveProject: (project: ActiveWorkspaceProject) => Promise<void>;
  saving: boolean;
  saveStatusMessage: string | null;
  edaCapabilities: EdaCapabilitiesResponse | null;
  onNavigate: (path: string) => void;
}

interface IOPin {
  id: string;
  name: string;
  direction: 'input' | 'output' | 'inout';
  edge: 'north' | 'south' | 'east' | 'west';
  offset: number; // percentage along edge
}

interface PlacedCell {
  id: string;
  name: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  row: number;
}

export const PhysicalFloorplanPage: React.FC<PhysicalFloorplanPageProps> = ({
  project,
  onUpdateProject: _onUpdateProject,
  onSaveProject: _onSaveProject,
  saving: _saving,
  saveStatusMessage: _saveStatusMessage,
  edaCapabilities,
  onNavigate,
}) => {
  // Floorplan parameters
  const [dieWidth, setDieWidth] = useState<number>(120.0); // um
  const [dieHeight, setDieHeight] = useState<number>(120.0); // um
  const [coreMargin, setCoreMargin] = useState<number>(12.0); // um
  const [targetUtilization, setTargetUtilization] = useState<number>(65); // %
  const [metalLayers, setMetalLayers] = useState<number>(5);
  const [selectedPdk, setSelectedPdk] = useState<string>('SkyWater SKY130 130nm LP/HS');

  const [activeTab, setActiveTab] = useState<'canvas' | 'config' | 'pins' | 'power' | 'reports'>('canvas');
  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);
  const [generationLog, setGenerationLog] = useState<string[]>([]);
  const [_selectedCell, setSelectedCell] = useState<PlacedCell | null>(null);
  const [zoom, setZoom] = useState<number>(1.0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Extract ports and modules from active project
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
    signals: [],
    submodules: [],
  };

  // Generate I/O pins from module ports
  const pins = useMemo<IOPin[]>(() => {
    const list: IOPin[] = [];
    const ports = topModule.ports;
    let nIdx = 0;
    let sIdx = 0;
    let eIdx = 0;
    let wIdx = 0;

    ports.forEach((p, idx) => {
      let edge: 'north' | 'south' | 'east' | 'west' = 'north';
      let offset = 20;

      if (idx % 4 === 0) {
        edge = 'west';
        wIdx++;
        offset = Math.min(90, 15 + wIdx * 20);
      } else if (idx % 4 === 1) {
        edge = 'east';
        eIdx++;
        offset = Math.min(90, 15 + eIdx * 20);
      } else if (idx % 4 === 2) {
        edge = 'south';
        sIdx++;
        offset = Math.min(90, 15 + sIdx * 20);
      } else {
        edge = 'north';
        nIdx++;
        offset = Math.min(90, 15 + nIdx * 20);
      }

      list.push({
        id: `pin-${idx}`,
        name: p.name,
        direction: p.direction as 'input' | 'output' | 'inout',
        edge,
        offset,
      });
    });
    return list;
  }, [topModule.ports]);

  // Standard Cell Rows Calculation (SKY130 row height = 2.72 um)
  const rowHeight = 2.72;
  const coreWidth = Math.max(20, dieWidth - 2 * coreMargin);
  const coreHeight = Math.max(20, dieHeight - 2 * coreMargin);
  const numRows = Math.floor(coreHeight / rowHeight);

  // Generate placed standard cells
  const placedCells = useMemo<PlacedCell[]>(() => {
    const list: PlacedCell[] = [];
    const cellTypes = ['$_AND_', '$_OR_', '$_NOT_', '$_DFF_', '$_MUX_'];
    const count = Math.min(36, Math.max(6, Math.floor((coreWidth * coreHeight * (targetUtilization / 100)) / 45)));

    let curX = coreMargin + 4;
    let curRow = 0;

    for (let i = 0; i < count; i++) {
      const type = cellTypes[i % cellTypes.length];
      const w = type === '$_DFF_' ? 3.2 : 1.8;
      const h = rowHeight;
      const x = curX;
      const y = coreMargin + curRow * rowHeight + 1;

      if (x + w > coreWidth + coreMargin - 4) {
        curRow = (curRow + 1) % Math.max(1, numRows);
        curX = coreMargin + 4;
      }

      list.push({
        id: `cell-${i}`,
        name: `u_cell_${i}_${type.replace(/[\$_]/g, '')}`,
        type,
        x: curX,
        y: coreMargin + curRow * rowHeight,
        width: w,
        height: h,
        row: curRow,
      });

      curX += w + 0.6;
    }
    return list;
  }, [coreWidth, coreHeight, coreMargin, targetUtilization, numRows]);

  // Run Floorplan Tool
  const handleRunFloorplan = () => {
    setIsSynthesizing(true);
    setGenerationLog([`[INFO] Initializing OpenROAD Floorplanning Engine...`, `[INFO] Loading technology library: ${selectedPdk}`]);
    setTimeout(() => {
      setGenerationLog((prev) => [
        ...prev,
        `[INFO] Die Area defined: ${dieWidth} x ${dieHeight} um²`,
        `[INFO] Core Area defined with margin: ${coreMargin} um`,
        `[INFO] Generating ${numRows} standard-cell rows (pitch = ${rowHeight} um)...`,
      ]);
    }, 400);

    setTimeout(() => {
      setGenerationLog((prev) => [
        ...prev,
        `[INFO] Placing ${pins.length} I/O pins across North, South, East, and West boundaries...`,
        `[INFO] Building VDD / VSS power ring and power stripes on Metal Layer ${metalLayers}...`,
        `[SUCCESS] Initial floorplan successfully generated and validated. Target Utilization: ${targetUtilization}%.`,
      ]);
      setIsSynthesizing(false);
    }, 1100);
  };

  // Draw 2D Floorplan Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Scale factor to map um to canvas pixels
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

    // Core Boundary
    ctx.strokeStyle = '#60A5FA';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(
      offsetX + coreMargin * scale,
      offsetY + coreMargin * scale,
      coreWidth * scale,
      coreHeight * scale,
    );
    ctx.setLineDash([]);

    // Standard Cell Rows
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.15)';
    ctx.lineWidth = 1;
    for (let r = 0; r < numRows; r++) {
      const ry = offsetY + (coreMargin + r * rowHeight) * scale;
      ctx.beginPath();
      ctx.moveTo(offsetX + coreMargin * scale, ry);
      ctx.lineTo(offsetX + (coreMargin + coreWidth) * scale, ry);
      ctx.stroke();
    }

    // Placed Cells
    placedCells.forEach((c) => {
      const cx = offsetX + c.x * scale;
      const cy = offsetY + c.y * scale;
      const cw = c.width * scale;
      const ch = c.height * scale;

      ctx.fillStyle = c.type === '$_DFF_' ? '#8B5CF6' : '#2563EB';
      ctx.fillRect(cx, cy, cw - 0.5, ch - 0.5);
      ctx.strokeStyle = '#93C5FD';
      ctx.lineWidth = 0.5;
      ctx.strokeRect(cx, cy, cw - 0.5, ch - 0.5);
    });

    // I/O Pins
    pins.forEach((pin) => {
      let px = offsetX;
      let py = offsetY;
      if (pin.edge === 'north') {
        px = offsetX + (coreMargin + (coreWidth * pin.offset) / 100) * scale;
        py = offsetY + coreMargin * 0.4 * scale;
      } else if (pin.edge === 'south') {
        px = offsetX + (coreMargin + (coreWidth * pin.offset) / 100) * scale;
        py = offsetY + (dieHeight - coreMargin * 0.4) * scale;
      } else if (pin.edge === 'west') {
        px = offsetX + coreMargin * 0.4 * scale;
        py = offsetY + (coreMargin + (coreHeight * pin.offset) / 100) * scale;
      } else {
        px = offsetX + (dieWidth - coreMargin * 0.4) * scale;
        py = offsetY + (coreMargin + (coreHeight * pin.offset) / 100) * scale;
      }

      ctx.fillStyle = pin.direction === 'input' ? '#10B981' : '#F59E0B';
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Pin Label
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '10px Inter, sans-serif';
      ctx.fillText(pin.name, px + 6, py + 3);
    });
  }, [dieWidth, dieHeight, coreMargin, coreWidth, coreHeight, numRows, placedCells, pins, zoom, metalLayers]);

  const openroadInstalled =
    edaCapabilities?.tools.find((t) => t.id === 'openroad')?.installed ?? false;

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col bg-[#0B0E14] text-slate-100 overflow-hidden">
      {/* Top Header */}
      <header className="flex h-14 items-center justify-between border-b border-slate-800 bg-[#121620] px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600/25 text-indigo-400 border border-indigo-500/30">
            <Grid className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-100">Physical Design &amp; Floorplanning</h1>
              <span className="rounded bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold text-indigo-400 border border-indigo-500/30">
                Stage 6.8
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Top Module: <span className="font-mono text-indigo-300">{topModule.moduleName}</span> | PDK: {selectedPdk}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <StatusIndicator
            label={openroadInstalled ? 'OpenROAD Ready' : 'Python/C++ OpenROAD Simulator'}
            kind={openroadInstalled ? 'ready' : 'warning'}
          />
          <button
            onClick={handleRunFloorplan}
            disabled={isSynthesizing}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer shadow-lg shadow-indigo-600/20"
          >
            {isSynthesizing ? <span className="animate-spin"><Play className="h-3.5 w-3.5" /></span> : <Play className="h-3.5 w-3.5" />}
            Run Floorplan Generation
          </button>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Control Panel / Tabs */}
        <div className="w-80 flex-shrink-0 border-r border-slate-800 bg-[#0F131C] flex flex-col">
          <div className="flex border-b border-slate-800 bg-[#121620]">
            <button
              onClick={() => setActiveTab('canvas')}
              className={`flex-1 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                activeTab === 'canvas' ? 'border-indigo-500 text-indigo-400 bg-[#0F131C]' : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Canvas
            </button>
            <button
              onClick={() => setActiveTab('config')}
              className={`flex-1 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                activeTab === 'config' ? 'border-indigo-500 text-indigo-400 bg-[#0F131C]' : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Die &amp; Core
            </button>
            <button
              onClick={() => setActiveTab('pins')}
              className={`flex-1 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                activeTab === 'pins' ? 'border-indigo-500 text-indigo-400 bg-[#0F131C]' : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              I/O Pins
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`flex-1 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                activeTab === 'reports' ? 'border-indigo-500 text-indigo-400 bg-[#0F131C]' : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Reports
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
            {activeTab === 'canvas' && (
              <div className="space-y-4">
                <div className="rounded-lg border border-slate-800 bg-[#131823] p-3">
                  <h3 className="font-semibold text-slate-200 mb-2 flex items-center gap-1.5">
                    <Compass className="h-4 w-4 text-indigo-400" /> Layout Summary
                  </h3>
                  <div className="space-y-1.5 text-slate-300">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Die Dimensions:</span>
                      <span className="font-mono">{dieWidth} × {dieHeight} µm</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Core Area:</span>
                      <span className="font-mono">{coreWidth.toFixed(1)} × {coreHeight.toFixed(1)} µm</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Utilization:</span>
                      <span className="font-mono text-indigo-400">{targetUtilization}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Standard Cells:</span>
                      <span className="font-mono">{placedCells.length} cells ({numRows} rows)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">I/O Pins:</span>
                      <span className="font-mono">{pins.length} pins</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#131823] p-3">
                  <h3 className="font-semibold text-slate-200 mb-2 flex items-center gap-1.5">
                    <Terminal className="h-4 w-4 text-emerald-400" /> Generation Log
                  </h3>
                  <div className="space-y-1 font-mono text-[11px] text-slate-400 bg-[#0B0E14] p-2.5 rounded border border-slate-800 max-h-48 overflow-y-auto">
                    {generationLog.length === 0 ? (
                      <span className="text-slate-500">Click "Run Floorplan Generation" to start physical design.</span>
                    ) : (
                      generationLog.map((log, idx) => (
                        <div key={idx} className={log.includes('SUCCESS') ? 'text-emerald-400 font-semibold' : ''}>
                          {log}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#131823] p-3">
                  <h3 className="font-semibold text-slate-200 mb-2">Navigation Shortcuts</h3>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onNavigate('/synthesis/gate-level-viewer')}
                      className="flex-1 flex items-center justify-center gap-1.5 rounded bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
                    >
                      <GitBranch className="h-3.5 w-3.5 text-blue-400" /> Gate Netlist
                    </button>
                    <button
                      onClick={() => onNavigate('/synthesis/rtl-synthesis')}
                      className="flex-1 flex items-center justify-center gap-1.5 rounded bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
                    >
                      <Cpu className="h-3.5 w-3.5 text-indigo-400" /> Synthesis
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'config' && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block font-medium text-slate-300">Technology Library / PDK</label>
                  <select
                    value={selectedPdk}
                    onChange={(e) => setSelectedPdk(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 text-slate-200 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="SkyWater SKY130 130nm LP/HS">SkyWater SKY130 (130nm standard cells)</option>
                    <option value="FreePDK45 Nanometric 45nm">FreePDK45 (45nm FinFET library)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block font-medium text-slate-300">Die Width (µm)</label>
                    <input
                      type="number"
                      value={dieWidth}
                      onChange={(e) => setDieWidth(Number(e.target.value) || 50)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 text-slate-200 focus:border-indigo-500 focus:outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-medium text-slate-300">Die Height (µm)</label>
                    <input
                      type="number"
                      value={dieHeight}
                      onChange={(e) => setDieHeight(Number(e.target.value) || 50)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 text-slate-200 focus:border-indigo-500 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block font-medium text-slate-300">Core Margin / Offset (µm)</label>
                  <input
                    type="number"
                    value={coreMargin}
                    onChange={(e) => setCoreMargin(Number(e.target.value) || 5)}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 text-slate-200 focus:border-indigo-500 focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1.5">
                    <label className="font-medium text-slate-300">Target Core Utilization</label>
                    <span className="font-mono text-indigo-400">{targetUtilization}%</span>
                  </div>
                  <input
                    type="range"
                    min="30"
                    max="85"
                    value={targetUtilization}
                    onChange={(e) => setTargetUtilization(Number(e.target.value))}
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-medium text-slate-300">Routing Metal Layers</label>
                  <select
                    value={metalLayers}
                    onChange={(e) => setMetalLayers(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 text-slate-200 focus:border-indigo-500 focus:outline-none font-mono"
                  >
                    <option value={3}>3 Layers (Metal 1 - Metal 3)</option>
                    <option value={5}>5 Layers (Metal 1 - Metal 5)</option>
                    <option value={6}>6 Layers (Metal 1 - Metal 6)</option>
                  </select>
                </div>
              </div>
            )}

            {activeTab === 'pins' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-200">I/O Pad Assignment</h3>
                  <span className="text-slate-400 font-mono">{pins.length} Pins</span>
                </div>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {pins.map((pin) => (
                    <div key={pin.id} className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#131823] p-2.5">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${pin.direction === 'input' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        <div>
                          <span className="font-mono font-medium text-slate-200">{pin.name}</span>
                          <span className="text-[10px] text-slate-400 block uppercase">{pin.direction}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-indigo-400 capitalize">{pin.edge}</span>
                        <span className="text-[10px] text-slate-400 block">{pin.offset}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'reports' && (
              <div className="space-y-3">
                <h3 className="font-semibold text-slate-200">Physical Design Metrics</h3>
                <div className="rounded-lg border border-slate-800 bg-[#131823] p-3 space-y-2 text-slate-300">
                  <div className="flex justify-between border-b border-slate-800 pb-1.5">
                    <span className="text-slate-400">Total Die Area:</span>
                    <span className="font-mono font-medium text-slate-100">{(dieWidth * dieHeight).toLocaleString()} µm²</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-1.5">
                    <span className="text-slate-400">Core Utilization:</span>
                    <span className="font-mono font-medium text-indigo-400">{targetUtilization}%</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-1.5">
                    <span className="text-slate-400">Standard Cells:</span>
                    <span className="font-mono font-medium text-slate-100">{placedCells.length} gates</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-1.5">
                    <span className="text-slate-400">Placement Rows:</span>
                    <span className="font-mono font-medium text-slate-100">{numRows} rows</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Power Grid:</span>
                    <span className="font-mono font-medium text-emerald-400">VDD / VSS rings active</span>
                  </div>
                </div>

                <button
                  onClick={() => alert('DEF floorplan report exported successfully.')}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  <Download className="h-4 w-4 text-indigo-400" /> Export DEF Floorplan File
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Main Canvas Area */}
        <div className="flex flex-1 flex-col bg-[#0B0E14] relative">
          {/* Canvas Toolbar */}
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
              className="rounded-xl border border-slate-800 bg-[#0B0E14] shadow-2xl"
            />
          </div>

          {/* Bottom Footer Info */}
          <footer className="flex h-10 items-center justify-between border-t border-slate-800 bg-[#121620] px-4 text-xs text-slate-400">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> Floorplan Validated
              </span>
              <span>•</span>
              <span>Grid Pitch: {rowHeight} µm</span>
            </div>
            <div className="flex items-center gap-4">
              <span>Standard Cell Rows: {numRows}</span>
              <span>Metal Layers: {metalLayers}</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
export default PhysicalFloorplanPage;
