import type { ScanChainDescriptor } from '../types/dft.ts';

export interface DftLearningTopic {
  id: string;
  index: string;
  title: string;
  summary: string;
  keyTakeaway: string;
  comparison?: {
    leftTitle: string;
    leftPoints: string[];
    rightTitle: string;
    rightPoints: string[];
  };
  formula?: string;
  concepts: string[];
}

export const DFT_LEARNING_TOPICS: DftLearningTopic[] = [
  {
    id: 'intro',
    index: '01',
    title: 'Introduction to Design for Testability (DFT)',
    summary:
      'Design for Testability adds dedicated hardware structures (such as scan flip-flops, test clocks, and BIST engines) during digital chip design so every fabricated die can be screened rapidly on Automatic Test Equipment (ATE) for manufacturing defects.',
    keyTakeaway:
      'Verification confirms the RTL design is logically right; manufacturing test confirms each physical silicon die has zero fabrication defects.',
    concepts: ['Silicon yield screening', 'ATE test cost reduction', 'Structural access to internal nodes'],
  },
  {
    id: 'why-testing',
    index: '02',
    title: 'Why Silicon Testing Is Necessary',
    summary:
      'Sub-micron photolithography, etching, and chemical-mechanical polishing inevitably introduce microscopic bridges, open vias, missing contacts, and oxide pinholes. Catching a defective die at wafer probe costs pennies; catching it inside a shipped board costs orders of magnitude more (the Rule of Ten).',
    keyTakeaway:
      'Defective silicon is physical, not logical—even a 100% bug-free RTL design produces defective chips on a wafer.',
    concepts: ['Wafer sort vs package test', 'Defect level (DPM)', 'Rule of Ten cost escalation'],
  },
  {
    id: 'func-vs-struct',
    index: '03',
    title: 'Functional Testing vs Structural Testing',
    summary:
      'Functional tests apply normal operating sequences from primary I/O pins, which require millions of clock cycles to reach deep sequential states. Structural tests target specific gate-level fault sites directly through scan chains.',
    keyTakeaway:
      'Structural scan testing replaces exponential sequential state exploration with deterministic combinational ATPG.',
    comparison: {
      leftTitle: 'Functional Testing',
      leftPoints: [
        'Exercises normal system behavior through primary I/O only',
        'Poor visibility into deep pipeline and FSM registers',
        'Difficult to quantify silicon defect coverage',
      ],
      rightTitle: 'Structural Testing (DFT)',
      rightPoints: [
        'Targets modeled physical defects (stuck-at, transition)',
        'Directly controls and observes internal flip-flops via scan',
        'Compact, automated patterns with measurable fault coverage',
      ],
    },
    concepts: ['Primary I/O bottleneck', 'Divide-and-conquer combinational cones', 'Quantifiable coverage'],
  },
  {
    id: 'ctrl-obs',
    index: '04',
    title: 'Controllability & Observability',
    summary:
      'Controllability is the ease of setting an internal wire to logic 0 or 1 from chip inputs. Observability is the ease of propagating an internal wire value to an observable output pin. Deep counters and FSMs have poor controllability and observability until converted into scan chains.',
    keyTakeaway:
      'Scan flip-flops turn every sequential register into both a pseudo-primary input (controllable) and a pseudo-primary output (observable).',
    formula: 'Testability(node) = f(Controllability_0, Controllability_1, Observability)',
    concepts: ['SCOAP metrics', 'Pseudo-primary inputs (PPI)', 'Pseudo-primary outputs (PPO)'],
  },
  {
    id: 'fault-models',
    index: '05',
    title: 'Fault Models (Stuck-At, Transition & Bridging)',
    summary:
      'Because physical wafer defects take infinitely many geometric forms, EDA tools map them onto abstract logical fault models. Single Stuck-At (sa0 / sa1) models permanent shorts to GND/VDD; Transition faults (slow-to-rise / slow-to-fall) model timing/resistive via defects at speed.',
    keyTakeaway:
      'Stuck-at faults catch static opens/shorts; transition-delay faults require two-cycle launch-on-capture or launch-on-shift testing.',
    concepts: ['Stuck-At-0 (sa0) & Stuck-At-1 (sa1)', 'Slow-to-Rise (STR) & Slow-to-Fall (STF)', 'Fault collapsing / equivalence'],
  },
  {
    id: 'scan-testing',
    index: '06',
    title: 'Scan-Based Testing (Muxed-D Scan)',
    summary:
      'A Muxed-D scan flip-flop places a 2:1 multiplexer before the D input of a standard flip-flop. When Scan Enable (SE) = 1, flip-flops chain together into a serial shift register (SI → Q → next SI). When SE = 0, they capture the response of combinational logic in normal functional mode.',
    keyTakeaway:
      'Every scan test cycle executes three steps: Shift-In stimulus (SE=1) → Capture response (SE=0) → Shift-Out & compare (SE=1).',
    concepts: ['Muxed-D Scan Cell', 'Shift vs Capture cycles', 'Multi-chain balancing to reduce test time'],
  },
  {
    id: 'atpg',
    index: '07',
    title: 'Automatic Test Pattern Generation (ATPG)',
    summary:
      'ATPG algorithms (D-Algorithm, PODEM, FAN) automatically compute input vectors that (1) justify logic values to excite a fault site (e.g., drive 1 on an sa0 node) and (2) sensitize a propagation path from the fault site to an observable output or scan register.',
    keyTakeaway:
      'ATPG requires two simultaneous conditions: Fault Excitation (opposite value of stuck fault) and Fault Propagation (non-controlling side inputs).',
    concepts: ['Excitation / Justification', 'Sensitization / Propagation', 'Pattern compaction & abort limits'],
  },
  {
    id: 'fault-sim',
    index: '08',
    title: 'Fault Simulation & Coverage Metrics',
    summary:
      'Fault simulators evaluate each generated test pattern against the fault-free circuit and faulty copies to count detected, undetected, aborted, and untestable (redundant) faults. Fault Coverage and Test Coverage use different denominators and must never be confused.',
    keyTakeaway:
      'Fault Coverage divides by Total Modeled Faults; Test Coverage excludes proven Untestable/Redundant faults from the denominator.',
    formula: 'Fault Coverage = Detected / Total Modeled  |  Test Coverage = Detected / (Total Modeled - Untestable)',
    concepts: ['Parallel-pattern fault simulation', 'Detected vs Undetected vs Aborted', 'Untestable/redundant logic'],
  },
  {
    id: 'bist',
    index: '09',
    title: 'Logic Built-In Self-Test (LBIST)',
    summary:
      'Logic BIST embeds a pseudo-random pattern generator (LFSR) and an output response compactor (MISR) directly inside the chip, enabling in-field self-testing (automotive/aerospace) with minimal external tester memory.',
    keyTakeaway:
      'LFSR generates pseudo-random patterns; MISR compresses thousands of scan-out bits into a single golden signature.',
    concepts: ['LFSR pseudo-random vectors', 'MISR signature compaction', 'X-bounding for unknown states'],
  },
  {
    id: 'memory-test',
    index: '10',
    title: 'Memory Testing & MBIST (March Algorithms)',
    summary:
      'Dense SRAM arrays suffer from cell coupling, neighborhood pattern sensitivity, and address decoder faults that standard logic scan cannot screen. Memory BIST runs deterministic March algorithms (e.g., March C-) directly at operating speed.',
    keyTakeaway:
      'March C- sweeps ascending and descending addresses reading/writing 0s and 1s to detect stuck-at, transition, and coupling faults in O(N) time.',
    formula: 'March C-: ↕(w0); ↑(r0,w1); ↑(r1,w0); ↓(r0,w1); ↓(r1,w0); ↕(r0)',
    concepts: ['Address decoder faults', 'Coupling faults (CFid / CFin)', 'Repair redundancy (spare rows/cols)'],
  },
];

