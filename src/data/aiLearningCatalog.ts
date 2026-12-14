import type { AiLearningCategorySpec } from '../types/aiAssistant.ts';

export const AI_AUTHORITY_DISCLAIMER =
  'Engineering Authority Rule: AI assists with VLSI coding, explanation, and optimization hypotheses. Actual EDA tools (Icarus Verilog, Yosys, OpenROAD, DRC/LVS, and DFT simulators) remain the sole authority for correctness, timing, area, and signoff.';

export const AI_TESTBENCH_PRESETS: {
  id: string;
  label: string;
  moduleName: string;
  portsSummary: string;
  clockReset: string;
  scenarios: string;
  rtlCode: string;
}[] = [
  {
    id: 'logic_gates',
    label: 'AND / OR / XOR Gate Unit',
    moduleName: 'logic_gate_unit',
    portsSummary: 'input a, input b, output y_and, output y_or, output y_xor',
    clockReset: 'Combinational (no clock or reset)',
    scenarios: 'All 4 input combinations (00, 01, 10, 11) with self-checking assertions',
    rtlCode: `module logic_gate_unit (
  input  wire a,
  input  wire b,
  output wire y_and,
  output wire y_or,
  output wire y_xor
);
  assign y_and = a & b;
  assign y_or  = a | b;
  assign y_xor = a ^ b;
endmodule
`,
  },
  {
    id: 'half_adder',
    label: 'Half Adder',
    moduleName: 'half_adder',
    portsSummary: 'input a, input b, output sum, output carry',
    clockReset: 'Combinational (no clock or reset)',
    scenarios: 'Exhaustive 2-bit truth table check for sum and carry',
    rtlCode: `module half_adder (
  input  wire a,
  input  wire b,
  output wire sum,
  output wire carry
);
  assign sum   = a ^ b;
  assign carry = a & b;
endmodule
`,
  },
  {
    id: 'full_adder',
    label: 'Full Adder',
    moduleName: 'full_adder',
    portsSummary: 'input a, input b, input cin, output sum, output cout',
    clockReset: 'Combinational (no clock or reset)',
    scenarios: 'All 8 input combinations (000..111) comparing {cout, sum} == a + b + cin',
    rtlCode: `module full_adder (
  input  wire a,
  input  wire b,
  input  wire cin,
  output wire sum,
  output wire cout
);
  assign {cout, sum} = a + b + cin;
endmodule
`,
  },
  {
    id: 'mux4to1',
    label: '4:1 Multiplexer',
    moduleName: 'mux4to1',
    portsSummary: 'input [3:0] d, input [1:0] sel, output reg y',
    clockReset: 'Combinational',
    scenarios: 'Select each channel 0..3 with alternating bit patterns (4\'b1010, 4\'b0101)',
    rtlCode: `module mux4to1 (
  input  wire [3:0] d,
  input  wire [1:0] sel,
  output reg        y
);
  always @(*) begin
    case (sel)
      2'b00: y = d[0];
      2'b01: y = d[1];
      2'b10: y = d[2];
      default: y = d[3];
    endcase
  end
endmodule
`,
  },
  {
    id: 'decoder_2to4',
    label: '2-to-4 Decoder with Enable',
    moduleName: 'decoder_2to4',
    portsSummary: 'input en, input [1:0] sel, output reg [3:0] y',
    clockReset: 'Combinational',
    scenarios: 'Verify en=0 forces y=4\'b0000 and en=1 asserts one-hot output for sel=0..3',
    rtlCode: `module decoder_2to4 (
  input  wire       en,
  input  wire [1:0] sel,
  output reg  [3:0] y
);
  always @(*) begin
    if (!en) y = 4'b0000;
    else     y = 4'b0001 << sel;
  end
endmodule
`,
  },
  {
    id: 'counter_4bit',
    label: '4-Bit Synchronous Up Counter',
    moduleName: 'up_counter_4bit',
    portsSummary: 'input clk, input rst, input en, output reg [3:0] count',
    clockReset: '10ns clock period, synchronous active-high reset',
    scenarios: 'Reset assertion, enable hold, count 0..15, wrap-around 15->0, mid-run reset',
    rtlCode: `module up_counter_4bit (
  input  wire       clk,
  input  wire       rst,
  input  wire       en,
  output reg  [3:0] count
);
  always @(posedge clk) begin
    if (rst) count <= 4'b0000;
    else if (en) count <= count + 4'b0001;
  end
endmodule
`,
  },
  {
    id: 'register_8bit',
    label: '8-Bit Loadable Register',
    moduleName: 'reg8_load',
    portsSummary: 'input clk, input rst, input load, input [7:0] d, output reg [7:0] q',
    clockReset: '10ns clock, synchronous active-high reset',
    scenarios: 'Reset to 0x00, load 0xA5, hold when load=0, boundary values 0x00 and 0xFF',
    rtlCode: `module reg8_load (
  input  wire       clk,
  input  wire       rst,
  input  wire       load,
  input  wire [7:0] d,
  output reg  [7:0] q
);
  always @(posedge clk) begin
    if (rst) q <= 8'h00;
    else if (load) q <= d;
  end
endmodule
`,
  },
  {
    id: 'fsm_101',
    label: 'Sequence Detector (101 FSM)',
    moduleName: 'seq_detector_101',
    portsSummary: 'input clk, input rst, input din, output reg detected',
    clockReset: '10ns clock, synchronous active-high reset',
    scenarios: 'Reset state, non-matching stream 000, matching stream 101, overlapping 10101',
    rtlCode: `module seq_detector_101 (
  input  wire clk,
  input  wire rst,
  input  wire din,
  output reg  detected
);
  localparam [1:0] S0 = 2'b00, S1 = 2'b01, S2 = 2'b10;
  reg [1:0] state, next_state;
  always @(posedge clk) begin
    if (rst) state <= S0;
    else     state <= next_state;
  end
  always @(*) begin
    next_state = state;
    detected = 1'b0;
    case (state)
      S0: next_state = din ? S1 : S0;
      S1: next_state = din ? S1 : S2;
      S2: begin
        detected = din;
        next_state = din ? S1 : S0;
      end
      default: next_state = S0;
    endcase
  end
endmodule
`,
  },
];

