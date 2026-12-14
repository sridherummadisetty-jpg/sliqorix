import type { LmsProjectTemplate } from '../types/lms.ts';

export const LMS_PROJECT_TEMPLATES: LmsProjectTemplate[] = [
  // ===================== BEGINNER (6 PROJECTS) =====================
  {
    slug: 'beginner-basic-gates',
    title: 'AND / OR / NOT Gate Design',
    difficulty: 'Beginner',
    category: 'Digital Logic Foundations',
    status: 'Published',
    spec: {
      objective: 'Implement and verify fundamental AND, OR, NOT, NAND, NOR, and XOR logic primitives in synthesizable Verilog.',
      problemStatement:
        'Design a combinational gate-array module taking two 1-bit inputs (a, b) and producing six simultaneous logic outputs so students can correlate truth tables with Verilog dataflow assignments.',
      blockDiagramInputs: ['a (1b)', 'b (1b)'],
      blockDiagramOutputs: ['y_and', 'y_or', 'y_not_a', 'y_nand', 'y_nor', 'y_xor'],
      blockDiagramSubblocks: ['AND2 / OR2 / INV', 'NAND2 / NOR2 / XOR2'],
      requirements: [
        'Use purely combinational continuous assign statements.',
        'Avoid delays or non-synthesizable constructs in the DUT.',
        'Verify all 4 input combinations (00, 01, 10, 11) in the testbench.',
      ],
      expectedIoBehavior: [
        { signal: 'a, b', direction: 'input', width: '1-bit', behavior: 'Primary binary logic operands' },
        { signal: 'y_and', direction: 'output', width: '1-bit', behavior: 'High only when a=1 and b=1' },
        { signal: 'y_or', direction: 'output', width: '1-bit', behavior: 'High when either a=1 or b=1' },
        { signal: 'y_not_a', direction: 'output', width: '1-bit', behavior: 'Logical complement of a' },
        { signal: 'y_nand, y_nor, y_xor', direction: 'output', width: '1-bit', behavior: 'Universal and exclusive-OR outputs' },
      ],
      testbenchRequirements: [
        'Sweep {a, b} exhaustively from 2\'b00 to 2\'b11.',
        'Assert every output bit using !== and print PASS/FAIL summary.',
        'Dump VCD waveforms for visual verification.',
      ],
      expectedSimulationBehavior: [
        'Zero X/Z states after t=0.',
        'All 4 truth-table rows pass self-checks with 0 mismatches.',
      ],
      implementationSteps: [
        'Inspect the port declarations in basic_gates.v.',
        'Complete the assign statements for all six outputs.',
        'Run Compile & Simulate via the Stage 6.3 engine and inspect waveforms.',
        'Save a versioned snapshot and submit when verified.',
      ],
      evaluationCriteria: [
        'Clean Verilog compilation with zero syntax errors or latches.',
        'Exhaustive 4-row truth table match in simulation.',
        'Readable signal naming and saved design version notes.',
      ],
      recommendedToolRoutes: [
        { label: 'Digital Logic Simulator', route: '/digital-logic-lab' },
        { label: 'RTL Viewer', route: '/rtl-visualization' },
        { label: 'Waveform Viewer', route: '/simulation/waveform' },
      ],
    },
    starterVerilog: `module basic_gates (
  input  wire a,
  input  wire b,
  output wire y_and,
  output wire y_or,
  output wire y_not_a,
  output wire y_nand,
  output wire y_nor,
  output wire y_xor
);
  // TODO: Verify or extend gate assignments
  assign y_and   = a & b;
  assign y_or    = a | b;
  assign y_not_a = ~a;
  assign y_nand  = ~(a & b);
  assign y_nor   = ~(a | b);
  assign y_xor   = a ^ b;
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_basic_gates;
  reg a, b;
  wire y_and, y_or, y_not_a, y_nand, y_nor, y_xor;
  integer i, errors;

  basic_gates dut (
    .a(a), .b(b),
    .y_and(y_and), .y_or(y_or), .y_not_a(y_not_a),
    .y_nand(y_nand), .y_nor(y_nor), .y_xor(y_xor)
  );

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_basic_gates);
    errors = 0;
    for (i = 0; i < 4; i = i + 1) begin
      {a, b} = i[1:0];
      #10;
      if (y_and !== (a & b) || y_or !== (a | b) || y_not_a !== (~a) ||
          y_nand !== ~(a & b) || y_nor !== ~(a | b) || y_xor !== (a ^ b)) begin
        $display("FAIL at a=%b b=%b", a, b);
        errors = errors + 1;
      end
    end
    if (errors == 0) $display("PASS: All 4 gate vectors verified");
    else $display("FAIL: %0d mismatches", errors);
    $finish;
  end
endmodule
`,
  },
  {
    slug: 'beginner-half-adder',
    title: 'Half Adder Design',
    difficulty: 'Beginner',
    category: 'Arithmetic',
    status: 'Published',
    spec: {
      objective: 'Build a 1-bit Half Adder computing binary Sum and Carry-Out and verify all four input combinations.',
      problemStatement:
        'Implement a combinational Half Adder module with inputs a and b and outputs sum (a XOR b) and carry (a AND b).',
      blockDiagramInputs: ['a (1b)', 'b (1b)'],
      blockDiagramOutputs: ['sum (1b)', 'carry (1b)'],
      blockDiagramSubblocks: ['XOR2 (Sum)', 'AND2 (Carry)'],
      requirements: [
        'Implement sum = a ^ b and carry = a & b.',
        'Verify with an exhaustive self-checking testbench.',
      ],
      expectedIoBehavior: [
        { signal: 'a, b', direction: 'input', width: '1-bit', behavior: 'Binary addend bits' },
        { signal: 'sum', direction: 'output', width: '1-bit', behavior: 'LSB of a + b (a ^ b)' },
        { signal: 'carry', direction: 'output', width: '1-bit', behavior: 'Carry-out of a + b (a & b)' },
      ],
      testbenchRequirements: [
        'Apply all 4 combinations of {a, b}.',
        'Verify {carry, sum} === (a + b) at each step.',
      ],
      expectedSimulationBehavior: ['(0,0)->00, (0,1)->01, (1,0)->01, (1,1)->10 with 0 errors.'],
      implementationSteps: [
        'Write the Half Adder equations in half_adder.v.',
        'Simulate with tb_half_adder and check VCD transitions.',
        'Inspect the synthesized schematic in RTL Viewer.',
      ],
      evaluationCriteria: ['Zero compile errors', '4/4 test cases passing', 'Clean RTL schematic'],
      recommendedToolRoutes: [
        { label: 'Digital Logic Simulator', route: '/digital-logic-lab' },
        { label: 'RTL Viewer', route: '/rtl-visualization' },
      ],
    },
    starterVerilog: `module half_adder (
  input  wire a,
  input  wire b,
  output wire sum,
  output wire carry
);
  assign sum   = a ^ b;
  assign carry = a & b;
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_half_adder;
  reg a, b;
  wire sum, carry;
  integer i, errors;

  half_adder dut (.a(a), .b(b), .sum(sum), .carry(carry));

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_half_adder);
    errors = 0;
    for (i = 0; i < 4; i = i + 1) begin
      {a, b} = i[1:0];
      #10;
      if ({carry, sum} !== (a + b)) begin
        $display("FAIL a=%b b=%b got=%b%b", a, b, carry, sum);
        errors = errors + 1;
      end
    end
    if (errors == 0) $display("PASS: Half Adder verified (4/4)");
    $finish;
  end
endmodule
`,
  },
  {
    slug: 'beginner-full-adder',
    title: 'Full Adder Design',
    difficulty: 'Beginner',
    category: 'Arithmetic',
    status: 'Published',
    spec: {
      objective: 'Design a 1-bit Full Adder supporting carry-in propagation and verify all 8 input vectors.',
      problemStatement:
        'Create a structural or dataflow Full Adder that computes sum and cout from a, b, and cin, ready to cascade into multi-bit adders.',
      blockDiagramInputs: ['a (1b)', 'b (1b)', 'cin (1b)'],
      blockDiagramOutputs: ['sum (1b)', 'cout (1b)'],
      blockDiagramSubblocks: ['Half Adder 1', 'Half Adder 2', 'Carry OR'],
      requirements: [
        'Handle all 3 input bits (a, b, cin).',
        'Ensure zero inferred latches.',
      ],
      expectedIoBehavior: [
        { signal: 'a, b, cin', direction: 'input', width: '1-bit', behavior: 'Operands and incoming carry' },
        { signal: 'sum', direction: 'output', width: '1-bit', behavior: 'a ^ b ^ cin' },
        { signal: 'cout', direction: 'output', width: '1-bit', behavior: 'Majority function (a&b)|(cin&(a^b))' },
      ],
      testbenchRequirements: ['Exhaustively test all 8 combinations of {a, b, cin}.'],
      expectedSimulationBehavior: ['All 8 rows satisfy {cout, sum} === a + b + cin.'],
      implementationSteps: [
        'Implement sum and cout in full_adder.v.',
        'Run simulation and inspect RTL schematic fanin cones.',
        'Save v1 and submit.',
      ],
      evaluationCriteria: ['8/8 vectors passing', 'Clean synthesizable RTL'],
      recommendedToolRoutes: [
        { label: 'RTL Viewer', route: '/rtl-visualization' },
        { label: 'RTL Synthesis', route: '/synthesis/rtl-synthesis' },
      ],
    },
    starterVerilog: `module full_adder (
  input  wire a,
  input  wire b,
  input  wire cin,
  output wire sum,
  output wire cout
);
  wire p = a ^ b;
  assign sum  = p ^ cin;
  assign cout = (a & b) | (cin & p);
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_full_adder;
  reg a, b, cin;
  wire sum, cout;
  integer i, errors;

  full_adder dut (.a(a), .b(b), .cin(cin), .sum(sum), .cout(cout));

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_full_adder);
    errors = 0;
    for (i = 0; i < 8; i = i + 1) begin
      {a, b, cin} = i[2:0];
      #10;
      if ({cout, sum} !== (a + b + cin)) begin
        $display("FAIL i=%0d", i);
        errors = errors + 1;
      end
    end
    if (errors == 0) $display("PASS: Full Adder verified (8/8)");
    $finish;
  end
endmodule
`,
  },
  {
    slug: 'beginner-mux-4to1',
    title: '4:1 Multiplexer Design',
    difficulty: 'Beginner',
    category: 'Data Routing',
    status: 'Published',
    spec: {
      objective: 'Implement a latch-free 4:1 multiplexer supporting multi-bit data buses.',
      problemStatement:
        'Design an 8-bit 4:1 multiplexer selecting among d0, d1, d2, and d3 using 2-bit select input sel.',
      blockDiagramInputs: ['d0..d3 (8b)', 'sel (2b)'],
      blockDiagramOutputs: ['y (8b)'],
      blockDiagramSubblocks: ['2-to-4 Select Decode', '4:1 Bus Steering Mux'],
      requirements: [
        'Use case(sel) with a default branch or continuous ternary assignments.',
        'Verify zero latches in synthesis.',
      ],
      expectedIoBehavior: [
        { signal: 'd0..d3', direction: 'input', width: '8-bit', behavior: 'Four candidate data channels' },
        { signal: 'sel', direction: 'input', width: '2-bit', behavior: 'Channel selector (0..3)' },
        { signal: 'y', direction: 'output', width: '8-bit', behavior: 'Selected channel data' },
      ],
      testbenchRequirements: ['Assign distinct hex patterns to d0..d3 and sweep sel=0..3.'],
      expectedSimulationBehavior: ['Output y matches selected channel instantaneously with 0 errors.'],
      implementationSteps: ['Complete mux4to1.v', 'Run simulation and check waveforms', 'Save version & submit'],
      evaluationCriteria: ['All 4 select channels verified', 'Latch-free coding style'],
      recommendedToolRoutes: [{ label: 'RTL Viewer', route: '/rtl-visualization' }],
    },
    starterVerilog: `module mux4to1 #(parameter WIDTH = 8) (
  input  wire [WIDTH-1:0] d0,
  input  wire [WIDTH-1:0] d1,
  input  wire [WIDTH-1:0] d2,
  input  wire [WIDTH-1:0] d3,
  input  wire [1:0]       sel,
  output reg  [WIDTH-1:0] y
);
  always @(*) begin
    case (sel)
      2'b00:   y = d0;
      2'b01:   y = d1;
      2'b10:   y = d2;
      default: y = d3;
    endcase
  end
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_mux4to1;
  reg [7:0] d0, d1, d2, d3;
  reg [1:0] sel;
  wire [7:0] y;
  integer errors;

  mux4to1 #(8) dut (.d0(d0), .d1(d1), .d2(d2), .d3(d3), .sel(sel), .y(y));

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_mux4to1);
    errors = 0;
    d0 = 8'h11; d1 = 8'h22; d2 = 8'h33; d3 = 8'h44;
    sel = 2'b00; #10; if (y !== 8'h11) errors = errors + 1;
    sel = 2'b01; #10; if (y !== 8'h22) errors = errors + 1;
    sel = 2'b10; #10; if (y !== 8'h33) errors = errors + 1;
    sel = 2'b11; #10; if (y !== 8'h44) errors = errors + 1;
    if (errors == 0) $display("PASS: 4:1 Mux verified (4/4)");
    else $display("FAIL: %0d errors", errors);
    $finish;
  end
endmodule
`,
  },
  {
    slug: 'beginner-decoder-3to8',
    title: '3:8 Binary Decoder with Enable',
    difficulty: 'Beginner',
    category: 'Data Routing',
    status: 'Published',
    spec: {
      objective: 'Implement a 3-to-8 active-high one-hot decoder gated by an enable input.',
      problemStatement:
        'Design a combinational 3:8 decoder asserting exactly one output bit y[addr] when en=1, and driving all zeros when en=0.',
      blockDiagramInputs: ['addr (3b)', 'en (1b)'],
      blockDiagramOutputs: ['y (8b one-hot)'],
      blockDiagramSubblocks: ['Enable Gate', '3:8 One-Hot Decode'],
      requirements: ['Output 8\'b0000_0000 whenever en=0.', 'Assert exactly 1 bit when en=1.'],
      expectedIoBehavior: [
        { signal: 'addr', direction: 'input', width: '3-bit', behavior: 'Target bit index 0..7' },
        { signal: 'en', direction: 'input', width: '1-bit', behavior: 'Active-high decoder enable' },
        { signal: 'y', direction: 'output', width: '8-bit', behavior: 'One-hot decoded wordline' },
      ],
      testbenchRequirements: ['Test all 8 addresses with en=0 and en=1 (16 cases).'],
      expectedSimulationBehavior: ['All 16 vectors match (en ? (8\'b1 << addr) : 8\'b0).'],
      implementationSteps: ['Complete decoder3to8.v', 'Simulate 16 vectors', 'Inspect RTL schematic'],
      evaluationCriteria: ['16/16 vectors passing', 'Clean one-hot output'],
      recommendedToolRoutes: [{ label: 'RTL Viewer', route: '/rtl-visualization' }],
    },
    starterVerilog: `module decoder3to8 (
  input  wire [2:0] addr,
  input  wire       en,
  output reg  [7:0] y
);
  always @(*) begin
    if (!en) y = 8'b0000_0000;
    else     y = 8'b0000_0001 << addr;
  end
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_decoder3to8;
  reg [2:0] addr;
  reg en;
  wire [7:0] y;
  integer i, errors;

  decoder3to8 dut (.addr(addr), .en(en), .y(y));

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_decoder3to8);
    errors = 0;
    for (i = 0; i < 16; i = i + 1) begin
      en = i[3]; addr = i[2:0]; #10;
      if (y !== (en ? (8'b1 << addr) : 8'b0)) errors = errors + 1;
    end
    if (errors == 0) $display("PASS: 3:8 Decoder verified (16/16)");
    else $display("FAIL: %0d errors", errors);
    $finish;
  end
endmodule
`,
  },
  {
    slug: 'beginner-priority-encoder',
    title: '8:3 Priority Encoder Design',
    difficulty: 'Beginner',
    category: 'Data Routing',
    status: 'Published',
    spec: {
      objective: 'Design an 8-to-3 MSB-first priority encoder with a valid output flag.',
      problemStatement:
        'Convert an 8-bit interrupt request vector req[7:0] into a 3-bit binary index representing the highest active bit, plus a valid flag.',
      blockDiagramInputs: ['req (8b)'],
      blockDiagramOutputs: ['code (3b)', 'valid (1b)'],
      blockDiagramSubblocks: ['Priority Tree (MSB->LSB)', 'Valid OR-Reduce'],
      requirements: ['Bit 7 has highest priority, bit 0 lowest.', 'valid=0 when req==8\'b0.'],
      expectedIoBehavior: [
        { signal: 'req', direction: 'input', width: '8-bit', behavior: 'Active-high request lines' },
        { signal: 'code', direction: 'output', width: '3-bit', behavior: 'Highest asserted bit index' },
        { signal: 'valid', direction: 'output', width: '1-bit', behavior: '1 if any req bit is active' },
      ],
      testbenchRequirements: ['Test zero input, single-hot inputs, and multi-bit simultaneous requests.'],
      expectedSimulationBehavior: ['Highest asserted bit wins cleanly with valid=1.'],
      implementationSteps: ['Implement priority_encoder.v', 'Run simulation', 'Verify priority cases'],
      evaluationCriteria: ['Zero latches', 'Simultaneous request priority verified'],
      recommendedToolRoutes: [{ label: 'RTL Viewer', route: '/rtl-visualization' }],
    },
    starterVerilog: `module priority_encoder_8to3 (
  input  wire [7:0] req,
  output reg  [2:0] code,
  output reg        valid
);
  always @(*) begin
    valid = 1'b1;
    if      (req[7]) code = 3'd7;
    else if (req[6]) code = 3'd6;
    else if (req[5]) code = 3'd5;
    else if (req[4]) code = 3'd4;
    else if (req[3]) code = 3'd3;
    else if (req[2]) code = 3'd2;
    else if (req[1]) code = 3'd1;
    else if (req[0]) code = 3'd0;
    else begin
      code  = 3'd0;
      valid = 1'b0;
    end
  end
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_priority_encoder;
  reg [7:0] req;
  wire [2:0] code;
  wire valid;
  integer errors;

  priority_encoder_8to3 dut (.req(req), .code(code), .valid(valid));

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_priority_encoder);
    errors = 0;
    req = 8'b0000_0000; #10; if (valid !== 1'b0) errors = errors + 1;
    req = 8'b0000_0101; #10; if (valid !== 1'b1 || code !== 3'd2) errors = errors + 1;
    req = 8'b1001_0000; #10; if (valid !== 1'b1 || code !== 3'd7) errors = errors + 1;
    if (errors == 0) $display("PASS: Priority Encoder verified");
    else $display("FAIL: %0d errors", errors);
    $finish;
  end
endmodule
`,
  },

  // ===================== INTERMEDIATE (6 PROJECTS) =====================
  {
    slug: 'intermediate-alu-8bit',
    title: '8-Bit ALU Design with Status Flags',
    difficulty: 'Intermediate',
    category: 'Datapath',
    status: 'Published',
    spec: {
      objective: 'Design an 8-bit Arithmetic Logic Unit supporting 8 operations plus Zero, Carry, and Overflow flags.',
      problemStatement:
        'Implement a parameterized 8-bit ALU executing ADD, SUB, AND, OR, XOR, NOT, SHL, and SHR selected by a 3-bit opcode.',
      blockDiagramInputs: ['a (8b)', 'b (8b)', 'op (3b)'],
      blockDiagramOutputs: ['result (8b)', 'zero (1b)', 'carry (1b)'],
      blockDiagramSubblocks: ['Adder/Subtractor', 'Bitwise Logic Unit', 'Shifter', 'Flag Generator'],
      requirements: [
        'Support 8 distinct opcodes with zero latches.',
        'Compute zero flag = (result == 0) and arithmetic carry accurately.',
      ],
      expectedIoBehavior: [
        { signal: 'a, b', direction: 'input', width: '8-bit', behavior: 'ALU operands' },
        { signal: 'op', direction: 'input', width: '3-bit', behavior: '0:ADD 1:SUB 2:AND 3:OR 4:XOR 5:NOT 6:SHL 7:SHR' },
        { signal: 'result, zero, carry', direction: 'output', width: '8b / 1b / 1b', behavior: 'Operation result and status flags' },
      ],
      testbenchRequirements: ['Verify all 8 opcodes including overflow wrap-around and zero-flag cases.'],
      expectedSimulationBehavior: ['All arithmetic, logical, and shift vectors pass with exact flags.'],
      implementationSteps: ['Implement alu8.v', 'Simulate all 8 opcodes', 'Inspect synthesis area & delay in PPA Dashboard'],
      evaluationCriteria: ['8/8 opcodes verified', 'Accurate zero & carry flags', 'Synthesis-clean RTL'],
      recommendedToolRoutes: [
        { label: 'RTL Synthesis', route: '/synthesis/rtl-synthesis' },
        { label: 'PPA Dashboard', route: '/analysis/ppa-dashboard' },
      ],
    },
    starterVerilog: `module alu8 (
  input  wire [7:0] a,
  input  wire [7:0] b,
  input  wire [2:0] op,
  output reg  [7:0] result,
  output reg        carry,
  output wire       zero
);
  always @(*) begin
    carry  = 1'b0;
    result = 8'd0;
    case (op)
      3'd0: {carry, result} = {1'b0, a} + {1'b0, b};
      3'd1: {carry, result} = {1'b0, a} - {1'b0, b};
      3'd2: result = a & b;
      3'd3: result = a | b;
      3'd4: result = a ^ b;
      3'd5: result = ~a;
      3'd6: result = a << 1;
      3'd7: result = a >> 1;
      default: result = 8'd0;
    endcase
  end
  assign zero = (result == 8'd0);
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_alu8;
  reg [7:0] a, b;
  reg [2:0] op;
  wire [7:0] result;
  wire carry, zero;
  integer errors;

  alu8 dut (.a(a), .b(b), .op(op), .result(result), .carry(carry), .zero(zero));

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_alu8);
    errors = 0;
    a = 8'hFF; b = 8'h01; op = 3'd0; #10;
    if (result !== 8'h00 || carry !== 1'b1 || zero !== 1'b1) errors = errors + 1;
    a = 8'h55; b = 8'hAA; op = 3'd4; #10;
    if (result !== 8'hFF || zero !== 1'b0) errors = errors + 1;
    if (errors == 0) $display("PASS: 8-bit ALU verified");
    else $display("FAIL: %0d errors", errors);
    $finish;
  end
endmodule
`,
  },
  {
    slug: 'intermediate-updown-counter',
    title: 'Synchronous Up/Down Counter with Load',
    difficulty: 'Intermediate',
    category: 'Sequential Logic',
    status: 'Published',
    spec: {
      objective: 'Design an 8-bit synchronous up/down counter with parallel load, enable, and terminal-count flag.',
      problemStatement:
        'Build a clocked counter using non-blocking assignments that resets synchronously to 0, loads data_in when load=1, and increments or decrements when en=1.',
      blockDiagramInputs: ['clk', 'rst', 'en', 'up_dn', 'load', 'data_in (8b)'],
      blockDiagramOutputs: ['count (8b)', 'tc (1b)'],
      blockDiagramSubblocks: ['Next-Count Mux', '8-bit Register', 'Terminal Count Compare'],
      requirements: ['Use strictly non-blocking (<=) in always @(posedge clk).', 'Reset has highest priority, followed by load, then en.'],
      expectedIoBehavior: [
        { signal: 'up_dn', direction: 'input', width: '1-bit', behavior: '1 = count up, 0 = count down' },
        { signal: 'count', direction: 'output', width: '8-bit', behavior: 'Current counter register value' },
        { signal: 'tc', direction: 'output', width: '1-bit', behavior: 'High at 0xFF (up) or 0x00 (down)' },
      ],
      testbenchRequirements: ['Verify reset, parallel load, count up wrap-around, and count down underflow.'],
      expectedSimulationBehavior: ['Exact cycle-aligned count progression verified in Waveform Viewer.'],
      implementationSteps: ['Complete updown_counter.v', 'Simulate and inspect waveforms', 'Run synthesis & check FF count'],
      evaluationCriteria: ['Non-blocking discipline', 'Wrap-around and load verified'],
      recommendedToolRoutes: [
        { label: 'Waveform Viewer', route: '/simulation/waveform' },
        { label: 'HDL Debugger', route: '/debug/hdl-debugger' },
      ],
    },
    starterVerilog: `module updown_counter #(parameter WIDTH = 8) (
  input  wire             clk,
  input  wire             rst,
  input  wire             en,
  input  wire             up_dn,
  input  wire             load,
  input  wire [WIDTH-1:0] data_in,
  output reg  [WIDTH-1:0] count,
  output wire             tc
);
  always @(posedge clk) begin
    if (rst)       count <= {WIDTH{1'b0}};
    else if (load) count <= data_in;
    else if (en)   count <= up_dn ? (count + 1'b1) : (count - 1'b1);
  end
  assign tc = up_dn ? (&count) : (~|count);
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_updown_counter;
  reg clk = 0, rst = 1, en = 0, up_dn = 1, load = 0;
  reg [7:0] data_in = 8'hFE;
  wire [7:0] count;
  wire tc;
  integer errors = 0;

  always #5 clk = ~clk;
  updown_counter dut (.clk(clk), .rst(rst), .en(en), .up_dn(up_dn), .load(load), .data_in(data_in), .count(count), .tc(tc));

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_updown_counter);
    @(posedge clk); #1; rst = 0; load = 1;
    @(posedge clk); #1; load = 0; en = 1;
    if (count !== 8'hFE) errors = errors + 1;
    @(posedge clk); #1;
    if (count !== 8'hFF || tc !== 1'b1) errors = errors + 1;
    @(posedge clk); #1;
    if (count !== 8'h00) errors = errors + 1;
    if (errors == 0) $display("PASS: Up/Down Counter verified");
    else $display("FAIL: %0d errors", errors);
    $finish;
  end
endmodule
`,
  },
  {
    slug: 'intermediate-sequence-detector',
    title: 'Overlapping 1011 Sequence Detector FSM',
    difficulty: 'Intermediate',
    category: 'Finite State Machines',
    status: 'Published',
    spec: {
      objective: 'Design a clean 2-always-block Moore FSM detecting the overlapping bit sequence 1011.',
      problemStatement:
        'Implement a synchronous FSM that samples serial input din on every rising clock edge and asserts detected=1 whenever the last 4 bits equal 1-0-1-1 (supporting overlaps such as 1011011).',
      blockDiagramInputs: ['clk', 'rst', 'din (1b)'],
      blockDiagramOutputs: ['detected (1b)'],
      blockDiagramSubblocks: ['State Register (5 states)', 'Next-State Combinational Logic', 'Moore Output Decode'],
      requirements: ['Use explicit localparam state encodings and default recovery.', 'Support overlapping pattern detection.'],
      expectedIoBehavior: [
        { signal: 'din', direction: 'input', width: '1-bit', behavior: 'Serial bitstream input' },
        { signal: 'detected', direction: 'output', width: '1-bit', behavior: 'High for 1 cycle on 1011 match' },
      ],
      testbenchRequirements: ['Drive 1-0-1-1-0-1-1 and verify TWO detections.'],
      expectedSimulationBehavior: ['Two clean pulses on detected with zero glitches.'],
      implementationSteps: ['Review state transition table', 'Simulate overlapping stream', 'Inspect FSM state in Waveform Viewer'],
      evaluationCriteria: ['Two overlapping matches detected', 'Clean Moore FSM structure'],
      recommendedToolRoutes: [
        { label: 'Waveform Viewer', route: '/simulation/waveform' },
        { label: 'Synchronized Debugger', route: '/debug/synchronized-view' },
      ],
    },
    starterVerilog: `module seq_detector_1011 (
  input  wire clk,
  input  wire rst,
  input  wire din,
  output wire detected
);
  localparam S0 = 3'd0, S1 = 3'd1, S2 = 3'd2, S3 = 3'd3, S4 = 3'd4;
  reg [2:0] state, next_state;

  always @(posedge clk) begin
    if (rst) state <= S0;
    else     state <= next_state;
  end

  always @(*) begin
    case (state)
      S0: next_state = din ? S1 : S0;
      S1: next_state = din ? S1 : S2;
      S2: next_state = din ? S3 : S0;
      S3: next_state = din ? S4 : S2;
      S4: next_state = din ? S1 : S2; // overlap: trailing 1 starts next 1011
      default: next_state = S0;
    endcase
  end

  assign detected = (state == S4);
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_seq_detector;
  reg clk = 0, rst = 1, din = 0;
  wire detected;
  integer hits = 0;
  reg [6:0] stream = 7'b1011011;
  integer k;

  always #5 clk = ~clk;
  seq_detector_1011 dut (.clk(clk), .rst(rst), .din(din), .detected(detected));

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_seq_detector);
    @(posedge clk); #1; rst = 0;
    for (k = 6; k >= 0; k = k - 1) begin
      din = stream[k];
      @(posedge clk); #1;
      if (detected) hits = hits + 1;
    end
    if (hits == 2) $display("PASS: Overlapping 1011 detected twice");
    else $display("FAIL: expected 2 hits, got %0d", hits);
    $finish;
  end
endmodule
`,
  },
  {
    slug: 'intermediate-uart-tx-rx',
    title: 'UART Transmitter & Receiver (8N1)',
    difficulty: 'Intermediate',
    category: 'Serial Communication',
    status: 'Published',
    spec: {
      objective: 'Implement a synthesizable 8N1 UART Transmitter + Receiver loopback pair with parameterized baud-rate divider.',
      problemStatement:
        'Design a UART TX framing start bit (0), 8 LSB-first data bits, and stop bit (1), connected in loopback to a UART RX module that recovers the transmitted byte and pulses rx_valid.',
      blockDiagramInputs: ['clk', 'rst', 'tx_start', 'tx_data (8b)'],
      blockDiagramOutputs: ['tx_line', 'tx_busy', 'rx_data (8b)', 'rx_valid'],
      blockDiagramSubblocks: ['Baud Tick Generator', 'UART TX FSM', 'UART RX Mid-Bit Sampler'],
      requirements: ['Support configurable CLKS_PER_BIT parameter.', 'Loopback TX -> RX must recover arbitrary bytes intact.'],
      expectedIoBehavior: [
        { signal: 'tx_data', direction: 'input', width: '8-bit', behavior: 'Parallel byte to serialize' },
        { signal: 'rx_data', direction: 'output', width: '8-bit', behavior: 'Recovered parallel byte' },
        { signal: 'rx_valid', direction: 'output', width: '1-bit', behavior: '1-cycle pulse on valid stop bit' },
      ],
      testbenchRequirements: ['Transmit at least 2 bytes (0xA5, 0x3C) and check rx_data upon rx_valid.'],
      expectedSimulationBehavior: ['tx_line shows start(0), LSB-first data, stop(1); rx_data matches tx_data.'],
      implementationSteps: ['Verify baud counter logic', 'Simulate loopback transaction', 'Inspect serial frame in Waveform Viewer'],
      evaluationCriteria: ['Byte loopback verified', 'Clean idle high line state'],
      recommendedToolRoutes: [{ label: 'Waveform Viewer', route: '/simulation/waveform' }],
    },
    starterVerilog: `module uart_loopback #(parameter CLKS_PER_BIT = 8) (
  input  wire       clk,
  input  wire       rst,
  input  wire       tx_start,
  input  wire [7:0] tx_data,
  output reg        tx_line,
  output reg        tx_busy,
  output reg  [7:0] rx_data,
  output reg        rx_valid
);
  // Simplified synthesizable TX + RX loopback skeleton
  reg [3:0] tx_bit_idx;
  reg [7:0] tx_clk_cnt;
  reg [9:0] tx_shift;

  reg       rx_active;
  reg [3:0] rx_bit_idx;
  reg [7:0] rx_clk_cnt;
  reg [7:0] rx_shift;

  always @(posedge clk) begin
    if (rst) begin
      tx_line <= 1'b1; tx_busy <= 1'b0; tx_bit_idx <= 4'd0; tx_clk_cnt <= 8'd0; tx_shift <= 10'h3FF;
    end else if (!tx_busy) begin
      tx_line <= 1'b1;
      if (tx_start) begin
        tx_shift   <= {1'b1, tx_data, 1'b0};
        tx_busy    <= 1'b1;
        tx_bit_idx <= 4'd0;
        tx_clk_cnt <= 8'd0;
      end
    end else begin
      tx_line <= tx_shift[0];
      if (tx_clk_cnt == CLKS_PER_BIT - 1) begin
        tx_clk_cnt <= 8'd0;
        tx_shift   <= {1'b1, tx_shift[9:1]};
        if (tx_bit_idx == 4'd9) tx_busy <= 1'b0;
        else tx_bit_idx <= tx_bit_idx + 4'd1;
      end else tx_clk_cnt <= tx_clk_cnt + 8'd1;
    end
  end

  always @(posedge clk) begin
    rx_valid <= 1'b0;
    if (rst) begin
      rx_active <= 1'b0; rx_bit_idx <= 4'd0; rx_clk_cnt <= 8'd0; rx_data <= 8'd0; rx_shift <= 8'd0;
    end else if (!rx_active) begin
      if (tx_line == 1'b0) begin
        rx_active  <= 1'b1;
        rx_bit_idx <= 4'd0;
        rx_clk_cnt <= (CLKS_PER_BIT >> 1);
      end
    end else begin
      if (rx_clk_cnt == CLKS_PER_BIT - 1) begin
        rx_clk_cnt <= 8'd0;
        if (rx_bit_idx < 4'd8) begin
          rx_shift[rx_bit_idx] <= tx_line;
          rx_bit_idx <= rx_bit_idx + 4'd1;
        end else begin
          rx_data   <= rx_shift;
          rx_valid  <= 1'b1;
          rx_active <= 1'b0;
        end
      end else rx_clk_cnt <= rx_clk_cnt + 8'd1;
    end
  end
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_uart_loopback;
  reg clk = 0, rst = 1, tx_start = 0;
  reg [7:0] tx_data = 8'hA5;
  wire tx_line, tx_busy, rx_valid;
  wire [7:0] rx_data;

  always #5 clk = ~clk;
  uart_loopback #(8) dut (
    .clk(clk), .rst(rst), .tx_start(tx_start), .tx_data(tx_data),
    .tx_line(tx_line), .tx_busy(tx_busy), .rx_data(rx_data), .rx_valid(rx_valid)
  );

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_uart_loopback);
    repeat (2) @(posedge clk); #1; rst = 0;
    tx_start = 1; @(posedge clk); #1; tx_start = 0;
    wait (rx_valid);
    if (rx_data === 8'hA5) $display("PASS: UART loopback received 0x%h", rx_data);
    else $display("FAIL: expected 0xA5, got 0x%h", rx_data);
    #20 $finish;
  end
endmodule
`,
  },
  {
    slug: 'intermediate-sync-fifo',
    title: 'Synchronous FIFO Buffer Design',
    difficulty: 'Intermediate',
    category: 'Memory & Buffering',
    status: 'Published',
    spec: {
      objective: 'Implement a parameterized synchronous FIFO queue with full, empty, and occupancy count tracking.',
      problemStatement:
        'Design an 8-bit × 8-deep circular buffer supporting independent or simultaneous push (wr_en) and pop (rd_en) operations without corrupting data at full/empty boundaries.',
      blockDiagramInputs: ['clk', 'rst', 'wr_en', 'rd_en', 'din (8b)'],
      blockDiagramOutputs: ['dout (8b)', 'full', 'empty', 'count (4b)'],
      blockDiagramSubblocks: ['Register Array (8x8)', 'Write/Read Pointers', 'Full/Empty Occupancy Logic'],
      requirements: ['Ignore writes when full and reads when empty.', 'Support simultaneous read + write cleanly.'],
      expectedIoBehavior: [
        { signal: 'full, empty', direction: 'output', width: '1-bit', behavior: 'Never simultaneously asserted' },
        { signal: 'dout', direction: 'output', width: '8-bit', behavior: 'FIFO-ordered output bytes' },
      ],
      testbenchRequirements: ['Fill FIFO completely, test overflow protection, drain FIFO and check strict FIFO order.'],
      expectedSimulationBehavior: ['Strict in-order delivery and accurate full/empty assertions.'],
      implementationSteps: ['Review pointer wrap-around', 'Run fill/drain simulation', 'Analyze register area in Synthesis'],
      evaluationCriteria: ['In-order readback', 'Full/empty boundary safety'],
      recommendedToolRoutes: [{ label: 'RTL Synthesis', route: '/synthesis/rtl-synthesis' }],
    },
    starterVerilog: `module sync_fifo #(parameter WIDTH = 8, parameter DEPTH = 8) (
  input  wire             clk,
  input  wire             rst,
  input  wire             wr_en,
  input  wire             rd_en,
  input  wire [WIDTH-1:0] din,
  output reg  [WIDTH-1:0] dout,
  output wire             full,
  output wire             empty,
  output reg  [3:0]       count
);
  reg [WIDTH-1:0] mem [0:DEPTH-1];
  reg [2:0] wr_ptr, rd_ptr;

  assign full  = (count == DEPTH);
  assign empty = (count == 4'd0);

  wire do_wr = wr_en && !full;
  wire do_rd = rd_en && !empty;

  always @(posedge clk) begin
    if (rst) begin
      wr_ptr <= 3'd0; rd_ptr <= 3'd0; count <= 4'd0; dout <= {WIDTH{1'b0}};
    end else begin
      if (do_wr) begin
        mem[wr_ptr] <= din;
        wr_ptr <= wr_ptr + 3'd1;
      end
      if (do_rd) begin
        dout <= mem[rd_ptr];
        rd_ptr <= rd_ptr + 3'd1;
      end
      case ({do_wr, do_rd})
        2'b10: count <= count + 4'd1;
        2'b01: count <= count - 4'd1;
        default: count <= count;
      endcase
    end
  end
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_sync_fifo;
  reg clk = 0, rst = 1, wr_en = 0, rd_en = 0;
  reg [7:0] din = 0;
  wire [7:0] dout;
  wire full, empty;
  wire [3:0] count;
  integer i, errors = 0;

  always #5 clk = ~clk;
  sync_fifo dut (.clk(clk), .rst(rst), .wr_en(wr_en), .rd_en(rd_en), .din(din), .dout(dout), .full(full), .empty(empty), .count(count));

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_sync_fifo);
    @(posedge clk); #1; rst = 0;
    for (i = 0; i < 8; i = i + 1) begin
      wr_en = 1; din = 8'h10 + i; @(posedge clk); #1;
    end
    wr_en = 0;
    if (!full) errors = errors + 1;
    for (i = 0; i < 8; i = i + 1) begin
      rd_en = 1; @(posedge clk); #1;
      if (dout !== (8'h10 + i)) errors = errors + 1;
    end
    rd_en = 0;
    if (!empty) errors = errors + 1;
    if (errors == 0) $display("PASS: Sync FIFO verified");
    else $display("FAIL: %0d errors", errors);
    $finish;
  end
endmodule
`,
  },
  {
    slug: 'intermediate-traffic-controller',
    title: 'Traffic Light Controller FSM',
    difficulty: 'Intermediate',
    category: 'Finite State Machines',
    status: 'Published',
    spec: {
      objective: 'Design a safe two-intersection Traffic Light Controller with timed green/yellow/red phases and emergency override.',
      problemStatement:
        'Implement a deterministic Moore FSM ensuring North-South and East-West directions are never simultaneously green, with programmable phase duration counters.',
      blockDiagramInputs: ['clk', 'rst', 'emergency'],
      blockDiagramOutputs: ['ns_light (3b)', 'ew_light (3b)'],
      blockDiagramSubblocks: ['Phase Timer Counter', 'Safety Interlock FSM', 'RYG Signal Encoder'],
      requirements: ['Never drive NS and EW green simultaneously.', 'Emergency mode safely forces all-red.'],
      expectedIoBehavior: [
        { signal: 'ns_light, ew_light', direction: 'output', width: '3-bit (R,Y,G)', behavior: 'Mutually exclusive green/yellow interlock' },
      ],
      testbenchRequirements: ['Assert safety invariant !(ns_light[0] && ew_light[0]) on every single clock cycle.'],
      expectedSimulationBehavior: ['Smooth NS_G -> NS_Y -> EW_G -> EW_Y cycling and instant all-red on emergency.'],
      implementationSteps: ['Inspect phase timer and state machine', 'Verify safety invariant over 40 cycles', 'Save version & submit'],
      evaluationCriteria: ['Zero safety invariant violations', 'Emergency all-red verified'],
      recommendedToolRoutes: [{ label: 'Waveform Viewer', route: '/simulation/waveform' }],
    },
    starterVerilog: `module traffic_controller (
  input  wire       clk,
  input  wire       rst,
  input  wire       emergency,
  output reg  [2:0] ns_light, // {R, Y, G}
  output reg  [2:0] ew_light
);
  localparam NS_G = 2'd0, NS_Y = 2'd1, EW_G = 2'd2, EW_Y = 2'd3;
  reg [1:0] state;
  reg [3:0] timer;

  always @(posedge clk) begin
    if (rst || emergency) begin
      state <= NS_G; timer <= 4'd0;
    end else begin
      case (state)
        NS_G: if (timer == 4'd4) begin state <= NS_Y; timer <= 4'd0; end else timer <= timer + 4'd1;
        NS_Y: if (timer == 4'd1) begin state <= EW_G; timer <= 4'd0; end else timer <= timer + 4'd1;
        EW_G: if (timer == 4'd4) begin state <= EW_Y; timer <= 4'd0; end else timer <= timer + 4'd1;
        EW_Y: if (timer == 4'd1) begin state <= NS_G; timer <= 4'd0; end else timer <= timer + 4'd1;
      endcase
    end
  end

  always @(*) begin
    if (emergency) begin
      ns_light = 3'b100; ew_light = 3'b100;
    end else case (state)
      NS_G: begin ns_light = 3'b001; ew_light = 3'b100; end
      NS_Y: begin ns_light = 3'b010; ew_light = 3'b100; end
      EW_G: begin ns_light = 3'b100; ew_light = 3'b001; end
      EW_Y: begin ns_light = 3'b100; ew_light = 3'b010; end
    endcase
  end
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_traffic_controller;
  reg clk = 0, rst = 1, emergency = 0;
  wire [2:0] ns_light, ew_light;
  integer k, errors = 0;

  always #5 clk = ~clk;
  traffic_controller dut (.clk(clk), .rst(rst), .emergency(emergency), .ns_light(ns_light), .ew_light(ew_light));

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_traffic_controller);
    @(posedge clk); #1; rst = 0;
    for (k = 0; k < 25; k = k + 1) begin
      @(posedge clk); #1;
      if (ns_light[0] && ew_light[0]) errors = errors + 1;
    end
    emergency = 1; @(posedge clk); #1;
    if (ns_light !== 3'b100 || ew_light !== 3'b100) errors = errors + 1;
    if (errors == 0) $display("PASS: Traffic Light safety invariant verified");
    else $display("FAIL: %0d violations", errors);
    $finish;
  end
endmodule
`,
  },

  // ===================== ADVANCED (6 PROJECTS) =====================
  {
    slug: 'advanced-mini-cpu-datapath',
    title: 'Small Processor Datapath (8-Bit RISC Core)',
    difficulty: 'Advanced',
    category: 'Computer Architecture',
    status: 'Published',
    spec: {
      objective: 'Build a compact 8-bit processor datapath integrating an instruction decoder, 4-register file, and ALU.',
      problemStatement:
        'Execute 12-bit instructions {op[3:0], rd[1:0], rs1[1:0], imm_or_rs2[3:0]} supporting LDI, ADD, SUB, and XOR with cycle-accurate register writeback.',
      blockDiagramInputs: ['clk', 'rst', 'instr (12b)', 'exec_en'],
      blockDiagramOutputs: ['r0_out..r3_out (8b)', 'alu_res (8b)'],
      blockDiagramSubblocks: ['Instruction Decode', '4x8 Register File', '8-Bit ALU', 'Writeback Mux'],
      requirements: ['Support LDI, ADD, SUB, XOR instructions cleanly.', 'Reset clears all 4 architectural registers.'],
      expectedIoBehavior: [
        { signal: 'instr', direction: 'input', width: '12-bit', behavior: 'Encoded RISC micro-instruction' },
        { signal: 'r0_out..r3_out', direction: 'output', width: '8-bit', behavior: 'Architectural register visibility' },
      ],
      testbenchRequirements: ['Execute a 4-instruction program (LDI R0, LDI R1, ADD R2=R0+R1, SUB R3=R2-R0) and verify register values.'],
      expectedSimulationBehavior: ['Architectural register file matches golden ISA trace after every instruction.'],
      implementationSteps: ['Verify decode + register file timing', 'Run instruction testbench', 'Analyze synthesis & PPA'],
      evaluationCriteria: ['All 4 ISA instructions verified', 'Zero synthesis latches', 'Clean PPA report'],
      recommendedToolRoutes: [
        { label: 'RTL Synthesis', route: '/synthesis/rtl-synthesis' },
        { label: 'PPA Dashboard', route: '/analysis/ppa-dashboard' },
      ],
    },
    starterVerilog: `module mini_cpu_datapath (
  input  wire        clk,
  input  wire        rst,
  input  wire        exec_en,
  input  wire [11:0] instr, // [11:8] op, [7:6] rd, [5:4] rs1, [3:0] imm/rs2
  output wire [7:0]  r0_out,
  output wire [7:0]  r1_out,
  output wire [7:0]  r2_out,
  output wire [7:0]  r3_out
);
  reg [7:0] rf [0:3];
  wire [3:0] op  = instr[11:8];
  wire [1:0] rd  = instr[7:6];
  wire [1:0] rs1 = instr[5:4];
  wire [1:0] rs2 = instr[1:0];
  wire [7:0] imm = {4'b0000, instr[3:0]};

  reg [7:0] wb_val;
  always @(*) begin
    case (op)
      4'd0: wb_val = imm;                  // LDI
      4'd1: wb_val = rf[rs1] + rf[rs2];    // ADD
      4'd2: wb_val = rf[rs1] - rf[rs2];    // SUB
      4'd3: wb_val = rf[rs1] ^ rf[rs2];    // XOR
      default: wb_val = rf[rd];
    endcase
  end

  always @(posedge clk) begin
    if (rst) begin
      rf[0] <= 8'd0; rf[1] <= 8'd0; rf[2] <= 8'd0; rf[3] <= 8'd0;
    end else if (exec_en) begin
      rf[rd] <= wb_val;
    end
  end

  assign r0_out = rf[0]; assign r1_out = rf[1];
  assign r2_out = rf[2]; assign r3_out = rf[3];
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_mini_cpu;
  reg clk = 0, rst = 1, exec_en = 0;
  reg [11:0] instr = 12'd0;
  wire [7:0] r0, r1, r2, r3;
  integer errors = 0;

  always #5 clk = ~clk;
  mini_cpu_datapath dut (.clk(clk), .rst(rst), .exec_en(exec_en), .instr(instr), .r0_out(r0), .r1_out(r1), .r2_out(r2), .r3_out(r3));

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_mini_cpu);
    @(posedge clk); #1; rst = 0; exec_en = 1;
    instr = {4'd0, 2'd0, 2'd0, 4'd7}; @(posedge clk); #1; // LDI R0, 7
    instr = {4'd0, 2'd1, 2'd0, 4'd5}; @(posedge clk); #1; // LDI R1, 5
    instr = {4'd1, 2'd2, 2'd0, 4'd1}; @(posedge clk); #1; // ADD R2, R0, R1 -> 12
    instr = {4'd2, 2'd3, 2'd2, 4'd0}; @(posedge clk); #1; // SUB R3, R2, R0 -> 5
    if (r2 !== 8'd12 || r3 !== 8'd5) errors = errors + 1;
    if (errors == 0) $display("PASS: Mini CPU Datapath program verified");
    else $display("FAIL: R2=%0d R3=%0d", r2, r3);
    $finish;
  end
endmodule
`,
  },
  {
    slug: 'advanced-memory-controller',
    title: 'SRAM Memory Controller with Ready/Valid Handshake',
    difficulty: 'Advanced',
    category: 'Memory & Buffering',
    status: 'Published',
    spec: {
      objective: 'Build a synchronous SRAM controller handling multi-cycle read/write handshakes and burst-safe wait states.',
      problemStatement:
        'Implement a bus-facing memory controller bridging req/we/addr/wdata handshakes to an internal 16x8 SRAM array with explicit wait-state timing and ack generation.',
      blockDiagramInputs: ['clk', 'rst', 'req', 'we', 'addr (4b)', 'wdata (8b)'],
      blockDiagramOutputs: ['rdata (8b)', 'ack', 'busy'],
      blockDiagramSubblocks: ['Handshake Control FSM', 'Address/Data Registers', '16x8 SRAM Core'],
      requirements: ['Assert ack strictly for 1 cycle upon transaction completion.', 'Preserve stored words across non-destructive reads.'],
      expectedIoBehavior: [
        { signal: 'req, we', direction: 'input', width: '1-bit', behavior: 'Transaction request and write-enable' },
        { signal: 'ack, rdata', direction: 'output', width: '1b / 8b', behavior: 'Completion pulse and read data' },
      ],
      testbenchRequirements: ['Write 4 distinct addresses and read all 4 back checking ack timing and rdata integrity.'],
      expectedSimulationBehavior: ['Zero data corruption and deterministic 2-cycle transaction latency.'],
      implementationSteps: ['Verify FSM wait-state protocol', 'Simulate read/write sequence', 'Inspect MBIST concepts in BIST Studio'],
      evaluationCriteria: ['Readback integrity 100%', 'Clean 1-cycle ack handshake'],
      recommendedToolRoutes: [{ label: 'BIST & MBIST Studio', route: '/dft/bist-dashboard' }],
    },
    starterVerilog: `module sram_controller (
  input  wire       clk,
  input  wire       rst,
  input  wire       req,
  input  wire       we,
  input  wire [3:0] addr,
  input  wire [7:0] wdata,
  output reg  [7:0] rdata,
  output reg        ack,
  output wire       busy
);
  localparam IDLE = 2'd0, ACCESS = 2'd1, RESP = 2'd2;
  reg [1:0] state;
  reg [7:0] sram [0:15];
  reg [3:0] addr_q;
  reg [7:0] wdata_q;
  reg       we_q;

  assign busy = (state != IDLE);

  always @(posedge clk) begin
    ack <= 1'b0;
    if (rst) begin
      state <= IDLE; rdata <= 8'd0; addr_q <= 4'd0; wdata_q <= 8'd0; we_q <= 1'b0;
    end else case (state)
      IDLE: if (req) begin
        addr_q <= addr; wdata_q <= wdata; we_q <= we; state <= ACCESS;
      end
      ACCESS: begin
        if (we_q) sram[addr_q] <= wdata_q;
        else      rdata        <= sram[addr_q];
        state <= RESP;
      end
      RESP: begin
        ack   <= 1'b1;
        state <= IDLE;
      end
      default: state <= IDLE;
    endcase
  end
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_sram_controller;
  reg clk = 0, rst = 1, req = 0, we = 0;
  reg [3:0] addr = 0;
  reg [7:0] wdata = 0;
  wire [7:0] rdata;
  wire ack, busy;
  integer errors = 0;

  always #5 clk = ~clk;
  sram_controller dut (.clk(clk), .rst(rst), .req(req), .we(we), .addr(addr), .wdata(wdata), .rdata(rdata), .ack(ack), .busy(busy));

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_sram_controller);
    @(posedge clk); #1; rst = 0;
    // Write 0xC3 to addr 5
    req = 1; we = 1; addr = 4'd5; wdata = 8'hC3; @(posedge clk); #1; req = 0;
    wait (ack); @(posedge clk); #1;
    // Read addr 5
    req = 1; we = 0; addr = 4'd5; @(posedge clk); #1; req = 0;
    wait (ack);
    if (rdata !== 8'hC3) errors = errors + 1;
    if (errors == 0) $display("PASS: SRAM Controller readback 0x%h verified", rdata);
    else $display("FAIL: expected 0xC3, got 0x%h", rdata);
    #10 $finish;
  end
endmodule
`,
  },
  {
    slug: 'advanced-pipelined-mac',
    title: '3-Stage Pipelined Multiply-Accumulate (MAC) Unit',
    difficulty: 'Advanced',
    category: 'DSP & Pipelining',
    status: 'Published',
    spec: {
      objective: 'Design a 3-stage pipelined 8x8 -> 16-bit MAC arithmetic unit with valid-bit propagation for high-frequency timing closure.',
      problemStatement:
        'Partition multiply and accumulate stages across synchronous pipeline registers so throughput remains 1 MAC/cycle while shortening critical path delay.',
      blockDiagramInputs: ['clk', 'rst', 'clear_acc', 'in_valid', 'a (8b)', 'b (8b)'],
      blockDiagramOutputs: ['acc (16b)', 'out_valid'],
      blockDiagramSubblocks: ['Stage 1: Input Regs', 'Stage 2: 8x8 Multiplier Reg', 'Stage 3: 16-Bit Accumulator'],
      requirements: ['Propagate in_valid cleanly through every pipeline stage.', 'Support synchronous accumulator clear.'],
      expectedIoBehavior: [
        { signal: 'acc', direction: 'output', width: '16-bit', behavior: 'Accumulated dot product Σ(a_i * b_i)' },
        { signal: 'out_valid', direction: 'output', width: '1-bit', behavior: 'Delayed 3 cycles behind in_valid' },
      ],
      testbenchRequirements: ['Stream dot product (3*4 + 5*6 + 7*2 = 56) back-to-back and check out_valid alignment.'],
      expectedSimulationBehavior: ['Final accumulated result equals 56 with 3-cycle pipeline latency.'],
      implementationSteps: ['Inspect 3 pipeline stages', 'Simulate streaming dot product', 'Compare timing vs unpipelined MAC in PPA Analysis'],
      evaluationCriteria: ['Dot product = 56 verified', 'Pipeline valid alignment verified'],
      recommendedToolRoutes: [{ label: 'Performance & Timing Analysis', route: '/analysis/timing-analysis' }],
    },
    starterVerilog: `module pipelined_mac (
  input  wire        clk,
  input  wire        rst,
  input  wire        clear_acc,
  input  wire        in_valid,
  input  wire [7:0]  a,
  input  wire [7:0]  b,
  output reg  [15:0] acc,
  output reg         out_valid
);
  reg [7:0]  a_s1, b_s1;
  reg        v_s1, v_s2;
  reg [15:0] prod_s2;

  always @(posedge clk) begin
    if (rst) begin
      a_s1 <= 8'd0; b_s1 <= 8'd0; v_s1 <= 1'b0;
      prod_s2 <= 16'd0; v_s2 <= 1'b0;
      acc <= 16'd0; out_valid <= 1'b0;
    end else begin
      // Stage 1: input capture
      a_s1 <= a; b_s1 <= b; v_s1 <= in_valid;
      // Stage 2: multiply
      prod_s2 <= a_s1 * b_s1; v_s2 <= v_s1;
      // Stage 3: accumulate
      out_valid <= v_s2;
      if (clear_acc) acc <= 16'd0;
      else if (v_s2) acc <= acc + prod_s2;
    end
  end
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_pipelined_mac;
  reg clk = 0, rst = 1, clear_acc = 0, in_valid = 0;
  reg [7:0] a = 0, b = 0;
  wire [15:0] acc;
  wire out_valid;

  always #5 clk = ~clk;
  pipelined_mac dut (.clk(clk), .rst(rst), .clear_acc(clear_acc), .in_valid(in_valid), .a(a), .b(b), .acc(acc), .out_valid(out_valid));

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_pipelined_mac);
    @(posedge clk); #1; rst = 0;
    in_valid = 1; a = 8'd3; b = 8'd4; @(posedge clk); #1;
    a = 8'd5; b = 8'd6; @(posedge clk); #1;
    a = 8'd7; b = 8'd2; @(posedge clk); #1;
    in_valid = 0;
    repeat (4) @(posedge clk); #1;
    if (acc === 16'd56) $display("PASS: Pipelined MAC dot product = %0d", acc);
    else $display("FAIL: expected 56, got %0d", acc);
    $finish;
  end
endmodule
`,
  },
  {
    slug: 'advanced-spi-controller',
    title: 'SPI Master Controller (Mode 0)',
    difficulty: 'Advanced',
    category: 'Serial Communication',
    status: 'Published',
    spec: {
      objective: 'Implement a full-duplex SPI Mode 0 (CPOL=0, CPHA=0) master controller with chip-select and shift register.',
      problemStatement:
        'Design an SPI master that asserts active-low cs_n, generates sclk, shifts 8-bit tx_data MSB-first onto mosi, and samples miso simultaneously.',
      blockDiagramInputs: ['clk', 'rst', 'start', 'tx_data (8b)', 'miso'],
      blockDiagramOutputs: ['sclk', 'cs_n', 'mosi', 'rx_data (8b)', 'done'],
      blockDiagramSubblocks: ['SCLK Divider', 'SPI Mode 0 FSM', 'Full-Duplex 8b Shift Reg'],
      requirements: ['Idle sclk=0 and cs_n=1.', 'Shift MSB first on falling sclk, sample on rising sclk.'],
      expectedIoBehavior: [
        { signal: 'cs_n', direction: 'output', width: '1-bit', behavior: 'Active-low during 8-bit transfer' },
        { signal: 'rx_data, done', direction: 'output', width: '8b / 1b', behavior: 'Captured MISO byte and completion pulse' },
      ],
      testbenchRequirements: ['Connect mosi -> miso loopback, send 0x96, verify rx_data === 0x96 on done.'],
      expectedSimulationBehavior: ['Exact 8 sclk pulses while cs_n=0 and bit-exact loopback capture.'],
      implementationSteps: ['Verify Mode 0 clock edges', 'Simulate MOSI-MISO loopback', 'Check timing in Waveform Viewer'],
      evaluationCriteria: ['Full-duplex loopback verified', 'Clean cs_n framing'],
      recommendedToolRoutes: [{ label: 'Waveform Viewer', route: '/simulation/waveform' }],
    },
    starterVerilog: `module spi_master_mode0 (
  input  wire       clk,
  input  wire       rst,
  input  wire       start,
  input  wire [7:0] tx_data,
  input  wire       miso,
  output reg        sclk,
  output reg        cs_n,
  output wire       mosi,
  output reg  [7:0] rx_data,
  output reg        done
);
  reg       busy;
  reg [3:0] bit_cnt;
  reg [7:0] sh_tx, sh_rx;

  assign mosi = sh_tx[7];

  always @(posedge clk) begin
    done <= 1'b0;
    if (rst) begin
      busy <= 1'b0; sclk <= 1'b0; cs_n <= 1'b1; bit_cnt <= 4'd0;
      sh_tx <= 8'd0; sh_rx <= 8'd0; rx_data <= 8'd0;
    end else if (!busy) begin
      sclk <= 1'b0; cs_n <= 1'b1;
      if (start) begin
        busy <= 1'b1; cs_n <= 1'b0; sh_tx <= tx_data; sh_rx <= 8'd0; bit_cnt <= 4'd0;
      end
    end else begin
      sclk <= ~sclk;
      if (!sclk) begin
        // Rising edge of SCLK: sample MISO
        sh_rx <= {sh_rx[6:0], miso};
      end else begin
        // Falling edge of SCLK: advance MOSI
        sh_tx <= {sh_tx[6:0], 1'b0};
        if (bit_cnt == 4'd7) begin
          busy    <= 1'b0;
          cs_n    <= 1'b1;
          rx_data <= sh_rx;
          done    <= 1'b1;
        end else bit_cnt <= bit_cnt + 4'd1;
      end
    end
  end
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_spi_master;
  reg clk = 0, rst = 1, start = 0;
  reg [7:0] tx_data = 8'h96;
  wire sclk, cs_n, mosi, done;
  wire [7:0] rx_data;

  always #5 clk = ~clk;
  spi_master_mode0 dut (
    .clk(clk), .rst(rst), .start(start), .tx_data(tx_data),
    .miso(mosi), .sclk(sclk), .cs_n(cs_n), .mosi(mosi), .rx_data(rx_data), .done(done)
  );

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_spi_master);
    @(posedge clk); #1; rst = 0;
    start = 1; @(posedge clk); #1; start = 0;
    wait (done);
    if (rx_data === 8'h96) $display("PASS: SPI Mode 0 loopback 0x%h verified", rx_data);
    else $display("FAIL: expected 0x96, got 0x%h", rx_data);
    #10 $finish;
  end
endmodule
`,
  },
  {
    slug: 'advanced-scan-chain-design',
    title: 'Scan-Chain Based Testable Register Subsystem',
    difficulty: 'Advanced',
    category: 'Design for Testability',
    status: 'Published',
    spec: {
      objective: 'Implement a 4-bit mux-D scan-enabled sequential subsystem supporting normal functional capture and serial scan shift.',
      problemStatement:
        'Build a 4-bit accumulator register whose flip-flops convert into a serial scan chain (scan_in -> q[0] -> q[1] -> q[2] -> q[3] -> scan_out) whenever scan_en=1.',
      blockDiagramInputs: ['clk', 'rst', 'scan_en', 'scan_in', 'd_in (4b)'],
      blockDiagramOutputs: ['q (4b)', 'scan_out'],
      blockDiagramSubblocks: ['4x Mux-D Scan Flip-Flops', 'Combinational Adder Logic', 'Serial Scan Chain'],
      requirements: ['SE=1 shifts scan_in through all 4 bits to scan_out.', 'SE=0 executes functional q <= q + d_in.'],
      expectedIoBehavior: [
        { signal: 'scan_en', direction: 'input', width: '1-bit', behavior: '1=Shift Mode, 0=Functional Capture Mode' },
        { signal: 'scan_out', direction: 'output', width: '1-bit', behavior: 'Tail bit q[3] of the scan chain' },
      ],
      testbenchRequirements: ['Shift in 4\'b1010 serially (SE=1), capture 1 functional cycle (SE=0), then shift out and verify captured response.'],
      expectedSimulationBehavior: ['Shift-in -> Capture -> Shift-out produces exact expected signature on scan_out.'],
      implementationSteps: ['Inspect SDFF muxes', 'Verify shift and capture modes', 'Open DFT & Scan Studio to compare scan metrics'],
      evaluationCriteria: ['Shift integrity verified', 'Capture response matches functional spec'],
      recommendedToolRoutes: [
        { label: 'DFT & Scan Studio', route: '/dft/dashboard' },
        { label: 'Fault Analysis Studio', route: '/dft/fault-analysis-dashboard' },
      ],
    },
    starterVerilog: `module scan_chain_subsystem (
  input  wire       clk,
  input  wire       rst,
  input  wire       scan_en,
  input  wire       scan_in,
  input  wire [3:0] d_in,
  output reg  [3:0] q,
  output wire       scan_out
);
  wire [3:0] func_next = q + d_in;

  always @(posedge clk) begin
    if (rst) begin
      q <= 4'b0000;
    end else if (scan_en) begin
      q <= {q[2:0], scan_in}; // Serial scan shift
    end else begin
      q <= func_next;         // Functional capture
    end
  end

  assign scan_out = q[3];
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_scan_chain;
  reg clk = 0, rst = 1, scan_en = 0, scan_in = 0;
  reg [3:0] d_in = 4'd3;
  wire [3:0] q;
  wire scan_out;
  reg [3:0] shift_vec = 4'b1010;
  integer k;

  always #5 clk = ~clk;
  scan_chain_subsystem dut (.clk(clk), .rst(rst), .scan_en(scan_en), .scan_in(scan_in), .d_in(d_in), .q(q), .scan_out(scan_out));

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_scan_chain);
    @(posedge clk); #1; rst = 0;
    // Shift in 4'b1010 (10 decimal)
    scan_en = 1;
    for (k = 3; k >= 0; k = k - 1) begin
      scan_in = shift_vec[k]; @(posedge clk); #1;
    end
    // Capture 1 functional cycle: 10 + 3 = 13 (4'b1101)
    scan_en = 0; @(posedge clk); #1;
    if (q === 4'd13 && scan_out === 1'b1) $display("PASS: Scan Shift + Capture verified (q=%b)", q);
    else $display("FAIL: expected q=1101, got %b", q);
    $finish;
  end
endmodule
`,
  },
  {
    slug: 'advanced-param-rtl-subsystem',
    title: 'Parameterized Streaming RTL Subsystem (Valid/Ready Pipeline)',
    difficulty: 'Advanced',
    category: 'System Architecture',
    status: 'Published',
    spec: {
      objective: 'Design a parameterized AXI-Stream style valid/ready processing stage supporting backpressure without dropping packets.',
      problemStatement:
        'Implement a width-parameterized streaming pipeline slice with in_valid/in_ready and out_valid/out_ready handshakes applying a configurable saturate-add transform.',
      blockDiagramInputs: ['clk', 'rst', 'in_valid', 'in_data (W)', 'out_ready'],
      blockDiagramOutputs: ['in_ready', 'out_valid', 'out_data (W)'],
      blockDiagramSubblocks: ['Valid/Ready Stall Control', 'Parameterized Transform', 'Output Skid Register'],
      requirements: ['Zero packet loss under downstream backpressure (out_ready=0).', 'Width configurable via parameter WIDTH.'],
      expectedIoBehavior: [
        { signal: 'in_ready', direction: 'output', width: '1-bit', behavior: 'Asserted when stage is empty or downstream accepts' },
        { signal: 'out_valid, out_data', direction: 'output', width: '1b / W-bit', behavior: 'Held stable while out_valid && !out_ready' },
      ],
      testbenchRequirements: ['Stall out_ready for 3 cycles mid-stream and verify zero dropped or duplicated words.'],
      expectedSimulationBehavior: ['Exact data preservation under backpressure stall and resume.'],
      implementationSteps: ['Verify backpressure equations', 'Simulate stall/resume sequence', 'Evaluate PPA across WIDTH=8 vs 16'],
      evaluationCriteria: ['Zero packet drops under backpressure', 'Clean parameterized synthesis'],
      recommendedToolRoutes: [
        { label: 'PPA Optimization', route: '/analysis/ppa-optimizer' },
        { label: 'RTL Synthesis', route: '/synthesis/rtl-synthesis' },
      ],
    },
    starterVerilog: `module param_stream_stage #(
  parameter WIDTH = 8,
  parameter OFFSET = 8'd10
) (
  input  wire             clk,
  input  wire             rst,
  input  wire             in_valid,
  output wire             in_ready,
  input  wire [WIDTH-1:0] in_data,
  output reg              out_valid,
  input  wire             out_ready,
  output reg  [WIDTH-1:0] out_data
);
  assign in_ready = !out_valid || out_ready;

  always @(posedge clk) begin
    if (rst) begin
      out_valid <= 1'b0;
      out_data  <= {WIDTH{1'b0}};
    end else if (in_ready) begin
      out_valid <= in_valid;
      if (in_valid) out_data <= in_data + OFFSET;
    end
  end
endmodule
`,
    starterTestbench: `\`timescale 1ns/1ps
module tb_param_stream;
  reg clk = 0, rst = 1, in_valid = 0, out_ready = 1;
  reg [7:0] in_data = 0;
  wire in_ready, out_valid;
  wire [7:0] out_data;
  integer errors = 0;

  always #5 clk = ~clk;
  param_stream_stage #(8, 8'd10) dut (
    .clk(clk), .rst(rst), .in_valid(in_valid), .in_ready(in_ready),
    .in_data(in_data), .out_valid(out_valid), .out_ready(out_ready), .out_data(out_data)
  );

  initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, tb_param_stream);
    @(posedge clk); #1; rst = 0;
    in_valid = 1; in_data = 8'd5; @(posedge clk); #1;
    // Apply backpressure stall
    out_ready = 0; in_data = 8'd9;
    repeat (2) @(posedge clk); #1;
    if (!out_valid || out_data !== 8'd15) errors = errors + 1;
    // Release backpressure
    out_ready = 1; @(posedge clk); #1;
    if (out_data !== 8'd19) errors = errors + 1;
    if (errors == 0) $display("PASS: Parameterized stream stage backpressure verified");
    else $display("FAIL: %0d errors", errors);
    $finish;
  end
endmodule
`,
  },
];
