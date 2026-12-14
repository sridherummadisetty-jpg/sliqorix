import { simplifyBooleanSop } from '../digitalLogic/booleanMinimizer.ts';
import type { LogicBit, SignalState } from '../digitalLogic/types.ts';
import {
  evaluateComponentOutputs,
  getComponentDefinition,
  isBasicGateType,
  isInputSourceType,
  isOutputSinkType,
} from './catalog.ts';
import type {
  StudioCircuitGraph,
  StudioCircuitSummary,
  StudioComponentNode,
  StudioEvaluationResult,
  StudioWire,
} from './types.ts';
import { validateStudioCircuit } from './validator.ts';

function buildUniqueDrivers(graph: StudioCircuitGraph, badWireIds: Set<string>) {
  const byPin = new Map<string, StudioWire[]>();
  for (const w of graph.wires) {
    if (badWireIds.has(w.id)) continue;
    const key = `${w.targetComponentId}:${w.targetPinId}`;
    const list = byPin.get(key) ?? [];
    list.push(w);
    byPin.set(key, list);
  }
  const unique = new Map<string, StudioWire>();
  for (const [k, list] of byPin.entries()) {
    if (list.length === 1) unique.set(k, list[0]);
  }
  return unique;
}

function topoOrder(nodes: StudioComponentNode[], wires: StudioWire[]): string[] {
  const inDeg = new Map<string, number>();
  const adj = new Map<string, string[]>();
  nodes.forEach((n) => {
    inDeg.set(n.id, 0);
    adj.set(n.id, []);
  });
  wires.forEach((w) => {
    if (!inDeg.has(w.sourceComponentId) || !inDeg.has(w.targetComponentId)) return;
    adj.get(w.sourceComponentId)!.push(w.targetComponentId);
    inDeg.set(w.targetComponentId, (inDeg.get(w.targetComponentId) ?? 0) + 1);
  });

  const q: string[] = [];
  for (const [id, d] of inDeg.entries()) {
    if (d === 0) q.push(id);
  }

  const order: string[] = [];
  while (q.length > 0) {
    const curr = q.shift()!;
    order.push(curr);
    for (const nxt of adj.get(curr) ?? []) {
      const nd = (inDeg.get(nxt) ?? 0) - 1;
      inDeg.set(nxt, nd);
      if (nd === 0) q.push(nxt);
    }
  }
  return order;
}

