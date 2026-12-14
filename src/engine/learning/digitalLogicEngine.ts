import type { LogicBit } from '../digitalLogic/types.ts';

export type NumberBase = 2 | 8 | 10 | 16;

export interface NumberConversionDigitStep {
  position: number;
  digit: string;
  digitValue: number;
  radixPower: number;
  contribution: number;
}

export interface NumberDivisionStep {
  dividend: number;
  radix: NumberBase;
  quotient: number;
  remainder: number;
  remainderDigit: string;
}

export interface NumberConversionResult {
  ok: true;
  inputBase: NumberBase;
  normalizedInput: string;
  decimalValue: number;
  binary: string;
  binaryGrouped: string;
  octal: string;
  decimal: string;
  hexadecimal: string;
  bitWidth: number;
  weightedSteps: NumberConversionDigitStep[];
  divisionStepsByBase: Record<Exclude<NumberBase, 10>, NumberDivisionStep[]>;
}

export interface NumberConversionError {
  ok: false;
  error: string;
}

const BASE_PATTERNS: Record<NumberBase, RegExp> = {
  2: /^[01]+$/,
  8: /^[0-7]+$/,
  10: /^[0-9]+$/,
  16: /^[0-9A-F]+$/,
};

const BASE_NAMES: Record<NumberBase, string> = {
  2: 'Binary (Base 2)',
  8: 'Octal (Base 8)',
  10: 'Decimal (Base 10)',
  16: 'Hexadecimal (Base 16)',
};

export function formatBinaryGrouped(bin: string): string {
  const paddedLen = Math.max(4, Math.ceil(bin.length / 4) * 4);
  const padded = bin.padStart(paddedLen, '0');
  return padded.replace(/(.{4})(?=.)/g, '$1 ');
}

export function convertNumberSystem(
  rawInput: string,
  inputBase: NumberBase,
): NumberConversionResult | NumberConversionError {
  const trimmed = rawInput.trim().replace(/[\s_]+/g, '').toUpperCase();
  if (!trimmed) {
    return { ok: false, error: 'Enter a non-negative integer value to convert.' };
  }

  let normalized = trimmed;
  if (inputBase === 2 && normalized.startsWith('0B')) normalized = normalized.slice(2);
  if (inputBase === 8 && normalized.startsWith('0O')) normalized = normalized.slice(2);
  if (inputBase === 16 && normalized.startsWith('0X')) normalized = normalized.slice(2);

  if (!normalized || !BASE_PATTERNS[inputBase].test(normalized)) {
    return {
      ok: false,
      error: `Invalid characters for ${BASE_NAMES[inputBase]}. Allowed digits: ${
        inputBase === 2
          ? '0-1'
          : inputBase === 8
            ? '0-7'
            : inputBase === 10
              ? '0-9'
              : '0-9, A-F'
      }.`,
    };
  }

  const decimalValue = Number.parseInt(normalized, inputBase);
  if (!Number.isSafeInteger(decimalValue) || decimalValue < 0 || decimalValue > 0xffffffff) {
    return {
      ok: false,
      error: 'Value exceeds 32-bit unsigned range (0 to 4,294,967,295).',
    };
  }

  const weightedSteps: NumberConversionDigitStep[] = [];
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    const pos = normalized.length - 1 - i;
    const digitValue = Number.parseInt(ch, inputBase);
    const radixPower = Math.pow(inputBase, pos);
    weightedSteps.push({
      position: pos,
      digit: ch,
      digitValue,
      radixPower,
      contribution: digitValue * radixPower,
    });
  }

  const buildDivisionSteps = (radix: Exclude<NumberBase, 10>): NumberDivisionStep[] => {
    if (decimalValue === 0) {
      return [{ dividend: 0, radix, quotient: 0, remainder: 0, remainderDigit: '0' }];
    }
    const steps: NumberDivisionStep[] = [];
    let current = decimalValue;
    while (current > 0) {
      const quotient = Math.floor(current / radix);
      const remainder = current % radix;
      steps.push({
        dividend: current,
        radix,
        quotient,
        remainder,
        remainderDigit: remainder.toString(radix).toUpperCase(),
      });
      current = quotient;
    }
    return steps;
  };

  const binary = decimalValue.toString(2);
  return {
    ok: true,
    inputBase,
    normalizedInput: normalized,
    decimalValue,
    binary,
    binaryGrouped: formatBinaryGrouped(binary),
    octal: decimalValue.toString(8),
    decimal: decimalValue.toString(10),
    hexadecimal: decimalValue.toString(16).toUpperCase(),
    bitWidth: Math.max(1, binary.length),
    weightedSteps,
    divisionStepsByBase: {
      2: buildDivisionSteps(2),
      8: buildDivisionSteps(8),
      16: buildDivisionSteps(16),
    },
  };
}

