import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateCircuit,
  generateBooleanExpressions,
  generateTruthTable,
  validateCircuit,
  type CircuitGraph,
  type LogicBit,
} from '../src/engine/digitalLogic/index.ts';
import {
  convertLogicGraphToStudioGraph,
  convertStudioGraphToLogicGraph,
  evaluateStudioCircuit,
  generateStudioCircuitSummary,
  parseStudioCircuitJson,
  serializeStudioCircuitJson,
  validateStudioCircuit,
  type StudioCircuitGraph,
} from '../src/engine/circuitStudio/index.ts';
import { PREBUILT_EXPERIMENTS } from '../src/data/digitalLogic/experiments.ts';
import { STUDIO_EXAMPLES } from '../src/data/circuitStudio/examples.ts';
import { APP_ROUTES, DASHBOARD_CATEGORIES } from '../src/config/navigation.ts';

describe('Section 6 Test A — AND Gate (Stage 3 & Stage 4)', () => {
  const andExp = PREBUILT_EXPERIMENTS.find((e) => e.id === 'exp-and')!;
  const studioAnd = STUDIO_EXAMPLES.find((e) => e.id === 'studio-ex-and')!;

  it('evaluates (0,0)->0, (0,1)->0, (1,0)->0, (1,1)->1 in Stage 3 and generates exact truth table', () => {
    const cases: Array<[LogicBit, LogicBit, LogicBit]> = [
      [0, 0, 0],
      [0, 1, 0],
      [1, 0, 0],
      [1, 1, 1],
    ];
    for (const [a, b, expectedY] of cases) {
      const res = evaluateCircuit(andExp.graph, { 'in-a': a, 'in-b': b });
      assert.equal(res.validation.hasBlockingErrors, false);
      assert.equal(res.nodeOutputValues['out-y'], expectedY);
    }

    const tt = generateTruthTable(andExp.graph);
    assert.equal(tt.ok, true);
    assert.deepEqual(
      tt.rows.map((r) => [...r.inputValues, ...r.outputValues]),
      [
        [0, 0, 0],
        [0, 1, 0],
        [1, 0, 0],
        [1, 1, 1],
      ],
    );
  });

  it('evaluates (0,0)->0, (0,1)->0, (1,0)->0, (1,1)->1 in Stage 4 Circuit Design Studio', () => {
    const cases: Array<[LogicBit, LogicBit, LogicBit]> = [
      [0, 0, 0],
      [0, 1, 0],
      [1, 0, 0],
      [1, 1, 1],
    ];
    for (const [a, b, expectedY] of cases) {
      const res = evaluateStudioCircuit(studioAnd.graph, { 'in-a': a, 'in-b': b });
      assert.equal(res.validation.hasBlockingErrors, false);
      assert.equal(res.pinValues['led-y']['in'], expectedY);
    }
  });
});

describe('Section 6 Test B — Half Adder (Stage 3 & Stage 4)', () => {
  const haExp = PREBUILT_EXPERIMENTS.find((e) => e.id === 'exp-half-adder')!;
  const studioHa = STUDIO_EXAMPLES.find((e) => e.id === 'studio-ex-half-adder')!;

  it('evaluates all 4 combinations for Half Adder in Stage 3', () => {
    const tt = generateTruthTable(haExp.graph);
    assert.equal(tt.ok, true);
    assert.deepEqual(tt.inputHeaders, ['A', 'B']);
    assert.deepEqual(tt.outputHeaders, ['SUM', 'CARRY']);
    assert.deepEqual(
      tt.rows.map((r) => [...r.inputValues, ...r.outputValues]),
      [
        [0, 0, 0, 0],
        [0, 1, 1, 0],
        [1, 0, 1, 0],
        [1, 1, 0, 1],
      ],
    );
  });

  it('evaluates all 4 combinations for Half Adder in Stage 4', () => {
    const expected: Array<[LogicBit, LogicBit, LogicBit, LogicBit]> = [
      [0, 0, 0, 0],
      [0, 1, 1, 0],
      [1, 0, 1, 0],
      [1, 1, 0, 1],
    ];
    for (const [a, b, sum, carry] of expected) {
      const res = evaluateStudioCircuit(studioHa.graph, { 'in-a': a, 'in-b': b });
      assert.equal(res.validation.hasBlockingErrors, false);
      assert.equal(res.pinValues['out-sum']['in'], sum);
      assert.equal(res.pinValues['out-cry']['in'], carry);
    }
  });
});

