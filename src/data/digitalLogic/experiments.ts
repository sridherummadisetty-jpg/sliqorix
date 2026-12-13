import type { CircuitGraph, GateType, PrebuiltExperimentSpec } from '../../engine/digitalLogic/types.ts';

function twoInputGateExperiment(
  id: string,
  gateType: GateType,
  title: string,
  description: string,
): PrebuiltExperimentSpec {
  const graph: CircuitGraph = {
    nodes: [
      { id: 'in-a', kind: 'INPUT', label: 'A', value: 0, position: { x: 60, y: 80 } },
      { id: 'in-b', kind: 'INPUT', label: 'B', value: 1, position: { x: 60, y: 190 } },
      { id: 'g1', kind: 'GATE', gateType, label: `${gateType}_1`, position: { x: 310, y: 125 } },
      { id: 'out-y', kind: 'OUTPUT', label: 'Y', position: { x: 560, y: 135 } },
    ],
    wires: [
      { id: 'w1', sourceNodeId: 'in-a', sourcePinId: 'out', targetNodeId: 'g1', targetPinId: 'a' },
      { id: 'w2', sourceNodeId: 'in-b', sourcePinId: 'out', targetNodeId: 'g1', targetPinId: 'b' },
      { id: 'w3', sourceNodeId: 'g1', sourcePinId: 'y', targetNodeId: 'out-y', targetPinId: 'in' },
    ],
  };

  return {
    id,
    title,
    category: 'Basic Gates',
    description,
    graph,
  };
}

