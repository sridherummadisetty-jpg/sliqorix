import type {
  LessonContentSpec,
  LessonDiagramKey,
  LessonKnowledgeCheck,
} from '../types/lms.ts';

export interface LearningPathSeed {
  slug: string;
  title: string;
  description: string;
  objectives: string[];
  prerequisites: string[];
  estimatedMinutes: number;
  orderIndex: number;
}

export interface LearningLessonSeed {
  lessonKey: string;
  pathSlug: string;
  orderIndex: number;
  title: string;
  estimatedMinutes: number;
  relatedToolRoute: string;
  content: LessonContentSpec;
}

interface TopicSeedInput {
  lessonKey: string;
  pathSlug: string;
  orderIndex: number;
  title: string;
  estimatedMinutes: number;
  diagramKey: LessonDiagramKey;
  relatedToolTitle: string;
  relatedToolRoute: string;
  relatedToolAvailability?: 'Active' | 'Planned';
  relatedToolNote: string;
  introduction: string;
  technicalDefinition: string;
  exampleHeading: string;
  exampleDetail: string;
  workedExample: string;
  vlsiApplications: string[];
  formulas: Array<{ label: string; formula: string; meaning: string }>;
  advantages: string[];
  limitations: string[];
  demoSteps: string[];
  demoSnippet?: string;
  checks: LessonKnowledgeCheck[];
}

function buildLesson(t: TopicSeedInput): LearningLessonSeed {
  return {
    lessonKey: t.lessonKey,
    pathSlug: t.pathSlug,
    orderIndex: t.orderIndex,
    title: t.title,
    estimatedMinutes: t.estimatedMinutes,
    relatedToolRoute: t.relatedToolRoute,
    content: {
      introduction: t.introduction,
      technicalDefinition: t.technicalDefinition,
      explanationWithExamples: [
        {
          heading: t.exampleHeading,
          detail: t.exampleDetail,
          workedExample: t.workedExample,
        },
      ],
      diagramKey: t.diagramKey,
      diagramCaption: `${t.title} — conceptual hardware signal flow and silicon architecture view.`,
      vlsiApplications: t.vlsiApplications,
      importantFormulas: t.formulas,
      advantages: t.advantages,
      limitations: t.limitations,
      practicalDemo: {
        title: `Hands-on Lab Walkthrough: ${t.title}`,
        steps: t.demoSteps,
        snippet: t.demoSnippet,
      },
      relatedLab: {
        title: t.relatedToolTitle,
        route: t.relatedToolRoute,
        availability: t.relatedToolAvailability ?? 'Active',
        note: t.relatedToolNote,
      },
      knowledgeChecks: t.checks,
    },
  };
}

export const LMS_LEARNING_PATHS: LearningPathSeed[] = [
  {
    slug: 'digital-electronics',
    title: 'Path 1: Digital Electronics',
    description:
      'Master binary representation, combinational and sequential logic design, Boolean simplification, and K-map minimization before writing RTL.',
    objectives: [
      'Convert seamlessly between binary, hexadecimal, and two’s-complement representations.',
      'Construct and validate combinational logic circuits from truth tables and Boolean equations.',
      'Minimize multi-variable logic functions using Boolean laws and Karnaugh maps.',
      'Analyze edge-triggered flip-flops, registers, and synchronous binary counters.',
    ],
    prerequisites: ['Basic algebra and introductory electrical concepts'],
    estimatedMinutes: 210,
    orderIndex: 1,
  },
  {
    slug: 'verilog-hdl',
    title: 'Path 2: Verilog HDL',
    description:
      'Write clean, synthesizable Verilog-2001/SystemVerilog modules, distinguish blocking vs non-blocking assignments, and author self-checking testbenches.',
    objectives: [
      'Structure hierarchical modules with explicit port directions and bit-widths.',
      'Select between continuous assign statements and clocked/combinational always blocks.',
      'Prevent unintended latches and simulation-synthesis mismatches.',
      'Develop deterministic self-checking testbenches with waveform capture.',
    ],
    prerequisites: ['Path 1: Digital Electronics'],
    estimatedMinutes: 300,
    orderIndex: 2,
  },
  {
    slug: 'rtl-design-verification',
    title: 'Path 3: RTL Design and Verification',
    description:
      'Translate hardware specifications into cycle-accurate RTL, inspect structural schematics, debug waveforms, and verify corner cases.',
    objectives: [
      'Interpret RTL schematics and map structural blocks back to source lines.',
      'Execute functional simulations and diagnose setup, reset, and FSM transitions.',
      'Analyze VCD waveforms and bus radix transitions to isolate logic defects.',
      'Apply assertion-driven and directed verification workflows.',
    ],
    prerequisites: ['Path 2: Verilog HDL'],
    estimatedMinutes: 240,
    orderIndex: 3,
  },
  {
    slug: 'synthesis-ppa',
    title: 'Path 4: Synthesis and PPA',
    description:
      'Transform RTL into technology-mapped standard-cell netlists and evaluate Power, Performance, and Area (PPA) trade-offs.',
    objectives: [
      'Understand RTL elaboration, logic optimization, and standard-cell technology mapping.',
      'Read gate-level netlists and cell area/count reports.',
      'Compute static timing paths, slack, and maximum clock frequency.',
      'Balance dynamic/leakage power, timing closure, and silicon area.',
    ],
    prerequisites: ['Path 3: RTL Design and Verification'],
    estimatedMinutes: 245,
    orderIndex: 4,
  },
  {
    slug: 'physical-design',
    title: 'Path 5: Physical Design',
    description:
      'Follow the RTL-to-GDSII physical implementation flow from die floorplanning and placement through CTS, routing, physical verification, and tapeout.',
    objectives: [
      'Configure die area, core utilization, and I/O pin placement during floorplanning.',
      'Analyze global and detailed standard-cell placement and wirelength trade-offs.',
      'Understand clock tree synthesis, skew, insertion delay, and multi-layer metal routing.',
      'Verify physical layouts using DRC, LVS, and antenna checks before GDSII/OASIS stream-out.',
    ],
    prerequisites: ['Path 4: Synthesis and PPA'],
    estimatedMinutes: 240,
    orderIndex: 5,
  },
  {
    slug: 'design-for-testability',
    title: 'Path 6: Design for Testability',
    description:
      'Ensure manufactured silicon can be tested economically using fault models, scan chains, ATPG, LBIST/MBIST, and fault coverage analysis.',
    objectives: [
      'Model manufacturing defects with stuck-at, transition, and memory fault abstractions.',
      'Insert scan flip-flops and stitch scan chains with controllability/observability analysis.',
      'Evaluate ATPG test vectors, LFSR/MISR BIST architectures, and March memory algorithms.',
      'Interpret fault coverage, test escape risk, and area/timing overhead.',
    ],
    prerequisites: ['Path 4: Synthesis and PPA'],
    estimatedMinutes: 245,
    orderIndex: 6,
  },
];