export type CombinationalBlockId =
  | 'half-adder'
  | 'full-adder'
  | 'mux-2to1'
  | 'mux-4to1'
  | 'demux-1to4'
  | 'encoder-4to2'
  | 'decoder-2to4'
  | 'comparator-2bit';

export interface CombinationalBlockSpec {
  id: CombinationalBlockId;
  name: string;
  shortTag: string;
  inputNames: string[];
  outputNames: string[];
  defaultInputs: Record<string, LogicBit>;
  booleanExpressions: Array<{ output: string; expression: string }>;
  explanation: string;
  practicalApplication: string;
  evaluate: (inputs: Record<string, LogicBit>) => Record<string, LogicBit>;
}

const bit = (v: LogicBit | undefined): LogicBit => (v === 1 ? 1 : 0);

export const COMBINATIONAL_BLOCKS: CombinationalBlockSpec[] = [
  {
    id: 'half-adder',
    name: 'Half Adder',
    shortTag: 'HA',
    inputNames: ['A', 'B'],
    outputNames: ['SUM', 'CARRY'],
    defaultInputs: { A: 1, B: 1 },
    booleanExpressions: [
      { output: 'SUM', expression: 'A ⊕ B' },
      { output: 'CARRY', expression: 'A · B' },
    ],
    explanation:
      'Adds two single-bit binary operands (A and B) without an incoming carry. XOR produces the Sum bit and AND produces Carry-out.',
    practicalApplication:
      'LSB addition stage in ripple-carry adders and building block of multi-bit arithmetic units.',
    evaluate: (ins) => {
      const a = bit(ins.A);
      const b = bit(ins.B);
      return {
        SUM: a !== b ? 1 : 0,
        CARRY: a === 1 && b === 1 ? 1 : 0,
      };
    },
  },
  {
    id: 'full-adder',
    name: 'Full Adder',
    shortTag: 'FA',
    inputNames: ['A', 'B', 'Cin'],
    outputNames: ['SUM', 'Cout'],
    defaultInputs: { A: 1, B: 0, Cin: 1 },
    booleanExpressions: [
      { output: 'SUM', expression: 'A ⊕ B ⊕ Cin' },
      { output: 'Cout', expression: '(A · B) + (Cin · (A ⊕ B))' },
    ],
    explanation:
      'Adds three single-bit inputs (A, B, and Carry-in Cin) to generate Sum and Carry-out so multiple stages can cascade into N-bit adders.',
    practicalApplication:
      '32-bit and 64-bit CPU ALU adders, address calculators, and digital signal processing MAC blocks.',
    evaluate: (ins) => {
      const a = bit(ins.A);
      const b = bit(ins.B);
      const cin = bit(ins.Cin);
      const total = a + b + cin;
      return {
        SUM: (total & 1) as LogicBit,
        Cout: total >= 2 ? 1 : 0,
      };
    },
  },
  {
    id: 'mux-2to1',
    name: '2:1 Multiplexer',
    shortTag: 'MUX 2:1',
    inputNames: ['D0', 'D1', 'S'],
    outputNames: ['Y'],
    defaultInputs: { D0: 0, D1: 1, S: 1 },
    booleanExpressions: [{ output: 'Y', expression: "S'·D0 + S·D1" }],
    explanation:
      'Routes either D0 (when S = 0) or D1 (when S = 1) to output Y.',
    practicalApplication:
      'Datapath bus selection, CPU register forwarding paths, and FPGA lookup-table (LUT) routing.',
    evaluate: (ins) => ({
      Y: bit(ins.S) === 0 ? bit(ins.D0) : bit(ins.D1),
    }),
  },
  {
    id: 'mux-4to1',
    name: '4:1 Multiplexer',
    shortTag: 'MUX 4:1',
    inputNames: ['S1', 'S0', 'D0', 'D1', 'D2', 'D3'],
    outputNames: ['Y'],
    defaultInputs: { S1: 1, S0: 0, D0: 0, D1: 0, D2: 1, D3: 0 },
    booleanExpressions: [
      { output: 'Y', expression: "S1'·S0'·D0 + S1'·S0·D1 + S1·S0'·D2 + S1·S0·D3" },
    ],
    explanation:
      'Uses a 2-bit select code (S1, S0) to forward one of four data inputs (D0–D3) onto a single output line.',
    practicalApplication:
      'ALU operation output selectors and parallel-to-serial data multiplexers.',
    evaluate: (ins) => {
      const sel = bit(ins.S1) * 2 + bit(ins.S0);
      const data = [bit(ins.D0), bit(ins.D1), bit(ins.D2), bit(ins.D3)];
      return { Y: data[sel] };
    },
  },
  {
    id: 'demux-1to4',
    name: '1:4 Demultiplexer',
    shortTag: 'DEMUX 1:4',
    inputNames: ['Din', 'S1', 'S0'],
    outputNames: ['Y0', 'Y1', 'Y2', 'Y3'],
    defaultInputs: { Din: 1, S1: 0, S0: 1 },
    booleanExpressions: [
      { output: 'Y0', expression: "Din · S1' · S0'" },
      { output: 'Y1', expression: "Din · S1' · S0" },
      { output: 'Y2', expression: "Din · S1 · S0'" },
      { output: 'Y3', expression: 'Din · S1 · S0' },
    ],
    explanation:
      'Distributes a single data input Din to one of four outputs selected by (S1, S0); unselected outputs remain 0.',
    practicalApplication:
      'Memory bank write-enable routing and serial-to-parallel peripheral distribution.',
    evaluate: (ins) => {
      const din = bit(ins.Din);
      const sel = bit(ins.S1) * 2 + bit(ins.S0);
      return {
        Y0: sel === 0 ? din : 0,
        Y1: sel === 1 ? din : 0,
        Y2: sel === 2 ? din : 0,
        Y3: sel === 3 ? din : 0,
      };
    },
  },
  {
    id: 'encoder-4to2',
    name: '4:2 Priority Encoder',
    shortTag: 'ENC 4:2',
    inputNames: ['D3', 'D2', 'D1', 'D0'],
    outputNames: ['Y1', 'Y0', 'V'],
    defaultInputs: { D3: 0, D2: 1, D1: 1, D0: 0 },
    booleanExpressions: [
      { output: 'Y1', expression: 'D3 + D2' },
      { output: 'Y0', expression: "D3 + D2'·D1" },
      { output: 'V', expression: 'D3 + D2 + D1 + D0' },
    ],
    explanation:
      'Outputs the binary index of the highest-priority active input (D3 highest, D0 lowest). Valid flag V = 1 whenever any input is HIGH.',
    practicalApplication:
      'Hardware interrupt priority controllers and floating-point leading-zero counters.',
    evaluate: (ins) => {
      const d3 = bit(ins.D3);
      const d2 = bit(ins.D2);
      const d1 = bit(ins.D1);
      const d0 = bit(ins.D0);
      if (d3 === 1) return { Y1: 1, Y0: 1, V: 1 };
      if (d2 === 1) return { Y1: 1, Y0: 0, V: 1 };
      if (d1 === 1) return { Y1: 0, Y0: 1, V: 1 };
      if (d0 === 1) return { Y1: 0, Y0: 0, V: 1 };
      return { Y1: 0, Y0: 0, V: 0 };
    },
  },
  {
    id: 'decoder-2to4',
    name: '2-to-4 Line Decoder',
    shortTag: 'DEC 2:4',
    inputNames: ['En', 'A1', 'A0'],
    outputNames: ['Y0', 'Y1', 'Y2', 'Y3'],
    defaultInputs: { En: 1, A1: 1, A0: 0 },
    booleanExpressions: [
      { output: 'Y0', expression: "En · A1' · A0'" },
      { output: 'Y1', expression: "En · A1' · A0" },
      { output: 'Y2', expression: "En · A1 · A0'" },
      { output: 'Y3', expression: 'En · A1 · A0' },
    ],
    explanation:
      'When Enable (En) = 1, activates exactly one one-hot output line matching the 2-bit address (A1, A0).',
    practicalApplication:
      'SRAM wordline addressing, chip-select decoding, and 7-segment display drivers.',
    evaluate: (ins) => {
      if (bit(ins.En) === 0) {
        return { Y0: 0, Y1: 0, Y2: 0, Y3: 0 };
      }
      const idx = bit(ins.A1) * 2 + bit(ins.A0);
      return {
        Y0: idx === 0 ? 1 : 0,
        Y1: idx === 1 ? 1 : 0,
        Y2: idx === 2 ? 1 : 0,
        Y3: idx === 3 ? 1 : 0,
      };
    },
  },
  {
    id: 'comparator-2bit',
    name: '2-Bit Magnitude Comparator',
    shortTag: 'CMP 2-BIT',
    inputNames: ['A1', 'A0', 'B1', 'B0'],
    outputNames: ['A_gt_B', 'A_eq_B', 'A_lt_B'],
    defaultInputs: { A1: 1, A0: 0, B1: 0, B0: 1 },
    booleanExpressions: [
      { output: 'A_eq_B', expression: '(A1 ⊙ B1) · (A0 ⊙ B0)' },
      { output: 'A_gt_B', expression: "A1·B1' + (A1 ⊙ B1)·A0·B0'" },
      { output: 'A_lt_B', expression: "A1'·B1 + (A1 ⊙ B1)·A0'·B0" },
    ],
    explanation:
      'Compares two unsigned 2-bit numbers A = (A1 A0) and B = (B1 B0) and asserts exactly one relational flag.',
    practicalApplication:
      'Branch condition units (BEQ, BLT) in RISC-V/ARM CPUs and priority threshold detectors.',
    evaluate: (ins) => {
      const aVal = bit(ins.A1) * 2 + bit(ins.A0);
      const bVal = bit(ins.B1) * 2 + bit(ins.B0);
      return {
        A_gt_B: aVal > bVal ? 1 : 0,
        A_eq_B: aVal === bVal ? 1 : 0,
        A_lt_B: aVal < bVal ? 1 : 0,
      };
    },
  },
];