describe('Section 6 Test C — Circuit Connections & Validation Diagnostics', () => {
  it('propagates live signals across multi-gate cascading circuits when validly connected', () => {
    const validMux = PREBUILT_EXPERIMENTS.find((e) => e.id === 'exp-mux2to1')!;
    const eval0 = evaluateCircuit(validMux.graph, { 'in-d0': 1, 'in-d1': 0, 'in-sel': 0 });
    assert.equal(eval0.validation.isValid, true);
    assert.equal(eval0.nodeOutputValues['out-y'], 1);

    const eval1 = evaluateCircuit(validMux.graph, { 'in-d0': 1, 'in-d1': 0, 'in-sel': 1 });
    assert.equal(eval1.nodeOutputValues['out-y'], 0);
  });

  it('catches invalid connections and blocks misleading outputs in Stage 3 & Stage 4', () => {
    const invalidLogicGraph: CircuitGraph = {
      nodes: [
        { id: 'in1', kind: 'INPUT', label: 'A', value: 1, position: { x: 0, y: 0 } },
        { id: 'g1', kind: 'GATE', gateType: 'AND', label: 'AND_1', position: { x: 200, y: 0 } },
        { id: 'g2', kind: 'GATE', gateType: 'OR', label: 'OR_1', position: { x: 200, y: 120 } },
        { id: 'out1', kind: 'OUTPUT', label: 'Y', position: { x: 400, y: 0 } },
      ],
      wires: [
        // Reversed direction: input -> output
        { id: 'w-rev', sourceNodeId: 'g1', sourcePinId: 'a', targetNodeId: 'in1', targetPinId: 'out' },
        // Output to output
        { id: 'w-oo', sourceNodeId: 'g1', sourcePinId: 'y', targetNodeId: 'g2', targetPinId: 'y' },
        // Valid final wire from broken gate
        { id: 'w-out', sourceNodeId: 'g1', sourcePinId: 'y', targetNodeId: 'out1', targetPinId: 'in' },
      ],
    };

    const val3 = validateCircuit(invalidLogicGraph);
    assert.equal(val3.hasBlockingErrors, true);
    const codes3 = new Set(val3.issues.map((i) => i.code));
    assert.ok(codes3.has('INVALID_DIRECTION'));
    assert.ok(codes3.has('OUTPUT_TO_OUTPUT'));
    assert.ok(codes3.has('UNCONNECTED_INPUT'));
    const eval3 = evaluateCircuit(invalidLogicGraph);
    assert.equal(eval3.nodeOutputValues['out1'], null);

    const invalidStudioGraph: StudioCircuitGraph = {
      nodes: [
        { id: 'sw1', componentType: 'INPUT_SWITCH', name: 'A', position: { x: 0, y: 0 }, rotation: 0, properties: { switchValue: 1 } },
        { id: 'g1', componentType: 'NOT', name: 'NOT_1', position: { x: 180, y: 0 }, rotation: 0, properties: {} },
        { id: 'led1', componentType: 'LED', name: 'Y', position: { x: 360, y: 0 }, rotation: 0, properties: {} },
      ],
      wires: [
        // Self-feedback loop on NOT_1
        { id: 'w-loop', sourceComponentId: 'g1', sourcePinId: 'y', targetComponentId: 'g1', targetPinId: 'a' },
        { id: 'w-led', sourceComponentId: 'g1', sourcePinId: 'y', targetComponentId: 'led1', targetPinId: 'in' },
      ],
    };
    const val4 = validateStudioCircuit(invalidStudioGraph);
    assert.equal(val4.hasBlockingErrors, true);
    assert.ok(val4.issues.some((i) => i.code === 'COMBINATIONAL_LOOP'));
  });
});