export const PREBUILT_EXPERIMENTS: PrebuiltExperimentSpec[] = [
  twoInputGateExperiment(
    'exp-and',
    'AND',
    '1. AND Gate',
    'Output Y is HIGH (1) only when both A and B are 1.',
  ),
  twoInputGateExperiment(
    'exp-or',
    'OR',
    '2. OR Gate',
    'Output Y is HIGH (1) when A, B, or both are 1.',
  ),
  {
    id: 'exp-not',
    title: '3. NOT Gate (Inverter)',
    category: 'Basic Gates',
    description: 'Inverts single binary input A to produce its complement Y.',
    graph: {
      nodes: [
        { id: 'in-a', kind: 'INPUT', label: 'A', value: 0, position: { x: 80, y: 130 } },
        { id: 'g1', kind: 'GATE', gateType: 'NOT', label: 'NOT_1', position: { x: 310, y: 125 } },
        { id: 'out-y', kind: 'OUTPUT', label: 'Y', position: { x: 540, y: 130 } },
      ],
      wires: [
        { id: 'w1', sourceNodeId: 'in-a', sourcePinId: 'out', targetNodeId: 'g1', targetPinId: 'a' },
        { id: 'w2', sourceNodeId: 'g1', sourcePinId: 'y', targetNodeId: 'out-y', targetPinId: 'in' },
      ],
    },
  },
  twoInputGateExperiment(
    'exp-nand',
    'NAND',
    '4. NAND Gate',
    'Universal gate producing 0 only when both inputs A and B are 1.',
  ),
  twoInputGateExperiment(
    'exp-nor',
    'NOR',
    '5. NOR Gate',
    'Universal gate producing 1 only when both inputs A and B are 0.',
  ),
  twoInputGateExperiment(
    'exp-xor',
    'XOR',
    '6. XOR Gate',
    'Exclusive-OR outputs 1 whenever inputs A and B differ.',
  ),
  twoInputGateExperiment(
    'exp-xnor',
    'XNOR',
    '7. XNOR Gate',
    'Equivalence gate outputs 1 whenever inputs A and B match.',
  ),
  {
    id: 'exp-half-adder',
    title: '8. Half Adder',
    category: 'Combinational Circuits',
    description: 'Adds two 1-bit inputs (A, B) to generate Sum (A XOR B) and Carry (A AND B).',
    graph: {
      nodes: [
        { id: 'in-a', kind: 'INPUT', label: 'A', value: 1, position: { x: 50, y: 80 } },
        { id: 'in-b', kind: 'INPUT', label: 'B', value: 1, position: { x: 50, y: 210 } },
        { id: 'g-xor', kind: 'GATE', gateType: 'XOR', label: 'SUM_XOR', position: { x: 300, y: 75 } },
        { id: 'g-and', kind: 'GATE', gateType: 'AND', label: 'CARRY_AND', position: { x: 300, y: 205 } },
        { id: 'out-sum', kind: 'OUTPUT', label: 'SUM', position: { x: 560, y: 85 } },
        { id: 'out-carry', kind: 'OUTPUT', label: 'CARRY', position: { x: 560, y: 215 } },
      ],
      wires: [
        { id: 'w1', sourceNodeId: 'in-a', sourcePinId: 'out', targetNodeId: 'g-xor', targetPinId: 'a' },
        { id: 'w2', sourceNodeId: 'in-b', sourcePinId: 'out', targetNodeId: 'g-xor', targetPinId: 'b' },
        { id: 'w3', sourceNodeId: 'in-a', sourcePinId: 'out', targetNodeId: 'g-and', targetPinId: 'a' },
        { id: 'w4', sourceNodeId: 'in-b', sourcePinId: 'out', targetNodeId: 'g-and', targetPinId: 'b' },
        { id: 'w5', sourceNodeId: 'g-xor', sourcePinId: 'y', targetNodeId: 'out-sum', targetPinId: 'in' },
        { id: 'w6', sourceNodeId: 'g-and', sourcePinId: 'y', targetNodeId: 'out-carry', targetPinId: 'in' },
      ],
    },
  },
  {
    id: 'exp-full-adder',
    title: '9. Full Adder',
    category: 'Combinational Circuits',
    description: 'Adds three 1-bit inputs (A, B, CIN) into SUM and COUT using two half-adder stages.',
    graph: {
      nodes: [
        { id: 'in-a', kind: 'INPUT', label: 'A', value: 1, position: { x: 40, y: 50 } },
        { id: 'in-b', kind: 'INPUT', label: 'B', value: 1, position: { x: 40, y: 165 } },
        { id: 'in-cin', kind: 'INPUT', label: 'CIN', value: 0, position: { x: 40, y: 280 } },
        { id: 'xor1', kind: 'GATE', gateType: 'XOR', label: 'XOR_AB', position: { x: 250, y: 65 } },
        { id: 'and1', kind: 'GATE', gateType: 'AND', label: 'AND_AB', position: { x: 250, y: 215 } },
        { id: 'xor2', kind: 'GATE', gateType: 'XOR', label: 'XOR_SUM', position: { x: 490, y: 75 } },
        { id: 'and2', kind: 'GATE', gateType: 'AND', label: 'AND_CIN', position: { x: 490, y: 195 } },
        { id: 'or1', kind: 'GATE', gateType: 'OR', label: 'OR_COUT', position: { x: 710, y: 210 } },
        { id: 'out-sum', kind: 'OUTPUT', label: 'SUM', position: { x: 920, y: 85 } },
        { id: 'out-cout', kind: 'OUTPUT', label: 'COUT', position: { x: 920, y: 220 } },
      ],
      wires: [
        { id: 'w1', sourceNodeId: 'in-a', sourcePinId: 'out', targetNodeId: 'xor1', targetPinId: 'a' },
        { id: 'w2', sourceNodeId: 'in-b', sourcePinId: 'out', targetNodeId: 'xor1', targetPinId: 'b' },
        { id: 'w3', sourceNodeId: 'in-a', sourcePinId: 'out', targetNodeId: 'and1', targetPinId: 'a' },
        { id: 'w4', sourceNodeId: 'in-b', sourcePinId: 'out', targetNodeId: 'and1', targetPinId: 'b' },
        { id: 'w5', sourceNodeId: 'xor1', sourcePinId: 'y', targetNodeId: 'xor2', targetPinId: 'a' },
        { id: 'w6', sourceNodeId: 'in-cin', sourcePinId: 'out', targetNodeId: 'xor2', targetPinId: 'b' },
        { id: 'w7', sourceNodeId: 'xor1', sourcePinId: 'y', targetNodeId: 'and2', targetPinId: 'a' },
        { id: 'w8', sourceNodeId: 'in-cin', sourcePinId: 'out', targetNodeId: 'and2', targetPinId: 'b' },
        { id: 'w9', sourceNodeId: 'and2', sourcePinId: 'y', targetNodeId: 'or1', targetPinId: 'a' },
        { id: 'w10', sourceNodeId: 'and1', sourcePinId: 'y', targetNodeId: 'or1', targetPinId: 'b' },
        { id: 'w11', sourceNodeId: 'xor2', sourcePinId: 'y', targetNodeId: 'out-sum', targetPinId: 'in' },
        { id: 'w12', sourceNodeId: 'or1', sourcePinId: 'y', targetNodeId: 'out-cout', targetPinId: 'in' },
      ],
    },
  },
  {
    id: 'exp-mux2to1',
    title: '10. 2:1 Multiplexer',
    category: 'Combinational Circuits',
    description: 'Routes D0 to Y when SEL=0, or routes D1 to Y when SEL=1.',
    graph: {
      nodes: [
        { id: 'in-d0', kind: 'INPUT', label: 'D0', value: 1, position: { x: 40, y: 50 } },
        { id: 'in-sel', kind: 'INPUT', label: 'SEL', value: 0, position: { x: 40, y: 165 } },
        { id: 'in-d1', kind: 'INPUT', label: 'D1', value: 0, position: { x: 40, y: 280 } },
        { id: 'not-sel', kind: 'GATE', gateType: 'NOT', label: 'INV_SEL', position: { x: 240, y: 120 } },
        { id: 'and-0', kind: 'GATE', gateType: 'AND', label: 'AND_D0', position: { x: 460, y: 70 } },
        { id: 'and-1', kind: 'GATE', gateType: 'AND', label: 'AND_D1', position: { x: 460, y: 225 } },
        { id: 'or-y', kind: 'GATE', gateType: 'OR', label: 'OR_OUT', position: { x: 680, y: 150 } },
        { id: 'out-y', kind: 'OUTPUT', label: 'Y', position: { x: 890, y: 160 } },
      ],
      wires: [
        { id: 'w1', sourceNodeId: 'in-sel', sourcePinId: 'out', targetNodeId: 'not-sel', targetPinId: 'a' },
        { id: 'w2', sourceNodeId: 'in-d0', sourcePinId: 'out', targetNodeId: 'and-0', targetPinId: 'a' },
        { id: 'w3', sourceNodeId: 'not-sel', sourcePinId: 'y', targetNodeId: 'and-0', targetPinId: 'b' },
        { id: 'w4', sourceNodeId: 'in-sel', sourcePinId: 'out', targetNodeId: 'and-1', targetPinId: 'a' },
        { id: 'w5', sourceNodeId: 'in-d1', sourcePinId: 'out', targetNodeId: 'and-1', targetPinId: 'b' },
        { id: 'w6', sourceNodeId: 'and-0', sourcePinId: 'y', targetNodeId: 'or-y', targetPinId: 'a' },
        { id: 'w7', sourceNodeId: 'and-1', sourcePinId: 'y', targetNodeId: 'or-y', targetPinId: 'b' },
        { id: 'w8', sourceNodeId: 'or-y', sourcePinId: 'y', targetNodeId: 'out-y', targetPinId: 'in' },
      ],
    },
  },
  {
    id: 'exp-mux4to1',
    title: '11. 4:1 Multiplexer',
    category: 'Combinational Circuits',
    description: 'Selects one of four data inputs (D0..D3) using 2-bit selector (S1, S0).',
    graph: {
      nodes: [
        { id: 'in-d0', kind: 'INPUT', label: 'D0', value: 1, position: { x: 30, y: 30 } },
        { id: 'in-d1', kind: 'INPUT', label: 'D1', value: 0, position: { x: 30, y: 120 } },
        { id: 'in-d2', kind: 'INPUT', label: 'D2', value: 1, position: { x: 30, y: 210 } },
        { id: 'in-d3', kind: 'INPUT', label: 'D3', value: 0, position: { x: 30, y: 300 } },
        { id: 'in-s1', kind: 'INPUT', label: 'S1', value: 0, position: { x: 30, y: 390 } },
        { id: 'in-s0', kind: 'INPUT', label: 'S0', value: 0, position: { x: 30, y: 475 } },

        // Select decoder minterms: m0 = ~S1 & ~S0, m1 = ~S1 & S0, m2 = S1 & ~S0, m3 = S1 & S0
        { id: 'not-s1', kind: 'GATE', gateType: 'NOT', label: 'INV_S1', position: { x: 220, y: 370 } },
        { id: 'not-s0', kind: 'GATE', gateType: 'NOT', label: 'INV_S0', position: { x: 220, y: 460 } },
        { id: 'm0', kind: 'GATE', gateType: 'AND', label: 'SEL_00', position: { x: 420, y: 50 } },
        { id: 'm1', kind: 'GATE', gateType: 'AND', label: 'SEL_01', position: { x: 420, y: 150 } },
        { id: 'm2', kind: 'GATE', gateType: 'AND', label: 'SEL_10', position: { x: 420, y: 250 } },
        { id: 'm3', kind: 'GATE', gateType: 'AND', label: 'SEL_11', position: { x: 420, y: 350 } },

        // Data masking
        { id: 'p0', kind: 'GATE', gateType: 'AND', label: 'PASS_D0', position: { x: 640, y: 40 } },
        { id: 'p1', kind: 'GATE', gateType: 'AND', label: 'PASS_D1', position: { x: 640, y: 140 } },
        { id: 'p2', kind: 'GATE', gateType: 'AND', label: 'PASS_D2', position: { x: 640, y: 240 } },
        { id: 'p3', kind: 'GATE', gateType: 'AND', label: 'PASS_D3', position: { x: 640, y: 340 } },

        // Output OR tree
        { id: 'or-top', kind: 'GATE', gateType: 'OR', label: 'OR_01', position: { x: 860, y: 90 } },
        { id: 'or-bot', kind: 'GATE', gateType: 'OR', label: 'OR_23', position: { x: 860, y: 290 } },
        { id: 'or-fin', kind: 'GATE', gateType: 'OR', label: 'OR_Y', position: { x: 1060, y: 190 } },
        { id: 'out-y', kind: 'OUTPUT', label: 'Y', position: { x: 1260, y: 198 } },
      ],
      wires: [
        { id: 'w1', sourceNodeId: 'in-s1', sourcePinId: 'out', targetNodeId: 'not-s1', targetPinId: 'a' },
        { id: 'w2', sourceNodeId: 'in-s0', sourcePinId: 'out', targetNodeId: 'not-s0', targetPinId: 'a' },

        { id: 'w3', sourceNodeId: 'not-s1', sourcePinId: 'y', targetNodeId: 'm0', targetPinId: 'a' },
        { id: 'w4', sourceNodeId: 'not-s0', sourcePinId: 'y', targetNodeId: 'm0', targetPinId: 'b' },

        { id: 'w5', sourceNodeId: 'not-s1', sourcePinId: 'y', targetNodeId: 'm1', targetPinId: 'a' },
        { id: 'w6', sourceNodeId: 'in-s0', sourcePinId: 'out', targetNodeId: 'm1', targetPinId: 'b' },

        { id: 'w7', sourceNodeId: 'in-s1', sourcePinId: 'out', targetNodeId: 'm2', targetPinId: 'a' },
        { id: 'w8', sourceNodeId: 'not-s0', sourcePinId: 'y', targetNodeId: 'm2', targetPinId: 'b' },

        { id: 'w9', sourceNodeId: 'in-s1', sourcePinId: 'out', targetNodeId: 'm3', targetPinId: 'a' },
        { id: 'w10', sourceNodeId: 'in-s0', sourcePinId: 'out', targetNodeId: 'm3', targetPinId: 'b' },

        { id: 'w11', sourceNodeId: 'in-d0', sourcePinId: 'out', targetNodeId: 'p0', targetPinId: 'a' },
        { id: 'w12', sourceNodeId: 'm0', sourcePinId: 'y', targetNodeId: 'p0', targetPinId: 'b' },

        { id: 'w13', sourceNodeId: 'in-d1', sourcePinId: 'out', targetNodeId: 'p1', targetPinId: 'a' },
        { id: 'w14', sourceNodeId: 'm1', sourcePinId: 'y', targetNodeId: 'p1', targetPinId: 'b' },

        { id: 'w15', sourceNodeId: 'in-d2', sourcePinId: 'out', targetNodeId: 'p2', targetPinId: 'a' },
        { id: 'w16', sourceNodeId: 'm2', sourcePinId: 'y', targetNodeId: 'p2', targetPinId: 'b' },

        { id: 'w17', sourceNodeId: 'in-d3', sourcePinId: 'out', targetNodeId: 'p3', targetPinId: 'a' },
        { id: 'w18', sourceNodeId: 'm3', sourcePinId: 'y', targetNodeId: 'p3', targetPinId: 'b' },

        { id: 'w19', sourceNodeId: 'p0', sourcePinId: 'y', targetNodeId: 'or-top', targetPinId: 'a' },
        { id: 'w20', sourceNodeId: 'p1', sourcePinId: 'y', targetNodeId: 'or-top', targetPinId: 'b' },

        { id: 'w21', sourceNodeId: 'p2', sourcePinId: 'y', targetNodeId: 'or-bot', targetPinId: 'a' },
        { id: 'w22', sourceNodeId: 'p3', sourcePinId: 'y', targetNodeId: 'or-bot', targetPinId: 'b' },

        { id: 'w23', sourceNodeId: 'or-top', sourcePinId: 'y', targetNodeId: 'or-fin', targetPinId: 'a' },
        { id: 'w24', sourceNodeId: 'or-bot', sourcePinId: 'y', targetNodeId: 'or-fin', targetPinId: 'b' },

        { id: 'w25', sourceNodeId: 'or-fin', sourcePinId: 'y', targetNodeId: 'out-y', targetPinId: 'in' },
      ],
    },
  },
  {
    id: 'exp-decoder2to4',
    title: '12. 2-to-4 Decoder',
    category: 'Combinational Circuits',
    description: 'Decodes 2-bit binary input (A1, A0) into four one-hot minterm outputs (Y0..Y3).',
    graph: {
      nodes: [
        { id: 'in-a1', kind: 'INPUT', label: 'A1', value: 0, position: { x: 40, y: 90 } },
        { id: 'in-a0', kind: 'INPUT', label: 'A0', value: 1, position: { x: 40, y: 240 } },
        { id: 'not-a1', kind: 'GATE', gateType: 'NOT', label: 'INV_A1', position: { x: 240, y: 90 } },
        { id: 'not-a0', kind: 'GATE', gateType: 'NOT', label: 'INV_A0', position: { x: 240, y: 240 } },
        { id: 'and-0', kind: 'GATE', gateType: 'AND', label: 'DEC_00', position: { x: 480, y: 30 } },
        { id: 'and-1', kind: 'GATE', gateType: 'AND', label: 'DEC_01', position: { x: 480, y: 125 } },
        { id: 'and-2', kind: 'GATE', gateType: 'AND', label: 'DEC_10', position: { x: 480, y: 220 } },
        { id: 'and-3', kind: 'GATE', gateType: 'AND', label: 'DEC_11', position: { x: 480, y: 315 } },
        { id: 'out-y0', kind: 'OUTPUT', label: 'Y0', position: { x: 730, y: 38 } },
        { id: 'out-y1', kind: 'OUTPUT', label: 'Y1', position: { x: 730, y: 133 } },
        { id: 'out-y2', kind: 'OUTPUT', label: 'Y2', position: { x: 730, y: 228 } },
        { id: 'out-y3', kind: 'OUTPUT', label: 'Y3', position: { x: 730, y: 323 } },
      ],
      wires: [
        { id: 'w1', sourceNodeId: 'in-a1', sourcePinId: 'out', targetNodeId: 'not-a1', targetPinId: 'a' },
        { id: 'w2', sourceNodeId: 'in-a0', sourcePinId: 'out', targetNodeId: 'not-a0', targetPinId: 'a' },
        { id: 'w3', sourceNodeId: 'not-a1', sourcePinId: 'y', targetNodeId: 'and-0', targetPinId: 'a' },
        { id: 'w4', sourceNodeId: 'not-a0', sourcePinId: 'y', targetNodeId: 'and-0', targetPinId: 'b' },
        { id: 'w5', sourceNodeId: 'not-a1', sourcePinId: 'y', targetNodeId: 'and-1', targetPinId: 'a' },
        { id: 'w6', sourceNodeId: 'in-a0', sourcePinId: 'out', targetNodeId: 'and-1', targetPinId: 'b' },
        { id: 'w7', sourceNodeId: 'in-a1', sourcePinId: 'out', targetNodeId: 'and-2', targetPinId: 'a' },
        { id: 'w8', sourceNodeId: 'not-a0', sourcePinId: 'y', targetNodeId: 'and-2', targetPinId: 'b' },
        { id: 'w9', sourceNodeId: 'in-a1', sourcePinId: 'out', targetNodeId: 'and-3', targetPinId: 'a' },
        { id: 'w10', sourceNodeId: 'in-a0', sourcePinId: 'out', targetNodeId: 'and-3', targetPinId: 'b' },
        { id: 'w11', sourceNodeId: 'and-0', sourcePinId: 'y', targetNodeId: 'out-y0', targetPinId: 'in' },
        { id: 'w12', sourceNodeId: 'and-1', sourcePinId: 'y', targetNodeId: 'out-y1', targetPinId: 'in' },
        { id: 'w13', sourceNodeId: 'and-2', sourcePinId: 'y', targetNodeId: 'out-y2', targetPinId: 'in' },
        { id: 'w14', sourceNodeId: 'and-3', sourcePinId: 'y', targetNodeId: 'out-y3', targetPinId: 'in' },
      ],
    },
  },
];
