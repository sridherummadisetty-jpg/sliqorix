import type { VlsiLabTopic } from './types.ts';

export const VLSI_LAB_TOPICS_11_TO_20: VlsiLabTopic[] = [
  {
    id: 'combinational-logic-design-lab',
    number: 11,
    code: '11',
    sectionId: 'digital-circuit-labs',
    title: 'Combinational Logic Design Lab',
    tagline: 'Building and testing a live 1-Bit Full Adder and 4:1 Multiplexer with intermediate signal tracing.',
    estimatedMinutes: 11,
    plainEnglishIntro:
      'Combinational circuits have no memory—their outputs depend solely on current inputs after a short gate propagation delay. Two combinational workhorses appear millions of times inside every processor: the Full Adder (building ALU arithmetic and address calculation) and the Multiplexer (routing data buses and implementing `if/case` selections). In this lab, toggle live inputs to trace every intermediate node and verify binary addition and mux selection.',
    analogyTitle: 'Railroad Track Switch & Mechanical Abacus',
    analogyBody:
      'A Multiplexer works like a railroad track switch picking which of 4 incoming tracks feeds the main line; a Full Adder acts like one column of an abacus summing two digits plus any carry-in from the right.',
    learningObjectives: [
      'Trace `Sum = A ⊕ B ⊕ C_in` and `C_out = (A·B) + (C_in·(A ⊕ B))` inside a 1-Bit Full Adder.',
      'Control a 4:1 Multiplexer using 2-bit select lines `S[1:0]` and observe how hardware implements `case` statements.',
      'Understand critical path delay across cascaded ripple-carry vs. carry-lookahead adders.',
    ],
    labEquipment: [
      'Interactive 1-Bit Full Adder (`A`, `B`, `C_in` → `Sum`, `C_out`)',
      'Interactive 4:1 Data Multiplexer (`D0..D3`, `S1:S0` → `Y`)',
      'Live Intermediate Node & Critical-Path Delay Meter',
    ],
    measuredOutputs: [
      'Full Adder `Propagate (P)`, `Generate (G)`, `Sum`, and `Carry-Out`',
      '4:1 MUX Active Selected Channel & Output Bit `Y`',
      'Estimated Gate-Level Critical Path Delay (ps)',
    ],
    procedureChecklist: [
      'In Full Adder mode, test `A=1, B=1, C_in=1` and confirm binary sum `11₂` (`C_out=1, Sum=1`).',
      'Observe `Generate (G = A·B)` vs. `Propagate (P = A⊕B)`—the exact foundation of fast Carry-Lookahead Adders!',
      'Switch to 4:1 MUX mode, change `S1:S0` from `00` to `11`, and toggle only the selected data pin to verify routing.',
    ],
    codeLabel: 'SYSTEMVERILOG LAB',
    codeTitle: 'Synthesizable Full Adder & 4:1 Multiplexer in SystemVerilog',
    codeSnippet: `// 1-Bit Full Adder with explicit Generate (g) and Propagate (p) signals
module full_adder (
  input  logic a, b, cin,
  output logic sum, cout
);
  logic p, g;
  assign p    = a ^ b;             // Propagate carry if a != b
  assign g    = a & b;             // Generate carry if a == 1 and b == 1
  assign sum  = p ^ cin;
  assign cout = g | (p & cin);
endmodule`,
    coreConcepts: [
      {
        title: 'Generate & Propagate: Secret to GHz Adders',
        beginnerExplanation:
          'Chaining 64 simple Full Adders forces a carry bit to ripple slowly across 64 stages. Splitting each bit into `Generate (A·B)` and `Propagate (A⊕B)` lets fast trees compute all carries in parallel!',
        engineeringDepth:
          'Parallel-prefix adders (Kogge-Stone, Brent-Kung) compute 64-bit carries in `log₂(64) = 6` logic stages instead of 64, enabling 4+ GHz ALU execution.',
        experimentTip:
          'Watch the live `G` and `P` flags inside the Full Adder bench below as you toggle `A` and `B`.',
      },
      {
        title: 'Multiplexers: How RTL `case` Becomes Hardware',
        beginnerExplanation:
          'Every time you write a `case` or ternary `sel ? a : b` in Verilog, synthesis builds a multiplexer tree routing the selected input channel to the output.',
        engineeringDepth:
          'Wide unbalanced `if / else if` chains build slow priority-encoded mux cascades, whereas balanced `case` statements synthesize into compact parallel mux trees.',
        experimentTip:
          'In 4:1 MUX mode below, notice how changing an UNSELECTED input pin never alters output `Y`.',
      },
      {
        title: 'Combinational Glitches & Hazard Awareness',
        beginnerExplanation:
          'Because different internal gate paths have slightly different delays, a combinational output can briefly flicker (`1 → 0 → 1`) before settling—totally fine before a clocked flip-flop, but dangerous on a clock or async reset line!',
        engineeringDepth:
          'This is why VLSI design rules strictly forbid feeding combinational logic directly into clock pins, async resets, or CDC synchronizers.',
        experimentTip:
          'Notice the delay readout comparing direct `G` carry generation versus rippled `C_in` paths.',
      },
    ],
    visualTitle: 'Combinational Circuit Dataflow & Critical Path Evaluation',
    visualSteps: [
      {
        title: 'Input Vector Applied',
        caption: 'Binary values enter adder operands or multiplexer data/select pins simultaneously.',
        highlightNode: 0,
      },
      {
        title: 'Intermediate Logic Stage',
        caption: 'Computes Propagate (`A⊕B`), Generate (`A·B`), or decoded MUX select lines.',
        highlightNode: 1,
      },
      {
        title: 'Final Reduction Gates',
        caption: 'Combines intermediate signals to produce `Sum`, `C_out`, or selected `Y`.',
        highlightNode: 2,
      },
      {
        title: 'Settled Valid Output',
        caption: 'Output stabilizes after worst-case combinational delay `t_pd`, ready for capture.',
        highlightNode: 3,
      },
    ],
    labEngine: 'digital-circuit-sim-suite',
    labInstrumentTitle: 'Interactive Combinational Logic Lab (Full Adder & 4:1 MUX)',
    keyTerms: [
      { term: 'Combinational Logic', meaning: 'Memoryless digital circuit whose output is a pure Boolean function of current inputs.' },
      { term: 'Full Adder', meaning: '3-input arithmetic block summing `A + B + C_in` into `Sum` and `C_out`.' },
      { term: 'Multiplexer (MUX)', meaning: 'Data selector routing one of `2^N` input channels to a single output via `N` select bits.' },
      { term: 'Carry Propagate (P)', meaning: 'Condition (`A ⊕ B`) where an incoming carry passes straight through to `C_out`.' },
      { term: 'Carry Generate (G)', meaning: 'Condition (`A · B`) producing a carry-out regardless of `C_in`.' },
      { term: 'Logic Glitch', meaning: 'Brief transient spike at a combinational output caused by unequal internal path delays.' },
    ],
    quiz: [
      {
        question: 'For a 1-Bit Full Adder with inputs `A = 1`, `B = 1`, and `C_in = 1`, what are the exact outputs `Sum` and `C_out`?',
        options: [
          'Sum = 0, C_out = 1',
          'Sum = 1, C_out = 1 (binary 11 = decimal 3)',
          'Sum = 1, C_out = 0',
          'Sum = 0, C_out = 0',
        ],
        correctIndex: 1,
        explanation:
          '`1 + 1 + 1 = 3₁₀ = 11₂`, giving `C_out = 1` (weight 2) and `Sum = 1` (weight 1).',
      },
      {
        question: 'How many select lines are required to control a 16:1 Multiplexer?',
        options: ['2 select lines', '4 select lines (`2⁴ = 16`)', '8 select lines', '16 select lines'],
        correctIndex: 1,
        explanation:
          'An `N`-bit binary select bus uniquely addresses `2^N` inputs; `2⁴ = 16`, so 4 select lines control a 16:1 MUX.',
      },
    ],
  },
  {
    id: 'sequential-logic-flipflop-sim-lab',
    number: 12,
    code: '12',
    sectionId: 'digital-circuit-labs',
    title: 'Sequential Logic and Flip-Flop Simulation Lab',
    tagline: 'Clocking a live D-Flip-Flop, testing Synchronous/Async Reset, and recording real multi-cycle timing waveforms.',
    estimatedMinutes: 11,
    plainEnglishIntro:
      'Without memory elements, digital circuits could never count, store instructions, or execute pipelines. The edge-triggered D-Flip-Flop (DFF) acts like a synchronized camera shutter: it ignores every flicker on input `D` throughout the clock cycle and snapshots `D` onto output `Q` ONLY on the rising edge of `CLK`! In this lab, you toggle `D`, `Enable`, and `Reset`, manually pulse the `Clock ↑` button, and watch a live SVG waveform recorder plot every captured cycle.',
    analogyTitle: 'High-Speed Synchronized Camera Shutter',
    analogyBody:
      'Think of combinational logic as actors moving around a stage, and D-Flip-Flops as camera shutters snapping one clean frame every rising clock edge. If an actor moves RIGHT while the shutter opens (Setup/Hold violation), the photo blurs (Metastability)!',
    learningObjectives: [
      'Distinguish level-sensitive Latches (transparent while clock is HIGH) from edge-triggered Flip-Flops (capture strictly on `posedge clk`).',
      'Observe synchronous vs. asynchronous active-low reset (`rst_n`) behavior in live simulation.',
      'Understand Setup Time (`t_su`), Hold Time (`t_h`), and Clock-to-Q delay (`t_ck2q`).',
    ],
    labEquipment: [
      'Interactive Edge-Triggered D-Flip-Flop (`D`, `EN`, `RST_N`, `CLK ↑` → `Q`)',
      'Latch vs. Flip-Flop Timing Behavior Inspector',
      'Live Multi-Cycle SVG Waveform History Recorder',
    ],
    measuredOutputs: [
      'Live Flip-Flop Output `Q` & Cycle Counter',
      'Multi-Cycle `CLK`, `RST_N`, `D`, and `Q` Timing Waveforms',
      'Setup/Hold Margin & Synchronous State Event Log',
    ],
    procedureChecklist: [
      'Toggle `D` back and forth WITHOUT pulsing `Clock ↑`: confirm output `Q` stays rock-steady (edge-triggered memory!).',
      'Set `D = 1`, click `Pulse Clock ↑`, and watch `Q` capture `1` on the rising edge in the live waveform trace.',
      'Assert `Reset (rst_n = 0)` and observe `Q` immediately clear to `0`, protecting against startup `X` states.',
    ],
    codeLabel: 'SYSTEMVERILOG DFF',
    codeTitle: 'Edge-Triggered D-Flip-Flop With Enable & Async Reset',
    codeSnippet: `// Industry-standard positive-edge D-Flip-Flop with active-low async reset
module dff_en (
  input  logic clk,
  input  logic rst_n,   // Active-low reset
  input  logic en,      // Clock enable
  input  logic d,
  output logic q
);
  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n)    q <= 1'b0;   // Non-blocking '<=' mandatory for sequential flops!
    else if (en)   q <= d;
  end
endmodule`,
    coreConcepts: [
      {
        title: 'Why Synchronous Systems Use Edge-Triggered Flops',
        beginnerExplanation:
          'A level-sensitive latch lets input changes leak straight through while `CLK = 1`, which can cause racing loops. Edge-triggered flip-flops (built from two back-to-back master-slave latches) isolate one clock cycle cleanly from the next.',
        engineeringDepth:
          'Non-blocking assignment (`<=`) in `always_ff` ensures all flip-flops sample their inputs at the exact same instant before updating outputs, eliminating simulation race conditions.',
        experimentTip:
          'Toggle `D` repeatedly before pressing `Pulse Clock ↑` in the lab below—watch the waveform record that `Q` only updates right at the clock edge.',
      },
      {
        title: 'Setup Time, Hold Time & Clock-to-Q',
        beginnerExplanation:
          '`D` must sit stable slightly BEFORE the clock rises (Setup Time) and stay steady slightly AFTER the clock rises (Hold Time). After a brief `t_ck2q` delay, `Q` reflects the newly captured bit.',
        engineeringDepth:
          'Violating Setup or Hold traps the internal master latch cross-coupled inverters in a half-way metastable state that can resolve randomly to 0 or 1.',
        experimentTip:
          'Note how the live waveform shows `Q` updating right after each `CLK ↑` arrow.',
      },
      {
        title: 'Synchronous vs. Asynchronous Reset Trade-Offs',
        beginnerExplanation:
          'Asynchronous reset clears `Q` instantaneously even if the clock is stopped; synchronous reset waits for the next rising clock edge, simplifying timing and glitch immunity.',
        engineeringDepth:
          'Most SoCs use "asynchronous assert, synchronous de-assert" reset synchronizers—getting instant safe power-on reset while guaranteeing clean Recovery/Removal timing on release.',
        experimentTip:
          'Test asserting and releasing `RST_N` in the lab bench and inspect how the waveform clears cleanly.',
      },
    ],
    visualTitle: 'Master-Slave D-Flip-Flop Capture & Timing Window',
    visualSteps: [
      {
        title: 'Setup Window (Before CLK ↑)',
        caption: 'Data input `D` stabilizes for at least `t_setup` before the rising clock edge.',
        highlightNode: 0,
      },
      {
        title: 'Rising Clock Edge (CLK ↑)',
        caption: 'Master latch closes and Slave latch opens, snapshotting `D` cleanly.',
        highlightNode: 1,
      },
      {
        title: 'Hold Window (After CLK ↑)',
        caption: '`D` remains steady for `t_hold` after the clock edge to prevent corruption.',
        highlightNode: 2,
      },
      {
        title: 'Output Valid (t_ck2q)',
        caption: 'Output `Q` updates after `t_ck2q` and holds steady until the next rising clock.',
        highlightNode: 3,
      },
    ],
    labEngine: 'digital-circuit-sim-suite',
    labInstrumentTitle: 'Interactive D-Flip-Flop & Multi-Cycle Waveform Lab',
    keyTerms: [
      { term: 'Edge-Triggered', meaning: 'Sequential element that samples its input exclusively at a rising (`posedge`) or falling clock edge.' },
      { term: 'Non-Blocking (`<=`)', meaning: 'SystemVerilog sequential assignment operator preventing race conditions between clocked flops.' },
      { term: 'Clock-to-Q (t_ck2q)', meaning: 'Propagation delay from the active clock edge until the flip-flop’s `Q` output reflects new data.' },
      { term: 'Setup Time (t_su)', meaning: 'Minimum time data `D` must be valid BEFORE the active clock edge.' },
      { term: 'Hold Time (t_h)', meaning: 'Minimum time data `D` must remain stable AFTER the active clock edge.' },
      { term: 'Reset Synchronizer', meaning: '2-FF circuit making asynchronous reset release cleanly aligned to the destination clock edge.' },
    ],
    quiz: [
      {
        question: 'In SystemVerilog, why must you ALWAYS use non-blocking assignment (`<=`) inside `always_ff` sequential blocks?',
        options: [
          'Because `=` does not work on 1-bit signals',
          'So all flip-flops evaluate their right-hand inputs concurrently at the clock edge before updating `Q` outputs, avoiding simulation race conditions',
          'Because non-blocking assignments eliminate clocks',
          'To synthesize latches instead of flip-flops',
        ],
        correctIndex: 1,
        explanation:
          'Non-blocking assignments schedule updates in the NBA event region, accurately modeling parallel hardware shift registers without simulator evaluation-order races.',
      },
      {
        question: 'What distinguishes a positive-edge-triggered D-Flip-Flop from a level-sensitive D-Latch?',
        options: [
          'A latch has no input `D`',
          'A flip-flop updates `Q` only at the instant of a rising clock edge, whereas a latch passes `D` continuously whenever clock/enable is HIGH',
          'Flip-flops cannot be reset',
          'Latches use zero transistors',
        ],
        correctIndex: 1,
        explanation:
          'Flip-flops isolate clock cycles cleanly via edge triggering; latches are transparent throughout the entire active clock level.',
      },
    ],
  },
  {
    id: 'counters-registers-fsm-lab',
    number: 13,
    code: '13',
    sectionId: 'digital-circuit-labs',
    title: 'Counters, Registers and Finite State Machine Lab',
    tagline: 'Stepping a live 4-Bit Binary Counter and Interactive Moore/Mealy Finite State Machine cycle by cycle.',
    estimatedMinutes: 12,
    plainEnglishIntro:
      'Combine flip-flops with combinational next-state logic and you unlock the control brains of every microchip: Shift Registers, Binary Counters, and Finite State Machines (FSMs). From DDR memory controllers and PCIe link training to traffic signals and CPU instruction decoders, FSMs orchestrate every multi-step hardware sequence. In this lab, step the clock cycle by cycle to watch a live 4-bit counter and interactive 4-state SVG FSM transition in real time.',
    analogyTitle: 'Vending Machine Brain & Digital Odometer',
    analogyBody:
      'A Counter works like a car odometer incrementing cleanly on every wheel rotation; an FSM works like a vending machine remembering how many coins you inserted (`IDLE → ARMED → RUN → DONE`) before dispensing a drink!',
    learningObjectives: [
      'Clock a live 4-bit Up/Down Counter with Enable, Reset, and Terminal Wrap-Around detection.',
      'Compare Moore FSMs (outputs depend only on current state) vs. Mealy FSMs (outputs depend on state + current input).',
      'Structure clean, latch-free 2-block SystemVerilog FSMs (`always_ff` state register + `always_comb` next-state/output).',
    ],
    labEquipment: [
      'Interactive 4-Bit Binary/Hex Counter (`EN`, `UP/DOWN`, `RST_N`, `CLK ↑`)',
      'Live 4-State SVG Finite State Machine (`IDLE → LOAD → EXEC → DONE`)',
      'Interactive Trigger Input (`start`, `abort`) & Cycle History Log',
    ],
    measuredOutputs: [
      '4-Bit Binary (`0000`–`1111`), Decimal, and Hex Counter Value + Wrap Flag',
      'Active FSM State Bubble, Next-State Prediction & Control Output Flags',
      'State-Transition Sequence History',
    ],
    procedureChecklist: [
      'Pulse `Clock ↑` with `start = 0` and verify the FSM stays safely in `IDLE` while the counter increments.',
      'Set `start = 1` and step `Clock ↑` three times to walk the highlighted SVG state bubble through `IDLE → LOAD → EXEC → DONE`.',
      'Toggle `abort = 1` during `EXEC` and verify immediate safe recovery back to `IDLE` on the next clock edge!',
    ],
    codeLabel: 'SYSTEMVERILOG FSM',
    codeTitle: 'Clean Two-Always Moore Finite State Machine Template',
    codeSnippet: `typedef enum logic [1:0] { IDLE, LOAD, EXEC, DONE } state_t;
state_t state, next_state;

// 1. Sequential State Register
always_ff @(posedge clk or negedge rst_n)
  if (!rst_n) state <= IDLE;
  else        state <= next_state;

// 2. Combinational Next-State & Moore Output Logic (zero latches!)
always_comb begin
  next_state = state;
  busy_o     = (state == LOAD || state == EXEC);
  done_o     = (state == DONE);
  case (state)
    IDLE: if (start_i) next_state = LOAD;
    LOAD:              next_state = EXEC;
    EXEC:              next_state = abort_i ? IDLE : DONE;
    DONE:              next_state = IDLE;
  endcase
end`,
    coreConcepts: [
      {
        title: 'Moore vs. Mealy State Machines',
        beginnerExplanation:
          'In a Moore FSM, outputs change cleanly ONLY on clock edges (safe and glitch-free). In a Mealy FSM, outputs react 1 cycle faster as soon as an input changes—but can pass input glitches downstream.',
        engineeringDepth:
          'High-speed RTL designers frequently register Mealy outputs or use Moore encodings for inter-block interfaces so downstream paths never inherit incoming combinational delay.',
        experimentTip:
          'Watch `busy_o` and `done_o` in the live FSM simulator below—they depend purely on which state node is active (Moore behavior).',
      },
      {
        title: 'State Encoding: Binary vs. One-Hot vs. Gray',
        beginnerExplanation:
          'A 4-state FSM can use 2 flip-flops in Binary (`00, 01, 10, 11`) or 4 flip-flops in One-Hot (`0001, 0010, 0100, 1000`).',
        engineeringDepth:
          'One-Hot encoding uses extra flip-flops (abundant in FPGAs) to dramatically simplify next-state decoding logic and boost clock frequency; Gray encoding switches only 1 bit per transition to minimize power and glitches.',
        experimentTip:
          'Observe the 4-bit counter binary bits lighting up as it rolls over from `1111` (0xF) back to `0000`!',
      },
      {
        title: 'Safe Default Transitions & Illegal State Recovery',
        beginnerExplanation:
          'Always initialize `next_state = state` (or include a `default: next_state = IDLE`) at the top of `always_comb`. That single line prevents inferred latches and recovers cleanly if radiation ever flips a state bit!',
        engineeringDepth:
          'Aerospace and automotive designs require synthesis attributes preventing removal of illegal-state recovery logic.',
        experimentTip:
          'Click `Reset` at any state in the simulator to watch both counter and FSM snap cleanly back to `IDLE / 0000`.',
      },
    ],
    visualTitle: 'Finite State Machine & Counter Clock-Cycle Execution',
    visualSteps: [
      {
        title: 'Reset to IDLE (0000)',
        caption: 'Initializes state register and counter safely to known starting values.',
        highlightNode: 0,
      },
      {
        title: 'Next-State Evaluation',
        caption: 'Combinational logic evaluates current state + inputs (`start`, `abort`) continuously.',
        highlightNode: 1,
      },
      {
        title: 'Rising Clock Transition',
        caption: 'State flip-flops latch `next_state` atomically on `posedge clk`.',
        highlightNode: 2,
      },
      {
        title: 'Control Output Assertion',
        caption: 'Drives clean `busy_o`, `done_o`, or counter terminal flags to datapath blocks.',
        highlightNode: 3,
      },
    ],
    labEngine: 'digital-circuit-sim-suite',
    labInstrumentTitle: 'Interactive 4-Bit Counter & Live SVG Finite State Machine Lab',
    keyTerms: [
      { term: 'FSM', meaning: 'Finite State Machine—sequential controller stepping through discrete states based on inputs.' },
      { term: 'Moore Machine', meaning: 'FSM whose outputs depend solely on current state (glitch-free, synchronized to clock).' },
      { term: 'Mealy Machine', meaning: 'FSM whose outputs depend on both current state and current inputs (faster response).' },
      { term: 'One-Hot Encoding', meaning: 'State encoding assigning 1 dedicated flip-flop per state for fast next-state decoding.' },
      { term: 'Shift Register', meaning: 'Chain of flip-flops passing bits sequentially on each clock (used in UART, SPI, and DFT scan).' },
      { term: 'Terminal Count', meaning: 'Flag asserted when a counter hits its max (`1111`) or zero value before wrapping around.' },
    ],
    quiz: [
      {
        question: 'What is the defining difference between a Moore FSM and a Mealy FSM?',
        options: [
          'Moore FSMs do not use a clock',
          'Moore outputs depend ONLY on the current state, while Mealy outputs depend on both the current state AND current inputs',
          'Mealy FSMs cannot have more than two states',
          'Moore FSMs only work in analog circuits',
        ],
        correctIndex: 1,
        explanation:
          'Moore outputs change only after a state transition on the clock edge, whereas Mealy outputs respond immediately to input changes within the same cycle.',
      },
      {
        question: 'Why do RTL engineers write `next_state = state;` at the very top of an `always_comb` FSM block?',
        options: [
          'To make the clock run slower',
          'To provide a clean default assignment for every branch so synthesis never infers an unintended latch',
          'To disable reset signals',
          'To convert the FSM into an SRAM',
        ],
        correctIndex: 1,
        explanation:
          'Assigning a default value at the top of `always_comb` guarantees `next_state` is always driven in every path, completely eliminating inferred-latch bugs.',
      },
    ],
  },
  {
    id: 'verilog-systemverilog-coding-lab',
    number: 14,
    code: '14',
    sectionId: 'hdl-verification-labs',
    title: 'Verilog and SystemVerilog Coding Lab',
    tagline: 'Inspecting synthesizable SystemVerilog modules, toggling common RTL coding bugs, and running live Lint diagnostics.',
    estimatedMinutes: 11,
    plainEnglishIntro:
      'Writing clean hardware in SystemVerilog requires respecting strict synthesizable coding rules: separating sequential `always_ff` from combinational `always_comb`, using `logic` instead of legacy `reg/wire` confusion, avoiding accidental latches, matching vector bit widths, and parameterizing reusable modules. In this interactive coding lab, switch between real RTL designs, inject classic beginner bugs, and run the virtual SystemVerilog Lint & Elaboration checker to see exact compiler diagnostics and fixes.',
    analogyTitle: 'Live Flight-Safety Code Inspector for Silicon',
    analogyBody:
      'Think of SystemVerilog’s strict keywords (`always_ff`, `always_comb`, `logic`) as safety interlocks on surgical instruments—they immediately catch dangerous hardware mistakes before a single gate is synthesized.',
    learningObjectives: [
      'Write modern synthesizable SystemVerilog using `logic`, `always_ff`, `always_comb`, and `parameter` blocks.',
      'Spot and fix the top 3 RTL coding bugs: inferred latches, blocking-in-sequential (`=` vs `<=`), and bit-width truncation.',
      'Understand how elaborating parameterized RTL creates clean reusable IP blocks.',
    ],
    labEquipment: [
      'Interactive SystemVerilog Module Selector (ALU, Counter, Skid Buffer)',
      'Fault-Injection Toggles (Clean RTL vs. Latch / Blocking / Width Bugs)',
      'Simulated `verilator --lint-only -Wall` Compiler Console',
    ],
    measuredOutputs: [
      'Lint Pass / Warning / Error Diagnostic Messages with Line Numbers',
      'Inferred Hardware Summary (Flip-Flops, Latches, Combinational Muxes)',
      'Corrected Production-Grade SystemVerilog Code',
    ],
    procedureChecklist: [
      'Inspect the clean SystemVerilog module and click `Run Lint & Elaborate` to confirm `0 Errors, 0 Warnings`.',
      'Toggle a classic bug (e.g., Missing Default Branch or Blocking `=` inside `always_ff`) and re-run Lint.',
      'Read the exact compiler warning and fix the toggle to restore clean hardware inference!',
    ],
    codeLabel: 'SYSTEMVERILOG RTL',
    codeTitle: 'Parameterized Synthesizable Counter in Modern SystemVerilog',
    codeSnippet: `module param_counter #(
  parameter int WIDTH = 8
) (
  input  logic             clk,
  input  logic             rst_n,
  input  logic             en,
  output logic [WIDTH-1:0] count
);
  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n)  count <= '0;             // Clean width-independent zero fill!
    else if (en) count <= count + 1'b1;   // Sized increment avoids width warnings
  end
endmodule`,
    coreConcepts: [
      {
        title: 'Why SystemVerilog `always_ff` & `always_comb` Beat Verilog-2001',
        beginnerExplanation:
          'Legacy Verilog used generic `always @(*)` and `always @(posedge clk)` for everything. SystemVerilog’s `always_ff` and `always_comb` explicitly tell the compiler your hardware intent—so tools flag accidental latches immediately!',
        engineeringDepth:
          '`logic` replaces error-prone `reg`/`wire` declarations for single-driver nets, while `\'0` and `\'1` fill arbitrary parameterized widths cleanly without truncation.',
        experimentTip:
          'Inject the "Inferred Latch" bug inside the coding lab below and observe how `always_comb` catches it immediately.',
      },
      {
        title: 'Bit-Width Sizing & Arithmetic Traps',
        beginnerExplanation:
          'In Verilog, adding two 8-bit numbers into an 8-bit wire silently drops the 9th carry bit! Explicit width sizing (`{1\'b0, a} + {1\'b0, b}`) prevents silent overflow bugs.',
        engineeringDepth:
          'Static linters flag `WIDTH` mismatches (`9 bits assigned to 8 bits`) so arithmetic precision is always intentional.',
        experimentTip:
          'Toggle the Width Mismatch bug in the interactive coding lab to see the exact Verilator `WIDTHEXPAND` diagnostic.',
      },
      {
        title: 'Parameterized Reusable IP Style',
        beginnerExplanation:
          'Instead of copy-pasting separate 8-bit, 16-bit, and 32-bit counters, hardware designers write ONE clean `parameter int WIDTH` module and instantiate it at any width across the chip.',
        engineeringDepth:
          'Combine `localparam int PTR_W = $clog2(DEPTH)` with `generate` blocks to build fully scalable FIFOs, crossbars, and memory wrappers.',
        experimentTip:
          'Switch between all 3 RTL templates in the lab below to compare combinational vs. sequential coding patterns.',
      },
    ],
    visualTitle: 'SystemVerilog Authoring, Linting & Elaboration Flow',
    visualSteps: [
      {
        title: 'RTL Source Authoring',
        caption: 'Uses `logic`, `always_ff`, `always_comb`, and clean parameterized ports.',
        highlightNode: 0,
      },
      {
        title: 'Static Lint Check',
        caption: 'Catches latches, width truncation, blocking-in-ff, and unused signals.',
        highlightNode: 1,
      },
      {
        title: 'Parameter Elaboration',
        caption: 'Resolves `WIDTH`/`DEPTH` parameters and flattens hierarchy connections.',
        highlightNode: 2,
      },
      {
        title: 'Hardware Inference Ready',
        caption: 'Confirms clean flip-flops and gates ready for simulation and synthesis.',
        highlightNode: 3,
      },
    ],
    labEngine: 'hdl-verif-sim-suite',
    labInstrumentTitle: 'Interactive SystemVerilog Coding & Live Lint Lab',
    keyTerms: [
      { term: '`always_ff`', meaning: 'SystemVerilog block declaring explicit flip-flop sequential hardware.' },
      { term: '`always_comb`', meaning: 'SystemVerilog block declaring purely combinational logic with automatic sensitivity and latch checking.' },
      { term: '`logic` Type', meaning: 'Unified 4-state SystemVerilog signal type replacing confusing Verilog `reg` and `wire`.' },
      { term: '`\'0` Fill Literal', meaning: 'SystemVerilog width-adaptive literal filling every bit of any parameterized vector with zeros.' },
      { term: '`$clog2()`', meaning: 'Built-in system function computing ceiling log-base-2 for automatic address-bus bit widths.' },
      { term: 'Blocking (`=`)', meaning: 'Immediate sequential assignment used for combinational `always_comb` logic (never for flops).' },
    ],
    quiz: [
      {
        question: 'Why does modern SystemVerilog recommend `always_comb` instead of legacy `always @(*)` for combinational RTL?',
        options: [
          'Because `always_comb` runs only once at startup',
          'Because `always_comb` explicitly signals combinational intent so compilers/linters immediately flag unintended latches and multiple drivers',
          'Because `always_comb` inserts flip-flops automatically',
          'Because `always @(*)` cannot use `if` statements',
        ],
        correctIndex: 1,
        explanation:
          '`always_comb` auto-tracks signals inside called functions, evaluates at time 0, and enables immediate tool errors if a latch is accidentally inferred.',
      },
      {
        question: 'What is the cleanest way in SystemVerilog to reset a parameterized vector `logic [WIDTH-1:0] count` to all zeros regardless of `WIDTH`?',
        options: [
          'count <= 8\'b00000000;',
          'count <= \'0;',
          'count = 32\'hFFFF;',
          'Leave count uninitialized',
        ],
        correctIndex: 1,
        explanation:
          'The unsized fill literal `\'0` automatically matches any `WIDTH` parameter cleanly with zero bit-width mismatch warnings.',
      },
    ],
  },
  {
    id: 'rtl-simulation-waveform-analysis-lab',
    number: 15,
    code: '15',
    sectionId: 'hdl-verification-labs',
    title: 'RTL Simulation and Waveform Analysis Lab',
    tagline: 'Scrubbing a live multi-cycle AXI-Stream handshake waveform to inspect hex buses, backpressure stalls, and latency.',
    estimatedMinutes: 11,
    plainEnglishIntro:
      'Looking at a passing simulation log is nice, but real hardware mastery happens inside the waveform viewer. In this interactive waveform analysis lab, you scrub a live time cursor across an 8-cycle AXI-Stream valid/ready data pipeline (`clk`, `rst_n`, `valid`, `ready`, `data[7:0]`, `tx_count[2:0]`), pinpointing exact reset release, successful data transfers (`valid && ready`), backpressure stall cycles, and why data must remain unchanged while stalled!',
    analogyTitle: 'Instant-Replay Referee Reviewing a Photo Finish',
    analogyBody:
      'Every rising clock edge is a photo finish. Scrubbing the waveform cursor cycle by cycle lets you verify exact signal values right at each `posedge clk` and catch protocol violations instantly.',
    learningObjectives: [
      'Scrub an interactive multi-signal waveform cursor across clock cycles and decode hex/binary bus values.',
      'Identify exact Valid/Ready handshake transfer cycles (`valid == 1 && ready == 1`) vs. stalled cycles (`valid == 1 && ready == 0`).',
      'Spot the classic AXI/Valid-Ready stability bug when `data` changes illegally during backpressure.',
    ],
    labEquipment: [
      'Interactive 8-Cycle Multi-Trace SVG Waveform Viewer',
      'Scrubbable Cycle Cursor (`Cycle 0` → `Cycle 7`) & Hex/Binary Decoder',
      'Live Handshake Protocol Analyzer (`RESET`, `IDLE`, `TRANSFER`, `STALL`)',
    ],
    measuredOutputs: [
      'Exact Signal Snapshot (`rst_n`, `valid`, `ready`, `data_hex`, `tx_count`) at Cursor',
      'Cycle Event Classification & Protocol Compliance Check',
      'Total Transferred Beats & Throughput Efficiency (%)',
    ],
    procedureChecklist: [
      'Scrub to `Cycle 0` and verify synchronous reset clears `tx_count = 0` while `rst_n = 0`.',
      'Step across `Cycles 2–3` (`valid=1, ready=1`) and watch `tx_count` increment on every accepted beat (`0xA1`, `0xB2`).',
      'Inspect `Cycle 4` (`valid=1, ready=0` STALL): notice `data = 0xC3` holds rock-steady until `ready` returns on `Cycle 5`!',
    ],
    codeLabel: 'HANDSHAKE RULE',
    codeTitle: 'Valid/Ready Beat Transfer & Stall Stability Check',
    codeSnippet: `// A data beat transfers ONLY when both valid and ready are HIGH at posedge clk
wire beat_fire = valid && ready;

// Protocol rule: once valid asserts without ready (stall),
// sender MUST hold valid HIGH and keep data stable until ready arrives!
always_ff @(posedge clk or negedge rst_n) begin
  if (!rst_n)        tx_count <= '0;
  else if (beat_fire) tx_count <= tx_count + 1'b1;
end`,
    coreConcepts: [
      {
        title: 'Sampling Right AT `posedge clk` (Pre-Edge Values)',
        beginnerExplanation:
          'When reading a waveform, remember that flip-flops sample the values sitting on their inputs JUST BEFORE the rising clock edge—and their outputs update just AFTER that edge!',
        engineeringDepth:
          'This single nuance trips up almost every beginner reading waveforms for the first time; tracing `D` before the edge to `Q` after the edge makes every pipeline crystal clear.',
        experimentTip:
          'Scrub between `Cycle 2` and `Cycle 3` in the waveform analyzer below to see `tx_count` reflect the beat transferred on the prior clock edge.',
      },
      {
        title: 'Recognizing Backpressure Stalls Visually',
        beginnerExplanation:
          'When the receiver is temporarily full (`ready = 0`) while the sender has data (`valid = 1`), the bus enters a Stall cycle. Neither side drops the byte—the sender holds `data` frozen until `ready` rises.',
        engineeringDepth:
          'Throughput efficiency equals `Transferred Beats / Active Cycles`. Monitoring stall cycles in waveforms immediately reveals pipeline bottlenecks or undersized FIFOs.',
        experimentTip:
          'Click `Cycle 4` in the interactive waveform viewer to examine the highlighted backpressure stall cycle.',
      },
      {
        title: 'Cross-Probing Waveforms to RTL Source',
        beginnerExplanation:
          'Professional debuggers let you click a suspicious transition in the waveform and jump directly to the exact line of SystemVerilog that drove it.',
        engineeringDepth:
          'Grouping related bus signals into folders (`Clock/Reset`, `AXI Write Channel`, `Internal FSM`) and setting Hex radix makes 200-signal waveforms effortless to scan.',
        experimentTip:
          'Check the protocol readout at every cycle from 0 to 7 to verify 100% clean valid/ready compliance.',
      },
    ],
    visualTitle: 'Multi-Cycle RTL Simulation & Waveform Debugging Flow',
    visualSteps: [
      {
        title: 'Reset Release',
        caption: 'Confirms `rst_n` clears counters and prevents `X` propagation into the bus.',
        highlightNode: 0,
      },
      {
        title: 'Valid/Ready Handshake',
        caption: 'Transfers one data beat cleanly on every rising edge where `valid && ready`.',
        highlightNode: 1,
      },
      {
        title: 'Backpressure Stall',
        caption: 'Freezes `data` and `valid` steadily while `ready = 0` without losing beats.',
        highlightNode: 2,
      },
      {
        title: 'Throughput Verification',
        caption: 'Confirms final beat count matches expected reference transaction count.',
        highlightNode: 3,
      },
    ],
    labEngine: 'hdl-verif-sim-suite',
    labInstrumentTitle: 'Interactive RTL Waveform Cursor & Handshake Analyzer',
    keyTerms: [
      { term: 'Beat', meaning: 'Single clock-cycle data word transferred across a bus when `valid && ready` are both 1.' },
      { term: 'Backpressure', meaning: 'Receiver driving `ready = 0` to pause upstream transfers without dropping data.' },
      { term: 'Pre-Edge Sampling', meaning: 'Hardware rule that flip-flops capture input values stable immediately before `posedge clk`.' },
      { term: 'Bubble Cycle', meaning: 'Idle pipeline cycle where `valid = 0`, reducing peak bus utilization.' },
      { term: 'Delta Cycle', meaning: 'Zero-time simulator step separating combinational evaluations from clocked NBA updates.' },
      { term: 'Waveform Cursor', meaning: 'Interactive vertical time marker reading exact signal values across all plotted traces.' },
    ],
    quiz: [
      {
        question: 'On a standard Valid/Ready (AXI-Stream) interface, what MUST the sender do on the next cycle if `valid = 1` and `ready = 0` at `posedge clk`?',
        options: [
          'Drop the packet and set `valid = 0` immediately',
          'Keep `valid = 1` and hold `data` completely unchanged until a rising edge occurs with `ready = 1`',
          'Invert all bits of `data`',
          'Assert chip reset',
        ],
        correctIndex: 1,
        explanation:
          'Holding `valid` and `data` stable during backpressure guarantees lossless flow control across decoupled hardware blocks.',
      },
      {
        question: 'When inspecting a waveform to see what value a flip-flop captured on rising edge `T`, which value on its `D` input matters?',
        options: [
          'The value on `D` immediately BEFORE rising edge `T` (stable through Setup/Hold)',
          'The value on `D` three cycles later',
          'The value on `D` only when `clk = 0` at time 0',
          'Only hexadecimal values starting with 0xF',
        ],
        correctIndex: 0,
        explanation:
          'Flip-flops sample the pre-edge value of `D` at the rising clock instant and present it on `Q` immediately after that clock edge.',
      },
    ],
  },
  {
    id: 'testbench-assertions-functional-verif-lab',
    number: 16,
    code: '16',
    sectionId: 'hdl-verification-labs',
    title: 'Testbench, Assertions and Functional Verification Lab',
    tagline: 'Driving directed & corner-case stimulus into a virtual FIFO DUT with live SVA assertions, scoreboard, and coverage bins.',
    estimatedMinutes: 12,
    plainEnglishIntro:
      'Staring at waveforms manually catches simple bugs, but real chips use automated Self-Checking Testbenches: a Stimulus Generator drives transactions, a Golden Scoreboard compares every popped byte automatically, SystemVerilog Assertions (SVA) monitor illegal conditions every clock cycle, and Functional Coverage tracks which corner cases have actually been tested. Run real test scenarios in this lab—including intentional bug injection—to watch assertions fire and coverage hit 100%!',
    analogyTitle: 'Automated Umpire + Instant Replay + Checklist',
    analogyBody:
      'The Stimulus Generator pitches fastballs and curveballs; the Scoreboard verifies every call; SVA Assertions act as instant foul-line lasers; and Functional Coverage ensures you tested every pitch type before playoffs!',
    learningObjectives: [
      'Execute directed and corner-case verification scenarios (`Normal Burst`, `Simultaneous Push+Pop`, `Full Overflow Guard`, `Mid-Run Reset`).',
      'Watch live SystemVerilog Assertions (`assert property`) flag illegal protocol or overflow conditions immediately.',
      'Close all 4 Functional Coverage bins to reach verified 100% testplan completion.',
    ],
    labEquipment: [
      'Virtual FIFO Design Under Test (DUT) + Golden Reference Queue',
      '4-Scenario Test Selector + Intentional Bug-Injection Toggle',
      'Live SVA Assertion Monitor & 4-Bin Functional Coverage Meter',
    ],
    measuredOutputs: [
      'Scoreboard Match / Mismatch Verdict (`PASS` / `FAIL`)',
      'Live SVA Property Status (`NO OVERFLOW`, `NO UNDERFLOW`, `RESET CLEAN`)',
      'Cumulative Functional Coverage % Across Testplan Bins',
    ],
    procedureChecklist: [
      'Run all 4 clean test scenarios one by one and watch Functional Coverage climb from `0% → 25% → 50% → 75% → 100%`.',
      'Enable "Inject RTL Overflow Bug" and run the `Full Boundary Stress` test—watch the SVA Assertion immediately catch the bug!',
      'Reset coverage and see how verification plans track untested corner cases clearly.',
    ],
    codeLabel: 'SYSTEMVERILOG SVA + TB',
    codeTitle: 'Self-Checking FIFO Scoreboard & SVA Property Monitor',
    codeSnippet: `// 1. SVA Property: FIFO must NEVER accept a push when already full (unless popping!)
property p_no_overflow;
  @(posedge clk) disable iff (!rst_n)
  (full && !pop) |-> !wr_en_internal;
endproperty
assert property (p_no_overflow)
  else $error("SVA FAIL: FIFO overflow write attempted while FULL!");

// 2. Functional Coverage: Prove every corner case actually occurred
covergroup cg_fifo @(posedge clk);
  cp_full:  coverpoint full  { bins hit_full  = {1}; }
  cp_empty: coverpoint empty { bins hit_empty = {1}; }
  cp_sim:   coverpoint {push, pop} { bins both = {2'b11}; }
endgroup`,
    coreConcepts: [
      {
        title: 'Self-Checking Scoreboards Scale to Millions of Cycles',
        beginnerExplanation:
          'When your testbench pushes a byte into the hardware FIFO, it also pushes that exact byte into a software reference queue. Every time the DUT pops data, the scoreboard checks `dut_data == ref_queue.pop_front()` automatically.',
        engineeringDepth:
          'Self-checking scoreboards eliminate slow, error-prone eyeball waveform inspection and let compute farms grade 10,000 randomized regression seeds overnight.',
        experimentTip:
          'Run the `Normal Burst` and `Simultaneous Push + Pop` tests in the lab below to watch the scoreboard log clean matches.',
      },
      {
        title: 'Assertions Catch Bugs Right at the Crime Scene',
        beginnerExplanation:
          'Without assertions, an internal FIFO overflow might not corrupt the final chip output until 500 cycles later—making debugging painful. An SVA assertion screams at the EXACT cycle the illegal write happens!',
        engineeringDepth:
          'Assertions also boost observability in Formal Verification and serve as executable documentation right inside the RTL.',
        experimentTip:
          'Turn on "Inject RTL Bug" and run the boundary test below to see how fast the SVA monitor catches the violation.',
      },
      {
        title: 'Closing Functional Coverage Holes',
        beginnerExplanation:
          'Passing `Normal Burst` 100 times still leaves `Full Boundary` and `Mid-Burst Reset` completely untested! Functional coverage spotlights every missing corner case.',
        engineeringDepth:
          'Verification leads sign off only when ALL tests pass with zero assertion errors AND every vPlan covergroup bin is hit.',
        experimentTip:
          'Hit all 4 coverage bins cleanly with Bug Injection OFF to achieve 100% Verification Sign-Off in the lab!',
      },
    ],
    visualTitle: 'Self-Checking Testbench, SVA & Coverage Closure Architecture',
    visualSteps: [
      {
        title: 'Scenario Stimulus Drive',
        caption: 'Drives normal traffic, boundary full/empty stress, and mid-run resets into DUT.',
        highlightNode: 0,
      },
      {
        title: 'Golden Scoreboard Check',
        caption: 'Compares every DUT output byte automatically against the reference queue.',
        highlightNode: 1,
      },
      {
        title: 'SVA Assertion Monitor',
        caption: 'Watches internal protocol and overflow invariants continuously on every clock.',
        highlightNode: 2,
      },
      {
        title: 'Functional Coverage Close',
        caption: 'Tracks exercised corner bins until 100% verification sign-off is reached.',
        highlightNode: 3,
      },
    ],
    labEngine: 'hdl-verif-sim-suite',
    labInstrumentTitle: 'Interactive Testbench, SVA Assertion & Coverage Lab',
    keyTerms: [
      { term: 'Self-Checking TB', meaning: 'Testbench that automatically verifies DUT outputs against a golden model with PASS/FAIL verdicts.' },
      { term: 'SVA', meaning: 'SystemVerilog Assertions—temporal logic rules continuously checking design invariants.' },
      { term: 'Coverpoint Bin', meaning: 'Tracked value or corner scenario inside a `covergroup` proving a spec feature was tested.' },
      { term: 'Bug Injection', meaning: 'Intentionally inserting a known defect into RTL to verify that assertions and scoreboards catch it.' },
      { term: 'Corner Case', meaning: 'Extreme boundary event (full+push, empty+pop, mid-burst reset) where real silicon bugs hide.' },
      { term: 'Observability', meaning: 'Ability to detect an internal hardware error immediately when it happens via assertions.' },
    ],
    quiz: [
      {
        question: 'Why do verification engineers embed SystemVerilog Assertions (SVA) on internal signals instead of relying solely on output checking?',
        options: [
          'Because SVA replaces the need for clocks',
          'Because assertions catch illegal internal states at the exact cycle they occur, dramatically shortening root-cause debug time',
          'Because output scoreboards cannot compare numbers',
          'Because assertions synthesize into copper wires',
        ],
        correctIndex: 1,
        explanation:
          'Catching a bug right at the internal crime scene saves hours of tracing backward from a delayed output mismatch.',
      },
      {
        question: 'If a testbench passes 500 runs of a single "Normal Burst" test, why is Functional Coverage still incomplete?',
        options: [
          'Because simulators require 501 runs',
          'Because running the same normal scenario repeatedly never exercises critical boundary corner bins such as Full Overflow or Mid-Burst Reset',
          'Because Functional Coverage only checks file length',
          'Because burst tests turn off assertions',
        ],
        correctIndex: 1,
        explanation:
          'Functional coverage ensures diverse specification corner cases—not just repeated easy paths—have been exercised and verified.',
      },
    ],
  },
  {
    id: 'synthesis-gate-netlist-exploration-lab',
    number: 17,
    code: '17',
    sectionId: 'hdl-verification-labs',
    title: 'Synthesis and Gate-Level Netlist Exploration Lab',
    tagline: 'Comparing behavioral RTL against synthesized standard-cell gate netlists across Area, Balanced, and Speed goals.',
    estimatedMinutes: 11,
    plainEnglishIntro:
      'Have you ever wondered what real silicon gates your `always_ff` and `a + b` SystemVerilog code actually turns into? In this interactive synthesis exploration lab, toggle the synthesis optimization target between `Area-Optimized`, `Balanced`, and `Speed-Optimized` on an 8-bit Registered Accumulator—and inspect the live synthesized standard-cell gate netlist (`DFF`, `NAND2`, `XOR2`, `AOI21`, `BUF`), cell count, silicon area (`µm²`), leakage power, and maximum clock frequency!',
    analogyTitle: 'X-Ray View Inside the Optimizing Hardware Compiler',
    analogyBody:
      'Just as viewing assembly output reveals how a C compiler optimizes loops, inspecting a synthesized gate netlist shows you the exact standard-cell gates, ripple vs. carry-lookahead adders, and clock-gating cells built from your RTL.',
    learningObjectives: [
      'Read a structural post-synthesis Verilog gate netlist instantiating standard cells (`NAND2_X1`, `XOR2_X2`, `DFFR_X1`).',
      'Observe the classic PPA trade-off: tighter clock targets pick faster, larger, leakier cells (LVT / parallel prefix adders).',
      'Identify how `compile` maps RTL constructs (`+`, `?:`, `always_ff`) into real standard-cell primitives.',
    ],
    labEquipment: [
      '3-Mode Synthesis Effort Switch (`Area` / `Balanced` / `Speed`)',
      'Side-by-Side Behavioral RTL vs. Synthesized Gate Netlist Viewer',
      'Live Standard-Cell Breakdown & PPA Comparison Meters',
    ],
    measuredOutputs: [
      'Total Standard-Cell Count & Silicon Area (`µm²`)',
      'Achievable Max Frequency (`F_max` MHz) & Logic Depth',
      'Dynamic + Leakage Power (`µW`) & Gate Primitive Histogram',
    ],
    procedureChecklist: [
      'Select `Area-Optimized` and note the compact ripple-carry adder using small `X1 HVT` cells (lowest area & leakage, lower `F_max`).',
      'Switch to `Speed-Optimized` and watch the tool rebuild a faster parallel carry tree with `X4 LVT` drivers—boosting `F_max` at higher area and leakage!',
      'Inspect the mapped Verilog netlist snippet showing explicit cell instances and wire names.',
    ],
    codeLabel: 'SYNTHESIZED GATE NETLIST',
    codeTitle: 'Mapped Standard-Cell Gate Netlist Snippet (Post-Yosys / DC)',
    codeSnippet: `// Behavioral RTL:  acc <= acc + data_in;
// Synthesized Structural Gate Netlist (mapped to standard cells):
XOR2_X2  u_sum0  (.A(acc[0]), .B(data_in[0]), .Y(n_sum[0]));
AND2_X2  u_cry0  (.A(acc[0]), .B(data_in[0]), .Y(n_c1));
AOI21_X2 u_cry1  (.A(n_c1),   .B(n_p1), .C(n_g1), .ZN(n_c2_b));
DFFR_X1  u_reg0  (.CK(clk),   .RN(rst_n), .D(n_sum[0]), .Q(acc[0]));`,
    coreConcepts: [
      {
        title: 'One RTL File → Many Possible Gate Netlists',
        beginnerExplanation:
          'Synthesis does not have a single fixed translation. Tell the tool "save area" and it builds a tiny slow ripple adder; tell it "hit 2 GHz" and it builds a wide fast carry-lookahead tree from the exact same RTL!',
        engineeringDepth:
          'This separation of functional intent (RTL) from physical target (SDC + `.lib`) lets teams port one RTL codebase across 28nm IoT and 3nm flagship mobile nodes.',
        experimentTip:
          'Toggle between `Area`, `Balanced`, and `Speed` in the lab below to watch the cell histogram and `F_max` shift immediately.',
      },
      {
        title: 'Reading a Gate-Level Netlist',
        beginnerExplanation:
          'A gate netlist looks like Verilog, except every `always` block is gone—replaced exclusively by explicit connections between library cell instances (`DFFR_X1`, `NAND2_X2`) and internal `wire` names.',
        engineeringDepth:
          'Gate-level netlists serve as the official handoff into DFT scan insertion, Formal LEC, Place-and-Route, and SDF-annotated Gate-Level Simulation.',
        experimentTip:
          'Note the drive-strength suffix (`_X1`, `_X2`, `_X4`) indicating how wide and strong each mapped cell is.',
      },
      {
        title: 'Understanding the Area–Speed–Power Pareto Curve',
        beginnerExplanation:
          'There is no free lunch in silicon: pushing frequency near a process node’s limit causes area and leakage power to curve sharply upward ("hitting the timing wall").',
        engineeringDepth:
          'Smart architects add 1 pipeline register stage instead of forcing synthesis to burn 2x area and 4x leakage chasing an impossible combinational path.',
        experimentTip:
          'Compare leakage power jump between `Area (HVT)` and `Speed (LVT)` in the interactive synthesis bench!',
      },
    ],
    visualTitle: 'Behavioral RTL to Optimized Standard-Cell Gate Netlist',
    visualSteps: [
      {
        title: 'RTL Elaboration',
        caption: 'Converts behavioral operators (`+`, `if`, `always_ff`) into generic logic trees.',
        highlightNode: 0,
      },
      {
        title: 'PPA Goal Selection',
        caption: 'Applies SDC clock period and area/power targets to steer optimization.',
        highlightNode: 1,
      },
      {
        title: 'Standard-Cell Mapping',
        caption: 'Selects drive strengths (`X1–X4`) and Vt types (`HVT/SVT/LVT`) from `.lib`.',
        highlightNode: 2,
      },
      {
        title: 'Netlist & QoR Export',
        caption: 'Emits structural gate Verilog netlist plus area, timing, and power reports.',
        highlightNode: 3,
      },
    ],
    labEngine: 'hdl-verif-sim-suite',
    labInstrumentTitle: 'Interactive Synthesis & Gate-Level Netlist Explorer',
    keyTerms: [
      { term: 'Gate-Level Netlist', meaning: 'Structural Verilog file listing solely interconnected standard-cell instances and wires.' },
      { term: 'Drive Strength (`X1–X8`)', meaning: 'Relative transistor width/current capability of a standard cell for driving capacitive loads.' },
      { term: 'Pareto Frontier', meaning: 'Optimal trade-off curve where improving frequency requires paying extra area or power.' },
      { term: 'Logic Optimization', meaning: 'Boolean simplification, common sub-expression sharing, and restructuring before cell mapping.' },
      { term: 'Timing Wall', meaning: 'Point where tiny further clock-speed gains demand huge, unsustainable area and leakage spikes.' },
      { term: 'Standard-Cell Instance', meaning: 'Single instantiated gate (e.g., `NAND2_X2 u_g14`) wired inside a synthesized netlist.' },
    ],
    quiz: [
      {
        question: 'When you tighten the target clock period during logic synthesis (Speed-Optimized mode), how does the synthesized gate netlist typically change?',
        options: [
          'Area and leakage drop to zero',
          'The synthesizer selects faster parallel arithmetic structures, higher drive strengths (`X4`), and lower-Vt (`LVT`) cells—increasing speed at the cost of higher area and leakage',
          'All flip-flops are deleted from the design',
          'The Verilog file converts into an analog op-amp',
        ],
        correctIndex: 1,
        explanation:
          'Meeting aggressive frequency targets requires faster cells and shallower logic depth, directly trading area and leakage power for timing slack.',
      },
      {
        question: 'What is the main structural difference between behavioral RTL Verilog and a post-synthesis Gate-Level Netlist?',
        options: [
          'Gate netlists cannot be simulated',
          'Behavioral RTL describes logic abstractly (`always_ff`, `+`, `case`), while a gate netlist contains only explicit instantiated foundry standard-cell gates and wires',
          'RTL contains physical metal polygon coordinates',
          'Gate netlists are written in Python',
        ],
        correctIndex: 1,
        explanation:
          'Synthesis eliminates behavioral statements and expresses the entire circuit as interconnected instances of physical library cells.',
      },
    ],
  },
  {
    id: 'floorplan-placement-routing-sim-lab',
    number: 18,
    code: '18',
    sectionId: 'physical-design-labs',
    title: 'Floorplanning, Placement and Routing Simulation Lab',
    tagline: 'Interactive 2D Silicon Die Canvas exploring SRAM macro layout, core utilization, clock trees, and routing congestion.',
    estimatedMinutes: 12,
    plainEnglishIntro:
      'Step into the Physical Design GUI cockpit! In this interactive 2D silicon die simulator, you control real physical layout decisions—choosing where to place SRAM macros (`Clean Edge Ring` vs. `Fragmented Center`), adjusting Core Utilization (`55%` to `90%`), and toggling visual overlays (`Power Mesh`, `Clock H-Tree`, `Signal Routing & Congestion Heatmap`)—to see instantly why clean floorplans route effortlessly while overcrowded dies explode with red congestion hotspots.',
    analogyTitle: 'Interactive City Traffic & Subway Map Simulator',
    analogyBody:
      'Just like a city builder game where cramming skyscrapers too close together turns streets gridlocked red, cramming SRAM macros into narrow channels chokes metal tracks and spikes wire delay.',
    learningObjectives: [
      'Compare Edge-Ring vs. Fragmented-Center SRAM macro placement visually on a 2D silicon die.',
      'Observe how pushing Core Utilization past ~78% triggers localized routing congestion and wire detours.',
      'Inspect stacked metal overlays: Power Delivery Mesh, Balanced Clock H-Tree, and Signal Routing tracks.',
    ],
    labEquipment: [
      'Interactive 2D SVG Silicon Die Floorplan & Layout Canvas',
      'Macro Layout Strategy Switch & Core Utilization Slider (55% – 90%)',
      'Layer Overlays: Power Grid (M8/M9), Clock Tree (M5/M6), Congestion Heatmap',
    ],
    measuredOutputs: [
      'Estimated Total Half-Perimeter Wirelength (mm)',
      'Peak Local Routing Congestion (%) & Routability Verdict',
      'Clock Tree Skew (ps) & Predicted Post-Route DRC Count',
    ],
    procedureChecklist: [
      'Start with `Edge Ring` macros at `68% Utilization` and confirm green `ROUTABLE · 0 DRC` status.',
      'Switch to `Center Split` macros and watch red congestion hotspots appear in the pinched center channels!',
      'Toggle the `Clock H-Tree` and `Power Mesh` overlays on the die canvas to visualize multi-layer metal stacking.',
    ],
    codeLabel: 'OPENROAD / P&R TCL',
    codeTitle: 'Floorplan, Macro Placement, CTS & Global Routing Commands',
    codeSnippet: `# OpenROAD physical implementation sequence
initialize_floorplan -utilization 68 -aspect_ratio 1.0 -core_space 12
place_pins -hor_layers met3 -ver_layers met2
rtl_macro_placer -halo {5 5}           ;# Keep macros cleanly along perimeter
pdngen                                 ;# Build upper-metal VDD/VSS power mesh
global_placement -density 0.70 -routability_driven
detailed_placement                     ;# Legalize cells cleanly onto rows
clock_tree_synthesis -buf_list {clkbuf_4 clkbuf_8}
global_route -congestion_iterations 50 && detailed_route`,
    coreConcepts: [
      {
        title: 'Why Macro Placement Makes or Breaks Routing',
        beginnerExplanation:
          'Placing large SRAM macros cleanly against the die boundary leaves one wide, unobstructed central courtyard for standard cells and straight metal tracks.',
        engineeringDepth:
          'Scattering macros in the middle fragments placement into narrow alleys where pin density overwhelms available M2/M3 horizontal/vertical tracks, creating unroutable shorts.',
        experimentTip:
          'Flip between `Edge Ring` and `Center Split` on the live 2D die canvas below and watch wirelength and congestion jump!',
      },
      {
        title: 'Core Utilization Sweet Spot (60% – 75%)',
        beginnerExplanation:
          'Why leave 25%–35% of the silicon floor empty initially? Because CTS clock buffers, hold-fix delay cells, repeater buffers, and routing track spreading all need spare whitespace later!',
        engineeringDepth:
          'Starting at 88% utilization leaves zero legal room for post-CTS optimization, causing massive cell displacement and timing collapse.',
        experimentTip:
          'Slide Utilization from `65%` up to `88%` to watch congestion climb into the red danger zone.',
      },
      {
        title: 'Multi-Layer Metal Stack Separation',
        beginnerExplanation:
          'Chips stack 10+ copper highways vertically: lower thin layers (M1–M3) connect local gates, mid layers (M4–M6) carry clocks and buses, and thick upper layers (M7–M9) distribute low-resistance VDD/VSS power.',
        engineeringDepth:
          'Alternating preferred directions (M2 horizontal, M3 vertical, M4 horizontal) prevents chaotic 2D wire crossings—like orthogonal city avenues and streets.',
        experimentTip:
          'Toggle `Power Mesh` and `Clock H-Tree` layers on the die canvas to see how cleanly orthogonal grids sit atop standard cells.',
      },
    ],
    visualTitle: '2D Silicon Physical Implementation Stages',
    visualSteps: [
      {
        title: 'Floorplan & Macros',
        caption: 'Defines die boundary, I/O pins, SRAM placement, and keep-out halos.',
        highlightNode: 0,
      },
      {
        title: 'Power Mesh & Cell Placement',
        caption: 'Builds VDD/VSS grid and places standard cells minimizing wirelength & density.',
        highlightNode: 1,
      },
      {
        title: 'Clock Tree Synthesis',
        caption: 'Constructs symmetric H-tree/buffer clock network for minimal skew.',
        highlightNode: 2,
      },
      {
        title: 'Signal Routing & DRC Clean',
        caption: 'Routes metal tracks across layers with zero congestion hotspots or shorts.',
        highlightNode: 3,
      },
    ],
    labEngine: 'physical-chip-sim-suite',
    labInstrumentTitle: 'Interactive 2D Die Floorplan, CTS & Routing Congestion Canvas',
    keyTerms: [
      { term: 'HPWL', meaning: 'Half-Perimeter Wirelength—fast placement metric estimating total copper interconnect length.' },
      { term: 'Clock H-Tree', meaning: 'Symmetric fractal clock routing topology delivering equal wire length to every die quadrant.' },
      { term: 'Macro Channel', meaning: 'Open corridor between two adjacent hard macros; overly narrow channels cause severe congestion.' },
      { term: 'Whitespace', meaning: 'Intentional unallocated row area reserved for CTS buffers, hold-fix cells, and routing relief.' },
      { term: 'Preferred Routing Direction', meaning: 'Alternating Horizontal/Vertical track rule across adjacent metal layers minimizing crossovers.' },
      { term: 'Congestion Heatmap', meaning: 'Spatial overlay highlighting die regions where routing track demand exceeds capacity.' },
    ],
    quiz: [
      {
        question: 'Why do physical design engineers typically target 65%–72% initial floorplan utilization instead of packing cells to 98% right away?',
        options: [
          'Because silicon transistors cannot sit side-by-side',
          'To reserve essential whitespace for downstream CTS clock buffers, hold-fix delay cells, timing sizing, and routing track relief',
          'Because EDA tools cannot place more than 100 cells',
          'To hide unused SRAMs',
        ],
        correctIndex: 1,
        explanation:
          'Reserving ~25%–35% whitespace lets CTS, timing optimization, and detailed routing converge cleanly without congestion explosions.',
      },
      {
        question: 'Why are the thickest upper metal layers (e.g., M8/M9) reserved primarily for Power Delivery Networks (VDD/VSS) and global clocks?',
        options: [
          'Because upper metal layers have much lower electrical resistance per unit length, minimizing IR drop and RC delay',
          'Because transistors are fabricated on M9',
          'Because lower metal layers cannot carry current at all',
          'To save disk space in GDSII',
        ],
        correctIndex: 0,
        explanation:
          'Thick, wide upper metal traces deliver low resistance, essential for carrying high chip currents without voltage droop.',
      },
    ],
  },
  {
    id: 'sta-power-physical-verif-lab',
    number: 19,
    code: '19',
    sectionId: 'physical-design-labs',
    title: 'Static Timing Analysis, Power and Physical Verification Lab',
    tagline: 'Closing multi-axis silicon sign-off: Setup/Hold Slack, Dynamic Power (`αCV²f`), DRC Spacing, and LVS Cleanliness.',
    estimatedMinutes: 12,
    plainEnglishIntro:
      'Before any chip earns the green light for tape-out, four independent sign-off gates must ALL pass simultaneously: Static Timing Analysis (zero Setup & Hold violations), Dynamic & Leakage Power (within thermal budget), Design Rule Check (zero lithography spacing/via DRCs), and Layout Versus Schematic (zero shorts or opens). In this live sign-off workbench, tune Voltage, Frequency, Buffer Insertion, and Physical Fixes to close all four sign-off gates at once!',
    analogyTitle: 'Four-Key Rocket Launch Safety Console',
    analogyBody:
      'Passing Timing while failing Power melts the package; passing Power while failing LVS builds a shorted paperweight. Sign-off is turning all four launch keys green simultaneously.',
    learningObjectives: [
      'Balance Voltage (`V_DD`) and Frequency (`MHz`) simultaneously across Setup Timing and quadratic Dynamic Power (`αCV²f`).',
      'Resolve Hold violations via delay buffers without breaking Setup slack.',
      'Fix simulated Metal Spacing DRCs and an LVS Power-Short to achieve a 4-for-4 Clean Sign-Off Dashboard.',
    ],
    labEquipment: [
      'Supply Voltage (`V_DD`) & Clock Frequency (`MHz`) Joint Tuner',
      'ECO Hold-Buffer, Metal Spacing Fix & LVS Short-Isolation Switches',
      '4-Gate Live Sign-Off Scorecard (STA, Power, DRC, LVS)',
    ],
    measuredOutputs: [
      'Setup Slack (ps) & Hold Slack (ps) with explicit PASS/FAIL verdict',
      'Dynamic + Leakage Power (mW) vs. Thermal Budget Cap',
      'DRC Error Count & LVS Equivalence Verdict (`CORRECT` vs. `SHORT`)',
    ],
    procedureChecklist: [
      'Observe the initial failing state (Setup violation, Hold violation, 3 DRC errors, and 1 LVS short).',
      'Tune `V_DD` / `Freq` and apply the Hold-Buffer ECO so both Setup and Hold turn `PASS` within the 220 mW power cap.',
      'Click `Fix Metal Spacing DRC` and `Isolate & Clear LVS Short` to achieve `4 / 4 SIGN-OFF CLEAN`!',
    ],
    codeLabel: 'SIGN-OFF CHECKLIST',
    codeTitle: 'Four Mandatory Tape-Out Sign-Off Criteria',
    codeSnippet: `1. STA Sign-Off (PrimeTime/OpenSTA):  Setup WNS >= 0 ps  AND  Hold WNS >= 0 ps
2. Power / IR Sign-Off (Voltus):      Total Power <= Budget  AND  IR Drop < 5% VDD
3. Physical DRC (Calibre/Magic):      0 Critical Lithography / Spacing / Antenna DRCs
4. Physical LVS (Calibre/Netgen):     100% CORRECT (0 shorts, 0 opens, 0 mismatches)`,
    coreConcepts: [
      {
        title: 'The Voltage–Frequency–Power Triangle',
        beginnerExplanation:
          'Raising `V_DD` makes transistors switch faster (improving Setup Slack!), but dynamic power grows with `V_DD²` and leakage climbs even faster—creating a tight engineering sweet spot.',
        engineeringDepth:
          'Sign-off engineers optimize every mV of supply voltage and every MHz of clock margin to stay inside mobile battery or data-center thermal limits.',
        experimentTip:
          'Raise `V_DD` in the workbench below and watch Setup Slack improve while Total Power surges quadratically!',
      },
      {
        title: 'Fixing Hold Without Breaking Setup',
        beginnerExplanation:
          'Inserting a small delay buffer on a short fast path fixes a negative Hold violation cleanly without touching long critical Setup paths.',
        engineeringDepth:
          'In real multi-corner ECO closure, engineers verify that hold buffers inserted on paths sharing logic with critical paths do not push worst-case Setup slack negative.',
        experimentTip:
          'Toggle `Insert Hold Delay Buffer` in the lab below and watch Hold Slack flip from negative FAIL to positive PASS.',
      },
      {
        title: 'Zero-Tolerance DRC & LVS Sign-Off',
        beginnerExplanation:
          'A single metal-to-metal spacing violation can bridge into a permanent short on the wafer; a single LVS mismatch means the drawn layout does not match the verified circuit.',
        engineeringDepth:
          'Automated short-isolation and router ECO repair resolve final physical markers right before final OASIS stream-out.',
        experimentTip:
          'Clear both physical toggles in the lab bench to see the unified `TAPE-OUT READY` sign-off banner unlock!',
      },
    ],
    visualTitle: 'Four-Pillar Silicon Sign-Off Convergence Loop',
    visualSteps: [
      {
        title: 'STA Setup & Hold Check',
        caption: 'Verifies every register path meets clock period and hold margin across corners.',
        highlightNode: 0,
      },
      {
        title: 'Power & Thermal Audit',
        caption: 'Confirms `P = αCV²f + P_leak` stays cleanly within thermal and IR-drop budgets.',
        highlightNode: 1,
      },
      {
        title: 'DRC Geometry Audit',
        caption: 'Clears all foundry width, spacing, via enclosure, and antenna violations.',
        highlightNode: 2,
      },
      {
        title: 'LVS & Tape-Out Seal',
        caption: 'Proves 100% layout-to-netlist match and locks clean sign-off across all 4 gates.',
        highlightNode: 3,
      },
    ],
    labEngine: 'physical-chip-sim-suite',
    labInstrumentTitle: 'Interactive STA, Power, DRC & LVS Sign-Off Workbench',
    keyTerms: [
      { term: 'Thermal Budget (TDP)', meaning: 'Maximum sustainable power a chip package can dissipate safely without overheating.' },
      { term: 'Sign-Off Closure', meaning: 'Achieving simultaneous passing verdicts across Timing, Power/IR, DRC, LVS, and LEC.' },
      { term: 'Delay Buffer', meaning: 'Small buffer cell inserted on short fast paths to fix Hold violations cleanly.' },
      { term: 'IR Drop Margin', meaning: 'Maximum allowed supply voltage droop across the power grid (typically < 3%–5% of `V_DD`).' },
      { term: 'LVS CORRECT', meaning: 'Golden verification verdict confirming layout devices and wiring match the schematic 100%.' },
      { term: 'Power-Delay Product', meaning: 'Energy-efficiency metric (`Power × Delay`) balancing speed against power consumption.' },
    ],
    quiz: [
      {
        question: 'When raising Supply Voltage (`V_DD`) to rescue a failing Setup timing path, what is the immediate trade-off?',
        options: [
          'Power consumption drops to zero',
          'Transistors switch faster (improving Setup Slack), but Dynamic Power rises quadratically (`∝ V_DD²`) and leakage increases',
          'DRC errors automatically disappear',
          'The chip’s physical area doubles',
        ],
        correctIndex: 1,
        explanation:
          'Higher `V_DD` boosts transistor overdrive current for faster timing while sharply increasing dynamic and static power dissipation.',
      },
      {
        question: 'If your chip passes STA Timing and Power sign-off with huge margin, can you release it to tape-out with 1 unresolved LVS short?',
        options: [
          'Yes, 1 short is too small to matter',
          'No—a single LVS short (such as VDD shorted to signal or VSS) can destroy chip functionality or burn out the silicon',
          'Yes, as long as Verilog lint passed',
          'Only if the chip runs below 1 GHz',
        ],
        correctIndex: 1,
        explanation:
          'LVS equivalence is strictly zero-tolerance: every short, open, or swapped net must be resolved to 100% `CORRECT` before tape-out.',
      },
    ],
  },
  {
    id: 'complete-rtl-to-gdsii-virtual-chip-project',
    number: 20,
    code: '20',
    sectionId: 'physical-design-labs',
    title: 'Complete RTL-to-GDSII Virtual Chip Design Project',
    tagline: 'Capstone virtual tape-out console: take a 32-bit RISC-V Mini-SoC end-to-end from SystemVerilog RTL to signed-off GDSII.',
    estimatedMinutes: 15,
    plainEnglishIntro:
      'Welcome to the capstone virtual chip tape-out! Everything you practiced across physics, circuits, RTL, verification, synthesis, P&R, and sign-off comes together in one end-to-end 6-stage RTL-to-GDSII virtual project. Starting with a 32-bit RISC-V Mini-SoC (`rv32i_soc`), you will execute and inspect every real tape-out stage sequentially—RTL Lint → Verification & Coverage → Logic Synthesis & DFT → Floorplan & P&R → STA & Power Sign-Off → Calibre DRC/LVS & Final GDSII Tape-Out—watching live engineering logs and silicon PPA metrics converge into a real tape-out certificate!',
    analogyTitle: 'Commanding Your First Full Mission Launch From Blueprint to Orbit',
    analogyBody:
      'Every earlier lab trained you on one instrument panel. Now you sit in the Chief Tape-Out Chair executing the complete countdown from clean SystemVerilog RTL all the way to a foundry-ready silicon GDSII package.',
    learningObjectives: [
      'Execute all 6 sequential stages of an end-to-end RTL-to-GDSII chip design flow in exact industry order.',
      'Track how key chip artifacts evolve across stages (`.sv` → `.vdb` → `.vg` → `.def` → `.spef` → `.gds`).',
      'Inspect realistic PPA metrics (Frequency, Gate Count, Die Area, Power, Coverage, DRC/LVS) for a complete virtual SoC tape-out.',
    ],
    labEquipment: [
      '6-Stage Interactive RTL-to-GDSII Virtual Tape-Out Console',
      'Live Stage Execution Log & Artifact Handoff Tracker',
      'Real-Time Virtual SoC PPA & Sign-Off Summary Dashboard',
    ],
    measuredOutputs: [
      'Stage-by-stage pass/fail engineering logs & emitted design files',
      'Final Virtual SoC Specs: 32-bit RV32I Core + 16 KB SRAM, 250 MHz, 0 DRC, CLEAN LVS',
      'Completed Virtual Tape-Out Sign-Off Badge & Summary',
    ],
    procedureChecklist: [
      'Execute Stage 1 (`RTL Lint & CDC`) through Stage 6 (`DRC/LVS & GDSII Stream-Out`) sequentially in the Capstone Console below.',
      'Inspect the emitted files and realistic console log output at every single milestone.',
      'Verify final Tape-Out Sign-Off metrics and complete the final capstone Knowledge Check!',
    ],
    codeLabel: 'COMPLETE FLOW RECIPE',
    codeTitle: 'End-to-End Open-Source RTL-to-GDSII Capstone Flow (rv32i_soc)',
    codeSnippet: `# Complete 6-Stage Virtual Tape-Out Pipeline (SKY130 / OpenLane 2 Flow)
1. verilator --lint-only -Wall -f rtl.f --top-module rv32i_soc      # Clean RTL
2. pytest tb/test_rv32i_soc.py --cov=100                            # Verif Sign-Off
3. yosys -s scripts/synth_sky130.ys                                 # Gate Netlist (.vg)
4. openroad -exit scripts/floorplan_place_cts_route.tcl             # Routed DEF & GDS
5. sta scripts/signoff_mmmc_sta.tcl                                 # Timing & Power
6. magic -dnull scripts/drc.tcl && netgen lvs rv32i_soc.spice       # 0 DRC / LVS CLEAN!`,
    coreConcepts: [
      {
        title: 'Strict Sequential Dependencies & Artifact Handoffs',
        beginnerExplanation:
          'You cannot run Place-and-Route without a synthesized gate netlist, and you cannot run final STA without post-route wire parasitics (SPEF). Every stage produces the exact input needed by the next.',
        engineeringDepth:
          'Tracking clean immutable artifacts (`.sv` → `.vg` → `.def` → `.spef` → `.gds`) with Git tags and checksums guarantees complete auditability when silicon returns from the fab.',
        experimentTip:
          'Notice how each unlocked stage in the Capstone Console below shows the exact input artifact received from the previous stage!',
      },
      {
        title: 'Balancing Quality Across Every Axis Simultaneously',
        beginnerExplanation:
          'A real tape-out is never judged on one metric alone—you need 100% functional verification, 100% LEC equivalence, positive timing slack, clean power, zero DRC, and clean LVS all together.',
        engineeringDepth:
          'Experienced tape-out leads review a single unified "Tape-Out Readiness Matrix" every morning during the final month before mask release.',
        experimentTip:
          'Watch the live Virtual SoC PPA dashboard populate as each stage completes.',
      },
      {
        title: 'From Virtual Capstone to Real Open-Source Silicon',
        beginnerExplanation:
          'The exact 6-stage flow you execute in this virtual capstone is the same flow used to tape out real working chips on SkyWater 130nm via OpenLane 2 and TinyTapeout!',
        engineeringDepth:
          'Turning this capstone workflow into your own GitHub repo (complete with KLayout GDSII screenshot and timing report) creates an unforgettable VLSI job portfolio piece.',
        experimentTip:
          'Run all 6 stages to completion below—and feel free to click `Reset Project` anytime to replay the countdown!',
      },
    ],
    visualTitle: 'Complete 6-Stage RTL-to-GDSII Virtual Chip Tape-Out',
    visualSteps: [
      {
        title: 'RTL Lint & Verification',
        caption: 'Certifies clean SystemVerilog RTL, zero latches, and 100% functional verification.',
        highlightNode: 0,
      },
      {
        title: 'Logic Synthesis & DFT',
        caption: 'Maps RV32I SoC RTL to standard cells, inserts scan chains, and passes LEC.',
        highlightNode: 1,
      },
      {
        title: 'Floorplan, CTS & Route',
        caption: 'Places SRAM macro and standard cells, builds clock tree, and routes M1–M5.',
        highlightNode: 2,
      },
      {
        title: 'Sign-Off & GDSII Tape-Out',
        caption: 'Signs off STA timing, power, 0 DRC, and CLEAN LVS to release final GDSII!',
        highlightNode: 3,
      },
    ],
    labEngine: 'physical-chip-sim-suite',
    labInstrumentTitle: 'Complete RTL-to-GDSII Virtual Chip Tape-Out Console',
    keyTerms: [
      { term: 'RTL-to-GDSII', meaning: 'Full end-to-end digital chip implementation flow from hardware code to foundry mask polygons.' },
      { term: 'Tape-Out Matrix', meaning: 'Master checklist verifying all functional, timing, power, DFT, DRC, and LVS sign-off gates.' },
      { term: 'Capstone SoC', meaning: 'Complete integrated mini-chip combining processor core, SRAM memory, bus, and peripherals.' },
      { term: 'GDSII Checksum', meaning: 'Cryptographic hash (SHA-256/MD5) verifying zero file corruption during foundry upload.' },
      { term: 'Artifact Handoff', meaning: 'Formal stage-to-stage transfer of verified netlists, constraints, parasitics, and layouts.' },
      { term: 'Mask Release', meaning: 'Final engineering sign-off authorizing the foundry to manufacture lithography photomasks.' },
    ],
    quiz: [
      {
        question: 'In a complete RTL-to-GDSII flow, what is the correct chronological order of these four major stages?',
        options: [
          'GDSII DRC/LVS → RTL Coding → Floorplanning → Logic Synthesis',
          'RTL Verification → Logic Synthesis → Floorplan/Place-and-Route → Final Post-Route STA & DRC/LVS Sign-Off',
          'Place-and-Route → RTL Verification → Synthesis → Spec Writing',
          'Packaging → Logic Synthesis → RTL Simulation → Layout',
        ],
        correctIndex: 1,
        explanation:
          'Clean verified RTL feeds Logic Synthesis, which emits the gate netlist for Floorplan/P&R, followed by post-route extraction, STA, and DRC/LVS sign-off.',
      },
      {
        question: 'Which final geometric file format is released to the semiconductor foundry once all sign-off checks pass?',
        options: [
          'SystemVerilog `.sv` source code',
          'Verified `GDSII` (`.gds`) or `OASIS` (`.oas`) mask layout database',
          'A Makefile script',
          'A VCD waveform file',
        ],
        correctIndex: 1,
        explanation:
          'Foundries manufacture silicon lithography photomasks directly from the signed-off GDSII or OASIS geometric database.',
      },
    ],
  },
];