export function evaluateStudioCircuit(
  graph: StudioCircuitGraph,
  inputOverrides?: Record<string, LogicBit>,
): StudioEvaluationResult {
  const validation = validateStudioCircuit(graph);
  const nodesById = new Map<string, StudioComponentNode>(graph.nodes.map((n) => [n.id, n]));

  const badWireIds = new Set<string>(validation.errorWireIds);
  const loopNodeIds = new Set<string>(
    validation.issues
      .filter((i) => i.code === 'COMBINATIONAL_LOOP' && i.componentId)
      .map((i) => i.componentId!),
  );

  const uniqueDrivers = buildUniqueDrivers(graph, badWireIds);
  const validWires = Array.from(uniqueDrivers.values());
  const order = topoOrder(graph.nodes, validWires);

  const pinValues: Record<string, Record<string, SignalState>> = {};
  const wireValues: Record<string, SignalState> = {};

  for (const n of graph.nodes) {
    pinValues[n.id] = {};
    for (const pin of getComponentDefinition(n.componentType).pins) {
      pinValues[n.id][pin.id] = null;
    }
  }
  for (const w of graph.wires) {
    wireValues[w.id] = null;
  }

  for (const nodeId of order) {
    const node = nodesById.get(nodeId);
    if (!node) continue;
    const def = getComponentDefinition(node.componentType);
    if (!def.supported || loopNodeIds.has(node.id)) {
      continue;
    }

    if (node.componentType === 'LOGIC_0') {
      pinValues[node.id]['out'] = 0;
      continue;
    }
    if (node.componentType === 'LOGIC_1') {
      pinValues[node.id]['out'] = 1;
      continue;
    }
    if (node.componentType === 'INPUT_SWITCH') {
      const val: LogicBit =
        inputOverrides && node.id in inputOverrides
          ? inputOverrides[node.id]
          : node.properties.switchValue === 1
            ? 1
            : 0;
      pinValues[node.id]['out'] = val;
      continue;
    }

    const inputPins = def.pins.filter((p) => p.direction === 'input');
    const resolvedInputs: Record<string, LogicBit> = {};
    let hasMissingInput = false;

    for (const pin of inputPins) {
      const driver = uniqueDrivers.get(`${node.id}:${pin.id}`);
      if (!driver) {
        pinValues[node.id][pin.id] = null;
        hasMissingInput = true;
        continue;
      }
      const upstreamVal = pinValues[driver.sourceComponentId]?.[driver.sourcePinId] ?? null;
      pinValues[node.id][pin.id] = upstreamVal;
      wireValues[driver.id] = upstreamVal;
      if (upstreamVal === null) {
        hasMissingInput = true;
      } else {
        resolvedInputs[pin.id] = upstreamVal;
      }
    }

    if (isOutputSinkType(node.componentType)) {
      // Output LED / Indicator / Probe stores its incoming state on pin 'in'
      continue;
    }

    if (!hasMissingInput) {
      const outputs = evaluateComponentOutputs(node.componentType, resolvedInputs);
      for (const [outPinId, bit] of Object.entries(outputs)) {
        pinValues[node.id][outPinId] = bit;
      }
    }
  }

  for (const wire of validWires) {
    wireValues[wire.id] = pinValues[wire.sourceComponentId]?.[wire.sourcePinId] ?? null;
  }

  const inputSignals = graph.nodes
    .filter((n) => isInputSourceType(n.componentType))
    .map((n) => ({
      componentId: n.id,
      name: n.name,
      value: (pinValues[n.id]?.['out'] === 1 ? 1 : 0) as LogicBit,
    }));

  const outputSignals = graph.nodes
    .filter((n) => isOutputSinkType(n.componentType))
    .map((n) => ({
      componentId: n.id,
      name: n.name,
      componentType: n.componentType,
      value: pinValues[n.id]?.['in'] ?? null,
    }));

  return {
    validation,
    pinValues,
    wireValues,
    inputSignals,
    outputSignals,
  };
}

function buildBooleanString(
  componentId: string,
  pinId: string,
  nodesById: Map<string, StudioComponentNode>,
  uniqueDrivers: Map<string, StudioWire>,
  depth = 0,
): string {
  if (depth > 35) return '?';
  const node = nodesById.get(componentId);
  if (!node) return '?';

  if (node.componentType === 'LOGIC_0') return '0';
  if (node.componentType === 'LOGIC_1') return '1';
  if (node.componentType === 'INPUT_SWITCH') return node.name;

  if (isOutputSinkType(node.componentType)) {
    const drv = uniqueDrivers.get(`${node.id}:in`);
    if (!drv) return '?';
    return buildBooleanString(drv.sourceComponentId, drv.sourcePinId, nodesById, uniqueDrivers, depth + 1);
  }

  const drv = (pid: string) => {
    const w = uniqueDrivers.get(`${node.id}:${pid}`);
    return w
      ? buildBooleanString(w.sourceComponentId, w.sourcePinId, nodesById, uniqueDrivers, depth + 1)
      : '?';
  };

  if (node.componentType === 'NOT') {
    const a = drv('a');
    return a.includes(' ') ? `NOT (${a})` : `NOT ${a}`;
  }
  if (node.componentType === 'BUFFER') {
    return drv('a');
  }
  if (isBasicGateType(node.componentType)) {
    const a = drv('a');
    const b = drv('b');
    const wrap = (s: string) => (s.includes(' ') && !(s.startsWith('(') && s.endsWith(')')) ? `(${s})` : s);
    return `${wrap(a)} ${node.componentType} ${wrap(b)}`;
  }

  if (node.componentType === 'HALF_ADDER') {
    const a = drv('a');
    const b = drv('b');
    return pinId === 'carry' ? `(${a} AND ${b})` : `(${a} XOR ${b})`;
  }
  if (node.componentType === 'FULL_ADDER') {
    const a = drv('a');
    const b = drv('b');
    const cin = drv('cin');
    return pinId === 'cout'
      ? `((${a} AND ${b}) OR (${cin} AND (${a} XOR ${b})))`
      : `(${a} XOR ${b} XOR ${cin})`;
  }
  if (node.componentType === 'MUX_2TO1') {
    const d0 = drv('d0');
    const d1 = drv('d1');
    const sel = drv('sel');
    return `((NOT ${sel} AND ${d0}) OR (${sel} AND ${d1}))`;
  }
  if (node.componentType === 'DECODER_2TO4') {
    const a1 = drv('a1');
    const a0 = drv('a0');
    if (pinId === 'y0') return `(NOT ${a1} AND NOT ${a0})`;
    if (pinId === 'y1') return `(NOT ${a1} AND ${a0})`;
    if (pinId === 'y2') return `(${a1} AND NOT ${a0})`;
    return `(${a1} AND ${a0})`;
  }

  return '?';
}

