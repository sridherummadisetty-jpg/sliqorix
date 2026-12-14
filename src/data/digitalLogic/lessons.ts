import type { GateType } from '../../engine/digitalLogic/types.ts';

export type LessonCategory =
  | 'BASIC DIGITAL LOGIC'
  | 'COMBINATIONAL LOGIC'
  | 'SEQUENTIAL LOGIC';

export type LessonStatus = 'Active' | 'Planned';

export type LessonDiagramKind =
  | 'binary-weights'
  | 'gate-overview'
  | 'truth-table'
  | 'boolean-laws'
  | 'demorgan'
  | 'universal-nand'
  | 'half-adder'
  | 'full-adder'
  | 'mux-2to1'
  | 'decoder-2to4'
  | 'planned-sequential';

export type InteractiveDemoKind =
  | 'binary-converter'
  | 'gate-explorer'
  | 'demorgan-tester'
  | 'nand-universal-demo'
  | 'open-experiment';

export interface DigitalLogicLessonSpec {
  id: string;
  category: LessonCategory;
  title: string;
  status: LessonStatus;
  plannedNote?: string;
  definition: string;
  easyExplanation: string;
  diagramKind: LessonDiagramKind;
  diagramGateType?: GateType;
  booleanExpression?: string;
  truthTable?: {
    headers: string[];
    rows: Array<(string | number)[]>;
  };
  workingPrinciple: string;
  practicalApplication: string;
  interactiveKind?: InteractiveDemoKind;
  experimentId?: string;
}

