import { simplifyBooleanSop } from './booleanMinimizer.ts';
import { evaluateGate, getNodePins } from './gates.ts';
import type {
  BooleanExpressionResult,
  CircuitEvaluationResult,
  CircuitGraph,
  CircuitNode,
  CircuitWire,
  IntermediateSignalExpression,
  LogicBit,
  OutputBooleanExpression,
  SignalState,
  TruthTableResult,
  TruthTableRow,
} from './types.ts';
import { validateCircuit } from './validator.ts';

export const MAX_TRUTH_TABLE_INPUTS = 6;

function sortPrimaryNodes(nodes: CircuitNode[]): CircuitNode[] {
  return [...nodes].sort((a, b) => {
    if (Math.abs(a.position.y - b.position.y) > 20) {
      return a.position.y - b.position.y;
    }
    return a.label.localeCompare(b.label, undefined, { numeric: true });
  });
}

function buildDriverLookup(graph: CircuitGraph, invalidWireIds: Set<string>) {
  // Maps `${targetNodeId}:${targetPinId}` -> driving wire (only if unique and valid)
  const pinWireMap = new Map<string, CircuitWire[]>();
  for (const wire of graph.wires) {
    if (invalidWireIds.has(wire.id)) continue;
    const key = `${wire.targetNodeId}:${wire.targetPinId}`;
    const list = pinWireMap.get(key) ?? [];
    list.push(wire);
    pinWireMap.set(key, list);
  }
  const uniqueDriver = new Map<string, CircuitWire>();
  for (const [key, list] of pinWireMap.entries()) {
    if (list.length === 1) {
      uniqueDriver.set(key, list[0]);
    }
  }
  return uniqueDriver;
}

function topologicalNodeOrder(nodes: CircuitNode[], wires: CircuitWire[]): string[] {
  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();
  for (const n of nodes) {
    inDegree.set(n.id, 0);
    adj.set(n.id, []);
  }
  for (const w of wires) {
    if (!inDegree.has(w.sourceNodeId) || !inDegree.has(w.targetNodeId)) continue;
    adj.get(w.sourceNodeId)!.push(w.targetNodeId);
    inDegree.set(w.targetNodeId, (inDegree.get(w.targetNodeId) ?? 0) + 1);
  }

  const queue: string[] = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(id);
  }

  const order: string[] = [];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    order.push(curr);
    for (const nxt of adj.get(curr) ?? []) {
      const nextDeg = (inDegree.get(nxt) ?? 0) - 1;
      inDegree.set(nxt, nextDeg);
      if (nextDeg === 0) queue.push(nxt);
    }
  }
  return order;
}

