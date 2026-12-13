import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_GATE_TYPES,
  GATE_LIBRARY,
  MAX_TRUTH_TABLE_INPUTS,
  evaluateCircuit,
  evaluateGate,
  generateBooleanExpressions,
  generateTruthTable,
  simplifyBooleanSop,
  validateCircuit,
  type CircuitGraph,
  type LogicBit,
} from '../src/engine/digitalLogic/index.ts';
import { PREBUILT_EXPERIMENTS } from '../src/data/digitalLogic/experiments.ts';
import { DIGITAL_LOGIC_CHALLENGES, verifyChallenge } from '../src/data/digitalLogic/challenges.ts';

describe('Digital Logic Gates', () => {
  it('evaluates all 8 basic gates accurately across all binary inputs', () => {
    assert.equal(evaluateGate('AND', [0, 0]), 0);
    assert.equal(evaluateGate('AND', [1, 0]), 0);
    assert.equal(evaluateGate('AND', [1, 1]), 1);

    assert.equal(evaluateGate('OR', [0, 0]), 0);
    assert.equal(evaluateGate('OR', [0, 1]), 1);
    assert.equal(evaluateGate('OR', [1, 1]), 1);

    assert.equal(evaluateGate('NOT', [0]), 1);
    assert.equal(evaluateGate('NOT', [1]), 0);

    assert.equal(evaluateGate('NAND', [1, 1]), 0);
    assert.equal(evaluateGate('NAND', [1, 0]), 1);

    assert.equal(evaluateGate('NOR', [0, 0]), 1);
    assert.equal(evaluateGate('NOR', [0, 1]), 0);

    assert.equal(evaluateGate('XOR', [0, 0]), 0);
    assert.equal(evaluateGate('XOR', [0, 1]), 1);
    assert.equal(evaluateGate('XOR', [1, 1]), 0);

    assert.equal(evaluateGate('XNOR', [0, 0]), 1);
    assert.equal(evaluateGate('XNOR', [0, 1]), 0);
    assert.equal(evaluateGate('XNOR', [1, 1]), 1);

    assert.equal(evaluateGate('BUFFER', [0]), 0);
    assert.equal(evaluateGate('BUFFER', [1]), 1);
  });

  it('provides complete gate metadata and truth tables for all 8 gates', () => {
    assert.equal(ALL_GATE_TYPES.length, 8);
    for (const g of ALL_GATE_TYPES) {
      const meta = GATE_LIBRARY[g];
      assert.ok(meta.name.length > 0);
      assert.ok(meta.symbolicFormula.length > 0);
      assert.equal(meta.truthTable.rows.length, meta.inputCount === 1 ? 2 : 4);
    }
  });
});