export interface CombinationalTruthTable {
  headers: string[];
  rows: LogicBit[][];
  truncated: boolean;
}

export function generateCombinationalTruthTable(
  block: CombinationalBlockSpec,
): CombinationalTruthTable {
  const n = block.inputNames.length;
  const totalRows = 1 << n;
  const rows: LogicBit[][] = [];
  for (let mask = 0; mask < totalRows; mask++) {
    const inputMap: Record<string, LogicBit> = {};
    const inRow: LogicBit[] = [];
    for (let i = 0; i < n; i++) {
      const b = (((mask >> (n - 1 - i)) & 1) as LogicBit);
      inputMap[block.inputNames[i]] = b;
      inRow.push(b);
    }
    const outMap = block.evaluate(inputMap);
    const outRow = block.outputNames.map((o) => bit(outMap[o]));
    rows.push([...inRow, ...outRow]);
  }
  return {
    headers: [...block.inputNames, ...block.outputNames],
    rows,
    truncated: false,
  };
}

export type SequentialBlockId =
  | 'sr-latch'
  | 'd-flipflop'
  | 'jk-flipflop'
  | 'register-4bit'
  | 'counter-4bit'
  | 'shift-register-4bit';

export interface SequentialState {
  bits: LogicBit[];
  qBar: LogicBit;
  invalidCondition: boolean;
  lastAction: string;
  cycleCount: number;
}

