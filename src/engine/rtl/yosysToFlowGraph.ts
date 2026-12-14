import ELK from 'elkjs/lib/elk.bundled.js';
import type { Edge, Node } from '@xyflow/react';
import type {
  RtlCellInfo,
  RtlEdgeInfo,
  RtlModuleData,
  RtlNetInfo,
  RtlPortInfo,
} from '../../types/platform.ts';
import type { VcdSignal } from '../../utils/vcdParser.ts';

export interface RtlPortNodeData extends Record<string, unknown> {
  nodeRole: 'port';
  port: RtlPortInfo;
  moduleName: string;
  highlighted: boolean;
  simValue: string | null;
}

export interface RtlCellNodeData extends Record<string, unknown> {
  nodeRole: 'cell';
  cell: RtlCellInfo;
  moduleName: string;
  highlighted: boolean;
  canDrillInto: boolean;
}

export interface RtlEdgeData extends Record<string, unknown> {
  rtlEdge: RtlEdgeInfo;
  highlighted: boolean;
  simValue: string | null;
}

export type RtlFlowNode = Node<RtlPortNodeData | RtlCellNodeData>;
export type RtlFlowEdge = Edge<RtlEdgeData>;

const elk = new ELK();

function safeNum(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}

function estimateCellDimensions(cell: RtlCellInfo): { width: number; height: number } {
  const inCount = cell.connections.filter((c) => c.direction === 'input').length;
  const outCount = cell.connections.filter((c) => c.direction !== 'input').length;
  const maxPins = Math.max(inCount, outCount, 1);
  const baseWidth = cell.kind === 'instance' ? 210 : cell.kind === 'register' ? 186 : 168;
  const height = Math.max(76, 42 + maxPins * 24);
  return { width: baseWidth, height };
}

function computeFallbackLayout(
  moduleData: RtlModuleData,
): { positions: Map<string, { x: number; y: number }> } {
  const positions = new Map<string, { x: number; y: number }>();
  const inputs = moduleData.ports.filter((p) => p.direction === 'input');
  const outputs = moduleData.ports.filter((p) => p.direction !== 'input');

  inputs.forEach((port, idx) => {
    positions.set(`port:${port.name}`, { x: 40, y: 40 + idx * 86 });
  });

  const cols = Math.max(1, Math.ceil(Math.sqrt(moduleData.cells.length)));
  moduleData.cells.forEach((cell, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    positions.set(cell.id, { x: 300 + col * 260, y: 40 + row * 140 });
  });

  const outX = 300 + cols * 260 + 60;
  outputs.forEach((port, idx) => {
    positions.set(`port:${port.name}`, { x: outX, y: 40 + idx * 86 });
  });

  return { positions };
}

