import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  STUDIO_COMPONENT_CATALOG,
  evaluateStudioCircuit,
  generateStudioCircuitSummary,
  parseStudioCircuitJson,
  serializeStudioCircuitJson,
  validateStudioCircuit,
  type StudioCircuitGraph,
  type StudioComponentNode,
  type StudioComponentType,
} from '../src/engine/circuitStudio/index.ts';
import { STUDIO_EXAMPLES } from '../src/data/circuitStudio/examples.ts';
import {
  STUDIO_GUIDED_EXPERIMENTS,
  verifyGuidedExperiment,
} from '../src/data/circuitStudio/guidedLabs.ts';

function node(
  id: string,
  componentType: StudioComponentType,
  name: string,
  switchValue: 0 | 1 = 0,
): StudioComponentNode {
  return {
    id,
    componentType,
    name,
    position: { x: 100, y: 100 },
    rotation: 0,
    properties: { switchValue, ledColor: 'emerald' },
  };
}

describe('Circuit Design Studio Catalog & Basic Gates', () => {
  it('contains all 5 categories and marks Planned components honestly', () => {
    assert.equal(STUDIO_COMPONENT_CATALOG.length, 27);
    const activeGates = STUDIO_COMPONENT_CATALOG.filter(
      (c) => c.category === 'Basic Logic Gates' && c.supported,
    );
    assert.equal(activeGates.length, 8);

    const plannedSeq = STUDIO_COMPONENT_CATALOG.filter(
      (c) => c.category === 'Sequential Components',
    );
    assert.equal(plannedSeq.length, 5);
    assert.ok(plannedSeq.every((c) => !c.supported && Boolean(c.plannedReason)));
  });

  it('evaluates single-input and two-input gates with LOGIC_0, LOGIC_1, LED, Indicator, and Probe', () => {
    const graph: StudioCircuitGraph = {
      nodes: [
        node('c0', 'LOGIC_0', 'GND'),
        node('c1', 'LOGIC_1', 'VDD'),
        node('g-and', 'AND', 'AND_1'),
        node('g-not', 'NOT', 'NOT_1'),
        node('g-buf', 'BUFFER', 'BUF_1'),
        node('led', 'LED', 'LED_Y'),
        node('ind', 'OUTPUT_INDICATOR', 'IND_Y'),
        node('prb', 'DIGITAL_PROBE', 'PROBE_1'),
      ],
      wires: [
        { id: 'w1', sourceComponentId: 'c0', sourcePinId: 'out', targetComponentId: 'g-and', targetPinId: 'a' },
        { id: 'w2', sourceComponentId: 'c1', sourcePinId: 'out', targetComponentId: 'g-and', targetPinId: 'b' },
        { id: 'w3', sourceComponentId: 'g-and', sourcePinId: 'y', targetComponentId: 'g-not', targetPinId: 'a' },
        { id: 'w4', sourceComponentId: 'g-not', sourcePinId: 'y', targetComponentId: 'g-buf', targetPinId: 'a' },
        { id: 'w5', sourceComponentId: 'g-buf', sourcePinId: 'y', targetComponentId: 'led', targetPinId: 'in' },
        { id: 'w6', sourceComponentId: 'g-not', sourcePinId: 'y', targetComponentId: 'ind', targetPinId: 'in' },
        { id: 'w7', sourceComponentId: 'g-and', sourcePinId: 'y', targetComponentId: 'prb', targetPinId: 'in' },
      ],
    };

    const evalRes = evaluateStudioCircuit(graph);
    assert.equal(evalRes.validation.hasBlockingErrors, false);
    assert.equal(evalRes.pinValues['led']['in'], 1);
    assert.equal(evalRes.pinValues['ind']['in'], 1);
    assert.equal(evalRes.pinValues['prb']['in'], 0);
    assert.equal(evalRes.outputSignals.length, 3);
  });
});

