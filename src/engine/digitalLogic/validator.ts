import { getNodePins } from './gates.ts';
import type {
  CircuitGraph,
  CircuitNode,
  CircuitWire,
  PinSpec,
  ValidationIssue,
  ValidationResult,
} from './types.ts';

function findPin(node: CircuitNode, pinId: string): PinSpec | undefined {
  return getNodePins(node).find((p) => p.id === pinId);
}

function detectLoopNodesAndWires(
  nodes: CircuitNode[],
  validWires: CircuitWire[],
): { cycleNodeIds: Set<string>; cycleWireIds: Set<string>; cycleChains: string[][] } {
  const adjacency = new Map<string, Array<{ nextNodeId: string; wireId: string }>>();
  for (const node of nodes) {
    adjacency.set(node.id, []);
  }
  for (const wire of validWires) {
    adjacency.get(wire.sourceNodeId)?.push({
      nextNodeId: wire.targetNodeId,
      wireId: wire.id,
    });
  }

  // Tarjan's Strongly Connected Components finds all cycles cleanly.
  let index = 0;
  const indices = new Map<string, number>();
  const lowlink = new Map<string, number>();
  const onStack = new Set<string>();
  const stack: string[] = [];
  const sccs: string[][] = [];

  const strongConnect = (v: string) => {
    indices.set(v, index);
    lowlink.set(v, index);
    index += 1;
    stack.push(v);
    onStack.add(v);

    for (const edge of adjacency.get(v) ?? []) {
      const w = edge.nextNodeId;
      if (!indices.has(w)) {
        strongConnect(w);
        lowlink.set(v, Math.min(lowlink.get(v)!, lowlink.get(w)!));
      } else if (onStack.has(w)) {
        lowlink.set(v, Math.min(lowlink.get(v)!, indices.get(w)!));
      }
    }

    if (lowlink.get(v) === indices.get(v)) {
      const component: string[] = [];
      while (stack.length > 0) {
        const w = stack.pop()!;
        onStack.delete(w);
        component.push(w);
        if (w === v) break;
      }
      sccs.push(component);
    }
  };

  for (const node of nodes) {
    if (!indices.has(node.id)) {
      strongConnect(node.id);
    }
  }

  const cycleNodeIds = new Set<string>();
  const cycleChains: string[][] = [];

  for (const scc of sccs) {
    if (scc.length > 1) {
      scc.forEach((id) => cycleNodeIds.add(id));
      cycleChains.push(scc);
    } else if (scc.length === 1) {
      const onlyId = scc[0];
      const selfLoop = (adjacency.get(onlyId) ?? []).some((e) => e.nextNodeId === onlyId);
      if (selfLoop) {
        cycleNodeIds.add(onlyId);
        cycleChains.push(scc);
      }
    }
  }

  const cycleWireIds = new Set<string>();
  for (const wire of validWires) {
    if (cycleNodeIds.has(wire.sourceNodeId) && cycleNodeIds.has(wire.targetNodeId)) {
      cycleWireIds.add(wire.id);
    }
  }

  return { cycleNodeIds, cycleWireIds, cycleChains };
}

