import type { GateType } from '../../engine/digitalLogic/types.ts';
import type { StudioCircuitGraph, StudioComponentNode } from '../../engine/circuitStudio/types.ts';

export interface StudioExampleSpec {
  id: string;
  title: string;
  category: 'Basic Gates' | 'Combinational Circuits';
  description: string;
  graph: StudioCircuitGraph;
}

function makeNode(
  id: string,
  componentType: StudioComponentNode['componentType'],
  name: string,
  x: number,
  y: number,
  switchValue: 0 | 1 = 0,
): StudioComponentNode {
  return {
    id,
    componentType,
    name,
    position: { x, y },
    rotation: 0,
    properties: {
      switchValue,
      ledColor: 'emerald',
    },
  };
}

function twoInputGateExample(
  id: string,
  title: string,
  gateType: GateType,
  description: string,
): StudioExampleSpec {
  return {
    id,
    title,
    category: 'Basic Gates',
    description,
    graph: {
      nodes: [
        makeNode('in-a', 'INPUT_SWITCH', 'A', 60, 80, 1),
        makeNode('in-b', 'INPUT_SWITCH', 'B', 60, 200, 1),
        makeNode('g1', gateType, `${gateType}_1`, 300, 130),
        makeNode('led-y', 'LED', 'Y', 560, 140),
      ],
      wires: [
        { id: 'w1', sourceComponentId: 'in-a', sourcePinId: 'out', targetComponentId: 'g1', targetPinId: 'a' },
        { id: 'w2', sourceComponentId: 'in-b', sourcePinId: 'out', targetComponentId: 'g1', targetPinId: 'b' },
        { id: 'w3', sourceComponentId: 'g1', sourcePinId: 'y', targetComponentId: 'led-y', targetPinId: 'in' },
      ],
    },
  };
}