export function evaluateCircuit(
  graph: CircuitGraph,
  inputOverrides?: Record<string, LogicBit>,
): CircuitEvaluationResult {
  const validation = validateCircuit(graph);
  const nodesById = new Map<string, CircuitNode>(graph.nodes.map((n) => [n.id, n]));

  const badWireIds = new Set<string>(
    validation.issues
      .filter((i) => i.severity === 'error' && i.wireId)
      .map((i) => i.wireId!),
  );
  const loopNodeIds = new Set<string>(
    validation.issues
      .filter((i) => i.code === 'COMBINATIONAL_LOOP' && i.nodeId)
      .map((i) => i.nodeId!),
  );
  validation.affectedNodeIds.forEach((id) => {
    const hasLoopIssue = validation.issues.some(
      (i) => i.code === 'COMBINATIONAL_LOOP' && i.nodeId === id,
    );
    if (hasLoopIssue) loopNodeIds.add(id);
  });

  const uniqueDrivers = buildDriverLookup(graph, badWireIds);
  const validWires = Array.from(uniqueDrivers.values());
  const order = topologicalNodeOrder(graph.nodes, validWires);

  const nodeOutputValues: Record<string, SignalState> = {};
  const pinValues: Record<string, Record<string, SignalState>> = {};
  const wireValues: Record<string, SignalState> = {};

  for (const node of graph.nodes) {
    nodeOutputValues[node.id] = null;
    pinValues[node.id] = {};
    for (const pin of getNodePins(node)) {
      pinValues[node.id][pin.id] = null;
    }
  }
  for (const wire of graph.wires) {
    wireValues[wire.id] = null;
  }

  // Evaluate in topological order so acyclic upstream logic computes accurately,
  // while nodes with errors or missing inputs stay null (never fake outputs).
  for (const nodeId of order) {
    const node = nodesById.get(nodeId);
    if (!node) continue;

    if (node.kind === 'INPUT') {
      const bit: LogicBit =
        inputOverrides && node.id in inputOverrides
          ? inputOverrides[node.id]
          : node.value === 1
            ? 1
            : 0;
      nodeOutputValues[node.id] = bit;
      pinValues[node.id]['out'] = bit;
      continue;
    }

    if (loopNodeIds.has(node.id)) {
      continue;
    }

    const pins = getNodePins(node);
    const inputPins = pins.filter((p) => p.direction === 'input');
    const resolvedInputs: SignalState[] = [];

    for (const pin of inputPins) {
      const driver = uniqueDrivers.get(`${node.id}:${pin.id}`);
      if (!driver) {
        resolvedInputs.push(null);
        pinValues[node.id][pin.id] = null;
        continue;
      }
      const drivenVal = nodeOutputValues[driver.sourceNodeId] ?? null;
      pinValues[node.id][pin.id] = drivenVal;
      wireValues[driver.id] = drivenVal;
      resolvedInputs.push(drivenVal);
    }

    if (node.kind === 'GATE') {
      if (resolvedInputs.some((v) => v === null)) {
        nodeOutputValues[node.id] = null;
        pinValues[node.id]['y'] = null;
      } else {
        const out = evaluateGate(node.gateType ?? 'AND', resolvedInputs as LogicBit[]);
        nodeOutputValues[node.id] = out;
        pinValues[node.id]['y'] = out;
      }
    } else if (node.kind === 'OUTPUT') {
      const inVal = resolvedInputs[0] ?? null;
      nodeOutputValues[node.id] = inVal;
    }
  }

  // Propagate wire values for any valid driver wires whose source computed cleanly
  for (const wire of validWires) {
    if (!badWireIds.has(wire.id)) {
      wireValues[wire.id] = nodeOutputValues[wire.sourceNodeId] ?? null;
    }
  }

  const primaryInputs = sortPrimaryNodes(
    graph.nodes.filter((n) => n.kind === 'INPUT'),
  ).map((n) => ({
    nodeId: n.id,
    label: n.label,
    value: (nodeOutputValues[n.id] === 1 ? 1 : 0) as LogicBit,
  }));

  const primaryOutputs = sortPrimaryNodes(
    graph.nodes.filter((n) => n.kind === 'OUTPUT'),
  ).map((n) => ({
    nodeId: n.id,
    label: n.label,
    value: nodeOutputValues[n.id] ?? null,
  }));

  return {
    validation,
    nodeOutputValues,
    pinValues,
    wireValues,
    primaryInputs,
    primaryOutputs,
  };
}

export function generateTruthTable(
  graph: CircuitGraph,
  includeIntermediates = false,
): TruthTableResult {
  const validation = validateCircuit(graph);
  const inputNodes = sortPrimaryNodes(graph.nodes.filter((n) => n.kind === 'INPUT'));
  const outputNodes = sortPrimaryNodes(graph.nodes.filter((n) => n.kind === 'OUTPUT'));
  const gateNodes = includeIntermediates
    ? sortPrimaryNodes(graph.nodes.filter((n) => n.kind === 'GATE'))
    : [];

  const inputHeaders = inputNodes.map((n) => n.label);
  const outputHeaders = outputNodes.map((n) => n.label);
  const intermediateHeaders = gateNodes.map((n) => n.label);

  if (validation.hasBlockingErrors) {
    return {
      ok: false,
      error:
        'Fix the connection validation errors before generating a truth table so results are never misleading.',
      inputHeaders,
      outputHeaders,
      intermediateHeaders,
      rows: [],
      validation,
    };
  }

  if (inputNodes.length === 0) {
    return {
      ok: false,
      error: 'Add at least one Input Switch to generate a truth table.',
      inputHeaders,
      outputHeaders,
      intermediateHeaders,
      rows: [],
      validation,
    };
  }

  if (outputNodes.length === 0) {
    return {
      ok: false,
      error: 'Add at least one Output Indicator and wire your final output to it.',
      inputHeaders,
      outputHeaders,
      intermediateHeaders,
      rows: [],
      validation,
    };
  }

  if (inputNodes.length > MAX_TRUTH_TABLE_INPUTS) {
    return {
      ok: false,
      error: `Circuit has ${inputNodes.length} primary inputs. Truth table generation is capped at ${MAX_TRUTH_TABLE_INPUTS} inputs (${1 << MAX_TRUTH_TABLE_INPUTS} rows) to keep the browser responsive.`,
      inputHeaders,
      outputHeaders,
      intermediateHeaders,
      rows: [],
      validation,
    };
  }

  const totalRows = 1 << inputNodes.length;
  const rows: TruthTableRow[] = [];

  for (let mask = 0; mask < totalRows; mask++) {
    const overrides: Record<string, LogicBit> = {};
    const inputValues: LogicBit[] = [];

    for (let i = 0; i < inputNodes.length; i++) {
      const bitPos = inputNodes.length - 1 - i;
      const bit: LogicBit = ((mask >> bitPos) & 1) === 1 ? 1 : 0;
      overrides[inputNodes[i].id] = bit;
      inputValues.push(bit);
    }

    const evalRes = evaluateCircuit(graph, overrides);
    const outputValues = outputNodes.map((outNode) => evalRes.nodeOutputValues[outNode.id] ?? null);
    const intermediateValues = gateNodes.map((gNode) => evalRes.nodeOutputValues[gNode.id] ?? null);

    rows.push({
      inputValues,
      outputValues,
      intermediateValues,
    });
  }

  return {
    ok: true,
    inputHeaders,
    outputHeaders,
    intermediateHeaders,
    rows,
    validation,
  };
}

