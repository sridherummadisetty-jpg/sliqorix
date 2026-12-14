import { getComponentDefinition, isInputSourceType, isOutputSinkType } from './catalog.ts';
import type {
  StudioCircuitGraph,
  StudioComponentNode,
  StudioPinSpec,
  StudioValidationIssue,
  StudioValidationResult,
  StudioWire,
} from './types.ts';

function findPin(node: StudioComponentNode, pinId: string): StudioPinSpec | undefined {
  return getComponentDefinition(node.componentType).pins.find((p) => p.id === pinId);
}

function detectCycles(
  nodes: StudioComponentNode[],
  validWires: StudioWire[],
): { cycleNodeIds: Set<string>; cycleWireIds: Set<string>; chains: string[][] } {
  const adj = new Map<string, string[]>();
  nodes.forEach((n) => adj.set(n.id, []));
  validWires.forEach((w) => adj.get(w.sourceComponentId)?.push(w.targetComponentId));

  let index = 0;
  const indices = new Map<string, number>();
  const lowlink = new Map<string, number>();
  const onStack = new Set<string>();
  const stack: string[] = [];
  const sccs: string[][] = [];

  const dfs = (v: string) => {
    indices.set(v, index);
    lowlink.set(v, index);
    index += 1;
    stack.push(v);
    onStack.add(v);

    for (const w of adj.get(v) ?? []) {
      if (!indices.has(w)) {
        dfs(w);
        lowlink.set(v, Math.min(lowlink.get(v)!, lowlink.get(w)!));
      } else if (onStack.has(w)) {
        lowlink.set(v, Math.min(lowlink.get(v)!, indices.get(w)!));
      }
    }

    if (lowlink.get(v) === indices.get(v)) {
      const comp: string[] = [];
      while (stack.length > 0) {
        const w = stack.pop()!;
        onStack.delete(w);
        comp.push(w);
        if (w === v) break;
      }
      sccs.push(comp);
    }
  };

  for (const n of nodes) {
    if (!indices.has(n.id)) dfs(n.id);
  }

  const cycleNodeIds = new Set<string>();
  const chains: string[][] = [];
  for (const scc of sccs) {
    if (scc.length > 1) {
      scc.forEach((id) => cycleNodeIds.add(id));
      chains.push(scc);
    } else if (scc.length === 1) {
      const id = scc[0];
      if ((adj.get(id) ?? []).includes(id)) {
        cycleNodeIds.add(id);
        chains.push(scc);
      }
    }
  }

  const cycleWireIds = new Set<string>();
  for (const w of validWires) {
    if (cycleNodeIds.has(w.sourceComponentId) && cycleNodeIds.has(w.targetComponentId)) {
      cycleWireIds.add(w.id);
    }
  }

  return { cycleNodeIds, cycleWireIds, chains };
}

