import type { BistVerilogExample } from '../types/bist.ts';

export interface BistLearningTopic {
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
  highlights: string[];
}

export const BIST_LEARNING_TOPICS: BistLearningTopic[] = [
  {
    id: 'what-is-bist',
    index: '01',
    title: 'What is Built-In Self-Test (BIST)?',
    summary:
      'Built-In Self-Test integrates pattern generation, test control, and response analysis directly onto the chip die. Instead of streaming gigabytes of external test vectors across expensive tester channels, the chip generates patterns internally and reports a compact pass/fail signature.',
    keyTakeaway:
      'BIST turns the silicon die into its own self-contained test engine for manufacturing sort, burn-in, and field power-on self-test.',
    highlights: ['On-chip TPG + ORA', 'At-speed internal execution', 'In-field reliability'],
  },
  {
    id: 'why-bist',
    index: '02',
    title: 'Why BIST Is Required in Modern SoCs',
    summary:
      'Modern SoCs contain hundreds of embedded SRAM arrays and multi-GHz logic blocks buried deep behind limited I/O pins. External Automatic Test Equipment (ATE) cannot supply full-speed vectors to every embedded memory or sustain the exploding vector storage cost without on-chip BIST.',
    keyTakeaway:
      'Embedded SRAMs have almost zero direct primary-pin visibility—MBIST is effectively mandatory in modern silicon.',
    highlights: ['Pin-count bandwidth wall', 'ATE memory & test-time cost', 'Automotive/aerospace in-field safety'],
  },
  {
    id: 'ext-vs-bist',
    index: '03',
    title: 'External Testing vs Built-In Self-Test',
    summary:
      'External ATPG applies deterministic vectors from a wafer/package tester, while BIST trades modest on-chip area overhead for autonomous, at-speed pattern generation and compact signature checking.',
    keyTakeaway:
      'Production chips combine both: deterministic scan-ATPG for random-pattern-resistant logic faults plus LBIST/MBIST for at-speed and in-field coverage.',
    comparison: {
      leftTitle: 'External ATE Testing',
      leftPoints: [
        'Zero on-chip pattern-generator area overhead',
        'Deterministic ATPG hits hard-to-detect faults directly',
        'High tester channel cost, slow pin speeds, unavailable in the field',
      ],
      rightTitle: 'Built-In Self-Test (BIST)',
      rightPoints: [
        'Runs autonomously at full internal clock speed',
        'Drastically lowers ATE vector memory & pin bandwidth',
        'Supports power-on & periodic in-field safety diagnostics (ISO 26262)',
      ],
    },
    highlights: ['Area vs ATE cost trade-off', 'Hybrid ATPG + BIST flows', 'In-field testability'],
  },
  {
    id: 'bist-arch',
    index: '04',
    title: 'General BIST Architecture',
    summary:
      'Every BIST architecture consists of four cooperating blocks around the Circuit or Memory Under Test: a Test Pattern Generator (TPG), an Output Response Analyzer (ORA), a BIST Controller FSM, and a Golden Reference / Pass-Fail Comparator.',
    keyTakeaway:
      'Clean test-mode isolation (multiplexers on inputs/clocks) ensures BIST activates cleanly without corrupting functional logic.',
    highlights: ['TPG (LFSR / Counter)', 'ORA (MISR / Comparator)', 'BIST Controller FSM'],
  },
  {
    id: 'lbist-arch',
    index: '05',
    title: 'Logic BIST (LBIST) Architecture',
    summary:
      'Logic BIST connects a Pseudo-Random Pattern Generator (LFSR) to the inputs (or scan chains, as in STUMPS) of combinational/sequential logic and feeds the outputs into a Multiple Input Signature Register (MISR) to compact thousands of cycles into a single signature.',
    keyTakeaway:
      'LFSR → Test Pattern → CUT → Response → MISR → Signature Comparison forms the closed-loop LBIST datapath.',
    highlights: ['LFSR PRPG', 'MISR response compactor', 'Golden signature comparison'],
  },
  {
    id: 'mbist-arch',
    index: '06',
    title: 'Memory BIST (MBIST) Architecture',
    summary:
      'Memory BIST pairs a dedicated MBIST Controller with an Up/Down Address Generator, Data Background Pattern Generator, Read/Write control logic, real-time Comparator, and Failure Address Register (FAR) to execute deterministic March algorithms across embedded RAM.',
    keyTakeaway:
      'Unlike LBIST pseudo-random compaction, MBIST compares every read word immediately so the exact failing address is captured for diagnosis or redundancy repair.',
    highlights: ['Deterministic March engine', 'Real-time word comparator', 'Failure Address Register (FAR)'],
  },
  {
    id: 'pattern-gen',
    index: '07',
    title: 'Pattern Generation (LFSR & Data Backgrounds)',
    summary:
      'LBIST relies on deterministic Linear Feedback Shift Registers defined by GF(2) polynomials. Only primitive polynomials with non-zero seeds generate maximum-length sequences of period 2^N − 1. MBIST uses structured data backgrounds (all-0/1, checkerboard 0x55/0xAA) to stress adjacent memory cells.',
    keyTakeaway:
      'An LFSR is completely deterministic—identical polynomial, seed, and tap convention always yield the exact same sequence.',
    formula: 'Maximal LFSR Period = 2^N − 1  (requires primitive polynomial & seed != 0)',
    highlights: ['Primitive vs non-primitive polynomials', 'Zero-lockup seed constraint', 'Checkerboard coupling backgrounds'],
  },
  {
    id: 'response-analysis',
    index: '08',
    title: 'Response Compaction & Signature Aliasing',
    summary:
      'A MISR compacts M cycles of N-bit responses into one N-bit signature via polynomial division over GF(2). However, information loss creates Signature Aliasing: a faulty response stream whose error polynomial is divisible by the MISR characteristic polynomial produces the exact same golden signature.',
    keyTakeaway:
      'A matching MISR signature never mathematically proves a circuit is fault-free; wider MISRs (16–32 bits) reduce aliasing probability to approximately 2^(-N).',
    formula: 'Aliasing Probability ≈ 2^(-N)  for long streams in an N-bit MISR',
    highlights: ['Polynomial division over GF(2)', 'Error masking / aliasing', 'Why wider MISRs matter'],
  },
  {
    id: 'pros-cons',
    index: '09',
    title: 'BIST Advantages & Engineering Limitations',
    summary:
      'While BIST slashes external tester cost and enables at-speed and in-field testing, it introduces silicon area overhead, routing/timing impact on critical paths, X-state (unknown value) corruption hazards in MISRs, and random-pattern-resistant faults requiring test-point insertion.',
    keyTakeaway:
      'Adding BIST changes the synthesized netlist—physical design, static timing, and verification must always be re-run on the post-BIST revision.',
    highlights: ['Area & power overhead', 'X-bounding required for MISR', 'Post-BIST re-synthesis & PnR'],
  },
];

