import { evaluateCircuit } from '../../engine/digitalLogic/evaluator.ts';
import type {
  ChallengeExpectedRow,
  ChallengeSpec,
  ChallengeVerificationResult,
  CircuitGraph,
  LogicBit,
  SignalState,
} from '../../engine/digitalLogic/types.ts';

function buildExpectedRows(
  inputNames: string[],
  compute: (vals: Record<string, LogicBit>) => Record<string, LogicBit>,
): ChallengeExpectedRow[] {
  const rows: ChallengeExpectedRow[] = [];
  const total = 1 << inputNames.length;
  for (let mask = 0; mask < total; mask++) {
    const inputs: Record<string, LogicBit> = {};
    for (let i = 0; i < inputNames.length; i++) {
      const bitPos = inputNames.length - 1 - i;
      inputs[inputNames[i]] = (((mask >> bitPos) & 1) === 1 ? 1 : 0) as LogicBit;
    }
    rows.push({
      inputs,
      outputs: compute(inputs),
    });
  }
  return rows;
}

export const DIGITAL_LOGIC_CHALLENGES: ChallengeSpec[] = [
  {
    id: 'logic-challenge-nand-and',
    title: '1. Build an AND Gate using NAND Gates',
    difficulty: 'Beginner',
    problemStatement:
      'Construct a circuit that behaves identically to a 2-input AND gate (Y = A · B), using ONLY NAND gates.',
    inputNames: ['A', 'B'],
    outputNames: ['Y'],
    allowedGates: ['NAND'],
    constraintNote: 'Only NAND gates are permitted in this circuit.',
    expectedRows: buildExpectedRows(['A', 'B'], ({ A, B }) => ({
      Y: (A === 1 && B === 1 ? 1 : 0) as LogicBit,
    })),
    hints: [
      'A NAND gate outputs the exact opposite of an AND gate. What single gate operation flips a signal back?',
      'You can turn a 2-input NAND gate into a NOT gate by feeding the same signal into both of its input pins (A and B).',
    ],
    starterGraph: {
      nodes: [
        { id: 'in-a', kind: 'INPUT', label: 'A', value: 0, position: { x: 70, y: 80 } },
        { id: 'in-b', kind: 'INPUT', label: 'B', value: 0, position: { x: 70, y: 200 } },
        { id: 'out-y', kind: 'OUTPUT', label: 'Y', position: { x: 640, y: 140 } },
      ],
      wires: [],
    },
  },
  {
    id: 'logic-challenge-nand-or',
    title: '2. Build an OR Gate using NAND Gates',
    difficulty: 'Beginner',
    problemStatement:
      'Construct a circuit equivalent to a 2-input OR gate (Y = A + B) using ONLY NAND gates.',
    inputNames: ['A', 'B'],
    outputNames: ['Y'],
    allowedGates: ['NAND'],
    constraintNote: 'Only NAND gates are permitted in this circuit.',
    expectedRows: buildExpectedRows(['A', 'B'], ({ A, B }) => ({
      Y: (A === 1 || B === 1 ? 1 : 0) as LogicBit,
    })),
    hints: [
      "Apply De Morgan's Law: A + B is equivalent to NOT( (NOT A) AND (NOT B) ).",
      'Build two NAND-based inverters first (one for A, one for B), then feed both inverted signals into a third NAND gate.',
    ],
    starterGraph: {
      nodes: [
        { id: 'in-a', kind: 'INPUT', label: 'A', value: 0, position: { x: 60, y: 80 } },
        { id: 'in-b', kind: 'INPUT', label: 'B', value: 0, position: { x: 60, y: 210 } },
        { id: 'out-y', kind: 'OUTPUT', label: 'Y', position: { x: 680, y: 145 } },
      ],
      wires: [],
    },
  },
  {
    id: 'logic-challenge-half-adder',
    title: '3. Construct a Half Adder',
    difficulty: 'Beginner',
    problemStatement:
      'Design a Half Adder that adds inputs A and B and drives outputs SUM and CARRY.',
    inputNames: ['A', 'B'],
    outputNames: ['SUM', 'CARRY'],
    expectedRows: buildExpectedRows(['A', 'B'], ({ A, B }) => ({
      SUM: (A !== B ? 1 : 0) as LogicBit,
      CARRY: (A === 1 && B === 1 ? 1 : 0) as LogicBit,
    })),
    hints: [
      'Inspect the truth table: SUM is 1 only when A and B differ; CARRY is 1 only when both A and B are 1.',
      'Use one gate that detects mismatch for SUM and a second gate that detects when both inputs are HIGH for CARRY.',
    ],
    starterGraph: {
      nodes: [
        { id: 'in-a', kind: 'INPUT', label: 'A', value: 0, position: { x: 60, y: 80 } },
        { id: 'in-b', kind: 'INPUT', label: 'B', value: 0, position: { x: 60, y: 210 } },
        { id: 'out-sum', kind: 'OUTPUT', label: 'SUM', position: { x: 620, y: 85 } },
        { id: 'out-carry', kind: 'OUTPUT', label: 'CARRY', position: { x: 620, y: 215 } },
      ],
      wires: [],
    },
  },
  {
    id: 'logic-challenge-full-adder',
    title: '4. Construct a Full Adder',
    difficulty: 'Intermediate',
    problemStatement:
      'Build a 1-bit Full Adder taking inputs A, B, and CIN and producing SUM and COUT.',
    inputNames: ['A', 'B', 'CIN'],
    outputNames: ['SUM', 'COUT'],
    expectedRows: buildExpectedRows(['A', 'B', 'CIN'], ({ A, B, CIN }) => {
      const total = A + B + CIN;
      return {
        SUM: (total % 2) as LogicBit,
        COUT: (total >= 2 ? 1 : 0) as LogicBit,
      };
    }),
    hints: [
      'You can decompose a Full Adder into two chained Half Adders plus an OR gate.',
      'First compute partial sum = A XOR B and partial carry = A AND B. Then combine partial sum with CIN for SUM and second carry.',
    ],
    starterGraph: {
      nodes: [
        { id: 'in-a', kind: 'INPUT', label: 'A', value: 0, position: { x: 50, y: 60 } },
        { id: 'in-b', kind: 'INPUT', label: 'B', value: 0, position: { x: 50, y: 170 } },
        { id: 'in-cin', kind: 'INPUT', label: 'CIN', value: 0, position: { x: 50, y: 280 } },
        { id: 'out-sum', kind: 'OUTPUT', label: 'SUM', position: { x: 760, y: 85 } },
        { id: 'out-cout', kind: 'OUTPUT', label: 'COUT', position: { x: 760, y: 230 } },
      ],
      wires: [],
    },
  },
  {
    id: 'logic-challenge-mux2to1',
    title: '5. Construct a 2:1 Multiplexer',
    difficulty: 'Intermediate',
    problemStatement:
      'Wire a 2:1 Multiplexer where output Y equals D0 when SEL=0, and equals D1 when SEL=1.',
    inputNames: ['D0', 'D1', 'SEL'],
    outputNames: ['Y'],
    expectedRows: buildExpectedRows(['D0', 'D1', 'SEL'], ({ D0, D1, SEL }) => ({
      Y: (SEL === 0 ? D0 : D1) as LogicBit,
    })),
    hints: [
      'Write the Boolean formula first: you need one path active when SEL is 0 and another active when SEL is 1.',
      'Invert SEL with a NOT gate, gate D0 with ~SEL using AND, gate D1 with SEL using AND, then merge both branches.',
    ],
    starterGraph: {
      nodes: [
        { id: 'in-d0', kind: 'INPUT', label: 'D0', value: 0, position: { x: 50, y: 60 } },
        { id: 'in-sel', kind: 'INPUT', label: 'SEL', value: 0, position: { x: 50, y: 175 } },
        { id: 'in-d1', kind: 'INPUT', label: 'D1', value: 0, position: { x: 50, y: 290 } },
        { id: 'out-y', kind: 'OUTPUT', label: 'Y', position: { x: 760, y: 175 } },
      ],
      wires: [],
    },
  },
  {
    id: 'logic-challenge-decoder2to4',
    title: '6. Construct a 2-to-4 Decoder',
    difficulty: 'Intermediate',
    problemStatement:
      'Decode 2-bit input (A1, A0) into four active-high one-hot outputs Y0 (00), Y1 (01), Y2 (10), and Y3 (11).',
    inputNames: ['A1', 'A0'],
    outputNames: ['Y0', 'Y1', 'Y2', 'Y3'],
    expectedRows: buildExpectedRows(['A1', 'A0'], ({ A1, A0 }) => ({
      Y0: (A1 === 0 && A0 === 0 ? 1 : 0) as LogicBit,
      Y1: (A1 === 0 && A0 === 1 ? 1 : 0) as LogicBit,
      Y2: (A1 === 1 && A0 === 0 ? 1 : 0) as LogicBit,
      Y3: (A1 === 1 && A0 === 1 ? 1 : 0) as LogicBit,
    })),
    hints: [
      'Each output responds to exactly one binary pair of (A1, A0). Start by creating inverted signals ¬A1 and ¬A0.',
      'Place four AND gates—one for each minterm combination (~A1&~A0, ~A1&A0, A1&~A0, A1&A0).',
    ],
    starterGraph: {
      nodes: [
        { id: 'in-a1', kind: 'INPUT', label: 'A1', value: 0, position: { x: 50, y: 95 } },
        { id: 'in-a0', kind: 'INPUT', label: 'A0', value: 0, position: { x: 50, y: 235 } },
        { id: 'out-y0', kind: 'OUTPUT', label: 'Y0', position: { x: 720, y: 40 } },
        { id: 'out-y1', kind: 'OUTPUT', label: 'Y1', position: { x: 720, y: 130 } },
        { id: 'out-y2', kind: 'OUTPUT', label: 'Y2', position: { x: 720, y: 220 } },
        { id: 'out-y3', kind: 'OUTPUT', label: 'Y3', position: { x: 720, y: 310 } },
      ],
      wires: [],
    },
  },
];

