import type {
  CircuitAssessmentConfig,
  HdlAssessmentConfig,
  LmsAssessmentQuestionSeed,
  LmsAssessmentType,
  LmsProjectDifficulty,
} from '../types/lms.ts';

export interface AssessmentSeed {
  slug: string;
  title: string;
  assessmentType: LmsAssessmentType;
  pathSlug: string;
  difficulty: LmsProjectDifficulty;
  passingPercent: number;
  maxAttempts: number;
  showAnswersAfterSubmit: boolean;
  randomizeQuestions: boolean;
  config: Partial<HdlAssessmentConfig & CircuitAssessmentConfig>;
  questions: LmsAssessmentQuestionSeed[];
}

export interface AchievementDefinition {
  key: string;
  title: string;
  description: string;
  criteria: string;
  category: 'HDL' | 'Digital Logic' | 'Verification' | 'Projects' | 'DFT';
}

export const LMS_ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  {
    key: 'first_verilog_program',
    title: 'First Verilog Program',
    description: 'Created and saved your first Verilog HDL project version in VLSI Studio.',
    criteria: 'Save at least 1 real Verilog project version in the Project Workspace.',
    category: 'HDL',
  },
  {
    key: 'first_successful_simulation',
    title: 'First Successful Simulation',
    description: 'Executed a genuine HDL simulation run that completed cleanly.',
    criteria: 'Complete at least 1 successful simulation run recorded in your account.',
    category: 'Verification',
  },
  {
    key: 'digital_logic_beginner',
    title: 'Digital Logic Beginner',
    description: 'Mastered introductory digital electronics concepts and passed the Digital Logic Quiz.',
    criteria: 'Complete at least 2 Digital Electronics lessons and pass the Digital Electronics Quiz.',
    category: 'Digital Logic',
  },
  {
    key: 'half_adder_designer',
    title: 'Half Adder Designer',
    description: 'Constructed and verified a functionally accurate Half Adder circuit against all 4 truth-table rows.',
    criteria: 'Pass the Half Adder Circuit Design Assessment or Half Adder HDL Coding Assessment.',
    category: 'Digital Logic',
  },
  {
    key: 'rtl_explorer',
    title: 'RTL Explorer',
    description: 'Completed foundational Verilog HDL and RTL Design lessons.',
    criteria: 'Complete at least 3 lessons across the Verilog HDL or RTL Design & Verification paths.',
    category: 'HDL',
  },
  {
    key: 'waveform_analyst',
    title: 'Waveform Analyst',
    description: 'Demonstrated waveform, simulation, and timing analysis proficiency.',
    criteria: 'Complete the Waveform Analysis lesson and pass the VLSI Concept Assessment.',
    category: 'Verification',
  },
  {
    key: 'first_completed_vlsi_project',
    title: 'First Completed VLSI Project',
    description: 'Submitted a VLSI project that passed automated verification or instructor approval.',
    criteria: 'Have at least 1 project submission marked approved or passing automated verification.',
    category: 'Projects',
  },
  {
    key: 'dft_fundamentals_completed',
    title: 'DFT Fundamentals Completed',
    description: 'Completed Design for Testability lessons covering scan chains, fault models, and BIST.',
    criteria: 'Complete at least 3 lessons in Path 6: Design for Testability.',
    category: 'DFT',
  },
];

