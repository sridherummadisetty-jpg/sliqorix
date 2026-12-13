import type { ElecDigitalChapter } from './types.ts';

export const ELEC_DIGITAL_CHAPTERS_15_TO_20: ElecDigitalChapter[] = [
  {
    number: 15,
    code: '15',
    id: 'boolean-algebra-logic-gates',
    title: 'Boolean Algebra and Logic Gates',
    tagline: 'AND, OR, NOT, NAND, NOR, XOR gates, Truth Tables, De Morgan’s Laws, Karnaugh Maps, and why NAND/NOR are universal in CMOS.',
    estimatedMinutes: 8,
    labKind: 'boolean-gate-lab',
    labTitle: 'Interactive Logic Gate, Truth Table & De Morgan Lab',
    labPrompt: 'Choose any logic gate (AND, OR, NAND, NOR, XOR, XNOR) and toggle inputs A & B to inspect live output, highlighted truth-table row, and CMOS transistor count.',
    learningObjectives: [
      'Master all 7 basic logic gates (NOT, AND, OR, NAND, NOR, XOR, XNOR) and their truth tables',
      'Simplify logic expressions using Boolean identities, De Morgan’s Laws, and Karnaugh Maps (K-Maps)',
      'Explain why NAND and NOR are "Universal Gates" and naturally faster/smaller in CMOS than AND/OR',
    ],
    plainEnglishIntro:
      'In 1854, George Boole invented an algebra of True (1) and False (0). Nearly a century later, Claude Shannon proved that electrical switches obey Boole’s exact rules—giving birth to modern digital logic! Every complex processor decision breaks down into tiny logic gates simplified by Boolean algebra.',
    analogyTitle: 'Security Vault Locks',
    analogyBody:
      'An AND gate requires BOTH executives to turn their keys simultaneously. An OR gate opens if EITHER key turns. An XOR gate opens ONLY when the two keys disagree—the exact rule behind binary addition and parity error checking!',
    coreConcepts: [
      {
        title: 'The 7 Logic Gates & Universal NAND / NOR',
        beginnerExplanation:
          'NOT inverts; AND requires all 1s; OR requires any 1; XOR checks "are inputs different?". NAND and NOR invert AND/OR—and remarkably, you can build EVERY other logic gate in existence using ONLY NAND gates (or ONLY NOR gates)!',
        engineeringNote:
          'Because a single CMOS stage naturally inverts, a 2-input NAND takes only 4 transistors (fast!), whereas a 2-input AND takes 6 transistors (NAND + NOT).',
        realWorldExample:
          'RTL synthesis tools automatically map complex Verilog equations into compact CMOS NAND, NOR, and AOI/OAI compound cells to save silicon area and power.',
      },
      {
        title: "De Morgan's Laws: Transforming Gates Effortlessly",
        beginnerExplanation:
          'De Morgan’s two laws let you swap between AND and OR by inverting inputs and outputs: ~(A · B) = ~A + ~B, and ~(A + B) = ~A · ~B ("Break the bar, change the sign").',
        engineeringNote:
          'Bubble-pushing with De Morgan’s Laws turns multi-level AND/OR schematics into pure high-speed NAND/NOR CMOS implementations.',
        realWorldExample:
          'A NAND gate with active-HIGH inputs behaves identically to an OR gate with active-LOW inputs!',
      },
      {
        title: 'Logic Minimization (Boolean Laws & K-Maps)',
        beginnerExplanation:
          'Writing raw truth tables often produces bloated circuits. Boolean algebra (A + A·B = A) and visual Karnaugh Maps (grouping adjacent 1s in powers of 2) delete redundant gates without changing behavior.',
        engineeringNote:
          'Fewer gates means smaller die area, shorter propagation delay, and lower switching power—automated at million-gate scale by Espresso/ABC algorithms inside synthesis tools.',
        realWorldExample:
          'Simplifying a 12-gate alarm logic equation down to 3 NAND gates cuts both power and timing delay by 70%.',
      },
    ],
    keyFormula: {
      equation: 'De Morgan:  ~(A · B) = ~A + ~B    |    ~(A + B) = ~A · ~B',
      name: "De Morgan's Duality Laws",
      meaning: 'Inverting an AND equals OR-ing the inverted inputs—the key to fast CMOS NAND/NOR logic design.',
      variables: [
        { symbol: '·  (AND)', meaning: 'Logical conjunction (1 only if both inputs are 1)' },
        { symbol: '+  (OR)', meaning: 'Logical disjunction (1 if at least one input is 1)' },
        { symbol: '~  (NOT)', meaning: 'Logical inversion / complement' },
      ],
    },
    visualSteps: [
      {
        title: 'Truth Table Defines Exact Behavior',
        narration: 'List every possible 0/1 input combination to specify what a digital block must output.',
        takeaway: 'N inputs require 2^N rows in a complete truth table.',
      },
      {
        title: 'Boolean Simplification Removes Waste',
        narration: 'Apply Boolean identities, De Morgan’s Laws, and K-Map groupings to minimize gate count and depth.',
        takeaway: 'Simpler equations directly shrink chip area, delay, and dynamic power.',
      },
      {
        title: 'Map Cleanly to Fast CMOS NAND / NOR',
        narration: 'Synthesis maps minimized logic onto inverting CMOS NAND/NOR standard cells requiring only 4 transistors per 2-input gate.',
        takeaway: 'Boolean algebra is the mathematical bridge between software intent and silicon transistors.',
      },
    ],
    keyTerms: [
      {
        term: 'Universal Gate (NAND / NOR)',
        simpleMeaning: 'A logic gate capable of constructing any Boolean function (NOT, AND, OR, XOR) using only copies of itself.',
        whereUsed: 'CMOS standard cell libraries and Flash memory architectures.',
      },
      {
        term: "De Morgan's Laws",
        simpleMeaning: 'Equivalence rules showing how NOT distributes across AND and OR by flipping the operator.',
        whereUsed: 'Logic optimization, active-low signaling, and bubble pushing.',
      },
      {
        term: 'Karnaugh Map (K-Map)',
        simpleMeaning: 'A Gray-coded grid of truth-table outputs used to visually group adjacent 1s and derive minimal logic equations.',
        whereUsed: 'Digital logic design and eliminating combinational glitches (hazards).',
      },
    ],
    quiz: [
      {
        question: 'Why do CMOS standard-cell libraries prefer 2-input NAND gates over 2-input AND gates?',
        options: [
          'A CMOS NAND gate needs only 4 transistors and 1 inverting stage, while AND requires 6 transistors (NAND + Inverter)',
          'AND gates cannot handle binary 1s',
          'NAND gates consume zero silicon area',
        ],
        correctIndex: 0,
        explanation: 'CMOS pull-up/pull-down networks naturally invert, making NAND and NOR faster and smaller than non-inverting AND/OR.',
      },
      {
        question: 'By De Morgan’s Law, what is ~(A + B) logically equivalent to?',
        options: ['(~A) · (~B)', '(~A) + (~B)', 'A · B'],
        correctIndex: 0,
        explanation: 'Break the negation bar and flip OR (+) to AND (·): ~(A + B) = (~A) · (~B).',
      },
    ],
  },
  {
    number: 16,
    code: '16',
    id: 'combinational-logic-circuits',
    title: 'Combinational Logic Circuits',
    tagline: 'Memoryless decision and math blocks whose outputs depend ONLY on current inputs: Adders, Multiplexers, Decoders, Encoders, and Comparators.',
    estimatedMinutes: 8,
    labKind: 'comb-mux-adder-lab',
    labTitle: 'Interactive Full Adder & 4:1 Multiplexer Lab',
    labPrompt: 'Switch between a 1-Bit Full Adder (toggle A, B, C_in) and a 4:1 Multiplexer (pick Select S1 S0 & data inputs) to test combinational logic live.',
    learningObjectives: [
      'Define Combinational Logic (no clock, no memory—output is a pure function of present inputs)',
      'Build and explain Half Adders, Full Adders, Ripple-Carry Adders, and fast Carry-Lookahead Adders',
      'Use Multiplexers (MUX), Decoders, Encoders, and Comparators to route data and build ALUs',
    ],
    plainEnglishIntro:
      'Combine individual logic gates together without feedback loops and you get Combinational Logic—the pure thinking muscles of a processor. Change the inputs and the new output appears automatically after a brief gate propagation delay. Multiplexers steer data, Decoders pick memory rows, and Adders perform arithmetic!',
    analogyTitle: 'Railroad Switches & Instant Calculators',
    analogyBody:
      'A Multiplexer is a railroad track switch: flip the Select lever and it immediately routes Track 0, 1, 2, or 3 onto the main line. It does not care which train passed yesterday—only where the levers point right now.',
    coreConcepts: [
      {
        title: 'Half Adder, Full Adder & Multi-Bit ALU Math',
        beginnerExplanation:
          'A Half Adder adds two bits (Sum = A ⊕ B, Carry = A·B). A Full Adder adds three bits (A, B, and Carry-In from the previous column) so you can chain 64 Full Adders side-by-side to add 64-bit numbers!',
        engineeringNote:
          'Ripple-Carry Adders are compact but slow for 64 bits (O(N) carry chain). Real CPUs use Carry-Lookahead or Parallel-Prefix (Kogge-Stone / Brent-Kung) trees for O(log N) speed!',
        realWorldExample:
          'Every single `a + b` instruction in software executes through combinational Full Adders inside the CPU’s ALU.',
      },
      {
        title: 'Multiplexers (MUX) & Demultiplexers',
        beginnerExplanation:
          'An N-to-1 Multiplexer uses log₂(N) Select bits to pick ONE of N data inputs and pass it to the output. Think of it as the hardware version of an `if / else` or `switch / case` statement in code!',
        engineeringNote:
          'Remarkably, any FPGA Lookup Table (LUT) is simply a small SRAM connected to a Multiplexer tree—able to implement ANY combinational Boolean function!',
        realWorldExample:
          'Inside a CPU, MUXes choose whether the ALU receives data from a register, an immediate constant, or a bypassed pipeline result.',
      },
      {
        title: 'Decoders, Priority Encoders & Comparators',
        beginnerExplanation:
          'An N-to-2^N Decoder turns a compact binary address into a single active "one-hot" wire (selecting one specific SRAM row!). A Priority Encoder does the reverse—reporting the highest-priority interrupt line. Comparators check A == B, A > B, or A < B.',
        engineeringNote:
          'Combinational glitches (static hazards) can occur briefly when signals arrive via unequal gate delays—harmless in synchronous designs as long as outputs settle before the clock edge!',
        realWorldExample:
          'A 10-to-1024 row decoder inside an L1 cache activates exactly 1 wordline out of 1,024 memory rows per access.',
      },
    ],
    keyFormula: {
      equation: 'Full Adder:  Sum = A ⊕ B ⊕ C_in    |    C_out = (A·B) + C_in·(A ⊕ B)',
      name: '1-Bit Full Adder Equations',
      meaning: 'Just two XORs, two ANDs, and one OR form the atomic arithmetic unit of every computer on Earth.',
      variables: [
        { symbol: '⊕ (XOR)', meaning: 'Odd-parity sum bit (1 when an odd number of inputs are 1)' },
        { symbol: 'C_in, C_out', meaning: 'Carry coming from the right column and passed to the left column' },
        { symbol: 'MUX', meaning: 'Data selector implementing hardware if/else routing' },
      ],
    },
    visualSteps: [
      {
        title: 'Present Inputs Drive Output Directly',
        narration: 'Combinational circuits contain zero storage elements—outputs depend strictly on current input values.',
        takeaway: 'Every `assign` or `always_comb` block in SystemVerilog builds combinational logic.',
      },
      {
        title: 'Routing with MUXes & Decoders',
        narration: 'Multiplexers select between competing data streams; Decoders activate exact target registers or memory rows.',
        takeaway: 'MUXes are the hardware realization of software conditionals.',
      },
      {
        title: 'Chaining Adders into Fast ALUs',
        narration: 'Connecting Full Adders with fast parallel carry trees produces 64-bit sums in under half a nanosecond.',
        takeaway: 'Critical-path combinational depth directly determines maximum CPU clock speed.',
      },
    ],
    keyTerms: [
      {
        term: 'Combinational Logic',
        simpleMeaning: 'Memoryless digital logic whose outputs depend solely on current inputs after a short propagation delay.',
        whereUsed: 'ALUs, MUXes, decoders, shifters, and comparators.',
      },
      {
        term: 'Multiplexer (MUX)',
        simpleMeaning: 'A digital selector circuit that forwards one of several input signals to a single output based on select bits.',
        whereUsed: 'Datapath routing, FPGA LUTs, and Verilog `case`/`?:` statements.',
      },
      {
        term: 'Full Adder',
        simpleMeaning: 'A combinational block adding two operand bits plus a Carry-In to produce Sum and Carry-Out.',
        whereUsed: 'CPU adders, multipliers, counters, and address generators.',
      },
    ],
    quiz: [
      {
        question: 'In a 1-Bit Full Adder with A = 1, B = 1, and C_in = 1, what are the Sum and Carry-Out (C_out) outputs?',
        options: ['Sum = 1, C_out = 1 (binary 11₂ = 3)', 'Sum = 0, C_out = 1', 'Sum = 1, C_out = 0'],
        correctIndex: 0,
        explanation: '1 + 1 + 1 = 3 decimal, which in binary is 11₂ → Carry-Out = 1 and Sum = 1.',
      },
      {
        question: 'How many Select control bits are required for an 8-to-1 Multiplexer?',
        options: ['3 select bits (since 2³ = 8)', '8 select bits', '2 select bits'],
        correctIndex: 0,
        explanation: '3 binary select wires (S2, S1, S0) uniquely address 2³ = 8 inputs (000 through 111).',
      },
    ],
  },
  {
    number: 17,
    code: '17',
    id: 'sequential-logic-circuits',
    title: 'Sequential Logic Circuits',
    tagline: 'Giving hardware memory: SR Latches, Edge-Triggered D Flip-Flops, Registers, Shift Registers, and Binary Counters.',
    estimatedMinutes: 8,
    labKind: 'seq-dff-counter-lab',
    labTitle: 'Interactive Edge-Triggered D Flip-Flop & 4-Bit Counter',
    labPrompt: 'Toggle data input D and press "Clock Pulse ↑" or "Reset" to observe how a D Flip-Flop captures D strictly on the rising clock edge—and step a live 4-bit counter.',
    learningObjectives: [
      'Explain how cross-coupled feedback creates 1 bit of memory (SR Latch → D Latch → Edge-Triggered D Flip-Flop)',
      'Distinguish Level-Sensitive Latches from Edge-Triggered Flip-Flops—and why synchronous VLSI prefers DFFs',
      'Build multi-bit Registers, Shift Registers, and Synchronous Counters from D Flip-Flops',
    ],
    plainEnglishIntro:
      'Combinational logic can add numbers, but it has amnesia—remove the inputs and the answer vanishes immediately! Sequential logic adds MEMORY by feeding outputs back through controlled storage elements called Flip-Flops, allowing hardware to remember state, count clock cycles, store variables, and execute step-by-step programs.',
    analogyTitle: 'Camera Shutter Snapshot',
    analogyBody:
      'A level-sensitive Latch is like an open window—while open, you see every passing blur. An edge-triggered D Flip-Flop is like a crisp camera shutter: it ignores everything changing on D until the exact instant the Clock rises (↑), snapping one frozen photograph and holding it steady until the next tick!',
    coreConcepts: [
      {
        title: 'From Cross-Coupled Latch to Master-Slave D Flip-Flop',
        beginnerExplanation:
          'Wiring two inverters or NAND gates in a loop locks a 0 or 1 in place forever while powered (a Latch). Cascading two back-to-back D Latches driven by opposite clock phases creates a Positive-Edge-Triggered D Flip-Flop (DFF).',
        engineeringNote:
          'An edge-triggered DFF prevents "race-through" bugs where fast signals shoot through multiple stages during a single clock pulse.',
        realWorldExample:
          'A modern CPU core contains hundreds of thousands of D Flip-Flops holding pipeline registers, program counters, and control flags.',
      },
      {
        title: 'Registers & Shift Registers',
        beginnerExplanation:
          'Place 32 D Flip-Flops sharing one common Clock side-by-side and you have a 32-bit Register holding one processor word. Wire each Q output into the next D input and you get a Shift Register—converting serial wire data into parallel bytes!',
        engineeringNote:
          'Scan-chain DFT (Design for Testability) temporarily links ALL flip-flops on a chip into giant shift registers during factory testing so testers can inspect internal chip state!',
        realWorldExample:
          'SPI, UART, and USB serializers all rely on shift registers to send parallel bytes down a single wire one bit per clock.',
      },
      {
        title: 'Synchronous Counters & Reset Strategy',
        beginnerExplanation:
          'Feed a register’s output through a `+1` adder back to its own D input: every rising clock edge increments the stored count cleanly (0, 1, 2, 3…). Adding a Reset pin forces the register to a known clean 0 at power-up.',
        engineeringNote:
          'Synchronous counters clock every flip-flop simultaneously (avoiding cumulative ripple-counter delay), making timing closure clean and predictable.',
        realWorldExample:
          'CPU Program Counters (PC), hardware watchdog timers, and PWM motor controllers are all synchronous counters.',
      },
    ],
    keyFormula: {
      equation: 'Q_next = D   (sampled strictly on Rising Clock Edge ↑)   |   Reset → Q = 0',
      name: 'Edge-Triggered D Flip-Flop Characteristic',
      meaning: 'Holds Q rock-steady between clock ticks, updating cleanly only at the rising clock edge.',
      variables: [
        { symbol: 'D', meaning: 'Next-state data input prepared by combinational logic' },
        { symbol: 'CLK ↑', meaning: 'Rising clock edge triggering snapshot capture' },
        { symbol: 'Q', meaning: 'Stored current-state output bit' },
      ],
    },
    visualSteps: [
      {
        title: 'D Changes While Clock Is Steady',
        narration: 'Combinational logic computes the next bit on D, while Q stays rock-steady and completely unaffected.',
        takeaway: 'Isolating outputs from inputs between edges eliminates chaotic feedback races.',
      },
      {
        title: 'Rising Clock Edge (↑) Captures D',
        narration: 'At the exact moment CLK transitions 0 → 1, the flip-flop samples D and updates Q after a tiny t_cq delay.',
        takeaway: 'Every `always_ff @(posedge clk)` in SystemVerilog synthesizes directly into D Flip-Flops.',
      },
      {
        title: 'Registers, Counters & Pipelines Scale Up',
        narration: 'Grouping flip-flops with shared clocks builds registers, synchronous counters, and multi-GHz CPU pipelines.',
        takeaway: 'Sequential state + combinational logic = complete digital computing.',
      },
    ],
    keyTerms: [
      {
        term: 'D Flip-Flop (DFF)',
        simpleMeaning: 'A 1-bit clocked memory cell that captures its D input strictly on a clock edge and holds it on Q.',
        whereUsed: 'Registers, pipelines, counters, FSMs, and DFT scan chains.',
      },
      {
        term: 'Latch vs. Flip-Flop',
        simpleMeaning: 'A Latch is transparent whenever Enable is high (level-sensitive); a Flip-Flop captures only at an exact clock transition (edge-triggered).',
        whereUsed: 'RTL coding guidelines (avoiding unintended latches!) and synchronous design.',
      },
      {
        term: 'Synchronous Counter',
        simpleMeaning: 'A register + incrementer where all flip-flops share one common clock to count cleanly without ripple lag.',
        whereUsed: 'Timers, address generators, and CPU program counters.',
      },
    ],
    quiz: [
      {
        question: 'When does a positive-edge-triggered D Flip-Flop update its output Q to match its input D?',
        options: [
          'Only at the rising edge (0 → 1 transition) of the Clock signal',
          'Continuously anytime D changes, even when Clock is low',
          'Only when power is turned off',
        ],
        correctIndex: 0,
        explanation: 'Edge-triggered flip-flops ignore changes on D between ticks and sample strictly at the rising clock edge.',
      },
      {
        question: 'How do hardware engineers build a 32-bit processor Register from basic sequential elements?',
        options: [
          'Place 32 D Flip-Flops in parallel sharing the same Clock and Reset signals',
          'Connect 32 resistors in series',
          'Use a single OR gate with 32 inputs',
        ],
        correctIndex: 0,
        explanation: '32 edge-triggered D Flip-Flops clocked together capture and store a full 32-bit word synchronously.',
      },
    ],
  },
  {
    number: 18,
    code: '18',
    id: 'clock-timing-digital-signal',
    title: 'Clock, Timing and Digital Signal Analysis',
    tagline: 'The heartbeat of synchronous chips: Clock Period, Duty Cycle, Setup Time, Hold Time, Skew, Jitter, Slack, and Metastability.',
    estimatedMinutes: 9,
    labKind: 'clock-timing-lab',
    labTitle: 'Interactive Setup/Hold Timing & F_max Signoff Calculator',
    labPrompt: 'Adjust Clock Period (T_clk), Combinational Delay (T_comb), Flip-Flop T_cq, Setup/Hold, and Clock Skew to verify Setup Slack, Hold Slack, and F_max!',
    learningObjectives: [
      'Define Propagation Delay (t_pd), Setup Time (t_setup), Hold Time (t_hold), Clock Skew, and Jitter',
      'Compute Setup Slack, Hold Slack, and Maximum Clock Frequency (F_max = 1 / T_min)',
      'Explain Metastability at asynchronous clock boundaries and how 2-FF Synchronizers tame it',
    ],
    plainEnglishIntro:
      'In a synchronous microchip, billions of flip-flops march to one metronome: the Clock. Every single computation between two flip-flops must finish neither TOO LATE (Setup violation) nor TOO EARLY (Hold violation). Mastering Setup and Hold timing is the single most valuable skill for acing VLSI interviews and closing timing on real chips!',
    analogyTitle: 'Baton Pass in a Relay Race',
    analogyBody:
      'A flip-flop capturing data on a clock edge is like a camera snapping a runner crossing the finish line. The runner (data) must arrive slightly BEFORE the shutter clicks (Setup Time) and stay still slightly AFTER the shutter clicks (Hold Time)—otherwise the photo blurs into an unpredictable in-between state (Metastability)!',
    coreConcepts: [
      {
        title: 'Setup Time Constraint (Don’t Arrive Too Late!)',
        beginnerExplanation:
          'Data launched from FF1 takes t_cq + t_comb to reach FF2, and must arrive at least t_setup BEFORE the next clock edge. Setup Slack = (T_clk + T_skew) − (t_cq + t_comb + t_setup). Positive slack = PASS!',
        engineeringNote:
          'Setup violations limit your maximum clock frequency (F_max). If silicon has a setup failure, slowing the clock down can recover it—unlike Hold failures!',
        realWorldExample:
          'Pipelining inserts an extra register in the middle of a slow combinational path to cut t_comb in half and double F_max.',
      },
      {
        title: 'Hold Time Constraint (Don’t Change Too Fast!)',
        beginnerExplanation:
          'Right AFTER a clock edge, FF2 needs the OLD data held steady for t_hold. If a super-short path launches new data too fast (t_cq_min + t_comb_min < t_hold + T_skew), it overwrites FF2 prematurely—a Hold violation!',
        engineeringNote:
          'Notice T_clk is NOT in the Hold equation! A Hold violation breaks the chip at ANY clock speed (even 1 Hz)—which is why Hold signoff is non-negotiable before tapeout.',
        realWorldExample:
          'Physical design tools insert tiny delay buffers on ultra-short shift-register paths specifically to fix Hold violations.',
      },
      {
        title: 'Clock Skew, Jitter & Metastability (CDC)',
        beginnerExplanation:
          'Skew is the tiny spatial arrival difference of the clock between FF1 and FF2; Jitter is cycle-to-cycle clock wobble. When an external asynchronous button or another clock domain violates Setup/Hold, a flip-flop can balance briefly on a knife-edge (Metastability)!',
        engineeringNote:
          'Clock Domain Crossing (CDC) signals pass through a 2-Flip-Flop Synchronizer (or Async FIFO for buses) so any metastability resolves to clean 0 or 1 with MTBF > thousands of years.',
        realWorldExample:
          'Clock Tree Synthesis (CTS) builds balanced H-trees across the entire die to keep clock skew below ~20 picoseconds.',
      },
    ],
    keyFormula: {
      equation: 'Setup: T_clk + T_skew ≥ t_cq + t_comb + t_setup   |   Hold: t_cq + t_comb ≥ t_hold + T_skew',
      name: 'The Two Golden Laws of Synchronous VLSI Timing',
      meaning: 'Setup sets maximum clock speed (F_max); Hold is independent of clock frequency and fatal if violated.',
      variables: [
        { symbol: 't_cq, t_comb', meaning: 'Launch flip-flop clock-to-Q delay and combinational logic delay' },
        { symbol: 't_setup, t_hold', meaning: 'Required stable window before and after the capture clock edge' },
        { symbol: 'T_skew', meaning: 'Capture clock arrival minus Launch clock arrival (t_clk2 − t_clk1)' },
      ],
    },
    visualSteps: [
      {
        title: 'Launch Edge Fires New Data',
        narration: 'FF1 clocks out new data after t_cq, which ripples through combinational logic over t_comb.',
        takeaway: 'Every register-to-register path has both a slowest (max) and fastest (min) delay.',
      },
      {
        title: 'Setup & Hold Window Around Capture Edge',
        narration: 'Data must settle t_setup before Capture CLK ↑ and hold steady t_hold after Capture CLK ↑.',
        takeaway: 'Positive Setup Slack & Hold Slack across all PVT corners = Timing Closure!',
      },
      {
        title: 'Taming Asynchronous Crossings (2-FF Sync)',
        narration: 'Asynchronous signals entering a clock domain pass through two back-to-back flip-flops to eliminate metastability failures.',
        takeaway: 'Clean timing analysis separates working silicon from dead silicon.',
      },
    ],
    keyTerms: [
      {
        term: 'Setup & Hold Time',
        simpleMeaning: 'The mandatory quiet window immediately before (Setup) and after (Hold) a clock edge where input D must not change.',
        whereUsed: 'Static Timing Analysis (STA), FPGA constraints (SDC), and ASIC signoff.',
      },
      {
        term: 'Timing Slack',
        simpleMeaning: 'Required arrival time minus actual arrival time (for Setup). Positive slack means timing passes with margin.',
        whereUsed: 'PrimeTime / Tempus timing reports and optimization.',
      },
      {
        term: 'Metastability',
        simpleMeaning: 'An unstable, mid-voltage flip-flop state caused by violating Setup/Hold, taking unpredictable time to settle to 0 or 1.',
        whereUsed: 'Clock Domain Crossing (CDC) verification and synchronizer design.',
      },
    ],
    quiz: [
      {
        question: 'A register-to-register path has t_cq = 100 ps, t_comb = 700 ps, t_setup = 50 ps, and zero skew. What is the minimum clock period (T_min) and maximum frequency (F_max)?',
        options: ['T_min = 850 ps → F_max ≈ 1.18 GHz', 'T_min = 700 ps → F_max ≈ 1.43 GHz', 'T_min = 150 ps → F_max ≈ 6.67 GHz'],
        correctIndex: 0,
        explanation: 'T_min = t_cq + t_comb + t_setup = 100 + 700 + 50 = 850 ps; F_max = 1 / (850 × 10⁻¹² s) ≈ 1.18 GHz.',
      },
      {
        question: 'Why is a Hold-time violation generally considered even more fatal on fabricated silicon than a minor Setup violation?',
        options: [
          'Hold timing does NOT depend on clock period—so you cannot fix a Hold bug in the lab by simply lowering the clock frequency',
          'Hold violations only happen in analog audio circuits',
          'Hold violations double battery life',
        ],
        correctIndex: 0,
        explanation: 'Setup fails when T_clk is too short (lowering frequency buys time), whereas Hold happens on the SAME clock edge regardless of frequency.',
      },
    ],
  },
  {
    number: 19,
    code: '19',
    id: 'fsm-digital-system-design',
    title: 'Finite State Machines and Digital System Design',
    tagline: 'Designing intelligent hardware controllers: State Diagrams, Moore vs. Mealy FSMs, One-Hot vs. Binary Encoding, and Datapath + Control separation.',
    estimatedMinutes: 8,
    labKind: 'fsm-controller-lab',
    labTitle: 'Interactive Smart Controller Finite State Machine (FSM) Lab',
    labPrompt: 'Toggle the input sensor and click "Step Clock ↑" to drive a live 4-state hardware FSM, watch state transitions light up, and compare Moore vs. Mealy outputs.',
    learningObjectives: [
      'Architect any Finite State Machine from three classic blocks: State Register, Next-State Logic, and Output Logic',
      'Compare Moore FSMs (outputs depend only on State) vs. Mealy FSMs (outputs depend on State + Input)',
      'Structure complex digital hardware cleanly into a Datapath (ALUs/Registers) orchestrated by a Control FSM',
    ],
    plainEnglishIntro:
      'Flip-flops remember bits, and combinational logic makes decisions—put them together in a structured loop and you get a Finite State Machine (FSM): the brain that sequences every protocol, traffic light, memory controller, PCIe link, and CPU instruction pipeline on Earth!',
    analogyTitle: 'A Vending Machine’s Checklist',
    analogyBody:
      'A vending machine moves cleanly through a finite set of states: IDLE → WAIT_COINS → DISPENSE → RETURN_CHANGE. Its next step depends strictly on its CURRENT state plus whatever button or coin arrives next—and it never invents an illegal state.',
    coreConcepts: [
      {
        title: 'The 3-Block Hardware FSM Architecture',
        beginnerExplanation:
          'Every synchronous FSM contains exactly three clean pieces: (1) a State Register (flip-flops storing `current_state`), (2) Next-State combinational logic deciding `next_state`, and (3) Output logic generating control signals.',
        engineeringNote:
          'Writing clean 2-always or 3-always SystemVerilog FSMs (`always_ff` for state, `always_comb` for next-state/outputs) ensures bug-free synthesis with zero inferred latches.',
        realWorldExample:
          'An AXI4 bus handshaking controller, SPI master, and DDR5 memory scheduler are all implemented as synchronous FSMs.',
      },
      {
        title: 'Moore vs. Mealy State Machines',
        beginnerExplanation:
          'In a Moore FSM, outputs depend ONLY on the current state—making outputs glitch-free and synchronized cleanly to the clock. In a Mealy FSM, outputs depend on current state AND current input—responding 1 clock cycle faster with fewer states, though sensitive to input glitches.',
        engineeringNote:
          'Safety-critical chip interfaces often register Mealy outputs or use Moore outputs to avoid long combinational paths crossing module boundaries.',
        realWorldExample:
          'A serial bit-sequence detector ("1011") uses 4 states as a Mealy FSM vs. 5 states as a Moore FSM.',
      },
      {
        title: 'Binary vs. One-Hot Encoding & Datapath + Control',
        beginnerExplanation:
          'Binary encoding packs 8 states into just 3 flip-flops (000–111), saving area. One-Hot encoding gives each state its own flip-flop (00000001 → 00000010…), making decoding ultra-fast in FPGAs! Large chips split cleanly into a Datapath (heavy math) directed by a Control FSM.',
        engineeringNote:
          'Always define a `default: next_state = IDLE;` recovery branch so cosmic-ray single-event upsets can never trap an FSM in an unreachable state.',
        realWorldExample:
          'A hardware JPEG encoder or AI matrix accelerator uses a lightweight Control FSM to step DMA engines, SRAM buffers, and MAC datapaths in perfect lockstep.',
      },
    ],
    keyFormula: {
      equation: 'Moore: Output = f(State)    |    Mealy: Output = f(State, Input)',
      name: 'Moore vs. Mealy FSM Output Dependence',
      meaning: 'Moore prioritizes clean glitch-free timing; Mealy prioritizes faster 0-cycle input response and fewer states.',
      variables: [
        { symbol: 'State Reg', meaning: 'Flip-flops holding current_state (binary, Gray, or one-hot)' },
        { symbol: 'Datapath', meaning: 'Registers, MUXes, and ALUs that transform multi-bit data' },
        { symbol: 'Controller', meaning: 'FSM issuing select/enable signals to orchestrate the Datapath' },
      ],
    },
    visualSteps: [
      {
        title: 'State Register Holds Present Condition',
        narration: 'On Reset, the State Register initializes cleanly to IDLE, broadcasting the active state to the circuit.',
        takeaway: 'Every FSM has a finite, well-defined set of legal states.',
      },
      {
        title: 'Next-State Logic Evaluates Inputs',
        narration: 'Combinational logic inspects current_state + live inputs to compute next_state before the next rising clock edge.',
        takeaway: 'Clean state diagrams translate line-for-line into synthesizable Verilog/SystemVerilog.',
      },
      {
        title: 'Controller Orchestrates the Datapath',
        narration: 'FSM outputs toggle ALU opcodes, MUX selects, and register write-enables cycle by cycle to execute complex algorithms in hardware.',
        takeaway: 'Datapath + Control FSM is the universal blueprint of digital system design.',
      },
    ],
    keyTerms: [
      {
        term: 'Finite State Machine (FSM)',
        simpleMeaning: 'A sequential hardware controller that transitions between a finite set of states on each clock edge based on inputs.',
        whereUsed: 'Protocol controllers, CPU control units, arbiters, and accelerators.',
      },
      {
        term: 'Moore vs. Mealy',
        simpleMeaning: 'Moore outputs depend solely on current state (cleaner timing); Mealy outputs depend on both current state and live inputs (faster response).',
        whereUsed: 'Digital RTL design and sequence detectors.',
      },
      {
        term: 'One-Hot Encoding',
        simpleMeaning: 'Representing N states with N flip-flops where exactly one bit is 1 at any time—yielding ultra-fast state decoding.',
        whereUsed: 'High-speed FPGA controllers and latency-critical ASIC FSMs.',
      },
    ],
    quiz: [
      {
        question: 'What is the core difference between a Moore FSM and a Mealy FSM?',
        options: [
          'Moore outputs depend only on the current state, whereas Mealy outputs depend on both the current state AND current inputs',
          'Moore machines do not use a clock signal',
          'Mealy machines cannot use flip-flops',
        ],
        correctIndex: 0,
        explanation: 'Moore outputs change strictly on clock edges (state changes); Mealy outputs can react immediately to input changes within the same cycle.',
      },
      {
        question: 'How many flip-flops are used to encode an 8-state FSM using Binary encoding vs. One-Hot encoding?',
        options: [
          '3 flip-flops (Binary) vs. 8 flip-flops (One-Hot)',
          '8 flip-flops (Binary) vs. 3 flip-flops (One-Hot)',
          '16 flip-flops for both',
        ],
        correctIndex: 0,
        explanation: 'Binary needs ⌈log₂(8)⌉ = 3 flip-flops; One-Hot assigns 1 dedicated flip-flop per state (8 flip-flops).',
      },
    ],
  },
  {
    number: 20,
    code: '20',
    id: 'digital-systems-vlsi-applications',
    title: 'Introduction to Digital Systems and VLSI Applications',
    tagline: 'Bringing all 20 chapters together: how circuits, logic gates, FSMs, SRAM, and RTL synthesis scale into CPUs, GPUs, FPGAs, and complete SoCs.',
    estimatedMinutes: 8,
    labKind: 'digital-to-vlsi-lab',
    labTitle: 'RTL Digital System to Silicon SoC Architecture Explorer',
    labPrompt: 'Step through the five layers connecting an electrical circuit and Boolean gate all the way up to a packaged VLSI System-on-Chip.',
    learningObjectives: [
      'Connect every electrical & digital concept (RC delay, CMOS gates, Adders, DFFs, STA, FSMs) to real VLSI chips',
      'Compare architectural building blocks inside an SoC: CPU cores, AI/GPU accelerators, On-Chip SRAM, Interconnect Bus, and Analog I/O',
      'Understand how RTL descriptions synthesize directly into millions of verified standard cells on silicon',
    ],
    plainEnglishIntro:
      'Congratulations—you have climbed the entire ladder from Ohm’s Law and RC circuits through Boolean gates, Flip-Flops, Timing Analysis, and Finite State Machines! Now see how all those building blocks assemble into real-world VLSI applications: smartphone SoCs, datacenter AI accelerators, automotive microcontrollers, and reconfigurable FPGAs.',
    analogyTitle: 'From Single Bricks to a Smart Metropolis',
    analogyBody:
      'Transistors and RC laws are the raw bricks and physics of concrete. Logic gates and flip-flops are rooms. ALUs, SRAM arrays, and FSMs are specialized buildings—and a modern VLSI System-on-Chip is an entire self-contained metropolis wired with multi-layer copper highways and synchronized to gigahertz clocks!',
    coreConcepts: [
      {
        title: 'Inside a Modern System-on-Chip (SoC)',
        beginnerExplanation:
          'A single SoC combines general-purpose CPU cores (running OS/apps), massively parallel GPU/NPU arrays (running graphics & AI matrices), fast on-chip SRAM caches, an AXI/NoC highway connecting them, and analog PLL/SerDes/ADC peripherals.',
        engineeringNote:
          'In modern AI and mobile SoCs, on-chip SRAM memory often occupies 40–60% of total silicon area, making 6T SRAM cell stability a top electrical priority.',
        realWorldExample:
          'Your phone’s main chip replaces what used to require an entire desk-sized room of separate circuit boards.',
      },
      {
        title: 'From Digital Equations to Silicon Standard Cells',
        beginnerExplanation:
          'Engineers describe datapaths and FSMs in Verilog/SystemVerilog (RTL). Synthesis tools automatically map that code onto pre-designed CMOS NAND, NOR, MUX, and DFF standard cells—then Place-and-Route wires them while verifying Setup/Hold timing and IR drop!',
        engineeringNote:
          'Every constraint you learned—RC interconnect delay, Setup/Hold slack, clock skew, C·V²·f dynamic power, and ESD I/O clamps—must pass simultaneously for tapeout signoff.',
        realWorldExample:
          'A single 50-line SystemVerilog FSM + ALU block can synthesize into 2,500 CMOS gates placed across a 40 μm × 40 μm silicon patch.',
      },
      {
        title: 'ASIC vs. FPGA vs. Embedded MCU Applications',
        beginnerExplanation:
          'Need ultra-high volume & best efficiency (phones, AI GPUs)? Build a custom ASIC. Need instant hardware reconfigurability & low upfront cost (5G prototypes, aerospace)? Program an FPGA. Need low-cost smart control (appliances, EVs)? Use an embedded MCU.',
        engineeringNote:
          'All three platforms rely on the EXACT same digital electronics foundation: Boolean logic, synchronous timing, FSMs, and clean power/signal integrity.',
        realWorldExample:
          'Now that you understand Electrical + Semiconductor + Digital fundamentals, you are completely ready for the full end-to-end VLSI Journey!',
      },
    ],
    keyFormula: {
      equation: 'Circuits (R,C,V,I) → Gates & DFFs → FSM + Datapath (RTL) → Placed & Timed Silicon SoC',
      name: 'The Complete Digital-to-VLSI Abstraction Stack',
      meaning: 'Every level of VLSI design builds cleanly atop the electrical and digital foundations mastered across Chapters 01–20.',
      variables: [
        { symbol: 'RTL', meaning: 'Register-Transfer Level description of combinational logic + flip-flops' },
        { symbol: 'Standard Cell', meaning: 'Pre-verified CMOS layout of NAND, NOR, MUX, Adder, and DFF gates' },
        { symbol: 'SoC', meaning: 'Complete digital + memory + analog system integrated on one die' },
      ],
    },
    visualSteps: [
      {
        title: 'Electrical & Transistor Layer',
        narration: 'Ohm’s Law, RC wire delay, clean V_DD power grids, and CMOS switches provide fast, noise-immune 0/1 rails.',
        takeaway: 'Physical circuit health underpins every digital abstraction above it.',
      },
      {
        title: 'Digital Logic & RTL Architecture',
        narration: 'Adders, MUXes, D Flip-Flops, and Control FSMs express complete CPUs, DSPs, and AI accelerators in synthesizable RTL.',
        takeaway: 'Synchronous timing closure (Setup/Hold) guarantees bug-free gigahertz execution.',
      },
      {
        title: 'Full Silicon SoC Applications',
        narration: 'Billions of placed standard cells, SRAM caches, and analog interfaces power smartphones, EVs, 5G, and AI datacenters.',
        takeaway: 'You now hold the complete Electrical & Digital toolkit needed for professional VLSI engineering!',
      },
    ],
    keyTerms: [
      {
        term: 'Register-Transfer Level (RTL)',
        simpleMeaning: 'The hardware design abstraction describing how data flows through combinational logic between clocked registers.',
        whereUsed: 'Verilog, SystemVerilog, and VHDL chip design.',
      },
      {
        term: 'Standard Cell Library',
        simpleMeaning: 'A foundry-characterized catalog of layout-ready CMOS logic gates and flip-flops with exact timing and power tables.',
        whereUsed: 'Automated ASIC synthesis and Place-and-Route.',
      },
      {
        term: 'System-on-Chip (SoC)',
        simpleMeaning: 'An integrated circuit combining processors, accelerators, memory, buses, and analog I/O onto a single piece of silicon.',
        whereUsed: 'Smartphones, autonomous vehicles, IoT, and AI servers.',
      },
    ],
    quiz: [
      {
        question: 'What does an RTL Synthesis tool actually produce from Verilog/SystemVerilog code describing an FSM and Adder?',
        options: [
          'A gate-level netlist wired together from foundry CMOS standard cells (NAND, NOR, MUX, DFF) meeting timing and power targets',
          'A Python web server',
          'An analog transformer coil',
        ],
        correctIndex: 0,
        explanation: 'Synthesis translates behavioral RTL into an optimized netlist of physical standard-cell logic gates and flip-flops.',
      },
      {
        question: 'Which statement best describes how Electrical & Digital Fundamentals unite in real VLSI signoff?',
        options: [
          'Every digital SoC must simultaneously pass logical functionality, synchronous Setup/Hold timing, RC wire delay, and electrical IR-drop checks',
          'Digital chips ignore RC delay and power supply voltage completely',
          'Analog blocks like PLLs and ESD diodes are never used inside digital SoCs',
        ],
        correctIndex: 0,
        explanation: 'Successful silicon tapeout demands logical correctness, clean synchronous timing, and sound electrical/physical integrity together.',
      },
    ],
  },
];