describe('Graph Evaluation Engine & Cascaded Logic', () => {
  it('evaluates cascaded NAND-based AND circuit dynamically when inputs change', () => {
    const nandAndGraph: CircuitGraph = {
      nodes: [
        { id: 'a', kind: 'INPUT', label: 'A', value: 0, position: { x: 0, y: 0 } },
        { id: 'b', kind: 'INPUT', label: 'B', value: 1, position: { x: 0, y: 100 } },
        { id: 'g1', kind: 'GATE', gateType: 'NAND', label: 'NAND_1', position: { x: 200, y: 50 } },
        { id: 'g2', kind: 'GATE', gateType: 'NAND', label: 'NAND_2', position: { x: 400, y: 50 } },
        { id: 'y', kind: 'OUTPUT', label: 'Y', position: { x: 600, y: 50 } },
      ],
      wires: [
        { id: 'w1', sourceNodeId: 'a', sourcePinId: 'out', targetNodeId: 'g1', targetPinId: 'a' },
        { id: 'w2', sourceNodeId: 'b', sourcePinId: 'out', targetNodeId: 'g1', targetPinId: 'b' },
        { id: 'w3', sourceNodeId: 'g1', sourcePinId: 'y', targetNodeId: 'g2', targetPinId: 'a' },
        { id: 'w4', sourceNodeId: 'g1', sourcePinId: 'y', targetNodeId: 'g2', targetPinId: 'b' },
        { id: 'w5', sourceNodeId: 'g2', sourcePinId: 'y', targetNodeId: 'y', targetPinId: 'in' },
      ],
    };

    const eval01 = evaluateCircuit(nandAndGraph);
    assert.equal(eval01.validation.hasBlockingErrors, false);
    assert.equal(eval01.nodeOutputValues['y'], 0);

    const eval11 = evaluateCircuit(nandAndGraph, { a: 1, b: 1 });
    assert.equal(eval11.nodeOutputValues['y'], 1);

    const tt = generateTruthTable(nandAndGraph, true);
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
    assert.deepEqual(tt.intermediateHeaders, ['NAND_1', 'NAND_2']);

    const boolExpr = generateBooleanExpressions(nandAndGraph);
    assert.equal(boolExpr.ok, true);
    assert.equal(boolExpr.expressions[0].simplifiedExpression, 'Y = A·B');
  });

  it('caps truth table generation at MAX_TRUTH_TABLE_INPUTS', () => {
    const nodes = Array.from({ length: MAX_TRUTH_TABLE_INPUTS + 1 }, (_, i) => ({
      id: `in-${i}`,
      kind: 'INPUT' as const,
      label: `I${i}`,
      value: 0 as LogicBit,
      position: { x: 0, y: i * 40 },
    }));
    nodes.push({ id: 'out', kind: 'OUTPUT' as const, label: 'Y', value: 0 as LogicBit, position: { x: 300, y: 0 } } as never);
    const graph: CircuitGraph = {
      nodes,
      wires: [
        { id: 'w1', sourceNodeId: 'in-0', sourcePinId: 'out', targetNodeId: 'out', targetPinId: 'in' },
      ],
    };
    const tt = generateTruthTable(graph);
    assert.equal(tt.ok, false);
    assert.match(tt.error ?? '', /capped at 6 inputs/i);
  });
});