export const LMS_ASSESSMENTS: AssessmentSeed[] = [
  // ===================== TYPE A: TOPIC-BASED QUIZZES =====================
  {
    slug: 'quiz-digital-electronics-core',
    title: 'Digital Electronics Core Quiz',
    assessmentType: 'quiz',
    pathSlug: 'digital-electronics',
    difficulty: 'Beginner',
    passingPercent: 70,
    maxAttempts: 5,
    showAnswersAfterSubmit: true,
    randomizeQuestions: true,
    config: {},
    questions: [
      {
        questionType: 'mcq',
        prompt: 'Which gate produces a logic 1 output ONLY when its two inputs differ?',
        options: ['AND', 'OR', 'XOR', 'XNOR'],
        correctAnswer: { selectedIndex: 2 },
        points: 20,
        explanation: 'XOR outputs 1 when inputs are (0,1) or (1,0), and 0 when inputs are equal.',
        topicTag: 'Logic Gates',
        orderIndex: 1,
      },
      {
        questionType: 'true_false',
        prompt: 'True or False: A hold-time violation in a synchronous register path can be resolved by lowering the clock frequency.',
        options: ['True', 'False'],
        correctAnswer: { booleanValue: false },
        points: 20,
        explanation: 'Hold timing is checked on the same active clock edge and is independent of clock period T_clk.',
        topicTag: 'Sequential Circuits',
        orderIndex: 2,
      },
      {
        questionType: 'fill_blank',
        prompt: 'In Boolean algebra, which theorem states that (A · B)\' = A\' + B\'? (Enter the mathematician’s surname)',
        options: [],
        correctAnswer: { acceptedStrings: ['demorgan', 'de morgan', "de morgan's", 'demorgans'] },
        points: 20,
        explanation: 'De Morgan’s theorem converts complemented products into sums of complements (and vice versa).',
        topicTag: 'Boolean Algebra',
        orderIndex: 3,
      },
      {
        questionType: 'numerical',
        prompt: 'How many unique binary states can a 5-bit synchronous counter represent? (Enter an integer)',
        options: [],
        correctAnswer: { numericValue: 32, tolerance: 0 },
        points: 20,
        explanation: 'An N-bit binary counter has 2^N states; 2^5 = 32.',
        topicTag: 'Counters',
        orderIndex: 4,
      },
      {
        questionType: 'mcq',
        prompt: 'What is the 4-bit two’s complement binary representation of decimal -3?',
        options: ['1101', '1011', '0011', '1110'],
        correctAnswer: { selectedIndex: 0 },
        points: 20,
        explanation: '+3 = 0011 -> invert 1100 -> add 1 = 1101 (-8 + 4 + 0 + 1 = -3).',
        topicTag: 'Number Systems',
        orderIndex: 5,
      },
    ],
  },
  {
    slug: 'quiz-verilog-hdl-mastery',
    title: 'Verilog HDL Syntax & Modeling Quiz',
    assessmentType: 'quiz',
    pathSlug: 'verilog-hdl',
    difficulty: 'Intermediate',
    passingPercent: 75,
    maxAttempts: 4,
    showAnswersAfterSubmit: true,
    randomizeQuestions: true,
    config: {},
    questions: [
      {
        questionType: 'mcq',
        prompt: 'Which assignment operator should be used inside an always @(posedge clk) block to model edge-triggered flip-flops?',
        options: ['Blocking (=)', 'Non-blocking (<=)', 'Continuous assign', 'Equality (==)'],
        correctAnswer: { selectedIndex: 1 },
        points: 25,
        explanation: 'Non-blocking (<=) prevents race conditions across flip-flops updated on the same clock edge.',
        topicTag: 'Procedural Blocks',
        orderIndex: 1,
      },
      {
        questionType: 'true_false',
        prompt: 'True or False: Leaving an output unassigned in one branch of an always @(*) block can cause synthesis to infer an unintended latch.',
        options: ['True', 'False'],
        correctAnswer: { booleanValue: true },
        points: 25,
        explanation: 'To preserve the previous value on the unassigned path, synthesis infers a level-sensitive latch.',
        topicTag: 'Combinational Modeling',
        orderIndex: 2,
      },
      {
        questionType: 'fill_blank',
        prompt: 'Which Verilog system task terminates a simulation cleanly from a testbench? (Include the $ prefix)',
        options: [],
        correctAnswer: { acceptedStrings: ['$finish', '$finish;'] },
        points: 25,
        explanation: '$finish terminates the simulation process cleanly without hanging the simulator.',
        topicTag: 'Testbench Development',
        orderIndex: 3,
      },
      {
        questionType: 'numerical',
        prompt: 'How many bits wide is the vector declared as reg [15:4] data_bus;? (Enter an integer)',
        options: [],
        correctAnswer: { numericValue: 12, tolerance: 0 },
        points: 25,
        explanation: 'Width = MSB - LSB + 1 = 15 - 4 + 1 = 12 bits.',
        topicTag: 'Data Types',
        orderIndex: 4,
      },
    ],
  },

  // ===================== TYPE B: HDL CODING ASSESSMENTS =====================
  {
    slug: 'hdl-half-adder-coding',
    title: 'HDL Coding Assessment: Synthesizable Half Adder',
    assessmentType: 'hdl_coding',
    pathSlug: 'verilog-hdl',
    difficulty: 'Beginner',
    passingPercent: 100,
    maxAttempts: 5,
    showAnswersAfterSubmit: false,
    randomizeQuestions: false,
    config: {
      moduleName: 'half_adder',
      specificationSummary:
        'Implement module half_adder(input wire a, input wire b, output wire sum, output wire carry) where sum = a ^ b and carry = a & b. Your submission is compiled and simulated against a locked server-side testbench checking all 4 truth-table combinations.',
      starterVerilog: `module half_adder (
  input  wire a,
  input  wire b,
  output wire sum,
  output wire carry
);
  // Write your synthesizable Verilog implementation here:
  assign sum   = 1'b0;
  assign carry = 1'b0;
endmodule
`,
      referenceTestbench: `\`timescale 1ns/1ps
module tb_eval_half_adder;
  reg a, b;
  wire sum, carry;
  integer i, passed, failed;

  half_adder dut (.a(a), .b(b), .sum(sum), .carry(carry));

  initial begin
    passed = 0; failed = 0;
    for (i = 0; i < 4; i = i + 1) begin
      {a, b} = i[1:0];
      #10;
      if (sum === (a ^ b) && carry === (a & b)) begin
        passed = passed + 1;
      end else begin
        $display("EVAL_CASE_FAIL a=%b b=%b got_sum=%b got_carry=%b", a, b, sum, carry);
        failed = failed + 1;
      end
    end
    $display("EVAL_SUMMARY passed=%0d total=4 failed=%0d", passed, failed);
    if (failed == 0 && passed == 4) $display("EVAL_RESULT_PASS");
    else $display("EVAL_RESULT_FAIL");
    $finish;
  end
endmodule
`,
      requiredPassToken: 'EVAL_RESULT_PASS',
      forbiddenFailToken: 'EVAL_RESULT_FAIL',
      expectedTestCount: 4,
    },
    questions: [
      {
        questionType: 'hdl',
        prompt: 'Write a synthesizable Verilog module named half_adder(a, b, sum, carry) that satisfies all 4 binary addition cases.',
        options: [],
        correctAnswer: {},
        points: 100,
        explanation: 'A valid Half Adder assigns sum = a ^ b and carry = a & b, passing all 4 server-side testbench checks.',
        topicTag: 'Verilog HDL',
        orderIndex: 1,
      },
    ],
  },
  {
    slug: 'hdl-mux4to1-coding',
    title: 'HDL Coding Assessment: 4:1 Multiplexer',
    assessmentType: 'hdl_coding',
    pathSlug: 'verilog-hdl',
    difficulty: 'Intermediate',
    passingPercent: 100,
    maxAttempts: 5,
    showAnswersAfterSubmit: false,
    randomizeQuestions: false,
    config: {
      moduleName: 'mux4to1',
      specificationSummary:
        'Implement module mux4to1(input wire [3:0] d0, d1, d2, d3, input wire [1:0] sel, output reg [3:0] y) that routes d0..d3 to y based on sel without inferring latches.',
      starterVerilog: `module mux4to1 (
  input  wire [3:0] d0,
  input  wire [3:0] d1,
  input  wire [3:0] d2,
  input  wire [3:0] d3,
  input  wire [1:0] sel,
  output reg  [3:0] y
);
  always @(*) begin
    // Implement latch-free 4:1 selection
    y = 4'd0;
  end
endmodule
`,
      referenceTestbench: `\`timescale 1ns/1ps
module tb_eval_mux4to1;
  reg [3:0] d0, d1, d2, d3;
  reg [1:0] sel;
  wire [3:0] y;
  integer passed, failed;

  mux4to1 dut (.d0(d0), .d1(d1), .d2(d2), .d3(d3), .sel(sel), .y(y));

  initial begin
    passed = 0; failed = 0;
    d0 = 4'hA; d1 = 4'h5; d2 = 4'hC; d3 = 4'h3;
    sel = 2'b00; #10; if (y === 4'hA) passed = passed + 1; else failed = failed + 1;
    sel = 2'b01; #10; if (y === 4'h5) passed = passed + 1; else failed = failed + 1;
    sel = 2'b10; #10; if (y === 4'hC) passed = passed + 1; else failed = failed + 1;
    sel = 2'b11; #10; if (y === 4'h3) passed = passed + 1; else failed = failed + 1;
    $display("EVAL_SUMMARY passed=%0d total=4 failed=%0d", passed, failed);
    if (failed == 0 && passed == 4) $display("EVAL_RESULT_PASS");
    else $display("EVAL_RESULT_FAIL");
    $finish;
  end
endmodule
`,
      requiredPassToken: 'EVAL_RESULT_PASS',
      forbiddenFailToken: 'EVAL_RESULT_FAIL',
      expectedTestCount: 4,
    },
    questions: [
      {
        questionType: 'hdl',
        prompt: 'Implement module mux4to1(d0, d1, d2, d3, sel, y) and verify it against the locked testbench.',
        options: [],
        correctAnswer: {},
        points: 100,
        explanation: 'A case(sel) statement with default routes each 4-bit input channel cleanly.',
        topicTag: 'Combinational Modeling',
        orderIndex: 1,
      },
    ],
  },

  // ===================== TYPE C: CIRCUIT DESIGN ASSESSMENTS =====================
  {
    slug: 'circuit-half-adder-design',
    title: 'Circuit Design Assessment: Gate-Level Half Adder',
    assessmentType: 'circuit_design',
    pathSlug: 'digital-electronics',
    difficulty: 'Beginner',
    passingPercent: 100,
    maxAttempts: 5,
    showAnswersAfterSubmit: true,
    randomizeQuestions: false,
    config: {
      specificationSummary:
        'Connect logic gates between primary inputs A, B and primary outputs Sum, Carry so the circuit satisfies the exact Half Adder truth table across all 4 input rows. Validated natively by the server-side Digital Logic Circuit Evaluator.',
      inputNames: ['A', 'B'],
      outputNames: ['Sum', 'Carry'],
      expectedRows: [
        { inputs: { A: 0, B: 0 }, outputs: { Sum: 0, Carry: 0 } },
        { inputs: { A: 0, B: 1 }, outputs: { Sum: 1, Carry: 0 } },
        { inputs: { A: 1, B: 0 }, outputs: { Sum: 1, Carry: 0 } },
        { inputs: { A: 1, B: 1 }, outputs: { Sum: 0, Carry: 1 } },
      ],
      starterGraph: {
        nodes: [
          { id: 'in_a', kind: 'INPUT', label: 'A', value: 0, position: { x: 60, y: 80 } },
          { id: 'in_b', kind: 'INPUT', label: 'B', value: 0, position: { x: 60, y: 200 } },
          { id: 'out_sum', kind: 'OUTPUT', label: 'Sum', position: { x: 460, y: 80 } },
          { id: 'out_carry', kind: 'OUTPUT', label: 'Carry', position: { x: 460, y: 200 } },
        ],
        wires: [],
      },
    },
    questions: [
      {
        questionType: 'circuit',
        prompt: 'Add gates and wires to implement Sum = A XOR B and Carry = A AND B, then submit for exhaustive truth-table verification.',
        options: [],
        correctAnswer: {},
        points: 100,
        explanation: 'Place an XOR gate driving Sum and an AND gate driving Carry, both fed by inputs A and B.',
        topicTag: 'Combinational Circuits',
        orderIndex: 1,
      },
    ],
  },
  {
    slug: 'circuit-nand-inverter-and',
    title: 'Circuit Design Assessment: Universal NAND-Only AND Gate',
    assessmentType: 'circuit_design',
    pathSlug: 'digital-electronics',
    difficulty: 'Intermediate',
    passingPercent: 100,
    maxAttempts: 5,
    showAnswersAfterSubmit: true,
    randomizeQuestions: false,
    config: {
      specificationSummary:
        'Construct an AND function Y = A · B using ONLY NAND gates (no AND/OR/NOT gates permitted). Evaluated exhaustively on the server.',
      inputNames: ['A', 'B'],
      outputNames: ['Y'],
      allowedGates: ['NAND'],
      expectedRows: [
        { inputs: { A: 0, B: 0 }, outputs: { Y: 0 } },
        { inputs: { A: 0, B: 1 }, outputs: { Y: 0 } },
        { inputs: { A: 1, B: 0 }, outputs: { Y: 0 } },
        { inputs: { A: 1, B: 1 }, outputs: { Y: 1 } },
      ],
      starterGraph: {
        nodes: [
          { id: 'in_a', kind: 'INPUT', label: 'A', value: 0, position: { x: 60, y: 80 } },
          { id: 'in_b', kind: 'INPUT', label: 'B', value: 0, position: { x: 60, y: 200 } },
          { id: 'out_y', kind: 'OUTPUT', label: 'Y', position: { x: 480, y: 140 } },
        ],
        wires: [],
      },
    },
    questions: [
      {
        questionType: 'circuit',
        prompt: 'Implement Y = A AND B using strictly NAND gates (hint: cascade a NAND gate into a second NAND gate acting as an inverter).',
        options: [],
        correctAnswer: {},
        points: 100,
        explanation: 'NAND(NAND(A, B), NAND(A, B)) = ((A · B)\')\' = A · B.',
        topicTag: 'Universal Gates',
        orderIndex: 1,
      },
    ],
  },

  // ===================== TYPE D: VLSI CONCEPT ASSESSMENTS =====================
  {
    slug: 'concept-vlsi-full-flow',
    title: 'VLSI Full-Flow Concept Assessment (RTL -> PPA -> PnR -> DFT)',
    assessmentType: 'concept',
    pathSlug: 'synthesis-ppa',
    difficulty: 'Advanced',
    passingPercent: 70,
    maxAttempts: 4,
    showAnswersAfterSubmit: true,
    randomizeQuestions: true,
    config: {},
    questions: [
      {
        questionType: 'numerical',
        prompt: 'Timing Analysis: A flip-flop path has T_clk = 10.0 ns, t_cq = 0.5 ns, t_comb = 7.5 ns, t_setup = 0.5 ns, and zero skew. What is the Setup Slack in ns? (Enter number)',
        options: [],
        correctAnswer: { numericValue: 1.5, tolerance: 0.05 },
        points: 20,
        explanation: 'AAT = 0.5 + 7.5 = 8.0 ns; RAT = 10.0 - 0.5 = 9.5 ns; Slack = 9.5 - 8.0 = +1.5 ns.',
        topicTag: 'Timing Analysis',
        orderIndex: 1,
      },
      {
        questionType: 'mcq',
        prompt: 'Physical Design: Which verification check proves that layout polygons electrically match the synthesized gate-level netlist?',
        options: ['DRC', 'LVS', 'CTS', 'STA'],
        correctAnswer: { selectedIndex: 1 },
        points: 20,
        explanation: 'LVS (Layout Versus Schematic) extracts the layout circuit and verifies isomorphism against the netlist.',
        topicTag: 'Physical Verification',
        orderIndex: 2,
      },
      {
        questionType: 'mcq',
        prompt: 'Waveform Analysis: A register output displays red "X" right after time 0 until cycle 3. What is the most likely root cause?',
        options: [
          'Clock frequency is too high',
          'Missing or unasserted reset initialization on that register',
          'Excessive metal routing congestion',
          'Scan chain length exceeded 4',
        ],
        correctAnswer: { selectedIndex: 1 },
        points: 20,
        explanation: 'Flip-flops initialize to unknown X in simulation until reset or valid data is clocked in.',
        topicTag: 'Waveform Analysis',
        orderIndex: 3,
      },
      {
        questionType: 'mcq',
        prompt: 'Power Analysis: Scaling supply voltage VDD from 1.0V down to 0.8V reduces dynamic capacitive switching power by what percentage (at constant frequency)?',
        options: ['20%', '36%', '50%', '64%'],
        correctAnswer: { selectedIndex: 1 },
        points: 20,
        explanation: 'Dynamic power scales with VDD²: 0.8² = 0.64 -> 36% reduction.',
        topicTag: 'PPA & Power',
        orderIndex: 4,
      },
      {
        questionType: 'mcq',
        prompt: 'DFT & Scan: In a mux-D scan chain, asserting Scan Enable (SE = 1) places all scan flip-flops into which mode?',
        options: ['Functional capture mode', 'Serial shift mode (SI -> Q -> SO)', 'Power-down sleep mode', 'Asynchronous clear'],
        correctAnswer: { selectedIndex: 1 },
        points: 20,
        explanation: 'SE=1 selects the Scan-In input on every scan cell to shift test vectors serially.',
        topicTag: 'Design for Testability',
        orderIndex: 5,
      },
    ],
  },
];