export function validateCircuit(graph: CircuitGraph): ValidationResult {
  const nodesById = new Map<string, CircuitNode>();
  for (const n of graph.nodes) {
    nodesById.set(n.id, n);
  }

  const issues: ValidationIssue[] = [];
  const affectedNodeIds = new Set<string>();
  const affectedWireIds = new Set<string>();
  const affectedPinsMap = new Map<string, { nodeId: string; pinId: string }>();

  const markPin = (nodeId: string, pinId: string) => {
    affectedNodeIds.add(nodeId);
    affectedPinsMap.set(`${nodeId}:${pinId}`, { nodeId, pinId });
  };

  const validDirectedWires: CircuitWire[] = [];
  const driversByTargetPin = new Map<string, CircuitWire[]>();

  // 1. Check wire endpoint existence and directionality
  for (const wire of graph.wires) {
    const srcNode = nodesById.get(wire.sourceNodeId);
    const dstNode = nodesById.get(wire.targetNodeId);

    if (!srcNode || !dstNode) {
      affectedWireIds.add(wire.id);
      issues.push({
        id: `invalid-node-${wire.id}`,
        severity: 'error',
        code: 'INVALID_PIN',
        wireId: wire.id,
        title: 'Wire references a missing component',
        explanation:
          'One end of this wire points to a component that no longer exists in the circuit.',
        expectedConnection: 'An existing output pin connected to an existing input pin.',
        hint: 'Delete this dangling wire and reconnect the two components.',
      });
      continue;
    }

    const srcPin = findPin(srcNode, wire.sourcePinId);
    const dstPin = findPin(dstNode, wire.targetPinId);

    if (!srcPin || !dstPin) {
      affectedWireIds.add(wire.id);
      if (!srcPin) affectedNodeIds.add(srcNode.id);
      if (!dstPin) affectedNodeIds.add(dstNode.id);
      issues.push({
        id: `invalid-pin-${wire.id}`,
        severity: 'error',
        code: 'INVALID_PIN',
        wireId: wire.id,
        nodeId: !srcPin ? srcNode.id : dstNode.id,
        pinId: !srcPin ? wire.sourcePinId : wire.targetPinId,
        title: 'Invalid pin connection',
        explanation: `Wire endpoint references a non-existent pin (${!srcPin ? `${srcNode.label}.${wire.sourcePinId}` : `${dstNode.label}.${wire.targetPinId}`}).`,
        expectedConnection: 'Valid output pin -> valid input pin.',
        hint: 'Remove this wire and connect directly between visible component pins.',
      });
      continue;
    }

    if (srcPin.direction === 'output' && dstPin.direction === 'output') {
      affectedWireIds.add(wire.id);
      markPin(srcNode.id, srcPin.id);
      markPin(dstNode.id, dstPin.id);
      issues.push({
        id: `out-out-${wire.id}`,
        severity: 'error',
        code: 'OUTPUT_TO_OUTPUT',
        wireId: wire.id,
        nodeId: dstNode.id,
        pinId: dstPin.id,
        title: `Output-to-output connection (${srcNode.label} -> ${dstNode.label})`,
        explanation: `Output pin ${srcPin.label} on ${srcNode.label} is wired directly to output pin ${dstPin.label} on ${dstNode.label}. Two outputs driving each other causes signal contention.`,
        expectedConnection: `Connect ${srcNode.label}.${srcPin.label} (output) to an input pin (e.g. A or B) on a gate or Output Indicator.`,
        hint: 'Delete this wire and route the output into an input pin instead.',
      });
      continue;
    }

    if (srcPin.direction === 'input' && dstPin.direction === 'input') {
      affectedWireIds.add(wire.id);
      markPin(srcNode.id, srcPin.id);
      markPin(dstNode.id, dstPin.id);
      issues.push({
        id: `in-in-${wire.id}`,
        severity: 'error',
        code: 'INPUT_TO_INPUT',
        wireId: wire.id,
        nodeId: dstNode.id,
        pinId: dstPin.id,
        title: `Input-to-input connection (${srcNode.label}.${srcPin.label} -> ${dstNode.label}.${dstPin.label})`,
        explanation: `Two input pins are connected together with no signal source driving them.`,
        expectedConnection: 'Output pin (source) -> Input pin (target).',
        hint: 'Connect an Input Switch or gate output pin to drive each input pin.',
      });
      continue;
    }

    if (srcPin.direction === 'input' && dstPin.direction === 'output') {
      affectedWireIds.add(wire.id);
      markPin(srcNode.id, srcPin.id);
      markPin(dstNode.id, dstPin.id);
      issues.push({
        id: `rev-dir-${wire.id}`,
        severity: 'error',
        code: 'INVALID_DIRECTION',
        wireId: wire.id,
        nodeId: srcNode.id,
        pinId: srcPin.id,
        title: `Invalid connection direction (${srcNode.label}.${srcPin.label} -> ${dstNode.label}.${dstPin.label})`,
        explanation: `Signals always flow from an output pin to an input pin, but this wire starts at input pin ${srcPin.label} and ends at output pin ${dstPin.label}.`,
        expectedConnection: `${dstNode.label}.${dstPin.label} (output) -> ${srcNode.label}.${srcPin.label} (input).`,
        hint: 'Delete the reversed wire and drag from the output pin on the right side to the input pin on the left side.',
      });
      continue;
    }

    validDirectedWires.push(wire);
    const key = `${dstNode.id}:${dstPin.id}`;
    const list = driversByTargetPin.get(key) ?? [];
    list.push(wire);
    driversByTargetPin.set(key, list);
  }

  // 2. Multiple drivers check
  for (const [pinKey, drivingWires] of driversByTargetPin.entries()) {
    if (drivingWires.length > 1) {
      const [nodeId, pinId] = pinKey.split(':');
      const dstNode = nodesById.get(nodeId)!;
      const dstPin = findPin(dstNode, pinId)!;
      markPin(nodeId, pinId);
      drivingWires.forEach((w) => affectedWireIds.add(w.id));
      const driverLabels = drivingWires
        .map((w) => nodesById.get(w.sourceNodeId)?.label ?? w.sourceNodeId)
        .join(', ');

      issues.push({
        id: `multi-driver-${pinKey}`,
        severity: 'error',
        code: 'MULTIPLE_DRIVERS',
        nodeId,
        pinId,
        wireId: drivingWires[drivingWires.length - 1].id,
        title: `Multiple drivers on ${dstNode.label} pin ${dstPin.label}`,
        explanation: `${drivingWires.length} outputs (${driverLabels}) are driving ${dstNode.label}.${dstPin.label} at the same time. In hardware, one pin can only have one active driver.`,
        expectedConnection: `A single wire connected to ${dstNode.label}.${dstPin.label}.`,
        hint: 'Keep only one driving wire on this pin, or combine the signals with an OR/AND gate first.',
      });
    }
  }

  // 3. Combinational feedback loop detection
  const { cycleNodeIds, cycleWireIds, cycleChains } = detectLoopNodesAndWires(
    graph.nodes,
    validDirectedWires,
  );
  if (cycleNodeIds.size > 0) {
    cycleNodeIds.forEach((id) => affectedNodeIds.add(id));
    cycleWireIds.forEach((id) => affectedWireIds.add(id));

    cycleChains.forEach((chain, idx) => {
      const chainLabels = chain
        .map((id) => nodesById.get(id)?.label ?? id)
        .join(' -> ');
      const firstWire = validDirectedWires.find(
        (w) => chain.includes(w.sourceNodeId) && chain.includes(w.targetNodeId),
      );
      issues.push({
        id: `comb-loop-${idx}`,
        severity: 'error',
        code: 'COMBINATIONAL_LOOP',
        nodeId: chain[0],
        wireId: firstWire?.id,
        title: 'Combinational feedback loop detected',
        explanation: `A gate output feeds back into its own input path (${chainLabels}). Pure combinational logic cannot contain feedback cycles because the signal oscillates or becomes undefined.`,
        expectedConnection: 'A directed acyclic graph flowing forward from Input Switches through gates to Output Indicators.',
        hint: 'Remove the backward wire feeding an output back into an earlier gate input.',
      });
    });
  }

  // 4. Unconnected gate inputs & output indicators
  for (const node of graph.nodes) {
    const pins = getNodePins(node);
    const inputPins = pins.filter((p) => p.direction === 'input');

    if (node.kind === 'GATE') {
      const gateName = node.gateType ?? 'GATE';
      const missingPins = inputPins.filter(
        (pin) => !(driversByTargetPin.get(`${node.id}:${pin.id}`)?.length),
      );

      for (const missingPin of missingPins) {
        markPin(node.id, missingPin.id);
        issues.push({
          id: `unconnected-${node.id}-${missingPin.id}`,
          severity: 'error',
          code: 'UNCONNECTED_INPUT',
          nodeId: node.id,
          pinId: missingPin.id,
          title: `Gate input ${missingPin.label} is not connected (${node.label})`,
          explanation:
            inputPins.length === 2
              ? `This ${gateName} gate requires two input signals, but input ${missingPin.label} is floating.`
              : `This ${gateName} gate requires a valid input signal on pin ${missingPin.label}.`,
          expectedConnection: `Connect an Input Switch or upstream gate output to ${node.label} pin ${missingPin.label}.`,
          hint: `Connect a valid input signal to pin ${missingPin.label}.`,
        });
      }
    } else if (node.kind === 'OUTPUT') {
      const hasDriver = Boolean(driversByTargetPin.get(`${node.id}:in`)?.length);
      if (!hasDriver) {
        markPin(node.id, 'in');
        issues.push({
          id: `unconnected-out-${node.id}`,
          severity: 'error',
          code: 'UNCONNECTED_INPUT',
          nodeId: node.id,
          pinId: 'in',
          title: `Output indicator "${node.label}" is not connected`,
          explanation: `Output indicator "${node.label}" has no incoming signal wire, so its value cannot be determined.`,
          expectedConnection: `Gate output Y or Input Switch OUT -> Output "${node.label}" pin IN.`,
          hint: `Wire the final gate output pin Y into "${node.label}".`,
        });
      }
    }
  }

  // 5. Unconnected final outputs (warnings so students notice dangling gate outputs)
  const outgoingCountByNode = new Map<string, number>();
  for (const wire of validDirectedWires) {
    outgoingCountByNode.set(wire.sourceNodeId, (outgoingCountByNode.get(wire.sourceNodeId) ?? 0) + 1);
  }

  for (const node of graph.nodes) {
    if (node.kind === 'GATE' && (outgoingCountByNode.get(node.id) ?? 0) === 0) {
      markPin(node.id, 'y');
      issues.push({
        id: `dangling-gate-out-${node.id}`,
        severity: 'warning',
        code: 'UNCONNECTED_FINAL_OUTPUT',
        nodeId: node.id,
        pinId: 'y',
        title: `Gate output "${node.label}" is unconnected`,
        explanation: `The output pin Y of ${node.label} (${node.gateType}) is not wired to any downstream gate or Output Indicator.`,
        expectedConnection: `${node.label}.Y -> downstream gate input or Output Indicator.`,
        hint: 'Connect pin Y to an Output Indicator to observe this signal, or remove unused gates.',
      });
    }
  }

  const hasOutputs = graph.nodes.some((n) => n.kind === 'OUTPUT');
  if (graph.nodes.length > 0 && !hasOutputs) {
    issues.push({
      id: 'no-output-indicator',
      severity: 'warning',
      code: 'NO_OUTPUT_INDICATOR',
      title: 'No Output Indicator on canvas',
      explanation: 'At least one Output Indicator is needed to observe circuit outputs and compute a truth table.',
      expectedConnection: 'Final gate Y -> Output Indicator IN.',
      hint: 'Add an Output Indicator from the left panel and connect your circuit output to it.',
    });
  }

  const hasBlockingErrors = issues.some((i) => i.severity === 'error');
  return {
    isValid: !hasBlockingErrors,
    hasBlockingErrors,
    issues,
    affectedNodeIds: Array.from(affectedNodeIds),
    affectedWireIds: Array.from(affectedWireIds),
    affectedPins: Array.from(affectedPinsMap.values()),
  };
}