export interface SequentialBlockSpec {
  id: SequentialBlockId;
  name: string;
  triggerKind: 'level-sensitive' | 'posedge-clock';
  bitWidth: number;
  controlNames: string[];
  defaultControls: Record<string, LogicBit>;
  explanation: string;
  characteristicSummary: string;
  practicalApplication: string;
  createInitialState: () => SequentialState;
  step: (state: SequentialState, controls: Record<string, LogicBit>) => SequentialState;
}

export const SEQUENTIAL_BLOCKS: SequentialBlockSpec[] = [
  {
    id: 'sr-latch',
    name: 'SR Latch (NOR-Based)',
    triggerKind: 'level-sensitive',
    bitWidth: 1,
    controlNames: ['S', 'R'],
    defaultControls: { S: 1, R: 0 },
    explanation:
      'Cross-coupled NOR gates store 1 bit asynchronously. S = 1 sets Q = 1; R = 1 resets Q = 0; S = 0, R = 0 holds state; S = 1, R = 1 is forbidden because both Q and Qbar collapse to 0.',
    characteristicSummary: 'S=0,R=0 → Hold | S=0,R=1 → Reset (0) | S=1,R=0 → Set (1) | S=1,R=1 → Forbidden',
    practicalApplication:
      'Switch debouncing circuits and asynchronous handshake flag latches.',
    createInitialState: () => ({
      bits: [0],
      qBar: 1,
      invalidCondition: false,
      lastAction: 'Initialized Q = 0, Qbar = 1',
      cycleCount: 0,
    }),
    step: (state, controls) => {
      const s = bit(controls.S);
      const r = bit(controls.R);
      if (s === 1 && r === 1) {
        return {
          bits: [0],
          qBar: 0,
          invalidCondition: true,
          lastAction: 'Forbidden state (S=1, R=1): Q = 0 and Qbar = 0 violate complement invariant.',
          cycleCount: state.cycleCount + 1,
        };
      }
      if (s === 1 && r === 0) {
        return {
          bits: [1],
          qBar: 0,
          invalidCondition: false,
          lastAction: 'Set (S=1, R=0): Q ← 1, Qbar ← 0.',
          cycleCount: state.cycleCount + 1,
        };
      }
      if (s === 0 && r === 1) {
        return {
          bits: [0],
          qBar: 1,
          invalidCondition: false,
          lastAction: 'Reset (S=0, R=1): Q ← 0, Qbar ← 1.',
          cycleCount: state.cycleCount + 1,
        };
      }
      const q = state.bits[0] ?? 0;
      return {
        bits: [q],
        qBar: q === 1 ? 0 : 1,
        invalidCondition: false,
        lastAction: `Hold (S=0, R=0): Retained Q = ${q}.`,
        cycleCount: state.cycleCount + 1,
      };
    },
  },
  {
    id: 'd-flipflop',
    name: 'D Flip-Flop (Rising-Edge)',
    triggerKind: 'posedge-clock',
    bitWidth: 1,
    controlNames: ['Rst', 'D'],
    defaultControls: { Rst: 0, D: 1 },
    explanation:
      'Samples data input D strictly on the rising clock edge (posedge clk). Synchronous Reset forces Q = 0 when Rst = 1.',
    characteristicSummary: 'Q(next) = Rst ? 0 : D on posedge clk',
    practicalApplication:
      'Pipeline stage registers, synchronizer chains, and every synchronous RTL state element.',
    createInitialState: () => ({
      bits: [0],
      qBar: 1,
      invalidCondition: false,
      lastAction: 'Initial state Q = 0',
      cycleCount: 0,
    }),
    step: (state, controls) => {
      const rst = bit(controls.Rst);
      const d = bit(controls.D);
      const nextQ: LogicBit = rst === 1 ? 0 : d;
      return {
        bits: [nextQ],
        qBar: nextQ === 1 ? 0 : 1,
        invalidCondition: false,
        lastAction:
          rst === 1
            ? `posedge clk with Rst=1 → Q ← 0`
            : `posedge clk sampled D=${d} → Q ← ${nextQ}`,
        cycleCount: state.cycleCount + 1,
      };
    },
  },
  {
    id: 'jk-flipflop',
    name: 'JK Flip-Flop (Rising-Edge)',
    triggerKind: 'posedge-clock',
    bitWidth: 1,
    controlNames: ['Rst', 'J', 'K'],
    defaultControls: { Rst: 0, J: 1, K: 1 },
    explanation:
      'Eliminates the forbidden SR state by treating J=1, K=1 as a clean Toggle operation on the rising clock edge.',
    characteristicSummary: 'J=0,K=0 Hold | J=0,K=1 Reset | J=1,K=0 Set | J=1,K=1 Toggle (Q = ~Q)',
    practicalApplication:
      'Frequency dividers (÷2 toggle mode) and asynchronous ripple counters.',
    createInitialState: () => ({
      bits: [0],
      qBar: 1,
      invalidCondition: false,
      lastAction: 'Initial state Q = 0',
      cycleCount: 0,
    }),
    step: (state, controls) => {
      const rst = bit(controls.Rst);
      const j = bit(controls.J);
      const k = bit(controls.K);
      const prevQ = state.bits[0] ?? 0;
      if (rst === 1) {
        return {
          bits: [0],
          qBar: 1,
          invalidCondition: false,
          lastAction: 'posedge clk with Rst=1 → Q ← 0',
          cycleCount: state.cycleCount + 1,
        };
      }
      let nextQ: LogicBit = prevQ;
      let mode = 'Hold';
      if (j === 0 && k === 1) {
        nextQ = 0;
        mode = 'Reset';
      } else if (j === 1 && k === 0) {
        nextQ = 1;
        mode = 'Set';
      } else if (j === 1 && k === 1) {
        nextQ = prevQ === 1 ? 0 : 1;
        mode = 'Toggle';
      }
      return {
        bits: [nextQ],
        qBar: nextQ === 1 ? 0 : 1,
        invalidCondition: false,
        lastAction: `posedge clk (J=${j}, K=${k} → ${mode}): Q ← ${nextQ}`,
        cycleCount: state.cycleCount + 1,
      };
    },
  },
  {
    id: 'register-4bit',
    name: '4-Bit Parallel Load Register',
    triggerKind: 'posedge-clock',
    bitWidth: 4,
    controlNames: ['Rst', 'En', 'D3', 'D2', 'D1', 'D0'],
    defaultControls: { Rst: 0, En: 1, D3: 1, D2: 0, D1: 1, D0: 0 },
    explanation:
      'Array of four D flip-flops sharing a common clock, reset, and clock-enable (En). Captures D[3:0] on posedge clk only when En = 1.',
    characteristicSummary: 'if (Rst) Q<=4\'b0; else if (En) Q<=D[3:0];',
    practicalApplication:
      'General-purpose CPU architectural registers, instruction registers, and I/O port buffers.',
    createInitialState: () => ({
      bits: [0, 0, 0, 0],
      qBar: 1,
      invalidCondition: false,
      lastAction: 'Initialized Q[3:0] = 0000',
      cycleCount: 0,
    }),
    step: (state, controls) => {
      const rst = bit(controls.Rst);
      const en = bit(controls.En);
      if (rst === 1) {
        return {
          bits: [0, 0, 0, 0],
          qBar: 1,
          invalidCondition: false,
          lastAction: 'posedge clk with Rst=1 → Q[3:0] ← 0000',
          cycleCount: state.cycleCount + 1,
        };
      }
      if (en === 0) {
        return {
          ...state,
          lastAction: `posedge clk with En=0 → Held Q[3:0] = ${state.bits.join('')}`,
          cycleCount: state.cycleCount + 1,
        };
      }
      const nextBits: LogicBit[] = [
        bit(controls.D3),
        bit(controls.D2),
        bit(controls.D1),
        bit(controls.D0),
      ];
      return {
        bits: nextBits,
        qBar: nextBits[3] === 1 ? 0 : 1,
        invalidCondition: false,
        lastAction: `posedge clk (En=1) → Loaded Q[3:0] ← ${nextBits.join('')}`,
        cycleCount: state.cycleCount + 1,
      };
    },
  },
  {
    id: 'counter-4bit',
    name: '4-Bit Synchronous Up Counter',
    triggerKind: 'posedge-clock',
    bitWidth: 4,
    controlNames: ['Rst', 'En'],
    defaultControls: { Rst: 0, En: 1 },
    explanation:
      'Increments its stored 4-bit binary value (0–15) by 1 on every rising clock edge while En = 1, wrapping cleanly from 1111 (15) to 0000 (0).',
    characteristicSummary: 'if (Rst) count<=0; else if (En) count<=count+1;',
    practicalApplication:
      'Program counters (PC), baud-rate timers, and cycle-accurate state sequencers.',
    createInitialState: () => ({
      bits: [0, 0, 0, 0],
      qBar: 1,
      invalidCondition: false,
      lastAction: 'Count = 0 (0000)',
      cycleCount: 0,
    }),
    step: (state, controls) => {
      const rst = bit(controls.Rst);
      const en = bit(controls.En);
      if (rst === 1) {
        return {
          bits: [0, 0, 0, 0],
          qBar: 1,
          invalidCondition: false,
          lastAction: 'posedge clk with Rst=1 → Count ← 0 (0000)',
          cycleCount: state.cycleCount + 1,
        };
      }
      const currentVal =
        state.bits[0] * 8 + state.bits[1] * 4 + state.bits[2] * 2 + state.bits[3];
      const nextVal = en === 1 ? (currentVal + 1) & 0xf : currentVal;
      const nextBits: LogicBit[] = [
        ((nextVal >> 3) & 1) as LogicBit,
        ((nextVal >> 2) & 1) as LogicBit,
        ((nextVal >> 1) & 1) as LogicBit,
        (nextVal & 1) as LogicBit,
      ];
      return {
        bits: nextBits,
        qBar: nextBits[3] === 1 ? 0 : 1,
        invalidCondition: false,
        lastAction:
          en === 1
            ? `posedge clk (En=1) → Count ← ${nextVal} (${nextBits.join('')})`
            : `posedge clk (En=0) → Held Count = ${currentVal}`,
        cycleCount: state.cycleCount + 1,
      };
    },
  },
  {
    id: 'shift-register-4bit',
    name: '4-Bit Shift Register (SIPO/SISO)',
    triggerKind: 'posedge-clock',
    bitWidth: 4,
    controlNames: ['Rst', 'Sin'],
    defaultControls: { Rst: 0, Sin: 1 },
    explanation:
      'Shifts stored bits right on every rising clock edge: Q3 ← Sin, Q2 ← Q3, Q1 ← Q2, Q0 ← Q1.',
    characteristicSummary: 'Q <= {Sin, Q[3:1]} on posedge clk',
    practicalApplication:
      'UART/SPI serial receivers, scan chains in DFT, and FIR filter delay lines.',
    createInitialState: () => ({
      bits: [0, 0, 0, 0],
      qBar: 1,
      invalidCondition: false,
      lastAction: 'Shift chain cleared: 0000',
      cycleCount: 0,
    }),
    step: (state, controls) => {
      const rst = bit(controls.Rst);
      const sin = bit(controls.Sin);
      if (rst === 1) {
        return {
          bits: [0, 0, 0, 0],
          qBar: 1,
          invalidCondition: false,
          lastAction: 'posedge clk with Rst=1 → Q[3:0] ← 0000',
          cycleCount: state.cycleCount + 1,
        };
      }
      const nextBits: LogicBit[] = [sin, state.bits[0], state.bits[1], state.bits[2]];
      return {
        bits: nextBits,
        qBar: nextBits[3] === 1 ? 0 : 1,
        invalidCondition: false,
        lastAction: `posedge clk shifted Sin=${sin} in → Q[3:0] = ${nextBits.join('')}, Sout = ${nextBits[3]}`,
        cycleCount: state.cycleCount + 1,
      };
    },
  },
];