export const LMS_LESSONS: LearningLessonSeed[] = [
  // ================= PATH 1: DIGITAL ELECTRONICS =================
  buildLesson({
    lessonKey: 'de-number-systems',
    pathSlug: 'digital-electronics',
    orderIndex: 1,
    title: 'Number Systems & Binary Representation',
    estimatedMinutes: 25,
    diagramKey: 'number-systems',
    relatedToolTitle: 'Digital Logic Simulator',
    relatedToolRoute: '/digital-logic-lab',
    relatedToolNote: 'Inspect binary switch weights and logic levels interactively.',
    introduction:
      'Digital VLSI systems encode every instruction, memory address, and sensor sample as voltages representing binary digits (bits). Understanding positional bases and signed encodings is essential before designing arithmetic datapaths.',
    technicalDefinition:
      'A positional radix-r number system expresses a value as the weighted sum of digits multiplied by powers of r. In digital hardware, radix-2 (binary) aligns directly with two stable CMOS voltage rails (GND = 0, VDD = 1), while radix-16 (hexadecimal) groups 4 bits per symbol for compact engineering notation.',
    exampleHeading: 'Two’s Complement Signed Representation',
    exampleDetail:
      'Modern ALUs encode signed integers in two’s complement so addition and subtraction share a single binary adder without separate sign-magnitude correction logic.',
    workedExample:
      'Represent -6 in 4-bit two’s complement:\n1. +6 in 4-bit binary = 0110\n2. Invert all bits (1’s complement) = 1001\n3. Add 1 = 1010 (weight check: -8 + 0 + 2 + 0 = -6).',
    vlsiApplications: [
      'Fixed-point DSP accumulators and ALU datapaths',
      'Memory address decoding in hexadecimal bus maps',
      'Gray-code counters for safe clock-domain crossing (CDC) FIFO pointers',
    ],
    formulas: [
      { label: 'Unsigned Range (N bits)', formula: '0 to (2^N - 1)', meaning: 'Total representable non-negative integers.' },
      { label: 'Two’s Complement Range', formula: '-2^(N-1) to +(2^(N-1) - 1)', meaning: 'Asymmetric signed range with a single zero.' },
      { label: 'Binary-to-Gray', formula: 'G = B ^ (B >> 1)', meaning: 'Ensures only 1 bit toggles per adjacent count.' },
    ],
    advantages: [
      'High noise margin between rail-to-rail CMOS logic 0 and logic 1.',
      'Unified hardware adder/subtractor under two’s complement arithmetic.',
    ],
    limitations: [
      'Fixed bit-width causes overflow when results exceed representable bounds.',
      'Floating-point real numbers require dedicated IEEE-754 exponent/mantissa hardware.',
    ],
    demoSteps: [
      'Open the Digital Logic Simulator and place 4 input switches labeled B3..B0.',
      'Toggle B3=1, B2=0, B1=1, B0=0 and verify the hex value 0xA (unsigned 10, signed -6).',
      'Observe how a single bit flip in B3 shifts the value by 8.',
    ],
    demoSnippet: 'wire [3:0] unsigned_val = 4\'b1010; // 10 decimal, 0xA\nwire signed [3:0] signed_val = -4\'sd6; // 4\'b1010',
    checks: [
      {
        id: 'de-ns-1',
        question: 'What is the 4-bit two’s complement representation of -5?',
        options: ['1011', '1101', '1010', '0101'],
        correctIndex: 0,
        explanation: '+5 is 0101; invert to 1010 and add 1 to obtain 1011 (-8 + 2 + 1 = -5).',
      },
      {
        id: 'de-ns-2',
        question: 'Why are Gray codes preferred for asynchronous FIFO pointers?',
        options: [
          'They require fewer flip-flops',
          'Only one bit changes between consecutive counts, preventing multi-bit CDC skew errors',
          'They multiply faster than binary',
          'They eliminate metastability completely',
        ],
        correctIndex: 1,
        explanation: 'Single-bit transitions prevent sampling an invalid intermediate bus state across clock domains.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'de-logic-gates',
    pathSlug: 'digital-electronics',
    orderIndex: 2,
    title: 'Logic Gates & Universal Gate Realization',
    estimatedMinutes: 30,
    diagramKey: 'logic-gates',
    relatedToolTitle: 'Digital Logic Simulator',
    relatedToolRoute: '/digital-logic-lab',
    relatedToolNote: 'Wire AND, OR, NOT, NAND, NOR, XOR, and XNOR gates with live truth tables.',
    introduction:
      'Every digital integrated circuit—from a simple sensor controller to a billion-transistor GPU—is physically built from standard-cell logic gates implemented with CMOS transistors.',
    technicalDefinition:
      'A logic gate is an elementary Boolean operator that maps one or more binary inputs to a deterministic binary output according to its truth table. NAND and NOR are functionally complete (universal) gates capable of realizing any Boolean function.',
    exampleHeading: 'CMOS Preference for Inverting Gates (NAND / NOR)',
    exampleDetail:
      'Static CMOS pull-up PMOS and pull-down NMOS networks naturally invert their output. A 2-input NAND gate needs only 4 transistors, whereas an AND gate requires a NAND followed by an inverter (6 transistors).',
    workedExample:
      'Implementing NOT and AND using only NAND:\n- NOT(A) = NAND(A, A)\n- AND(A, B) = NAND(NAND(A, B), NAND(A, B))',
    vlsiApplications: [
      'Standard-cell libraries (NAND2, NOR2, INV, AOI21, OAI21)',
      'Parity generators and comparators using XOR/XNOR trees',
      'Clock gating enable logic and reset synchronization',
    ],
    formulas: [
      { label: 'NAND Function', formula: 'Y = (A · B)\'', meaning: 'Output is 0 only when both inputs are 1.' },
      { label: 'XOR Function', formula: 'Y = A·B\' + A\'·B', meaning: 'Output is 1 when inputs differ.' },
    ],
    advantages: [
      'NAND/NOR cells minimize transistor count and propagation delay in CMOS.',
      'Modular truth-table abstraction enables automated synthesis and verification.',
    ],
    limitations: [
      'High fan-in gates (>4 inputs) suffer from tall series transistor stacks and slow switching.',
      'Unbalanced path delays across gates can create combinational glitches.',
    ],
    demoSteps: [
      'Open the Digital Logic Simulator and place two inputs A, B and a NAND gate.',
      'Feed the NAND output into a second NAND gate with tied inputs to build an AND gate.',
      'Generate the automated Truth Table and verify Y = A · B across all 4 input rows.',
    ],
    checks: [
      {
        id: 'de-lg-1',
        question: 'Which pair of logic gates are each functionally complete (universal) on their own?',
        options: ['AND and OR', 'NAND and NOR', 'XOR and XNOR', 'OR and XOR'],
        correctIndex: 1,
        explanation: 'Both NAND and NOR can construct NOT, AND, and OR, making them universal.',
      },
      {
        id: 'de-lg-2',
        question: 'How many MOSFETs are required for a standard static CMOS 2-input NAND gate?',
        options: ['2', '4', '6', '8'],
        correctIndex: 1,
        explanation: 'Two PMOS transistors in parallel (pull-up) and two NMOS in series (pull-down) = 4 transistors.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'de-boolean-algebra',
    pathSlug: 'digital-electronics',
    orderIndex: 3,
    title: 'Boolean Algebra & Logic Simplification',
    estimatedMinutes: 30,
    diagramKey: 'boolean-kmap',
    relatedToolTitle: 'Boolean Algebra & K-Map Lab',
    relatedToolRoute: '/learn/boolean-algebra',
    relatedToolNote: 'Verify algebraic simplifications and De Morgan transformations.',
    introduction:
      'Unoptimized Boolean equations translate directly into excess standard cells, higher capacitance, longer critical paths, and wasted silicon area.',
    technicalDefinition:
      'Boolean algebra is an algebraic system over the binary set {0, 1} governed by identity, complement, distributive, absorption, and De Morgan laws used to prove equivalence and reduce literal count.',
    exampleHeading: 'Applying Absorption and De Morgan’s Theorem',
    exampleDetail:
      'De Morgan’s laws let synthesis tools push bubbles through gates to convert AND-OR networks into faster, smaller NAND-NAND or NOR-NOR topologies.',
    workedExample:
      'Simplify F = A·B + A·B\' + A\'·B:\n1. Factor A from first two terms: A(B + B\') + A\'·B = A + A\'·B\n2. Apply absorption (A + A\'·B = A + B): F = A + B (reduced from 6 literals to 2).',
    vlsiApplications: [
      'Technology-independent logic optimization in RTL synthesis (e.g., ABC in Yosys)',
      'Formal equivalence checking between RTL and synthesized gate-level netlists',
      'Control-unit decode minimization in microprocessors',
    ],
    formulas: [
      { label: 'De Morgan 1', formula: '(A · B)\' = A\' + B\'', meaning: 'NAND equals bubbled-input OR.' },
      { label: 'De Morgan 2', formula: '(A + B)\' = A\' · B\'', meaning: 'NOR equals bubbled-input AND.' },
      { label: 'Consensus Law', formula: 'A·B + A\'·C + B·C = A·B + A\'·C', meaning: 'Eliminates redundant consensus terms (or keeps them to remove static-1 hazards).' },
    ],
    advantages: [
      'Directly reduces gate area, fanout loading, and dynamic switching power.',
      'Provides exact mathematical proof of functional equivalence.',
    ],
    limitations: [
      'Manual algebraic reduction becomes error-prone beyond 4 variables.',
      'Removing consensus terms can expose static combinational hazards in asynchronous paths.',
    ],
    demoSteps: [
      'Launch the Boolean Algebra & K-Map Lab.',
      'Enter F(A,B,C) = A\'B\'C + A\'BC + AB\'C + ABC and observe the simplified output F = C.',
      'Inspect the truth-table equivalence before and after simplification.',
    ],
    checks: [
      {
        id: 'de-ba-1',
        question: 'What is the simplified form of A + A\'·B?',
        options: ['A · B', 'A + B', 'B', 'A\' + B'],
        correctIndex: 1,
        explanation: 'By the absorption theorem: A + A\'B = (A + A\')(A + B) = 1 · (A + B) = A + B.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'de-karnaugh-maps',
    pathSlug: 'digital-electronics',
    orderIndex: 4,
    title: 'Karnaugh Maps & Don’t-Care Optimization',
    estimatedMinutes: 30,
    diagramKey: 'boolean-kmap',
    relatedToolTitle: 'Boolean Algebra & K-Map Lab',
    relatedToolRoute: '/learn/boolean-algebra',
    relatedToolNote: 'Group minterms and don’t-care cells interactively on 2–4 variable K-maps.',
    introduction:
      'Karnaugh maps organize truth-table minterms in Gray-code adjacency so engineers can visually identify minimum Sum-of-Products (SOP) and Product-of-Sums (POS) covers.',
    technicalDefinition:
      'A Karnaugh map (K-map) is a two-dimensional toroidal grid where adjacent cells differ in exactly one input variable. Power-of-two rectangles of 1s (and optional don’t-care X cells) yield prime implicants with minimal literals.',
    exampleHeading: 'Exploiting Don’t-Care Conditions in BCD Decoders',
    exampleDetail:
      'Binary-Coded Decimal (BCD) uses codes 0000–1001; inputs 1010–1111 never occur in valid BCD and are marked X (don’t-care), allowing larger K-map groupings and smaller circuits.',
    workedExample:
      'For F(A,B,C,D) = Σm(0,2,8,10) + d(4,6):\nGrouping the four corners m0, m2, m8, m10 eliminates A and C, giving B\'·D\' directly.',
    vlsiApplications: [
      'Seven-segment and opcode decoder minimization',
      'Hazard-free next-state logic for small FSM controllers',
      'Teaching Quine-McCluskey and Espresso heuristic foundations used in EDA tools',
    ],
    formulas: [
      { label: 'Group Elimination Rule', formula: 'Group of 2^k cells removes k literals', meaning: 'Larger valid power-of-two groups yield simpler product terms.' },
    ],
    advantages: [
      'Visualizes wrap-around adjacency and essential prime implicants immediately.',
      'Incorporates don’t-care states cleanly to shrink gate counts.',
    ],
    limitations: [
      'Impractical above 5 variables; EDA synthesis relies on Espresso/ABC algorithms instead.',
    ],
    demoSteps: [
      'Open the Boolean Algebra & K-Map Lab and select a 4-variable map.',
      'Toggle minterms 0, 2, 8, 10 to 1 and observe the wrap-around corner group B\'D\'.',
      'Compare literal counts with and without don’t-care cells.',
    ],
    checks: [
      {
        id: 'de-km-1',
        question: 'In a 4-variable K-map, a valid group of 8 adjacent 1s produces a product term with how many literals?',
        options: ['1 literal', '2 literals', '3 literals', '4 literals'],
        correctIndex: 0,
        explanation: '8 = 2^3 eliminates 3 variables out of 4, leaving 1 literal.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'de-combinational-circuits',
    pathSlug: 'digital-electronics',
    orderIndex: 5,
    title: 'Combinational Circuits (Adders, Muxes, Decoders)',
    estimatedMinutes: 35,
    diagramKey: 'combinational',
    relatedToolTitle: 'Digital Logic Simulator',
    relatedToolRoute: '/digital-logic-lab',
    relatedToolNote: 'Construct and evaluate Half Adders, Full Adders, and Multiplexers.',
    introduction:
      'Combinational building blocks—adders, multiplexers, decoders, and encoders—form the entire arithmetic and routing fabric of modern datapaths.',
    technicalDefinition:
      'A combinational logic circuit has outputs that depend solely on its current input values, with no internal memory elements or feedback loops.',
    exampleHeading: 'Half Adder vs Full Adder Carry Chain',
    exampleDetail:
      'A Half Adder computes Sum = A ⊕ B and Carry = A · B. Chaining N Full Adders propagates Cin to Cout to form an N-bit Ripple Carry Adder.',
    workedExample:
      'Full Adder equations:\nSum = A ⊕ B ⊕ Cin\nCout = (A · B) + (Cin · (A ⊕ B))',
    vlsiApplications: [
      'ALU arithmetic cores (ripple-carry, carry-lookahead, Kogge-Stone adders)',
      'Crossbar bus steering via 2:1 and 4:1 multiplexers',
      'SRAM row/column wordline decoders',
    ],
    formulas: [
      { label: '2:1 Mux', formula: 'Y = S\'·D0 + S·D1', meaning: 'Selects D0 when S=0 and D1 when S=1.' },
      { label: 'Ripple Adder Delay', formula: 't_RCA ≈ N · t_carry', meaning: 'Critical delay grows linearly with bit-width N.' },
    ],
    advantages: [
      'Deterministic steady-state response without clock latency.',
      'Composable hierarchical blocks scale cleanly across bit-widths.',
    ],
    limitations: [
      'Long combinational chains limit maximum clock frequency.',
      'Unequal arrival times can produce transient switching glitches that waste dynamic power.',
    ],
    demoSteps: [
      'Open the Digital Logic Simulator and load or wire the Half Adder (XOR + AND).',
      'Verify Sum and Carry for all 4 input combinations (00, 01, 10, 11).',
      'Inspect the generated Boolean expressions and truth table.',
    ],
    checks: [
      {
        id: 'de-cc-1',
        question: 'Which two gates implement a Half Adder for inputs A and B?',
        options: ['XOR for Sum, AND for Carry', 'OR for Sum, AND for Carry', 'XOR for Sum, OR for Carry', 'NAND for Sum, NOR for Carry'],
        correctIndex: 0,
        explanation: 'Half Adder outputs Sum = A ⊕ B and Carry = A · B.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'de-sequential-circuits',
    pathSlug: 'digital-electronics',
    orderIndex: 6,
    title: 'Sequential Circuits, Latches & Synchronous State',
    estimatedMinutes: 30,
    diagramKey: 'sequential',
    relatedToolTitle: 'Circuit Design Studio',
    relatedToolRoute: '/circuit-designer',
    relatedToolNote: 'Inspect synchronous state feedback and clock-driven timing.',
    introduction:
      'To execute multi-step protocols, store variables, and pipeline instructions, digital hardware must retain state across clock cycles.',
    technicalDefinition:
      'A sequential circuit produces outputs determined by both present inputs and stored internal state. Synchronous sequential systems sample state transitions on a global clock edge to guarantee deterministic timing.',
    exampleHeading: 'Level-Sensitive Latch vs Edge-Triggered Flip-Flop',
    exampleDetail:
      'A D-latch is transparent throughout the entire active clock phase, creating timing-borrowing and race risks. A master-slave D flip-flop captures data strictly on a rising (or falling) clock edge.',
    workedExample:
      'Synchronous timing budget between two launch/capture flip-flops:\nT_clk >= t_cq + t_comb_max + t_setup - t_skew',
    vlsiApplications: [
      'Pipeline registers separating combinational datapath stages',
      'Finite State Machines (Moore and Mealy protocol controllers)',
      'Register files and shift-register buffers',
    ],
    formulas: [
      { label: 'Setup Constraint', formula: 't_cq + t_comb + t_setup <= T_clk + t_skew', meaning: 'Data must arrive before the next capture clock edge.' },
      { label: 'Hold Constraint', formula: 't_cq_min + t_comb_min >= t_hold + t_skew', meaning: 'New data must not overwrite old data too early (independent of T_clk).' },
    ],
    advantages: [
      'Edge-triggered clocking simplifies static timing analysis across millions of gates.',
      'Enables pipelining to multiply throughput.',
    ],
    limitations: [
      'Clock distribution networks consume significant dynamic power (often 20–40% of chip power).',
      'Hold violations cannot be fixed by slowing down the clock frequency.',
    ],
    demoSteps: [
      'Review the setup and hold inequalities above.',
      'Open the Circuit Design Studio or HDL Studio to simulate a D flip-flop with synchronous reset.',
      'Verify that output Q updates strictly at posedge clk.',
    ],
    checks: [
      {
        id: 'de-sc-1',
        question: 'Can a hold-time violation in silicon be resolved simply by reducing the clock frequency?',
        options: ['Yes, slower clocks always fix hold violations', 'No, hold timing is checked on the same active clock edge and is independent of clock period'],
        correctIndex: 1,
        explanation: 'Hold timing depends on t_cq_min + t_comb_min vs t_hold + t_skew, not on T_clk.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'de-flipflops-counters',
    pathSlug: 'digital-electronics',
    orderIndex: 7,
    title: 'Flip-Flops, Registers & Synchronous Counters',
    estimatedMinutes: 30,
    diagramKey: 'sequential',
    relatedToolTitle: 'Verilog HDL Studio',
    relatedToolRoute: '/hdl-studio',
    relatedToolNote: 'Simulate a 4-bit synchronous counter and inspect clock-aligned transitions.',
    introduction:
      'Flip-flops are the atomic state elements of synchronous VLSI. Arranging them with increment/enable logic yields registers, shift registers, and binary counters.',
    technicalDefinition:
      'A synchronous counter drives every flip-flop from a common clock signal while combinational next-state logic computes the next binary count simultaneously, eliminating cumulative ripple-clock skew.',
    exampleHeading: 'Synchronous vs Asynchronous (Ripple) Counter',
    exampleDetail:
      'In a ripple counter, each bit clocks the next stage, causing output bits to settle at staggered times and producing false intermediate states. A synchronous counter updates all bits on the same clock edge.',
    workedExample:
      '4-bit synchronous up-counter state update:\nalways @(posedge clk) if (rst) count <= 4\'d0; else if (en) count <= count + 4\'d1;',
    vlsiApplications: [
      'Program Counters (PC) in CPU cores',
      'Baud-rate generators and PWM timers in SoC peripherals',
      'FIFO read/write address pointers',
    ],
    formulas: [
      { label: 'Modulus of N-bit Counter', formula: 'Mod = 2^N', meaning: 'Number of distinct states before wrap-around.' },
      { label: 'Output Frequency Division', formula: 'f_MSB = f_clk / 2^N', meaning: 'MSB toggles once every 2^(N-1) cycles.' },
    ],
    advantages: [
      'Glitch-free synchronous bit transitions aligned to one clock edge.',
      'Straightforward STA verification and scan-chain testability.',
    ],
    limitations: [
      'Wide counters (e.g., 32–64 bits) require fast carry chains or segmented prescalers to meet high clock rates.',
    ],
    demoSteps: [
      'Open Verilog HDL Studio and inspect a 4-bit up-counter module.',
      'Run simulation and verify count increments 0 -> 1 -> ... -> 15 -> 0 on posedge clk.',
      'Assert reset mid-simulation and confirm deterministic recovery to 4\'d0.',
    ],
    checks: [
      {
        id: 'de-fc-1',
        question: 'How many unique states does a 4-bit binary counter have?',
        options: ['4', '8', '16', '32'],
        correctIndex: 2,
        explanation: '2^4 = 16 states (0 through 15).',
      },
    ],
  }),

  // ================= PATH 2: VERILOG HDL =================
  buildLesson({
    lessonKey: 'vh-hdl-intro',
    pathSlug: 'verilog-hdl',
    orderIndex: 1,
    title: 'Introduction to Hardware Description Languages',
    estimatedMinutes: 25,
    diagramKey: 'verilog-rtl',
    relatedToolTitle: 'Verilog HDL Studio',
    relatedToolRoute: '/hdl-studio',
    relatedToolNote: 'Explore real Verilog modules in the integrated HDL coding workspace.',
    introduction:
      'Unlike software languages that execute sequentially on a CPU, Hardware Description Languages describe concurrent physical hardware structures operating simultaneously in silicon.',
    technicalDefinition:
      'An HDL (such as Verilog IEEE 1364 or SystemVerilog IEEE 1800) models digital circuits at behavioral, Register-Transfer Level (RTL), and gate-level abstractions for both event-driven simulation and automated logic synthesis.',
    exampleHeading: 'Concurrency in Hardware vs Sequential Software',
    exampleDetail:
      'Two separate assign statements or always blocks in a Verilog module represent two physically independent circuits executing in parallel every nanosecond.',
    workedExample:
      'assign sum = a ^ b;\nassign carry = a & b;\n// Both gates evaluate concurrently whenever a or b changes.',
    vlsiApplications: [
      'ASIC and FPGA RTL capture for SoCs, accelerators, and networking switches',
      'Cycle-accurate testbench stimulus and self-checking verification environments',
    ],
    formulas: [
      { label: 'RTL Abstraction', formula: 'State (Registers) + Combinational Next-State Logic', meaning: 'Describes data transfers between registers on each clock edge.' },
    ],
    advantages: [
      'Technology-independent RTL can target FPGA LUTs or 5nm ASIC standard cells.',
      'Supports parameterized, reusable hardware IP blocks.',
    ],
    limitations: [
      'Not all valid simulation constructs (e.g., #delays, initial blocks, real division) are synthesizable into gates.',
    ],
    demoSteps: [
      'Open Verilog HDL Studio.',
      'Compare a synthesizable design module (design.v) with a non-synthesizable testbench (tb.v).',
      'Notice how #10 delays belong strictly in testbenches, never in synthesizable RTL.',
    ],
    checks: [
      {
        id: 'vh-in-1',
        question: 'Which Verilog construct is intended ONLY for simulation testbenches and ignored or rejected during ASIC synthesis?',
        options: ['always @(posedge clk)', 'assign y = a & b;', '#10 time delays inside initial blocks', 'parameter WIDTH = 8'],
        correctIndex: 2,
        explanation: 'Absolute #time delays cannot be synthesized into deterministic standard-cell logic.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'vh-syntax',
    pathSlug: 'verilog-hdl',
    orderIndex: 2,
    title: 'Verilog Syntax, Lexical Rules & Number Literals',
    estimatedMinutes: 25,
    diagramKey: 'verilog-rtl',
    relatedToolTitle: 'Verilog HDL Studio',
    relatedToolRoute: '/hdl-studio',
    relatedToolNote: 'Test Verilog syntax diagnostics directly with the Stage 6.3 compiler.',
    introduction:
      'Explicit bit-widths and radix formatting prevent subtle truncation bugs and sign-extension errors in hardware designs.',
    technicalDefinition:
      'Verilog number literals follow the syntax <size>\'<base><value>, supporting four logic values: 0 (low), 1 (high), x (unknown), and z (high-impedance).',
    exampleHeading: 'Sized vs Unsized Literals',
    exampleDetail:
      'An unsized decimal integer defaults to 32 bits, which can cause width-mismatch warnings or unintended carry-bit expansion in expressions.',
    workedExample:
      '8\'hA5   // 8-bit hexadecimal (1010_0101)\n4\'b10x1 // 4-bit binary with unknown bit 1\n1\'bz    // 1-bit tri-state high-impedance',
    vlsiApplications: [
      'Bit-exact bus masks, control registers, and memory initialization',
      'Detecting uninitialized flip-flops via X-propagation during RTL simulation',
    ],
    formulas: [
      { label: 'Sized Literal Grammar', formula: '<bit_width>\'<b|o|d|h><digits>', meaning: 'Explicitly locks vector width for synthesis.' },
    ],
    advantages: [
      '4-state logic (0, 1, X, Z) exposes reset bugs and bus contention early.',
      'Underscore separators (32\'hDEAD_BEEF) improve code readability.',
    ],
    limitations: [
      'Mixing signed and unsigned operands in one expression silently converts the expression to unsigned unless explicitly cast.',
    ],
    demoSteps: [
      'Open Verilog HDL Studio and declare 4-bit and 8-bit sized literals.',
      'Introduce an intentional missing semicolon and run Compile to inspect real compiler line diagnostics.',
    ],
    checks: [
      {
        id: 'vh-sy-1',
        question: 'What does the Verilog literal 8\'h0F represent in binary?',
        options: ['0000_1111', '1111_0000', '0000_0111', '1010_1111'],
        correctIndex: 0,
        explanation: 'Hex 0 is 0000 and hex F is 1111, giving 8\'b0000_1111.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'vh-data-types',
    pathSlug: 'verilog-hdl',
    orderIndex: 3,
    title: 'Data Types: wire, reg, Vectors & Arrays',
    estimatedMinutes: 30,
    diagramKey: 'verilog-rtl',
    relatedToolTitle: 'Verilog HDL Studio',
    relatedToolRoute: '/hdl-studio',
    relatedToolNote: 'Inspect wire and reg declarations in combinational and sequential RTL.',
    introduction:
      'One of the most common student misconceptions is assuming a Verilog reg always synthesizes to a flip-flop. Its actual hardware meaning depends on the always block sensitivity list.',
    technicalDefinition:
      'A wire (net) models a physical electrical connection driven continuously by assign statements or module outputs. A reg (variable) stores a value between procedural assignments inside always/initial blocks and synthesizes to either combinational logic or flip-flops depending on clocking.',
    exampleHeading: 'Packed Vectors vs Unpacked Memory Arrays',
    exampleDetail:
      'reg [7:0] mem [0:15]; defines a 16-entry memory array where each entry is an 8-bit vector.',
    workedExample:
      'wire [3:0] bus_a;          // 4-bit net\nreg  [7:0] acc;            // 8-bit procedural variable\nreg  [7:0] fifo [0:7];     // 8x8 memory array',
    vlsiApplications: [
      'Register files, FIFO buffers, and lookup tables',
      'Hierarchical interconnect buses between IP cores',
    ],
    formulas: [
      { label: 'Vector Width', formula: 'width = MSB - LSB + 1', meaning: '[7:0] declares 8 bits indexed 7 down to 0.' },
    ],
    advantages: [
      'Clear separation between structural connectivity (wire) and procedural storage (reg).',
    ],
    limitations: [
      'Driving a wire from an always block or assigning a reg with assign causes compilation errors.',
    ],
    demoSteps: [
      'Declare a combinational reg inside always @(*) and a sequential reg inside always @(posedge clk).',
      'Inspect the RTL Viewer to confirm that always @(*) synthesizes to pure gates, not flip-flops.',
    ],
    checks: [
      {
        id: 'vh-dt-1',
        question: 'Does a signal declared as "reg" inside an always @(*) block with all branches assigned synthesize to a flip-flop?',
        options: ['Yes, every reg is a flip-flop', 'No, it synthesizes to pure combinational logic'],
        correctIndex: 1,
        explanation: 'A reg inside a complete always @(*) block is a procedural variable that synthesizes to combinational gates.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'vh-operators',
    pathSlug: 'verilog-hdl',
    orderIndex: 4,
    title: 'Operators: Bitwise, Logical, Reduction & Concatenation',
    estimatedMinutes: 30,
    diagramKey: 'verilog-rtl',
    relatedToolTitle: 'Verilog HDL Studio',
    relatedToolRoute: '/hdl-studio',
    relatedToolNote: 'Experiment with bitwise vs logical operators and concatenation.',
    introduction:
      'Confusing bitwise (&, |, ~) with logical (&&, ||, !) operators is a frequent source of silent hardware bugs.',
    technicalDefinition:
      'Bitwise operators act independently on each bit position of N-bit vectors, logical operators evaluate whole operands to a 1-bit truth value, reduction operators collapse a single vector to 1 bit (e.g., ^bus for parity), and concatenation {a, b} packs wires into wider buses.',
    exampleHeading: 'Carry-Out Extraction via Concatenation',
    exampleDetail:
      'Assigning {cout, sum} = a + b + cin; cleanly captures the N+1 bit arithmetic result without losing the carry bit.',
    workedExample:
      'wire [3:0] a = 4\'b1010, b = 4\'b0101;\n// a & b  == 4\'b0000 (bitwise)\n// a && b == 1\'b1    (logical: both non-zero)\n// ^a     == 1\'b0    (even parity reduction XOR)',
    vlsiApplications: [
      'Parity and ECC syndrome calculation with reduction XOR (^)',
      'Barrel shifters and bit-field extraction with concatenation and replication',
    ],
    formulas: [
      { label: 'Sign Extension', formula: '{{4{in[3]}}, in}', meaning: 'Replicates the MSB sign bit 4 times to widen a 4-bit signed number to 8 bits.' },
    ],
    advantages: [
      'Concise single-line hardware idioms map cleanly to optimal gate trees.',
    ],
    limitations: [
      'Case equality (===) checks X/Z bits in simulation but is not synthesizable into standard gates.',
    ],
    demoSteps: [
      'Write a 4-bit adder using {cout, sum} = a + b + cin; in Verilog HDL Studio.',
      'Add an even-parity output assign parity = ^sum; and inspect the resulting RTL.',
    ],
    checks: [
      {
        id: 'vh-op-1',
        question: 'What is the result of reduction XOR (^4\'b1011)?',
        options: ['1\'b0', '1\'b1', '4\'b0100', '1\'bx'],
        correctIndex: 1,
        explanation: '1 ^ 0 ^ 1 ^ 1 = 1 (odd number of 1s yields 1).',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'vh-modules-ports',
    pathSlug: 'verilog-hdl',
    orderIndex: 5,
    title: 'Modules, Ports & Hierarchical Instantiation',
    estimatedMinutes: 30,
    diagramKey: 'verilog-rtl',
    relatedToolTitle: 'RTL Schematic Viewer',
    relatedToolRoute: '/rtl-visualization',
    relatedToolNote: 'Visualize hierarchical module ports and interconnections.',
    introduction:
      'Complex SoCs contain thousands of submodules. Clean hierarchical instantiation with named port connections keeps large designs maintainable and bug-free.',
    technicalDefinition:
      'A Verilog module encapsulates ports (input, output, inout), parameters, internal nets, and child instances. Named port mapping (.port(signal)) binds parent signals to child ports independent of declaration order.',
    exampleHeading: 'Building a 2-bit Adder from Full Adder Instances',
    exampleDetail:
      'Always use named port connections (.a(x), .b(y)) rather than positional connections so port reordering never silently swaps wires.',
    workedExample:
      'full_adder u_fa0 (.a(a[0]), .b(b[0]), .cin(cin), .sum(sum[0]), .cout(c0));\nfull_adder u_fa1 (.a(a[1]), .b(b[1]), .cin(c0),  .sum(sum[1]), .cout(cout));',
    vlsiApplications: [
      'IP reuse across CPU, DMA, UART, and SPI subsystems',
      'Parameterized width scaling via #( .WIDTH(16) ) overrides',
    ],
    formulas: [
      { label: 'Named Port Binding', formula: 'child #(.P(val)) u_inst (.port(net));', meaning: 'Order-independent structural instantiation.' },
    ],
    advantages: [
      'Enables team-based modular design and isolated unit verification.',
    ],
    limitations: [
      'Floating unconnected inputs can synthesize to tied-low constants or cause X-propagation in simulation.',
    ],
    demoSteps: [
      'Create a top module instantiating two half_adder modules to form a full_adder.',
      'Open the RTL Viewer to inspect the hierarchical block diagram and internal carry wire.',
    ],
    checks: [
      {
        id: 'vh-mp-1',
        question: 'Why are named port connections (.a(sig_a)) preferred over positional port connections in production RTL?',
        options: [
          'They run faster in silicon',
          'They prevent silent wiring bugs when a module’s port order changes',
          'Positional ports cannot connect buses',
          'Synthesis tools reject positional ports',
        ],
        correctIndex: 1,
        explanation: 'Named mapping explicitly binds each port by identifier, preventing silent swaps.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'vh-continuous-assign',
    pathSlug: 'verilog-hdl',
    orderIndex: 6,
    title: 'Continuous Assignments & Dataflow Modeling',
    estimatedMinutes: 25,
    diagramKey: 'combinational',
    relatedToolTitle: 'Verilog HDL Studio',
    relatedToolRoute: '/hdl-studio',
    relatedToolNote: 'Model multiplexers and comparators concisely with assign.',
    introduction:
      'Dataflow modeling expresses combinational equations directly onto wire nets using continuous assign statements.',
    technicalDefinition:
      'An assign statement establishes a permanent combinational driver onto a net; whenever any right-hand-side signal changes, the left-hand-side net recomputes immediately.',
    exampleHeading: 'Ternary Multiplexer Dataflow',
    exampleDetail:
      'Nested ternary operators (sel ? d1 : d0) infer clean multiplexer trees.',
    workedExample:
      'assign y = (sel == 2\'b00) ? d0 :\n           (sel == 2\'b01) ? d1 :\n           (sel == 2\'b10) ? d2 : d3;',
    vlsiApplications: [
      'Bus steering muxes, address comparators, and glue logic',
      'Status flag computation (zero, negative, overflow)',
    ],
    formulas: [
      { label: 'Continuous Driver', formula: 'assign net = expr;', meaning: 'Evaluates concurrently on any RHS transition.' },
    ],
    advantages: [
      'Impossible to infer accidental latches because assign drives every input combination.',
    ],
    limitations: [
      'Deeply nested ternary expressions reduce readability compared to case blocks.',
    ],
    demoSteps: [
      'Write a 4:1 multiplexer using assign in Verilog HDL Studio.',
      'Inspect the RTL schematic to verify the inferred mux structure.',
    ],
    checks: [
      {
        id: 'vh-ca-1',
        question: 'Which statement type can NEVER infer an unintended latch?',
        options: ['Incomplete if inside always @(*)', 'Continuous assign statement', 'always @(posedge clk) without reset', 'Incomplete case without default'],
        correctIndex: 1,
        explanation: 'Continuous assign statements always define a combinational output for all inputs.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'vh-procedural-blocks',
    pathSlug: 'verilog-hdl',
    orderIndex: 7,
    title: 'Procedural Blocks: Blocking (=) vs Non-Blocking (<=)',
    estimatedMinutes: 35,
    diagramKey: 'verilog-rtl',
    relatedToolTitle: 'HDL Debugger',
    relatedToolRoute: '/debug/hdl-debugger',
    relatedToolNote: 'Step through procedural execution and observe NBA delta-cycle updates.',
    introduction:
      'Choosing correctly between blocking (=) and non-blocking (<=) assignments is the single most important coding rule in Verilog RTL design.',
    technicalDefinition:
      'Blocking assignment (=) evaluates and updates immediately in program order (used in combinational always @(*) blocks). Non-blocking assignment (<=) schedules all right-hand evaluations before updating left-hand targets at the end of the active simulation delta cycle (used in sequential always @(posedge clk) blocks).',
    exampleHeading: 'Why Shift Registers Break with Blocking Assignments',
    exampleDetail:
      'Writing q1 = d; q2 = q1; inside always @(posedge clk) collapses a 2-stage shift register into a single flip-flop because q2 sees the already-overwritten q1.',
    workedExample:
      '// Correct 2-stage shift register:\nalways @(posedge clk) begin\n  q1 <= d;\n  q2 <= q1;\nend',
    vlsiApplications: [
      'Pipeline register chains, synchronizers, and shift registers',
      'Eliminating simulation race conditions between parallel clocked blocks',
    ],
    formulas: [
      { label: 'Cummings Golden Rule', formula: 'Comb = blocking (=) | Seq = non-blocking (<=)', meaning: 'Prevents simulation-synthesis mismatches.' },
    ],
    advantages: [
      'Non-blocking assignments model physical flip-flop sampling order accurately.',
    ],
    limitations: [
      'Mixing = and <= for the same signal or inside the same always block causes subtle bugs and lint violations.',
    ],
    demoSteps: [
      'Compare a 2-stage shift register written with <= vs = in the HDL Debugger.',
      'Observe the 1-cycle pipeline delay on q2 only when <= is used.',
    ],
    checks: [
      {
        id: 'vh-pb-1',
        question: 'Which assignment operator should be used inside an always @(posedge clk) block modeling flip-flops?',
        options: ['Blocking (=)', 'Non-blocking (<=)', 'Continuous assign', 'Force/release'],
        correctIndex: 1,
        explanation: 'Non-blocking (<=) prevents race conditions across flip-flops sharing the same clock edge.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'vh-combinational-modelling',
    pathSlug: 'verilog-hdl',
    orderIndex: 8,
    title: 'Combinational Modeling & Latch Avoidance',
    estimatedMinutes: 30,
    diagramKey: 'combinational',
    relatedToolTitle: 'RTL Synthesis Studio',
    relatedToolRoute: '/synthesis/rtl-synthesis',
    relatedToolNote: 'Check synthesized cell types to confirm zero unwanted latches.',
    introduction:
      'When a combinational always @(*) block fails to assign an output on every possible branch, synthesis tools insert a level-sensitive latch to preserve the previous value.',
    technicalDefinition:
      'Complete combinational specification requires always @(*) sensitivity plus default assignments at the top of the block or complete if/else and case/default branches.',
    exampleHeading: 'Eliminating Inferred Latches with Top-of-Block Defaults',
    exampleDetail:
      'Assigning default values to every output at the start of always @(*) guarantees no branch leaves a variable unassigned.',
    workedExample:
      'always @(*) begin\n  y = 4\'d0; // default prevents latch\n  case (sel)\n    2\'b00: y = a;\n    2\'b01: y = b;\n    default: y = 4\'d0;\n  endcase\nend',
    vlsiApplications: [
      'ALU operation decoders and priority encoders',
      'FSM next-state and output decode blocks',
    ],
    formulas: [
      { label: 'Latch-Free Guarantee', formula: 'always @(*) + default branch on every output', meaning: 'Every input combination defines a deterministic output.' },
    ],
    advantages: [
      'Clean combinational cones simplify static timing analysis and DFT scan insertion.',
    ],
    limitations: [
      'Priority-encoded if/else-if chains can synthesize deeper logic than parallel case statements.',
    ],
    demoSteps: [
      'Write a 4:1 decoder inside always @(*) with a default clause.',
      'Inspect synthesis output to verify pure combinational gates and zero latches.',
    ],
    checks: [
      {
        id: 'vh-cm-1',
        question: 'What hardware structure is inadvertently synthesized if an if-statement inside always @(*) has no else branch and no default assignment?',
        options: ['D flip-flop', 'Level-sensitive latch', 'Tri-state buffer', 'Clock divider'],
        correctIndex: 1,
        explanation: 'To hold the previous value when the condition is false, synthesis inserts a latch.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'vh-sequential-modelling',
    pathSlug: 'verilog-hdl',
    orderIndex: 9,
    title: 'Sequential Modeling, Resets & Finite State Machines',
    estimatedMinutes: 40,
    diagramKey: 'sequential',
    relatedToolTitle: 'Verilog HDL Studio',
    relatedToolRoute: '/hdl-studio',
    relatedToolNote: 'Build and simulate a clean 2-always-block Moore FSM.',
    introduction:
      'Finite State Machines orchestrate handshakes, bus protocols, memory controllers, and traffic controllers across virtually every digital chip.',
    technicalDefinition:
      'An FSM partitions sequential state storage (always @(posedge clk)) from combinational next-state and output logic (always @(*)). Moore outputs depend solely on current state; Mealy outputs depend on current state and inputs.',
    exampleHeading: 'Two-Always-Block FSM Pattern',
    exampleDetail:
      'Separating the state register from next-state logic makes FSMs easy to read, debug, and synthesize cleanly.',
    workedExample:
      'localparam IDLE = 2\'d0, RUN = 2\'d1, DONE = 2\'d2;\nalways @(posedge clk) state <= rst ? IDLE : next_state;\nalways @(*) begin\n  next_state = state;\n  case (state)\n    IDLE: if (start) next_state = RUN;\n    RUN:  if (fin)   next_state = DONE;\n    DONE: next_state = IDLE;\n    default: next_state = IDLE;\n  endcase\nend',
    vlsiApplications: [
      'UART/SPI/I2C protocol controllers',
      'Cache coherence and memory controller sequencers',
      'BIST test controllers',
    ],
    formulas: [
      { label: 'Binary Encoding', formula: 'ceil(log2(S)) flip-flops', meaning: 'Compact state encoding for S states.' },
      { label: 'One-Hot Encoding', formula: 'S flip-flops (1 bit high)', meaning: 'Faster decode logic for high-speed FPGAs/ASICs.' },
    ],
    advantages: [
      'Deterministic state recovery on reset and clear state-transition diagrams.',
    ],
    limitations: [
      'Mealy outputs can propagate input glitches directly to outputs unless registered.',
    ],
    demoSteps: [
      'Implement a 3-state sequence detector FSM in Verilog HDL Studio.',
      'Simulate transitions across reset and input pulses and verify waveforms.',
    ],
    checks: [
      {
        id: 'vh-sm-1',
        question: 'In a Moore FSM, what do the outputs depend on?',
        options: ['Current state only', 'Current state and current inputs', 'Inputs only', 'Clock frequency'],
        correctIndex: 0,
        explanation: 'Moore machine outputs are a function solely of the present state register.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'vh-testbench-dev',
    pathSlug: 'verilog-hdl',
    orderIndex: 10,
    title: 'Self-Checking Testbench Development',
    estimatedMinutes: 35,
    diagramKey: 'testbench-sim',
    relatedToolTitle: 'Simulation & Testbench Engine',
    relatedToolRoute: '/hdl-studio',
    relatedToolNote: 'Execute real Icarus Verilog testbenches via the Stage 6.3 simulation engine.',
    introduction:
      'Visual waveform inspection does not scale. Professional verification engineers write self-checking testbenches that compare Device-Under-Test (DUT) outputs against a golden reference model automatically.',
    technicalDefinition:
      'A Verilog testbench is a portless top-level module that instantiates the DUT, generates clocks/resets/stimulus vectors, captures VCD dumps ($dumpfile/$dumpvars), checks assertions against expected outputs, and terminates cleanly with $finish.',
    exampleHeading: 'Deterministic PASS/FAIL Self-Checking Task',
    exampleDetail:
      'Tracking an error counter and printing explicit FAIL diagnostics on mismatches allows automated CI and grading pipelines to validate correctness.',
    workedExample:
      'task check(input exp_s, input exp_c);\n  if (sum !== exp_s || carry !== exp_c) begin\n    $display("FAIL a=%b b=%b got=%b%b exp=%b%b", a, b, carry, sum, exp_c, exp_s);\n    errors = errors + 1;\n  end\nendtask',
    vlsiApplications: [
      'Pre-silicon RTL regression suites and directed corner-case tests',
      'Post-synthesis gate-level verification with the exact same testbench',
    ],
    formulas: [
      { label: 'Clock Generator', formula: 'always #5 clk = ~clk;', meaning: 'Generates a 10ns period (100 MHz) clock in simulation.' },
    ],
    advantages: [
      'Catches regressions instantaneously without manual waveform eyeballing.',
    ],
    limitations: [
      'Testbench quality is bounded by stimulus coverage—untested corner cases can still hide bugs.',
    ],
    demoSteps: [
      'Open Verilog HDL Studio and inspect the starter testbench tab.',
      'Notice the $dumpfile("dump.vcd"), $dumpvars(0, tb), stimulus loops, and $finish.',
      'Run Simulate and inspect both console PASS/FAIL output and the Waveform Viewer.',
    ],
    checks: [
      {
        id: 'vh-tb-1',
        question: 'Why should a self-checking testbench use !== instead of != when comparing DUT outputs?',
        options: [
          '!== is faster to synthesize',
          '!== detects X and Z mismatches instead of evaluating to unknown X',
          '!= is illegal in testbenches',
          '!== automatically fixes timing violations',
        ],
        correctIndex: 1,
        explanation: 'With !=, comparing 1\'bx != 1\'b1 evaluates to 1\'bx (false in an if condition), hiding uninitialized bugs!',
      },
    ],
  }),

  // ================= PATH 3: RTL DESIGN & VERIFICATION =================
  buildLesson({
    lessonKey: 'rv-rtl-principles',
    pathSlug: 'rtl-design-verification',
    orderIndex: 1,
    title: 'RTL Design Principles: Datapath & Control Partitioning',
    estimatedMinutes: 35,
    diagramKey: 'verilog-rtl',
    relatedToolTitle: 'Verilog HDL Studio',
    relatedToolRoute: '/hdl-studio',
    relatedToolNote: 'Design clean partitioned datapath + control RTL modules.',
    introduction:
      'Scalable digital architectures separate data-processing blocks (datapath: registers, ALUs, muxes) from decision-making sequencers (control FSMs).',
    technicalDefinition:
      'Register-Transfer Level design specifies how data flows between synchronous registers across combinational operators on every clock cycle, balancing latency, throughput, and hardware resource sharing.',
    exampleHeading: 'Pipelining to Double Clock Frequency',
    exampleDetail:
      'Inserting a pipeline register midway through a 10ns combinational multiplier cuts the critical path to ~5ns, nearly doubling maximum clock frequency at the cost of 1 extra cycle of latency.',
    workedExample:
      '// Stage 1: multiply | Stage 2: accumulate\nalways @(posedge clk) begin\n  prod_r <= a * b;\n  acc_r  <= acc_r + prod_r;\nend',
    vlsiApplications: [
      'Pipelined RISC-V processors and MAC tensor engines',
      'Streaming packet parsers and video codecs',
    ],
    formulas: [
      { label: 'Throughput', formula: '1 result / cycle (steady-state pipeline)', meaning: 'Pipelining boosts throughput even when single-item latency increases.' },
    ],
    advantages: [
      'Clean separation simplifies timing closure and formal verification.',
    ],
    limitations: [
      'Pipelining increases register area, clock power, and control complexity (stalls/flushes).',
    ],
    demoSteps: [
      'Open Verilog HDL Studio and compare a single-cycle vs 2-stage pipelined datapath.',
      'Observe the 1-cycle latency offset in simulation.',
    ],
    checks: [
      {
        id: 'rv-rp-1',
        question: 'What is the primary benefit of inserting a pipeline register into a long combinational critical path?',
        options: ['Reduces total flip-flop count', 'Increases maximum achievable clock frequency and throughput', 'Eliminates reset logic', 'Reduces latency to zero'],
        correctIndex: 1,
        explanation: 'Shortening the worst-case combinational path between registers allows a higher clock frequency.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'rv-rtl-schematic',
    pathSlug: 'rtl-design-verification',
    orderIndex: 2,
    title: 'RTL Schematic Interpretation',
    estimatedMinutes: 35,
    diagramKey: 'verilog-rtl',
    relatedToolTitle: 'RTL Schematic Viewer',
    relatedToolRoute: '/rtl-visualization',
    relatedToolNote: 'Inspect structural muxes, adders, flip-flops, and net fanout interactively.',
    introduction:
      'Reading the elaborated RTL schematic immediately reveals unintended priority chains, redundant muxes, floating nets, and inferred latches before synthesis.',
    technicalDefinition:
      'An RTL schematic is a directed structural netlist of generic primitives (MUX, ADD, CMP, DFF, LUT/gates) extracted directly from Verilog AST/elaboration.',
    exampleHeading: 'Tracing Code to Schematic Primitives',
    exampleDetail:
      'An if-else chain creates cascaded 2:1 multiplexers, whereas a case statement over mutually exclusive keys creates a wide parallel multiplexer with shorter depth.',
    workedExample:
      'always @(posedge clk) q <= en ? d : q;\n// Elaborates to: 2:1 MUX (sel=en, in1=d, in0=q) -> DFF(clk)',
    vlsiApplications: [
      'Early RTL code reviews before spending hours in physical synthesis',
      'Critical-path visual debugging and fanout inspection',
    ],
    formulas: [
      { label: 'Logic Depth', formula: 'Number of combinational levels between DFFs', meaning: 'Directly correlates with critical-path delay.' },
    ],
    advantages: [
      'Exposes structural mistakes visually within seconds.',
    ],
    limitations: [
      'Elaborated RTL schematics show generic primitives before technology mapping and physical wire delays.',
    ],
    demoSteps: [
      'Open the RTL Schematic Viewer with an active design.',
      'Click on a DFF or MUX cell to trace its driving nets and load pins.',
    ],
    checks: [
      {
        id: 'rv-rs-1',
        question: 'What does a feedback mux feeding a DFF input with its own Q output represent?',
        options: ['A combinational loop error', 'A clock-enabled / load-enabled register', 'An asynchronous reset', 'A shift register'],
        correctIndex: 1,
        explanation: 'When enable=0, the mux circulates Q back into D so the register holds its previous value.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'rv-testbench-creation',
    pathSlug: 'rtl-design-verification',
    orderIndex: 3,
    title: 'Structured Testbench Architecture & Stimulus Generation',
    estimatedMinutes: 35,
    diagramKey: 'testbench-sim',
    relatedToolTitle: 'Testbench Verification Lab',
    relatedToolRoute: '/hdl-studio',
    relatedToolAvailability: 'Active',
    relatedToolNote: 'Build stimulus generators and assertions in the integrated Verilog testbench tab.',
    introduction:
      'Robust verification plans test reset recovery, boundary values, back-to-back transactions, and invalid opcodes rather than just a single happy path.',
    technicalDefinition:
      'A structured testbench decomposes verification into Clock/Reset Driver, Stimulus Generator, Reference Model (Scoreboard), and Monitor/Assertion Checker.',
    exampleHeading: 'Boundary & Corner-Case Stimulus',
    exampleDetail:
      'For an N-bit adder or FIFO, bugs overwhelmingly cluster at boundaries: 0 + 0, MAX + 1 (overflow), FIFO empty read, and FIFO full write.',
    workedExample:
      '// Directed boundary tests + pseudo-random stress:\nfor (i = 0; i < 64; i = i + 1) begin\n  a = $random; b = $random; #10;\n  if (sum !== (a + b)) err = err + 1;\nend',
    vlsiApplications: [
      'Block-level IP verification and UVM testbench foundations',
      'Regression testing before RTL freeze',
    ],
    formulas: [
      { label: 'Exhaustive Input Space', formula: '2^(sum of input bits)', meaning: 'Feasible up to ~16 input bits; larger blocks require directed + constrained-random testing.' },
    ],
    advantages: [
      'Catches subtle corner-case logic bugs before costly physical implementation.',
    ],
    limitations: [
      '100% functional simulation coverage still cannot catch physical timing violations without STA/gate-level sim.',
    ],
    demoSteps: [
      'Design a testbench with reset check, boundary cases, and error counter.',
      'Execute simulation and confirm 0 errors across all test vectors.',
    ],
    checks: [
      {
        id: 'rv-tc-1',
        question: 'Which scenario is MOST important to include when testing a synchronous FIFO?',
        options: ['Only writing 1 item and reading it back', 'Writing when full, reading when empty, and simultaneous read/write wrap-around', 'Skipping reset completely', 'Running only 1 clock cycle'],
        correctIndex: 1,
        explanation: 'Full, empty, and simultaneous read/write wrap-around conditions are the primary sources of FIFO pointer bugs.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'rv-functional-simulation',
    pathSlug: 'rtl-design-verification',
    orderIndex: 4,
    title: 'Event-Driven Functional Simulation Mechanics',
    estimatedMinutes: 30,
    diagramKey: 'testbench-sim',
    relatedToolTitle: 'HDL Simulation Engine',
    relatedToolRoute: '/hdl-studio',
    relatedToolNote: 'Compile and execute event-driven simulations with Icarus Verilog (iverilog/vvp).',
    introduction:
      'Understanding how an event-driven simulator schedules active, inactive, and NBA regions demystifies delta cycles and race conditions.',
    technicalDefinition:
      'An event-driven HDL simulator maintains a time-ordered event queue. Within each simulation timestamp, events process through Active (blocking/assign), NBA (non-blocking <= updates), and Postponed ($monitor/$strobe) regions.',
    exampleHeading: 'Why $display and $strobe Show Different Values',
    exampleDetail:
      '$display prints immediately in the Active region (before <= updates take effect), while $strobe prints at the end of the timestamp after all NBA updates settle.',
    workedExample:
      'always @(posedge clk) begin\n  q <= d;\n  $strobe("t=%0t settled q=%b", $time, q);\nend',
    vlsiApplications: [
      'High-speed RTL regression simulation (Icarus Verilog, Verilator, VCS, Xcelium)',
      'Gate-level timing simulation with SDF back-annotation',
    ],
    formulas: [
      { label: 'Event Regions', formula: 'Active -> Inactive -> NBA -> Postponed', meaning: 'Deterministic IEEE 1364/1800 execution order within one timestamp.' },
    ],
    advantages: [
      'Zero-delay RTL simulation runs orders of magnitude faster than SPICE transistor simulation.',
    ],
    limitations: [
      'Zero-delay functional simulation ignores gate propagation delays and setup/hold windows.',
    ],
    demoSteps: [
      'Run a simulation in Verilog HDL Studio and inspect the timestamped console log.',
      'Verify that $strobe reflects updated NBA flip-flop values at each clock edge.',
    ],
    checks: [
      {
        id: 'rv-fs-1',
        question: 'In which Verilog simulation event region do non-blocking assignment (<=) LHS updates execute?',
        options: ['Before Active region', 'NBA (Non-Blocking Assignment) region after Active events', 'Only at $finish', 'At negative clock edges only'],
        correctIndex: 1,
        explanation: 'RHS values are evaluated in Active, and LHS updates occur in the NBA region.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'rv-waveform-analysis',
    pathSlug: 'rtl-design-verification',
    orderIndex: 5,
    title: 'Waveform Analysis & VCD Signal Inspection',
    estimatedMinutes: 35,
    diagramKey: 'testbench-sim',
    relatedToolTitle: 'Waveform Viewer',
    relatedToolRoute: '/simulation/waveform',
    relatedToolNote: 'Inspect real VCD signal traces, zoom cursors, and bus hex/decimal radices.',
    introduction:
      'Value Change Dump (VCD) waveforms provide cycle-by-cycle visibility into every wire, register, and FSM state inside your design.',
    technicalDefinition:
      'A VCD file records hierarchical signal definitions followed by timestamped value transitions. Waveform viewers render 1-bit traces, multi-bit buses in hex/binary/signed radices, and marker delta-time measurements.',
    exampleHeading: 'Spotting Off-by-One Cycle Latency & X-Propagation',
    exampleDetail:
      'Red X-traces immediately point to uninitialized registers missing reset logic; checking signal transitions relative to posedge clk exposes 1-cycle alignment errors.',
    workedExample:
      'Checklist when inspecting a waveform:\n1. Verify clock period and duty cycle.\n2. Confirm reset clears all state registers from X to known 0/IDLE.\n3. Place cursor A on request and cursor B on ack to measure handshake latency.',
    vlsiApplications: [
      'Debugging AXI/UART/SPI handshakes and pipeline stalls',
      'Correlating silicon logic-analyzer captures against RTL simulations',
    ],
    formulas: [
      { label: 'Cursor Latency', formula: 'Cycles = (t_B - t_A) / T_clk', meaning: 'Measures exact transaction latency from waveform cursors.' },
    ],
    advantages: [
      'Visualizes parallel interactions across dozens of signals simultaneously.',
    ],
    limitations: [
      'Full-chip VCD dumps grow huge quickly; real flows restrict dump scope or use compressed formats (FST/FSDB).',
    ],
    demoSteps: [
      'Open the Waveform Viewer from a simulated project.',
      'Switch multi-bit bus radix between Hex, Binary, and Decimal and measure time deltas between cursors.',
    ],
    checks: [
      {
        id: 'rv-wa-1',
        question: 'What does an unknown "X" value on a register waveform right after time 0 typically indicate?',
        options: ['A broken VCD file', 'The register has not been reset or initialized yet', 'A syntax error in Verilog', 'Maximum clock frequency'],
        correctIndex: 1,
        explanation: 'Flip-flops power up in an unknown state (X) until reset or valid data is clocked in.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'rv-debugging',
    pathSlug: 'rtl-design-verification',
    orderIndex: 6,
    title: 'Synchronized RTL, Schematic & Waveform Debugging',
    estimatedMinutes: 35,
    diagramKey: 'testbench-sim',
    relatedToolTitle: 'Synchronized Debugger',
    relatedToolRoute: '/debug/synchronized-view',
    relatedToolNote: 'Cross-probe HDL source lines, RTL schematic blocks, and waveform timestamps together.',
    introduction:
      'Isolating the root cause of a chip failure requires tracing backwards from a failing output cycle to the exact driving flip-flop and source line.',
    technicalDefinition:
      'Synchronized hardware debugging correlates three views—HDL source code, elaborated RTL schematic cone-of-influence, and cycle-accurate waveform values—at a selected timestamp.',
    exampleHeading: 'Back-Tracing an X or Wrong Output',
    exampleDetail:
      'Start at the first cycle where the output diverges from expected behavior, inspect every input feeding that register on the prior clock edge, and follow the fanin cone upstream until you find the faulty expression.',
    workedExample:
      'Root-cause workflow:\nFailing output at t=85ns -> Check driving register at posedge t=80ns -> Inspect mux select line -> Discover missing else condition in FSM line 42.',
    vlsiApplications: [
      'Post-simulation bug triage in ASIC/FPGA design teams',
      'Verifying fix impact without breaking unrelated control paths',
    ],
    formulas: [
      { label: 'Cone of Influence', formula: 'Fanin(signal, t) -> Driving registers at (t - T_clk)', meaning: 'Narrows search space to only logic affecting the failing bit.' },
    ],
    advantages: [
      'Cuts debug time dramatically compared to blind printf statements.',
    ],
    limitations: [
      'Requires clean signal naming and structured module hierarchy for effective cross-probing.',
    ],
    demoSteps: [
      'Open the Synchronized Debugger or HDL Debugger.',
      'Select a timestamp in the timeline and inspect active signal states alongside the Verilog source.',
    ],
    checks: [
      {
        id: 'rv-db-1',
        question: 'What is the most systematic way to isolate the root cause of a wrong output at cycle 50?',
        options: [
          'Randomly rewrite the whole module',
          'Find the first cycle of divergence and trace backward through the fanin cone to the earliest faulty signal',
          'Increase simulation duration to 10,000 cycles',
          'Remove the reset signal',
        ],
        correctIndex: 1,
        explanation: 'Tracing backward from the earliest divergence timestamp isolates the exact root cause quickly.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'rv-verification-basics',
    pathSlug: 'rtl-design-verification',
    orderIndex: 7,
    title: 'Verification Basics: Coverage, Assertions & Signoff Mindset',
    estimatedMinutes: 35,
    diagramKey: 'testbench-sim',
    relatedToolTitle: 'HDL Debugger',
    relatedToolRoute: '/debug/hdl-debugger',
    relatedToolNote: 'Inspect functional checks and debug coverage gaps.',
    introduction:
      'Verification accounts for 60–70% of modern ASIC engineering effort because a single functional bug taped out to silicon can cost millions of dollars.',
    technicalDefinition:
      'Functional verification measures completeness via Code Coverage (line, branch, toggle, FSM state coverage) and Functional Coverage (spec-driven cross-events), reinforced by inline assertions.',
    exampleHeading: 'Passing Tests vs High Coverage',
    exampleDetail:
      'A testbench can report "ALL TESTS PASSED" while leaving 40% of FSM states unvisited. True verification closure requires both passing checks and high coverage.',
    workedExample:
      'Example assertion rule for a FIFO:\nNever assert full and empty simultaneously: !(full && empty).',
    vlsiApplications: [
      'ASIC pre-tapeout verification signoff',
      'Formal property verification (SVA) for critical arbiters and protocol bridges',
    ],
    formulas: [
      { label: 'Code Coverage', formula: '(Executed lines or branches / Total) × 100%', meaning: 'Identifies dead or untested RTL logic.' },
    ],
    advantages: [
      'Quantifies confidence in design correctness objectively.',
    ],
    limitations: [
      '100% line coverage does not guarantee missing requirements were implemented—functional coverage is also required.',
    ],
    demoSteps: [
      'Review an existing project testbench and list every branch and FSM state it exercises.',
      'Add one missing corner-case test vector (such as simultaneous reset and enable).',
    ],
    checks: [
      {
        id: 'rv-vb-1',
        question: 'Does 100% line coverage guarantee that a chip design has zero functional bugs?',
        options: ['Yes, every line executed means zero bugs', 'No, missing specifications, untested input combinations, or subtle assertions can still exist'],
        correctIndex: 1,
        explanation: 'Code coverage cannot detect omitted functionality or untested data-value combinations.',
      },
    ],
  }),

  // ================= PATH 4: SYNTHESIS & PPA =================
  buildLesson({
    lessonKey: 'sp-rtl-synthesis',
    pathSlug: 'synthesis-ppa',
    orderIndex: 1,
    title: 'RTL Synthesis Flow: Elaboration to Optimization',
    estimatedMinutes: 35,
    diagramKey: 'synthesis-ppa',
    relatedToolTitle: 'RTL Synthesis Studio',
    relatedToolRoute: '/synthesis/rtl-synthesis',
    relatedToolNote: 'Run Yosys-backed synthesis analysis and inspect RTL-to-gate transformation.',
    introduction:
      'Logic synthesis bridges human-written Verilog RTL and physical silicon standard cells, automatically transforming behavioral code into optimized Boolean networks.',
    technicalDefinition:
      'RTL synthesis comprises three phases: (1) Parsing & Elaboration into generic RTLIR, (2) Technology-Independent Logic Optimization (constant propagation, dead-code elimination, resource sharing, Boolean minimization), and (3) Technology Mapping onto target standard cells.',
    exampleHeading: 'How Synthesis Eliminates Dead Logic',
    exampleDetail:
      'If an internal register never feeds any primary output port, synthesis prunes the entire cone during dead-code elimination—often shocking beginners who forgot to connect an output port!',
    workedExample:
      'Yosys standard flow:\nread_verilog design.v -> hierarchy -check -> proc -> opt -> fsm -> memory -> techmap -> abc -liberty cells.lib -> stat',
    vlsiApplications: [
      'ASIC synthesis (Design Compiler, Genus, Yosys)',
      'FPGA LUT/DSP/BRAM synthesis (Vivado, Quartus, Yosys)',
    ],
    formulas: [
      { label: 'Synthesis Goal', formula: 'Minimize (Area, Power) subject to Timing Slack >= 0', meaning: 'Constrained multi-objective optimization driven by SDC constraints.' },
    ],
    advantages: [
      'Automates mapping of millions of gates reproducibly from high-level RTL.',
    ],
    limitations: [
      'Pre-layout synthesis uses wireload models rather than exact post-route RC parasitics.',
    ],
    demoSteps: [
      'Open RTL Synthesis Studio and inspect the synthesis pipeline stages.',
      'Observe how generic RTL operators transform into standard-cell gate counts.',
    ],
    checks: [
      {
        id: 'sp-rs-1',
        question: 'Why might a synthesis tool report 0 cells for a module that compiled cleanly?',
        options: ['The synthesizer crashed', 'The module outputs were constant or unconnected, causing dead-code optimization to prune all logic', 'Verilog cannot be synthesized', 'The clock was too slow'],
        correctIndex: 1,
        explanation: 'Logic that does not affect any observable output is legally pruned during optimization.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'sp-gate-netlists',
    pathSlug: 'synthesis-ppa',
    orderIndex: 2,
    title: 'Gate-Level Netlists & Structural Inspection',
    estimatedMinutes: 35,
    diagramKey: 'synthesis-ppa',
    relatedToolTitle: 'RTL Synthesis Studio',
    relatedToolRoute: '/synthesis/rtl-synthesis',
    relatedToolNote: 'Inspect synthesized gate-level Verilog netlists and cell breakdowns.',
    introduction:
      'The output of logic synthesis is a structural gate-level netlist—a flat or hierarchical wiring list of technology standard cells ready for physical placement.',
    technicalDefinition:
      'A gate-level netlist expresses a circuit exclusively as instances of library cells (e.g., sky130_fd_sc_hd__nand2_1, dfxtp_1) connected by explicit single-bit wires, without behavioral always blocks or operators.',
    exampleHeading: 'Reading a Standard-Cell Instance',
    exampleDetail:
      'Cell names encode foundry, library track height, logic function, and drive strength (e.g., _1, _2, _4 indicating transistor sizing).',
    workedExample:
      'sky130_fd_sc_hd__xor2_1 _01_ (.A(a), .B(b), .X(sum));\nsky130_fd_sc_hd__and2_1 _02_ (.A(a), .B(b), .X(carry));',
    vlsiApplications: [
      'Handoff artifact from front-end synthesis to back-end physical design',
      'Gate-level timing simulation and formal equivalence checking (LEC)',
    ],
    formulas: [
      { label: 'Equivalent Gate Count (GE)', formula: 'GE = Total Cell Area / Area(NAND2_X1)', meaning: 'Process-normalized measure of circuit complexity.' },
    ],
    advantages: [
      'Maps 1:1 to physical cell layouts (LEF/GDS) and timing/power tables (Liberty .lib).',
    ],
    limitations: [
      'Unreadable for manual feature edits; all design fixes must return to RTL.',
    ],
    demoSteps: [
      'Open RTL Synthesis Studio and examine the generated gate-level netlist view.',
      'Count the sequential DFF cells vs combinational cells.',
    ],
    checks: [
      {
        id: 'sp-gn-1',
        question: 'What does the suffix "_4" versus "_1" in a standard-cell name (e.g., buf_4 vs buf_1) usually signify?',
        options: ['4 inputs', 'Higher drive strength (wider transistors) for driving larger capacitive loads', '4 metal layers', '4 clock domains'],
        correctIndex: 1,
        explanation: 'Larger drive-strength suffixes indicate wider transistors capable of charging heavier fanout/wire capacitance faster.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'sp-tech-mapping',
    pathSlug: 'synthesis-ppa',
    orderIndex: 3,
    title: 'Technology Mapping & Liberty (.lib) Libraries',
    estimatedMinutes: 35,
    diagramKey: 'synthesis-ppa',
    relatedToolTitle: 'RTL Synthesis Studio',
    relatedToolRoute: '/synthesis/rtl-synthesis',
    relatedToolNote: 'Explore standard-cell mapping and library attributes.',
    introduction:
      'Technology mapping selects the optimal combination of complex standard cells (such as AOI21, OAI22, MUX2) from a PDK Liberty library to minimize delay, area, and power.',
    technicalDefinition:
      'Liberty (.lib) files characterize every standard cell’s pin capacitance, Non-Linear Delay Model (NLDM) lookup tables indexed by input slew and output load capacitance, internal switching power, leakage power, and physical area.',
    exampleHeading: 'Complex Compound Cells vs Basic Gates',
    exampleDetail:
      'Mapping Y = (A·B + C)\' into a single AOI21 cell uses 6 transistors and 1 stage of delay instead of separate AND + OR + INV gates (12+ transistors and 3 stages).',
    workedExample:
      'NLDM Delay Lookup:\nt_cell = f(input_transition_slew, output_capacitance_C_load)',
    vlsiApplications: [
      'Multi-Vt (HVT/SVT/LVT) cell selection for leakage vs speed optimization',
      'Standard-cell library characterization at PVT corners (SS/TT/FF)',
    ],
    formulas: [
      { label: 'PVT Worst Setup Corner', formula: 'Slow-Slow (SS), Low VDD, High Temp', meaning: 'Slowest transistor switching corner used for setup signoff.' },
      { label: 'PVT Worst Hold Corner', formula: 'Fast-Fast (FF), High VDD, Low Temp', meaning: 'Fastest switching corner used for hold signoff.' },
    ],
    advantages: [
      'Compound cells reduce both area and critical-path stage count simultaneously.',
    ],
    limitations: [
      'Library cell quality and PVT corner accuracy dictate final silicon margin.',
    ],
    demoSteps: [
      'Inspect mapped cell types in RTL Synthesis Studio or PPA Analysis.',
      'Compare area and delay impacts when constraining clock period tighter.',
    ],
    checks: [
      {
        id: 'sp-tm-1',
        question: 'Which two indices drive a standard Liberty NLDM cell delay lookup table?',
        options: ['Die area and metal layer count', 'Input transition time (slew) and output capacitive load', 'Verilog line count and port count', 'Package pin count and board voltage'],
        correctIndex: 1,
        explanation: 'NLDM tables characterize cell propagation delay as a 2D function of input slew and output load capacitance.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'sp-area-analysis',
    pathSlug: 'synthesis-ppa',
    orderIndex: 4,
    title: 'Silicon Area Analysis & Resource Trade-Offs',
    estimatedMinutes: 35,
    diagramKey: 'synthesis-ppa',
    relatedToolTitle: 'PPA Analysis Dashboard',
    relatedToolRoute: '/analysis/ppa-dashboard',
    relatedToolNote: 'Inspect combinational, sequential, and macro area breakdowns.',
    introduction:
      'Die area directly drives wafer yield and manufacturing cost per chip—larger dies yield fewer working chips per 300mm silicon wafer.',
    technicalDefinition:
      'Chip area analysis breaks down total silicon area into Combinational Cell Area, Sequential (Register/FF) Area, Hard Macros (SRAM/PLL), and Routing/Utilization Overhead.',
    exampleHeading: 'Resource Sharing vs Parallel Unrolling',
    exampleDetail:
      'Sharing a single 16-bit multiplier across 4 cycles via a mux cuts multiplier area by ~70% at the cost of lower throughput.',
    workedExample:
      'Core Area = Total Standard Cell Area / Target Utilization\nExample: 12,000 um² cells at 60% utilization -> 20,000 um² core box.',
    vlsiApplications: [
      'Cost modeling for consumer IoT microcontrollers and edge AI accelerators',
      'Comparing area overhead of DFT scan chains or pipelining',
    ],
    formulas: [
      { label: 'Core Utilization', formula: 'U = Total Cell Area / Core Area', meaning: 'Typically 55%–75% to leave whitespace for buffers, CTS, and routing.' },
    ],
    advantages: [
      'Quantitative area budgets catch bloated RTL structures early.',
    ],
    limitations: [
      'Excessively high utilization (>85%) triggers severe routing congestion and DRC violations.',
    ],
    demoSteps: [
      'Open the PPA Analysis Dashboard (/analysis/ppa-dashboard).',
      'Compare combinational vs sequential cell area ratios across design snapshots.',
    ],
    checks: [
      {
        id: 'sp-aa-1',
        question: 'If total standard-cell area is 5,000 um² and floorplan core utilization is 50%, what is the core area?',
        options: ['2,500 um²', '5,000 um²', '10,000 um²', '25,000 um²'],
        correctIndex: 2,
        explanation: 'Core Area = Cell Area / Utilization = 5,000 / 0.50 = 10,000 um².',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'sp-timing-analysis',
    pathSlug: 'synthesis-ppa',
    orderIndex: 5,
    title: 'Static Timing Analysis (STA), Slack & Critical Paths',
    estimatedMinutes: 40,
    diagramKey: 'synthesis-ppa',
    relatedToolTitle: 'Timing & Performance Analysis',
    relatedToolRoute: '/analysis/timing-analysis',
    relatedToolNote: 'Inspect WNS, TNS, critical paths, and achievable Fmax.',
    introduction:
      'Static Timing Analysis verifies every single timing path in a chip exhaustively without needing simulation test vectors.',
    technicalDefinition:
      'STA models the circuit as a timing graph, computes Data Arrival Time (AAT) and Data Required Time (RAT) along launch-to-capture paths, and reports Setup Slack = RAT - AAT, Worst Negative Slack (WNS), and Total Negative Slack (TNS).',
    exampleHeading: 'Computing Setup Slack and Fmax',
    exampleDetail:
      'Positive slack means timing is met with margin; negative slack means the design fails to operate at the target clock period.',
    workedExample:
      'Given T_clk = 10.0 ns, t_cq = 0.5 ns, t_comb = 7.8 ns, t_setup = 0.4 ns, t_skew = 0.2 ns:\nAAT = 0.5 + 7.8 = 8.3 ns\nRAT = 10.0 + 0.2 - 0.4 = 9.8 ns\nSetup Slack = 9.8 - 8.3 = +1.5 ns (PASS)\nT_min = 8.3 + 0.4 - 0.2 = 8.5 ns -> Fmax = 117.6 MHz.',
    vlsiApplications: [
      'Timing closure during synthesis, placement, CTS, and post-route signoff',
      'Multi-corner multi-mode (MCMM) signoff in commercial ASICs',
    ],
    formulas: [
      { label: 'Setup Slack', formula: 'Slack_setup = RAT - AAT', meaning: 'Must be >= 0 for timing closure.' },
      { label: 'Max Frequency', formula: 'F_max = 1 / (T_clk - WNS)', meaning: 'Achievable frequency bounded by the worst path.' },
    ],
    advantages: [
      '100% exhaustive path coverage independent of testbench vectors.',
    ],
    limitations: [
      'Requires accurate SDC constraints (false paths, multicycle paths) to avoid over-constraining nonexistent paths.',
    ],
    demoSteps: [
      'Open Timing & Performance Analysis (/analysis/timing-analysis).',
      'Inspect WNS, TNS, critical path delay breakdown, and achievable Fmax.',
    ],
    checks: [
      {
        id: 'sp-ta-1',
        question: 'If Data Required Time is 8.0 ns and Data Arrival Time is 8.6 ns, what is the Setup Slack?',
        options: ['+0.6 ns (Pass)', '-0.6 ns (Setup Violation)', '+16.6 ns', '0.0 ns'],
        correctIndex: 1,
        explanation: 'Slack = RAT - AAT = 8.0 - 8.6 = -0.6 ns, indicating a 0.6 ns setup violation.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'sp-power-analysis',
    pathSlug: 'synthesis-ppa',
    orderIndex: 6,
    title: 'Dynamic & Static Power Analysis in CMOS VLSI',
    estimatedMinutes: 35,
    diagramKey: 'synthesis-ppa',
    relatedToolTitle: 'Power Analysis Module',
    relatedToolRoute: '/analysis/power-analysis',
    relatedToolNote: 'Explore dynamic switching, internal, and leakage power components.',
    introduction:
      'Power dissipation governs battery life in mobile devices and thermal/cooling limits in data-center accelerators.',
    technicalDefinition:
      'Total CMOS power equals Dynamic Power (capacitive switching + short-circuit internal power during transitions) plus Static Leakage Power (subthreshold and gate-oxide leakage even when idle).',
    exampleHeading: 'Quadratic Voltage Scaling & Clock Gating',
    exampleDetail:
      'Reducing VDD by 20% cuts dynamic power by 36% (0.8² = 0.64), while Integrated Clock Gating (ICG) stops idle flip-flops from toggling unnecessarily.',
    workedExample:
      'P_switch = α · C_load · V_DD² · f_clk\nWith α=0.2, C=10 pF, VDD=1.0 V, f=200 MHz:\nP_switch = 0.2 × 10e-12 × 1.0² × 200e6 = 0.4 mW.',
    vlsiApplications: [
      'Clock gating (ICG) and operand isolation in low-power SoCs',
      'DVFS (Dynamic Voltage & Frequency Scaling) and power-gating domains',
    ],
    formulas: [
      { label: 'Switching Power', formula: 'P_dyn = α · C · V_DD² · f', meaning: 'Quadratic dependence on supply voltage VDD.' },
      { label: 'Static Leakage', formula: 'P_leak = I_leak · V_DD', meaning: 'Grows exponentially with temperature and lower Vt.' },
    ],
    advantages: [
      'Early RTL power estimation guides high-impact architectural savings (clock gating, memory partitioning).',
    ],
    limitations: [
      'Vectorless power estimates rely on assumed switching activity α (typically 0.1–0.2); accurate signoff requires VCD/SAIF activity files.',
    ],
    demoSteps: [
      'Open the Power Analysis Module (/analysis/power-analysis).',
      'Inspect switching vs internal vs leakage breakdown and toggle activity impact.',
    ],
    checks: [
      {
        id: 'sp-pa-1',
        question: 'If supply voltage VDD is halved while frequency and capacitance remain constant, dynamic switching power changes by what factor?',
        options: ['1/2', '1/4', '2x', 'Unchanged'],
        correctIndex: 1,
        explanation: 'Dynamic power scales with VDD², so (0.5)² = 1/4.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'sp-design-opt',
    pathSlug: 'synthesis-ppa',
    orderIndex: 7,
    title: 'Multi-Objective PPA Design Optimization',
    estimatedMinutes: 30,
    diagramKey: 'synthesis-ppa',
    relatedToolTitle: 'PPA Multi-Objective Optimizer',
    relatedToolRoute: '/analysis/ppa-optimizer',
    relatedToolNote: 'Explore Pareto trade-offs across Power, Performance, and Area.',
    introduction:
      'Power, Performance, and Area form a coupled engineering triangle: pushing clock frequency higher almost always costs extra area and power.',
    technicalDefinition:
      'Multi-objective PPA optimization identifies Pareto-optimal design points where no single metric (Power, Delay, or Area) can improve without degrading at least one other metric.',
    exampleHeading: 'Energy-Delay Product (EDP) & Pareto Frontiers',
    exampleDetail:
      'Comparing candidate architectures (e.g., Ripple Carry vs Carry Lookahead vs Pipelined Adder) on a Power-vs-Delay plot quickly reveals dominated designs.',
    workedExample:
      'Design A: 1.2 mW, 200 MHz, 400 um²\nDesign B: 1.8 mW, 400 MHz, 650 um² (faster, higher power/area — both Pareto optimal)\nDesign C: 2.0 mW, 200 MHz, 700 um² (strictly dominated by A).',
    vlsiApplications: [
      'Architecture exploration for mobile vs server silicon targets',
      'Automated synthesis/PnR recipe tuning',
    ],
    formulas: [
      { label: 'Energy per Operation', formula: 'E_op = P_total / Throughput', meaning: 'Measures efficiency in pJ/op.' },
      { label: 'EDP', formula: 'EDP = Energy × Delay', meaning: 'Balances energy efficiency with execution speed.' },
    ],
    advantages: [
      'Prevents blind single-metric tuning that causes catastrophic area or power blowups.',
    ],
    limitations: [
      'Pre-route PPA rankings can shift once real routing congestion and CTS buffers are added.',
    ],
    demoSteps: [
      'Open PPA Optimization (/analysis/ppa-optimizer) and Design Comparison (/analysis/design-comparison).',
      'Compare two synthesis/PnR runs and inspect Pareto trade-offs.',
    ],
    checks: [
      {
        id: 'sp-do-1',
        question: 'What defines a Pareto-optimal design point in PPA exploration?',
        options: [
          'The cheapest design regardless of speed',
          'A design where no single metric (Power, Performance, or Area) can be improved without worsening another',
          'A design with zero power consumption',
          'A design using only NAND gates',
        ],
        correctIndex: 1,
        explanation: 'Pareto-optimal points lie on the non-dominated trade-off frontier.',
      },
    ],
  }),

  // ================= PATH 5: PHYSICAL DESIGN =================
  buildLesson({
    lessonKey: 'pd-floorplanning',
    pathSlug: 'physical-design',
    orderIndex: 1,
    title: 'Floorplanning, Die Area & Power Grid Planning',
    estimatedMinutes: 40,
    diagramKey: 'physical-design',
    relatedToolTitle: 'Floorplanning Studio',
    relatedToolRoute: '/physical-design',
    relatedToolNote: 'Configure die dimensions, core utilization, and I/O pin placement.',
    introduction:
      'Floorplanning establishes the physical canvas of the chip—die size, core region, standard-cell rows, macro keepouts, I/O pins, and VDD/VSS power rings.',
    technicalDefinition:
      'Floorplanning partitions the silicon die into core utilization rows, perimeter I/O pin tracks, power distribution networks (PDN), and fixed macro placements to minimize global interconnect length and IR drop.',
    exampleHeading: 'Core Utilization & Aspect Ratio Selection',
    exampleDetail:
      'Setting core utilization around 50–65% leaves sufficient open tracks for timing buffers, clock tree cells, and detour-free metal routing.',
    workedExample:
      'Cell Area = 4,000 um², Utilization = 0.50, Aspect Ratio = 1.0:\nCore Area = 8,000 um² -> ~89.4 um × 89.4 um core box + 10 um core-to-die margin -> ~109.4 um × 109.4 um die.',
    vlsiApplications: [
      'Top-level SoC block partitioning and SRAM macro halo planning',
      'IR-drop and electromigration-safe VDD/VSS mesh sizing',
    ],
    formulas: [
      { label: 'Aspect Ratio', formula: 'AR = Core Height / Core Width', meaning: '1.0 produces a square core minimizing average wirelength.' },
    ],
    advantages: [
      'A clean floorplan prevents unroutable congestion hotspots later in the flow.',
    ],
    limitations: [
      'Poor I/O pin or macro orientation choices are costly to fix after placement and routing.',
    ],
    demoSteps: [
      'Open Floorplanning Studio (/physical-design).',
      'Adjust utilization and aspect ratio and inspect standard-cell rows and I/O pin rings.',
    ],
    checks: [
      {
        id: 'pd-fp-1',
        question: 'Why do physical designers rarely target 95% initial core utilization during floorplanning?',
        options: [
          'Standard cells cannot touch each other',
          'Extra whitespace is required for CTS buffers, timing optimization cells, and congestion-free routing',
          'EDA tools forbid >50% utilization',
          'Power rails consume 50% of silicon area',
        ],
        correctIndex: 1,
        explanation: 'High initial utilization starves later CTS, buffer insertion, and detailed routing of tracks and sites.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'pd-placement',
    pathSlug: 'physical-design',
    orderIndex: 2,
    title: 'Standard-Cell Placement & Legalization',
    estimatedMinutes: 40,
    diagramKey: 'physical-design',
    relatedToolTitle: 'Placement Studio',
    relatedToolRoute: '/physical-design/placement',
    relatedToolNote: 'Inspect global placement density, legalized rows, and HPWL wirelength.',
    introduction:
      'Placement assigns exact (x, y) coordinates to every standard cell in the netlist to minimize total wirelength, congestion, and critical-path delay.',
    technicalDefinition:
      'Standard-cell placement executes in three stages: (1) Global Placement (spreading cells smoothly to minimize Half-Perimeter Wirelength / HPWL), (2) Legalization (snapping cells onto discrete site rows with zero overlap), and (3) Detailed Placement (local swaps/refinements).',
    exampleHeading: 'Half-Perimeter Wirelength (HPWL) Estimation',
    exampleDetail:
      'For any net connecting pins with bounding box [xmin, xmax] × [ymin, ymax], HPWL = (xmax - xmin) + (ymax - ymin) gives a fast lower bound on Manhattan routing length.',
    workedExample:
      'Net connects pins at (10, 20), (45, 20), and (30, 55):\nHPWL = (45 - 10) + (55 - 20) = 35 + 35 = 70 um.',
    vlsiApplications: [
      'Timing-driven and routability-driven placement (RePlAce / OpenDP in OpenROAD)',
      'Buffer insertion and gate sizing for high-fanout nets',
    ],
    formulas: [
      { label: 'HPWL', formula: 'HPWL(net) = (x_max - x_min) + (y_max - y_min)', meaning: 'Standard wirelength metric minimized during placement.' },
    ],
    advantages: [
      'Co-locating tightly connected logic cuts wire capacitance and dynamic power.',
    ],
    limitations: [
      'Pure wirelength minimization without density penalties creates unroutable cell clusters.',
    ],
    demoSteps: [
      'Open Placement Studio (/physical-design/placement).',
      'Inspect cell row alignment, density map, and total HPWL before and after legalization.',
    ],
    checks: [
      {
        id: 'pd-pl-1',
        question: 'What is the main job of the Legalization step following Global Placement?',
        options: [
          'Generate GDSII polygons',
          'Snap overlapping cells cleanly onto valid standard-cell row sites with zero overlaps',
          'Route metal 5 power stripes',
          'Run LVS checks',
        ],
        correctIndex: 1,
        explanation: 'Legalization removes overlaps and aligns every cell to power-rail row geometry.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'pd-cts',
    pathSlug: 'physical-design',
    orderIndex: 3,
    title: 'Clock Tree Synthesis (CTS), Skew & Latency',
    estimatedMinutes: 40,
    diagramKey: 'physical-design',
    relatedToolTitle: 'Clock Tree Synthesis Studio',
    relatedToolRoute: '/physical-design/clock-tree-synthesis',
    relatedToolNote: 'Visualize clock buffers, H-tree/balanced topologies, skew, and insertion delay.',
    introduction:
      'Prior to CTS, clocks are modeled as ideal zero-skew nets. CTS builds the actual physical buffer network delivering the clock signal to every sequential sink simultaneously.',
    technicalDefinition:
      'Clock Tree Synthesis constructs a balanced network of clock buffers/inverters from clock root pins to all flip-flop clock pins, minimizing Clock Skew (max_latency - min_latency), Insertion Delay, and clock transition slew.',
    exampleHeading: 'Balancing Skew to Protect Setup & Hold Margins',
    exampleDetail:
      'Excessive positive skew steals setup margin on some paths while negative skew risks hold violations on short shift-register paths.',
    workedExample:
      'If fastest sink arrival = 0.42 ns and slowest sink arrival = 0.49 ns:\nClock Insertion Delay (max) = 0.49 ns\nGlobal Clock Skew = 0.49 - 0.42 = 0.07 ns (70 ps).',
    vlsiApplications: [
      'TritonCTS balanced clock trees and H-tree spines',
      'Post-CTS hold-buffer insertion for propagated clocks',
    ],
    formulas: [
      { label: 'Clock Skew', formula: 'Skew = max(t_sink) - min(t_sink)', meaning: 'Arrival time difference across clock sinks.' },
    ],
    advantages: [
      'Tight skew budgets maximize usable clock period for combinational logic.',
    ],
    limitations: [
      'Clock buffers add area, routing congestion, and significant continuous dynamic power.',
    ],
    demoSteps: [
      'Open Clock Tree Synthesis Studio (/physical-design/clock-tree-synthesis).',
      'Inspect clock root, buffer levels, sink distribution, and pre-CTS vs post-CTS timing.',
    ],
    checks: [
      {
        id: 'pd-ct-1',
        question: 'If clock sink latencies range from 310 ps to 385 ps, what is the clock skew?',
        options: ['385 ps', '310 ps', '75 ps', '695 ps'],
        correctIndex: 2,
        explanation: 'Skew = max latency - min latency = 385 - 310 = 75 ps.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'pd-routing',
    pathSlug: 'physical-design',
    orderIndex: 4,
    title: 'Global & Detailed Routing, Metal Layers & Vias',
    estimatedMinutes: 40,
    diagramKey: 'physical-design',
    relatedToolTitle: 'Detailed Routing Studio',
    relatedToolRoute: '/physical-design/routing',
    relatedToolNote: 'Inspect multi-layer metal tracks, vias, congestion heatmaps, and RC parasitics.',
    introduction:
      'Routing physically realizes every electrical connection across stacked orthogonal metal layers (M1–M5+) interconnected by vertical vias while obeying strict foundry spacing rules.',
    technicalDefinition:
      'Physical routing splits into Global Routing (assigning coarse routing guides across GCells to manage track congestion) and Detailed Routing (creating exact DRC-clean metal segments and via stacks on preferred horizontal/vertical tracks).',
    exampleHeading: 'Preferred Routing Directions & Parasitic RC',
    exampleDetail:
      'Alternating preferred directions (e.g., M1 horizontal, M2 vertical, M3 horizontal) prevents parallel-wire gridlock and minimizes cross-layer coupling capacitance.',
    workedExample:
      'Elmore wire delay approximation:\nt_wire ≈ 0.5 · R_wire · C_wire = 0.5 · (r · L) · (c · L) ∝ L²\nInserting repeaters/buffers breaks quadratic L² delay into linear segments.',
    vlsiApplications: [
      'FastRoute global routing and TritonRoute detailed routing',
      'SPEF parasitic extraction for post-route STA signoff',
    ],
    formulas: [
      { label: 'Distributed RC Delay', formula: 't_RC ∝ R_unit · C_unit · L²', meaning: 'Long unbuffered wires suffer quadratic delay scaling.' },
    ],
    advantages: [
      'Multi-layer metal stacks allow dense interconnects over compact standard-cell arrays.',
    ],
    limitations: [
      'Each via introduces contact resistance and potential manufacturing reliability risk.',
    ],
    demoSteps: [
      'Open Detailed Routing Studio (/physical-design/routing).',
      'Toggle metal layers M1–M5, inspect via counts, congestion maps, and extracted parasitics.',
    ],
    checks: [
      {
        id: 'pd-rt-1',
        question: 'Why do adjacent metal layers in an ASIC typically alternate horizontal and vertical preferred routing directions?',
        options: [
          'Foundries cannot etch two horizontal layers',
          'Orthogonal layers simplify via intersections, prevent routing gridlock, and reduce broadside coupling capacitance',
          'To double wire resistance',
          'To eliminate vias completely',
        ],
        correctIndex: 1,
        explanation: 'Orthogonal tracks allow dense crossings via single vias and reduce parallel overlap capacitance.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'pd-physical-verification',
    pathSlug: 'physical-design',
    orderIndex: 5,
    title: 'Physical Verification: DRC, LVS & Antenna Checks',
    estimatedMinutes: 40,
    diagramKey: 'physical-design',
    relatedToolTitle: 'Physical Verification Studio',
    relatedToolRoute: '/physical-design/verification',
    relatedToolNote: 'Inspect DRC, LVS, antenna, and electrical verification workflows.',
    introduction:
      'Before a mask set costing hundreds of thousands of dollars is fabricated, the layout must pass strict foundry physical verification.',
    technicalDefinition:
      'Design Rule Checking (DRC) validates geometric width, spacing, and enclosure constraints; Layout Versus Schematic (LVS) extracts transistors/nets from layout polygons and proves graph isomorphism against the golden gate-level netlist; Antenna checks prevent plasma-etch gate-oxide damage.',
    exampleHeading: 'DRC Clean vs LVS Clean',
    exampleDetail:
      'A layout can be 100% DRC-clean (valid metal widths/spacings) yet fail LVS because two nets were accidentally shorted or an inverter output was left open.',
    workedExample:
      'Physical signoff checklist:\n1. DRC = 0 violations (Magic / KLayout rule deck)\n2. LVS = Netlist Match (Netgen)\n3. Antenna = 0 violations (layer jumper or diode inserted)\n4. Post-route STA = 0 setup/hold violations.',
    vlsiApplications: [
      'Foundry tapeout signoff (Calibre, Pegasus, Magic, Netgen, KLayout)',
      'ESD and latch-up rule verification',
    ],
    formulas: [
      { label: 'Antenna Ratio', formula: 'Area(Exposed Metal) / Area(Gate Oxide) <= Max_Foundry_Ratio', meaning: 'Prevents charge buildup from rupturing thin MOSFET gate oxide during plasma etching.' },
    ],
    advantages: [
      'Eliminates catastrophic shorts, opens, and lithographic yield failures before fabrication.',
    ],
    limitations: [
      'Educational checks never replace qualified foundry golden signoff decks for commercial tapeout.',
    ],
    demoSteps: [
      'Open Physical Verification Studio (/physical-design/verification).',
      'Inspect DRC, LVS, and antenna categories and verify honest signoff readiness criteria.',
    ],
    checks: [
      {
        id: 'pd-pv-1',
        question: 'Which verification step proves that the drawn layout polygons electrically match the synthesized schematic/netlist?',
        options: ['DRC (Design Rule Check)', 'LVS (Layout Versus Schematic)', 'CTS (Clock Tree Synthesis)', 'Floorplanning'],
        correctIndex: 1,
        explanation: 'LVS extracts the circuit from layout geometry and compares its connectivity against the reference netlist.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'pd-gdsii-streamout',
    pathSlug: 'physical-design',
    orderIndex: 6,
    title: 'GDSII / OASIS Stream-Out & Tapeout Handoff',
    estimatedMinutes: 40,
    diagramKey: 'physical-design',
    relatedToolTitle: 'Physical Verification & Handoff',
    relatedToolRoute: '/physical-design/verification',
    relatedToolNote: 'Review stream-out deliverables and physical signoff readiness.',
    introduction:
      'Tapeout is the culminating milestone of chip design: merging placed standard cells, routed metal polygons, and foundry LEF/GDS abstracts into the binary mask database sent to the wafer fab.',
    technicalDefinition:
      'GDSII (Graphic Data System II) and its compact modern successor OASIS store hierarchical 2D geometric polygons tagged by layer/datatype numbers representing every photolithography mask (diffusion, poly, contact, M1..Mn, passivation).',
    exampleHeading: 'Anatomy of a Tapeout Handoff Package',
    exampleDetail:
      'A disciplined handoff bundles the final GDSII/OASIS layout, final DEF/netlist, SPEF parasitics, SDC constraints, DRC/LVS logs, and checksum manifests.',
    workedExample:
      'Typical Sky130 layer mapping example:\n65/20 = diffusion, 66/20 = poly, 68/20 = met1, 69/20 = met2.',
    vlsiApplications: [
      'Multi-Project Wafer (MPW) tapeouts (TinyTapeout, Efabless Caravel)',
      'Commercial ASIC foundry mask generation and Optical Proximity Correction (OPC)',
    ],
    formulas: [
      { label: 'Database Unit (DBU)', formula: '1 nm (or 5 nm) integer coordinate grid', meaning: 'All polygon vertices snap onto exact foundry manufacturing grids.' },
    ],
    advantages: [
      'Universal industry-standard geometry exchange format supported by every fab.',
    ],
    limitations: [
      'GDSII files contain pure geometry without behavioral intent—every verification check must finish prior to stream-out.',
    ],
    demoSteps: [
      'Open Physical Verification Studio (/physical-design/verification) to inspect signoff readiness prerequisites.',
      'Confirm that stream-out readiness requires verified routing, DRC, and LVS status.',
    ],
    checks: [
      {
        id: 'pd-gd-1',
        question: 'What information does a GDSII or OASIS file primarily contain?',
        options: [
          'High-level Verilog behavioral code',
          'Hierarchical 2D geometric mask polygons organized by layer and datatype',
          'Simulation testbench assertions',
          'C++ firmware binaries',
        ],
        correctIndex: 1,
        explanation: 'GDSII/OASIS encodes exact physical layer polygons used to fabricate photolithography masks.',
      },
    ],
  }),

  // ================= PATH 6: DESIGN FOR TESTABILITY =================
  buildLesson({
    lessonKey: 'dft-fundamentals',
    pathSlug: 'design-for-testability',
    orderIndex: 1,
    title: 'DFT Fundamentals: Controllability & Observability',
    estimatedMinutes: 35,
    diagramKey: 'dft-scan-bist',
    relatedToolTitle: 'DFT & Scan Studio',
    relatedToolRoute: '/dft/dashboard',
    relatedToolNote: 'Explore controllability, observability, and scan-ready design architecture.',
    introduction:
      'A functionally perfect RTL design can still fail in silicon due to microscopic dust particles, open vias, or metal bridges during fabrication. DFT makes every internal node testable after packaging.',
    technicalDefinition:
      'Design for Testability adds structured test hardware to increase Controllability (difficulty of setting an internal net to 0 or 1 from primary pins) and Observability (difficulty of propagating an internal fault effect to a primary output pin).',
    exampleHeading: 'Why Deep Sequential Circuits Are Hard to Test Without DFT',
    exampleDetail:
      'Testing a 32-bit counter from primary pins alone could require 2^32 clock cycles just to toggle the MSB! DFT bypasses that bottleneck in 32 shift cycles.',
    workedExample:
      'SCOAP Intuition:\nA node buried behind 10 nested AND gates has poor 1-controllability because every side input must simultaneously be 1.',
    vlsiApplications: [
      'Wafer-sort and final-package ATE (Automated Test Equipment) manufacturing test',
      'Automotive ISO 26262 in-field safety self-tests',
    ],
    formulas: [
      { label: 'Rule of Ten', formula: 'Defect cost ×10 per stage (Wafer -> Package -> Board -> Field)', meaning: 'Catching bad dies early at wafer test saves massive cost.' },
    ],
    advantages: [
      'Reduces manufacturing test time and defective parts per million (DPPM).',
    ],
    limitations: [
      'Adds 5–15% silicon area overhead, extra test pins, and slight mux delay on flip-flop inputs.',
    ],
    demoSteps: [
      'Open DFT & Scan Studio (/dft/dashboard).',
      'Inspect sequential elements in the active design and review controllability/observability metrics.',
    ],
    checks: [
      {
        id: 'dft-fn-1',
        question: 'What are the two fundamental testability properties improved by DFT?',
        options: ['Frequency and voltage', 'Controllability and observability', 'Metal width and via count', 'Floorplan aspect ratio and die size'],
        correctIndex: 1,
        explanation: 'DFT increases controllability (setting internal states) and observability (reading out internal responses).',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'dft-fault-models',
    pathSlug: 'design-for-testability',
    orderIndex: 2,
    title: 'Fault Models: Stuck-At, Transition & Memory Faults',
    estimatedMinutes: 35,
    diagramKey: 'dft-scan-bist',
    relatedToolTitle: 'Fault Simulation & Coverage Studio',
    relatedToolRoute: '/dft/fault-analysis-dashboard',
    relatedToolNote: 'Inspect stuck-at, transition, and memory fault models interactively.',
    introduction:
      'Physical silicon defects (voids, shorts, resistive vias) are astronomically varied. Fault models abstract them into logical behaviors that EDA tools can simulate and grade.',
    technicalDefinition:
      'The Single Stuck-At Fault (SAF) model assumes one net is permanently tied to logic 0 (SA0) or logic 1 (SA1). Transition Delay Faults (Slow-to-Rise / Slow-to-Fall) capture timing defects requiring two-pattern at-speed tests.',
    exampleHeading: 'Fault Equivalence & Collapsing',
    exampleDetail:
      'In a 2-input AND gate, input A SA0, input B SA0, and output Y SA0 are functionally indistinguishable—collapsing equivalent faults shrinks the fault list without losing accuracy.',
    workedExample:
      'To detect Y = A & B with A stuck-at-0:\n1. Activate fault: set A = 1 (good=1, faulty=0)\n2. Propagate fault: set non-controlling input B = 1\n3. Observe: good Y=1, faulty Y=0 (detected!).',
    vlsiApplications: [
      'ATPG pattern generation and fault-grading engines',
      'Distinguishing modeled fault coverage from actual physical silicon defect escape',
    ],
    formulas: [
      { label: 'Uncollapsed SAF Count', formula: '2 × (number of gate pins/nets)', meaning: 'Each site has both SA0 and SA1 candidates before collapsing.' },
    ],
    advantages: [
      'Logical fault models enable fast algorithmic ATPG across multi-million-gate chips.',
    ],
    limitations: [
      '100% stuck-at coverage still does not guarantee detection of resistive bridge or small-delay silicon defects.',
    ],
    demoSteps: [
      'Open Fault Simulation Studio (/dft/fault-analysis-dashboard).',
      'Inspect stuck-at vs transition fault models and compare fault-activation vectors.',
    ],
    checks: [
      {
        id: 'dft-fm-1',
        question: 'Which input vector (A, B) detects a Stuck-At-0 (SA0) fault on input A of a 2-input AND gate?',
        options: ['A=0, B=0', 'A=0, B=1', 'A=1, B=0', 'A=1, B=1'],
        correctIndex: 3,
        explanation: 'A=1 excites the SA0 fault (1 vs 0) and B=1 (non-controlling value for AND) propagates it to output Y.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'dft-scan-chains',
    pathSlug: 'design-for-testability',
    orderIndex: 3,
    title: 'Scan Flip-Flops & Scan-Chain Architecture',
    estimatedMinutes: 40,
    diagramKey: 'dft-scan-bist',
    relatedToolTitle: 'DFT & Scan Studio',
    relatedToolRoute: '/dft/dashboard',
    relatedToolNote: 'Inspect scan-cell replacement, scan stitching, and shift/capture waveforms.',
    introduction:
      'Full-scan design transforms a hard-to-test sequential circuit into an easily testable combinational circuit during test mode.',
    technicalDefinition:
      'Scan insertion replaces standard D flip-flops with Multiplexed-D Scan Flip-Flops (SDFF) controlled by Scan Enable (SE) and chained serially from Scan-In (SI) to Scan-Out (SO). In Shift mode (SE=1) states load/unload serially; in Capture mode (SE=0) one clock pulse captures combinational responses.',
    exampleHeading: 'Shift -> Capture -> Unload Cycle',
    exampleDetail:
      'For a scan chain of length L flip-flops, loading a test pattern takes L shift cycles, capturing combinational responses takes 1 cycle, and unloading overlaps with loading the next pattern.',
    workedExample:
      'SDFF mux equation: D_int = SE ? SI : D_func;\nChain order: SI -> FF0 -> FF1 -> FF2 -> FF3 -> SO',
    vlsiApplications: [
      'Standard ASIC DFT flow across virtually all digital chips',
      'Multi-chain parallel scan compression to cut tester time',
    ],
    formulas: [
      { label: 'Scan Test Cycles', formula: 'Cycles ≈ (Patterns + 1) × Chain_Length + Patterns', meaning: 'Splitting into K balanced chains reduces test time by ~K×.' },
    ],
    advantages: [
      'Converts sequential ATPG into tractable combinational ATPG with >95–99% fault coverage.',
    ],
    limitations: [
      'High shift switching activity can cause IR-drop spikes; requires scan-hold timing checks.',
    ],
    demoSteps: [
      'Open DFT & Scan Studio (/dft/dashboard).',
      'Inspect the stitched scan chain, shift vs capture control signals, and scan overhead.',
    ],
    checks: [
      {
        id: 'dft-sc-1',
        question: 'When Scan Enable (SE) is asserted high (SE = 1) in a mux-D scan chain, what operation occurs on each clock edge?',
        options: ['Normal functional capture', 'Serial shifting of test bits through SI -> FF -> SO', 'Chip power-down', 'Asynchronous reset'],
        correctIndex: 1,
        explanation: 'SE=1 selects the Scan-In (SI) path on every scan flip-flop to shift patterns serially.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'dft-atpg',
    pathSlug: 'design-for-testability',
    orderIndex: 4,
    title: 'ATPG: Automatic Test Pattern Generation',
    estimatedMinutes: 35,
    diagramKey: 'dft-scan-bist',
    relatedToolTitle: 'DFT & Scan Studio',
    relatedToolRoute: '/dft/dashboard',
    relatedToolNote: 'Inspect ATPG pattern sets, fault detection logs, and compaction.',
    introduction:
      'Automatic Test Pattern Generation algorithms systematically compute the minimum set of binary input patterns required to detect every testable fault in a scan-stitched netlist.',
    technicalDefinition:
      'ATPG algorithms (D-algorithm, PODEM, FAN) perform three tasks per target fault: Fault Excitation (drive opposite logic value at site), Path Sensitization (propagate D/D\' frontier to an output or scan FF), and Line Justification (backtrack requirements to primary/scan inputs).',
    exampleHeading: 'Test Pattern Compaction',
    exampleDetail:
      'Unassigned "don’t-care" bits (X) in one fault’s pattern are filled to detect dozens of additional faults simultaneously, shrinking tester memory drastically.',
    workedExample:
      'Fault: net_n SA0 -> Excite net_n=1 (D) -> Sensitize downstream OR gate by setting side inputs to 0 -> Backtrack to inputs A=1, B=0, C=X.',
    vlsiApplications: [
      'Production ATE pattern generation (Tessent, TetraMAX, Modus)',
      'Fault diagnosis to locate physical failure sites on returned silicon',
    ],
    formulas: [
      { label: 'Test Compression Ratio', formula: 'Uncompressed Bits / Compressed ATE Bits', meaning: 'Modern EDT/decompressor logic achieves 10×–100× tester savings.' },
    ],
    advantages: [
      'Achieves deterministic high fault coverage with minimal pattern count.',
    ],
    limitations: [
      'Redundant logic creates untestable faults that cannot be detected regardless of algorithm effort.',
    ],
    demoSteps: [
      'Inspect ATPG patterns and detected-fault lists in DFT Studio (/dft/dashboard).',
      'Notice how a single compacted pattern detects multiple stuck-at faults.',
    ],
    checks: [
      {
        id: 'dft-at-1',
        question: 'What are the three core algorithmic steps of structural ATPG?',
        options: [
          'Floorplanning, placement, and routing',
          'Fault excitation, path sensitization (propagation), and line justification',
          'Parsing, synthesis, and GDSII stream-out',
          'Clock gating, power gating, and DVFS',
        ],
        correctIndex: 1,
        explanation: 'ATPG excites the fault, propagates the discrepancy to an observable point, and justifies internal values to inputs.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'dft-bist-mbist',
    pathSlug: 'design-for-testability',
    orderIndex: 5,
    title: 'LBIST, MBIST, LFSR/MISR & March Algorithms',
    estimatedMinutes: 40,
    diagramKey: 'dft-scan-bist',
    relatedToolTitle: 'BIST & MBIST Studio',
    relatedToolRoute: '/dft/bist-dashboard',
    relatedToolNote: 'Simulate LFSR pattern generators, MISR signature compactors, and March C- memory tests.',
    introduction:
      'Built-In Self-Test moves pattern generation and response checking directly onto the silicon die so chips can test themselves at-speed in the field or with low-cost testers.',
    technicalDefinition:
      'Logic BIST (LBIST) pairs a Linear Feedback Shift Register (LFSR) pseudo-random pattern generator with a Multiple-Input Signature Register (MISR) response compactor. Memory BIST (MBIST) runs deterministic March algorithms (e.g., March C-) across embedded SRAM arrays to detect stuck-at, transition, address-decoder, and coupling faults.',
    exampleHeading: 'Primitive Polynomial LFSR & MISR Aliasing',
    exampleDetail:
      'An n-bit maximal-length LFSR cycles through 2^n - 1 non-zero states. An m-bit MISR compresses millions of response bits into one m-bit signature with aliasing probability ≈ 2^(-m).',
    workedExample:
      'March C- elements:\n{ ↕(w0); ↑(r0,w1); ↑(r1,w0); ↓(r0,w1); ↓(r1,w0); ↕(r0) } — complexity 10N operations for an N-word SRAM.',
    vlsiApplications: [
      'Power-on self-test (POST) in automotive ADAS and aerospace processors',
      'Embedded SRAM/ROM testing and spare row/column repair (BISR)',
    ],
    formulas: [
      { label: 'Maximal LFSR Period', formula: 'Period = 2^n - 1', meaning: 'Excludes the all-zero lockup state.' },
      { label: 'MISR Aliasing Probability', formula: 'P_alias ≈ 2^(-m)', meaning: 'A 32-bit MISR has < 1 in 4 billion chance of masking a fault.' },
    ],
    advantages: [
      'Enables at-speed testing without expensive high-pin-count external ATE equipment.',
    ],
    limitations: [
      'Random-pattern-resistant (RPR) faults in LBIST require test-point insertion or weighted patterns.',
    ],
    demoSteps: [
      'Open BIST & MBIST Studio (/dft/bist-dashboard).',
      'Step through an LFSR sequence, observe MISR signature compaction, and run a March C- SRAM test with injected faults.',
    ],
    checks: [
      {
        id: 'dft-bi-1',
        question: 'What is the maximum non-repeating sequence length of a 4-bit maximal-length LFSR?',
        options: ['8', '15', '16', '32'],
        correctIndex: 1,
        explanation: '2^4 - 1 = 15 states (the all-zero state locks up a standard XOR LFSR).',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'dft-fault-coverage',
    pathSlug: 'design-for-testability',
    orderIndex: 6,
    title: 'Fault Simulation & Fault Coverage Measurement',
    estimatedMinutes: 30,
    diagramKey: 'dft-scan-bist',
    relatedToolTitle: 'Fault Simulation & Coverage Studio',
    relatedToolRoute: '/dft/fault-analysis-dashboard',
    relatedToolNote: 'Run fault simulation and inspect detected, undetected, and untestable fault buckets.',
    introduction:
      'Fault simulation grades how effectively a set of ATPG or BIST patterns detects modeled faults across the gate-level circuit.',
    technicalDefinition:
      'Fault Coverage = (Detected Faults / Total Modeled Faults) × 100%, while Test Coverage = (Detected Faults / Total Detectable Faults) × 100% after excluding proven redundant/untestable faults.',
    exampleHeading: 'Fault Coverage Saturation Curve',
    exampleDetail:
      'The first 20% of patterns typically catch 80%+ of easy faults; reaching 99% requires targeted patterns for deep, low-observability cones.',
    workedExample:
      'Total faults = 500, Untestable/Redundant = 20, Detected = 456:\nFault Coverage = 456 / 500 = 91.2%\nTest Coverage = 456 / 480 = 95.0%.',
    vlsiApplications: [
      'Grading LBIST pseudo-random pattern counts vs ATPG top-up vectors',
      'Validating ISO 26262 diagnostic coverage targets',
    ],
    formulas: [
      { label: 'Fault Coverage (FC)', formula: 'FC = Detected / Total × 100%', meaning: 'Conservative metric including untestable faults.' },
      { label: 'Test Coverage (TC)', formula: 'TC = Detected / (Total - Untestable) × 100%', meaning: 'Measures effectiveness on physically detectable faults.' },
    ],
    advantages: [
      'Quantifies exact remaining blind spots so engineers can insert test points or extra patterns.',
    ],
    limitations: [
      'High modeled fault coverage does not prove zero physical defects—silicon defects beyond the model can still occur.',
    ],
    demoSteps: [
      'Open Fault Simulation Studio (/dft/fault-analysis-dashboard).',
      'Inspect the cumulative fault coverage curve and breakdown by fault class.',
    ],
    checks: [
      {
        id: 'dft-fc-1',
        question: 'Out of 200 total faults, 10 are proven untestable and 171 are detected. What is the Test Coverage?',
        options: ['85.5%', '90.0%', '95.0%', '81.0%'],
        correctIndex: 1,
        explanation: 'Detectable faults = 200 - 10 = 190. Test Coverage = 171 / 190 = 90.0%.',
      },
    ],
  }),
  buildLesson({
    lessonKey: 'dft-test-quality',
    pathSlug: 'design-for-testability',
    orderIndex: 7,
    title: 'Test Quality Analysis, Yield & Defect Level (DPPM)',
    estimatedMinutes: 30,
    diagramKey: 'dft-scan-bist',
    relatedToolTitle: 'Fault Simulation & Coverage Studio',
    relatedToolRoute: '/dft/fault-analysis-dashboard',
    relatedToolNote: 'Evaluate Williams-Brown defect level (DPPM) and test escape risk.',
    introduction:
      'Every percent of fault coverage matters exponentially at high manufacturing volumes: the difference between 95% and 99.5% coverage determines whether thousands of faulty chips reach customers.',
    technicalDefinition:
      'Defect Level (DL), expressed in Defective Parts Per Million (DPPM), estimates the fraction of shipped chips passing manufacturing test that still contain physical defects, classically modeled by the Williams-Brown equation.',
    exampleHeading: 'Williams-Brown Defect Level Calculation',
    exampleDetail:
      'Even at 90% wafer yield, 90% fault coverage leaks ~10,480 DPPM (>1% bad chips!). Raising coverage to 99% drops DPPM by ~10×.',
    workedExample:
      'Williams-Brown formula: DL = 1 - Y^(1 - T)\nWith Yield Y = 0.80 and Fault Coverage T = 0.99:\nDL = 1 - 0.80^0.01 = 0.00223 -> ~2,230 DPPM.',
    vlsiApplications: [
      'Automotive zero-defect quality targets (<10 DPPM)',
      'Balancing test-time cost on ATE vs field return RMA risk',
    ],
    formulas: [
      { label: 'Williams-Brown Defect Level', formula: 'DL = 1 - Y^(1 - T)', meaning: 'Y = manufacturing yield (0..1), T = fault coverage (0..1).' },
      { label: 'DPPM', formula: 'DPPM = DL × 1,000,000', meaning: 'Estimated defective shipped chips per million.' },
    ],
    advantages: [
      'Connects engineering fault coverage directly to business reliability and safety metrics.',
    ],
    limitations: [
      'Assumes uniform defect probability and independent modeled faults; real silicon exhibits defect clustering.',
    ],
    demoSteps: [
      'Open Fault Simulation Studio (/dft/fault-analysis-dashboard) and inspect the Test Quality & DPPM panel.',
      'Compare projected DPPM at 90%, 98%, and 99.5% fault coverage.',
    ],
    checks: [
      {
        id: 'dft-tq-1',
        question: 'In the Williams-Brown model DL = 1 - Y^(1 - T), what happens to Defect Level (DPPM) as fault coverage T approaches 1.0?',
        options: ['DPPM increases exponentially', 'DPPM approaches 0', 'DPPM equals Yield Y', 'DPPM becomes 1,000,000'],
        correctIndex: 1,
        explanation: 'As T -> 1, (1 - T) -> 0, Y^0 -> 1, and DL = 1 - 1 = 0.',
      },
    ],
  }),
];