export function verifyChallenge(
  challenge: ChallengeSpec,
  graph: CircuitGraph,
): ChallengeVerificationResult {
  const totalRows = challenge.expectedRows.length;
  const evalCheck = evaluateCircuit(graph);

  if (evalCheck.validation.hasBlockingErrors) {
    return {
      passed: false,
      passedRows: 0,
      totalRows,
      feedbackTitle: 'Circuit has connection errors',
      feedbackMessage: `Resolve ${evalCheck.validation.issues.filter((i) => i.severity === 'error').length} validation error(s) in the Validation tab before testing.`,
      mismatches: [],
    };
  }

  // Enforce allowed gate types when specified (e.g. NAND-only challenges)
  const gateNodes = graph.nodes.filter((n) => n.kind === 'GATE');
  if (gateNodes.length === 0) {
    return {
      passed: false,
      passedRows: 0,
      totalRows,
      feedbackTitle: 'No logic gates placed',
      feedbackMessage: 'Add logic gates to implement the required Boolean function.',
      mismatches: [],
    };
  }

  if (challenge.allowedGates && challenge.allowedGates.length > 0) {
    const disallowed = gateNodes.filter(
      (g) => !g.gateType || !challenge.allowedGates!.includes(g.gateType),
    );
    if (disallowed.length > 0) {
      const names = Array.from(new Set(disallowed.map((d) => d.gateType))).join(', ');
      return {
        passed: false,
        passedRows: 0,
        totalRows,
        feedbackTitle: 'Gate constraint not met',
        feedbackMessage: `This challenge allows only ${challenge.allowedGates.join(', ')} gates, but your circuit uses ${names}.`,
        mismatches: [],
      };
    }
  }

  // Match required primary inputs & outputs by normalized label
  const inputNodesByName = new Map<string, string>();
  for (const n of graph.nodes) {
    if (n.kind === 'INPUT') {
      inputNodesByName.set(n.label.trim().toUpperCase(), n.id);
    }
  }

  const outputNodesByName = new Map<string, string>();
  for (const n of graph.nodes) {
    if (n.kind === 'OUTPUT') {
      outputNodesByName.set(n.label.trim().toUpperCase(), n.id);
    }
  }

  const missingInputs = challenge.inputNames.filter(
    (name) => !inputNodesByName.has(name.toUpperCase()),
  );
  const missingOutputs = challenge.outputNames.filter(
    (name) => !outputNodesByName.has(name.toUpperCase()),
  );

  if (missingInputs.length > 0 || missingOutputs.length > 0) {
    return {
      passed: false,
      passedRows: 0,
      totalRows,
      feedbackTitle: 'Required pins missing or renamed',
      feedbackMessage: `Ensure your canvas includes Input Switches (${challenge.inputNames.join(', ')}) and Output Indicators (${challenge.outputNames.join(', ')}).`,
      mismatches: [],
    };
  }

  let passedRows = 0;
  const mismatches: ChallengeVerificationResult['mismatches'] = [];

  for (const row of challenge.expectedRows) {
    const overrides: Record<string, LogicBit> = {};
    for (const inputName of challenge.inputNames) {
      const nodeId = inputNodesByName.get(inputName.toUpperCase())!;
      overrides[nodeId] = row.inputs[inputName];
    }

    const rowEval = evaluateCircuit(graph, overrides);
    const actualOutputs: Record<string, SignalState> = {};
    let rowMatch = true;

    for (const outName of challenge.outputNames) {
      const outNodeId = outputNodesByName.get(outName.toUpperCase())!;
      const actualVal = rowEval.nodeOutputValues[outNodeId] ?? null;
      actualOutputs[outName] = actualVal;
      if (actualVal !== row.outputs[outName]) {
        rowMatch = false;
      }
    }

    if (rowMatch) {
      passedRows += 1;
    } else {
      mismatches.push({
        rowInputs: row.inputs,
        expected: row.outputs,
        actual: actualOutputs,
      });
    }
  }

  if (passedRows === totalRows) {
    return {
      passed: true,
      passedRows,
      totalRows,
      feedbackTitle: 'Challenge Passed',
      feedbackMessage: `All ${totalRows}/${totalRows} truth table combinations verified cleanly.`,
      mismatches: [],
    };
  }

  return {
    passed: false,
    passedRows,
    totalRows,
    feedbackTitle: `${passedRows}/${totalRows} test rows matched`,
    feedbackMessage:
      'Review the mismatched input combinations below and adjust your gate connections.',
    mismatches,
  };
}