export const AI_LEARNING_CATEGORIES: AiLearningCategorySpec[] = [
  {
    id: 'digital-logic',
    title: 'Digital Logic',
    stageRef: 'Stage 3',
    summary: 'Binary number systems, combinational gates, multiplexers, adders, and clocked flip-flops.',
    keyDefinitions: [
      { term: 'Combinational Logic', definition: 'Outputs depend strictly on present inputs with no memory state.' },
      { term: 'Sequential Logic', definition: 'Outputs depend on present inputs and stored state updated on clock edges.' },
    ],
    stepByStepExample: [
      '1. List all inputs and required outputs in a truth table.',
      '2. Identify minterms where each output is logic 1.',
      '3. Implement with basic gates or standard mux/adder blocks and verify every input row.',
    ],
    exampleVerilog: `module mux2 (input wire a, input wire b, input wire sel, output wire y);
  assign y = sel ? b : a;
endmodule`,
    knowledgeCheck: {
      question: 'Which circuit element stores 1 bit of state strictly on an active clock edge?',
      options: ['AND gate', 'D Flip-Flop', '2:1 Multiplexer', 'Half Adder'],
      correctIndex: 1,
      explanation: 'A D flip-flop samples input D on the clock edge and holds Q until the next clock edge.',
    },
  },
  {
    id: 'boolean-algebra',
    title: 'Boolean Algebra',
    stageRef: 'Stage 3',
    summary: 'Algebraic identities, De Morgan laws, canonical SOP/POS forms, and gate reduction.',
    keyDefinitions: [
      { term: 'De Morgan Theorem', definition: '~(A & B) = (~A) | (~B) and ~(A | B) = (~A) & (~B).' },
      { term: 'Canonical SOP', definition: 'Sum of minterms where each product term contains every input variable.' },
    ],
    stepByStepExample: [
      '1. Start with F = A·B + A·B\'.',
      '2. Factor common term A: F = A·(B + B\').',
      '3. Apply Complement Law (B + B\' = 1): F = A.',
    ],
    exampleVerilog: `module reduced_expr (input wire a, input wire b, output wire f);
  // Equivalent to (a & b) | (a & ~b)
  assign f = a;
endmodule`,
    knowledgeCheck: {
      question: 'What does (A & B) | (A & ~B) simplify to in Boolean algebra?',
      options: ['B', 'A', 'A ^ B', '1'],
      correctIndex: 1,
      explanation: 'Factoring A gives A & (B | ~B) = A & 1 = A.',
    },
  },
  {
    id: 'k-maps',
    title: 'Karnaugh Maps (K-Maps)',
    stageRef: 'Stage 3',
    summary: 'Visual Gray-code grouping of adjacent minterms into minimal prime implicants.',
    keyDefinitions: [
      { term: 'Gray Code Ordering', definition: 'Adjacent cells differ by only one variable bit (00, 01, 11, 10).' },
      { term: 'Essential Prime Implicant', definition: 'A maximal power-of-2 group covering at least one minterm no other group covers.' },
    ],
    stepByStepExample: [
      '1. Arrange K-map rows and columns in Gray code (00, 01, 11, 10).',
      '2. Group adjacent 1s (and optional don\'t-cares X) in sizes of 1, 2, 4, or 8, including wrap-around edges.',
      '3. Drop variables that change across the group and keep variables that stay constant.',
    ],
    exampleVerilog: `module majority3 (input wire a, input wire b, input wire c, output wire y);
  // Minimal SOP from 3-variable K-map
  assign y = (a & b) | (b & c) | (a & c);
endmodule`,
    knowledgeCheck: {
      question: 'Why must K-map axes use Gray code (00, 01, 11, 10) instead of binary order?',
      options: [
        'To reduce table rows by half',
        'So adjacent cells differ by exactly one bit, enabling algebraic elimination',
        'To allow groups of 3 cells',
        'Because Verilog requires Gray-coded ports',
      ],
      correctIndex: 1,
      explanation: 'Adjacent cells differing by 1 bit allow combining X·Y + X·Y\' = X directly.',
    },
  },
  {
    id: 'verilog',
    title: 'Verilog HDL',
    stageRef: 'Stage 5',
    summary: 'Module ports, wire vs reg, continuous assign, always blocks, blocking vs non-blocking assignments.',
    keyDefinitions: [
      { term: 'Non-Blocking (<=)', definition: 'Used in clocked always @(posedge clk) blocks so flip-flops update concurrently.' },
      { term: 'Blocking (=)', definition: 'Used in combinational always @(*) blocks for sequential evaluation order.' },
    ],
    stepByStepExample: [
      '1. Declare module inputs/outputs with explicit widths.',
      '2. Use always @(posedge clk) with <= for registers.',
      '3. Use always @(*) with = and default assignments to avoid unintended latches.',
    ],
    exampleVerilog: `module dff_sync_rst (input wire clk, input wire rst, input wire d, output reg q);
  always @(posedge clk) begin
    if (rst) q <= 1'b0;
    else     q <= d;
  end
endmodule`,
    knowledgeCheck: {
      question: 'Which assignment operator is standard inside clocked sequential always @(posedge clk) blocks?',
      options: ['Blocking (=)', 'Non-blocking (<=)', 'Continuous assign', 'Force/release'],
      correctIndex: 1,
      explanation: 'Non-blocking (<=) avoids race conditions between flip-flops triggered on the same clock edge.',
    },
  },
  {
    id: 'systemverilog',
    title: 'SystemVerilog',
    stageRef: 'Stage 5',
    summary: 'Modern logic data type, always_ff, always_comb, enum FSM states, and compile-time safety.',
    keyDefinitions: [
      { term: 'always_comb', definition: 'Automatically infers sensitivity lists and checks for unintended latches.' },
      { term: 'always_ff', definition: 'Explicitly signals sequential flip-flop intent to compilers and linters.' },
    ],
    stepByStepExample: [
      '1. Replace reg/wire ambiguity with logic.',
      '2. Use typedef enum for readable FSM state encodings.',
      '3. Separate always_ff state register from always_comb next-state logic.',
    ],
    exampleVerilog: `// SystemVerilog style (for SV-capable tools)
// always_ff @(posedge clk) if (rst) q <= 0; else q <= d;`,
    knowledgeCheck: {
      question: 'What primary advantage does always_comb offer over legacy always @(a or b)?',
      options: [
        'It synthesizes faster silicon automatically',
        'It infers full sensitivity automatically and flags missing-branch latch risks',
        'It removes the need for testbenches',
        'It replaces clock trees',
      ],
      correctIndex: 1,
      explanation: 'always_comb prevents incomplete sensitivity lists and warns on inferred latches.',
    },
  },
  {
    id: 'rtl-design',
    title: 'RTL Design',
    stageRef: 'Stage 6.1–6.2',
    summary: 'Register-Transfer Level modeling, datapath + control FSM partitioning, and pipelining.',
    keyDefinitions: [
      { term: 'Datapath', definition: 'Arithmetic, muxes, and registers transforming data words.' },
      { term: 'Control FSM', definition: 'Finite-state machine orchestrating enable/select control signals cycle-by-cycle.' },
    ],
    stepByStepExample: [
      '1. Define cycle-by-cycle register transfers and interfaces.',
      '2. Split combinational next-state logic from clocked storage.',
      '3. Elaborate in the RTL viewer to verify zero unintended latches or floating nets.',
    ],
    exampleVerilog: `module pipe_add (input wire clk, input wire [7:0] a, b, output reg [8:0] sum_q);
  always @(posedge clk) sum_q <= a + b;
endmodule`,
    knowledgeCheck: {
      question: 'Adding a pipeline register stage in the middle of a long combinational path typically improves what?',
      options: ['Decreases total flip-flop count', 'Reduces critical path delay (improves Fmax)', 'Eliminates reset logic', 'Removes clock skew'],
      correctIndex: 1,
      explanation: 'Breaking a deep combinational cone with a register shortens the worst-case setup path per cycle at the cost of latency and extra FFs.',
    },
  },
  {
    id: 'simulation',
    title: 'HDL Simulation',
    stageRef: 'Stage 6.3–6.4',
    summary: 'Event-driven simulation, self-checking testbenches, VCD dumps, and X/Z debugging.',
    keyDefinitions: [
      { term: 'X (Unknown)', definition: 'Uninitialized register or multi-driver bus contention.' },
      { term: 'Z (High-Impedance)', definition: 'Undriven/tri-stated net with no active driver.' },
    ],
    stepByStepExample: [
      '1. Instantiate DUT inside a testbench module with stimulus regs and output wires.',
      '2. Drive deterministic reset before normal vectors.',
      '3. Compare DUT outputs against expected values and inspect VCD traces on failure.',
    ],
    exampleVerilog: `initial begin
  $dumpfile("wave.vcd");
  $dumpvars(0, testbench);
end`,
    knowledgeCheck: {
      question: 'What is the most common cause of an X state on a register output at t=0 in Verilog simulation?',
      options: ['Clock frequency too high', 'Register has not been initialized or reset yet', 'Too many wire declarations', 'VCD file too large'],
      correctIndex: 1,
      explanation: 'Verilog reg variables start at X until explicitly reset or assigned a known 0/1 value.',
    },
  },
  {
    id: 'synthesis',
    title: 'RTL Synthesis',
    stageRef: 'Stage 6.7',
    summary: 'Elaboration, logic optimization, technology mapping to standard cells, and area/cell reports.',
    keyDefinitions: [
      { term: 'Technology Mapping', definition: 'Binding generic Boolean gates and FFs to concrete standard cells (e.g., SKY130).' },
      { term: 'Gate-Level Netlist', definition: 'Structural Verilog describing interconnected standard-cell instances.' },
    ],
    stepByStepExample: [
      '1. Run Yosys elaboration (read_verilog, hierarchy, proc).',
      '2. Optimize combinational logic (opt, fsm, techmap).',
      '3. Map to standard-cell Liberty (.lib) and inspect cell count and area statistics.',
    ],
    exampleVerilog: `// Synthesizable register with synchronous reset
always @(posedge clk) if (rst) q <= 1'b0; else q <= d;`,
    knowledgeCheck: {
      question: 'When can synthesis report valid silicon area in µm²?',
      options: [
        'Always from raw RTL line counts',
        'Only when mapped against a technology Liberty (.lib) library containing cell areas',
        'Whenever simulation passes',
        'From the VCD waveform file',
      ],
      correctIndex: 1,
      explanation: 'Physical cell area comes strictly from standard-cell Liberty library definitions.',
    },
  },
  {
    id: 'sta',
    title: 'Static Timing Concepts',
    stageRef: 'Stage 6.7–6.11',
    summary: 'Setup time, hold time, arrival time, required time, slack (WNS/TNS), and clock skew.',
    keyDefinitions: [
      { term: 'Setup Slack', definition: 'Required Time − Arrival Time; negative WNS means the clock period is too tight.' },
      { term: 'Hold Slack', definition: 'Ensures new data does not race through and corrupt the capturing flip-flop too early.' },
    ],
    stepByStepExample: [
      '1. Identify launch flip-flop, combinational path delay, and capture flip-flop.',
      '2. Check Setup: T_clk_q + T_comb + T_setup <= T_period + T_skew.',
      '3. Check Hold: T_clk_q + T_comb >= T_hold + T_skew.',
    ],
    exampleVerilog: `// Example SDC concept:
// create_clock -name clk -period 10.0 [get_ports clk]`,
    knowledgeCheck: {
      question: 'What does a negative Worst Negative Slack (WNS) on a setup path indicate?',
      options: [
        'The circuit meets timing with extra margin',
        'A data path arrives too late for the target clock period',
        'The chip has zero dynamic power',
        'Scan chains are broken',
      ],
      correctIndex: 1,
      explanation: 'Negative setup slack means Arrival Time exceeds Required Time, requiring logic restructuring or a longer clock period.',
    },
  },
  {
    id: 'physical-design',
    title: 'Physical Design',
    stageRef: 'Stage 6.8–6.12',
    summary: 'Floorplanning, standard-cell placement, CTS, global/detailed routing, and DRC/LVS verification.',
    keyDefinitions: [
      { term: 'DRC (Design Rule Check)', definition: 'Verifies geometric spacing, width, and enclosure rules against foundry PDK decks.' },
      { term: 'LVS (Layout vs Schematic)', definition: 'Verifies extracted layout connectivity matches the gate-level netlist.' },
    ],
    stepByStepExample: [
      '1. Define die/core utilization, rows, I/O pins, and power grid (Floorplanning).',
      '2. Place standard cells legally and synthesize a balanced clock tree (Placement + CTS).',
      '3. Route metal layers/vias and verify with DRC, LVS, antenna, and post-route STA.',
    ],
    exampleVerilog: `// Physical flow consumes mapped gate-level netlist + SDC + PDK LEF/LIB`,
    knowledgeCheck: {
      question: 'Which physical verification check compares extracted layout transistors/nets against the reference gate-level netlist?',
      options: ['DRC', 'LVS', 'Antenna Check', 'CTS'],
      correctIndex: 1,
      explanation: 'LVS (Layout Versus Schematic) checks structural electrical equivalence between layout and netlist.',
    },
  },
  {
    id: 'dft',
    title: 'Design for Testability (DFT)',
    stageRef: 'Stage 6.14',
    summary: 'Controllability, observability, Muxed-D scan flip-flops, and scan-chain shift/capture cycles.',
    keyDefinitions: [
      { term: 'Muxed-D Scan Cell', definition: 'Flip-flop with a 2:1 input mux selecting functional D (SE=0) or scan-in SI (SE=1).' },
      { term: 'Scan Chain', definition: 'Serial shift register linking scan flip-flops to load/unload internal state.' },
    ],
    stepByStepExample: [
      '1. Assert SE=1 and shift test vector bits into internal flip-flops via SI.',
      '2. Deassert SE=0 for one clock edge to capture combinational response.',
      '3. Reassert SE=1 and shift captured state out through SO for comparison.',
    ],
    exampleVerilog: `// Muxed-D scan cell behavior
always @(posedge clk) q <= se ? si : d;`,
    knowledgeCheck: {
      question: 'During scan shift mode (SE = 1), what input feeds each scan flip-flop?',
      options: ['Functional data D', 'Scan-In (SI) from the previous scan cell or SI port', 'Ground (0)', 'Clock enable'],
      correctIndex: 1,
      explanation: 'When SE=1, the scan mux selects SI so test patterns shift serially through the chain.',
    },
  },
  {
    id: 'atpg',
    title: 'ATPG',
    stageRef: 'Stage 6.14 & 6.16',
    summary: 'Automatic Test Pattern Generation: fault excitation, sensitization, propagation, and compaction.',
    keyDefinitions: [
      { term: 'Fault Excitation', definition: 'Driving a fault site to the opposite value of the modeled stuck-at fault.' },
      { term: 'Fault Propagation', definition: 'Sensitizing a path so the fault discrepancy reaches an observable output or scan FF.' },
    ],
    stepByStepExample: [
      '1. To detect net N stuck-at-0, force N=1 (excitation).',
      '2. Set side inputs of downstream gates to non-controlling values (e.g., 1 for AND, 0 for OR).',
      '3. Observe the inverted output at a primary output or scan flip-flop.',
    ],
    exampleVerilog: `// For y = a & b: to detect a SA0, drive a=1 (excite) and b=1 (sensitize)`,
    knowledgeCheck: {
      question: 'To detect input A stuck-at-0 on a 2-input AND gate (Y = A & B), which vector is required?',
      options: ['A=0, B=0', 'A=0, B=1', 'A=1, B=0', 'A=1, B=1'],
      correctIndex: 3,
      explanation: 'A=1 excites SA0 (good=1 vs faulty=0) and B=1 is the non-controlling value that propagates the discrepancy to Y.',
    },
  },
  {
    id: 'bist',
    title: 'BIST & MBIST',
    stageRef: 'Stage 6.15',
    summary: 'On-chip self-testing using LFSR pattern generators, MISR signature compactors, and March memory tests.',
    keyDefinitions: [
      { term: 'LFSR', definition: 'Linear Feedback Shift Register generating maximal-length (2^N - 1) pseudo-random patterns using a primitive polynomial.' },
      { term: 'MISR Aliasing', definition: 'Rare probability (~2^-N) that a faulty response stream produces the same final signature as the golden circuit.' },
    ],
    stepByStepExample: [
      '1. Seed a primitive-polynomial LFSR with a non-zero initial state.',
      '2. Apply generated vectors to the Circuit Under Test and compact outputs in a MISR.',
      '3. Compare the final MISR signature against the fault-free golden signature.',
    ],
    exampleVerilog: `// 4-bit primitive LFSR x^4 + x^3 + 1
always @(posedge clk) if (rst) lfsr <= 4'b0001; else lfsr <= {lfsr[2:0], lfsr[3] ^ lfsr[2]};`,
    knowledgeCheck: {
      question: 'Why must a standard XOR-based LFSR never be seeded with all zeros (000...0)?',
      options: [
        'It causes excessive power consumption',
        'All-zeros is a lock-up state where XOR feedback stays 0 forever',
        'It doubles the cycle length',
        'Verilog cannot assign 0 to registers',
      ],
      correctIndex: 1,
      explanation: 'XOR of zero bits is always 0, so the LFSR gets permanently stuck at 0.',
    },
  },
  {
    id: 'fault-simulation',
    title: 'Fault Simulation & Test Quality',
    stageRef: 'Stage 6.16',
    summary: 'Modeled fault universes, Fault Coverage vs Test Coverage, aborted faults, and SCOAP testability.',
    keyDefinitions: [
      { term: 'Fault Coverage', definition: 'Detected / Total Simulated Faults × 100.' },
      { term: 'Test Coverage', definition: 'Detected / (Total Simulated − Untestable Faults) × 100.' },
    ],
    stepByStepExample: [
      '1. Simulate the fault-free reference circuit on the vector set.',
      '2. Inject modeled faults (SA0, SA1, transition, etc.) and compare outputs against the reference.',
      '3. Keep aborted, not-simulated, and unsupported faults separate from undetected faults.',
    ],
    exampleVerilog: `// Fault coverage applies strictly to the defined fault model — never a proof of defect-free silicon.`,
    knowledgeCheck: {
      question: 'How should faults that were not evaluated because a simulation hit an abort limit be classified?',
      options: ['Detected', 'Undetected', 'Aborted (separate category)', 'Untestable'],
      correctIndex: 2,
      explanation: 'Aborted faults must never be conflated with undetected faults; they remain in a distinct aborted status.',
    },
  },
];
