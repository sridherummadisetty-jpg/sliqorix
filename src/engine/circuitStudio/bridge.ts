import type {
  CircuitGraph,
  CircuitNode,
  CircuitWire,
  LogicBit,
} from '../digitalLogic/types.ts';
import { isBasicGateType } from './catalog.ts';
import type {
  StudioCircuitGraph,
  StudioComponentNode,
  StudioWire,
} from './types.ts';

/**
 * Converts a Stage 3 Digital Logic Design Lab circuit graph into a
 * Stage 4 Circuit Design Studio schematic graph, preserving node IDs,
 * labels, canvas coordinates, switch states, gate types, and wiring.
 */
export function convertLogicGraphToStudioGraph(graph: CircuitGraph): StudioCircuitGraph {
  const nodes: StudioComponentNode[] = graph.nodes.map((node) => {
    if (node.kind === 'INPUT') {
      return {
        id: node.id,
        componentType: 'INPUT_SWITCH',
        name: node.label,
        position: { x: node.position.x, y: node.position.y },
        rotation: 0,
        properties: {
          switchValue: (node.value === 1 ? 1 : 0) as LogicBit,
        },
      };
    }

    if (node.kind === 'OUTPUT') {
      return {
        id: node.id,
        componentType: 'LED',
        name: node.label,
        position: { x: node.position.x, y: node.position.y },
        rotation: 0,
        properties: {
          ledColor: 'emerald',
        },
      };
    }

    return {
      id: node.id,
      componentType: node.gateType ?? 'AND',
      name: node.label,
      position: { x: node.position.x, y: node.position.y },
      rotation: 0,
      properties: {},
    };
  });

  const wires: StudioWire[] = graph.wires.map((wire) => ({
    id: wire.id,
    sourceComponentId: wire.sourceNodeId,
    sourcePinId: wire.sourcePinId,
    targetComponentId: wire.targetNodeId,
    targetPinId: wire.targetPinId,
  }));

  return { nodes, wires };
}

/**
 * Converts a compatible Stage 4 Circuit Design Studio graph (basic gates,
 * inputs, and outputs) back into a Stage 3 Digital Logic Design Lab graph.
 */
export function convertStudioGraphToLogicGraph(
  graph: StudioCircuitGraph,
): { ok: true; graph: CircuitGraph } | { ok: false; reason: string } {
  const nodes: CircuitNode[] = [];

  for (const node of graph.nodes) {
    if (node.componentType === 'INPUT_SWITCH') {
      nodes.push({
        id: node.id,
        kind: 'INPUT',
        label: node.name,
        value: (node.properties.switchValue === 1 ? 1 : 0) as LogicBit,
        position: { x: node.position.x, y: node.position.y },
      });
      continue;
    }

    if (node.componentType === 'LOGIC_0' || node.componentType === 'LOGIC_1') {
      nodes.push({
        id: node.id,
        kind: 'INPUT',
        label: node.name,
        value: node.componentType === 'LOGIC_1' ? 1 : 0,
        position: { x: node.position.x, y: node.position.y },
      });
      continue;
    }

    if (
      node.componentType === 'LED' ||
      node.componentType === 'OUTPUT_INDICATOR' ||
      node.componentType === 'DIGITAL_PROBE'
    ) {
      nodes.push({
        id: node.id,
        kind: 'OUTPUT',
        label: node.name,
        position: { x: node.position.x, y: node.position.y },
      });
      continue;
    }

    if (isBasicGateType(node.componentType)) {
      nodes.push({
        id: node.id,
        kind: 'GATE',
        gateType: node.componentType,
        label: node.name,
        position: { x: node.position.x, y: node.position.y },
      });
      continue;
    }

    return {
      ok: false,
      reason: `Component "${node.name}" (${node.componentType}) is only supported inside Circuit Design Studio.`,
    };
  }

  const wires: CircuitWire[] = graph.wires.map((wire) => ({
    id: wire.id,
    sourceNodeId: wire.sourceComponentId,
    sourcePinId: wire.sourcePinId,
    targetNodeId: wire.targetComponentId,
    targetPinId: wire.targetPinId,
  }));

  return { ok: true, graph: { nodes, wires } };
}
