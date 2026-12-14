import type { LogicBit, SignalState } from '../../engine/digitalLogic/types.ts';
import { evaluateStudioCircuit } from '../../engine/circuitStudio/evaluator.ts';
import type { StudioCircuitGraph, StudioComponentNode } from '../../engine/circuitStudio/types.ts';

export interface GuidedExperimentSpec {
  id: string;
  title: string;
  objective: string;
  requiredComponents: string[];
  instructions: string[];
  expectedBehavior: string;
  testingInstructions: string;
  commonMistakes: string[];
  inputNames: string[];
  outputNames: string[];
  expectedRows: Array<{
    inputs: Record<string, LogicBit>;
    outputs: Record<string, LogicBit>;
  }>;
  starterGraph: StudioCircuitGraph;
}

export interface GuidedVerificationResult {
  passed: boolean;
  passedRows: number;
  totalRows: number;
  message: string;
}

function starterSwitch(id: string, name: string, x: number, y: number): StudioComponentNode {
  return {
    id,
    componentType: 'INPUT_SWITCH',
    name,
    position: { x, y },
    rotation: 0,
    properties: { switchValue: 0 },
  };
}

function starterLed(id: string, name: string, x: number, y: number): StudioComponentNode {
  return {
    id,
    componentType: 'LED',
    name,
    position: { x, y },
    rotation: 0,
    properties: { ledColor: 'emerald' },
  };
}

function makeRows(
  inputNames: string[],
  fn: (vals: Record<string, LogicBit>) => Record<string, LogicBit>,
) {
  const rows: GuidedExperimentSpec['expectedRows'] = [];
  const total = 1 << inputNames.length;
  for (let mask = 0; mask < total; mask++) {
    const inputs: Record<string, LogicBit> = {};
    for (let i = 0; i < inputNames.length; i++) {
      const bitPos = inputNames.length - 1 - i;
      inputs[inputNames[i]] = (((mask >> bitPos) & 1) === 1 ? 1 : 0) as LogicBit;
    }
    rows.push({ inputs, outputs: fn(inputs) });
  }
  return rows;
}

