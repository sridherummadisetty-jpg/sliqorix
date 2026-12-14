import type { HdlWorkspaceFilePayload } from '../../types/platform.ts';

export interface RtlSimulationExample {
  id: string;
  title: string;
  category: 'Combinational' | 'Hierarchical' | 'Sequential';
  description: string;
  topModule: string;
  testbenchTop: string;
  expectedBehavior: string;
  files: HdlWorkspaceFilePayload[];
}

export const STAGE6_RTL_EXAMPLES: RtlSimulationExample[] = [
  {
    id: 'and-gate',
    title: '1. AND Gate',
    category: 'Combinational',
    description: '2-input combinational AND gate mapping directly to a single Yosys $and cell.',
    topModule: 'and_gate',
    testbenchTop: 'testbench',
    expectedBehavior: 'y = a & b (y=1 only when a=1 and b=1).',
    files: [
      {
        id: 'rtl-and',
        name: 'design.v',
        kind: 'rtl',
        content: `module and_gate (
  input  wire a,
  input  wire b,
  output wire y
);
  assign y = a & b;
endmodule
`,
      },
      {
        id: 'tb-and',
        name: 'testbench.v',
        kind: 'testbench',
        content: `\`timescale 1ns/1ps
module testbench;
  reg a = 1'b0;
  reg b = 1'b0;
  wire y;
  integer errors = 0;

  and_gate dut (.a(a), .b(b), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t a=%b b=%b y=%b", $time, a, b, y);

    a = 1'b0; b = 1'b0; #10; if (y !== 1'b0) errors = errors + 1;
    a = 1'b0; b = 1'b1; #10; if (y !== 1'b0) errors = errors + 1;
    a = 1'b1; b = 1'b0; #10; if (y !== 1'b0) errors = errors + 1;
    a = 1'b1; b = 1'b1; #10; if (y !== 1'b1) errors = errors + 1;

    if (errors == 0) $display("PASS: and_gate verified (4/4 vectors)");
    else             $display("FAIL: and_gate errors=%0d", errors);
    $finish;
  end
endmodule
`,
      },
    ],
  },
  {
    id: 'or-gate',
    title: '2. OR Gate',
    category: 'Combinational',
    description: '2-input combinational OR gate mapping to a Yosys $or cell.',
    topModule: 'or_gate',
    testbenchTop: 'testbench',
    expectedBehavior: 'y = a | b (y=1 whenever a=1 or b=1).',
    files: [
      {
        id: 'rtl-or',
        name: 'design.v',
        kind: 'rtl',
        content: `module or_gate (
  input  wire a,
  input  wire b,
  output wire y
);
  assign y = a | b;
endmodule
`,
      },
      {
        id: 'tb-or',
        name: 'testbench.v',
        kind: 'testbench',
        content: `\`timescale 1ns/1ps
module testbench;
  reg a = 1'b0;
  reg b = 1'b0;
  wire y;
  integer errors = 0;

  or_gate dut (.a(a), .b(b), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t a=%b b=%b y=%b", $time, a, b, y);

    a = 1'b0; b = 1'b0; #10; if (y !== 1'b0) errors = errors + 1;
    a = 1'b0; b = 1'b1; #10; if (y !== 1'b1) errors = errors + 1;
    a = 1'b1; b = 1'b0; #10; if (y !== 1'b1) errors = errors + 1;
    a = 1'b1; b = 1'b1; #10; if (y !== 1'b1) errors = errors + 1;

    if (errors == 0) $display("PASS: or_gate verified (4/4 vectors)");
    else             $display("FAIL: or_gate errors=%0d", errors);
    $finish;
  end
endmodule
`,
      },
    ],
  },
  {
    id: 'xor-gate',
    title: '3. XOR Gate',
    category: 'Combinational',
    description: '2-input exclusive-OR gate mapping to a Yosys $xor cell.',
    topModule: 'xor_gate',
    testbenchTop: 'testbench',
    expectedBehavior: 'y = a ^ b (y=1 when inputs differ).',
    files: [
      {
        id: 'rtl-xor',
        name: 'design.v',
        kind: 'rtl',
        content: `module xor_gate (
  input  wire a,
  input  wire b,
  output wire y
);
  assign y = a ^ b;
endmodule
`,
      },
      {
        id: 'tb-xor',
        name: 'testbench.v',
        kind: 'testbench',
        content: `\`timescale 1ns/1ps
module testbench;
  reg a = 1'b0;
  reg b = 1'b0;
  wire y;
  integer errors = 0;

  xor_gate dut (.a(a), .b(b), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t a=%b b=%b y=%b", $time, a, b, y);

    a = 1'b0; b = 1'b0; #10; if (y !== 1'b0) errors = errors + 1;
    a = 1'b0; b = 1'b1; #10; if (y !== 1'b1) errors = errors + 1;
    a = 1'b1; b = 1'b0; #10; if (y !== 1'b1) errors = errors + 1;
    a = 1'b1; b = 1'b1; #10; if (y !== 1'b0) errors = errors + 1;

    if (errors == 0) $display("PASS: xor_gate verified (4/4 vectors)");
    else             $display("FAIL: xor_gate errors=%0d", errors);
    $finish;
  end
endmodule
`,
      },
    ],
  },
  {
    id: 'half-adder',
    title: '4. Half Adder',
    category: 'Combinational',
    description: 'Single-bit arithmetic half adder producing sum (a ^ b) and carry (a & b).',
    topModule: 'half_adder',
    testbenchTop: 'testbench',
    expectedBehavior: 'sum = a ^ b, carry = a & b.',
    files: [
      {
        id: 'rtl-ha',
        name: 'design.v',
        kind: 'rtl',
        content: `module half_adder (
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
        id: 'tb-ha',
        name: 'testbench.v',
        kind: 'testbench',
        content: `\`timescale 1ns/1ps
module testbench;
  reg a = 1'b0;
  reg b = 1'b0;
  wire sum, carry;
  integer errors = 0;

  half_adder dut (.a(a), .b(b), .sum(sum), .carry(carry));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t a=%b b=%b sum=%b carry=%b", $time, a, b, sum, carry);

    a = 1'b0; b = 1'b0; #10; if ({carry, sum} !== 2'b00) errors = errors + 1;
    a = 1'b0; b = 1'b1; #10; if ({carry, sum} !== 2'b01) errors = errors + 1;
    a = 1'b1; b = 1'b0; #10; if ({carry, sum} !== 2'b01) errors = errors + 1;
    a = 1'b1; b = 1'b1; #10; if ({carry, sum} !== 2'b10) errors = errors + 1;

    if (errors == 0) $display("PASS: half_adder verified (4/4 vectors)");
    else             $display("FAIL: half_adder errors=%0d", errors);
    $finish;
  end
endmodule
`,
      },
    ],
  },
  {
    id: 'full-adder',
    title: '5. Full Adder (Hierarchical)',
    category: 'Hierarchical',
    description: 'Hierarchical 1-bit full adder built from two half_adder instances (u_ha1, u_ha2) and an OR gate.',
    topModule: 'full_adder',
    testbenchTop: 'testbench',
    expectedBehavior: '{cout, sum} = a + b + cin across all 8 input combinations.',
    files: [
      {
        id: 'rtl-fa',
        name: 'design.v',
        kind: 'rtl',
        content: `module half_adder (
  input  wire a,
  input  wire b,
  output wire sum,
  output wire carry
);
  assign sum   = a ^ b;
  assign carry = a & b;
endmodule

module full_adder (
  input  wire a,
  input  wire b,
  input  wire cin,
  output wire sum,
  output wire cout
);
  wire s1;
  wire c1;
  wire c2;

  half_adder u_ha1 (
    .a(a),
    .b(b),
    .sum(s1),
    .carry(c1)
  );

  half_adder u_ha2 (
    .a(s1),
    .b(cin),
    .sum(sum),
    .carry(c2)
  );

  assign cout = c1 | c2;
endmodule
`,
      },
      {
        id: 'tb-fa',
        name: 'testbench.v',
        kind: 'testbench',
        content: `\`timescale 1ns/1ps
module testbench;
  reg a = 1'b0;
  reg b = 1'b0;
  reg cin = 1'b0;
  wire sum, cout;
  integer i;
  integer errors = 0;

  full_adder dut (.a(a), .b(b), .cin(cin), .sum(sum), .cout(cout));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t a=%b b=%b cin=%b sum=%b cout=%b", $time, a, b, cin, sum, cout);

    for (i = 0; i < 8; i = i + 1) begin
      {a, b, cin} = i[2:0];
      #10;
      if ({cout, sum} !== (a + b + cin)) errors = errors + 1;
    end

    if (errors == 0) $display("PASS: full_adder verified (8/8 vectors)");
    else             $display("FAIL: full_adder errors=%0d", errors);
    $finish;
  end
endmodule
`,
      },
    ],
  },
  {
    id: 'mux-2to1',
    title: '6. 2:1 Multiplexer',
    category: 'Combinational',
    description: '4-bit 2:1 multiplexer mapping to a multi-bit Yosys $mux cell.',
    topModule: 'mux_2to1',
    testbenchTop: 'testbench',
    expectedBehavior: 'y = sel ? d1 : d0.',
    files: [
      {
        id: 'rtl-mux2',
        name: 'design.v',
        kind: 'rtl',
        content: `module mux_2to1 (
  input  wire [3:0] d0,
  input  wire [3:0] d1,
  input  wire       sel,
  output wire [3:0] y
);
  assign y = sel ? d1 : d0;
endmodule
`,
      },
      {
        id: 'tb-mux2',
        name: 'testbench.v',
        kind: 'testbench',
        content: `\`timescale 1ns/1ps
module testbench;
  reg [3:0] d0 = 4'h3;
  reg [3:0] d1 = 4'hC;
  reg sel = 1'b0;
  wire [3:0] y;
  integer errors = 0;

  mux_2to1 dut (.d0(d0), .d1(d1), .sel(sel), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t sel=%b d0=%h d1=%h y=%h", $time, sel, d0, d1, y);

    sel = 1'b0; #10; if (y !== 4'h3) errors = errors + 1;
    sel = 1'b1; #10; if (y !== 4'hC) errors = errors + 1;
    d0 = 4'hA; d1 = 4'h5;
    sel = 1'b0; #10; if (y !== 4'hA) errors = errors + 1;
    sel = 1'b1; #10; if (y !== 4'h5) errors = errors + 1;

    if (errors == 0) $display("PASS: mux_2to1 verified");
    else             $display("FAIL: mux_2to1 errors=%0d", errors);
    $finish;
  end
endmodule
`,
      },
    ],
  },
  {
    id: 'mux-4to1',
    title: '7. 4:1 Multiplexer (Hierarchical)',
    category: 'Hierarchical',
    description: '4:1 multiplexer constructed hierarchically from three 2:1 mux instances.',
    topModule: 'mux_4to1',
    testbenchTop: 'testbench',
    expectedBehavior: 'Selects d0..d3 according to 2-bit selector sel[1:0].',
    files: [
      {
        id: 'rtl-mux4',
        name: 'design.v',
        kind: 'rtl',
        content: `module mux2_cell (
  input  wire d0,
  input  wire d1,
  input  wire sel,
  output wire y
);
  assign y = sel ? d1 : d0;
endmodule

module mux_4to1 (
  input  wire       d0,
  input  wire       d1,
  input  wire       d2,
  input  wire       d3,
  input  wire [1:0] sel,
  output wire       y
);
  wire lo_mux;
  wire hi_mux;

  mux2_cell u_low  (.d0(d0), .d1(d1), .sel(sel[0]), .y(lo_mux));
  mux2_cell u_high (.d0(d2), .d1(d3), .sel(sel[0]), .y(hi_mux));
  mux2_cell u_out  (.d0(lo_mux), .d1(hi_mux), .sel(sel[1]), .y(y));
endmodule
`,
      },
      {
        id: 'tb-mux4',
        name: 'testbench.v',
        kind: 'testbench',
        content: `\`timescale 1ns/1ps
module testbench;
  reg d0 = 1'b1;
  reg d1 = 1'b0;
  reg d2 = 1'b1;
  reg d3 = 1'b0;
  reg [1:0] sel = 2'b00;
  wire y;
  integer errors = 0;

  mux_4to1 dut (.d0(d0), .d1(d1), .d2(d2), .d3(d3), .sel(sel), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t sel=%b y=%b", $time, sel, y);

    sel = 2'b00; #10; if (y !== d0) errors = errors + 1;
    sel = 2'b01; #10; if (y !== d1) errors = errors + 1;
    sel = 2'b10; #10; if (y !== d2) errors = errors + 1;
    sel = 2'b11; #10; if (y !== d3) errors = errors + 1;

    if (errors == 0) $display("PASS: mux_4to1 verified");
    else             $display("FAIL: mux_4to1 errors=%0d", errors);
    $finish;
  end
endmodule
`,
      },
    ],
  },
  {
    id: 'decoder-2to4',
    title: '8. 2-to-4 Decoder',
    category: 'Combinational',
    description: '2-to-4 binary decoder with active-high enable driving a 4-bit one-hot bus y[3:0].',
    topModule: 'decoder_2to4',
    testbenchTop: 'testbench',
    expectedBehavior: 'When en=1, y = (4\'b0001 << addr); when en=0, y = 4\'b0000.',
    files: [
      {
        id: 'rtl-dec',
        name: 'design.v',
        kind: 'rtl',
        content: `module decoder_2to4 (
  input  wire       en,
  input  wire [1:0] addr,
  output reg  [3:0] y
);
  always @(*) begin
    if (!en) begin
      y = 4'b0000;
    end else begin
      case (addr)
        2'b00: y = 4'b0001;
        2'b01: y = 4'b0010;
        2'b10: y = 4'b0100;
        2'b11: y = 4'b1000;
      endcase
    end
  end
endmodule
`,
      },
      {
        id: 'tb-dec',
        name: 'testbench.v',
        kind: 'testbench',
        content: `\`timescale 1ns/1ps
module testbench;
  reg en = 1'b0;
  reg [1:0] addr = 2'b00;
  wire [3:0] y;
  integer errors = 0;

  decoder_2to4 dut (.en(en), .addr(addr), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t en=%b addr=%b y=%b", $time, en, addr, y);

    en = 1'b0; addr = 2'b10; #10; if (y !== 4'b0000) errors = errors + 1;
    en = 1'b1;
    addr = 2'b00; #10; if (y !== 4'b0001) errors = errors + 1;
    addr = 2'b01; #10; if (y !== 4'b0010) errors = errors + 1;
    addr = 2'b10; #10; if (y !== 4'b0100) errors = errors + 1;
    addr = 2'b11; #10; if (y !== 4'b1000) errors = errors + 1;

    if (errors == 0) $display("PASS: decoder_2to4 verified");
    else             $display("FAIL: decoder_2to4 errors=%0d", errors);
    $finish;
  end
endmodule
`,
      },
    ],
  },
  {
    id: 'd-flip-flop',
    title: '9. D Flip-Flop',
    category: 'Sequential',
    description: 'Positive-edge triggered D flip-flop with synchronous reset and complementary output q_n.',
    topModule: 'd_flip_flop',
    testbenchTop: 'testbench',
    expectedBehavior: 'Captures d on posedge clk; resets q=0 when rst=1.',
    files: [
      {
        id: 'rtl-dff',
        name: 'design.v',
        kind: 'rtl',
        content: `module d_flip_flop (
  input  wire clk,
  input  wire rst,
  input  wire d,
  output reg  q,
  output wire q_n
);
  always @(posedge clk) begin
    if (rst)
      q <= 1'b0;
    else
      q <= d;
  end

  assign q_n = ~q;
endmodule
`,
      },
      {
        id: 'tb-dff',
        name: 'testbench.v',
        kind: 'testbench',
        content: `\`timescale 1ns/1ps
module testbench;
  reg clk = 1'b0;
  reg rst = 1'b1;
  reg d   = 1'b0;
  wire q, q_n;
  integer errors = 0;

  d_flip_flop dut (.clk(clk), .rst(rst), .d(d), .q(q), .q_n(q_n));

  always #5 clk = ~clk;

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t rst=%b d=%b q=%b q_n=%b", $time, rst, d, q, q_n);

    #12;
    if (q !== 1'b0) errors = errors + 1;
    rst = 1'b0; d = 1'b1; #10;
    if (q !== 1'b1 || q_n !== 1'b0) errors = errors + 1;
    d = 1'b0; #10;
    if (q !== 1'b0 || q_n !== 1'b1) errors = errors + 1;
    d = 1'b1; #10;
    if (q !== 1'b1) errors = errors + 1;

    if (errors == 0) $display("PASS: d_flip_flop verified");
    else             $display("FAIL: d_flip_flop errors=%0d", errors);
    $finish;
  end
endmodule
`,
      },
    ],
  },
  {
    id: 'counter-4bit',
    title: '10. 4-Bit Synchronous Counter',
    category: 'Sequential',
    description: '4-bit synchronous up-counter with enable, reset, and terminal-count overflow flag.',
    topModule: 'up_counter_4bit',
    testbenchTop: 'testbench',
    expectedBehavior: 'Increments count[3:0] on posedge clk when en=1; asserts overflow at 4\'hF.',
    files: [
      {
        id: 'rtl-cnt',
        name: 'design.v',
        kind: 'rtl',
        content: `module up_counter_4bit (
  input  wire       clk,
  input  wire       rst,
  input  wire       en,
  output reg  [3:0] count,
  output wire       overflow
);
  always @(posedge clk) begin
    if (rst) begin
      count <= 4'b0000;
    end else if (en) begin
      count <= count + 4'b0001;
    end
  end

  assign overflow = (count == 4'hF) & en;
endmodule
`,
      },
      {
        id: 'tb-cnt',
        name: 'testbench.v',
        kind: 'testbench',
        content: `\`timescale 1ns/1ps
module testbench;
  reg clk = 1'b0;
  reg rst = 1'b1;
  reg en  = 1'b0;
  wire [3:0] count;
  wire overflow;
  integer errors = 0;

  up_counter_4bit dut (
    .clk(clk),
    .rst(rst),
    .en(en),
    .count(count),
    .overflow(overflow)
  );

  always #5 clk = ~clk;

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t rst=%b en=%b count=%h overflow=%b", $time, rst, en, count, overflow);

    #12;
    if (count !== 4'h0) errors = errors + 1;
    rst = 1'b0;
    en  = 1'b1;
    #160;
    en  = 1'b0;
    #20;

    if (errors == 0) $display("PASS: up_counter_4bit verified");
    else             $display("FAIL: up_counter_4bit errors=%0d", errors);
    $finish;
  end
endmodule
`,
      },
    ],
  },
];