export function validateStudioCircuit(graph: StudioCircuitGraph): StudioValidationResult {
  const nodesById = new Map<string, StudioComponentNode>(graph.nodes.map((n) => [n.id, n]));
  const issues: StudioValidationIssue[] = [];
  const errorComponentIds = new Set<string>();
  const errorWireIds = new Set<string>();
  const errorPinsMap = new Map<string, { componentId: string; pinId: string }>();

  const markPin = (componentId: string, pinId: string) => {
    errorComponentIds.add(componentId);
    errorPinsMap.set(`${componentId}:${pinId}`, { componentId, pinId });
  };

  // 1. Check for Planned / unsupported components
  for (const node of graph.nodes) {
    const def = getComponentDefinition(node.componentType);
    if (!def || !def.supported) {
      errorComponentIds.add(node.id);
      issues.push({
        id: `planned-comp-${node.id}`,
        severity: 'error',
        code: 'PLANNED_COMPONENT',
        componentId: node.id,
        whatIsWrong: `Circuit contains an unsupported Planned component (${def?.name ?? node.componentType})`,
        affectedItem: `${node.name} (${node.id})`,
        whyItMatters:
          def?.plannedReason ??
          'This component is marked Planned and does not yet have an active simulation model, so its outputs cannot be evaluated reliably.',
        howToFix:
          'Remove this Planned component or replace it with supported combinational gates and I/O components.',
      });
    }
  }

  // 2. Wire endpoint & direction validation
  const validDirectedWires: StudioWire[] = [];
  const driversByTargetPin = new Map<string, StudioWire[]>();

  for (const wire of graph.wires) {
    const srcNode = nodesById.get(wire.sourceComponentId);
    const dstNode = nodesById.get(wire.targetComponentId);

    if (!srcNode || !dstNode) {
      errorWireIds.add(wire.id);
      issues.push({
        id: `missing-node-${wire.id}`,
        severity: 'error',
        code: 'INVALID_PIN',
        wireId: wire.id,
        whatIsWrong: 'Wire points to a deleted or missing component',
        affectedItem: `Wire ${wire.id}`,
        whyItMatters: 'An incomplete netlist reference prevents reliable signal tracing.',
        howToFix: 'Remove this wire and reconnect valid components.',
      });
      continue;
    }

    const srcPin = findPin(srcNode, wire.sourcePinId);
    const dstPin = findPin(dstNode, wire.targetPinId);

    if (!srcPin || !dstPin) {
      errorWireIds.add(wire.id);
      if (!srcPin) errorComponentIds.add(srcNode.id);
      if (!dstPin) errorComponentIds.add(dstNode.id);
      issues.push({
        id: `invalid-pin-${wire.id}`,
        severity: 'error',
        code: 'INVALID_PIN',
        wireId: wire.id,
        componentId: !srcPin ? srcNode.id : dstNode.id,
        pinId: !srcPin ? wire.sourcePinId : wire.targetPinId,
        whatIsWrong: 'Invalid pin connection',
        affectedItem: `${srcNode.name}.${wire.sourcePinId} -> ${dstNode.name}.${wire.targetPinId}`,
        whyItMatters: 'Signals can only attach to defined input and output pins on a component.',
        howToFix: 'Delete this wire and drag directly between component pins.',
      });
      continue;
    }

    if (srcPin.direction === 'output' && dstPin.direction === 'output') {
      errorWireIds.add(wire.id);
      markPin(srcNode.id, srcPin.id);
      markPin(dstNode.id, dstPin.id);
      issues.push({
        id: `out-out-${wire.id}`,
        severity: 'error',
        code: 'OUTPUT_TO_OUTPUT',
        wireId: wire.id,
        componentId: dstNode.id,
        pinId: dstPin.id,
        whatIsWrong: 'Output pins cannot connect directly to output pins',
        affectedItem: `${srcNode.name}.${srcPin.label} -> ${dstNode.name}.${dstPin.label}`,
        whyItMatters:
          'Two outputs wired together create hardware contention where both drivers try to force different logic levels onto one wire.',
        howToFix: `Remove this wire and route ${srcNode.name}.${srcPin.label} into an input pin instead.`,
      });
      continue;
    }

    if (srcPin.direction === 'input' && dstPin.direction === 'input') {
      errorWireIds.add(wire.id);
      markPin(srcNode.id, srcPin.id);
      markPin(dstNode.id, dstPin.id);
      issues.push({
        id: `in-in-${wire.id}`,
        severity: 'error',
        code: 'INPUT_TO_INPUT',
        wireId: wire.id,
        componentId: dstNode.id,
        pinId: dstPin.id,
        whatIsWrong: 'Input pins cannot connect directly to input pins',
        affectedItem: `${srcNode.name}.${srcPin.label} -> ${dstNode.name}.${dstPin.label}`,
        whyItMatters: 'Input pins only sense voltage and cannot supply a logic 0 or 1 signal.',
        howToFix: 'Remove this wire and connect an Input Switch, Logic 0/1, or gate output to each input pin.',
      });
      continue;
    }

    if (srcPin.direction === 'input' && dstPin.direction === 'output') {
      errorWireIds.add(wire.id);
      markPin(srcNode.id, srcPin.id);
      markPin(dstNode.id, dstPin.id);
      issues.push({
        id: `rev-dir-${wire.id}`,
        severity: 'error',
        code: 'INVALID_DIRECTION',
        wireId: wire.id,
        componentId: srcNode.id,
        pinId: srcPin.id,
        whatIsWrong: 'Invalid pin connection direction (input -> output)',
        affectedItem: `${srcNode.name}.${srcPin.label} -> ${dstNode.name}.${dstPin.label}`,
        whyItMatters: 'Digital signals flow strictly from an output pin into one or more input pins.',
        howToFix: `Delete this reversed wire and connect from ${dstNode.name}.${dstPin.label} (output) to ${srcNode.name}.${srcPin.label} (input).`,
      });
      continue;
    }

    validDirectedWires.push(wire);
    const targetKey = `${dstNode.id}:${dstPin.id}`;
    const list = driversByTargetPin.get(targetKey) ?? [];
    list.push(wire);
    driversByTargetPin.set(targetKey, list);
  }

  // 3. Multiple drivers check
  for (const [key, list] of driversByTargetPin.entries()) {
    if (list.length > 1) {
      const [componentId, pinId] = key.split(':');
      const node = nodesById.get(componentId)!;
      const pin = findPin(node, pinId)!;
      markPin(componentId, pinId);
      list.forEach((w) => errorWireIds.add(w.id));
      issues.push({
        id: `multi-drv-${key}`,
        severity: 'error',
        code: 'MULTIPLE_DRIVERS',
        componentId,
        pinId,
        wireId: list[list.length - 1].id,
        whatIsWrong: 'Multiple drivers detected on a single input pin',
        affectedItem: `${node.name}.${pin.label} (${list.length} wires)`,
        whyItMatters:
          'Driving one input pin from multiple outputs creates an electrical short / undefined logic conflict.',
        howToFix: `Keep only one driving wire connected to ${node.name}.${pin.label}, or merge signals with an OR/AND gate.`,
      });
    }
  }

  // 4. Combinational feedback loops
  const { cycleNodeIds, cycleWireIds, chains } = detectCycles(graph.nodes, validDirectedWires);
  if (cycleNodeIds.size > 0) {
    cycleNodeIds.forEach((id) => errorComponentIds.add(id));
    cycleWireIds.forEach((id) => errorWireIds.add(id));

    chains.forEach((chain, idx) => {
      const labels = chain.map((id) => nodesById.get(id)?.name ?? id).join(' -> ');
      const wire = validDirectedWires.find(
        (w) => chain.includes(w.sourceComponentId) && chain.includes(w.targetComponentId),
      );
      issues.push({
        id: `loop-${idx}`,
        severity: 'error',
        code: 'COMBINATIONAL_LOOP',
        componentId: chain[0],
        wireId: wire?.id,
        whatIsWrong: 'Unsupported feedback loop in combinational circuit',
        affectedItem: labels,
        whyItMatters:
          'Combinational logic cannot feed an output back into an earlier input without clocked storage, causing unstable oscillation.',
        howToFix: 'Delete the backward feedback wire so signals flow strictly from inputs to outputs.',
      });
    });
  }

  // 5. Unconnected required inputs
  for (const node of graph.nodes) {
    const def = getComponentDefinition(node.componentType);
    if (!def.supported) continue;
    const inputPins = def.pins.filter((p) => p.direction === 'input');

    for (const pin of inputPins) {
      const hasDriver = (driversByTargetPin.get(`${node.id}:${pin.id}`)?.length ?? 0) > 0;
      if (!hasDriver) {
        markPin(node.id, pin.id);
        issues.push({
          id: `unconn-in-${node.id}-${pin.id}`,
          severity: 'error',
          code: 'UNCONNECTED_INPUT',
          componentId: node.id,
          pinId: pin.id,
          whatIsWrong: `Input pin ${pin.label} is not connected`,
          affectedItem: `${node.name} (${def.name}) pin ${pin.label}`,
          whyItMatters:
            'A floating input pin has no defined voltage, preventing accurate evaluation of downstream outputs.',
          howToFix: `Wire an Input Switch, Logic 0/1, or upstream gate output to ${node.name} pin ${pin.label}.`,
        });
      }
    }
  }

  // 6. Unconnected outputs (warning)
  const outgoingCount = new Map<string, number>();
  validDirectedWires.forEach((w) => {
    outgoingCount.set(w.sourceComponentId, (outgoingCount.get(w.sourceComponentId) ?? 0) + 1);
  });

  for (const node of graph.nodes) {
    const def = getComponentDefinition(node.componentType);
    if (!def.supported || isOutputSinkType(node.componentType)) continue;

    for (const outPin of def.pins.filter((p) => p.direction === 'output')) {
      const drivenOut = validDirectedWires.some(
        (w) => w.sourceComponentId === node.id && w.sourcePinId === outPin.id,
      );
      if (!drivenOut) {
        issues.push({
          id: `unconn-out-${node.id}-${outPin.id}`,
          severity: 'warning',
          code: 'UNCONNECTED_OUTPUT',
          componentId: node.id,
          pinId: outPin.id,
          whatIsWrong: `Output pin ${outPin.label} is not connected`,
          affectedItem: `${node.name}.${outPin.label}`,
          whyItMatters:
            isInputSourceType(node.componentType)
              ? 'This input source does not drive any logic gate or output indicator.'
              : 'This output pin signal is unused and cannot be observed at an LED or Output Indicator.',
          howToFix: `Connect ${node.name}.${outPin.label} to a gate input or an LED / Output Indicator.`,
        });
      }
    }
  }

  const hasOutputs = graph.nodes.some((n) => isOutputSinkType(n.componentType));
  if (graph.nodes.length > 0 && !hasOutputs) {
    issues.push({
      id: 'no-output-sink',
      severity: 'warning',
      code: 'NO_OUTPUT_COMPONENT',
      whatIsWrong: 'No LED, Output Indicator, or Digital Probe on canvas',
      affectedItem: 'Circuit Canvas',
      whyItMatters: 'Adding an output component makes live logic levels visible and updates the Output Status panel.',
      howToFix: 'Drag an LED or Output Indicator from Output Components and wire your final gate output to it.',
    });
  }

  const hasBlockingErrors = issues.some((i) => i.severity === 'error');
  const hasWarnings = issues.some((i) => i.severity === 'warning');

  if (graph.nodes.length === 0) {
    return {
      isValid: true,
      hasBlockingErrors: false,
      statusLabel: 'Empty canvas — drag components to begin',
      issues: [],
      errorComponentIds: [],
      errorWireIds: [],
      errorPins: [],
    };
  }

  if (!hasBlockingErrors && !hasWarnings) {
    issues.push({
      id: 'ready-ok',
      severity: 'info',
      code: 'READY',
      whatIsWrong: 'Circuit is ready for evaluation',
      affectedItem: `${graph.nodes.length} components, ${graph.wires.length} connections`,
      whyItMatters: 'All required pins are driven and no connection conflicts or feedback loops exist.',
      howToFix: 'Toggle Input Switches or Logic sources to inspect live downstream propagation.',
    });
  }

  return {
    isValid: !hasBlockingErrors,
    hasBlockingErrors,
    statusLabel: hasBlockingErrors
      ? `${issues.filter((i) => i.severity === 'error').length} error(s) blocking full evaluation`
      : hasWarnings
        ? `Ready (${issues.filter((i) => i.severity === 'warning').length} warning)`
        : 'Circuit ready and valid',
    issues,
    errorComponentIds: Array.from(errorComponentIds),
    errorWireIds: Array.from(errorWireIds),
    errorPins: Array.from(errorPinsMap.values()),
  };
}