export async function layoutRtlModuleToFlowGraph(
  moduleData: RtlModuleData,
  options: {
    availableModules?: Set<string>;
    highlightedNetOrNode?: string | null;
    simValuesByName?: Record<string, string>;
  } = {},
): Promise<{ nodes: RtlFlowNode[]; edges: RtlFlowEdge[] }> {
  const availableModules = options.availableModules ?? new Set<string>();
  const highlightTarget = options.highlightedNetOrNode?.toLowerCase() ?? null;
  const simMap = options.simValuesByName ?? {};

  const elkChildren: {
    id: string;
    width: number;
    height: number;
    layoutOptions?: Record<string, string>;
    ports?: { id: string; layoutOptions?: Record<string, string> }[];
  }[] = [];

  for (const port of moduleData.ports) {
    const isInput = port.direction === 'input';
    elkChildren.push({
      id: `port:${port.name}`,
      width: 148,
      height: 46,
      layoutOptions: {
        'org.eclipse.elk.portConstraints': 'FIXED_SIDE',
        'org.eclipse.elk.layered.layering.layerChoiceConstraint': isInput ? '0' : '100',
      },
      ports: [
        {
          id: `port:${port.name}:pin`,
          layoutOptions: {
            'org.eclipse.elk.port.side': isInput ? 'EAST' : 'WEST',
          },
        },
      ],
    });
  }

  for (const cell of moduleData.cells) {
    const dims = estimateCellDimensions(cell);
    const cellPorts = cell.connections.map((conn) => ({
      id: `${cell.id}:${conn.direction === 'input' ? 'in' : 'out'}:${conn.portName}`,
      layoutOptions: {
        'org.eclipse.elk.port.side': conn.direction === 'input' ? 'WEST' : 'EAST',
      },
    }));
    elkChildren.push({
      id: cell.id,
      width: dims.width,
      height: dims.height,
      layoutOptions: {
        'org.eclipse.elk.portConstraints': 'FIXED_SIDE',
      },
      ports: cellPorts,
    });
  }

  const elkEdges = moduleData.edges.map((edge) => {
    const srcIsPort = edge.sourceId.startsWith('port:');
    const tgtIsPort = edge.targetId.startsWith('port:');
    return {
      id: edge.id,
      sources: [srcIsPort ? `${edge.sourceId}:pin` : `${edge.sourceId}:out:${edge.sourcePin}`],
      targets: [tgtIsPort ? `${edge.targetId}:pin` : `${edge.targetId}:in:${edge.targetPin}`],
    };
  });

  const positions = new Map<string, { x: number; y: number }>();

  try {
    const laidOut = await elk.layout({
      id: `mod:${moduleData.name}`,
      layoutOptions: {
        'elk.algorithm': 'layered',
        'elk.direction': 'RIGHT',
        'elk.spacing.nodeNode': '42',
        'elk.layered.spacing.nodeNodeBetweenLayers': '86',
        'elk.layered.spacing.edgeNodeBetweenLayers': '28',
        'elk.edgeRouting': 'ORTHOGONAL',
        'elk.layered.nodePlacement.strategy': 'BRANDES_KOEPF',
      },
      children: elkChildren,
      edges: elkEdges,
    });

    for (const child of laidOut.children ?? []) {
      positions.set(child.id, {
        x: safeNum(child.x, 40),
        y: safeNum(child.y, 40),
      });
    }
  } catch {
    const fb = computeFallbackLayout(moduleData);
    for (const [k, v] of fb.positions.entries()) {
      positions.set(k, v);
    }
  }

  const nodes: RtlFlowNode[] = [];

  for (const port of moduleData.ports) {
    const nodeId = `port:${port.name}`;
    const pos = positions.get(nodeId) ?? { x: 40, y: 40 };
    const simValue = simMap[port.name] ?? null;
    const isHighlighted =
      Boolean(highlightTarget) &&
      (port.name.toLowerCase() === highlightTarget || nodeId.toLowerCase() === highlightTarget);

    nodes.push({
      id: nodeId,
      type: 'rtlPort',
      position: pos,
      data: {
        nodeRole: 'port',
        port,
        moduleName: moduleData.name,
        highlighted: isHighlighted,
        simValue,
      },
    });
  }

  for (const cell of moduleData.cells) {
    const pos = positions.get(cell.id) ?? { x: 260, y: 80 };
    const isHighlighted =
      Boolean(highlightTarget) &&
      (cell.id.toLowerCase() === highlightTarget ||
        cell.instanceName.toLowerCase() === highlightTarget ||
        cell.connections.some((c) =>
          c.netIds.some((nid) => nid.replace(/^net:/, '').toLowerCase() === highlightTarget),
        ));

    nodes.push({
      id: cell.id,
      type: 'rtlCell',
      position: pos,
      data: {
        nodeRole: 'cell',
        cell,
        moduleName: moduleData.name,
        highlighted: isHighlighted,
        canDrillInto: cell.kind === 'instance' && availableModules.has(cell.type),
      },
    });
  }

  const edges: RtlFlowEdge[] = moduleData.edges.map((edge) => {
    const srcIsPort = edge.sourceId.startsWith('port:');
    const tgtIsPort = edge.targetId.startsWith('port:');
    const simValue = simMap[edge.netName] ?? null;
    const isHighlighted =
      Boolean(highlightTarget) &&
      (edge.netName.toLowerCase() === highlightTarget ||
        edge.netId.toLowerCase() === highlightTarget ||
        edge.id.toLowerCase() === highlightTarget);

    return {
      id: edge.id,
      type: 'rtlWire',
      source: edge.sourceId,
      sourceHandle: srcIsPort ? 'pin' : `out:${edge.sourcePin}`,
      target: edge.targetId,
      targetHandle: tgtIsPort ? 'pin' : `in:${edge.targetPin}`,
      data: {
        rtlEdge: edge,
        highlighted: isHighlighted,
        simValue,
      },
    };
  });

  return { nodes, edges };
}

export function findNetOrPortForVcdSignal(
  moduleData: RtlModuleData | null,
  signal: Pick<VcdSignal, 'name' | 'fullPath'>,
): { net: RtlNetInfo | null; port: RtlPortInfo | null } {
  if (!moduleData) return { net: null, port: null };
  const lower = signal.name.toLowerCase();
  const port = moduleData.ports.find((p) => p.name.toLowerCase() === lower) ?? null;
  const net = moduleData.nets.find((n) => n.name.toLowerCase() === lower) ?? null;
  return { net, port };
}

export function findVcdSignalForRtlNet(
  signals: VcdSignal[],
  netName: string,
  preferredModuleName?: string,
): VcdSignal | null {
  if (!netName || signals.length === 0) return null;
  const clean = netName.replace(/^net:/, '').toLowerCase();
  const matches = signals.filter((s) => s.name.toLowerCase() === clean);
  if (matches.length === 0) return null;
  if (preferredModuleName) {
    const modLower = preferredModuleName.toLowerCase();
    const scoped = matches.find((s) => s.scope.toLowerCase().includes(modLower));
    if (scoped) return scoped;
  }
  return matches[0];
}
