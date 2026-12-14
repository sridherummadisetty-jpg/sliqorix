import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  BaseEdge,
  Controls,
  EdgeLabelRenderer,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
  ReactFlowProvider,
  getSmoothStepPath,
  useReactFlow,
  type EdgeProps,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  AlertTriangle,
  ArrowRight,
  Box,
  ChevronRight,
  Cpu,
  GitBranch,
  Layers,
  Maximize2,
  RotateCcw,
  Search,
} from 'lucide-react';
import type {
  RtlCellInfo,
  RtlEdgeInfo,
  RtlModuleData,
  RtlNetInfo,
  RtlPortInfo,
} from '../../types/platform.ts';
import {
  layoutRtlModuleToFlowGraph,
  type RtlCellNodeData,
  type RtlEdgeData,
  type RtlFlowEdge,
  type RtlFlowNode,
  type RtlPortNodeData,
} from '../../engine/rtl/yosysToFlowGraph.ts';
import { EmptyState } from '../ui/EmptyState.tsx';

export type RtlSchematicSelection =
  | { kind: 'port'; moduleName: string; port: RtlPortInfo }
  | { kind: 'cell'; moduleName: string; cell: RtlCellInfo }
  | { kind: 'net'; moduleName: string; edge: RtlEdgeInfo; net: RtlNetInfo | null };

interface RtlSchematicCanvasProps {
  activeModule: RtlModuleData | null;
  availableModules: string[];
  breadcrumbs: { instanceName: string; moduleName: string }[];
  onNavigateBreadcrumb: (index: number) => void;
  onDrillIntoModule: (instanceName: string, moduleName: string) => void;
  flattened: boolean;
  onToggleFlattened: (next: boolean) => void;
  isOutdated: boolean;
  schematicRevision: string | null;
  currentRevision: string;
  lastErrorBanner: string | null;
  highlightedSignal: string | null;
  simValuesByName: Record<string, string>;
  onSelectElement: (selection: RtlSchematicSelection) => void;
  yosysAvailable: boolean;
}

const CELL_STYLES: Record<
  RtlCellInfo['kind'],
  { border: string; headerBg: string; badge: string; accent: string }
> = {
  gate: {
    border: 'border-sky-500/50',
    headerBg: 'bg-sky-950/60',
    badge: 'text-sky-300',
    accent: '#38BDF8',
  },
  mux: {
    border: 'border-amber-500/50',
    headerBg: 'bg-amber-950/50',
    badge: 'text-amber-300',
    accent: '#F59E0B',
  },
  adder: {
    border: 'border-emerald-500/50',
    headerBg: 'bg-emerald-950/50',
    badge: 'text-emerald-300',
    accent: '#10B981',
  },
  comparator: {
    border: 'border-cyan-500/50',
    headerBg: 'bg-cyan-950/50',
    badge: 'text-cyan-300',
    accent: '#06B6D4',
  },
  register: {
    border: 'border-violet-500/60',
    headerBg: 'bg-violet-950/60',
    badge: 'text-violet-300',
    accent: '#A78BFA',
  },
  memory: {
    border: 'border-fuchsia-500/50',
    headerBg: 'bg-fuchsia-950/50',
    badge: 'text-fuchsia-300',
    accent: '#E879F9',
  },
  instance: {
    border: 'border-blue-500/70',
    headerBg: 'bg-blue-950/70',
    badge: 'text-blue-200',
    accent: '#3B82F6',
  },
  operator: {
    border: 'border-slate-600',
    headerBg: 'bg-slate-800/70',
    badge: 'text-slate-300',
    accent: '#94A3B8',
  },
};