export interface DigitalLogicExercise {
  id: string;
  topic: 'Number Systems' | 'Logic Gates' | 'Combinational' | 'Sequential';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const DIGITAL_LOGIC_EXERCISES: DigitalLogicExercise[] = [
  {
    id: 'ex-num-1',
    topic: 'Number Systems',
    question: 'What is the hexadecimal representation of binary 1101 0110?',
    options: ['0xC6', '0xD6', '0xD5', '0xB6'],
    correctIndex: 1,
    explanation: 'Split into 4-bit nibbles: 1101 = 13 (D) and 0110 = 6, giving 0xD6.',
  },
  {
    id: 'ex-num-2',
    topic: 'Number Systems',
    question: 'Convert decimal 45 to 8-bit binary.',
    options: ['00101101', '00110101', '00101011', '01000101'],
    correctIndex: 0,
    explanation: '45 = 32 + 8 + 4 + 1 = 2^5 + 2^3 + 2^2 + 2^0 → 00101101.',
  },
  {
    id: 'ex-gate-1',
    topic: 'Logic Gates',
    question: 'Which two gates are functionally complete (universal) on their own?',
    options: ['AND and OR', 'XOR and XNOR', 'NAND and NOR', 'BUFFER and NOT'],
    correctIndex: 2,
    explanation: 'Any Boolean function can be constructed using only NAND gates or only NOR gates.',
  },
  {
    id: 'ex-comb-1',
    topic: 'Combinational',
    question: 'For a Full Adder with inputs A = 1, B = 1, Cin = 1, what are (SUM, Cout)?',
    options: ['(0, 1)', '(1, 0)', '(1, 1)', '(0, 0)'],
    correctIndex: 2,
    explanation: '1 + 1 + 1 = 3 in decimal, which is binary 11 → SUM = 1 and Cout = 1.',
  },
  {
    id: 'ex-comb-2',
    topic: 'Combinational',
    question: 'In a 4:2 Priority Encoder with D3=0, D2=1, D1=1, D0=1, what is the output (Y1, Y0)?',
    options: ['(0, 1)', '(1, 0)', '(1, 1)', '(0, 0)'],
    correctIndex: 1,
    explanation: 'Priority encoders select the highest active index: D2 is highest active → binary 10.',
  },
  {
    id: 'ex-seq-1',
    topic: 'Sequential',
    question: 'In a rising-edge JK flip-flop with Q = 1, what happens on posedge clk when J = 1 and K = 1?',
    options: ['Q stays 1 (Hold)', 'Q resets to 0 (Toggle)', 'Invalid metastable state', 'Q stays undefined'],
    correctIndex: 1,
    explanation: 'When J=1 and K=1, a JK flip-flop toggles Q to ~Q, changing Q from 1 to 0.',
  },
];