export const STUDIO_GUIDED_EXPERIMENTS: GuidedExperimentSpec[] = [
  {
    id: 'studio-lab-and',
    title: '1. Build an AND Gate',
    objective: 'Wire two Input Switches through an AND gate to control an LED indicator.',
    requiredComponents: ['2× Input Switch (A, B)', '1× AND Gate', '1× LED (Y)'],
    instructions: [
      'Drag an AND gate from Basic Logic Gates onto the center canvas.',
      'Connect Input Switch A (OUT) to AND gate pin A.',
      'Connect Input Switch B (OUT) to AND gate pin B.',
      'Connect AND gate pin Y to LED Y (IN).',
    ],
    expectedBehavior: 'LED Y lights HIGH (1) only when both A = 1 and B = 1.',
    testingInstructions: 'Toggle A and B through (0,0), (0,1), (1,0), and (1,1) and confirm LED Y stays OFF except on (1,1).',
    commonMistakes: [
      'Leaving pin B unconnected (floating pin error).',
      'Wiring two outputs together instead of output -> input.',
    ],
    inputNames: ['A', 'B'],
    outputNames: ['Y'],
    expectedRows: makeRows(['A', 'B'], ({ A, B }) => ({ Y: (A === 1 && B === 1 ? 1 : 0) as LogicBit })),
    starterGraph: {
      nodes: [
        starterSwitch('in-a', 'A', 60, 80),
        starterSwitch('in-b', 'B', 60, 200),
        starterLed('led-y', 'Y', 560, 140),
      ],
      wires: [],
    },
  },
  {
    id: 'studio-lab-or',
    title: '2. Build an OR Gate',
    objective: 'Construct a logical OR circuit so LED Y activates whenever at least one input is HIGH.',
    requiredComponents: ['2× Input Switch (A, B)', '1× OR Gate', '1× LED (Y)'],
    instructions: [
      'Place an OR gate onto the canvas between switches A/B and LED Y.',
      'Wire A.OUT -> OR.A and B.OUT -> OR.B.',
      'Wire OR.Y -> LED Y.IN.',
    ],
    expectedBehavior: 'LED Y outputs 0 only when both A=0 and B=0; otherwise it outputs 1.',
    testingInstructions: 'Set A=1, B=0 and verify LED Y turns ON immediately. Set A=0, B=0 to confirm OFF.',
    commonMistakes: [
      'Connecting both A and B to the same gate pin (Multiple Drivers error).',
    ],
    inputNames: ['A', 'B'],
    outputNames: ['Y'],
    expectedRows: makeRows(['A', 'B'], ({ A, B }) => ({ Y: (A === 1 || B === 1 ? 1 : 0) as LogicBit })),
    starterGraph: {
      nodes: [
        starterSwitch('in-a', 'A', 60, 80),
        starterSwitch('in-b', 'B', 60, 200),
        starterLed('led-y', 'Y', 560, 140),
      ],
      wires: [],
    },
  },
  {
    id: 'studio-lab-xor',
    title: '3. Construct an XOR Circuit',
    objective: 'Build an Exclusive-OR circuit (using an XOR gate or AND/OR/NOT equivalent) that outputs 1 when A ≠ B.',
    requiredComponents: ['2× Input Switch (A, B)', 'XOR gate (or AND/OR/NOT equivalent)', '1× LED (Y)'],
    instructions: [
      'Place an XOR gate (or build ¬A·B + A·¬B from NOT, AND, and OR gates).',
      'Connect inputs A and B to drive your logic network.',
      'Connect the final output to LED Y.',
    ],
    expectedBehavior: 'LED Y is 1 for (0,1) and (1,0), and 0 when inputs match.',
    testingInstructions: 'Test matching pairs (0,0) and (1,1) -> LED OFF, then mismatched pairs -> LED ON.',
    commonMistakes: [
      'Using an XNOR gate instead of XOR (outputs 1 on matching inputs).',
    ],
    inputNames: ['A', 'B'],
    outputNames: ['Y'],
    expectedRows: makeRows(['A', 'B'], ({ A, B }) => ({ Y: (A !== B ? 1 : 0) as LogicBit })),
    starterGraph: {
      nodes: [
        starterSwitch('in-a', 'A', 60, 80),
        starterSwitch('in-b', 'B', 60, 200),
        starterLed('led-y', 'Y', 620, 140),
      ],
      wires: [],
    },
  },
  {
    id: 'studio-lab-half-adder',
    title: '4. Create a Half Adder',
    objective: 'Combine an XOR gate and an AND gate to add two 1-bit signals into SUM and CARRY.',
    requiredComponents: ['2× Input Switch (A, B)', '1× XOR Gate', '1× AND Gate', '2× LED (SUM, CARRY)'],
    instructions: [
      'Drag an XOR gate (for SUM) and an AND gate (for CARRY) onto the canvas.',
      'Branch wire A.OUT to both XOR.A and AND.A.',
      'Branch wire B.OUT to both XOR.B and AND.B.',
      'Connect XOR.Y -> LED SUM and AND.Y -> LED CARRY.',
    ],
    expectedBehavior: 'When A=1 and B=1, SUM=0 and CARRY=1 (binary 10).',
    testingInstructions: 'Cycle through all 4 input pairs and check SUM and CARRY LEDs.',
    commonMistakes: [
      'Swapping SUM and CARRY connections on the LEDs.',
      'Forgetting that one output pin can safely fan out to two different input pins.',
    ],
    inputNames: ['A', 'B'],
    outputNames: ['SUM', 'CARRY'],
    expectedRows: makeRows(['A', 'B'], ({ A, B }) => ({
      SUM: (A !== B ? 1 : 0) as LogicBit,
      CARRY: (A === 1 && B === 1 ? 1 : 0) as LogicBit,
    })),
    starterGraph: {
      nodes: [
        starterSwitch('in-a', 'A', 60, 80),
        starterSwitch('in-b', 'B', 60, 210),
        starterLed('led-sum', 'SUM', 620, 85),
        starterLed('led-cry', 'CARRY', 620, 215),
      ],
      wires: [],
    },
  },
  {
    id: 'studio-lab-full-adder',
    title: '5. Create a Full Adder',
    objective: 'Build a 3-input Full Adder combining A, B, and CIN into SUM and COUT.',
    requiredComponents: ['3× Input Switch (A, B, CIN)', '2× XOR, 2× AND, 1× OR (or Combinational Half Adders)', '2× LED (SUM, COUT)'],
    instructions: [
      'Compute partial sum = A XOR B and partial carry = A AND B.',
      'XOR partial sum with CIN to drive LED SUM.',
      'AND partial sum with CIN, then OR with partial carry to drive LED COUT.',
    ],
    expectedBehavior: 'Outputs the 2-bit binary sum of A + B + CIN across all 8 input states.',
    testingInstructions: 'Verify A=1, B=1, CIN=1 gives SUM=1 and COUT=1.',
    commonMistakes: [
      'Driving COUT directly from CIN without ORing both carry conditions.',
    ],
    inputNames: ['A', 'B', 'CIN'],
    outputNames: ['SUM', 'COUT'],
    expectedRows: makeRows(['A', 'B', 'CIN'], ({ A, B, CIN }) => {
      const t = A + B + CIN;
      return { SUM: (t % 2) as LogicBit, COUT: (t >= 2 ? 1 : 0) as LogicBit };
    }),
    starterGraph: {
      nodes: [
        starterSwitch('in-a', 'A', 40, 60),
        starterSwitch('in-b', 'B', 40, 175),
        starterSwitch('in-cin', 'CIN', 40, 290),
        starterLed('led-sum', 'SUM', 780, 90),
        starterLed('led-cout', 'COUT', 780, 240),
      ],
      wires: [],
    },
  },
  {
    id: 'studio-lab-mux2to1',
    title: '6. Construct a 2:1 Multiplexer',
    objective: 'Build a data selector routing D0 when SEL=0 and D1 when SEL=1 onto LED Y.',
    requiredComponents: ['3× Input Switch (D0, D1, SEL)', '1× NOT, 2× AND, 1× OR', '1× LED (Y)'],
    instructions: [
      'Invert SEL using a NOT gate to produce ~SEL.',
      'Gate D0 with ~SEL using the first AND gate; gate D1 with SEL using the second AND gate.',
      'Combine both AND outputs using an OR gate into LED Y.',
    ],
    expectedBehavior: 'LED Y tracks D0 whenever SEL=0 and tracks D1 whenever SEL=1.',
    testingInstructions: 'Set D0=1, D1=0, then toggle SEL between 0 and 1 to watch LED Y follow the selected line.',
    commonMistakes: [
      'Connecting SEL directly to both AND gates without inverting SEL for D0.',
    ],
    inputNames: ['D0', 'D1', 'SEL'],
    outputNames: ['Y'],
    expectedRows: makeRows(['D0', 'D1', 'SEL'], ({ D0, D1, SEL }) => ({
      Y: (SEL === 0 ? D0 : D1) as LogicBit,
    })),
    starterGraph: {
      nodes: [
        starterSwitch('in-d0', 'D0', 40, 60),
        starterSwitch('in-sel', 'SEL', 40, 175),
        starterSwitch('in-d1', 'D1', 40, 290),
        starterLed('led-y', 'Y', 760, 175),
      ],
      wires: [],
    },
  },
];

