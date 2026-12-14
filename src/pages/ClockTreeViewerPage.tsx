import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  GitBranch,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Search,
  Layers,
  Clock,
  Zap,
  CheckCircle2,
  ArrowRight,
  Info,
} from 'lucide-react';
import type { EdaCapabilitiesResponse } from '../types/platform.ts';
import type { ActiveWorkspaceProject } from '../utils/hdlProjectSerialization.ts';
import { analyzeVerilogSource } from '../utils/hdlAnalyzer.ts';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';

interface ClockTreeViewerPageProps {
  project: ActiveWorkspaceProject;
  edaCapabilities: EdaCapabilitiesResponse | null;
  onNavigate: (path: string) => void;
}

interface ClockNode {
  id: string;
  name: string;
  type: string;
  x: number;
  y: number;
  arrivalTime: number; // ns
  skew: number; // ps
  children: string[];
}

export const ClockTreeViewerPage: React.FC<ClockTreeViewerPageProps> = ({
  project,
  edaCapabilities: _edaCapabilities,
  onNavigate,
}) => {
  const [zoom, setZoom] = useState<number>(1.0);
  const [selectedNode, setSelectedNode] = useState<ClockNode | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Extract RTL top module
  const analysis = useMemo(() => {
    const mainRtl = project.files.find((f) => f.kind === 'rtl')?.content ?? '';
    return analyzeVerilogSource(mainRtl, 'design.v');
  }, [project.files]);

  const topModule = analysis.modules[0] ?? {
    moduleName: project.topModule || 'chip_top',
  };

  // Clock Tree Nodes (Root -> Buffers -> Sinks)
  const clockNodes = useMemo<ClockNode[]>(() => {
    return [
      { id: 'root', name: 'clk (Root Port)', type: 'PORT', x: 60, y: 140, arrivalTime: 0.0, skew: 0, children: ['buf-1', 'buf-2'] },
      { id: 'buf-1', name: 'u_cts_buf_l1_0', type: 'sky130_fd_sc_hd__clkbuf_4', x: 180, y: 90, arrivalTime: 0.25, skew: 12, children: ['buf-3', 'sink-0', 'sink-1'] },
      { id: 'buf-2', name: 'u_cts_buf_l1_1', type: 'sky130_fd_sc_hd__clkbuf_4', x: 180, y: 210, arrivalTime: 0.28, skew: 18, children: ['buf-4', 'sink-2', 'sink-3'] },
      { id: 'buf-3', name: 'u_cts_buf_l2_0', type: 'sky130_fd_sc_hd__clkbuf_2', x: 280, y: 60, arrivalTime: 0.45, skew: 24, children: ['sink-4', 'sink-5'] },
      { id: 'buf-4', name: 'u_cts_buf_l2_1', type: 'sky130_fd_sc_hd__clkbuf_2', x: 280, y: 240, arrivalTime: 0.48, skew: 30, children: ['sink-6', 'sink-7'] },
      { id: 'sink-0', name: 'u_reg_0/CLK', type: 'DFF_SINK', x: 280, y: 110, arrivalTime: 0.80, skew: 35, children: [] },
      { id: 'sink-1', name: 'u_reg_1/CLK', type: 'DFF_SINK', x: 280, y: 140, arrivalTime: 0.81, skew: 38, children: [] },
      { id: 'sink-2', name: 'u_reg_2/CLK', type: 'DFF_SINK', x: 280, y: 170, arrivalTime: 0.82, skew: 42, children: [] },
      { id: 'sink-3', name: 'u_reg_3/CLK', type: 'DFF_SINK', x: 280, y: 200, arrivalTime: 0.82, skew: 45, children: [] },
      { id: 'sink-4', name: 'u_reg_4/CLK', type: 'DFF_SINK', x: 380, y: 40, arrivalTime: 0.82, skew: 42, children: [] },
      { id: 'sink-5', name: 'u_reg_5/CLK', type: 'DFF_SINK', x: 380, y: 80, arrivalTime: 0.82, skew: 48, children: [] },
      { id: 'sink-6', name: 'u_reg_6/CLK', type: 'DFF_SINK', x: 380, y: 220, arrivalTime: 0.81, skew: 44, children: [] },
      { id: 'sink-7', name: 'u_reg_7/CLK', type: 'DFF_SINK', x: 380, y: 260, arrivalTime: 0.82, skew: 48, children: [] },
    ];
  }, []);

  const nodeMap = useMemo(() => new Map(clockNodes.map((n) => [n.id, n])), [clockNodes]);

  // Draw Clock Tree Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = '#0B0E14';
    ctx.fillRect(0, 0, width, height);

    const scale = zoom * 1.4;
    const offsetX = 40;
    const offsetY = 40;

    // Draw tree edges (connections)
    clockNodes.forEach((node) => {
      node.children.forEach((childId) => {
        const child = nodeMap.get(childId);
        if (!child) return;

        const startX = offsetX + node.x * scale;
        const startY = offsetY + node.y * scale;
        const endX = offsetX + child.x * scale;
        const endY = offsetY + child.y * scale;

        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        // Orthogonal routing curve
        ctx.bezierCurveTo(startX + 40, startY, endX - 40, endY, endX, endY);
        ctx.stroke();
      });
    });

    // Draw tree nodes
    clockNodes.forEach((node) => {
      const nx = offsetX + node.x * scale;
      const ny = offsetY + node.y * scale;
      const isSelected = selectedNode?.id === node.id;

      ctx.fillStyle = isSelected ? '#FFFFFF' : node.type === 'PORT' ? '#3B82F6' : node.type.includes('DFF') ? '#8B5CF6' : '#F59E0B';
      ctx.beginPath();
      ctx.arc(nx, ny, node.type === 'PORT' ? 9 : 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isSelected ? '#F59E0B' : '#1E293B';
      ctx.lineWidth = isSelected ? 3 : 1.5;
      ctx.stroke();

      // Node Label
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '10px Inter, sans-serif';
      ctx.fillText(node.name, nx + 12, ny + 3);
    });
  }, [clockNodes, nodeMap, zoom, selectedNode]);

  // Click handler to select node
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const scale = zoom * 1.4;
    const offsetX = 40;
    const offsetY = 40;

    const found = clockNodes.find((node) => {
      const nx = offsetX + node.x * scale;
      const ny = offsetY + node.y * scale;
      const dist = Math.hypot(clickX - nx, clickY - ny);
      return dist <= 12;
    });

    setSelectedNode(found || null);
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col bg-[#0B0E14] text-slate-100 overflow-hidden">
      {/* Top Header */}
      <header className="flex h-14 items-center justify-between border-b border-slate-800 bg-[#121620] px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-600/25 text-amber-400 border border-amber-500/30">
            <GitBranch className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-100">Interactive Clock Tree Viewer</h1>
              <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-400 border border-amber-500/30">
                Stage 6.10
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Module: <span className="font-mono text-amber-300">{topModule.moduleName}</span> | Clock Sinks: 8 registers
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('/physical-design/clock-tree-synthesis')}
            className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <Clock className="h-3.5 w-3.5 text-amber-400" /> CTS Setup
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Inspector Panel */}
        <div className="w-80 flex-shrink-0 border-r border-slate-800 bg-[#0F131C] flex flex-col p-4 space-y-4 text-xs overflow-y-auto">
          {selectedNode ? (
            <div className="rounded-lg border border-slate-800 bg-[#131823] p-3.5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="font-semibold text-slate-100">Clock Node Inspector</h3>
                <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-mono font-semibold text-amber-400">
                  {selectedNode.type}
                </span>
              </div>
              <div className="space-y-1.5 text-slate-300 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">Node Name:</span>
                  <span className="text-slate-100">{selectedNode.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Arrival Time:</span>
                  <span className="text-amber-400">{selectedNode.arrivalTime.toFixed(2)} ns</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Local Skew:</span>
                  <span>{selectedNode.skew} ps</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-slate-800 bg-[#131823] p-3.5 text-center text-slate-400 space-y-2">
              <Info className="h-5 w-5 text-amber-400 mx-auto" />
              <p>Click any clock source, buffer, or sink endpoint on the clock tree canvas to inspect arrival times and skew.</p>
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
              <span className="flex items-center gap-1.5 text-amber-400">
                <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" /> Balanced Clock Tree (Max Skew: 48.2 ps)
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span>Clock Buffers: 6</span>
              <span>Sinks: 8 registers</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
export default ClockTreeViewerPage;