function formatSymbolicNodeExpr(
  nodeId: string,
  nodesById: Map<string, CircuitNode>,
  uniqueDrivers: Map<string, CircuitWire>,
  depth = 0,
): { symbolic: string; word: string } {
  if (depth > 40) return { symbolic: '?', word: '?' };
  const node = nodesById.get(nodeId);
  if (!node) return { symbolic: '?', word: '?' };

  if (node.kind === 'INPUT') {
    return { symbolic: node.label, word: node.label };
  }

  if (node.kind === 'OUTPUT') {
    const drv = uniqueDrivers.get(`${node.id}:in`);
    if (!drv) return { symbolic: '?', word: '?' };
    return formatSymbolicNodeExpr(drv.sourceNodeId, nodesById, uniqueDrivers, depth + 1);
  }

  const gate = node.gateType ?? 'AND';
  const drvA = uniqueDrivers.get(`${node.id}:a`);
  const aExpr = drvA
    ? formatSymbolicNodeExpr(drvA.sourceNodeId, nodesById, uniqueDrivers, depth + 1)
    : { symbolic: '?', word: '?' };

  if (gate === 'NOT') {
    const sym = aExpr.symbolic.length > 2 && !aExpr.symbolic.startsWith('(')
      ? `¬(${aExpr.symbolic})`
      : `¬${aExpr.symbolic}`;
    const word = aExpr.word.includes(' ') ? `NOT (${aExpr.word})` : `NOT ${aExpr.word}`;
    return { symbolic: sym, word };
  }

  if (gate === 'BUFFER') {
    return aExpr;
  }

  const drvB = uniqueDrivers.get(`${node.id}:b`);
  const bExpr = drvB
    ? formatSymbolicNodeExpr(drvB.sourceNodeId, nodesById, uniqueDrivers, depth + 1)
    : { symbolic: '?', word: '?' };

  const wrap = (txt: string) =>
    txt.includes(' ') && !(txt.startsWith('(') && txt.endsWith(')')) ? `(${txt})` : txt;

  const symA = wrap(aExpr.symbolic);
  const symB = wrap(bExpr.symbolic);
  const wordA = wrap(aExpr.word);
  const wordB = wrap(bExpr.word);

  switch (gate) {
    case 'AND':
      return { symbolic: `${symA} · ${symB}`, word: `${wordA} AND ${wordB}` };
    case 'OR':
      return { symbolic: `${symA} + ${symB}`, word: `${wordA} OR ${wordB}` };
    case 'NAND':
      return {
        symbolic: `¬(${aExpr.symbolic} · ${bExpr.symbolic})`,
        word: `NOT (${wordA} AND ${wordB})`,
      };
    case 'NOR':
      return {
        symbolic: `¬(${aExpr.symbolic} + ${bExpr.symbolic})`,
        word: `NOT (${wordA} OR ${wordB})`,
      };
    case 'XOR':
      return { symbolic: `${symA} ⊕ ${symB}`, word: `${wordA} XOR ${wordB}` };
    case 'XNOR':
      return {
        symbolic: `¬(${symA} ⊕ ${symB})`,
        word: `NOT (${wordA} XOR ${wordB})`,
      };
  }
}