describe('Section 6 Test D — Persistence & Stage 3 <-> Stage 4 Workflow Integration', () => {
  it('converts a Stage 3 circuit to Stage 4, preserves state, modifies, persists JSON, and converts back cleanly', () => {
    // 1. Build Stage 3 circuit (XOR_1 with A=1, B=0 -> Y=1)
    const logicCircuit: CircuitGraph = {
      nodes: [
        { id: 'in-a', kind: 'INPUT', label: 'A_SIG', value: 1, position: { x: 40, y: 60 } },
        { id: 'in-b', kind: 'INPUT', label: 'B_SIG', value: 0, position: { x: 40, y: 180 } },
        { id: 'g-xor', kind: 'GATE', gateType: 'XOR', label: 'PARITY_XOR', position: { x: 260, y: 115 } },
        { id: 'out-y', kind: 'OUTPUT', label: 'PARITY', position: { x: 520, y: 120 } },
      ],
      wires: [
        { id: 'w1', sourceNodeId: 'in-a', sourcePinId: 'out', targetNodeId: 'g-xor', targetPinId: 'a' },
        { id: 'w2', sourceNodeId: 'in-b', sourcePinId: 'out', targetNodeId: 'g-xor', targetPinId: 'b' },
        { id: 'w3', sourceNodeId: 'g-xor', sourcePinId: 'y', targetNodeId: 'out-y', targetPinId: 'in' },
      ],
    };

    const stage3Eval = evaluateCircuit(logicCircuit);
    const stage3Expr = generateBooleanExpressions(logicCircuit);
    assert.equal(stage3Eval.nodeOutputValues['out-y'], 1);
    assert.equal(stage3Expr.ok, true);

    // 2. Open in Stage 4 Circuit Design Studio via bridge
    const studioGraph = convertLogicGraphToStudioGraph(logicCircuit);
    assert.equal(studioGraph.nodes.length, 4);
    assert.equal(studioGraph.wires.length, 3);
    assert.equal(studioGraph.nodes[0].componentType, 'INPUT_SWITCH');
    assert.equal(studioGraph.nodes[0].properties.switchValue, 1);
    assert.equal(studioGraph.nodes[0].name, 'A_SIG');
    assert.deepEqual(studioGraph.nodes[2].position, { x: 260, y: 115 });

    const studioEvalBeforeEdit = evaluateStudioCircuit(studioGraph);
    assert.equal(studioEvalBeforeEdit.validation.hasBlockingErrors, false);
    assert.equal(studioEvalBeforeEdit.pinValues['out-y']['in'], 1);

    // 3. Modify circuit in Studio (toggle B_SIG -> 1, rotate PARITY_XOR 90deg, rename output)
    const modifiedStudio: StudioCircuitGraph = {
      nodes: studioGraph.nodes.map((n) => {
        if (n.id === 'in-b') return { ...n, properties: { ...n.properties, switchValue: 1 } };
        if (n.id === 'g-xor') return { ...n, rotation: 90 };
        if (n.id === 'out-y') return { ...n, name: 'EVEN_PARITY' };
        return n;
      }),
      wires: studioGraph.wires,
    };

    const evalAfterEdit = evaluateStudioCircuit(modifiedStudio);
    assert.equal(evalAfterEdit.pinValues['out-y']['in'], 0); // 1 XOR 1 = 0
    const summary = generateStudioCircuitSummary(modifiedStudio, evalAfterEdit);
    assert.equal(summary.derivedExpressions[0].outputName, 'EVEN_PARITY');

    // 4. Save (serialize) and reopen (deserialize) verifying complete preservation
    const savedJson = serializeStudioCircuitJson('Parity Checker', 'Modified in Studio', modifiedStudio);
    const reopened = parseStudioCircuitJson(savedJson);
    assert.equal(reopened.ok, true);
    if (reopened.ok) {
      assert.equal(reopened.name, 'Parity Checker');
      assert.equal(reopened.graph.nodes.find((n) => n.id === 'g-xor')?.rotation, 90);
      assert.equal(reopened.graph.nodes.find((n) => n.id === 'in-b')?.properties.switchValue, 1);
      assert.equal(reopened.graph.nodes.find((n) => n.id === 'out-y')?.name, 'EVEN_PARITY');
      assert.equal(reopened.graph.wires.length, 3);

      // 5. Convert compatible circuit back to Stage 3
      const backToLogic = convertStudioGraphToLogicGraph(reopened.graph);
      assert.equal(backToLogic.ok, true);
      if (backToLogic.ok) {
        const reEval = evaluateCircuit(backToLogic.graph);
        assert.equal(reEval.nodeOutputValues['out-y'], 0);
      }
    }
  });

  it('rejects non-Stage-3 composite IC blocks when converting back to Digital Logic Lab', () => {
    const compositeStudio: StudioCircuitGraph = {
      nodes: [
        { id: 'ha', componentType: 'HALF_ADDER', name: 'HA_1', position: { x: 100, y: 100 }, rotation: 0, properties: {} },
      ],
      wires: [],
    };
    const res = convertStudioGraphToLogicGraph(compositeStudio);
    assert.equal(res.ok, false);
  });
});

describe('Audit Check — No Completed Stage 3/4 Routes Marked Planned', () => {
  it('ensures Digital Logic Lab, Boolean Algebra, and Circuit Design Studio routes and categories are Active', () => {
    const logicRoute = APP_ROUTES.find((r) => r.path === '/digital-logic-lab');
    const studioRoute = APP_ROUTES.find((r) => r.path === '/circuit-designer');
    const orphanLearnRoute = APP_ROUTES.find((r) => r.path === '/learn');

    assert.equal(logicRoute?.readiness, 'Active');
    assert.equal(studioRoute?.readiness, 'Active');
    assert.equal(orphanLearnRoute, undefined);

    // No Planned placeholder route should falsely carry Stage 3 or Stage 4 target labels
    const stalePlanned = APP_ROUTES.filter(
      (r) => r.readiness === 'Planned' && (r.stageTarget === 'Stage 3' || r.stageTarget === 'Stage 4'),
    );
    assert.equal(stalePlanned.length, 0);

    const learnCat = DASHBOARD_CATEGORIES.find((c) => c.code === 'A');
    const booleanItem = learnCat?.items.find((i) => i.id === 'cat-boolean');
    const kmapItem = learnCat?.items.find((i) => i.id === 'cat-kmaps');
    assert.equal(booleanItem?.status, 'Active');
    assert.equal(booleanItem?.routePath, '/learn/boolean-algebra');
    assert.equal(kmapItem?.status, 'Active');
    assert.equal(kmapItem?.routePath, '/learn/k-map');
  });
});