export function generateStudioCircuitSummary(
  graph: StudioCircuitGraph,
  evaluation: StudioEvaluationResult,
): StudioCircuitSummary {
  const nodesById = new Map<string, StudioComponentNode>(graph.nodes.map((n) => [n.id, n]));
  const badWireIds = new Set(evaluation.validation.errorWireIds);
  const uniqueDrivers = buildUniqueDrivers(graph, badWireIds);

  const logicGateCount = graph.nodes.filter((n) => isBasicGateType(n.componentType)).length;
  const inputSwitches = graph.nodes.filter((n) => n.componentType === 'INPUT_SWITCH');
  const outputSinks = graph.nodes.filter((n) => isOutputSinkType(n.componentType));

  const derivedExpressions: StudioCircuitSummary['derivedExpressions'] = [];

  if (!evaluation.validation.hasBlockingErrors && outputSinks.length > 0) {
    // Only run exact Quine-McCluskey simplification when <= 4 switch inputs exist
    const canSimplify = inputSwitches.length >= 1 && inputSwitches.length <= 4;
    const inputNames = inputSwitches.map((s) => s.name);

    const outputVectors: Record<string, LogicBit[]> = {};
    if (canSimplify) {
      outputSinks.forEach((o) => {
        outputVectors[o.id] = [];
      });
      const total = 1 << inputSwitches.length;
      for (let mask = 0; mask < total; mask++) {
        const overrides: Record<string, LogicBit> = {};
        for (let i = 0; i < inputSwitches.length; i++) {
          const bitPos = inputSwitches.length - 1 - i;
          overrides[inputSwitches[i].id] = (((mask >> bitPos) & 1) === 1 ? 1 : 0) as LogicBit;
        }
        const rowEval = evaluateStudioCircuit(graph, overrides);
        outputSinks.forEach((o) => {
          outputVectors[o.id].push((rowEval.pinValues[o.id]?.['in'] === 1 ? 1 : 0) as LogicBit);
        });
      }
    }

    for (const outNode of outputSinks) {
      const expr = buildBooleanString(outNode.id, 'in', nodesById, uniqueDrivers);
      let simplifiedExpression: string | null = null;
      let simplificationMethod: string | null = null;

      if (canSimplify) {
        const simplified = simplifyBooleanSop(inputNames, outputVectors[outNode.id]);
        if (simplified) {
          simplifiedExpression = `${outNode.name} = ${simplified.symbolic}`;
          simplificationMethod = simplified.method;
        }
      }

      derivedExpressions.push({
        componentId: outNode.id,
        outputName: outNode.name,
        symbolicExpression: `${outNode.name} = ${expr}`,
        simplifiedExpression,
        simplificationMethod,
      });
    }
  }

  const connectionList = graph.wires.map((w) => {
    const src = nodesById.get(w.sourceComponentId);
    const dst = nodesById.get(w.targetComponentId);
    return {
      wireId: w.id,
      fromLabel: `${src?.name ?? w.sourceComponentId}.${w.sourcePinId}`,
      toLabel: `${dst?.name ?? w.targetComponentId}.${w.targetPinId}`,
      signalState: evaluation.wireValues[w.id] ?? null,
      hasError: badWireIds.has(w.id),
    };
  });

  const hasErrors = evaluation.validation.hasBlockingErrors;
  const hasWarnings = evaluation.validation.issues.some((i) => i.severity === 'warning');

  return {
    totalComponents: graph.nodes.length,
    logicGateCount,
    inputSignalCount: evaluation.inputSignals.length,
    outputSignalCount: evaluation.outputSignals.length,
    connectionCount: graph.wires.length,
    validationStatus: hasErrors ? 'Errors' : hasWarnings ? 'Warnings' : 'Ready',
    derivedExpressions,
    connectionList,
  };
}