const RtlPortNode: React.FC<NodeProps> = ({ data, selected }) => {
  const portData = data as RtlPortNodeData;
  const { port, highlighted, simValue } = portData;
  const isInput = port.direction === 'input';

  return (
    <div
      className={`relative min-w-[144px] rounded-lg border px-3 py-2 text-xs shadow-md transition-all ${
        highlighted || selected
          ? 'border-sky-400 bg-[#122036] ring-2 ring-sky-400/40'
          : isInput
            ? 'border-emerald-500/50 bg-[#0F1B1D]'
            : 'border-blue-500/50 bg-[#101827]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${
            isInput
              ? 'bg-emerald-950/80 text-emerald-300'
              : port.direction === 'output'
                ? 'bg-blue-950/80 text-sky-300'
                : 'bg-amber-950/80 text-amber-300'
          }`}
        >
          {port.direction === 'input' ? 'IN' : port.direction === 'output' ? 'OUT' : 'IO'}
        </span>
        {port.width > 1 && (
          <span className="font-mono text-[10px] text-slate-400">
            [{port.width - 1}:0]
          </span>
        )}
      </div>

      <div className="mt-1 flex items-center justify-between gap-2">
        <span className="truncate font-mono text-xs font-semibold text-slate-100">
          {port.name}
        </span>
        {simValue !== null && (
          <span className="rounded bg-slate-900/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-300 tabular-nums">
            {simValue}
          </span>
        )}
      </div>

      <Handle
        id="pin"
        type={isInput ? 'source' : 'target'}
        position={isInput ? Position.Right : Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-[#0B0E14] !bg-sky-400"
      />
    </div>
  );
};

const RtlCellNode: React.FC<NodeProps> = ({ data, selected }) => {
  const cellData = data as RtlCellNodeData;
  const { cell, highlighted, canDrillInto } = cellData;
  const style = CELL_STYLES[cell.kind] ?? CELL_STYLES.operator;

  const inputs = cell.connections.filter((c) => c.direction === 'input');
  const outputs = cell.connections.filter((c) => c.direction !== 'input');
  const rows = Math.max(inputs.length, outputs.length, 1);

  return (
    <div
      className={`min-w-[164px] rounded-xl border bg-[#131720] shadow-lg transition-all ${
        highlighted || selected
          ? 'border-sky-400 ring-2 ring-sky-400/40'
          : style.border
      }`}
    >
      <div
        className={`flex items-center justify-between gap-2 rounded-t-[10px] border-b border-slate-800/80 px-2.5 py-1.5 ${style.headerBg}`}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {cell.kind === 'instance' ? (
            <Box className="h-3.5 w-3.5 shrink-0 text-sky-300" />
          ) : (
            <Cpu className="h-3.5 w-3.5 shrink-0 text-slate-300" />
          )}
          <span className={`truncate font-mono text-[11px] font-bold ${style.badge}`}>
            {cell.label}
          </span>
        </div>
        {canDrillInto && (
          <span className="rounded bg-blue-600/30 px-1.5 py-0.5 text-[9px] font-semibold text-sky-200">
            Submodule
          </span>
        )}
      </div>

      {!cell.hideName && (
        <div className="border-b border-slate-800/60 px-2.5 py-1 font-mono text-[10px] text-slate-400 truncate">
          {cell.instanceName}
        </div>
      )}

      <div className="space-y-1.5 py-2">
        {Array.from({ length: rows }).map((_, rowIdx) => {
          const inConn = inputs[rowIdx];
          const outConn = outputs[rowIdx];
          return (
            <div
              key={rowIdx}
              className="relative flex min-h-[20px] items-center justify-between gap-4 px-2.5 text-[10px] font-mono"
            >
              <div className="relative flex items-center gap-1 text-slate-300">
                {inConn && (
                  <>
                    <Handle
                      id={`in:${inConn.portName}`}
                      type="target"
                      position={Position.Left}
                      className="!-left-[15px] !h-2.5 !w-2.5 !border-2 !border-[#0B0E14] !bg-amber-400"
                    />
                    <span>{inConn.portName}</span>
                    {inConn.width > 1 && (
                      <span className="text-[9px] text-slate-500">[{inConn.width - 1}:0]</span>
                    )}
                    {inConn.constantValue && (
                      <span className="rounded bg-amber-950/70 px-1 text-[9px] text-amber-300">
                        {inConn.constantValue}
                      </span>
                    )}
                  </>
                )}
              </div>

              <div className="relative flex items-center gap-1 text-right text-slate-200">
                {outConn && (
                  <>
                    {outConn.width > 1 && (
                      <span className="text-[9px] text-slate-500">[{outConn.width - 1}:0]</span>
                    )}
                    <span>{outConn.portName}</span>
                    <Handle
                      id={`out:${outConn.portName}`}
                      type="source"
                      position={Position.Right}
                      className="!-right-[15px] !h-2.5 !w-2.5 !border-2 !border-[#0B0E14] !bg-sky-400"
                    />
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const RtlWireEdge: React.FC<EdgeProps> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}) => {
  const edgeData = data as RtlEdgeData | undefined;
  const rtlEdge = edgeData?.rtlEdge;
  const highlighted = Boolean(edgeData?.highlighted || selected);
  const width = rtlEdge?.width ?? 1;
  const isBus = width > 1;

  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX: Number.isFinite(sourceX) ? sourceX : 0,
    sourceY: Number.isFinite(sourceY) ? sourceY : 0,
    sourcePosition,
    targetX: Number.isFinite(targetX) ? targetX : 100,
    targetY: Number.isFinite(targetY) ? targetY : 0,
    targetPosition,
    borderRadius: 8,
  });

  const strokeColor = highlighted ? '#38BDF8' : isBus ? '#60A5FA' : '#64748B';
  const strokeWidth = highlighted ? (isBus ? 3.5 : 2.5) : isBus ? 2.4 : 1.5;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: strokeColor,
          strokeWidth,
        }}
      />
      {rtlEdge && (!rtlEdge.isInternalSynthesized || highlighted || isBus) && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
            }}
            className={`rounded border px-1.5 py-0.5 font-mono text-[9.5px] shadow-sm transition-colors ${
              highlighted
                ? 'border-sky-400 bg-sky-950/95 text-sky-200'
                : 'border-slate-800 bg-[#0B0E14]/90 text-slate-300'
            }`}
          >
            {rtlEdge.isInternalSynthesized ? `net` : rtlEdge.netName}
            {isBus ? ` [${width - 1}:0]` : ''}
            {edgeData?.simValue ? ` = ${edgeData.simValue}` : ''}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
};

const NODE_TYPES = {
  rtlPort: RtlPortNode,
  rtlCell: RtlCellNode,
};

const EDGE_TYPES = {
  rtlWire: RtlWireEdge,
};

const RtlSchematicCanvasInner: React.FC<RtlSchematicCanvasProps> = ({
  activeModule,
  availableModules,
  breadcrumbs,
  onNavigateBreadcrumb,
  onDrillIntoModule,
  flattened,
  onToggleFlattened,
  isOutdated,
  schematicRevision,
  currentRevision,
  lastErrorBanner,
  highlightedSignal,
  simValuesByName,
  onSelectElement,
  yosysAvailable,
}) => {
  const { fitView, setCenter } = useReactFlow();
  const [nodes, setNodes] = useState<RtlFlowNode[]>([]);
  const [edges, setEdges] = useState<RtlFlowEdge[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [layoutNonce, setLayoutNonce] = useState(0);

  const availableSet = useMemo(() => new Set(availableModules), [availableModules]);

  const effectiveHighlight = searchTerm.trim() || highlightedSignal;

  useEffect(() => {
    let cancelled = false;
    if (!activeModule) {
      setNodes([]);
      setEdges([]);
      return;
    }

    layoutRtlModuleToFlowGraph(activeModule, {
      availableModules: availableSet,
      highlightedNetOrNode: effectiveHighlight,
      simValuesByName,
    }).then((graph) => {
      if (cancelled) return;
      setNodes(graph.nodes);
      setEdges(graph.edges);
      window.requestAnimationFrame(() => {
        fitView({ padding: 0.16, duration: 220 });
      });
    });

    return () => {
      cancelled = true;
    };
  }, [
    activeModule,
    availableSet,
    effectiveHighlight,
    simValuesByName,
    layoutNonce,
    fitView,
  ]);

  const handleSearchJump = useCallback(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return;
    const matchedNode = nodes.find((n) => {
      if (n.data.nodeRole === 'port') {
        return n.data.port.name.toLowerCase().includes(q);
      }
      return (
        n.data.cell.instanceName.toLowerCase().includes(q) ||
        n.data.cell.label.toLowerCase().includes(q)
      );
    });
    if (matchedNode) {
      setCenter(matchedNode.position.x + 80, matchedNode.position.y + 30, {
        zoom: 1.15,
        duration: 280,
      });
    }
  }, [searchTerm, nodes, setCenter]);

  if (!yosysAvailable && !activeModule) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <EmptyState
          title="Yosys RTL engine unavailable"
          description="Yosys is required to elaborate Verilog HDL into genuine RTL netlists. VLSI Studio never synthesizes fake schematics from regex guesses."
        />
      </div>
    );
  }

  if (!activeModule) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <EmptyState
          title="No RTL schematic generated yet"
          description="Click Generate RTL (or edit your Verilog module) to elaborate the design via Yosys and inspect its interactive hardware schematic."
        />
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-[380px] flex-col overflow-hidden bg-[#0B0E14]">
      {/* Schematic Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#131720] px-3 py-2 text-xs">
        {/* Hierarchy Breadcrumbs */}
        <div className="flex min-w-0 flex-wrap items-center gap-1">
          <GitBranch className="mr-1 h-3.5 w-3.5 shrink-0 text-sky-400" />
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={`${crumb.instanceName}-${idx}`}>
              {idx > 0 && <ChevronRight className="h-3 w-3 shrink-0 text-slate-600" />}
              <button
                type="button"
                onClick={() => onNavigateBreadcrumb(idx)}
                className={`cursor-pointer rounded px-1.5 py-0.5 font-mono text-[11px] transition-colors ${
                  idx === breadcrumbs.length - 1
                    ? 'bg-blue-600/20 font-semibold text-sky-300'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {crumb.instanceName === crumb.moduleName
                  ? crumb.moduleName
                  : `${crumb.instanceName} (${crumb.moduleName})`}
              </button>
            </React.Fragment>
          ))}
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2 top-1.5 h-3 w-3 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSearchJump();
              }}
              placeholder="Search signal / cell..."
              className="w-40 rounded-md border border-slate-800 bg-[#0B0E14] py-1 pl-7 pr-2 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => onToggleFlattened(!flattened)}
            title="Switch between hierarchical sub-modules and flattened gate-level view"
            className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
              flattened
                ? 'border-amber-500/40 bg-amber-950/30 text-amber-300'
                : 'border-slate-700 bg-[#0B0E14] text-slate-300 hover:border-slate-600'
            }`}
          >
            <Layers className="h-3 w-3" />
            <span>{flattened ? 'Flattened' : 'Hierarchical'}</span>
          </button>

          <button
            type="button"
            onClick={() => setLayoutNonce((n) => n + 1)}
            title="Re-run ELK automatic layout"
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-600 hover:text-white whitespace-nowrap"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Layout</span>
          </button>

          <button
            type="button"
            onClick={() => fitView({ padding: 0.16, duration: 220 })}
            title="Fit schematic to viewport"
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-600 hover:text-white whitespace-nowrap"
          >
            <Maximize2 className="h-3 w-3" />
            <span>Fit</span>
          </button>
        </div>
      </div>

      {/* Outdated / Last-Valid Preservation Banner */}
      {(isOutdated || lastErrorBanner) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/30 bg-amber-950/30 px-3 py-1.5 text-[11px] text-amber-200">
          <div className="flex min-w-0 items-center gap-2">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span className="truncate">
              {lastErrorBanner
                ? `Preserving last valid RTL schematic — latest HDL edit failed elaboration: ${lastErrorBanner}`
                : 'Outdated RTL Schematic — HDL source changed since last Yosys elaboration.'}
            </span>
          </div>
          <span className="shrink-0 font-mono text-[10px] text-amber-300/90 tabular-nums">
            schematic rev {schematicRevision ?? 'none'} · code rev {currentRevision}
          </span>
        </div>
      )}

      {/* Stats Micro-Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/60 bg-[#0E131D] px-3 py-1 text-[11px] text-slate-400">
        <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
          <span>Module: <strong className="text-slate-200">{activeModule.name}</strong></span>
          <span>Ports: <strong className="text-slate-200">{activeModule.stats.portCount}</strong></span>
          <span>Cells: <strong className="text-slate-200">{activeModule.stats.cellCount}</strong></span>
          <span>Nets: <strong className="text-slate-200">{activeModule.stats.netCount}</strong></span>
          {activeModule.stats.instanceCount > 0 && (
            <span className="inline-flex items-center gap-1 text-sky-300">
              <ArrowRight className="h-3 w-3" />
              Double-click a Submodule block to inspect inside
            </span>
          )}
        </div>
        <span className="font-mono text-[10px] text-slate-500">Yosys RTLIL + ELK.js</span>
      </div>

      {/* Interactive React Flow Canvas */}
      <div className="min-h-0 flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          edgeTypes={EDGE_TYPES}
          fitView
          minZoom={0.2}
          maxZoom={2.5}
          proOptions={{ hideAttribution: true }}
          onNodeClick={(_evt, node) => {
            const d = node.data as RtlPortNodeData | RtlCellNodeData;
            if (d.nodeRole === 'port') {
              onSelectElement({ kind: 'port', moduleName: activeModule.name, port: d.port });
            } else {
              onSelectElement({ kind: 'cell', moduleName: activeModule.name, cell: d.cell });
            }
          }}
          onNodeDoubleClick={(_evt, node) => {
            const d = node.data as RtlPortNodeData | RtlCellNodeData;
            if (d.nodeRole === 'cell' && d.canDrillInto) {
              onDrillIntoModule(d.cell.instanceName, d.cell.type);
            }
          }}
          onEdgeClick={(_evt, edge) => {
            const rtlEdge = (edge.data as RtlEdgeData | undefined)?.rtlEdge;
            if (!rtlEdge) return;
            const net = activeModule.nets.find((n) => n.id === rtlEdge.netId) ?? null;
            onSelectElement({
              kind: 'net',
              moduleName: activeModule.name,
              edge: rtlEdge,
              net,
            });
          }}
        >
          <Background variant={BackgroundVariant.Dots} gap={18} size={1} color="#1E293B" />
          <Controls className="!border-slate-700 !bg-[#131720] !text-slate-200 [&>button]:!border-slate-700 [&>button]:!bg-[#131720] [&>button]:!text-slate-200 [&>button:hover]:!bg-slate-800" />
          <MiniMap
            pannable
            zoomable
            nodeColor="#3B82F6"
            maskColor="rgba(11, 14, 20, 0.78)"
            className="!border !border-slate-800 !bg-[#0E131D]"
          />
        </ReactFlow>
      </div>
    </div>
  );
};

export const RtlSchematicCanvas: React.FC<RtlSchematicCanvasProps> = (props) => (
  <ReactFlowProvider>
    <RtlSchematicCanvasInner {...props} />
  </ReactFlowProvider>
);