describe('Combinational IC Blocks & Derived Summary', () => {
  it('evaluates Half Adder, Full Adder, 2:1 Mux, and 2-to-4 Decoder blocks accurately', () => {
    const graph: StudioCircuitGraph = {
      nodes: [
        node('a', 'INPUT_SWITCH', 'A', 1),
        node('b', 'INPUT_SWITCH', 'B', 1),
        node('cin', 'INPUT_SWITCH', 'CIN', 1),
        node('ha', 'HALF_ADDER', 'HA_1'),
        node('fa', 'FULL_ADDER', 'FA_1'),
        node('mux', 'MUX_2TO1', 'MUX_1'),
        node('dec', 'DECODER_2TO4', 'DEC_1'),
        node('out-ha-s', 'LED', 'HA_S'),
        node('out-ha-c', 'LED', 'HA_C'),
        node('out-fa-s', 'OUTPUT_INDICATOR', 'FA_S'),
        node('out-fa-c', 'OUTPUT_INDICATOR', 'FA_C'),
        node('out-mux', 'DIGITAL_PROBE', 'MUX_Y'),
        node('out-d3', 'LED', 'DEC_Y3'),
      ],
      wires: [
        { id: 'w1', sourceComponentId: 'a', sourcePinId: 'out', targetComponentId: 'ha', targetPinId: 'a' },
        { id: 'w2', sourceComponentId: 'b', sourcePinId: 'out', targetComponentId: 'ha', targetPinId: 'b' },
        { id: 'w3', sourceComponentId: 'ha', sourcePinId: 'sum', targetComponentId: 'out-ha-s', targetPinId: 'in' },
        { id: 'w4', sourceComponentId: 'ha', sourcePinId: 'carry', targetComponentId: 'out-ha-c', targetPinId: 'in' },

        { id: 'w5', sourceComponentId: 'a', sourcePinId: 'out', targetComponentId: 'fa', targetPinId: 'a' },
        { id: 'w6', sourceComponentId: 'b', sourcePinId: 'out', targetComponentId: 'fa', targetPinId: 'b' },
        { id: 'w7', sourceComponentId: 'cin', sourcePinId: 'out', targetComponentId: 'fa', targetPinId: 'cin' },
        { id: 'w8', sourceComponentId: 'fa', sourcePinId: 'sum', targetComponentId: 'out-fa-s', targetPinId: 'in' },
        { id: 'w9', sourceComponentId: 'fa', sourcePinId: 'cout', targetComponentId: 'out-fa-c', targetPinId: 'in' },

        { id: 'w10', sourceComponentId: 'a', sourcePinId: 'out', targetComponentId: 'mux', targetPinId: 'd0' },
        { id: 'w11', sourceComponentId: 'b', sourcePinId: 'out', targetComponentId: 'mux', targetPinId: 'd1' },
        { id: 'w12', sourceComponentId: 'cin', sourcePinId: 'out', targetComponentId: 'mux', targetPinId: 'sel' },
        { id: 'w13', sourceComponentId: 'mux', sourcePinId: 'y', targetComponentId: 'out-mux', targetPinId: 'in' },

        { id: 'w14', sourceComponentId: 'a', sourcePinId: 'out', targetComponentId: 'dec', targetPinId: 'a1' },
        { id: 'w15', sourceComponentId: 'b', sourcePinId: 'out', targetComponentId: 'dec', targetPinId: 'a0' },
        { id: 'w16', sourceComponentId: 'dec', sourcePinId: 'y3', targetComponentId: 'out-d3', targetPinId: 'in' },
      ],
    };

    const res = evaluateStudioCircuit(graph);
    assert.equal(res.validation.hasBlockingErrors, false);
    assert.equal(res.pinValues['out-ha-s']['in'], 0);
    assert.equal(res.pinValues['out-ha-c']['in'], 1);
    assert.equal(res.pinValues['out-fa-s']['in'], 1);
    assert.equal(res.pinValues['out-fa-c']['in'], 1);
    assert.equal(res.pinValues['out-mux']['in'], 1);
    assert.equal(res.pinValues['out-d3']['in'], 1);

    const summary = generateStudioCircuitSummary(graph, res);
    assert.equal(summary.totalComponents, 13);
    assert.equal(summary.connectionCount, 16);
    assert.equal(summary.outputSignalCount, 6);
    assert.ok(summary.derivedExpressions.length === 6);
  });
});

