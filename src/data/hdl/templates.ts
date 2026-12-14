export type HdlTemplateCategory =
  | 'Basic Gates'
  | 'Combinational'
  | 'Sequential';

export interface VerilogDesignTemplate {
  id: string;
  name: string;
  moduleName: string;
  fileName: string;
  category: HdlTemplateCategory;
  summary: string;
  explanation: string;
  code: string;
  testbenchCode: string;
}

export interface SampleTestbenchTemplate {
  id: string;
  name: string;
  category: 'Basic Gates' | 'Adders' | 'Multiplexers' | 'Counters';
  fileName: string;
  description: string;
  code: string;
}

export const VERILOG_DESIGN_TEMPLATES: VerilogDesignTemplate[] = [
  {
    id: 'and-gate',
    name: 'AND Gate',
    moduleName: 'and_gate',
    fileName: 'and_gate.v',
    category: 'Basic Gates',
    summary: '2-input combinational logical AND gate.',
    explanation:
      'Continuous assignment drives output y high only when both inputs a and b are 1.',
    code: `module and_gate (
  input  wire a,
  input  wire b,
  output wire y
);
  assign y = a & b;
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg a, b;
  wire y;

  and_gate dut (.a(a), .b(b), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t a=%b b=%b y=%b", $time, a, b, y);
    a = 0; b = 0; #10;
    a = 0; b = 1; #10;
    a = 1; b = 0; #10;
    a = 1; b = 1; #10;
    $display("AND gate testbench finished.");
    $finish;
  end
endmodule
`,
  },
  {
    id: 'or-gate',
    name: 'OR Gate',
    moduleName: 'or_gate',
    fileName: 'or_gate.v',
    category: 'Basic Gates',
    summary: '2-input combinational logical OR gate.',
    explanation:
      'Output y goes high whenever either input a or input b (or both) is 1.',
    code: `module or_gate (
  input  wire a,
  input  wire b,
  output wire y
);
  assign y = a | b;
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg a, b;
  wire y;

  or_gate dut (.a(a), .b(b), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t a=%b b=%b y=%b", $time, a, b, y);
    a = 0; b = 0; #10;
    a = 0; b = 1; #10;
    a = 1; b = 0; #10;
    a = 1; b = 1; #10;
    $finish;
  end
endmodule
`,
  },
  {
    id: 'not-gate',
    name: 'NOT Gate (Inverter)',
    moduleName: 'not_gate',
    fileName: 'not_gate.v',
    category: 'Basic Gates',
    summary: 'Single-input logical inverter.',
    explanation:
      'Bitwise negation (~a) inverts the input signal level on output y.',
    code: `module not_gate (
  input  wire a,
  output wire y
);
  assign y = ~a;
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg a;
  wire y;

  not_gate dut (.a(a), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t a=%b y=%b", $time, a, y);
    a = 0; #10;
    a = 1; #10;
    $finish;
  end
endmodule
`,
  },
  {
    id: 'nand-gate',
    name: 'NAND Gate',
    moduleName: 'nand_gate',
    fileName: 'nand_gate.v',
    category: 'Basic Gates',
    summary: '2-input universal NAND logic gate.',
    explanation:
      'Produces the complement of a & b; outputs 0 only when both inputs are 1.',
    code: `module nand_gate (
  input  wire a,
  input  wire b,
  output wire y
);
  assign y = ~(a & b);
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg a, b;
  wire y;

  nand_gate dut (.a(a), .b(b), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t a=%b b=%b y=%b", $time, a, b, y);
    a = 0; b = 0; #10;
    a = 0; b = 1; #10;
    a = 1; b = 0; #10;
    a = 1; b = 1; #10;
    $finish;
  end
endmodule
`,
  },
  {
    id: 'nor-gate',
    name: 'NOR Gate',
    moduleName: 'nor_gate',
    fileName: 'nor_gate.v',
    category: 'Basic Gates',
    summary: '2-input universal NOR logic gate.',
    explanation:
      'Produces the complement of a | b; outputs 1 only when both inputs are 0.',
    code: `module nor_gate (
  input  wire a,
  input  wire b,
  output wire y
);
  assign y = ~(a | b);
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg a, b;
  wire y;

  nor_gate dut (.a(a), .b(b), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t a=%b b=%b y=%b", $time, a, b, y);
    a = 0; b = 0; #10;
    a = 0; b = 1; #10;
    a = 1; b = 0; #10;
    a = 1; b = 1; #10;
    $finish;
  end
endmodule
`,
  },
  {
    id: 'xor-gate',
    name: 'XOR Gate',
    moduleName: 'xor_gate',
    fileName: 'xor_gate.v',
    category: 'Basic Gates',
    summary: '2-input exclusive-OR parity comparator.',
    explanation:
      'Outputs 1 when inputs a and b have opposite Boolean values.',
    code: `module xor_gate (
  input  wire a,
  input  wire b,
  output wire y
);
  assign y = a ^ b;
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg a, b;
  wire y;

  xor_gate dut (.a(a), .b(b), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t a=%b b=%b y=%b", $time, a, b, y);
    a = 0; b = 0; #10;
    a = 0; b = 1; #10;
    a = 1; b = 0; #10;
    a = 1; b = 1; #10;
    $finish;
  end
endmodule
`,
  },
  {
    id: 'xnor-gate',
    name: 'XNOR Gate',
    moduleName: 'xnor_gate',
    fileName: 'xnor_gate.v',
    category: 'Basic Gates',
    summary: '2-input exclusive-NOR equivalence gate.',
    explanation:
      'Outputs 1 whenever inputs a and b are equal (both 0 or both 1).',
    code: `module xnor_gate (
  input  wire a,
  input  wire b,
  output wire y
);
  assign y = ~(a ^ b);
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg a, b;
  wire y;

  xnor_gate dut (.a(a), .b(b), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t a=%b b=%b y=%b", $time, a, b, y);
    a = 0; b = 0; #10;
    a = 0; b = 1; #10;
    a = 1; b = 0; #10;
    a = 1; b = 1; #10;
    $finish;
  end
endmodule
`,
  },
  {
    id: 'half-adder',
    name: 'Half Adder',
    moduleName: 'half_adder',
    fileName: 'half_adder.v',
    category: 'Combinational',
    summary: 'Adds two 1-bit inputs producing sum and carry.',
    explanation:
      'Uses XOR for bit sum (a ^ b) and AND for carry-out (a & b).',
    code: `module half_adder (
  input  wire a,
  input  wire b,
  output wire sum,
  output wire carry
);
  assign sum   = a ^ b;
  assign carry = a & b;
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg a, b;
  wire sum, carry;

  half_adder dut (.a(a), .b(b), .sum(sum), .carry(carry));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t a=%b b=%b sum=%b carry=%b", $time, a, b, sum, carry);
    a = 0; b = 0; #10;
    a = 0; b = 1; #10;
    a = 1; b = 0; #10;
    a = 1; b = 1; #10;
    $finish;
  end
endmodule
`,
  },
  {
    id: 'full-adder',
    name: 'Full Adder',
    moduleName: 'full_adder',
    fileName: 'full_adder.v',
    category: 'Combinational',
    summary: 'Adds three 1-bit inputs (a, b, cin) producing sum and cout.',
    explanation:
      'Propagates carry-in across two XOR stages for sum and majority-AND/OR logic for cout.',
    code: `module full_adder (
  input  wire a,
  input  wire b,
  input  wire cin,
  output wire sum,
  output wire cout
);
  assign sum  = a ^ b ^ cin;
  assign cout = (a & b) | (b & cin) | (a & cin);
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg a, b, cin;
  wire sum, cout;
  integer i;

  full_adder dut (.a(a), .b(b), .cin(cin), .sum(sum), .cout(cout));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t a=%b b=%b cin=%b -> cout=%b sum=%b", $time, a, b, cin, cout, sum);
    for (i = 0; i < 8; i = i + 1) begin
      {a, b, cin} = i[2:0];
      #10;
    end
    $display("Full adder exhaustive test complete.");
    $finish;
  end
endmodule
`,
  },
  {
    id: 'multiplexer',
    name: '2:1 Multiplexer',
    moduleName: 'mux_2to1',
    fileName: 'mux_2to1.v',
    category: 'Combinational',
    summary: 'Selects between two 4-bit buses using sel.',
    explanation:
      'When sel is 0, d0 routes to y; when sel is 1, d1 routes to y.',
    code: `module mux_2to1 (
  input  wire [3:0] d0,
  input  wire [3:0] d1,
  input  wire       sel,
  output wire [3:0] y
);
  assign y = sel ? d1 : d0;
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg [3:0] d0, d1;
  reg sel;
  wire [3:0] y;

  mux_2to1 dut (.d0(d0), .d1(d1), .sel(sel), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t sel=%b d0=%h d1=%h y=%h", $time, sel, d0, d1, y);
    d0 = 4'hA; d1 = 4'h5; sel = 0; #10;
    sel = 1; #10;
    d1 = 4'hC; #10;
    sel = 0; #10;
    $finish;
  end
endmodule
`,
  },
  {
    id: 'demultiplexer',
    name: '1:2 Demultiplexer',
    moduleName: 'demux_1to2',
    fileName: 'demux_1to2.v',
    category: 'Combinational',
    summary: 'Routes 1-bit input din to either y0 or y1 based on sel.',
    explanation:
      'Drives din onto the selected output channel while holding the unselected channel at 0.',
    code: `module demux_1to2 (
  input  wire din,
  input  wire sel,
  output wire y0,
  output wire y1
);
  assign y0 = (~sel) & din;
  assign y1 = sel & din;
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg din, sel;
  wire y0, y1;

  demux_1to2 dut (.din(din), .sel(sel), .y0(y0), .y1(y1));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t din=%b sel=%b y0=%b y1=%b", $time, din, sel, y0, y1);
    din = 1; sel = 0; #10;
    sel = 1; #10;
    din = 0; sel = 0; #10;
    $finish;
  end
endmodule
`,
  },
  {
    id: 'decoder',
    name: '2-to-4 Decoder',
    moduleName: 'decoder_2to4',
    fileName: 'decoder_2to4.v',
    category: 'Combinational',
    summary: 'Decodes a 2-bit address into a 4-bit one-hot output when enabled.',
    explanation:
      'Active enable asserts one bit in y indexed by binary input in; otherwise y is 4\'b0000.',
    code: `module decoder_2to4 (
  input  wire       en,
  input  wire [1:0] in,
  output reg  [3:0] y
);
  always @(*) begin
    if (!en) begin
      y = 4'b0000;
    end else begin
      case (in)
        2'b00:   y = 4'b0001;
        2'b01:   y = 4'b0010;
        2'b10:   y = 4'b0100;
        default: y = 4'b1000;
      endcase
    end
  end
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg en;
  reg [1:0] in;
  wire [3:0] y;

  decoder_2to4 dut (.en(en), .in(in), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t en=%b in=%b y=%b", $time, en, in, y);
    en = 0; in = 2'b00; #10;
    en = 1; in = 2'b00; #10;
    in = 2'b01; #10;
    in = 2'b10; #10;
    in = 2'b11; #10;
    $finish;
  end
endmodule
`,
  },
  {
    id: 'encoder',
    name: '4-to-2 Priority Encoder',
    moduleName: 'encoder_4to2',
    fileName: 'encoder_4to2.v',
    category: 'Combinational',
    summary: 'Encodes highest active request bit among 4 lines into 2-bit code.',
    explanation:
      'Evaluates bits from MSB (in[3]) down to LSB (in[0]) using casex/if priority and outputs valid flag.',
    code: `module encoder_4to2 (
  input  wire [3:0] in,
  output reg  [1:0] out,
  output reg        valid
);
  always @(*) begin
    valid = 1'b1;
    if (in[3])      out = 2'b11;
    else if (in[2]) out = 2'b10;
    else if (in[1]) out = 2'b01;
    else if (in[0]) out = 2'b00;
    else begin
      out   = 2'b00;
      valid = 1'b0;
    end
  end
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg [3:0] in;
  wire [1:0] out;
  wire valid;

  encoder_4to2 dut (.in(in), .out(out), .valid(valid));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t in=%b -> out=%b valid=%b", $time, in, out, valid);
    in = 4'b0000; #10;
    in = 4'b0001; #10;
    in = 4'b0010; #10;
    in = 4'b0101; #10;
    in = 4'b1000; #10;
    $finish;
  end
endmodule
`,
  },
  {
    id: 'd-flip-flop',
    name: 'D Flip-Flop',
    moduleName: 'd_flip_flop',
    fileName: 'd_flip_flop.v',
    category: 'Sequential',
    summary: 'Positive-edge triggered D flip-flop with synchronous reset.',
    explanation:
      'Samples data input d on every rising edge of clk; synchronous rst forces q to 0.',
    code: `module d_flip_flop (
  input  wire clk,
  input  wire rst,
  input  wire d,
  output reg  q
);
  always @(posedge clk) begin
    if (rst) begin
      q <= 1'b0;
    end else begin
      q <= d;
    end
  end
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg clk = 0;
  reg rst = 1;
  reg d = 0;
  wire q;

  d_flip_flop dut (.clk(clk), .rst(rst), .d(d), .q(q));

  always #5 clk = ~clk;

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t rst=%b d=%b q=%b", $time, rst, d, q);
    #12 rst = 0; d = 1;
    #10 d = 0;
    #10 d = 1;
    #20 $finish;
  end
endmodule
`,
  },
  {
    id: 'counter',
    name: '4-Bit Synchronous Counter',
    moduleName: 'up_counter_4bit',
    fileName: 'up_counter_4bit.v',
    category: 'Sequential',
    summary: '4-bit up counter with clock, synchronous reset, and enable.',
    explanation:
      'Increments count by 1 on posedge clk when en is high, wrapping naturally at 4\'hF.',
    code: `module up_counter_4bit (
  input  wire       clk,
  input  wire       rst,
  input  wire       en,
  output reg  [3:0] count
);
  always @(posedge clk) begin
    if (rst) begin
      count <= 4'b0000;
    end else if (en) begin
      count <= count + 4'b0001;
    end
  end
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg clk = 0;
  reg rst = 1;
  reg en  = 0;
  wire [3:0] count;

  up_counter_4bit dut (.clk(clk), .rst(rst), .en(en), .count(count));

  always #5 clk = ~clk;

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t rst=%b en=%b count=%b (%0d)", $time, rst, en, count, count);
    #12 rst = 0; en = 1;
    #80 en = 0;
    #20 $display("Counter simulation finished at count=%0d", count);
    $finish;
  end
endmodule
`,
  },
];