export const BIST_VERILOG_EXAMPLES: BistVerilogExample[] = [
  {
    id: 'ex-lfsr',
    title: '4-Bit Primitive LFSR (x⁴ + x³ + 1)',
    category: 'LBIST',
    topModule: 'lfsr_4bit',
    summary:
      'Synthesizable 4-bit Fibonacci right-shift LFSR implementing primitive polynomial x⁴ + x³ + 1 with non-zero reset seed (period = 15).',
    keySignals: ['clk', 'rst_n', 'en', 'seed[3:0]', 'q[3:0]', 'feedback'],
    verilogCode: `// Stage 6.15 Synthesizable BIST Example: 4-Bit Primitive LFSR (x^4 + x^3 + 1)
module lfsr_4bit (
  input  wire       clk,
  input  wire       rst_n,
  input  wire       en,
  input  wire [3:0] seed,
  output reg  [3:0] q,
  output wire       feedback
);
  // External-XOR taps at positions 4 (q[0]) and 3 (q[1])
  assign feedback = q[0] ^ q[1];

  always @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      // Guard against invalid all-zero lockup seed
      q <= (seed == 4'b0000) ? 4'b1001 : seed;
    end else if (en) begin
      q <= {feedback, q[3:1]};
    end
  end
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module tb_lfsr_4bit;
  reg        clk = 1'b0;
  reg        rst_n = 1'b0;
  reg        en = 1'b0;
  reg  [3:0] seed = 4'b1001;
  wire [3:0] q;
  wire       feedback;

  lfsr_4bit dut (.clk(clk), .rst_n(rst_n), .en(en), .seed(seed), .q(q), .feedback(feedback));
  always #5 clk = ~clk;

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, tb_lfsr_4bit);
    $monitor("t=%0t rst_n=%b en=%b q=%b (0x%h) fb=%b", $time, rst_n, en, q, q, feedback);
    #12 rst_n = 1'b1; en = 1'b1;
    #160 $finish;
  end
endmodule
`,
  },
  {
    id: 'ex-misr',
    title: '4-Bit MISR Signature Compactor',
    category: 'LBIST',
    topModule: 'misr_4bit',
    summary:
      '4-bit Multiple Input Signature Register using x⁴ + x³ + 1 feedback XORed with parallel 4-bit CUT response vectors.',
    keySignals: ['clk', 'rst_n', 'en', 'resp_in[3:0]', 'sig[3:0]'],
    verilogCode: `// Stage 6.15 Synthesizable BIST Example: 4-Bit MISR (x^4 + x^3 + 1)
module misr_4bit (
  input  wire       clk,
  input  wire       rst_n,
  input  wire       en,
  input  wire [3:0] resp_in,
  output reg  [3:0] sig
);
  wire fb = sig[0] ^ sig[1];
  wire [3:0] shifted = {fb, sig[3:1]};

  always @(posedge clk or negedge rst_n) begin
    if (!rst_n)
      sig <= 4'b0000;
    else if (en)
      sig <= shifted ^ resp_in;
  end
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module tb_misr_4bit;
  reg        clk = 1'b0, rst_n = 1'b0, en = 1'b0;
  reg  [3:0] resp_in = 4'b0000;
  wire [3:0] sig;

  misr_4bit dut (.clk(clk), .rst_n(rst_n), .en(en), .resp_in(resp_in), .sig(sig));
  always #5 clk = ~clk;

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, tb_misr_4bit);
    $monitor("t=%0t en=%b resp=%h sig=%h", $time, en, resp_in, sig);
    #12 rst_n = 1'b1; en = 1'b1;
    resp_in = 4'hA; #10;
    resp_in = 4'h3; #10;
    resp_in = 4'hC; #10;
    resp_in = 4'h5; #10;
    en = 1'b0; #20;
    $finish;
  end
endmodule
`,
  },
  {
    id: 'ex-lbist-ctrl',
    title: 'LBIST 6-State Controller FSM',
    category: 'LBIST',
    topModule: 'lbist_controller',
    summary:
      'Finite-state machine controlling IDLE → INITIALIZE → TEST → SIGNATURE_ANALYSIS → PASS/FAIL with cycle counter and signature match input.',
    keySignals: ['start', 'sig_match', 'state[2:0]', 'lfsr_en', 'misr_en', 'cmp_en', 'bist_done', 'bist_pass', 'bist_fail'],
    verilogCode: `// Stage 6.15 Synthesizable BIST Example: 6-State LBIST Controller FSM
module lbist_controller #(
  parameter integer TEST_CYCLES = 15
) (
  input  wire       clk,
  input  wire       rst_n,
  input  wire       start,
  input  wire       sig_match,
  output reg  [2:0] state,
  output reg  [7:0] cycle_cnt,
  output reg        lfsr_en,
  output reg        misr_en,
  output reg        cmp_en,
  output reg        bist_done,
  output reg        bist_pass,
  output reg        bist_fail
);
  localparam [2:0]
    S_IDLE     = 3'd0,
    S_INIT     = 3'd1,
    S_TEST     = 3'd2,
    S_SIG_ANAL = 3'd3,
    S_PASS     = 3'd4,
    S_FAIL     = 3'd5;

  reg [2:0] next_state;

  always @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      state     <= S_IDLE;
      cycle_cnt <= 8'd0;
    end else begin
      state <= next_state;
      if (state == S_INIT)
        cycle_cnt <= 8'd0;
      else if (state == S_TEST)
        cycle_cnt <= cycle_cnt + 8'd1;
    end
  end

  always @(*) begin
    next_state = state;
    lfsr_en    = 1'b0;
    misr_en    = 1'b0;
    cmp_en     = 1'b0;
    bist_done  = 1'b0;
    bist_pass  = 1'b0;
    bist_fail  = 1'b0;

    case (state)
      S_IDLE:     if (start) next_state = S_INIT;
      S_INIT:     next_state = S_TEST;
      S_TEST: begin
        lfsr_en = 1'b1;
        misr_en = 1'b1;
        if (cycle_cnt >= TEST_CYCLES - 1)
          next_state = S_SIG_ANAL;
      end
      S_SIG_ANAL: begin
        cmp_en     = 1'b1;
        next_state = sig_match ? S_PASS : S_FAIL;
      end
      S_PASS: begin
        cmp_en    = 1'b1;
        bist_done = 1'b1;
        bist_pass = 1'b1;
        if (!start) next_state = S_IDLE;
      end
      S_FAIL: begin
        cmp_en    = 1'b1;
        bist_done = 1'b1;
        bist_fail = 1'b1;
        if (!start) next_state = S_IDLE;
      end
      default: next_state = S_IDLE;
    endcase
  end
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module tb_lbist_controller;
  reg        clk = 1'b0, rst_n = 1'b0, start = 1'b0, sig_match = 1'b1;
  wire [2:0] state;
  wire [7:0] cycle_cnt;
  wire       lfsr_en, misr_en, cmp_en, bist_done, bist_pass, bist_fail;

  lbist_controller #(.TEST_CYCLES(6)) dut (
    .clk(clk), .rst_n(rst_n), .start(start), .sig_match(sig_match),
    .state(state), .cycle_cnt(cycle_cnt), .lfsr_en(lfsr_en), .misr_en(misr_en),
    .cmp_en(cmp_en), .bist_done(bist_done), .bist_pass(bist_pass), .bist_fail(bist_fail)
  );
  always #5 clk = ~clk;

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, tb_lbist_controller);
    $monitor("t=%0t state=%0d cnt=%0d done=%b pass=%b fail=%b", $time, state, cycle_cnt, bist_done, bist_pass, bist_fail);
    #12 rst_n = 1'b1; start = 1'b1;
    #110 start = 1'b0; #20;
    sig_match = 1'b0; start = 1'b1;
    #110 $finish;
  end
endmodule
`,
  },
  {
    id: 'ex-mbist-ctrl',
    title: 'MBIST 9-State Controller FSM',
    category: 'MBIST',
    topModule: 'mbist_controller',
    summary:
      'Educational 9-state MBIST controller sequencing IDLE, INITIALIZE, ADDRESS_GENERATION, WRITE, READ, COMPARE, NEXT_ADDRESS, COMPLETE, and FAIL.',
    keySignals: ['start', 'cmp_ok', 'addr_done', 'state[3:0]', 'mem_we', 'mem_re', 'mbist_done', 'mbist_fail'],
    verilogCode: `// Stage 6.15 Synthesizable BIST Example: 9-State MBIST Controller FSM
module mbist_controller (
  input  wire       clk,
  input  wire       rst_n,
  input  wire       start,
  input  wire       cmp_ok,
  input  wire       addr_done,
  output reg  [3:0] state,
  output reg        addr_load,
  output reg        addr_step,
  output reg        mem_we,
  output reg        mem_re,
  output reg        cmp_en,
  output reg        mbist_done,
  output reg        mbist_fail
);
  localparam [3:0]
    S_IDLE     = 4'd0,
    S_INIT     = 4'd1,
    S_ADDR_GEN = 4'd2,
    S_WRITE    = 4'd3,
    S_READ     = 4'd4,
    S_COMPARE  = 4'd5,
    S_NEXT     = 4'd6,
    S_COMPLETE = 4'd7,
    S_FAIL     = 4'd8;

  reg [3:0] next_state;

  always @(posedge clk or negedge rst_n) begin
    if (!rst_n) state <= S_IDLE;
    else        state <= next_state;
  end

  always @(*) begin
    next_state = state;
    addr_load  = 1'b0;
    addr_step  = 1'b0;
    mem_we     = 1'b0;
    mem_re     = 1'b0;
    cmp_en     = 1'b0;
    mbist_done = 1'b0;
    mbist_fail = 1'b0;

    case (state)
      S_IDLE:     if (start) next_state = S_INIT;
      S_INIT: begin
        addr_load  = 1'b1;
        next_state = S_ADDR_GEN;
      end
      S_ADDR_GEN: next_state = S_WRITE;
      S_WRITE: begin
        mem_we     = 1'b1;
        next_state = S_READ;
      end
      S_READ: begin
        mem_re     = 1'b1;
        next_state = S_COMPARE;
      end
      S_COMPARE: begin
        cmp_en     = 1'b1;
        next_state = cmp_ok ? S_NEXT : S_FAIL;
      end
      S_NEXT: begin
        addr_step  = 1'b1;
        next_state = addr_done ? S_COMPLETE : S_ADDR_GEN;
      end
      S_COMPLETE: begin
        mbist_done = 1'b1;
        if (!start) next_state = S_IDLE;
      end
      S_FAIL: begin
        mbist_done = 1'b1;
        mbist_fail = 1'b1;
        if (!start) next_state = S_IDLE;
      end
      default: next_state = S_IDLE;
    endcase
  end
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module tb_mbist_controller;
  reg        clk = 1'b0, rst_n = 1'b0, start = 1'b0, cmp_ok = 1'b1, addr_done = 1'b0;
  wire [3:0] state;
  wire       addr_load, addr_step, mem_we, mem_re, cmp_en, mbist_done, mbist_fail;

  mbist_controller dut (
    .clk(clk), .rst_n(rst_n), .start(start), .cmp_ok(cmp_ok), .addr_done(addr_done),
    .state(state), .addr_load(addr_load), .addr_step(addr_step), .mem_we(mem_we),
    .mem_re(mem_re), .cmp_en(cmp_en), .mbist_done(mbist_done), .mbist_fail(mbist_fail)
  );
  always #5 clk = ~clk;

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, tb_mbist_controller);
    $monitor("t=%0t state=%0d we=%b re=%b cmp=%b done=%b fail=%b", $time, state, mem_we, mem_re, cmp_en, mbist_done, mbist_fail);
    #12 rst_n = 1'b1; start = 1'b1;
    #80 addr_done = 1'b1;
    #40 $finish;
  end
endmodule
`,
  },
  {
    id: 'ex-addr-gen',
    title: 'MBIST Up/Down Address Generator',
    category: 'MBIST',
    topModule: 'mbist_addr_gen',
    summary:
      'Bidirectional address counter supporting ascending (↑) and descending (↓) March traversal with terminal address-done flag.',
    keySignals: ['load', 'step', 'dir_down', 'addr[3:0]', 'addr_done'],
    verilogCode: `// Stage 6.15 Synthesizable BIST Example: Up/Down MBIST Address Generator
module mbist_addr_gen #(
  parameter integer ADDR_WIDTH = 4
) (
  input  wire                  clk,
  input  wire                  rst_n,
  input  wire                  load,
  input  wire                  step,
  input  wire                  dir_down,
  output reg  [ADDR_WIDTH-1:0] addr,
  output wire                  addr_done
);
  localparam [ADDR_WIDTH-1:0] MAX_ADDR = {ADDR_WIDTH{1'b1}};
  localparam [ADDR_WIDTH-1:0] MIN_ADDR = {ADDR_WIDTH{1'b0}};

  assign addr_done = dir_down ? (addr == MIN_ADDR) : (addr == MAX_ADDR);

  always @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      addr <= MIN_ADDR;
    end else if (load) begin
      addr <= dir_down ? MAX_ADDR : MIN_ADDR;
    end else if (step && !addr_done) begin
      addr <= dir_down ? (addr - 1'b1) : (addr + 1'b1);
    end
  end
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module tb_mbist_addr_gen;
  reg        clk = 1'b0, rst_n = 1'b0, load = 1'b0, step = 1'b0, dir_down = 1'b0;
  wire [3:0] addr;
  wire       addr_done;

  mbist_addr_gen #(.ADDR_WIDTH(4)) dut (
    .clk(clk), .rst_n(rst_n), .load(load), .step(step), .dir_down(dir_down),
    .addr(addr), .addr_done(addr_done)
  );
  always #5 clk = ~clk;

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, tb_mbist_addr_gen);
    #12 rst_n = 1'b1; load = 1'b1; #10; load = 1'b0; step = 1'b1;
    #60 dir_down = 1'b1; load = 1'b1; #10; load = 1'b0;
    #60 $finish;
  end
endmodule
`,
  },
  {
    id: 'ex-pattern-gen',
    title: 'MBIST Data Background Pattern Generator',
    category: 'MBIST',
    topModule: 'mbist_pattern_gen',
    summary:
      'Combinational pattern generator producing solid-0, solid-1, checkerboard (0x55), and inverse checkerboard (0xAA) data words.',
    keySignals: ['bg_mode[1:0]', 'invert', 'data_word[7:0]'],
    verilogCode: `// Stage 6.15 Synthesizable BIST Example: MBIST Data Background Pattern Generator
module mbist_pattern_gen (
  input  wire [1:0] bg_mode,
  input  wire       invert,
  output reg  [7:0] data_word
);
  reg [7:0] base_pattern;

  always @(*) begin
    case (bg_mode)
      2'b00:   base_pattern = 8'h00; // Solid 0 / Solid 1
      2'b01:   base_pattern = 8'h55; // Checkerboard 0101_0101
      2'b10:   base_pattern = 8'h33; // Row/Column Stripe 0011_0011
      default: base_pattern = 8'h0F; // Half-Word Split
    endcase
    data_word = invert ? ~base_pattern : base_pattern;
  end
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module tb_mbist_pattern_gen;
  reg  [1:0] bg_mode = 2'b00;
  reg        invert = 1'b0;
  wire [7:0] data_word;

  mbist_pattern_gen dut (.bg_mode(bg_mode), .invert(invert), .data_word(data_word));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, tb_mbist_pattern_gen);
    $monitor("t=%0t mode=%b inv=%b word=%h", $time, bg_mode, invert, data_word);
    #10 invert = 1'b1;
    #10 bg_mode = 2'b01; invert = 1'b0;
    #10 invert = 1'b1;
    #10 $finish;
  end
endmodule
`,
  },
  {
    id: 'ex-mem-model',
    title: 'Educational Behavioral Memory Model (16x8)',
    category: 'MBIST',
    topModule: 'edu_memory_16x8',
    summary:
      'Behavioral synchronous 16x8 RAM model for educational MBIST testbench simulation (not a foundry SRAM macro).',
    keySignals: ['clk', 'we', 're', 'addr[3:0]', 'wdata[7:0]', 'rdata[7:0]'],
    verilogCode: `// Stage 6.15 Educational Behavioral Memory Model (NOT a foundry SRAM macro)
module edu_memory_16x8 (
  input  wire       clk,
  input  wire       we,
  input  wire       re,
  input  wire [3:0] addr,
  input  wire [7:0] wdata,
  output reg  [7:0] rdata
);
  reg [7:0] mem [0:15];

  always @(posedge clk) begin
    if (we) begin
      mem[addr] <= wdata;
    end
    if (re) begin
      rdata <= mem[addr];
    end
  end
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module tb_edu_memory_16x8;
  reg        clk = 1'b0, we = 1'b0, re = 1'b0;
  reg  [3:0] addr = 4'd0;
  reg  [7:0] wdata = 8'h00;
  wire [7:0] rdata;

  edu_memory_16x8 dut (.clk(clk), .we(we), .re(re), .addr(addr), .wdata(wdata), .rdata(rdata));
  always #5 clk = ~clk;

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, tb_edu_memory_16x8);
    #10 we = 1'b1; addr = 4'd2; wdata = 8'hA5;
    #10 we = 1'b0; re = 1'b1; addr = 4'd2;
    #20 $finish;
  end
endmodule
`,
  },
  {
    id: 'ex-sig-cmp',
    title: 'BIST Signature Comparator & Pass/Fail Latch',
    category: 'Shared Building Block',
    topModule: 'signature_comparator',
    summary:
      'Compares compacted MISR signature against a golden reference value when compare-enable asserts, latching pass/fail flags.',
    keySignals: ['cmp_en', 'actual_sig[7:0]', 'golden_sig[7:0]', 'pass_flag', 'fail_flag'],
    verilogCode: `// Stage 6.15 Synthesizable BIST Example: Signature Comparator
module signature_comparator #(
  parameter integer WIDTH = 8
) (
  input  wire             clk,
  input  wire             rst_n,
  input  wire             cmp_en,
  input  wire [WIDTH-1:0] actual_sig,
  input  wire [WIDTH-1:0] golden_sig,
  output reg              pass_flag,
  output reg              fail_flag
);
  always @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      pass_flag <= 1'b0;
      fail_flag <= 1'b0;
    end else if (cmp_en) begin
      pass_flag <= (actual_sig == golden_sig);
      fail_flag <= (actual_sig != golden_sig);
    end
  end
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module tb_signature_comparator;
  reg        clk = 1'b0, rst_n = 1'b0, cmp_en = 1'b0;
  reg  [7:0] actual_sig = 8'hC3, golden_sig = 8'hC3;
  wire       pass_flag, fail_flag;

  signature_comparator #(.WIDTH(8)) dut (
    .clk(clk), .rst_n(rst_n), .cmp_en(cmp_en),
    .actual_sig(actual_sig), .golden_sig(golden_sig),
    .pass_flag(pass_flag), .fail_flag(fail_flag)
  );
  always #5 clk = ~clk;

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, tb_signature_comparator);
    #12 rst_n = 1'b1; cmp_en = 1'b1; #10;
    actual_sig = 8'hC2; #10;
    $finish;
  end
endmodule
`,
  },
];