export const STUDIO_EXAMPLES: StudioExampleSpec[] = [
  twoInputGateExample(
    'studio-ex-and',
    '1. AND Gate Circuit',
    'AND',
    'LED lights HIGH (1) only when both switches A and B are toggled ON.',
  ),
  twoInputGateExample(
    'studio-ex-or',
    '2. OR Gate Circuit',
    'OR',
    'LED lights HIGH (1) whenever switch A, switch B, or both are ON.',
  ),
  {
    id: 'studio-ex-not',
    title: '3. NOT Gate Circuit',
    category: 'Basic Gates',
    description: 'Inverts switch A onto LED Y.',
    graph: {
      nodes: [
        makeNode('in-a', 'INPUT_SWITCH', 'A', 80, 130, 0),
        makeNode('g1', 'NOT', 'NOT_1', 310, 125),
        makeNode('led-y', 'LED', 'Y', 560, 130),
      ],
      wires: [
        { id: 'w1', sourceComponentId: 'in-a', sourcePinId: 'out', targetComponentId: 'g1', targetPinId: 'a' },
        { id: 'w2', sourceComponentId: 'g1', sourcePinId: 'y', targetComponentId: 'led-y', targetPinId: 'in' },
      ],
    },
  },
  twoInputGateExample(
    'studio-ex-nand',
    '4. NAND Gate Circuit',
    'NAND',
    'Universal NAND gate: LED turns OFF (0) only when both A and B are 1.',
  ),
  twoInputGateExample(
    'studio-ex-xor',
    '5. XOR Gate Circuit',
    'XOR',
    'Exclusive-OR: LED lights HIGH (1) when A and B differ.',
  ),
  {
    id: 'studio-ex-half-adder',
    title: '6. Half Adder',
    category: 'Combinational Circuits',
    description: 'Adds bits A and B using XOR (SUM) and AND (CARRY) gates driving two LEDs.',
    graph: {
      nodes: [
        makeNode('in-a', 'INPUT_SWITCH', 'A', 50, 80, 1),
        makeNode('in-b', 'INPUT_SWITCH', 'B', 50, 210, 1),
        makeNode('g-xor', 'XOR', 'SUM_XOR', 300, 75),
        makeNode('g-and', 'AND', 'CRY_AND', 300, 205),
        makeNode('out-sum', 'LED', 'SUM', 560, 80),
        makeNode('out-cry', 'LED', 'CARRY', 560, 210),
      ],
      wires: [
        { id: 'w1', sourceComponentId: 'in-a', sourcePinId: 'out', targetComponentId: 'g-xor', targetPinId: 'a' },
        { id: 'w2', sourceComponentId: 'in-b', sourcePinId: 'out', targetComponentId: 'g-xor', targetPinId: 'b' },
        { id: 'w3', sourceComponentId: 'in-a', sourcePinId: 'out', targetComponentId: 'g-and', targetPinId: 'a' },
        { id: 'w4', sourceComponentId: 'in-b', sourcePinId: 'out', targetComponentId: 'g-and', targetPinId: 'b' },
        { id: 'w5', sourceComponentId: 'g-xor', sourcePinId: 'y', targetComponentId: 'out-sum', targetPinId: 'in' },
        { id: 'w6', sourceComponentId: 'g-and', sourcePinId: 'y', targetComponentId: 'out-cry', targetPinId: 'in' },
      ],
    },
  },
  {
    id: 'studio-ex-full-adder',
    title: '7. Full Adder',
    category: 'Combinational Circuits',
    description: 'Cascaded Full Adder adding A, B, and CIN into SUM and COUT.',
    graph: {
      nodes: [
        makeNode('in-a', 'INPUT_SWITCH', 'A', 40, 50, 1),
        makeNode('in-b', 'INPUT_SWITCH', 'B', 40, 165, 1),
        makeNode('in-cin', 'INPUT_SWITCH', 'CIN', 40, 280, 1),
        makeNode('xor1', 'XOR', 'XOR_AB', 260, 65),
        makeNode('and1', 'AND', 'AND_AB', 260, 215),
        makeNode('xor2', 'XOR', 'XOR_SUM', 500, 75),
        makeNode('and2', 'AND', 'AND_CIN', 500, 195),
        makeNode('or1', 'OR', 'OR_COUT', 730, 210),
        makeNode('out-sum', 'LED', 'SUM', 950, 85),
        makeNode('out-cout', 'LED', 'COUT', 950, 220),
      ],
      wires: [
        { id: 'w1', sourceComponentId: 'in-a', sourcePinId: 'out', targetComponentId: 'xor1', targetPinId: 'a' },
        { id: 'w2', sourceComponentId: 'in-b', sourcePinId: 'out', targetComponentId: 'xor1', targetPinId: 'b' },
        { id: 'w3', sourceComponentId: 'in-a', sourcePinId: 'out', targetComponentId: 'and1', targetPinId: 'a' },
        { id: 'w4', sourceComponentId: 'in-b', sourcePinId: 'out', targetComponentId: 'and1', targetPinId: 'b' },
        { id: 'w5', sourceComponentId: 'xor1', sourcePinId: 'y', targetComponentId: 'xor2', targetPinId: 'a' },
        { id: 'w6', sourceComponentId: 'in-cin', sourcePinId: 'out', targetComponentId: 'xor2', targetPinId: 'b' },
        { id: 'w7', sourceComponentId: 'xor1', sourcePinId: 'y', targetComponentId: 'and2', targetPinId: 'a' },
        { id: 'w8', sourceComponentId: 'in-cin', sourcePinId: 'out', targetComponentId: 'and2', targetPinId: 'b' },
        { id: 'w9', sourceComponentId: 'and2', sourcePinId: 'y', targetComponentId: 'or1', targetPinId: 'a' },
        { id: 'w10', sourceComponentId: 'and1', sourcePinId: 'y', targetComponentId: 'or1', targetPinId: 'b' },
        { id: 'w11', sourceComponentId: 'xor2', sourcePinId: 'y', targetComponentId: 'out-sum', targetPinId: 'in' },
        { id: 'w12', sourceComponentId: 'or1', sourcePinId: 'y', targetComponentId: 'out-cout', targetPinId: 'in' },
      ],
    },
  },
  {
    id: 'studio-ex-mux2to1',
    title: '8. 2:1 Multiplexer',
    category: 'Combinational Circuits',
    description: 'Selects between D0 and D1 onto LED Y using SEL.',
    graph: {
      nodes: [
        makeNode('in-d0', 'INPUT_SWITCH', 'D0', 40, 50, 1),
        makeNode('in-sel', 'INPUT_SWITCH', 'SEL', 40, 165, 0),
        makeNode('in-d1', 'INPUT_SWITCH', 'D1', 40, 280, 0),
        makeNode('not-sel', 'NOT', 'INV_SEL', 250, 120),
        makeNode('and-0', 'AND', 'AND_D0', 480, 70),
        makeNode('and-1', 'AND', 'AND_D1', 480, 225),
        makeNode('or-y', 'OR', 'OR_OUT', 710, 150),
        makeNode('out-y', 'LED', 'Y', 930, 155),
      ],
      wires: [
        { id: 'w1', sourceComponentId: 'in-sel', sourcePinId: 'out', targetComponentId: 'not-sel', targetPinId: 'a' },
        { id: 'w2', sourceComponentId: 'in-d0', sourcePinId: 'out', targetComponentId: 'and-0', targetPinId: 'a' },
        { id: 'w3', sourceComponentId: 'not-sel', sourcePinId: 'y', targetComponentId: 'and-0', targetPinId: 'b' },
        { id: 'w4', sourceComponentId: 'in-sel', sourcePinId: 'out', targetComponentId: 'and-1', targetPinId: 'a' },
        { id: 'w5', sourceComponentId: 'in-d1', sourcePinId: 'out', targetComponentId: 'and-1', targetPinId: 'b' },
        { id: 'w6', sourceComponentId: 'and-0', sourcePinId: 'y', targetComponentId: 'or-y', targetPinId: 'a' },
        { id: 'w7', sourceComponentId: 'and-1', sourcePinId: 'y', targetComponentId: 'or-y', targetPinId: 'b' },
        { id: 'w8', sourceComponentId: 'or-y', sourcePinId: 'y', targetComponentId: 'out-y', targetPinId: 'in' },
      ],
    },
  },
  {
    id: 'studio-ex-mux4to1',
    title: '9. 4:1 Multiplexer',
    category: 'Combinational Circuits',
    description: 'Selects D0..D3 onto output indicator Y using 2-bit selector (S1, S0).',
    graph: {
      nodes: [
        makeNode('in-d0', 'INPUT_SWITCH', 'D0', 30, 30, 1),
        makeNode('in-d1', 'INPUT_SWITCH', 'D1', 30, 120, 0),
        makeNode('in-d2', 'INPUT_SWITCH', 'D2', 30, 210, 1),
        makeNode('in-d3', 'INPUT_SWITCH', 'D3', 30, 300, 0),
        makeNode('in-s1', 'INPUT_SWITCH', 'S1', 30, 390, 1),
        makeNode('in-s0', 'INPUT_SWITCH', 'S0', 30, 480, 0),
        makeNode('not-s1', 'NOT', 'INV_S1', 230, 370),
        makeNode('not-s0', 'NOT', 'INV_S0', 230, 460),
        makeNode('m0', 'AND', 'SEL_00', 430, 50),
        makeNode('m1', 'AND', 'SEL_01', 430, 150),
        makeNode('m2', 'AND', 'SEL_10', 430, 250),
        makeNode('m3', 'AND', 'SEL_11', 430, 350),
        makeNode('p0', 'AND', 'PASS_D0', 650, 40),
        makeNode('p1', 'AND', 'PASS_D1', 650, 140),
        makeNode('p2', 'AND', 'PASS_D2', 650, 240),
        makeNode('p3', 'AND', 'PASS_D3', 650, 340),
        makeNode('or-top', 'OR', 'OR_01', 880, 90),
        makeNode('or-bot', 'OR', 'OR_23', 880, 290),
        makeNode('or-fin', 'OR', 'OR_Y', 1090, 190),
        makeNode('out-y', 'OUTPUT_INDICATOR', 'Y', 1300, 195),
      ],
      wires: [
        { id: 'w1', sourceComponentId: 'in-s1', sourcePinId: 'out', targetComponentId: 'not-s1', targetPinId: 'a' },
        { id: 'w2', sourceComponentId: 'in-s0', sourcePinId: 'out', targetComponentId: 'not-s0', targetPinId: 'a' },
        { id: 'w3', sourceComponentId: 'not-s1', sourcePinId: 'y', targetComponentId: 'm0', targetPinId: 'a' },
        { id: 'w4', sourceComponentId: 'not-s0', sourcePinId: 'y', targetComponentId: 'm0', targetPinId: 'b' },
        { id: 'w5', sourceComponentId: 'not-s1', sourcePinId: 'y', targetComponentId: 'm1', targetPinId: 'a' },
        { id: 'w6', sourceComponentId: 'in-s0', sourcePinId: 'out', targetComponentId: 'm1', targetPinId: 'b' },
        { id: 'w7', sourceComponentId: 'in-s1', sourcePinId: 'out', targetComponentId: 'm2', targetPinId: 'a' },
        { id: 'w8', sourceComponentId: 'not-s0', sourcePinId: 'y', targetComponentId: 'm2', targetPinId: 'b' },
        { id: 'w9', sourceComponentId: 'in-s1', sourcePinId: 'out', targetComponentId: 'm3', targetPinId: 'a' },
        { id: 'w10', sourceComponentId: 'in-s0', sourcePinId: 'out', targetComponentId: 'm3', targetPinId: 'b' },
        { id: 'w11', sourceComponentId: 'in-d0', sourcePinId: 'out', targetComponentId: 'p0', targetPinId: 'a' },
        { id: 'w12', sourceComponentId: 'm0', sourcePinId: 'y', targetComponentId: 'p0', targetPinId: 'b' },
        { id: 'w13', sourceComponentId: 'in-d1', sourcePinId: 'out', targetComponentId: 'p1', targetPinId: 'a' },
        { id: 'w14', sourceComponentId: 'm1', sourcePinId: 'y', targetComponentId: 'p1', targetPinId: 'b' },
        { id: 'w15', sourceComponentId: 'in-d2', sourcePinId: 'out', targetComponentId: 'p2', targetPinId: 'a' },
        { id: 'w16', sourceComponentId: 'm2', sourcePinId: 'y', targetComponentId: 'p2', targetPinId: 'b' },
        { id: 'w17', sourceComponentId: 'in-d3', sourcePinId: 'out', targetComponentId: 'p3', targetPinId: 'a' },
        { id: 'w18', sourceComponentId: 'm3', sourcePinId: 'y', targetComponentId: 'p3', targetPinId: 'b' },
        { id: 'w19', sourceComponentId: 'p0', sourcePinId: 'y', targetComponentId: 'or-top', targetPinId: 'a' },
        { id: 'w20', sourceComponentId: 'p1', sourcePinId: 'y', targetComponentId: 'or-top', targetPinId: 'b' },
        { id: 'w21', sourceComponentId: 'p2', sourcePinId: 'y', targetComponentId: 'or-bot', targetPinId: 'a' },
        { id: 'w22', sourceComponentId: 'p3', sourcePinId: 'y', targetComponentId: 'or-bot', targetPinId: 'b' },
        { id: 'w23', sourceComponentId: 'or-top', sourcePinId: 'y', targetComponentId: 'or-fin', targetPinId: 'a' },
        { id: 'w24', sourceComponentId: 'or-bot', sourcePinId: 'y', targetComponentId: 'or-fin', targetPinId: 'b' },
        { id: 'w25', sourceComponentId: 'or-fin', sourcePinId: 'y', targetComponentId: 'out-y', targetPinId: 'in' },
      ],
    },
  },
  {
    id: 'studio-ex-decoder2to4',
    title: '10. 2-to-4 Decoder',
    category: 'Combinational Circuits',
    description: 'Decodes binary address (A1, A0) into one-hot active LEDs (Y0..Y3).',
    graph: {
      nodes: [
        makeNode('in-a1', 'INPUT_SWITCH', 'A1', 40, 90, 0),
        makeNode('in-a0', 'INPUT_SWITCH', 'A0', 40, 240, 1),
        makeNode('not-a1', 'NOT', 'INV_A1', 250, 90),
        makeNode('not-a0', 'NOT', 'INV_A0', 250, 240),
        makeNode('and-0', 'AND', 'DEC_00', 490, 30),
        makeNode('and-1', 'AND', 'DEC_01', 490, 125),
        makeNode('and-2', 'AND', 'DEC_10', 490, 220),
        makeNode('and-3', 'AND', 'DEC_11', 490, 315),
        makeNode('out-y0', 'LED', 'Y0', 740, 35),
        makeNode('out-y1', 'LED', 'Y1', 740, 130),
        makeNode('out-y2', 'LED', 'Y2', 740, 225),
        makeNode('out-y3', 'LED', 'Y3', 740, 320),
      ],
      wires: [
        { id: 'w1', sourceComponentId: 'in-a1', sourcePinId: 'out', targetComponentId: 'not-a1', targetPinId: 'a' },
        { id: 'w2', sourceComponentId: 'in-a0', sourcePinId: 'out', targetComponentId: 'not-a0', targetPinId: 'a' },
        { id: 'w3', sourceComponentId: 'not-a1', sourcePinId: 'y', targetComponentId: 'and-0', targetPinId: 'a' },
        { id: 'w4', sourceComponentId: 'not-a0', sourcePinId: 'y', targetComponentId: 'and-0', targetPinId: 'b' },
        { id: 'w5', sourceComponentId: 'not-a1', sourcePinId: 'y', targetComponentId: 'and-1', targetPinId: 'a' },
        { id: 'w6', sourceComponentId: 'in-a0', sourcePinId: 'out', targetComponentId: 'and-1', targetPinId: 'b' },
        { id: 'w7', sourceComponentId: 'in-a1', sourcePinId: 'out', targetComponentId: 'and-2', targetPinId: 'a' },
        { id: 'w8', sourceComponentId: 'not-a0', sourcePinId: 'y', targetComponentId: 'and-2', targetPinId: 'b' },
        { id: 'w9', sourceComponentId: 'in-a1', sourcePinId: 'out', targetComponentId: 'and-3', targetPinId: 'a' },
        { id: 'w10', sourceComponentId: 'in-a0', sourcePinId: 'out', targetComponentId: 'and-3', targetPinId: 'b' },
        { id: 'w11', sourceComponentId: 'and-0', sourcePinId: 'y', targetComponentId: 'out-y0', targetPinId: 'in' },
        { id: 'w12', sourceComponentId: 'and-1', sourcePinId: 'y', targetComponentId: 'out-y1', targetPinId: 'in' },
        { id: 'w13', sourceComponentId: 'and-2', sourcePinId: 'y', targetComponentId: 'out-y2', targetPinId: 'in' },
        { id: 'w14', sourceComponentId: 'and-3', sourcePinId: 'y', targetComponentId: 'out-y3', targetPinId: 'in' },
      ],
    },
  },
];