export interface DftLearningExample {
  id: string;
  title: string;
  topModule: string;
  registerCount: number;
  category: string;
  summary: string;
  functionalModeExplanation: string;
  scanModeExplanation: string;
  exampleInputOutput: string;
  tableHeaders: string[];
  tableRows: string[][];
  verilogCode: string;
  testbenchCode: string;
  scanArchitectureNodes: string[];
}

export const DFT_LEARNING_EXAMPLES: DftLearningExample[] = [
  {
    id: 'ex-scan-reg',
    title: 'Scan-Enabled Register (Muxed-D Cell)',
    topModule: 'scan_dff_cell',
    registerCount: 1,
    category: 'Building Block',
    summary: 'Single Muxed-D scan flip-flop showing the fundamental 2:1 test multiplexer controlled by Scan Enable (SE).',
    functionalModeExplanation:
      'When se = 0, the multiplexer selects functional data input d. On the rising edge of clk, q updates to d.',
    scanModeExplanation:
      'When se = 1, the multiplexer selects scan input si. On the rising edge of clk, q captures si and drives so.',
    exampleInputOutput: 'se=0, d=1, si=0 -> q=1 (Functional) | se=1, d=1, si=0 -> q=0 (Scan Shift)',
    tableHeaders: ['rst_n', 'se', 'd', 'si', 'Next q / so', 'Mode'],
    tableRows: [
      ['0', 'X', 'X', 'X', '0', 'Async Reset'],
      ['1', '0', '0', 'X', '0', 'Functional Capture'],
      ['1', '0', '1', 'X', '1', 'Functional Capture'],
      ['1', '1', 'X', '0', '0', 'Scan Shift'],
      ['1', '1', 'X', '1', '1', 'Scan Shift'],
    ],
    scanArchitectureNodes: ['SI / D -> 2:1 MUX (SE)', 'Muxed-D Flip-Flop (CLK)', 'Q / SO Output'],
    verilogCode: `// Educational DFT Example: Single Muxed-D Scan Flip-Flop
module scan_dff_cell (
  input  wire clk,
  input  wire rst_n,
  input  wire d,
  input  wire si,
  input  wire se,
  output reg  q
);
  wire mux_d = se ? si : d;

  always @(posedge clk or negedge rst_n) begin
    if (!rst_n)
      q <= 1'b0;
    else
      q <= mux_d;
  end
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg clk = 0, rst_n = 0, d = 0, si = 0, se = 0;
  wire q;

  scan_dff_cell dut (.clk(clk), .rst_n(rst_n), .d(d), .si(si), .se(se), .q(q));
  always #5 clk = ~clk;

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    #12 rst_n = 1;
    // Functional capture: se=0, d=1
    se = 0; d = 1; si = 0; #10;
    // Scan shift: se=1, si=0
    se = 1; d = 1; si = 0; #10;
    // Scan shift: se=1, si=1
    se = 1; si = 1; #10;
    $finish;
  end
endmodule
`,
  },
  {
    id: 'ex-2reg-chain',
    title: 'Two-Register Scan Chain',
    topModule: 'scan_chain_2reg',
    registerCount: 2,
    category: 'Scan Chain',
    summary: 'Two flip-flops stitched in series (SI → FF0 → FF1 → SO) with a combinational XOR stage between them.',
    functionalModeExplanation:
      'When se = 0, FF0 captures primary input a, and FF1 captures (q0 ^ b) from the combinational logic cone.',
    scanModeExplanation:
      'When se = 1, FF0 shifts in si and FF1 shifts in q0. Two rising clock edges load any 2-bit state into {FF1, FF0} and shift previous state out on so.',
    exampleInputOutput: 'Shift in 1,0 (se=1, 2 clks) -> q={1,0}; Capture with a=1,b=1 (se=0, 1 clk) -> q={1,1}',
    tableHeaders: ['Step', 'se', 'si', 'a, b', 'State {q1, q0}', 'so'],
    tableRows: [
      ['Reset', '0', '0', '0, 0', '00', '0'],
      ['Shift 1', '1', '1', 'X, X', '01', '0'],
      ['Shift 2', '1', '0', 'X, X', '10', '1'],
      ['Capture', '0', 'X', '1, 1', '11', '1'],
      ['Unload 1', '1', '0', 'X, X', '10', '1'],
    ],
    scanArchitectureNodes: ['SI -> SFF0 (q0)', 'Comb Cone (q0 ^ b)', 'SFF1 (q1) -> SO'],
    verilogCode: `// Educational DFT Example: Two-Register Scan Chain
module scan_chain_2reg (
  input  wire clk,
  input  wire rst_n,
  input  wire a,
  input  wire b,
  input  wire si,
  input  wire se,
  output wire y,
  output wire so
);
  reg q0, q1;
  wire comb_mid = q0 ^ b;

  always @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      q0 <= 1'b0;
      q1 <= 1'b0;
    end else begin
      q0 <= se ? si : a;
      q1 <= se ? q0 : comb_mid;
    end
  end

  assign y  = q1;
  assign so = q1;
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg clk = 0, rst_n = 0, a = 0, b = 0, si = 0, se = 0;
  wire y, so;
  scan_chain_2reg dut (.clk(clk), .rst_n(rst_n), .a(a), .b(b), .si(si), .se(se), .y(y), .so(so));
  always #5 clk = ~clk;
  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    #12 rst_n = 1;
    se = 1; si = 1; #10;
    se = 1; si = 0; #10;
    se = 0; a = 1; b = 1; #10;
    se = 1; si = 0; #20;
    $finish;
  end
endmodule
`,
  },
  {
    id: 'ex-4reg-chain',
    title: 'Four-Register Scan Chain',
    topModule: 'scan_chain_4reg',
    registerCount: 4,
    category: 'Scan Chain',
    summary: '4-bit parallel functional register converted into a 4-stage serial scan chain demonstrating test-time vs chain-length scaling.',
    functionalModeExplanation:
      'When se = 0, the 4-bit register loads parallel functional vector d_in[3:0] transformed by bitwise inversion and masking.',
    scanModeExplanation:
      'When se = 1, bits shift serially SI → q[0] → q[1] → q[2] → q[3] → SO. Loading or unloading requires exactly 4 clock cycles.',
    exampleInputOutput: '4 shift cycles load 4-bit pattern 1011; 1 capture cycle latches response; 4 shift cycles unload response on so.',
    tableHeaders: ['Cycle', 'Operation', 'se', 'si', 'q[3:0]', 'so'],
    tableRows: [
      ['0', 'Reset', '0', '0', '0000', '0'],
      ['1', 'Shift-In bit 0', '1', '1', '0001', '0'],
      ['2', 'Shift-In bit 1', '1', '1', '0011', '0'],
      ['3', 'Shift-In bit 2', '1', '0', '0110', '0'],
      ['4', 'Shift-In bit 3', '1', '1', '1101', '1'],
    ],
    scanArchitectureNodes: ['SI -> SFF[0]', 'SFF[1]', 'SFF[2]', 'SFF[3] -> SO'],
    verilogCode: `// Educational DFT Example: Four-Register Scan Chain
module scan_chain_4reg (
  input  wire       clk,
  input  wire       rst_n,
  input  wire [3:0] d_in,
  input  wire       si,
  input  wire       se,
  output reg  [3:0] q_out,
  output wire       so
);
  wire [3:0] func_next = {d_in[3] ^ q_out[2], d_in[2] & q_out[1], d_in[1] | q_out[0], ~d_in[0]};

  always @(posedge clk or negedge rst_n) begin
    if (!rst_n)
      q_out <= 4'b0000;
    else if (se)
      q_out <= {q_out[2:0], si};
    else
      q_out <= func_next;
  end

  assign so = q_out[3];
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg clk = 0, rst_n = 0, si = 0, se = 0;
  reg [3:0] d_in = 4'b1010;
  wire [3:0] q_out;
  wire so;
  scan_chain_4reg dut (.clk(clk), .rst_n(rst_n), .d_in(d_in), .si(si), .se(se), .q_out(q_out), .so(so));
  always #5 clk = ~clk;
  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    #12 rst_n = 1;
    se = 1; si = 1; #10; si = 0; #10; si = 1; #10; si = 1; #10;
    se = 0; d_in = 4'b1100; #10;
    se = 1; si = 0; #40;
    $finish;
  end
endmodule
`,
  },
  {
    id: 'ex-seq-pipeline',
    title: 'Simple Sequential Pipeline (With Scan)',
    topModule: 'seq_pipe_scan',
    registerCount: 3,
    category: 'Sequential Pipeline',
    summary: '3-register pipelined datapath illustrating how scan makes internal pipeline registers directly observable without waiting multiple functional cycles.',
    functionalModeExplanation:
      'In functional mode (se=0), stage 1 registers (a & b) and (a ^ b), and stage 2 registers their OR combination to out_y.',
    scanModeExplanation:
      'In scan mode (se=1), all three pipeline registers form a single chain SI → s1_and → s1_xor → s2_out → SO so faults in either stage can be tested in one capture cycle.',
    exampleInputOutput: 'se=0: 2 cycles for input -> out_y | se=1: 3 shift cycles directly observe s1_and and s1_xor.',
    tableHeaders: ['Stage', 'Register', 'Functional Input', 'Scan Input (se=1)'],
    tableRows: [
      ['Stage 1A', 's1_and', 'a & b', 'si'],
      ['Stage 1B', 's1_xor', 'a ^ b', 's1_and'],
      ['Stage 2', 's2_out', 's1_and | s1_xor', 's1_xor (drives so)'],
    ],
    scanArchitectureNodes: ['SI -> s1_and', 's1_xor', 'Comb OR', 's2_out -> SO'],
    verilogCode: `// Educational DFT Example: 2-Stage Sequential Pipeline with Scan
module seq_pipe_scan (
  input  wire clk,
  input  wire rst_n,
  input  wire a,
  input  wire b,
  input  wire si,
  input  wire se,
  output wire out_y,
  output wire so
);
  reg s1_and, s1_xor, s2_out;

  always @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      s1_and <= 1'b0;
      s1_xor <= 1'b0;
      s2_out <= 1'b0;
    end else if (se) begin
      s1_and <= si;
      s1_xor <= s1_and;
      s2_out <= s1_xor;
    end else begin
      s1_and <= a & b;
      s1_xor <= a ^ b;
      s2_out <= s1_and | s1_xor;
    end
  end

  assign out_y = s2_out;
  assign so    = s2_out;
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg clk = 0, rst_n = 0, a = 0, b = 0, si = 0, se = 0;
  wire out_y, so;
  seq_pipe_scan dut (.clk(clk), .rst_n(rst_n), .a(a), .b(b), .si(si), .se(se), .out_y(out_y), .so(so));
  always #5 clk = ~clk;
  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    #12 rst_n = 1;
    se = 0; a = 1; b = 0; #20;
    se = 1; si = 0; #30;
    $finish;
  end
endmodule
`,
  },
  {
    id: 'ex-fsm-scan',
    title: 'Small Finite-State Machine (Scan-Ready FSM)',
    topModule: 'fsm_101_scan',
    registerCount: 2,
    category: 'FSM Controllability',
    summary: '3-state sequence detector FSM showing how scan bypasses multi-cycle state traversal to test rare or error states directly.',
    functionalModeExplanation:
      'With se=0, the 2-bit state register advances through S0 (00) → S1 (01) → S2 (10) on input sequence 1-0-1 and asserts detected.',
    scanModeExplanation:
      'With se=1, scan shifting loads S2 (10) or unused state 11 directly into state[1:0] in 2 clocks, testing next-state recovery logic immediately.',
    exampleInputOutput: 'Shift state=2\'b10 (S2) via SI, set din=1, capture (se=0) -> detected=1 & next state=S1.',
    tableHeaders: ['Current State', 'din', 'Next State (se=0)', 'detected'],
    tableRows: [
      ['S0 (00)', '0 / 1', 'S0 (00) / S1 (01)', '0 / 0'],
      ['S1 (01)', '0 / 1', 'S2 (10) / S1 (01)', '0 / 0'],
      ['S2 (10)', '0 / 1', 'S0 (00) / S1 (01)', '0 / 1'],
      ['Unused (11)', 'X', 'S0 (00) safe recovery', '0'],
    ],
    scanArchitectureNodes: ['SI -> state[0]', 'state[1] -> SO', 'Next-State Comb Logic'],
    verilogCode: `// Educational DFT Example: Scan-Ready 101 Sequence Detector FSM
module fsm_101_scan (
  input  wire clk,
  input  wire rst_n,
  input  wire din,
  input  wire si,
  input  wire se,
  output wire detected,
  output wire so
);
  localparam [1:0] S0 = 2'b00, S1 = 2'b01, S2 = 2'b10;
  reg [1:0] state, next_state;

  always @(*) begin
    case (state)
      S0:      next_state = din ? S1 : S0;
      S1:      next_state = din ? S1 : S2;
      S2:      next_state = din ? S1 : S0;
      default: next_state = S0;
    endcase
  end

  always @(posedge clk or negedge rst_n) begin
    if (!rst_n)
      state <= S0;
    else if (se)
      state <= {state[0], si};
    else
      state <= next_state;
  end

  assign detected = (state == S2) & din;
  assign so       = state[1];
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg clk = 0, rst_n = 0, din = 0, si = 0, se = 0;
  wire detected, so;
  fsm_101_scan dut (.clk(clk), .rst_n(rst_n), .din(din), .si(si), .se(se), .detected(detected), .so(so));
  always #5 clk = ~clk;
  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    #12 rst_n = 1;
    // Direct scan load of S2 (10)
    se = 1; si = 1; #10; si = 0; #10;
    // Capture with din=1
    se = 0; din = 1; #10;
    $finish;
  end
endmodule
`,
  },
];