function collectIntermediateGates(
  outputNodeId: string,
  nodesById: Map<string, CircuitNode>,
  uniqueDrivers: Map<string, CircuitWire>,
): IntermediateSignalExpression[] {
  const visited = new Set<string>();
  const collected: IntermediateSignalExpression[] = [];

  const dfs = (currId: string) => {
    if (visited.has(currId)) return;
    visited.add(currId);
    const node = nodesById.get(currId);
    if (!node) return;
    const pins = getNodePins(node).filter((p) => p.direction === 'input');
    for (const p of pins) {
      const drv = uniqueDrivers.get(`${node.id}:${p.id}`);
      if (drv) dfs(drv.sourceNodeId);
    }
    if (node.kind === 'GATE') {
      const drvA = uniqueDrivers.get(`${node.id}:a`);
      const drvB = uniqueDrivers.get(`${node.id}:b`);
      const srcALabel = drvA ? nodesById.get(drvA.sourceNodeId)?.label ?? drvA.sourceNodeId : '?';
      const srcBLabel = drvB ? nodesById.get(drvB.sourceNodeId)?.label ?? drvB.sourceNodeId : '?';
      const gate = node.gateType ?? 'AND';
      const fullExpr = formatSymbolicNodeExpr(node.id, nodesById, uniqueDrivers);

      let localWord = '';
      if (gate === 'NOT') localWord = `NOT ${srcALabel}`;
      else if (gate === 'BUFFER') localWord = `BUF(${srcALabel})`;
      else localWord = `${srcALabel} ${gate} ${srcBLabel}`;

      collected.push({
        nodeId: node.id,
        signalName: node.label,
        gateType: gate,
        expression: `${node.label} = ${fullExpr.symbolic}`,
        wordExpression: `${node.label} = ${localWord}`,
      });
    }
  };

  dfs(outputNodeId);
  return collected;
}

export function generateBooleanExpressions(graph: CircuitGraph): BooleanExpressionResult {
  const validation = validateCircuit(graph);
  if (validation.hasBlockingErrors) {
    return {
      ok: false,
      error: 'Boolean expressions require a valid connected circuit without errors.',
      expressions: [],
      intermediateSignals: [],
    };
  }

  const outputNodes = sortPrimaryNodes(graph.nodes.filter((n) => n.kind === 'OUTPUT'));
  if (outputNodes.length === 0) {
    return {
      ok: false,
      error: 'Add an Output Indicator to compute its Boolean expression.',
      expressions: [],
      intermediateSignals: [],
    };
  }

  const nodesById = new Map<string, CircuitNode>(graph.nodes.map((n) => [n.id, n]));
  const uniqueDrivers = buildDriverLookup(graph, new Set());
  const truthTable = generateTruthTable(graph, false);

  const expressions: OutputBooleanExpression[] = outputNodes.map((outNode, outIndex) => {
    const expr = formatSymbolicNodeExpr(outNode.id, nodesById, uniqueDrivers);
    const steps = collectIntermediateGates(outNode.id, nodesById, uniqueDrivers);

    let simplifiedExpression: string | null = null;
    let simplificationMethod: string | null = null;

    if (truthTable.ok && truthTable.inputHeaders.length <= 4 && truthTable.rows.length > 0) {
      const vector = truthTable.rows.map((r) => (r.outputValues[outIndex] === 1 ? 1 : 0) as LogicBit);
      const simplified = simplifyBooleanSop(truthTable.inputHeaders, vector);
      if (simplified) {
        simplifiedExpression = `${outNode.label} = ${simplified.symbolic}`;
        simplificationMethod = simplified.method;
      }
    }

    return {
      outputNodeId: outNode.id,
      outputLabel: outNode.label,
      symbolicExpression: `${outNode.label} = ${expr.symbolic}`,
      wordExpression: `${outNode.label} = ${expr.word}`,
      simplifiedExpression,
      simplificationMethod,
      intermediateSteps: steps,
    };
  });

  const allIntermediatesMap = new Map<string, IntermediateSignalExpression>();
  for (const exp of expressions) {
    for (const step of exp.intermediateSteps) {
      allIntermediatesMap.set(step.nodeId, step);
    }
  }

  return {
    ok: true,
    expressions,
    intermediateSignals: Array.from(allIntermediatesMap.values()),
  };
}
