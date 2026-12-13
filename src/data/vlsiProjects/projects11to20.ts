import type { VlsiProjectTopic } from './types.ts';

export const VLSI_PROJECTS_11_TO_20: VlsiProjectTopic[] = [
  {
    id: 'fsm-design-projects',
    number: 11,
    code: '11',
    sectionId: 'intermediate-projects',
    title: 'Finite State Machine (FSM) Projects',
    tagline: 'Design deadlock-free traffic light controllers, vending machines, and sequence detectors using 2-block FSMs.',
    estimatedMinutes: 19,
    plainEnglishIntro:
      'Finite State Machines are the decision-making brains inside every digital controller—orchestrating bus transactions, memory refreshes, power-down sequences, and real-world controllers like traffic intersections and vending machines. Writing clean 2-always-block SystemVerilog FSMs with `typedef enum` makes your state transitions readable, debuggable in waveforms, and immune to inferred latches.',
    analogyTitle: 'An Automated Intersection Signal Controller',
    analogyBody:
      'A traffic intersection never turns both directions green at once: it follows strict timed states (NS Green → NS Yellow → EW Green → EW Yellow) and immediately responds to emergency overrides while guaranteeing a safe fallback state.',
    learningObjectives: [
      'Architect clean 2-block Moore and Mealy FSMs using SystemVerilog `typedef enum`.',
      'Guarantee safe recovery from illegal states and emergency/reset overrides.',
      'Visualize symbolic enum state names directly inside waveform viewers.',
    ],
    deliverables: [
      '4-State Traffic Light Controller with Emergency Override (`traffic_fsm.sv`)',
      'State Transition Diagram & Output Table',
      'Testbench exercising normal cycle, pedestrian wait, and emergency preemption',
    ],
    toolsAndLanguages: ['SystemVerilog (`typedef enum`)', 'Moore / Mealy FSMs', 'Verilator', 'GTKWave'],
    buildMilestones: [
      'Declare explicit state enum (`NS_GREEN`, `NS_YELLOW`, `EW_GREEN`, `EW_YELLOW`)',
      'Separate state register (`always_ff`) from next-state & output decode (`always_comb`)',
      'Add SVA assertion proving `!(ns_green && ew_green)` can NEVER occur',
    ],
    codeLabel: '2-Block SystemVerilog FSM',
    codeTitle: 'Safe Traffic Light Controller with Mutual-Exclusion Assertion',
    codeSnippet: `typedef enum logic [1:0] {
  S_NS_GREEN  = 2'd0,
  S_NS_YELLOW = 2'd1,
  S_EW_GREEN  = 2'd2,
  S_EW_YELLOW = 2'd3
} traffic_st_e;

always_ff @(posedge clk or negedge rst_n) begin
  if (!rst_n) state <= S_NS_GREEN;
  else        state <= next_state;
end

always_comb begin
  next_state = state; // Default prevents latches
  if (emergency) begin
    next_state = S_NS_YELLOW;
  end else unique case (state)
    S_NS_GREEN:  if (timer_done) next_state = S_NS_YELLOW;
    S_NS_YELLOW: if (timer_done) next_state = S_EW_GREEN;
    S_EW_GREEN:  if (timer_done) next_state = S_EW_YELLOW;
    S_EW_YELLOW: if (timer_done) next_state = S_NS_GREEN;
    default:     next_state = S_NS_GREEN;
  endcase
end`,
    coreConcepts: [
      {
        title: 'Moore vs Mealy Trade-Off',
        beginnerExplanation:
          'Moore outputs depend only on the current state (clean and glitch-free); Mealy outputs react one cycle faster because they also look at inputs.',
        engineeringDepth:
          'In high-speed VLSI, designers often register outputs ("3-block registered-output FSM") so output paths start directly at flip-flops for maximum timing margin.',
        portfolioTip: 'Always state whether your FSM is Moore or Mealy and justify why in your README.',
      },
      {
        title: 'Binary vs One-Hot State Encoding',
        beginnerExplanation:
          'Binary uses minimum flip-flops (2 flops for 4 states); One-Hot gives each state its own flip-flop (4 flops) for ultra-fast decoding.',
        engineeringDepth:
          'FPGAs favor One-Hot because flip-flops are abundant and LUT inputs are limited; ASIC synthesis tools pick optimal encoding automatically.',
        portfolioTip: 'Define states with `typedef enum` so synthesis tools can optimize encoding freely while GTKWave shows readable names.',
      },
      {
        title: 'Safety Invariants with SVA',
        beginnerExplanation:
          'Write a 1-line assertion proving two dangerous outputs (like North-South Green and East-West Green) can never be high together.',
        engineeringDepth:
          'Formal verification tools can mathematically prove FSM safety invariants across infinite clock cycles.',
        portfolioTip: 'Adding safety assertions to your FSM project immediately catches a verification interviewer’s eye.',
      },
    ],
    visualTitle: '2-Block FSM Design & Verification Cycle',
    visualSteps: [
      { title: 'Draw State Bubble Graph', caption: 'Map every state, transition trigger, reset entry, and output action.', highlightNode: 0 },
      { title: 'Code 2-Block SV FSM', caption: 'Split `always_ff` state register from `always_comb` next-state logic.', highlightNode: 1 },
      { title: 'Attach Safety Assertions', caption: 'Assert illegal output combinations never occur on any clock edge.', highlightNode: 2 },
      { title: 'Cover All Transitions', caption: 'Confirm every arc in the state diagram is exercised in simulation.', highlightNode: 3 },
    ],
    studioKind: 'intermediate-subsystem-studio',
    studioTitle: 'Interactive Traffic Intersection FSM Controller Studio',
    keyTerms: [
      { term: 'Moore FSM', meaning: 'State machine whose outputs depend strictly on the current state register.' },
      { term: 'Mealy FSM', meaning: 'State machine whose outputs depend on both current state and live inputs.' },
      { term: 'One-Hot Encoding', meaning: 'State encoding where exactly one flip-flop bit is 1 for each state.' },
      { term: 'Deadlock State', meaning: 'Illegal or trap state with no valid exit transition except reset.' },
    ],
    quiz: [
      {
        question: 'Why do experienced RTL engineers put `next_state = state;` at the top of the `always_comb` FSM block?',
        options: [
          'To force the FSM to stay in reset',
          'To guarantee `next_state` is always assigned on every path, preventing inferred latches',
          'To double the state count',
          'To convert a Moore FSM into a Mealy FSM',
        ],
        correctIndex: 1,
        explanation: 'A default self-hold assignment prevents latch inference when conditional branches are false.',
      },
      {
        question: 'Which statement best describes a Moore FSM compared to a Mealy FSM?',
        options: [
          'Moore outputs depend only on the current state, avoiding combinational input-to-output feedthrough paths',
          'Moore FSMs cannot have a reset signal',
          'Mealy FSMs cannot be synthesized in SystemVerilog',
          'Moore FSMs always use zero flip-flops',
        ],
        correctIndex: 0,
        explanation: 'Because Moore outputs depend solely on registered state bits, they eliminate combinational input-to-output timing loops.',
      },
    ],
  },
  {
    id: 'alu-design-implementation',
    number: 12,
    code: '12',
    sectionId: 'intermediate-projects',
    title: 'ALU Design and Implementation',
    tagline: 'Architect and verify an 8-bit RISC Arithmetic Logic Unit with 8 opcodes and processor status flags.',
    estimatedMinutes: 20,
    plainEnglishIntro:
      'The Arithmetic Logic Unit (ALU) is the computational engine at the heart of every CPU and GPU core. In this project, you build a parameterized 8-bit RISC-style ALU supporting ADD, SUB, AND, OR, XOR, SLT (Set Less Than), Logical Shift Left, and Logical Shift Right—complete with Zero, Carry, Negative, and Overflow status flags.',
    analogyTitle: 'A Swiss Army Knife Controlled by an Opcode Dial',
    analogyBody:
      'Instead of carrying eight separate toolboxes, a processor routes two operands into one compact ALU and flips a 3-bit `opcode` dial to select addition, subtraction, bitwise masking, comparison, or shifting in a single clock cycle.',
    learningObjectives: [
      'Design a parameterized N-bit ALU supporting arithmetic, bitwise, shift, and comparison operations.',
      'Share one unified adder/subtractor datapath across ADD, SUB, and SLT to minimize silicon area.',
      'Verify all 8 opcodes with randomized stimulus and an automatic SystemVerilog golden reference model.',
    ],
    deliverables: [
      'Parameterized `risc_alu #(WIDTH=8)` RTL module',
      'Opcode encoding header package (`alu_pkg.sv`)',
      'Self-checking randomized testbench testing 2,000+ operations with 0 errors',
    ],
    toolsAndLanguages: ['SystemVerilog Packages', 'Verilator', 'Yosys Synthesis', 'Signed/Unsigned Math'],
    buildMilestones: [
      'Define `alu_op_e` opcode enum for 8 operations (`ADD..SRL`)',
      'Implement unified datapath and status flags (`Z`, `C`, `N`, `V`)',
      'Synthesize and inspect which opcode creates the critical timing path',
    ],
    codeLabel: 'RISC Datapath RTL',
    codeTitle: 'Parameterized 8-Bit RISC ALU with Flags',
    codeSnippet: `typedef enum logic [2:0] {
  OP_ADD = 3'd0, OP_SUB = 3'd1, OP_AND = 3'd2, OP_OR  = 3'd3,
  OP_XOR = 3'd4, OP_SLT = 3'd5, OP_SLL = 3'd6, OP_SRL = 3'd7
} alu_op_e;

always_comb begin
  logic [8:0] add_res;
  logic [7:0] b_eff;
  logic       is_sub;
  is_sub   = (op == OP_SUB) || (op == OP_SLT);
  b_eff    = is_sub ? ~b : b;
  add_res  = {1'b0, a} + {1'b0, b_eff} + {8'b0, is_sub};
  carry    = 1'b0;
  overflow = 1'b0;
  unique case (op)
    OP_ADD, OP_SUB: begin
      y        = add_res[7:0];
      carry    = add_res[8];
      overflow = (a[7] == b_eff[7]) && (y[7] != a[7]);
    end
    OP_AND: y = a & b;
    OP_OR:  y = a | b;
    OP_XOR: y = a ^ b;
    OP_SLT: y = {7'b0, ($signed(a) < $signed(b))};
    OP_SLL: y = a << b[2:0];
    OP_SRL: y = a >> b[2:0];
    default: y = 8'd0;
  endcase
  zero = (y == 8'd0);
  neg  = y[7];
end`,
    coreConcepts: [
      {
        title: 'Resource Sharing Inside an ALU',
        beginnerExplanation:
          'Using one adder block for `ADD`, `SUB`, and `SLT` avoids duplicating expensive carry chains.',
        engineeringDepth:
          'Smart resource sharing slashes combinational area by 30–40% while keeping the critical path balanced.',
        portfolioTip: 'Show your before/after Yosys cell-count comparison when sharing one adder vs separate add/sub blocks.',
      },
      {
        title: 'Barrel Shifter Cost',
        beginnerExplanation:
          'Shifting an 8-bit number by a variable amount `b[2:0]` requires 3 layers of 2:1 multiplexers (a barrel shifter).',
        engineeringDepth:
          'Variable shifts (`<< b[2:0]`) consume significant mux area and routing congestion at 32-bit or 64-bit widths.',
        portfolioTip: 'Mask the shift amount to `log2(WIDTH)` bits (`b[2:0]` for 8-bit) so synthesis does not build wasted decoder logic.',
      },
      {
        title: 'Processor Status Flags (Z, C, N, V)',
        beginnerExplanation:
          'Conditional branch instructions like `BEQ` or `BLT` inspect the ALU’s Zero, Negative, and Overflow flags to decide where to jump.',
        engineeringDepth:
          'Notice that `ADD/SUB` update Carry and Overflow while pure logical ops (`AND/OR/XOR`) keep `carry=0, overflow=0` cleanly.',
        portfolioTip: 'Include corner-case tests for `0 - 0`, `127 + 1`, and `-128 - 1` in your verification suite.',
      },
    ],
    visualTitle: '8-Bit RISC ALU Architecture & Flag Generation',
    visualSteps: [
      { title: 'Decode 3-Bit Opcode', caption: 'Select arithmetic, bitwise, shift, or signed comparison operation.', highlightNode: 0 },
      { title: 'Execute Shared Datapath', caption: 'Route operands through the shared adder/subtractor, logic unit, or barrel shifter.', highlightNode: 1 },
      { title: 'Compute Z/C/N/V Flags', caption: 'Generate Zero, Carry, Negative, and Signed Overflow flags in parallel.', highlightNode: 2 },
      { title: 'Golden Model Check', caption: 'Verify thousands of randomized operand/opcode pairs with zero mismatches.', highlightNode: 3 },
    ],
    studioKind: 'intermediate-subsystem-studio',
    studioTitle: 'Interactive 8-Bit RISC ALU & Flag Workbench',
    keyTerms: [
      { term: 'Opcode', meaning: 'Binary control code selecting which arithmetic or logic operation the ALU performs.' },
      { term: 'Barrel Shifter', meaning: 'Combinational mux network shifting a bus by any bit amount in one cycle.' },
      { term: 'SLT (Set Less Than)', meaning: 'Comparison operation outputting 1 if signed A < signed B, else 0.' },
      { term: 'Resource Sharing', meaning: 'Reusing a single hardware adder across ADD, SUB, and compare operations to save area.' },
    ],
    quiz: [
      {
        question: 'Why does the ALU share a single adder/subtractor for `OP_ADD`, `OP_SUB`, and `OP_SLT`?',
        options: [
          'SystemVerilog only allows one `+` sign per file',
          'Sharing one adder significantly reduces gate area while handling all three operations cleanly',
          'Because `OP_SUB` cannot compute carry',
          'To make simulation slower',
        ],
        correctIndex: 1,
        explanation: 'Reusing one adder/subtractor cuts duplicate carry-chain logic and minimizes silicon area.',
      },
      {
        question: 'In an 8-bit ALU, why should shift distance use `b[2:0]` instead of all 8 bits of `b`?',
        options: [
          'Because 8-bit numbers can only shift by 0..7 bits; extra bits waste mux/comparator area',
          'Because bit 3 is always inverted',
          'Because shifts only work on odd numbers',
          'To disable shifting completely',
        ],
        correctIndex: 0,
        explanation: 'An 8-bit value has 8 bit positions (0–7), which require exactly `log2(8) = 3` shift-control bits.',
      },
    ],
  },
  {
    id: 'uart-communication-system-design',
    number: 13,
    code: '13',
    sectionId: 'intermediate-projects',
    title: 'UART Communication System Design',
    tagline: 'Design a complete full-duplex UART Transmitter & Receiver with baud-rate generator and 16x oversampling.',
    estimatedMinutes: 22,
    plainEnglishIntro:
      'UART (Universal Asynchronous Receiver/Transmitter) is one of the highest-impact intermediate VLSI projects because it combines every core digital concept—baud-rate counters, FSMs, shift registers, 2-FF input synchronizers, and serial protocol framing—into a real chip-to-PC communication peripheral.',
    analogyTitle: 'Morse Code Over a Single Wire Without a Shared Metronome',
    analogyBody:
      'Because UART has no separate clock wire, both sender and receiver agree on an exact tempo (baud rate, like 115,200 bits/sec). A falling Start bit wakes the receiver, which then samples the center of every incoming data bit.',
    learningObjectives: [
      'Generate exact baud-rate tick dividers (`CLKS_PER_BIT = F_clk / Baud`).',
      'Architect a UART TX FSM transmitting Start(0), 8 Data bits (LSB-first), optional Parity, and Stop(1).',
      'Design a UART RX engine with 2-FF synchronization and mid-bit (16x) oversampling.',
    ],
    deliverables: [
      'Parameterized `uart_tx.sv` and `uart_rx.sv` modules',
      'Loopback top-level testbench (`tx_serial -> rx_serial`)',
      'Protocol timing waveform showing Start, LSB-first Data, Parity, and Stop framing',
    ],
    toolsAndLanguages: ['SystemVerilog', 'Serial Protocol Framing', 'Verilator', 'GTKWave'],
    buildMilestones: [
      'Calculate baud tick counter `CLKS_PER_BIT = CLK_HZ / BAUD`',
      'Build `uart_tx` FSM (`IDLE → START → DATA[0..7] → STOP`)',
      'Build `uart_rx` with 2-FF sync + half-bit offset to sample the center of each bit',
    ],
    codeLabel: 'UART Frame Timing & TX Core',
    codeTitle: 'Synthesizable UART Transmitter FSM (8N1 Frame)',
    codeSnippet: `// 8N1 Frame: Idle=1 | Start=0 | D0 D1 D2 D3 D4 D5 D6 D7 | Stop=1
localparam int CLKS_PER_BIT = CLK_HZ / BAUD_RATE;

always_ff @(posedge clk or negedge rst_n) begin
  if (!rst_n) begin
    st <= TX_IDLE; tx_line <= 1'b1; bit_idx <= 3'd0; clk_cnt <= '0;
  end else case (st)
    TX_IDLE: begin
      tx_line <= 1'b1;
      if (tx_start) begin
        shift_reg <= tx_data; clk_cnt <= '0; st <= TX_START;
      end
    end
    TX_START: begin
      tx_line <= 1'b0; // Start bit
      if (clk_cnt == CLKS_PER_BIT - 1) begin
        clk_cnt <= '0; bit_idx <= 3'd0; st <= TX_DATA;
      end else clk_cnt <= clk_cnt + 1'b1;
    end
    TX_DATA: begin
      tx_line <= shift_reg[0]; // LSB first
      if (clk_cnt == CLKS_PER_BIT - 1) begin
        clk_cnt <= '0;
        shift_reg <= {1'b0, shift_reg[7:1]};
        if (bit_idx == 3'd7) st <= TX_STOP;
        else bit_idx <= bit_idx + 1'b1;
      end else clk_cnt <= clk_cnt + 1'b1;
    end
    TX_STOP: begin
      tx_line <= 1'b1; // Stop bit
      if (clk_cnt == CLKS_PER_BIT - 1) st <= TX_IDLE;
      else clk_cnt <= clk_cnt + 1'b1;
    end
  endcase
end`,
    coreConcepts: [
      {
        title: 'Asynchronous Framing (8N1)',
        beginnerExplanation:
          'When idle, the UART line stays HIGH (1). Dropping LOW for one bit period signals "Start", followed by 8 data bits LSB-first and a HIGH Stop bit.',
        engineeringDepth:
          'Because each byte re-synchronizes on its Start bit edge, small clock frequency drifts (±2%) between sender and receiver never accumulate across bytes.',
        portfolioTip: 'Support parameterized `CLK_HZ` and `BAUD_RATE` so simulation can use fast `CLKS_PER_BIT=16` while silicon uses 115200 baud.',
      },
      {
        title: 'Mid-Bit Sampling & 16x Oversampling',
        beginnerExplanation:
          'Instead of sampling right on a noisy edge, the receiver waits half a bit period after the Start edge and samples squarely in the middle of every bit.',
        engineeringDepth:
          'Classic UARTs oversample at 16× the baud rate and vote on samples 7, 8, and 9 to reject line noise spikes.',
        portfolioTip: 'Inject a ±3% baud-rate mismatch in your loopback testbench to prove your receiver’s clock-drift tolerance!',
      },
      {
        title: 'TX/RX Loopback Self-Checking',
        beginnerExplanation:
          'Wiring `tx_serial` directly into `rx_serial` inside your testbench lets you verify both transmitter and receiver simultaneously.',
        engineeringDepth:
          'Push 256 bytes (`0x00` through `0xFF`) back-to-back and verify `rx_data == tx_data` with zero framing or parity errors.',
        portfolioTip: 'Add a `framing_error` flag when the Stop bit samples as 0 instead of 1.',
      },
    ],
    visualTitle: 'Full-Duplex UART Serial Framing Pipeline',
    visualSteps: [
      { title: 'Latch Byte & Start', caption: 'Capture parallel `tx_data[7:0]` and drive the serial line LOW for 1 Start bit.', highlightNode: 0 },
      { title: 'Shift LSB-First Bits', caption: 'Transmit D0 through D7 spaced by exact `CLKS_PER_BIT` intervals.', highlightNode: 1 },
      { title: 'Sync & Mid-Bit Sample', caption: 'Receiver synchronizes `rx_line`, waits 0.5 bit, and samples the center of every bit.', highlightNode: 2 },
      { title: 'Validate Stop & Output', caption: 'Confirm Stop bit == 1, assert `rx_valid`, and verify loopback equality.', highlightNode: 3 },
    ],
    studioKind: 'intermediate-subsystem-studio',
    studioTitle: 'Interactive UART Frame Serializer & Baud-Rate Studio',
    keyTerms: [
      { term: 'Baud Rate', meaning: 'Serial symbol rate in bits per second (e.g., 9600 or 115200 bps).' },
      { term: '8N1 Framing', meaning: 'UART format with 8 data bits, No parity bit, and 1 Stop bit (10 total bits per byte).' },
      { term: 'Mid-Bit Sampling', meaning: 'Sampling incoming asynchronous data at the center of each bit cell for maximum noise margin.' },
      { term: 'Framing Error', meaning: 'Receiver fault raised when the expected Stop bit samples LOW instead of HIGH.' },
    ],
    quiz: [
      {
        question: 'In standard UART 8N1 transmission, which data bit is transmitted immediately after the Start bit?',
        options: ['MSB (bit 7)', 'LSB (bit 0)', 'Stop bit', 'Parity bit'],
        correctIndex: 1,
        explanation: 'UART always shifts data bits LSB-first (D0, D1, ..., D7).',
      },
      {
        question: 'For a 50 MHz system clock running UART at 115,200 baud, approximately how many system clock cycles span one UART bit?',
        options: ['16 cycles', '115 cycles', '434 cycles', '50,000 cycles'],
        correctIndex: 2,
        explanation: '50,000,000 / 115,200 ≈ 434 clock cycles per serial bit.',
      },
    ],
  },
  {
    id: 'fifo-memory-design-implementation',
    number: 14,
    code: '14',
    sectionId: 'intermediate-projects',
    title: 'FIFO Memory Design and Implementation',
    tagline: 'Engineer a ring-buffer FIFO with wrap-bit full/empty detection and Gray-code pointer foundations.',
    estimatedMinutes: 22,
    plainEnglishIntro:
      'FIFO (First-In, First-Out) buffers are the single most frequently asked VLSI interview design problem—and the essential shock absorber between producers and consumers in every SoC, GPU, and network switch. In this project, you build a parameterized ring-buffer FIFO with extra-MSB wrap pointers, simultaneous read/write support, and Gray-code CDC readiness.',
    analogyTitle: 'A Circular Conveyor Belt with Read and Write Pointers',
    analogyBody:
      'Instead of physically shifting every item forward when the front item leaves, a FIFO leaves stored data in place and moves two bookmarks (`wr_ptr` and `rd_ptr`) around a circular memory ring.',
    learningObjectives: [
      'Implement a ring-buffer FIFO with `(ADDR_W+1)`-bit pointers to distinguish `full` from `empty`.',
      'Handle simultaneous `wr_en && rd_en`, overflow protection, and underflow protection cleanly.',
      'Explain why Asynchronous FIFOs convert binary pointers to Gray code before crossing clock domains.',
    ],
    deliverables: [
      'Parameterized `sync_fifo #(DATA_W=8, DEPTH=8)` RTL module',
      'Gray-code encoder/decoder helper (`bin2gray` / `gray2bin`)',
      'Assertion-equipped testbench verifying empty, full, wrap-around, and simultaneous R/W',
    ],
    toolsAndLanguages: ['SystemVerilog', 'Circular Buffers', 'Gray Code CDC', 'SVA Assertions'],
    buildMilestones: [
      'Size memory array `mem[0:DEPTH-1]` and `(ADDR_W+1)`-bit `wr_ptr` / `rd_ptr`',
      'Derive `empty = (wr_ptr == rd_ptr)` and `full = (wr_ptr[AW] != rd_ptr[AW]) && (wr_ptr[AW-1:0] == rd_ptr[AW-1:0])`',
      'Verify burst writes to full, simultaneous push+pop, and pointer wrap-around',
    ],
    codeLabel: 'Classic Interview-Grade FIFO RTL',
    codeTitle: 'Ring-Buffer Synchronous FIFO with Wrap-Bit Full/Empty Logic',
    codeSnippet: `module sync_fifo #(
  parameter int DATA_W = 8,
  parameter int DEPTH  = 8,
  localparam int AW    = $clog2(DEPTH)
) (
  input  logic              clk, rst_n,
  input  logic              wr_en, rd_en,
  input  logic [DATA_W-1:0] wr_data,
  output logic [DATA_W-1:0] rd_data,
  output logic              full, empty
);
  logic [DATA_W-1:0] mem [0:DEPTH-1];
  logic [AW:0] wr_ptr, rd_ptr; // Extra MSB tracks wrap lap

  assign empty   = (wr_ptr == rd_ptr);
  assign full    = (wr_ptr[AW] != rd_ptr[AW]) &&
                   (wr_ptr[AW-1:0] == rd_ptr[AW-1:0]);
  assign rd_data = mem[rd_ptr[AW-1:0]];

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      wr_ptr <= '0;
      rd_ptr <= '0;
    end else begin
      if (wr_en && !full) begin
        mem[wr_ptr[AW-1:0]] <= wr_data;
        wr_ptr <= wr_ptr + 1'b1;
      end
      if (rd_en && !empty) begin
        rd_ptr <= rd_ptr + 1'b1;
      end
    end
  end
endmodule`,
    coreConcepts: [
      {
        title: 'The Extra-MSB Wrap-Bit Trick',
        beginnerExplanation:
          'When `wr_ptr` and `rd_ptr` point to the same slot, the FIFO could be either completely empty OR completely full—one extra MSB bit tells them apart.',
        engineeringDepth:
          'Same address + same MSB = Empty; same address + opposite MSB = Full (writer lapped reader by exactly one full ring).',
        portfolioTip: 'This exact pointer architecture scales seamlessly from Synchronous FIFOs to industry-standard Cummings Asynchronous FIFOs.',
      },
      {
        title: 'Gray Code for Asynchronous CDC FIFOs',
        beginnerExplanation:
          'When writer and reader use different clocks, a binary pointer changing `0111 -> 1000` flips 4 bits at once—risking corrupted multi-bit sampling.',
        engineeringDepth:
          'Gray code (`g = b ^ (b >> 1)`) guarantees only 1 bit toggles per increment, so 2-FF synchronization across clock domains is always safe.',
        portfolioTip: 'Being able to write `gray = bin ^ (bin >> 1)` on a whiteboard is a staple Silicon Verification & RTL interview check.',
      },
      {
        title: 'Corner-Case Verification Checklist',
        beginnerExplanation:
          'Most FIFO bugs hide at boundaries: pushing when full, popping when empty, or pushing and popping on the exact same cycle.',
        engineeringDepth:
          'Use a SystemVerilog queue (`logic [7:0] ref_q[$]`) in your testbench as an effortless golden scoreboard.',
        portfolioTip: 'Add `almost_full` and `almost_empty` programmable thresholds to showcase real-world bus backpressure skills.',
      },
    ],
    visualTitle: 'Circular Ring-Buffer FIFO Pointer Mechanics',
    visualSteps: [
      { title: 'Reset Pointers to 0', caption: 'Both `wr_ptr` and `rd_ptr` initialize to 0, asserting `empty = 1`.', highlightNode: 0 },
      { title: 'Write Advances wr_ptr', caption: 'Writing stores payload at `mem[wr_ptr[AW-1:0]]` and increments `wr_ptr`.', highlightNode: 1 },
      { title: 'Detect Wrap Full', caption: 'When `wr_ptr` laps `rd_ptr`, lower bits match while MSBs differ (`full = 1`).', highlightNode: 2 },
      { title: 'Read & Synchronize', caption: 'Reading advances `rd_ptr`; Gray-code encoding enables safe async clock crossing.', highlightNode: 3 },
    ],
    studioKind: 'intermediate-subsystem-studio',
    studioTitle: 'Interactive 8-Deep Ring-Buffer & Gray-Code FIFO Studio',
    keyTerms: [
      { term: 'Ring Buffer', meaning: 'Circular memory array where pointers wrap back to index 0 after reaching DEPTH−1.' },
      { term: 'Wrap Bit (Extra MSB)', meaning: 'Extra pointer bit distinguishing full (opposite MSB) from empty (equal MSB).' },
      { term: 'Gray Code', meaning: 'Binary encoding where consecutive numbers differ by strictly 1 bit (`b ^ (b >> 1)`).' },
      { term: 'Backpressure', meaning: 'Asserting `full` or deasserting `ready` to pause an upstream writer safely.' },
    ],
    quiz: [
      {
        question: 'In an 8-deep FIFO using 4-bit pointers (`wr_ptr[3:0]`, `rd_ptr[3:0]`), what condition indicates the FIFO is FULL?',
        options: [
          'wr_ptr == rd_ptr',
          'wr_ptr[3] != rd_ptr[3] AND wr_ptr[2:0] == rd_ptr[2:0]',
          'wr_ptr[2:0] == 3\'b111',
          'rd_ptr == 4\'b0000',
        ],
        correctIndex: 1,
        explanation: 'Matching lower address bits with opposite wrap MSBs proves the writer is exactly DEPTH entries ahead of the reader.',
      },
      {
        question: 'Why must multi-bit pointers be converted to Gray code before passing through a 2-FF synchronizer in an asynchronous FIFO?',
        options: [
          'Gray code uses fewer wires than binary',
          'Only 1 bit changes per increment, preventing multi-bit skew corruption across clock domains',
          'Gray code doubles memory depth',
          'Binary numbers cannot be incremented in SystemVerilog',
        ],
        correctIndex: 1,
        explanation: 'Single-bit transitions guarantee the synchronized pointer resolves cleanly to either the old value or the new value—never a bogus intermediate address.',
      },
    ],
  },
  {
    id: 'verilog-sv-rtl-projects',
    number: 15,
    code: '15',
    sectionId: 'rtl-verification-projects',
    title: 'Verilog and SystemVerilog RTL Design Projects',
    tagline: 'Build reusable, parameterized SystemVerilog IP blocks—AXI-Lite Register Files, SPI Masters, and Arbiters.',
    estimatedMinutes: 20,
    plainEnglishIntro:
      'Production RTL engineering moves beyond standalone textbook blocks into bus-attached, parameterized IP cores that plug cleanly into larger SoCs. In this track, you build clean SystemVerilog IP using `interface` bundles, `struct packed` records, parameter validation, and standard ready/valid handshakes.',
    analogyTitle: 'Standardized USB-C Peripherals Plugging into Any Laptop',
    analogyBody:
      'A well-designed SystemVerilog IP block wraps its signals in a clean bus interface (like AXI-Lite or Valid/Ready) so any SoC integrator can plug it in without rewiring twenty custom pins.',
    learningObjectives: [
      'Architect reusable IP blocks using SystemVerilog `parameter`, `package`, `struct packed`, and `interface`.',
      'Implement a clean AXI4-Lite slave register file or Round-Robin bus arbiter.',
      'Enforce strict synthesizability, zero-lint cleanliness, and clean ready/valid flow control.',
    ],
    deliverables: [
      'Parameterized SystemVerilog IP (`axi_lite_regfile.sv` or `rr_arbiter.sv`)',
      'Shared definitions package (`ip_pkg.sv`)',
      'Zero-warning Verilator lint & Yosys synthesis report',
    ],
    toolsAndLanguages: ['SystemVerilog-2017', 'AXI-Lite / Ready-Valid', 'Verilator `-Wall`', 'Yosys'],
    buildMilestones: [
      'Define clean parameter list and typed control/status structs in a package',
      'Code zero-bubble ready/valid handshake or fair round-robin arbitration logic',
      'Prove synthesizability across multiple parameter widths (e.g., 4-ch and 8-ch)',
    ],
    codeLabel: 'Production SystemVerilog IP',
    codeTitle: 'Parameterized Round-Robin Bus Arbiter Core',
    codeSnippet: `module rr_arbiter #(
  parameter int N = 4
) (
  input  logic         clk, rst_n,
  input  logic [N-1:0] req,
  output logic [N-1:0] gnt
);
  logic [N-1:0] mask_q;
  logic [N-1:0] masked_req, masked_gnt, raw_gnt;

  // Isolate lowest set bit: x & (~x + 1)
  assign masked_req = req & mask_q;
  assign masked_gnt = masked_req & (~masked_req + 1'b1);
  assign raw_gnt    = req        & (~req        + 1'b1);
  assign gnt        = (|masked_req) ? masked_gnt : raw_gnt;

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      mask_q <= '1; // All requesters eligible after reset
    end else if (|gnt) begin
      // Mask out granted bit and all lower bits for fairness
      mask_q <= ~((gnt << 1) - 1'b1);
    end
  end
endmodule`,
    coreConcepts: [
      {
        title: 'Fairness & Starvation-Free Arbitration',
        beginnerExplanation:
          'A fixed-priority arbiter lets Client 0 starve Client 3 forever; a Round-Robin arbiter rotates priority after every grant.',
        engineeringDepth:
          'The classic dual-priority mask trick (`req & mask` with wrap fallback to `req`) achieves single-cycle fair arbitration in minimal gates.',
        portfolioTip: 'Adding a Round-Robin Arbiter or AXI-Lite Register File to your portfolio signals immediate industry readiness.',
      },
      {
        title: 'Parameterization & Reusability',
        beginnerExplanation:
          'Never hardcode `3:0` everywhere—use `parameter int N = 4` so the same verified RTL scales to 8, 16, or 32 channels.',
        engineeringDepth:
          'Using `$clog2(N)` and `\'0`/`\'1` unsized SystemVerilog literals eliminates width-mismatch lint warnings when parameters change.',
        portfolioTip: 'Always run simulation with at least two different parameter sets (e.g., `N=4` and `N=8`).',
      },
      {
        title: 'Ready/Valid Handshake Discipline',
        beginnerExplanation:
          'Data transfers on a clock edge if and only if `valid && ready` are both high.',
        engineeringDepth:
          'Crucial AXI rule: once `valid` asserts, the sender must hold `valid` and `data` stable until `ready` goes high—and `valid` must never combinationally depend on `ready`.',
        portfolioTip: 'Breaking combinational `ready -> valid` loops prevents deadlocks in multi-IP interconnects.',
      },
    ],
    visualTitle: 'Reusable SystemVerilog IP Development Pipeline',
    visualSteps: [
      { title: 'Define Bus Interface', caption: 'Lock parameters, structs, and ready/valid or AXI-Lite handshake rules.', highlightNode: 0 },
      { title: 'Code Parameterized SV', caption: 'Write clean `always_ff`/`always_comb` RTL using bit-scalable idioms.', highlightNode: 1 },
      { title: 'Lint Multiple Widths', caption: 'Run strict `-Wall` lint across different parameter sizes to prove scalability.', highlightNode: 2 },
      { title: 'Verify & Synthesize', caption: 'Prove fairness/protocol compliance and confirm clean gate mapping.', highlightNode: 3 },
    ],
    studioKind: 'rtl-verif-project-studio',
    studioTitle: 'SystemVerilog IP Lint, Regression & Debug Studio',
    keyTerms: [
      { term: 'Round-Robin Arbiter', meaning: 'Fair scheduler rotating priority after every grant so no requester starves.' },
      { term: 'AXI4-Lite', meaning: 'Lightweight industry-standard memory-mapped bus for configuring SoC control/status registers.' },
      { term: 'One-Hot Grant', meaning: 'Arbiter output guarantee that at most 1 bit of `gnt[N-1:0]` is high per cycle.' },
      { term: 'Starvation', meaning: 'Flaw where a lower-priority requester is indefinitely blocked from receiving service.' },
    ],
    quiz: [
      {
        question: 'In a ready/valid protocol like AXI-Stream, what must the sender do if `valid` is 1 while `ready` is 0?',
        options: [
          'Drop the packet immediately',
          'Hold `valid` high and keep `data` unchanged until a clock edge where `ready` is 1',
          'Invert the clock',
          'Deassert `valid` for 3 cycles',
        ],
        correctIndex: 1,
        explanation: 'Protocol rules require holding `valid` and payload stable across backpressure stalls until the handshake completes.',
      },
      {
        question: 'What is the main advantage of a Round-Robin arbiter over a Fixed-Priority arbiter?',
        options: [
          'It uses zero flip-flops',
          'It prevents lower-priority requesters from starving under heavy traffic',
          'It grants all requesters simultaneously',
          'It removes the need for reset',
        ],
        correctIndex: 1,
        explanation: 'Rotating priority ensures every active requester receives fair bandwidth without starvation.',
      },
    ],
  },
  {
    id: 'testbench-functional-verif-projects',
    number: 16,
    code: '16',
    sectionId: 'rtl-verification-projects',
    title: 'Testbench Development and Functional Verification Projects',
    tagline: 'Build layered self-checking testbenches with constrained-random generators, monitors, and golden scoreboards.',
    estimatedMinutes: 21,
    plainEnglishIntro:
      'In modern chip companies, verification consumes 60–70% of total front-end engineering effort—because a single uncaught RTL bug costs millions of dollars in silicon respins. In this project, you graduate from manual eyeball waveform checking to a layered, self-checking SystemVerilog verification environment built around Driver, Monitor, Reference Model, and Scoreboard components.',
    analogyTitle: 'An Automated Crash-Test Robotics Lab',
    analogyBody:
      'Eyeballing a waveform is like checking one car door by hand. A layered self-checking testbench is a robotic crash-test facility that throws 10,000 randomized stress scenarios at your design overnight and flags the exact microsecond anything deviates from the golden physics model.',
    learningObjectives: [
      'Structure a modular testbench into Transaction, Generator, Driver, Monitor, and Scoreboard.',
      'Replace fragile manual delays with clock-synchronized tasks and golden reference queues.',
      'Run multi-seed constrained-random regressions producing automated PASS/FAIL summaries.',
    ],
    deliverables: [
      'Layered SystemVerilog Testbench (`tb_top.sv` + `scoreboard.sv`)',
      'Constrained-random stimulus generator with reproducible seeds',
      'Regression script running 10+ random seeds with automated log parsing',
    ],
    toolsAndLanguages: ['SystemVerilog OOP / Tasks', 'Constrained Random', 'Scoreboards', 'Verilator / Questa'],
    buildMilestones: [
      'Define transaction struct/class capturing inputs and expected outputs',
      'Build independent Monitor observing DUT pins and pushing transactions to Scoreboard',
      'Verify scoreboard catches an intentionally injected RTL bug immediately',
    ],
    codeLabel: 'Self-Checking Scoreboard',
    codeTitle: 'Queue-Based Golden Scoreboard in SystemVerilog',
    codeSnippet: `class fifo_scoreboard;
  logic [7:0] exp_q[$];
  int pass_cnt = 0, err_cnt = 0;

  function void record_write(logic [7:0] data, logic full);
    if (!full) exp_q.push_back(data);
  endfunction

  function void check_read(logic [7:0] dut_data, logic empty);
    if (!empty) begin
      logic [7:0] golden = exp_q.pop_front();
      if (dut_data !== golden) begin
        $error("[SCOREBOARD FAIL] Expected 0x%02h, got 0x%02h", golden, dut_data);
        err_cnt++;
      end else begin
        pass_cnt++;
      end
    end
  endfunction
endclass`,
    coreConcepts: [
      {
        title: 'Why Eyeballing Waveforms Does Not Scale',
        beginnerExplanation:
          'You can inspect 10 cycles by eye, but you cannot eyeball 100,000 randomized transactions.',
        engineeringDepth:
          'Automated scoreboards check every output on every cycle against an independent behavioral reference model, catching subtle off-by-one bugs instantly.',
        portfolioTip: 'Always test your testbench by injecting a deliberate RTL bug ("mutation testing") to prove your scoreboard catches it!',
      },
      {
        title: 'Constrained-Random Stimulus',
        beginnerExplanation:
          'Directed tests only check bugs you already imagined; constrained-random tests uncover bizarre corner combinations you never thought of.',
        engineeringDepth:
          'Constraints keep stimulus legal (e.g., valid opcodes, legal packet lengths) while randomizing backpressure, bursts, and reset timing.',
        portfolioTip: 'Print the random seed at the start of every simulation so any failure can be replayed deterministically.',
      },
      {
        title: 'Clean Separation of Verification Components',
        beginnerExplanation:
          'Driver wiggles DUT input pins; Monitor passively watches pins; Scoreboard decides PASS or FAIL.',
        engineeringDepth:
          'This exact separation is the conceptual backbone of UVM (Universal Verification Methodology).',
        portfolioTip: 'Organizing your project into Driver/Monitor/Scoreboard makes UVM interviews effortless.',
      },
    ],
    visualTitle: 'Layered Self-Checking Verification Architecture',
    visualSteps: [
      { title: 'Generate Random Txns', caption: 'Create legal directed and constrained-random transactions from a repeatable seed.', highlightNode: 0 },
      { title: 'Drive Pin Protocols', caption: 'Convert abstract transactions into cycle-accurate DUT input waveforms.', highlightNode: 1 },
      { title: 'Monitor & Predict', caption: 'Sample DUT outputs passively and compute expected results in a golden model.', highlightNode: 2 },
      { title: 'Scoreboard Verdict', caption: 'Compare actual vs expected on every cycle and report exact mismatch logs.', highlightNode: 3 },
    ],
    studioKind: 'rtl-verif-project-studio',
    studioTitle: 'Interactive Self-Checking Testbench & Regression Studio',
    keyTerms: [
      { term: 'Scoreboard', meaning: 'Verification component comparing observed DUT outputs against a golden reference model.' },
      { term: 'Constrained Random', meaning: 'Generating randomized yet protocol-legal stimulus to uncover unanticipated corner-case bugs.' },
      { term: 'Regression Seed', meaning: 'Integer initializing the random number generator so failing simulations reproduce identically.' },
      { term: 'Mutation Testing', meaning: 'Deliberately inserting a known RTL bug to verify the testbench detects and flags it.' },
    ],
    quiz: [
      {
        question: 'Why should a verification engineer intentionally inject a temporary RTL bug ("mutation test") after a testbench passes?',
        options: [
          'To permanently break the chip',
          'To prove the scoreboard and assertions actually detect errors rather than silently passing',
          'To speed up synthesis',
          'To delete waveform logs',
        ],
        correctIndex: 1,
        explanation: 'A testbench that never fails—even on broken RTL—provides false confidence; mutation testing validates checker sensitivity.',
      },
      {
        question: 'What is the role of the Monitor in a layered SystemVerilog testbench?',
        options: [
          'It drives reset and clock signals',
          'It passively observes pin-level DUT activity and reconstructs transactions for the scoreboard and coverage',
          'It synthesizes Verilog into gates',
          'It edits RTL files automatically',
        ],
        correctIndex: 1,
        explanation: 'Monitors stay passive so they can be reused cleanly across block-level and chip-level verification environments.',
      },
    ],
  },
  {
    id: 'assertions-coverage-debug-projects',
    number: 17,
    code: '17',
    sectionId: 'rtl-verification-projects',
    title: 'Assertions, Coverage and Debugging Projects',
    tagline: 'Close verification with SystemVerilog Assertions (SVA), covergroups, and systematic waveform root-cause debug.',
    estimatedMinutes: 20,
    plainEnglishIntro:
      'Passing 1,000 tests means nothing if all 1,000 tests accidentally exercised the same easy path while ignoring full-buffer backpressure or reset-during-transfer! In this project, you combine SystemVerilog Assertions (SVA) for instant protocol checking, functional coverage bins to measure verification completeness, and disciplined waveform triage to crush corner-case bugs.',
    analogyTitle: 'Smoke Detectors and a Building Inspection Checklist',
    analogyBody:
      'Assertions are smoke detectors wired into every room—sounding an alarm the exact cycle a rule breaks. Functional coverage is the building inspector’s checklist ensuring every single room, switch, and emergency exit was actually tested before sign-off.',
    learningObjectives: [
      'Write concurrent SystemVerilog Assertions (`assert property`) for protocol and safety invariants.',
      'Define functional `covergroup` bins and cross-coverage to expose untested design corners.',
      'Execute structured root-cause waveform debugging from symptom back to the offending clock edge.',
    ],
    deliverables: [
      'Bindable SVA protocol checker module (`sva_checker.sv`)',
      'Functional coverage report closing 100% of targeted feature bins',
      'Root-cause bug report documenting Symptom → Waveform Cycle → RTL Fix',
    ],
    toolsAndLanguages: ['SVA (`assert property`)', 'Covergroups', 'GTKWave Debug', 'Coverage Closure'],
    buildMilestones: [
      'Write 4+ concurrent SVA properties (one-hot grant, no overflow, valid stability, reset clear)',
      'Track 4+ functional coverage bins (empty, full, simultaneous R/W, reset mid-burst)',
      'Analyze coverage holes, refine constraints, and close to 100% pass with 0 SVA errors',
    ],
    codeLabel: 'Concurrent SVA & Coverage',
    codeTitle: 'Bindable Protocol Assertions & Functional Covergroup',
    codeSnippet: `// 1. One-Hot Grant Safety Assertion
property p_onehot_grant;
  @(posedge clk) disable iff (!rst_n)
  $onehot0(gnt);
endproperty
a_onehot_grant: assert property (p_onehot_grant)
  else $error("SVA FAIL: Multiple grants asserted simultaneously!");

// 2. Valid-Ready Stability Assertion
property p_valid_hold;
  @(posedge clk) disable iff (!rst_n)
  (valid && !ready) |=> (valid && $stable(data));
endproperty
a_valid_hold: assert property (p_valid_hold);

// 3. Functional Coverage for Corner Cases
covergroup cg_fifo @(posedge clk);
  cp_full  : coverpoint full  { bins hit = {1'b1}; }
  cp_empty : coverpoint empty { bins hit = {1'b1}; }
  cp_simrw : coverpoint (wr_en && rd_en) { bins hit = {1'b1}; }
endgroup`,
    coreConcepts: [
      {
        title: 'Observability Boost via SVA',
        beginnerExplanation:
          'Instead of waiting 50 cycles for corrupted data to reach an output pin, an assertion fires at the exact internal cycle the bug happens.',
        engineeringDepth:
          'Implication operators (`|->` same cycle, `|=>` next cycle) plus `$stable`, `$rose`, and `$onehot0` express complex temporal rules in three lines.',
        portfolioTip: 'Keep assertions in a separate `bind` file so your synthesizable RTL stays clean while verification attaches full checking.',
      },
      {
        title: 'Code Coverage vs Functional Coverage',
        beginnerExplanation:
          'Code coverage measures which RTL lines ran; Functional coverage measures whether every feature in the *spec* was tested.',
        engineeringDepth:
          'You can reach 100% line coverage while missing an uncoded feature—only functional coverage tied to your verification plan proves spec completeness.',
        portfolioTip: 'Always close BOTH code coverage and functional coverage before declaring verification complete.',
      },
      {
        title: 'Structured Waveform Root-Cause Triage',
        beginnerExplanation:
          'Start at the exact failing timestamp reported by the scoreboard/SVA, then trace backward through fan-in signals one cycle at a time.',
        engineeringDepth:
          'Distinguish 3 root causes cleanly: RTL logic bug, testbench modeling bug, or ambiguous specification.',
        portfolioTip: 'Documenting 2–3 real bugs you caught and fixed makes for unforgettable technical interview stories.',
      },
    ],
    visualTitle: 'Coverage-Driven Verification & Debug Closure Loop',
    visualSteps: [
      { title: 'Attach SVA Checkers', caption: 'Bind temporal safety and protocol properties directly to DUT signals.', highlightNode: 0 },
      { title: 'Measure Coverage Bins', caption: 'Run regressions and inspect which corner-case bins remain unhit.', highlightNode: 1 },
      { title: 'Triage Failures in Wave', caption: 'Trace any SVA or scoreboard failure back to the exact offending clock edge.', highlightNode: 2 },
      { title: 'Refine & Close 100%', caption: 'Tune random constraints to hit remaining holes and sign off verification.', highlightNode: 3 },
    ],
    studioKind: 'rtl-verif-project-studio',
    studioTitle: 'Interactive SVA, Coverage Closure & Bug-Triage Studio',
    keyTerms: [
      { term: 'SVA (`|=>`)', meaning: 'Non-overlapping implication asserting that if an antecedent holds now, the consequent must hold next cycle.' },
      { term: '$onehot0(x)', meaning: 'SystemVerilog function returning true when at most one bit of vector `x` is 1.' },
      { term: 'Functional Coverage', meaning: 'User-defined bins measuring whether every specified feature and corner case was exercised.' },
      { term: 'Coverage Hole', meaning: 'Untested scenario or cross-bin revealing a gap in testbench stimulus.' },
    ],
    quiz: [
      {
        question: 'What does the SVA property `(valid && !ready) |=> (valid && $stable(data))` check?',
        options: [
          'That `valid` toggles every clock cycle',
          'That when `valid` is high and `ready` is low, `valid` stays high and `data` remains unchanged on the next clock edge',
          'That `ready` must always be 1',
          'That `data` resets to 0 whenever `ready` is 1',
        ],
        correctIndex: 1,
        explanation: '`|=>` checks the consequent one clock cycle after the antecedent, enforcing AXI-style payload stability under backpressure.',
      },
      {
        question: 'Why is 100% line (code) coverage alone NOT sufficient to sign off verification?',
        options: [
          'Line coverage only works on analog circuits',
          'It cannot detect missing features or untested cross-combinations of corner cases defined in the spec',
          'It slows down synthesis',
          'Line coverage ignores flip-flops',
        ],
        correctIndex: 1,
        explanation: 'Functional coverage mapped to the specification is required to prove all required behaviors and cross-corners were tested.',
      },
    ],
  },
  {
    id: 'synthesis-sta-optimization-projects',
    number: 18,
    code: '18',
    sectionId: 'advanced-implementation-projects',
    title: 'RTL Synthesis, Static Timing Analysis and Optimization Projects',
    tagline: 'Synthesize verified RTL to standard cells, write SDC constraints, and close Setup/Hold timing in STA.',
    estimatedMinutes: 22,
    plainEnglishIntro:
      'Logic synthesis transforms abstract SystemVerilog into an exact gate-level netlist of foundry standard cells (`NAND2_X1`, `AOI21_X2`, `DFFR_X1`), while Static Timing Analysis (STA) exhaustively checks every register-to-register path against your target clock period. In this project, you synthesize your ALU/UART/FIFO designs, write real `.sdc` constraints, analyze critical paths, and optimize timing, area, and power.',
    analogyTitle: 'Translating an Architectural Sketch into Steel Beams with Load Tests',
    analogyBody:
      'RTL is the architectural sketch; Synthesis selects the exact steel beams (standard cells) from a foundry catalog; STA mathematically checks every beam under worst-case wind and snow (PVT corners) to guarantee nothing collapses.',
    learningObjectives: [
      'Write clean Synopsys Design Constraints (`create_clock`, `set_input_delay`, `set_output_delay`).',
      'Run RTL-to-gate synthesis and interpret area, cell-count, and critical timing path reports.',
      'Apply pipelining, logic restructuring, and cell upsizing to turn negative WNS into positive slack.',
    ],
    deliverables: [
      'Timing constraints file (`design.sdc`)',
      'Synthesized gate-level Verilog netlist (`design.syn.v`)',
      'STA Timing & PPA Optimization Report (Before vs After WNS, TNS, Area, Power)',
    ],
    toolsAndLanguages: ['Yosys / Design Compiler', 'OpenSTA / PrimeTime', 'SDC Constraints', 'Liberty (.lib)'],
    buildMilestones: [
      'Author `.sdc` clock and I/O delay constraints for target frequency',
      'Run synthesis mapped to Sky130 / ASAP7 `.lib` standard-cell timing library',
      'Inspect worst Setup path and apply pipelining or constraint tuning until WNS >= 0',
    ],
    codeLabel: 'SDC & OpenSTA Flow',
    codeTitle: 'Timing Constraints (.sdc) & Static Timing Analysis Script',
    codeSnippet: `# constraints/alu_top.sdc
create_clock -name sys_clk -period 4.0 [get_ports clk]
set_clock_uncertainty 0.15 [get_clocks sys_clk]
set_input_delay  0.80 -clock sys_clk [remove_from_collection [all_inputs] [get_ports clk]]
set_output_delay 0.80 -clock sys_clk [all_outputs]

# scripts/run_sta.tcl (OpenSTA)
read_liberty pdk/sky130_fd_sc_hd__tt_025C_1v80.lib
read_verilog build/alu_top.syn.v
link_design alu_top
read_sdc constraints/alu_top.sdc
report_checks -path_delay max -fields {slew cap input_pins}
report_checks -path_delay min
report_tns
report_wns`,
    coreConcepts: [
      {
        title: 'Setup vs Hold Timing Equations',
        beginnerExplanation:
          'Setup checks that data is not too *slow* for the next clock edge; Hold checks that new data is not so *fast* it overwrites the previous cycle’s bit.',
        engineeringDepth:
          'Setup slack = T_clk − T_cq − T_comb − T_setup + T_skew; Hold slack = T_cq + T_comb − T_hold − T_skew (notice Hold is independent of clock frequency!).',
        portfolioTip: 'Lowering clock frequency fixes Setup violations, NEVER Hold violations—Hold requires adding delay buffers.',
      },
      {
        title: 'Pipelining for Performance Breakthroughs',
        beginnerExplanation:
          'Splitting a slow combinational path in half with a flip-flop doubles maximum clock frequency at the cost of +1 cycle of latency.',
        engineeringDepth:
          'Before blaming the synthesis tool for negative slack, inspect logic depth: >25 gate levels at GHz targets almost always requires architectural pipelining.',
        portfolioTip: 'Show a "Before vs After Pipelining" STA report in your project README—it proves real design-closure engineering.',
      },
      {
        title: 'Multi-Corner PVT Sign-Off',
        beginnerExplanation:
          'Transistors run slower when hot at low voltage (SS corner) and faster when cold at high voltage (FF corner).',
        engineeringDepth:
          'Setup is typically worst at Slow-Slow / Low-V / High-T, while Hold is worst at Fast-Fast / High-V / Low-T.',
        portfolioTip: 'Always check both `max` (Setup) and `min` (Hold) timing paths in OpenSTA.',
      },
    ],
    visualTitle: 'Synthesis & Static Timing Closure Loop',
    visualSteps: [
      { title: 'Load RTL + .lib + .sdc', caption: 'Combine verified RTL with foundry cell timing models and clock constraints.', highlightNode: 0 },
      { title: 'Synthesize Gate Netlist', caption: 'Translate behavioral code into optimized standard cells and run LEC.', highlightNode: 1 },
      { title: 'Analyze WNS & TNS', caption: 'Inspect worst Setup and Hold paths across PVT corners in OpenSTA.', highlightNode: 2 },
      { title: 'Optimize & Close Slack', caption: 'Pipeline critical logic or resize cells until Setup and Hold slack turn positive.', highlightNode: 3 },
    ],
    studioKind: 'impl-closure-studio',
    studioTitle: 'Interactive Synthesis, STA & PPA Optimization Studio',
    keyTerms: [
      { term: 'WNS / TNS', meaning: 'Worst Negative Slack (single worst violating path) and Total Negative Slack (sum across all failing paths).' },
      { term: 'SDC', meaning: 'Synopsys Design Constraints file specifying clock periods, uncertainty, and I/O timing budgets.' },
      { term: 'Liberty (.lib)', meaning: 'Foundry timing and power lookup tables characterizing every standard cell.' },
      { term: 'Pipelining', meaning: 'Inserting register stages to cut long combinational paths and boost clock frequency.' },
    ],
    quiz: [
      {
        question: 'If your STA report shows a Hold violation (−25 ps), will reducing the clock frequency from 500 MHz to 250 MHz fix it?',
        options: [
          'Yes, halving frequency always fixes Hold',
          'No—Hold timing is checked on the same clock edge and is independent of clock period; delay buffers are needed',
          'Yes, if you delete the SDC file',
          'Hold violations only matter in analog circuits',
        ],
        correctIndex: 1,
        explanation: 'Hold failures happen when data races through too quickly on the same clock edge; fixing them requires inserting buffer delay, not slowing the clock.',
      },
      {
        question: 'Which PVT corner is typically the worst case for Setup (max-delay) timing?',
        options: [
          'Fast-Fast process, High Voltage',
          'Slow-Slow process, Low Voltage, High Temperature',
          'Zero Voltage',
          'Room temperature with no clock',
        ],
        correctIndex: 1,
        explanation: 'Slow silicon at minimum supply voltage maximizes gate delay, creating the tightest Setup timing constraint.',
      },
    ],
  },
  {
    id: 'physical-design-rtl-to-gdsii-projects',
    number: 19,
    code: '19',
    sectionId: 'advanced-implementation-projects',
    title: 'Physical Design and RTL-to-GDSII Implementation Projects',
    tagline: 'Transform a synthesized netlist into a placed, clock-treed, routed, DRC/LVS-clean GDSII silicon layout.',
    estimatedMinutes: 24,
    plainEnglishIntro:
      'Physical Design turns an abstract gate-level netlist into real nanometer-scale polygons across 6 to 15 metal layers ready for photolithography masks. Using open-source flows like OpenROAD / OpenLane on Sky130 or GF180, you can now experience the exact same Floorplan → Power Grid → Placement → Clock Tree Synthesis → Routing → Parasitic Extraction → DRC/LVS → GDSII flow used at top semiconductor companies.',
    analogyTitle: 'Master-Planning a Dense Smart City in 3D',
    analogyBody:
      'Floorplanning zones major stadiums (SRAM macros) and city boundaries; Power Planning lays underground high-voltage mains; Placement positions buildings; CTS installs synchronized city clocks; Routing weaves multi-level highways without any two roads colliding (DRC clean).',
    learningObjectives: [
      'Configure die area, core utilization, macro placement halos, and power delivery rings/stripes.',
      'Execute standard-cell placement, Clock Tree Synthesis (CTS), and multi-layer global/detail routing.',
      'Sign off post-route STA (with SPEF parasitics), Magic DRC, Netgen LVS, and inspect final GDSII in KLayout.',
    ],
    deliverables: [
      'OpenLane / OpenROAD configuration (`config.json`)',
      'Post-route DEF layout & extracted SPEF parasitics',
      'Clean Sign-Off Summary (0 DRC, LVS Match, Post-Route WNS >= 0) + GDSII layout image',
    ],
    toolsAndLanguages: ['OpenROAD / OpenLane', 'Sky130 / GF180 PDK', 'Magic DRC / Netgen LVS', 'KLayout GDSII'],
    buildMilestones: [
      'Set die utilization (~55–70%) and build M4/M5 VDD/VSS power mesh',
      'Run global/detailed placement and CTS targeting minimal clock skew (< 50 ps)',
      'Complete detailed routing, extract SPEF, close post-route STA, and pass DRC/LVS',
    ],
    codeLabel: 'OpenLane / OpenROAD Flow Config',
    codeTitle: 'Automated RTL-to-GDSII Physical Implementation Config',
    codeSnippet: `{
  "DESIGN_NAME": "uart_fifo_subsys",
  "VERILOG_FILES": ["dir::rtl/uart_tx.sv", "dir::rtl/sync_fifo.sv", "dir::rtl/top.sv"],
  "CLOCK_PORT": "clk",
  "CLOCK_PERIOD": 10.0,
  "FP_SIZING": "relative",
  "FP_CORE_UTIL": 60,
  "PL_TARGET_DENSITY": 0.65,
  "CTS_TARGET_SKEW": 50,
  "GRT_OVERFLOW_ITERS": 50,
  "RUN_KLAYOUT_DRC": true,
  "RUN_LVS": true
}`,
    coreConcepts: [
      {
        title: 'Why Core Utilization Is Kept Around 60–75%',
        beginnerExplanation:
          'Packing cells to 95% density leaves zero open alleys for clock buffers, hold-fix buffers, and metal routing tracks.',
        engineeringDepth:
          'Moderate utilization avoids routing congestion explosions, detour wire delays, and unfixable DRC shorts.',
        portfolioTip: 'Start at 55–60% utilization for your first OpenLane tape-out, then tighten gradually once DRC is clean.',
      },
      {
        title: 'Clock Tree Synthesis (CTS) & Skew',
        beginnerExplanation:
          'Before CTS, the clock is treated as an ideal zero-delay wire; CTS builds balanced buffer trees so the clock reaches every flip-flop nearly simultaneously.',
        engineeringDepth:
          'Minimizing clock skew protects both Setup and Hold margins across thousands of registers.',
        portfolioTip: 'Always compare pre-CTS vs post-CTS timing reports to see the real impact of clock insertion delay and skew.',
      },
      {
        title: 'Post-Route Parasitics (SPEF) & Physical Sign-Off',
        beginnerExplanation:
          'Real copper wires have resistance and capacitance (RC); SPEF extraction measures every routed wire so final STA uses true silicon delays.',
        engineeringDepth:
          'A layout is only foundry-ready when DRC=0 (all geometry spacing rules met), LVS=Match (layout matches netlist 100%), and Antenna checks pass.',
        portfolioTip: 'Opening your own `.gds` file in KLayout and zooming into individual standard-cell transistors is an unforgettable VLSI milestone.',
      },
    ],
    visualTitle: 'Physical Design RTL-to-GDSII Stage Sequence',
    visualSteps: [
      { title: 'Floorplan & Power Grid', caption: 'Define die boundary, I/O pins, macro halos, and VDD/VSS metal mesh.', highlightNode: 0 },
      { title: 'Placement & CTS', caption: 'Place standard cells minimizing wirelength and synthesize balanced clock trees.', highlightNode: 1 },
      { title: 'Route & SPEF Extract', caption: 'Route signal nets across metal layers and extract exact RC wire parasitics.', highlightNode: 2 },
      { title: 'DRC, LVS & GDSII', caption: 'Close post-route STA, confirm 0 DRC and LVS match, and stream final GDSII.', highlightNode: 3 },
    ],
    studioKind: 'impl-closure-studio',
    studioTitle: 'Interactive Floorplan, CTS & RTL-to-GDSII Closure Studio',
    keyTerms: [
      { term: 'DEF / LEF', meaning: 'Physical layout database (DEF) and abstract standard-cell pin geometry (LEF).' },
      { term: 'SPEF', meaning: 'Standard Parasitic Exchange Format storing extracted wire resistance and capacitance.' },
      { term: 'DRC / LVS', meaning: 'Design Rule Check (foundry spacing rules) and Layout vs Schematic (electrical netlist match).' },
      { term: 'GDSII', meaning: 'Final binary polygon database sent to the semiconductor foundry for photomask fabrication.' },
    ],
    quiz: [
      {
        question: 'What happens if you push standard-cell core utilization too high (e.g., 92%) during floorplanning?',
        options: [
          'Routing becomes much faster',
          'Severe routing congestion, metal shorts, DRC errors, and poor timing from detoured wires',
          'Clock skew becomes zero',
          'Power delivery stripes are no longer needed',
        ],
        correctIndex: 1,
        explanation: 'High utilization starves the router of wiring tracks and buffer space, causing congestion and DRC failures.',
      },
      {
        question: 'What does LVS (Layout Versus Schematic) verify before tape-out?',
        options: [
          'That the README has no spelling mistakes',
          'That the electrical circuit extracted from final physical layout polygons matches the synthesized gate-level netlist 100%',
          'That the chip runs at 5 GHz',
          'That the simulation testbench ran 100 seeds',
        ],
        correctIndex: 1,
        explanation: 'LVS guarantees zero unintended opens, shorts, or swapped pins between the physical layout and verified netlist.',
      },
    ],
  },
  {
    id: 'complete-end-to-end-chip-project',
    number: 20,
    code: '20',
    sectionId: 'industry-capstone',
    title: 'Complete End-to-End VLSI Chip Design Project',
    tagline: 'Execute a full RISC-V Mini-SoC capstone from architecture specification to tape-out-ready GDSII.',
    estimatedMinutes: 30,
    plainEnglishIntro:
      'This industry-oriented capstone integrates every single skill from Projects 01 through 19 into one flagship portfolio centerpiece: designing, verifying, synthesizing, placing, routing, and signing off a complete Mini-SoC (a 32-bit RV32I RISC-V core connected via an interconnect bus to SRAM, UART, GPIO, and Timer peripherals). Completing even a compact end-to-end chip flow sets you apart immediately in semiconductor hiring.',
    analogyTitle: 'Directing an Entire Symphony Orchestra from Score to Premiere',
    analogyBody:
      'Earlier projects perfected individual instruments—an ALU, a UART, a FIFO, a testbench, and a layout flow. Your capstone conducts every instrument together on one synchronized silicon die and delivers the final master recording (GDSII) to the foundry.',
    learningObjectives: [
      'Integrate CPU core, bus interconnect, SRAM memory, UART, and FIFO peripherals into a coherent Mini-SoC.',
      'Execute all 8 industry tape-out milestones from Architecture Spec through RTL, Verification, DFT, Synthesis, P&R, and Sign-Off.',
      'Package final silicon PPA metrics, verification closure reports, and KLayout GDSII visuals into an executive portfolio showcase.',
    ],
    deliverables: [
      'Complete Mini-SoC Architecture Spec, Memory Map & Bus Protocol Document',
      'Verified SystemVerilog SoC RTL + Firmware Boot Test + Regression & Coverage Report',
      'Synthesized Netlist, Post-Route STA/Power Report, 0-DRC/LVS Sign-Off & Final `.gds`',
    ],
    toolsAndLanguages: ['SystemVerilog', 'RISC-V RV32I / Bus', 'Verilator / UVM / SVA', 'Yosys / OpenROAD / OpenSTA / KLayout'],
    buildMilestones: [
      'Phase A: Lock SoC Spec, Address Map, and Integrate Core + UART + FIFO + Timer RTL',
      'Phase B: Boot real C/Assembly firmware in RTL simulation & achieve 100% assertion/coverage closure',
      'Phase C: Synthesize, floorplan with SRAM macros, run CTS/Routing, and sign off STA, Power, DRC, LVS & GDSII',
    ],
    codeLabel: 'Capstone Mini-SoC Top-Level Integration',
    codeTitle: 'End-to-End RISC-V Mini-SoC Structural Integration & Memory Map',
    codeSnippet: `// Memory Map:
// 0x0000_0000 - 0x0000_3FFF : 16 KB Instruction/Data SRAM Macro
// 0x1000_0000 - 0x1000_00FF : UART TX/RX + 16-Deep FIFO Peripheral
// 0x2000_0000 - 0x2000_00FF : GPIO & 32-Bit Hardware Timer

module mini_soc_top (
  input  logic       clk, rst_n,
  input  logic       uart_rx,
  output logic       uart_tx,
  output logic [7:0] gpio_out
);
  logic        bus_valid, bus_ready, bus_we;
  logic [31:0] bus_addr, bus_wdata, bus_rdata;

  rv32i_core   u_cpu  (.clk, .rst_n, .valid(bus_valid), .ready(bus_ready),
                       .we(bus_we), .addr(bus_addr), .wdata(bus_wdata), .rdata(bus_rdata));
  bus_xbar     u_bus  (.clk, .rst_n, /* Routes SRAM / UART / GPIO */ );
  sram_16kb    u_sram (.clk, /* Hardened OpenRAM Macro */ );
  uart_subsys  u_uart (.clk, .rst_n, .rx(uart_rx), .tx(uart_tx));
  gpio_timer   u_gpio (.clk, .rst_n, .gpio_out(gpio_out));
endmodule`,
    coreConcepts: [
      {
        title: 'Full-Chip Integration & Memory Mapping',
        beginnerExplanation:
          'Every peripheral (SRAM, UART, GPIO) gets its own address range so software running on the CPU can control hardware simply by reading/writing memory addresses.',
        engineeringDepth:
          'Clean address decoding, single-cycle bus arbitration, and unified synchronous reset distribution prevent subtle chip-level hangs.',
        portfolioTip: 'Booting a real 20-line C program that prints "HELLO SILICON" over your own simulated UART is an extraordinary demo.',
      },
      {
        title: 'Cross-Domain PPA Trade-Off Ownership',
        beginnerExplanation:
          'You will directly feel how adding pipeline stages raises frequency while increasing flip-flop area and clock power.',
        engineeringDepth:
          'Real chip leads balance Architecture, Verification, Synthesis, and Physical Design constraints simultaneously rather than optimizing one metric blindly.',
        portfolioTip: 'Summarize your capstone in one crisp PPA table: Process Node, Die Size, Gate Count, Clock Fmax, Power, Coverage %, DRC/LVS.',
      },
      {
        title: 'Tape-Out Ready Documentation & Interview Storytelling',
        beginnerExplanation:
          'Great engineers communicate clearly—showing the architecture diagram, top 3 bugs debugged, and final KLayout chip image.',
        engineeringDepth:
          'Whether interviewing for RTL, Verification, STA, or Physical Design, owning an end-to-end flow lets you speak fluently across adjacent teams.',
        portfolioTip: 'Consider submitting your finished Sky130 / GF180 Mini-SoC to Tiny Tapeout for real fabricated silicon!',
      },
    ],
    visualTitle: 'End-to-End Mini-SoC Tape-Out Capstone Flow',
    visualSteps: [
      { title: 'SoC Spec & Bus Map', caption: 'Define CPU, SRAM, UART, and GPIO address map and clock/reset tree.', highlightNode: 0 },
      { title: 'RTL & Firmware Boot', caption: 'Integrate verified IPs and boot real firmware in full-chip simulation.', highlightNode: 1 },
      { title: 'Synth, Macro FP & P&R', caption: 'Synthesize gates, place SRAM macros cleanly, run CTS and 6-layer routing.', highlightNode: 2 },
      { title: 'Final Sign-Off & GDSII', caption: 'Verify post-route STA, Power, 0 DRC, LVS Match, and export final tape-out GDSII.', highlightNode: 3 },
    ],
    studioKind: 'capstone-chip-studio',
    studioTitle: 'Interactive 8-Milestone Mini-SoC Tape-Out Capstone Console',
    keyTerms: [
      { term: 'Memory-Mapped I/O', meaning: 'Assigning bus addresses to peripherals (UART, GPIO) so CPU load/store instructions control hardware.' },
      { term: 'Hard Macro', meaning: 'Pre-laid-out physical block (like an SRAM array) placed as a black-box rectangle during floorplanning.' },
      { term: 'Gate-Level Simulation', meaning: 'Re-running chip tests on the post-synthesis/post-route netlist with annotated SDF delays.' },
      { term: 'Tape-Out', meaning: 'Final release of a fully signed-off GDSII layout database to the semiconductor foundry.' },
    ],
    quiz: [
      {
        question: 'How does software running on a RISC-V CPU core transmit a byte through your custom UART peripheral?',
        options: [
          'By physically rewiring pins during runtime',
          'By writing the byte to the UART’s assigned Memory-Mapped I/O bus address',
          'By running KLayout on the CPU',
          'By disabling the system clock',
        ],
        correctIndex: 1,
        explanation: 'Memory-mapped I/O routes CPU store instructions at the UART’s address directly into the UART TX register/FIFO.',
      },
      {
        question: 'Which set of gates must ALL pass before a VLSI capstone chip is truly tape-out ready?',
        options: [
          'Only RTL compilation without warnings',
          'Functional Verification + Post-Route Setup/Hold STA + Power/IR Check + 0 DRC + LVS Match',
          'Only drawing a floorplan without routing',
          'Only running 1 simulation cycle',
        ],
        correctIndex: 1,
        explanation: 'True silicon tape-out sign-off requires verified logic, timing closure with extracted parasitics, power integrity, 0 DRC, and clean LVS.',
      },
    ],
  },
];