/**
 * Clearly separated EDUCATIONAL sample scan chain for /dft/scan-chain-viewer Educational Mode.
 * Never presented as the user's real synthesized design.
 */
export const EDUCATIONAL_SAMPLE_SCAN_CHAINS: ScanChainDescriptor[] = [
  {
    chainId: 'edu_chain_0',
    chainIndex: 0,
    scanInPort: 'scan_in_0',
    scanOutPort: 'scan_out_0',
    scanEnablePort: 'scan_en',
    clockNet: 'clk',
    length: 4,
    cells: [
      {
        index: 0,
        instanceName: 'u_pipe/stage0_ff_0',
        cellType: 'sky130_fd_sc_hd__sdfrtp_1 (Example)',
        hierarchyPath: 'edu_demo_top/u_pipe',
        clockPin: 'CLK',
        clockNet: 'clk',
        scanInPin: 'SCD',
        scanOutPin: 'Q',
        scanEnablePin: 'SCE',
        scanEnableNet: 'scan_en',
        functionalDNet: 'din_bus[0]',
        qNet: 'n_s0_q0',
      },
      {
        index: 1,
        instanceName: 'u_pipe/stage0_ff_1',
        cellType: 'sky130_fd_sc_hd__sdfrtp_1 (Example)',
        hierarchyPath: 'edu_demo_top/u_pipe',
        clockPin: 'CLK',
        clockNet: 'clk',
        scanInPin: 'SCD',
        scanOutPin: 'Q',
        scanEnablePin: 'SCE',
        scanEnableNet: 'scan_en',
        functionalDNet: 'din_bus[1]',
        qNet: 'n_s0_q1',
      },
      {
        index: 2,
        instanceName: 'u_fsm/state_reg_0',
        cellType: 'sky130_fd_sc_hd__sdfrtp_1 (Example)',
        hierarchyPath: 'edu_demo_top/u_fsm',
        clockPin: 'CLK',
        clockNet: 'clk',
        scanInPin: 'SCD',
        scanOutPin: 'Q',
        scanEnablePin: 'SCE',
        scanEnableNet: 'scan_en',
        functionalDNet: 'next_state[0]',
        qNet: 'state[0]',
      },
      {
        index: 3,
        instanceName: 'u_fsm/state_reg_1',
        cellType: 'sky130_fd_sc_hd__sdfrtp_1 (Example)',
        hierarchyPath: 'edu_demo_top/u_fsm',
        clockPin: 'CLK',
        clockNet: 'clk',
        scanInPin: 'SCD',
        scanOutPin: 'Q',
        scanEnablePin: 'SCE',
        scanEnableNet: 'scan_en',
        functionalDNet: 'next_state[1]',
        qNet: 'scan_out_0',
      },
    ],
  },
];