describe('Smart Connection Validation', () => {
  it('detects unconnected gate inputs and prevents misleading truth table', () => {
    const graph: CircuitGraph = {
      nodes: [
        { id: 'a', kind: 'INPUT', label: 'A', value: 1, position: { x: 0, y: 0 } },
        { id: 'g1', kind: 'GATE', gateType: 'AND', label: 'AND_1', position: { x: 200, y: 0 } },
        { id: 'y', kind: 'OUTPUT', label: 'Y', position: { x: 400, y: 0 } },
      ],
      wires: [
        { id: 'w1', sourceNodeId: 'a', sourcePinId: 'out', targetNodeId: 'g1', targetPinId: 'a' },
        { id: 'w2', sourceNodeId: 'g1', sourcePinId: 'y', targetNodeId: 'y', targetPinId: 'in' },
      ],
    };

    const res = evaluateCircuit(graph);
    assert.equal(res.validation.hasBlockingErrors, true);
    assert.ok(res.validation.issues.some((i) => i.code === 'UNCONNECTED_INPUT' && i.pinId === 'b'));
    assert.equal(res.nodeOutputValues['y'], null);

    const tt = generateTruthTable(graph);
    assert.equal(tt.ok, false);
  });

  it('detects output-to-output wiring, reversed direction, multiple drivers, and invalid pins', () => {
    const graph: CircuitGraph = {
      nodes: [
        { id: 'a', kind: 'INPUT', label: 'A', value: 1, position: { x: 0, y: 0 } },
        { id: 'b', kind: 'INPUT', label: 'B', value: 0, position: { x: 0, y: 100 } },
        { id: 'g1', kind: 'GATE', gateType: 'OR', label: 'OR_1', position: { x: 200, y: 0 } },
        { id: 'g2', kind: 'GATE', gateType: 'NOT', label: 'NOT_1', position: { x: 200, y: 120 } },
        { id: 'y', kind: 'OUTPUT', label: 'Y', position: { x: 420, y: 0 } },
      ],
      wires: [
        // Multiple drivers onto g1.a
        { id: 'w1', sourceNodeId: 'a', sourcePinId: 'out', targetNodeId: 'g1', targetPinId: 'a' },
        { id: 'w2', sourceNodeId: 'b', sourcePinId: 'out', targetNodeId: 'g1', targetPinId: 'a' },
        // Output-to-output short
        { id: 'w3', sourceNodeId: 'g1', sourcePinId: 'y', targetNodeId: 'g2', targetPinId: 'y' },
        // Reversed direction (input -> output)
        { id: 'w4', sourceNodeId: 'g2', sourcePinId: 'a', targetNodeId: 'b', targetPinId: 'out' },
        // Non-existent pin
        { id: 'w5', sourceNodeId: 'g1', sourcePinId: 'nonexistent', targetNodeId: 'y', targetPinId: 'in' },
      ],
    };

    const val = validateCircuit(graph);
    assert.equal(val.hasBlockingErrors, true);
    const codes = new Set(val.issues.map((i) => i.code));
    assert.ok(codes.has('MULTIPLE_DRIVERS'));
    assert.ok(codes.has('OUTPUT_TO_OUTPUT'));
    assert.ok(codes.has('INVALID_DIRECTION'));
    assert.ok(codes.has('INVALID_PIN'));
  });

  it('detects combinational feedback loops across gates', () => {
    const loopGraph: CircuitGraph = {
      nodes: [
        { id: 'a', kind: 'INPUT', label: 'A', value: 1, position: { x: 0, y: 0 } },
        { id: 'g1', kind: 'GATE', gateType: 'AND', label: 'AND_1', position: { x: 200, y: 0 } },
        { id: 'g2', kind: 'GATE', gateType: 'NOT', label: 'NOT_1', position: { x: 400, y: 0 } },
        { id: 'y', kind: 'OUTPUT', label: 'Y', position: { x: 600, y: 0 } },
      ],
      wires: [
        { id: 'w1', sourceNodeId: 'a', sourcePinId: 'out', targetNodeId: 'g1', targetPinId: 'a' },
        { id: 'w2', sourceNodeId: 'g1', sourcePinId: 'y', targetNodeId: 'g2', targetPinId: 'a' },
        // Feedback loop: NOT_1.y -> AND_1.b
        { id: 'w3', sourceNodeId: 'g2', sourcePinId: 'y', targetNodeId: 'g1', targetPinId: 'b' },
        { id: 'w4', sourceNodeId: 'g2', sourcePinId: 'y', targetNodeId: 'y', targetPinId: 'in' },
      ],
    };

    const evalRes = evaluateCircuit(loopGraph);
    assert.equal(evalRes.validation.hasBlockingErrors, true);
    assert.ok(evalRes.validation.issues.some((i) => i.code === 'COMBINATIONAL_LOOP'));
    assert.equal(evalRes.nodeOutputValues['y'], null);
  });
});

describe('Boolean Simplifier & 12 Prebuilt Experiments', () => {
  it('simplifies verified SOP expressions via Quine-McCluskey', () => {
    // F(A, B) = A'B + AB = B
    const simplified = simplifyBooleanSop(['A', 'B'], [0, 1, 0, 1]);
    assert.ok(simplified);
    assert.equal(simplified.symbolic, 'B');
  });

  it('validates all 12 prebuilt experiments and verifies Half Adder, Full Adder, MUX, and Decoder logic', () => {
    assert.equal(PREBUILT_EXPERIMENTS.length, 12);

    for (const exp of PREBUILT_EXPERIMENTS) {
      const tt = generateTruthTable(exp.graph);
      assert.equal(tt.ok, true, `Experiment ${exp.id} failed truth table: ${tt.error}`);
      assert.equal(tt.validation.hasBlockingErrors, false);
    }

    // Half Adder check
    const halfAdder = PREBUILT_EXPERIMENTS.find((e) => e.id === 'exp-half-adder')!;
    const haTt = generateTruthTable(halfAdder.graph);
    assert.deepEqual(haTt.outputHeaders, ['SUM', 'CARRY']);
    assert.deepEqual(
      haTt.rows.map((r) => [...r.inputValues, ...r.outputValues]),
      [
        [0, 0, 0, 0],
        [0, 1, 1, 0],
        [1, 0, 1, 0],
        [1, 1, 0, 1],
      ],
    );

    // Full Adder check
    const fullAdder = PREBUILT_EXPERIMENTS.find((e) => e.id === 'exp-full-adder')!;
    const faTt = generateTruthTable(fullAdder.graph);
    assert.equal(faTt.rows.length, 8);
    // 1 + 1 + 1 => SUM=1, COUT=1
    assert.deepEqual(faTt.rows[7].outputValues, [1, 1]);

    // 4:1 Multiplexer check (64 rows: D0,D1,D2,D3,S1,S0)
    const mux4 = PREBUILT_EXPERIMENTS.find((e) => e.id === 'exp-mux4to1')!;
    const mux4Tt = generateTruthTable(mux4.graph);
    assert.equal(mux4Tt.rows.length, 64);
    for (const row of mux4Tt.rows) {
      const [d0, d1, d2, d3, s1, s0] = row.inputValues;
      const sel = s1 * 2 + s0;
      const expected = [d0, d1, d2, d3][sel];
      assert.equal(row.outputValues[0], expected);
    }

    // 2-to-4 Decoder check
    const dec = PREBUILT_EXPERIMENTS.find((e) => e.id === 'exp-decoder2to4')!;
    const decTt = generateTruthTable(dec.graph);
    assert.deepEqual(
      decTt.rows.map((r) => r.outputValues),
      [
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
      ],
    );
  });
});