export function verifyGuidedExperiment(
  experiment: GuidedExperimentSpec,
  graph: StudioCircuitGraph,
): GuidedVerificationResult {
  const initialEval = evaluateStudioCircuit(graph);
  if (initialEval.validation.hasBlockingErrors) {
    return {
      passed: false,
      passedRows: 0,
      totalRows: experiment.expectedRows.length,
      message: `Fix connection validation errors first: ${initialEval.validation.statusLabel}`,
    };
  }

  const inputByName = new Map<string, string>();
  const outputByName = new Map<string, string>();

  for (const n of graph.nodes) {
    if (n.componentType === 'INPUT_SWITCH') {
      inputByName.set(n.name.trim().toUpperCase(), n.id);
    } else if (
      n.componentType === 'LED' ||
      n.componentType === 'OUTPUT_INDICATOR' ||
      n.componentType === 'DIGITAL_PROBE'
    ) {
      outputByName.set(n.name.trim().toUpperCase(), n.id);
    }
  }

  const missingIn = experiment.inputNames.filter((k) => !inputByName.has(k.toUpperCase()));
  const missingOut = experiment.outputNames.filter((k) => !outputByName.has(k.toUpperCase()));
  if (missingIn.length > 0 || missingOut.length > 0) {
    return {
      passed: false,
      passedRows: 0,
      totalRows: experiment.expectedRows.length,
      message: `Required terminals missing: inputs (${experiment.inputNames.join(', ')}) and outputs (${experiment.outputNames.join(', ')}).`,
    };
  }

  let passedRows = 0;
  for (const row of experiment.expectedRows) {
    const overrides: Record<string, LogicBit> = {};
    for (const inName of experiment.inputNames) {
      overrides[inputByName.get(inName.toUpperCase())!] = row.inputs[inName];
    }
    const evalRes = evaluateStudioCircuit(graph, overrides);
    const match = experiment.outputNames.every((outName) => {
      const nodeId = outputByName.get(outName.toUpperCase())!;
      const actual: SignalState = evalRes.pinValues[nodeId]?.['in'] ?? null;
      return actual === row.outputs[outName];
    });
    if (match) passedRows += 1;
  }

  const totalRows = experiment.expectedRows.length;
  if (passedRows === totalRows) {
    return {
      passed: true,
      passedRows,
      totalRows,
      message: `Verified ${passedRows}/${totalRows} signal combinations. Experiment complete!`,
    };
  }

  return {
    passed: false,
    passedRows,
    totalRows,
    message: `${passedRows}/${totalRows} combinations matched expected behavior. Inspect your wiring and try again.`,
  };
}