export const DIGITAL_LOGIC_LESSONS: DigitalLogicLessonSpec[] = [
  // BASIC DIGITAL LOGIC
  {
    id: 'lesson-binary-system',
    category: 'BASIC DIGITAL LOGIC',
    title: 'Binary Number System',
    status: 'Active',
    definition:
      'A base-2 positional numeral system representing values exclusively with two symbols: 0 (LOW voltage) and 1 (HIGH voltage).',
    easyExplanation:
      'Instead of counting in tens like everyday decimal numbers, digital chips count in powers of two (1, 2, 4, 8) because transistors act cleanly as ON/OFF switches.',
    diagramKind: 'binary-weights',
    booleanExpression: 'N = b₃·2³ + b₂·2² + b₁·2¹ + b₀·2⁰',
    truthTable: {
      headers: ['b₃ (8)', 'b₂ (4)', 'b₁ (2)', 'b₀ (1)', 'Decimal'],
      rows: [
        [0, 0, 0, 0, 0],
        [0, 0, 1, 1, 3],
        [0, 1, 0, 1, 5],
        [1, 0, 1, 0, 10],
        [1, 1, 1, 1, 15],
      ],
    },
    workingPrinciple:
      'Each binary digit (bit) has double the place weight of the bit to its right. Grouping 4 bits forms a nibble (0–15) and 8 bits form a byte (0–255).',
    practicalApplication:
      'Every CPU register, memory address bus, instruction opcode, and pixel color in hardware is stored and switched in binary.',
    interactiveKind: 'binary-converter',
  },
  {
    id: 'lesson-logic-gates',
    category: 'BASIC DIGITAL LOGIC',
    title: 'Logic Gates',
    status: 'Active',
    definition:
      'Elementary physical electronic circuits implementing single Boolean functions over one or more binary inputs to produce a binary output.',
    easyExplanation:
      'Logic gates are the LEGO bricks of digital chips. Each gate follows one strict rule—such as outputting 1 only when both inputs are 1 (AND) or flipping a bit (NOT).',
    diagramKind: 'gate-overview',
    diagramGateType: 'AND',
    booleanExpression: 'AND: A·B | OR: A+B | NOT: ¬A | XOR: A⊕B',
    workingPrinciple:
      'Transistor pull-up (PMOS) and pull-down (NMOS) networks connect the output wire to VDD (1) or GND (0) depending on the gate input voltages.',
    practicalApplication:
      'Standard-cell libraries combine millions of AND, OR, NAND, NOR, XOR, and inverter cells to synthesize processors and GPUs.',
    interactiveKind: 'gate-explorer',
  },
  {
    id: 'lesson-truth-tables',
    category: 'BASIC DIGITAL LOGIC',
    title: 'Truth Tables',
    status: 'Active',
    definition:
      'An exhaustive tabular specification listing every possible binary input combination alongside the resulting output logic states.',
    easyExplanation:
      'A truth table is a complete cheat sheet for a circuit. With N inputs there are 2^N rows, leaving zero ambiguity about what the circuit outputs for any case.',
    diagramKind: 'truth-table',
    booleanExpression: 'Rows = 2ⁿ (for n binary inputs)',
    truthTable: {
      headers: ['A', 'B', 'A AND B', 'A OR B', 'A XOR B'],
      rows: [
        [0, 0, 0, 0, 0],
        [0, 1, 0, 1, 1],
        [1, 0, 0, 1, 1],
        [1, 1, 1, 1, 0],
      ],
    },
    workingPrinciple:
      'Rows are ordered from all 0s up to all 1s in binary counting order. Verification engineers compare simulated hardware outputs against expected truth table rows.',
    practicalApplication:
      'Synthesizers convert truth tables into optimized combinational logic gates and lookup tables (LUTs) inside FPGAs.',
    interactiveKind: 'open-experiment',
    experimentId: 'exp-and',
  },
  {
    id: 'lesson-boolean-algebra',
    category: 'BASIC DIGITAL LOGIC',
    title: 'Boolean Algebra',
    status: 'Active',
    definition:
      'An algebraic system over the binary set {0, 1} using conjunction (AND ·), disjunction (OR +), and complement (NOT ¬).',
    easyExplanation:
      'Boolean algebra lets engineers write circuit behavior as equations and simplify complex gate networks into smaller, faster hardware.',
    diagramKind: 'boolean-laws',
    booleanExpression: 'Y = (A · B) + (¬A · C)',
    workingPrinciple:
      'Precedence runs NOT first, then AND, then OR unless parentheses dictate otherwise. Any truth table can be written as a Sum-of-Products (SOP) Boolean formula.',
    practicalApplication:
      'Logic synthesis tools like Yosys apply Boolean algebra to shrink silicon area and shorten critical signal paths.',
    interactiveKind: 'open-experiment',
    experimentId: 'exp-mux2to1',
  },
  {
    id: 'lesson-boolean-laws',
    category: 'BASIC DIGITAL LOGIC',
    title: 'Boolean Laws',
    status: 'Active',
    definition:
      'Fundamental identities governing binary variables—including Identity, Null, Idempotent, Complement, Commutative, Associative, and Distributive laws.',
    easyExplanation:
      'Just like x + 0 = x in regular math, Boolean laws such as A·1 = A and A + ¬A = 1 let you cancel redundant gates without changing circuit behavior.',
    diagramKind: 'boolean-laws',
    booleanExpression: 'A + 0 = A | A·1 = A | A + ¬A = 1 | A·¬A = 0 | A·(B+C) = A·B + A·C',
    workingPrinciple:
      'Applying Distributive and Complement laws eliminates unnecessary literals (for example, A·B + A·¬B = A·(B + ¬B) = A), directly removing gates from the chip.',
    practicalApplication:
      'Used in Karnaugh maps and Quine-McCluskey minimizers to cut transistor count and dynamic switching power.',
  },
  {
    id: 'lesson-demorgan',
    category: 'BASIC DIGITAL LOGIC',
    title: "De Morgan's Theorems",
    status: 'Active',
    definition:
      'Dual algebraic identities equating inverted products to sums of complements, and inverted sums to products of complements.',
    easyExplanation:
      'Break the bar and change the sign: inverting an AND turns it into an OR of inverted inputs, and inverting an OR turns it into an AND of inverted inputs.',
    diagramKind: 'demorgan',
    booleanExpression: '¬(A · B) = ¬A + ¬B   and   ¬(A + B) = ¬A · ¬B',
    truthTable: {
      headers: ['A', 'B', '¬(A·B)', '¬A + ¬B', '¬(A+B)', '¬A · ¬B'],
      rows: [
        [0, 0, 1, 1, 1, 1],
        [0, 1, 1, 1, 0, 0],
        [1, 0, 1, 1, 0, 0],
        [1, 1, 0, 0, 0, 0],
      ],
    },
    workingPrinciple:
      'In CMOS silicon, inverting gates (NAND/NOR) are smaller and faster than AND/OR. De Morgan transformations convert AND-OR networks into pure NAND-NAND or NOR-NOR structures.',
    practicalApplication:
      'Standard-cell technology mappers use De Morgan equivalence in nearly every ASIC synthesis run.',
    interactiveKind: 'demorgan-tester',
  },
  {
    id: 'lesson-universal-gates',
    category: 'BASIC DIGITAL LOGIC',
    title: 'Universal Gates (NAND & NOR)',
    status: 'Active',
    definition:
      'A gate type is functionally complete (universal) if every Boolean operator—NOT, AND, and OR—can be constructed exclusively using copies of that gate.',
    easyExplanation:
      'You can build an entire microprocessor out of NAND gates alone (or NOR gates alone) by wiring inputs together to form inverters and combining stages.',
    diagramKind: 'universal-nand',
    booleanExpression: 'NOT(A) = A NAND A   |   AND(A,B) = (A NAND B) NAND (A NAND B)',
    workingPrinciple:
      'Tying both inputs of a NAND gate together creates a NOT gate. Inverting the output of a NAND gate yields an AND gate, and inverting both inputs yields an OR gate.',
    practicalApplication:
      'Flash storage and gate-array ASICs use uniform NAND or NOR structures to simplify lithography and standard-cell placement.',
    interactiveKind: 'nand-universal-demo',
  },

  // COMBINATIONAL LOGIC
  {
    id: 'lesson-half-adder',
    category: 'COMBINATIONAL LOGIC',
    title: 'Half Adder',
    status: 'Active',
    definition:
      'A combinational arithmetic block that adds two single-bit binary operands (A and B) to produce a Sum bit and a Carry-out bit.',
    easyExplanation:
      'Adding 1 + 1 in binary equals 10₂ (Sum = 0, Carry = 1). A Half Adder computes Sum with an XOR gate and Carry with an AND gate.',
    diagramKind: 'half-adder',
    booleanExpression: 'SUM = A ⊕ B   |   CARRY = A · B',
    truthTable: {
      headers: ['A', 'B', 'SUM', 'CARRY'],
      rows: [
        [0, 0, 0, 0],
        [0, 1, 1, 0],
        [1, 0, 1, 0],
        [1, 1, 0, 1],
      ],
    },
    workingPrinciple:
      'XOR detects when exactly one input is 1 (SUM). AND detects when both inputs are 1, overflowing into the next bit position (CARRY).',
    practicalApplication:
      'Used for the least-significant bit stage of multi-bit adders and simple incrementers.',
    interactiveKind: 'open-experiment',
    experimentId: 'exp-half-adder',
  },
  {
    id: 'lesson-full-adder',
    category: 'COMBINATIONAL LOGIC',
    title: 'Full Adder',
    status: 'Active',
    definition:
      'A combinational arithmetic circuit adding three 1-bit inputs (A, B, and incoming Carry-in CIN) to output SUM and Carry-out COUT.',
    easyExplanation:
      'Unlike a Half Adder, a Full Adder accepts a carry from the previous column—so chaining Full Adders lets a CPU add 32-bit or 64-bit numbers.',
    diagramKind: 'full-adder',
    booleanExpression: 'SUM = A ⊕ B ⊕ CIN   |   COUT = (A · B) + (CIN · (A ⊕ B))',
    truthTable: {
      headers: ['A', 'B', 'CIN', 'SUM', 'COUT'],
      rows: [
        [0, 0, 0, 0, 0],
        [0, 0, 1, 1, 0],
        [0, 1, 0, 1, 0],
        [0, 1, 1, 0, 1],
        [1, 0, 0, 1, 0],
        [1, 0, 1, 0, 1],
        [1, 1, 0, 0, 1],
        [1, 1, 1, 1, 1],
      ],
    },
    workingPrinciple:
      'Two Half Adders compute A + B and then add CIN. An OR gate combines either carry condition to assert COUT whenever at least two of the three inputs are 1.',
    practicalApplication:
      'Core building block of ripple-carry adders, ALU arithmetic units, and multiplier trees.',
    interactiveKind: 'open-experiment',
    experimentId: 'exp-full-adder',
  },
  {
    id: 'lesson-multiplexers',
    category: 'COMBINATIONAL LOGIC',
    title: 'Multiplexers (MUX)',
    status: 'Active',
    definition:
      'A data selector circuit that routes one of 2^n input lines onto a single shared output line according to an n-bit select bus.',
    easyExplanation:
      'Think of a MUX as a digital railroad switch: the SEL signal chooses whether data from D0 or D1 travels onto output wire Y.',
    diagramKind: 'mux-2to1',
    booleanExpression: 'Y = (¬SEL · D0) + (SEL · D1)',
    truthTable: {
      headers: ['SEL', 'Selected Line', 'Y'],
      rows: [
        [0, 'D0', 'D0'],
        [1, 'D1', 'D1'],
      ],
    },
    workingPrinciple:
      'One AND gate enables D0 only when SEL=0, while the other AND gate enables D1 only when SEL=1. An OR gate merges the active path to Y.',
    practicalApplication:
      'Register file read ports, ALU operation selection, and FPGA configurable lookup tables.',
    interactiveKind: 'open-experiment',
    experimentId: 'exp-mux2to1',
  },
  {
    id: 'lesson-demultiplexers',
    category: 'COMBINATIONAL LOGIC',
    title: 'Demultiplexers (DEMUX)',
    status: 'Planned',
    plannedNote: 'Planned for upcoming combinational expansion',
    definition:
      'A data distributor that forwards a single input signal onto one of 2^n output lines chosen by select lines.',
    easyExplanation: 'The inverse of a multiplexer: one input routed to one chosen output destination.',
    diagramKind: 'planned-sequential',
    workingPrinciple: 'Uses minterm decoding AND gates gated by the data input line.',
    practicalApplication: 'Serial-to-parallel routing and chip-select distribution.',
  },
  {
    id: 'lesson-encoders',
    category: 'COMBINATIONAL LOGIC',
    title: 'Encoders',
    status: 'Planned',
    plannedNote: 'Planned for upcoming combinational expansion',
    definition:
      'Converts 2^n one-hot input lines into a compact n-bit binary code.',
    easyExplanation: 'Compresses many separate request lines into a binary number identifying which line is active.',
    diagramKind: 'planned-sequential',
    workingPrinciple: 'OR gates combine input indices corresponding to each binary output bit weight.',
    practicalApplication: 'Priority interrupt controllers and keyboard matrix scanning.',
  },
  {
    id: 'lesson-decoders',
    category: 'COMBINATIONAL LOGIC',
    title: 'Decoders (2-to-4)',
    status: 'Active',
    definition:
      'A combinational block converting an n-bit binary input code into 2^n mutually exclusive one-hot output lines.',
    easyExplanation:
      'Given binary address A1A0 (00, 01, 10, or 11), a 2-to-4 decoder turns ON exactly one corresponding output wire (Y0, Y1, Y2, or Y3).',
    diagramKind: 'decoder-2to4',
    booleanExpression: 'Y0 = ¬A1·¬A0 | Y1 = ¬A1·A0 | Y2 = A1·¬A0 | Y3 = A1·A0',
    truthTable: {
      headers: ['A1', 'A0', 'Y0', 'Y1', 'Y2', 'Y3'],
      rows: [
        [0, 0, 1, 0, 0, 0],
        [0, 1, 0, 1, 0, 0],
        [1, 0, 0, 0, 1, 0],
        [1, 1, 0, 0, 0, 1],
      ],
    },
    workingPrinciple:
      'Two inverters generate ¬A1 and ¬A0, and four AND gates match each unique minterm combination.',
    practicalApplication:
      'Memory row/wordline addressing, instruction opcode decoding, and 7-segment display drivers.',
    interactiveKind: 'open-experiment',
    experimentId: 'exp-decoder2to4',
  },
  {
    id: 'lesson-comparators',
    category: 'COMBINATIONAL LOGIC',
    title: 'Comparators',
    status: 'Planned',
    plannedNote: 'Planned for upcoming combinational expansion',
    definition: 'Determines whether binary value A is greater than, equal to, or less than B.',
    easyExplanation: 'Uses XNOR gates to check bit equality and priority logic for magnitude.',
    diagramKind: 'planned-sequential',
    workingPrinciple: 'Compares MSB down to LSB using XNOR equality masks.',
    practicalApplication: 'CPU branch comparison instructions and address range matching.',
  },

  // SEQUENTIAL LOGIC (PLANNED)
  {
    id: 'lesson-latches',
    category: 'SEQUENTIAL LOGIC',
    title: 'Latches (SR & D Latch)',
    status: 'Planned',
    plannedNote: 'Planned — Time-stepped sequential simulation engine scheduled for upcoming release',
    definition: 'Level-sensitive 1-bit bistable memory circuits storing state using cross-coupled feedback.',
    easyExplanation: 'Stores 1 bit while an enable signal is active.',
    diagramKind: 'planned-sequential',
    workingPrinciple: 'Cross-coupled NOR or NAND feedback loops hold stable complementary states.',
    practicalApplication: 'Level-sensitive transparent storage and switch debouncing.',
  },
  {
    id: 'lesson-flip-flops',
    category: 'SEQUENTIAL LOGIC',
    title: 'Flip-Flops (D, JK, T)',
    status: 'Planned',
    plannedNote: 'Planned — Clocked sequential simulation engine scheduled for upcoming release',
    definition: 'Edge-triggered bistable memory elements sampling inputs strictly on a clock transition.',
    easyExplanation: 'Updates stored state only on a rising or falling clock edge, synchronizing the entire chip.',
    diagramKind: 'planned-sequential',
    workingPrinciple: 'Master-slave latches isolate input changes outside the clock edge window.',
    practicalApplication: 'Pipeline registers, state machines, and synchronous timing domains.',
  },
  {
    id: 'lesson-registers',
    category: 'SEQUENTIAL LOGIC',
    title: 'Registers',
    status: 'Planned',
    plannedNote: 'Planned — Clocked sequential simulation engine scheduled for upcoming release',
    definition: 'Parallel arrays of D flip-flops sharing a common clock and reset to store multi-bit words.',
    easyExplanation: 'Holds an 8-bit, 32-bit, or 64-bit binary number across clock cycles.',
    diagramKind: 'planned-sequential',
    workingPrinciple: 'All flip-flops capture their D inputs simultaneously on the active clock edge.',
    practicalApplication: 'CPU general-purpose registers and pipeline stage latches.',
  },
  {
    id: 'lesson-counters',
    category: 'SEQUENTIAL LOGIC',
    title: 'Counters',
    status: 'Planned',
    plannedNote: 'Planned — Clocked sequential simulation engine scheduled for upcoming release',
    definition: 'Sequential circuits cycling through a deterministic sequence of binary states on each clock pulse.',
    easyExplanation: 'Counts clock ticks upward or downward in binary.',
    diagramKind: 'planned-sequential',
    workingPrinciple: 'Combines D flip-flops with +1 combinational increment logic.',
    practicalApplication: 'Program counters (PC), timers, and clock frequency dividers.',
  },
  {
    id: 'lesson-shift-registers',
    category: 'SEQUENTIAL LOGIC',
    title: 'Shift Registers',
    status: 'Planned',
    plannedNote: 'Planned — Clocked sequential simulation engine scheduled for upcoming release',
    definition: 'Chains of flip-flops connected head-to-tail that shift stored bits one stage per clock edge.',
    easyExplanation: 'Moves a stream of bits along a line like a bucket brigade.',
    diagramKind: 'planned-sequential',
    workingPrinciple: 'Each Q output drives the next stage D input synchronously.',
    practicalApplication: 'UART/SPI serial interfaces and DFT scan chains.',
  },
];