describe('Student Challenge Verification Engine', () => {
  it('verifies NAND-only AND gate challenge and rejects using direct AND gate', () => {
    const ch = DIGITAL_LOGIC_CHALLENGES.find((c) => c.id === 'logic-challenge-nand-and')!;

    // Invalid attempt using an AND gate
    const directAnd = PREBUILT_EXPERIMENTS.find((e) => e.id === 'exp-and')!.graph;
    const rejectRes = verifyChallenge(ch, directAnd);
    assert.equal(rejectRes.passed, false);
    assert.match(rejectRes.feedbackMessage, /only NAND/i);

    // Valid NAND-only AND circuit
    const validNandAnd: CircuitGraph = {
      nodes: [
        { id: 'a', kind: 'INPUT', label: 'A', value: 0, position: { x: 0, y: 0 } },
        { id: 'b', kind: 'INPUT', label: 'B', value: 0, position: { x: 0, y: 100 } },
        { id: 'g1', kind: 'GATE', gateType: 'NAND', label: 'N1', position: { x: 200, y: 50 } },
        { id: 'g2', kind: 'GATE', gateType: 'NAND', label: 'N2', position: { x: 400, y: 50 } },
        { id: 'y', kind: 'OUTPUT', label: 'Y', position: { x: 600, y: 50 } },
      ],
      wires: [
        { id: 'w1', sourceNodeId: 'a', sourcePinId: 'out', targetNodeId: 'g1', targetPinId: 'a' },
        { id: 'w2', sourceNodeId: 'b', sourcePinId: 'out', targetNodeId: 'g1', targetPinId: 'b' },
        { id: 'w3', sourceNodeId: 'g1', sourcePinId: 'y', targetNodeId: 'g2', targetPinId: 'a' },
        { id: 'w4', sourceNodeId: 'g1', sourcePinId: 'y', targetNodeId: 'g2', targetPinId: 'b' },
        { id: 'w5', sourceNodeId: 'g2', sourcePinId: 'y', targetNodeId: 'y', targetPinId: 'in' },
      ],
    };
    const passRes = verifyChallenge(ch, validNandAnd);
    assert.equal(passRes.passed, true);
    assert.equal(passRes.passedRows, 4);
  });

  it('verifies matching prebuilt experiments against Half Adder, Full Adder, 2:1 Mux, and 2-to-4 Decoder challenges', () => {
    const pairs: Array<[string, string]> = [
      ['logic-challenge-half-adder', 'exp-half-adder'],
      ['logic-challenge-full-adder', 'exp-full-adder'],
      ['logic-challenge-mux2to1', 'exp-mux2to1'],
      ['logic-challenge-decoder2to4', 'exp-decoder2to4'],
    ];

    for (const [chId, expId] of pairs) {
      const ch = DIGITAL_LOGIC_CHALLENGES.find((c) => c.id === chId)!;
      const exp = PREBUILT_EXPERIMENTS.find((e) => e.id === expId)!;
      const res = verifyChallenge(ch, exp.graph);
      assert.equal(res.passed, true, `Challenge ${chId} failed: ${res.feedbackMessage}`);
    }
  });
});