export const SAMPLE_TESTBENCHES: SampleTestbenchTemplate[] = [
  {
    id: 'tb-basic-gate',
    name: 'Basic 2-Input Logic Gate Testbench',
    category: 'Basic Gates',
    fileName: 'testbench.v',
    description: 'Drives all 4 input combinations (00, 01, 10, 11) with $monitor and VCD dump.',
    code: `\`timescale 1ns/1ps
module testbench;
  reg a, b;
  wire y;

  // Replace module name if testing another gate
  and_gate dut (.a(a), .b(b), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t | a=%b b=%b | y=%b", $time, a, b, y);
    a = 0; b = 0; #10;
    a = 0; b = 1; #10;
    a = 1; b = 0; #10;
    a = 1; b = 1; #10;
    $display("All 4 input vectors applied.");
    $finish;
  end
endmodule
`,
  },
  {
    id: 'tb-adder',
    name: 'Full Adder Exhaustive Testbench',
    category: 'Adders',
    fileName: 'testbench.v',
    description: 'Sweeps all 8 combinations of (a, b, cin) and prints sum & cout.',
    code: `\`timescale 1ns/1ps
module testbench;
  reg a, b, cin;
  wire sum, cout;
  integer idx;

  full_adder dut (.a(a), .b(b), .cin(cin), .sum(sum), .cout(cout));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t | a=%b b=%b cin=%b | cout=%b sum=%b", $time, a, b, cin, cout, sum);
    for (idx = 0; idx < 8; idx = idx + 1) begin
      {a, b, cin} = idx[2:0];
      #10;
    end
    $display("Full adder verification sweep complete.");
    $finish;
  end
endmodule
`,
  },
  {
    id: 'tb-mux',
    name: '2:1 Multiplexer Testbench',
    category: 'Multiplexers',
    fileName: 'testbench.v',
    description: 'Verifies channel switching between d0 and d1 across sel transitions.',
    code: `\`timescale 1ns/1ps
module testbench;
  reg [3:0] d0, d1;
  reg sel;
  wire [3:0] y;

  mux_2to1 dut (.d0(d0), .d1(d1), .sel(sel), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t | sel=%b d0=%h d1=%h | y=%h", $time, sel, d0, d1, y);
    d0 = 4'h3; d1 = 4'hC; sel = 1'b0; #10;
    sel = 1'b1; #10;
    d0 = 4'h9; sel = 1'b0; #10;
    d1 = 4'hF; sel = 1'b1; #10;
    $display("Multiplexer stimulus complete.");
    $finish;
  end
endmodule
`,
  },
  {
    id: 'tb-counter',
    name: '4-Bit Synchronous Counter Testbench',
    category: 'Counters',
    fileName: 'testbench.v',
    description: 'Generates 10ns period clock, reset pulse, enable window, and VCD dump.',
    code: `\`timescale 1ns/1ps
module testbench;
  reg clk = 1'b0;
  reg rst = 1'b1;
  reg en  = 1'b0;
  wire [3:0] count;

  up_counter_4bit dut (.clk(clk), .rst(rst), .en(en), .count(count));

  always #5 clk = ~clk;

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t | rst=%b en=%b | count=%b (%0d)", $time, rst, en, count, count);
    #12 rst = 1'b0; en = 1'b1;
    #80 en = 1'b0;
    #20 $display("Counter simulation finished at count=%0d", count);
    $finish;
  end
endmodule
`,
  },
];