describe('Studio Connection Validation', () => {
  it('flags output-to-output, input-to-input, reversed direction, multiple drivers, unconnected pins, and Planned parts', () => {
    const graph: StudioCircuitGraph = {
      nodes: [
        node('sw1', 'INPUT_SWITCH', 'A', 1),
        node('sw2', 'INPUT_SWITCH', 'B', 0),
        node('and1', 'AND', 'AND_1'),
        node('or1', 'OR', 'OR_1'),
        node('dff1', 'D_FLIP_FLOP', 'DFF_1'),
        node('led1', 'LED', 'Y'),
      ],
      wires: [
        // Multiple drivers on and1.a
        { id: 'w-md1', sourceComponentId: 'sw1', sourcePinId: 'out', targetComponentId: 'and1', targetPinId: 'a' },
        { id: 'w-md2', sourceComponentId: 'sw2', sourcePinId: 'out', targetComponentId: 'and1', targetPinId: 'a' },
        // Output to output
        { id: 'w-oo', sourceComponentId: 'and1', sourcePinId: 'y', targetComponentId: 'or1', targetPinId: 'y' },
        // Input to input
        { id: 'w-ii', sourceComponentId: 'and1', sourcePinId: 'b', targetComponentId: 'or1', targetPinId: 'a' },
        // Invalid direction (input -> output)
        { id: 'w-rev', sourceComponentId: 'or1', sourcePinId: 'b', targetComponentId: 'sw2', targetPinId: 'out' },
        // Invalid pin
        { id: 'w-bad', sourceComponentId: 'or1', sourcePinId: 'nonexistent', targetComponentId: 'led1', targetPinId: 'in' },
      ],
    };

    const val = validateStudioCircuit(graph);
    assert.equal(val.hasBlockingErrors, true);
    const codes = new Set(val.issues.map((i) => i.code));
    assert.ok(codes.has('MULTIPLE_DRIVERS'));
    assert.ok(codes.has('OUTPUT_TO_OUTPUT'));
    assert.ok(codes.has('INPUT_TO_INPUT'));
    assert.ok(codes.has('INVALID_DIRECTION'));
    assert.ok(codes.has('INVALID_PIN'));
    assert.ok(codes.has('UNCONNECTED_INPUT'));
    assert.ok(codes.has('PLANNED_COMPONENT'));
  });

  it('detects combinational feedback loops safely and blocks misleading outputs', () => {
    const loopGraph: StudioCircuitGraph = {
      nodes: [
        node('a', 'INPUT_SWITCH', 'A', 1),
        node('g1', 'AND', 'AND_1'),
        node('g2', 'NOT', 'NOT_1'),
        node('led', 'LED', 'Y'),
      ],
      wires: [
        { id: 'w1', sourceComponentId: 'a', sourcePinId: 'out', targetComponentId: 'g1', targetPinId: 'a' },
        { id: 'w2', sourceComponentId: 'g1', sourcePinId: 'y', targetComponentId: 'g2', targetPinId: 'a' },
        { id: 'w3', sourceComponentId: 'g2', sourcePinId: 'y', targetComponentId: 'g1', targetPinId: 'b' },
        { id: 'w4', sourceComponentId: 'g2', sourcePinId: 'y', targetComponentId: 'led', targetPinId: 'in' },
      ],
    };

    const evalRes = evaluateStudioCircuit(loopGraph);
    assert.equal(evalRes.validation.hasBlockingErrors, true);
    assert.ok(evalRes.validation.issues.some((i) => i.code === 'COMBINATIONAL_LOOP'));
    assert.equal(evalRes.pinValues['led']['in'], null);
  });
});

describe('JSON Serialization, 10 Examples, and 6 Guided Experiments', () => {
  it('round-trips documented JSON and rejects invalid JSON payloads', () => {
    const halfAdder = STUDIO_EXAMPLES.find((e) => e.id === 'studio-ex-half-adder')!;
    const raw = serializeStudioCircuitJson(halfAdder.title, halfAdder.description, halfAdder.graph);
    const parsed = parseStudioCircuitJson(raw);
    assert.equal(parsed.ok, true);
    if (parsed.ok) {
      assert.equal(parsed.name, halfAdder.title);
      assert.equal(parsed.graph.nodes.length, halfAdder.graph.nodes.length);
      assert.equal(parsed.graph.wires.length, halfAdder.graph.wires.length);
    }

    const badFormat = parseStudioCircuitJson(JSON.stringify({ format: 'wrong/v0', circuit: {} }));
    assert.equal(badFormat.ok, false);

    const malformed = parseStudioCircuitJson('{not-json');
    assert.equal(malformed.ok, false);
  });

  it('validates and evaluates all 10 prebuilt examples without errors', () => {
    assert.equal(STUDIO_EXAMPLES.length, 10);

    for (const ex of STUDIO_EXAMPLES) {
      const evalRes = evaluateStudioCircuit(ex.graph);
      assert.equal(
        evalRes.validation.hasBlockingErrors,
        false,
        `Example ${ex.id} had validation errors: ${evalRes.validation.statusLabel}`,
      );
      assert.ok(evalRes.outputSignals.length >= 1, `Example ${ex.id} missing outputs`);
      assert.ok(
        evalRes.outputSignals.every((o) => o.value === 0 || o.value === 1),
        `Example ${ex.id} had unresolved output signal`,
      );
    }
  });

  it('verifies all 6 Guided Experiments against starter failures and completed matching examples', () => {
    assert.equal(STUDIO_GUIDED_EXPERIMENTS.length, 6);

    for (const lab of STUDIO_GUIDED_EXPERIMENTS) {
      const failRes = verifyGuidedExperiment(lab, lab.starterGraph);
      assert.equal(failRes.passed, false, `Starter graph for ${lab.id} should not pass`);
    }

    const pairs: Array<[string, string]> = [
      ['studio-lab-and', 'studio-ex-and'],
      ['studio-lab-or', 'studio-ex-or'],
      ['studio-lab-xor', 'studio-ex-xor'],
      ['studio-lab-half-adder', 'studio-ex-half-adder'],
      ['studio-lab-full-adder', 'studio-ex-full-adder'],
      ['studio-lab-mux2to1', 'studio-ex-mux2to1'],
    ];

    for (const [labId, exId] of pairs) {
      const lab = STUDIO_GUIDED_EXPERIMENTS.find((l) => l.id === labId)!;
      const ex = STUDIO_EXAMPLES.find((e) => e.id === exId)!;
      const res = verifyGuidedExperiment(lab, ex.graph);
      assert.equal(res.passed, true, `Guided lab ${labId} failed against ${exId}: ${res.message}`);
    }
  });
});