export const LFSR_PRESET_EXAMPLES = [
  {
    id: 'preset-4bit-max',
    title: '4-Bit Maximal Sequence (x⁴ + x³ + 1)',
    width: 4,
    polynomialId: 'p4-max',
    seed: 0b1001,
    cycles: 15,
    expectedNote: 'Period = 15 (visits all 15 non-zero 4-bit states before returning to 0x9).',
  },
  {
    id: 'preset-4bit-short',
    title: '4-Bit Non-Primitive Short Cycle (x⁴ + x² + 1)',
    width: 4,
    polynomialId: 'p4-nonmax',
    seed: 0b1001,
    cycles: 12,
    expectedNote: 'Non-primitive polynomial: repeats after only 6 states instead of 15!',
  },
  {
    id: 'preset-3bit-max',
    title: '3-Bit Minimal Maximal LFSR (x³ + x² + 1)',
    width: 3,
    polynomialId: 'p3-max',
    seed: 0b101,
    cycles: 7,
    expectedNote: 'Period = 7 (returns to 0x5 on cycle 7).',
  },
  {
    id: 'preset-8bit-max',
    title: '8-Bit Standard PRPG (x⁸ + x⁶ + x⁵ + x⁴ + 1)',
    width: 8,
    polynomialId: 'p8-max',
    seed: 0xa5,
    cycles: 24,
    expectedNote: 'Primitive 8-bit polynomial with full theoretical period of 255 states.',
  },
] as const;
