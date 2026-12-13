import type { CircuitNode, GateMetadata, GateType, LogicBit, PinSpec } from './types.ts';

export const ALL_GATE_TYPES: GateType[] = [
  'AND',
  'OR',
  'NOT',
  'NAND',
  'NOR',
  'XOR',
  'XNOR',
  'BUFFER',
];

export function evaluateGate(gateType: GateType, inputs: LogicBit[]): LogicBit {
  const a = inputs[0] ?? 0;
  const b = inputs[1] ?? 0;
  switch (gateType) {
    case 'AND':
      return a === 1 && b === 1 ? 1 : 0;
    case 'OR':
      return a === 1 || b === 1 ? 1 : 0;
    case 'NOT':
      return a === 1 ? 0 : 1;
    case 'NAND':
      return a === 1 && b === 1 ? 0 : 1;
    case 'NOR':
      return a === 1 || b === 1 ? 0 : 1;
    case 'XOR':
      return a !== b ? 1 : 0;
    case 'XNOR':
      return a === b ? 1 : 0;
    case 'BUFFER':
      return a === 1 ? 1 : 0;
  }
}

export function getGatePins(gateType: GateType): PinSpec[] {
  if (gateType === 'NOT' || gateType === 'BUFFER') {
    return [
      { id: 'a', label: 'A', direction: 'input' },
      { id: 'y', label: 'Y', direction: 'output' },
    ];
  }
  return [
    { id: 'a', label: 'A', direction: 'input' },
    { id: 'b', label: 'B', direction: 'input' },
    { id: 'y', label: 'Y', direction: 'output' },
  ];
}

export function getNodePins(node: CircuitNode): PinSpec[] {
  if (node.kind === 'INPUT') {
    return [{ id: 'out', label: 'OUT', direction: 'output' }];
  }
  if (node.kind === 'OUTPUT') {
    return [{ id: 'in', label: 'IN', direction: 'input' }];
  }
  return getGatePins(node.gateType ?? 'AND');
}

function buildGateTruthTable(gateType: GateType, inputCount: 1 | 2): { headers: string[]; rows: LogicBit[][] } {
  if (inputCount === 1) {
    return {
      headers: ['A', 'Y'],
      rows: ([0, 1] as LogicBit[]).map((a) => [a, evaluateGate(gateType, [a])]),
    };
  }
  const rows: LogicBit[][] = [];
  for (const a of [0, 1] as LogicBit[]) {
    for (const b of [0, 1] as LogicBit[]) {
      rows.push([a, b, evaluateGate(gateType, [a, b])]);
    }
  }
  return { headers: ['A', 'B', 'Y'], rows };
}

export const GATE_LIBRARY: Record<GateType, GateMetadata> = {
  AND: {
    type: 'AND',
    name: 'AND Gate',
    shortLabel: 'AND',
    inputCount: 2,
    pins: getGatePins('AND'),
    symbolicFormula: 'Y = A · B',
    wordFormula: 'Y = A AND B',
    explanation:
      'Outputs HIGH (1) only when every input signal is HIGH (1). If any input is LOW (0), the output stays 0.',
    practicalApplication:
      'Clock gating enable checks, address decoding, and carry generation inside arithmetic circuits.',
    truthTable: buildGateTruthTable('AND', 2),
  },
  OR: {
    type: 'OR',
    name: 'OR Gate',
    shortLabel: 'OR',
    inputCount: 2,
    pins: getGatePins('OR'),
    symbolicFormula: 'Y = A + B',
    wordFormula: 'Y = A OR B',
    explanation:
      'Outputs HIGH (1) whenever at least one input signal is HIGH (1). Outputs 0 only when all inputs are 0.',
    practicalApplication:
      'Combining multiple interrupt request lines or alarm triggers into a single alert signal.',
    truthTable: buildGateTruthTable('OR', 2),
  },
  NOT: {
    type: 'NOT',
    name: 'NOT Gate (Inverter)',
    shortLabel: 'NOT',
    inputCount: 1,
    pins: getGatePins('NOT'),
    symbolicFormula: 'Y = ¬A',
    wordFormula: 'Y = NOT A',
    explanation:
      'Inverts a single binary input: when A is 0 the output is 1, and when A is 1 the output is 0.',
    practicalApplication:
      'Generating active-low reset/enable signals, complement arithmetic, and CMOS oscillator stages.',
    truthTable: buildGateTruthTable('NOT', 1),
  },
  NAND: {
    type: 'NAND',
    name: 'NAND Gate',
    shortLabel: 'NAND',
    inputCount: 2,
    pins: getGatePins('NAND'),
    symbolicFormula: 'Y = ¬(A · B)',
    wordFormula: 'Y = NOT (A AND B)',
    explanation:
      'Outputs LOW (0) only when both inputs are HIGH (1). Because any Boolean function can be built from NAND gates alone, it is a universal gate.',
    practicalApplication:
      'Foundational CMOS standard cell in ASIC synthesis and flash memory arrays due to compact transistor layout.',
    truthTable: buildGateTruthTable('NAND', 2),
  },
  NOR: {
    type: 'NOR',
    name: 'NOR Gate',
    shortLabel: 'NOR',
    inputCount: 2,
    pins: getGatePins('NOR'),
    symbolicFormula: 'Y = ¬(A + B)',
    wordFormula: 'Y = NOT (A OR B)',
    explanation:
      'Outputs HIGH (1) only when both inputs are LOW (0). Like NAND, NOR is functionally complete and can implement any digital circuit.',
    practicalApplication:
      'SR latch memory elements, zero-flag detection on ALU buses, and wake-on-idle controllers.',
    truthTable: buildGateTruthTable('NOR', 2),
  },
  XOR: {
    type: 'XOR',
    name: 'XOR Gate',
    shortLabel: 'XOR',
    inputCount: 2,
    pins: getGatePins('XOR'),
    symbolicFormula: 'Y = A ⊕ B',
    wordFormula: 'Y = A XOR B',
    explanation:
      'Outputs HIGH (1) when the two inputs have different binary values (one is 1 and the other is 0).',
    practicalApplication:
      'Binary addition (Sum output in half/full adders), parity checking, and hardware encryption.',
    truthTable: buildGateTruthTable('XOR', 2),
  },
  XNOR: {
    type: 'XNOR',
    name: 'XNOR Gate',
    shortLabel: 'XNOR',
    inputCount: 2,
    pins: getGatePins('XNOR'),
    symbolicFormula: 'Y = ¬(A ⊕ B)',
    wordFormula: 'Y = A XNOR B',
    explanation:
      'Outputs HIGH (1) when both inputs match (both 0 or both 1). Often called an equivalence gate.',
    practicalApplication:
      'Single-bit equality comparators and even-parity verification logic.',
    truthTable: buildGateTruthTable('XNOR', 2),
  },
  BUFFER: {
    type: 'BUFFER',
    name: 'Buffer Gate',
    shortLabel: 'BUF',
    inputCount: 1,
    pins: getGatePins('BUFFER'),
    symbolicFormula: 'Y = A',
    wordFormula: 'Y = BUFFER(A)',
    explanation:
      'Passes the logical value of A unchanged to Y without inversion.',
    practicalApplication:
      'Restoring signal strength, increasing fan-out drive capability, and balancing clock/data timing delays on long chip wires.',
    truthTable: buildGateTruthTable('BUFFER', 1),
  },
};
