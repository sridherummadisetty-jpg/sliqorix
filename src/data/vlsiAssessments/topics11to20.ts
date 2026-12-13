import type { VlsiAssessmentTopic } from './types.ts';

export const VLSI_ASSESSMENTS_11_TO_20: VlsiAssessmentTopic[] = [
  {
    id: 'formal-sva-coverage-assessments',
    number: 11,
    code: '11',
    sectionId: 'domain-specific-assessments',
    title: 'Formal Verification, Assertions and Coverage Assessments',
    tagline: 'Prove mastery of SVA temporal operators, formal proofs vs bounded proofs, LEC, and coverage closure.',
    estimatedMinutes: 18,
    passThresholdPct: 75,
    plainEnglishIntro:
      'Formal verification mathematically proves properties across ALL possible input sequences—catching deep 1-in-a-billion deadlock or security bugs that random simulation might miss forever. This assessment tests SystemVerilog Assertion syntax (`|->`, `|=>`, `##[1:3]`, `$past`), formal `assume/assert/cover` semantics, Logic Equivalence Checking (LEC), and functional coverage closure.',
    analogyTitle: 'Mathematical Proof vs Testing a Few Examples',
    analogyBody:
      'Testing a bridge with 100 trucks is Simulation; solving the structural equations for EVERY possible truck weight and wind direction simultaneously is Formal Verification.',
    learningObjectives: [
      'Write and evaluate concurrent SVA properties using `|->`, `|=>`, `##N`, `$rose`, `$stable`, and `$past`.',
      'Distinguish Formal `assert`, `assume`, and `cover` statements and avoid over-constraining vacuous proofs.',
      'Explain how Logic Equivalence Checking (LEC) mathematically verifies RTL vs synthesized netlists.',
    ],
    testedCompetencies: [
      'Concurrent SVA temporal operators & vacuity',
      'Formal proof vs bounded proof vs counterexample (CEX)',
      'Code coverage vs Functional coverage closure',
    ],
    evaluationFormats: [
      'SVA waveform pass/fail evaluation questions',
      'Formal assumption & over-constraint traps',
      'Coverage-hole triage scenarios',
    ],
    commonPitfalls: [
      'Confusing overlapping `|->` (same clock cycle) with non-overlapping `|=>` (next clock cycle)',
      'Writing overly tight `assume` constraints that make an `assert` pass vacuously while hiding real RTL bugs',
      'Treating a bounded proof (e.g., depth 20 cycles) as an unbounded mathematical proof',
    ],
    samplePromptLabel: 'SVA & Formal Semantics Check',
    samplePromptTitle: 'High-Frequency SVA Temporal Operators in Exams',
    samplePromptContent: `a |-> b         : If 'a' is true at cycle T, 'b' must be true at SAME cycle T.
a |=> b         : If 'a' is true at cycle T, 'b' must be true at NEXT cycle T+1 (== a |-> ##1 b).
req |-> ##[1:4] ack : After 'req', 'ack' must assert within 1 to 4 clock cycles.
$past(sig, 2)   : Returns value of 'sig' from 2 clock edges earlier.
cover property  : Proves a scenario IS reachable (detects over-constrained formal setups!).`,
    coreConcepts: [
      {
        title: 'Vacuous Passes & `cover` Sanity Checks',
        beginnerExplanation:
          'If an assertion’s left-hand trigger (`req`) never happens, `req |=> ack` technically "passes" without ever testing `ack`!',
        examFocus: 'Always pair formal `assert` properties with `cover` properties to prove the trigger is genuinely reachable.',
        commonTrap: 'Celebrating 100% passing assertions when a buggy `assume` blocked `req` from ever going high.',
      },
      {
        title: 'Formal Counterexamples (CEX)',
        beginnerExplanation:
          'When a formal solver disproves an assertion, it automatically outputs the shortest possible waveform (CEX) showing how to trigger the bug.',
        examFocus: 'Formal excels on arbiters, FIFOs, FSMs, and bus bridges where state-space exploration stays tractable.',
        commonTrap: 'Running unbounded formal on a 64-bit multiplier without abstraction (state-space explosion).',
      },
      {
        title: 'Formal Equivalence Checking (LEC)',
        beginnerExplanation:
          'LEC compares two designs (e.g., RTL vs post-synthesis gate netlist) at every flip-flop boundary to prove bit-exact mathematical equivalence.',
        examFocus: 'LEC runs in minutes without needing a single test vector—mandatory after synthesis and every ECO.',
        commonTrap: 'Assuming simulation alone is enough after logic synthesis.',
      },
    ],
    visualTitle: 'Formal Property & Coverage Closure Workflow',
    visualSteps: [
      { title: 'Constrain Env (`assume`)', caption: 'Model legal interface inputs without accidentally blocking valid corners.', highlightNode: 0 },
      { title: 'Check Reach (`cover`)', caption: 'Verify every key antecedent and state is mathematically reachable.', highlightNode: 1 },
      { title: 'Prove Safety (`assert`)', caption: 'Run formal solver to prove invariants or generate minimal CEX waveforms.', highlightNode: 2 },
      { title: 'Close Coverage & LEC', caption: 'Verify RTL-to-netlist equivalence and close remaining simulation coverage holes.', highlightNode: 3 },
    ],
    toolKind: 'concept-challenge',
    toolTitle: 'SVA Temporal Operator & Vacuity Quick Challenge',
    keyTerms: [
      { term: 'Vacuous Pass', meaning: 'Assertion pass where the antecedent never triggered, providing zero verification value.' },
      { term: 'CEX (Counterexample)', meaning: 'Shortest failing input trace automatically generated by a formal tool when an assertion fails.' },
      { term: 'LEC', meaning: 'Logic Equivalence Checking—formally proving RTL and synthesized gate netlists are functionally identical.' },
      { term: 'Bounded Proof', meaning: 'Formal verification guarantee proven only up to N clock cycles from reset.' },
    ],
    examQuestions: [
      {
        question: 'In SystemVerilog Assertions, what is the exact difference between `a |-> b` and `a |=> b`?',
        options: [
          'They are identical',
          '`|->` checks `b` in the SAME clock cycle as `a`; `|=>` checks `b` on the NEXT clock cycle (`##1`)',
          '`|=>` only works in combinational blocks',
          '`|->` ignores reset',
        ],
        correctIndex: 1,
        explanation: 'Overlapping implication `|->` evaluates immediately at cycle T; non-overlapping `|=>` advances by 1 clock cycle.',
        difficulty: 'Beginner',
      },
      {
        question: 'Why must formal engineers pair `assert property` checks with `cover property` checks?',
        options: [
          'To make synthesis faster',
          'To confirm the environment `assume` constraints are not over-constraining the DUT and causing vacuous passes',
          'Because `assert` cannot read clock signals',
          'To disable counterexamples',
        ],
        correctIndex: 1,
        explanation: 'If a `cover` on the antecedent is unreachable, every assertion using that antecedent is passing vacuously.',
        difficulty: 'Intermediate',
      },
      {
        question: 'How does Formal Logic Equivalence Checking (LEC) verify a synthesized gate-level netlist against RTL?',
        options: [
          'By running 10 random simulation vectors',
          'By mapping flip-flop key points and mathematically proving identical Boolean cones across all possible inputs',
          'By measuring silicon die temperature',
          'By inspecting GDSII metal spacing',
        ],
        correctIndex: 1,
        explanation: 'LEC matches state elements (key points) and formally proves the combinational logic feeding every register and output is identical.',
        difficulty: 'Intermediate',
      },
      {
        question: 'Which SVA expression asserts that `gnt` must assert between 1 and 3 cycles after a rising edge of `req`?',
        options: [
          '$rose(req) |-> ##[1:3] gnt',
          'req |=> gnt',
          '$fell(req) |-> gnt',
          'req ##0 gnt',
        ],
        correctIndex: 0,
        explanation: '`$rose(req) |-> ##[1:3] gnt` triggers on the 0→1 edge of `req` and requires `gnt` within 1 to 3 cycles.',
        difficulty: 'Intermediate',
      },
    ],
  },
  {
    id: 'cdc-rdc-lowpower-assessments',
    number: 12,
    code: '12',
    sectionId: 'domain-specific-assessments',
    title: 'CDC, RDC and Low-Power Design Assessments',
    tagline: 'Master metastability, MTBF, multi-bit CDC (Gray FIFO / Mux-Sync), Reset Domain Crossings, and UPF low power.',
    estimatedMinutes: 19,
    passThresholdPct: 75,
    plainEnglishIntro:
      'Modern SoCs contain dozens of independent clock domains, reset islands, and switchable power domains—making CDC, RDC, and Low-Power bugs some of the deadliest silicon killers because standard RTL simulation cannot see metastability or power-rail corruption! This assessment tests 2-FF synchronizers, multi-bit CDC, reconvergence, RDC glitches, clock gating, and UPF isolation/retention cells.',
    analogyTitle: 'Airlocks Between Pressurized Spacecraft Modules',
    analogyBody:
      'Moving data across asynchronous clocks or powered-off islands without proper synchronizers and isolation cells is like opening a spacecraft hatch without an airlock—corrupting every downstream register with unpredictable X values.',
    learningObjectives: [
      'Select the exact safe synchronizer for 1-bit levels, 1-bit fast-to-slow pulses, and multi-bit buses.',
      'Identify CDC reconvergence hazards and Reset Domain Crossing (RDC) metastability risks.',
      'Specify UPF low-power cells: Isolation Cells, Level Shifters, Retention Flip-Flops, and Power Switches.',
    ],
    testedCompetencies: [
      '1-bit vs multi-bit CDC & pulse synchronizers',
      'CDC reconvergence & Reset Domain Crossing (RDC)',
      'UPF Power Intent: Isolation, Level Shifters, Retention, ICG',
    ],
    evaluationFormats: [
      'CDC schematic bug-finding questions',
      'Low-power UPF cell placement scenarios',
      'Fast-to-slow pulse capture & Gray-code math',
    ],
    commonPitfalls: [
      'Placing individual 2-FF synchronizers on every bit of an arbitrary multi-bit binary bus (causes skew corruption!)',
      'Putting combinational logic *before* the first flop of a 2-FF synchronizer (glitches increase metastability probability!)',
      'Placing an Isolation cell inside the powered-OFF domain instead of the always-ON destination domain',
    ],
    samplePromptLabel: 'CDC & UPF Golden Rules',
    samplePromptTitle: 'Mandatory Silicon Safety Rules for Clock, Reset & Power Crossings',
    samplePromptContent: `CDC RULES:
1. Single-bit slow->fast level : Register source first (no comb glitches), then 2-FF sync!
2. Single-bit fast->slow pulse : Use Toggle-Handshake / Pulse Synchronizer (plain 2-FF misses pulses!).
3. Multi-bit data bus          : NEVER 2-FF each bit! Use Async Gray FIFO or Req/Ack Mux-Sync.

UPF LOW-POWER CELLS:
- Isolation Cell  : Clamps outputs of a powered-OFF block to clean 0 or 1 (stops floating X crowbar current).
- Level Shifter   : Translates signals cleanly between different voltage rails (e.g., 0.75V <-> 1.10V).
- Retention Flop  : Saves critical state during sleep using an always-ON backup shadow latch.`,
    coreConcepts: [
      {
        title: 'Why You NEVER 2-FF Synchronize a Multi-Bit Binary Bus',
        beginnerExplanation:
          'If 8 bits cross independently through eight 2-FF synchronizers, slight wire skew lets 4 bits arrive on cycle N and 4 bits on cycle N+1—creating a completely corrupted value!',
        examFocus: 'Use an Asynchronous Gray-Code FIFO for streaming buses or a Handshake/Mux-Sync for control words.',
        commonTrap: 'Thinking "more flip-flops on each bit" fixes multi-bit CDC skew.',
      },
      {
        title: 'Registering Before the CDC Boundary',
        beginnerExplanation:
          'Combinational gates produce transient glitches; feeding a glitching signal into a 2-FF synchronizer multiplies metastability risk.',
        examFocus: 'Always launch CDC signals straight from a source-domain flip-flop (`Q`) with zero combinational logic before destination FF1.',
        commonTrap: 'Sending `a & b` directly into another clock domain’s synchronizer.',
      },
      {
        title: 'UPF Isolation & Level Shifters',
        beginnerExplanation:
          'When Domain A powers down to 0 V, its floating output wires can turn on both PMOS and NMOS in Domain B—burning massive short-circuit crowbar current unless clamped by an Isolation cell.',
        examFocus: 'Power-down sequence: Assert Isolation → Save Retention → Assert Reset → Turn OFF Power Switch.',
        commonTrap: 'Reversing the power-down order (turning off power before clamping isolation!).',
      },
    ],
    visualTitle: 'Clock, Reset & Power Domain Crossing Sign-Off',
    visualSteps: [
      { title: 'Register Source', caption: 'Eliminate source combinational glitches before crossing any async boundary.', highlightNode: 0 },
      { title: 'Sync Safely', caption: 'Use 2-FF for 1-bit levels, handshake for pulses, and Gray FIFO for buses.', highlightNode: 1 },
      { title: 'Guard Resets (RDC)', caption: 'Isolate async reset crossings so resetting Domain A cannot corrupt Domain B.', highlightNode: 2 },
      { title: 'Verify UPF Power', caption: 'Insert Isolation, Level Shifters, and Retention cells and run Power-Aware Sim.', highlightNode: 3 },
    ],
    toolKind: 'concept-challenge',
    toolTitle: 'CDC Synchronizer & UPF Low-Power Cell Selector',
    keyTerms: [
      { term: 'MTBF', meaning: 'Mean Time Between Failures—exponentially improved by adding a full clock settling stage in a 2-FF sync.' },
      { term: 'RDC', meaning: 'Reset Domain Crossing—metastability occurring when a source flop resets asynchronously while destination stays active.' },
      { term: 'Isolation Cell', meaning: 'UPF clamp gate holding outputs of a power-gated domain at safe logic 0 or 1.' },
      { term: 'Level Shifter', meaning: 'Dual-rail cell safely converting logic swings between two different V_DD voltage domains.' },
    ],
    examQuestions: [
      {
        question: 'Why is it unsafe to synchronize an 8-bit binary counter across two asynchronous clock domains using eight parallel 2-FF synchronizers?',
        options: [
          'Flip-flops only work on 4-bit buses',
          'Wire/capture skew causes different bits to resolve on different clock cycles, producing invalid corrupted values',
          '2-FF synchronizers double the clock frequency',
          'Binary counters cannot toggle in ASICs',
        ],
        correctIndex: 1,
        explanation: 'Independent bit synchronizers have ±1-cycle uncertainty per bit; multi-bit data requires Gray coding or handshake/FIFO synchronization.',
        difficulty: 'Intermediate',
      },
      {
        question: 'A 1-cycle pulse generated in a 400 MHz clock domain must cross safely into a 100 MHz clock domain. What happens if you use only a plain 2-FF synchronizer?',
        options: [
          'It works 100% reliably',
          'The narrow 2.5 ns pulse can fall completely between two 10 ns slow clock edges and be missed entirely',
          'The slow clock speeds up to 400 MHz',
          'It automatically converts into a Gray code',
        ],
        correctIndex: 1,
        explanation: 'Fast-to-slow pulse crossings require a toggle/handshake pulse synchronizer so the signal stays held until acknowledged.',
        difficulty: 'Intermediate',
      },
      {
        question: 'What is the correct sequence when powering DOWN a switchable UPF power domain?',
        options: [
          'Turn OFF power switch first, then assert isolation',
          'Stop clocks → Assert Isolation → Save Retention → Assert Reset → Turn OFF Power Switch',
          'Remove level shifters first',
          'Release reset and double V_DD',
        ],
        correctIndex: 1,
        explanation: 'Outputs must be isolated and state saved *before* cutting power, preventing floating X propagation into always-ON logic.',
        difficulty: 'Advanced',
      },
      {
        question: 'Why must a signal crossing an asynchronous clock boundary be driven directly from a flip-flop (`Q`) with no combinational gates before the destination synchronizer?',
        options: [
          'Combinational gates cannot connect to metal wires',
          'Combinational logic can emit narrow glitches that sharply raise metastability failure rates',
          'Flip-flops cannot drive other flip-flops',
          'To increase dynamic power',
        ],
        correctIndex: 1,
        explanation: 'Registering the CDC source guarantees a single clean edge per clock cycle with zero combinational glitches.',
        difficulty: 'Intermediate',
      },
    ],
  },
  {
    id: 'logic-synthesis-assessments',
    number: 13,
    code: '13',
    sectionId: 'domain-specific-assessments',
    title: 'Logic Synthesis and Design Optimization Assessments',
    tagline: 'Test RTL-to-gate mapping, Liberty timing tables, retiming, clock gating, DFT scan, and PPA optimization.',
    estimatedMinutes: 17,
    passThresholdPct: 75,
    plainEnglishIntro:
      'Logic synthesis is where human-written RTL meets foundry physics. Synthesis engineers guide tools like Design Compiler, Genus, and Yosys using SDC constraints and Liberty `.lib` models to hit aggressive frequency, area, and power budgets while keeping the netlist formally equivalent and DFT scan-ready.',
    analogyTitle: 'An Optimizing Compiler That Builds Physical Silicon Instead of Assembly',
    analogyBody:
      'Just as GCC turns C code into fast or compact machine code depending on `-O3` vs `-Os`, logic synthesis turns the same SystemVerilog into a tiny ripple-carry circuit or a blazing Kogge-Stone tree depending on your SDC clock period.',
    learningObjectives: [
      'Trace the three synthesis steps: Translation (GTECH), Logic Optimization, and Technology Mapping.',
      'Explain how `.lib` NLDM lookup tables (input slew × output load) govern cell selection and sizing.',
      'Apply register retiming, resource sharing, clock-gating insertion, and scan-chain DFT correctly.',
    ],
    testedCompetencies: [
      'Synthesis inputs/outputs (.sv, .lib, .sdc -> .v)',
      'Area/Speed/Power optimization techniques',
      'Retiming, ICG clock gating & DFT scan insertion',
    ],
    evaluationFormats: [
      'Synthesis flow & file-input MCQs',
      'PPA optimization trade-off scenarios',
      'SDC constraint & DFT scan questions',
    ],
    commonPitfalls: [
      'Forgetting to set `set_input_delay` / `set_output_delay`, leaving I/O paths completely unconstrained',
      'Using `full_case` / `parallel_case` pragmas recklessly (causes RTL-vs-gate simulation mismatches!)',
      'Over-constraining clock periods artificially by 50%, causing massive area and power blowup',
    ],
    samplePromptLabel: 'Synthesis Optimization Playbook',
    samplePromptTitle: 'Key Synthesis Transforms & Their PPA Effects',
    samplePromptContent: `TECHNIQUE          | SPEED (Fmax) | AREA      | POWER     | NOTES
-------------------+--------------+-----------+-----------+---------------------------------
Cell Upsizing      | Improves (+) | Grows (-) | Grows (-) | Higher drive strength & leakage
LVT Cell Swap      | Improves (+) | Neutral   | Leak (--) | Same footprint, faster switching
Register Retiming  | Improves (+) | Slight +  | Neutral   | Moves flops across comb logic
ICG Clock Gating   | Slight -     | Slight +  | Saves (++)| Cuts idle register clock power
Resource Sharing   | Slight -     | Saves (++)| Saves (+) | Reuses shared adder/multiplier`,
    coreConcepts: [
      {
        title: 'NLDM Timing Tables in Liberty (`.lib`)',
        beginnerExplanation:
          'A standard cell does not have one fixed delay—its delay depends on how sharp the incoming edge is (input slew) and how heavy the output capacitance is (load).',
        examFocus: 'Synthesis looks up 2D `(input_slew, output_capacitance)` tables inside `.lib` for every cell choice.',
        commonTrap: 'Assuming a `NAND2_X1` always has a constant 20 ps delay regardless of fanout.',
      },
      {
        title: 'Register Retiming',
        beginnerExplanation:
          'Retiming automatically slides flip-flops backward or forward across combinational gates to balance an uneven 900 ps / 100 ps pipeline into 500 ps / 500 ps—without changing I/O cycle behavior.',
        examFocus: 'Boosts clock frequency without changing architectural latency.',
        commonTrap: 'Confusing retiming (preserves latency) with pipelining (adds extra latency cycles).',
      },
      {
        title: 'Integrated Clock Gating (ICG) Insertion',
        beginnerExplanation:
          'When an `if (en) q <= d;` register stays idle 80% of the time, synthesis inserts an ICG cell so the clock stops toggling into those flip-flops.',
        examFocus: 'Clock networks consume 30–50% of dynamic chip power, making ICG insertion the #1 synthesis power saver.',
        commonTrap: 'Hand-coding `assign gclk = clk & en;` (causes lethal clock glitches—always use foundry latch-based ICG cells!).',
      },
    ],
    visualTitle: 'Three-Stage RTL-to-Gate Logic Synthesis Flow',
    visualSteps: [
      { title: 'Elaborate & Translate', caption: 'Parse SystemVerilog and build technology-independent GTECH generic logic.', highlightNode: 0 },
      { title: 'Optimize & Retime', caption: 'Minimize Boolean cones, share resources, insert ICGs, and balance stages.', highlightNode: 1 },
      { title: 'Map to Std Cells', caption: 'Bind cells from `.lib` to meet `.sdc` clock and area/power targets.', highlightNode: 2 },
      { title: 'DFT & Formal LEC', caption: 'Insert scan flops, verify formal equivalence against RTL, and emit gate netlist.', highlightNode: 3 },
    ],
    toolKind: 'concept-challenge',
    toolTitle: 'Synthesis PPA & Constraint Trade-Off Warm-Up',
    keyTerms: [
      { term: 'Technology Mapping', meaning: 'Binding generic Boolean equations to real foundry standard cells (`AOI21`, `NAND2`, `DFF`).' },
      { term: 'Register Retiming', meaning: 'Relocating flip-flops across combinational logic to balance stage delays without changing latency.' },
      { term: 'NLDM', meaning: 'Non-Linear Delay Model 2D lookup tables (input slew × load cap) inside Liberty `.lib` files.' },
      { term: 'Scan Flip-Flop', meaning: 'Muxed register switching between functional `D` and test `SI` for manufacturing fault testing.' },
    ],
    examQuestions: [
      {
        question: 'Which two physical parameters index a standard cell’s Non-Linear Delay Model (NLDM) lookup table in a `.lib` file?',
        options: [
          'Die width and package pin count',
          'Input transition time (slew) and output capacitive load',
          'RTL line count and simulator seed',
          'Clock frequency and reset polarity',
        ],
        correctIndex: 1,
        explanation: 'Every cell arc delay and output slew is characterized as a 2D table of input slew vs output capacitance.',
        difficulty: 'Intermediate',
      },
      {
        question: 'Why must synthesis tools use latch-based foundry ICG cells instead of a simple `AND` gate (`clk & en`) for clock gating?',
        options: [
          'AND gates cannot be synthesized',
          'A latch samples `en` during the inactive clock phase so transitions on `en` never create narrow clock glitches',
          'ICG cells double clock speed',
          'AND gates have zero delay',
        ],
        correctIndex: 1,
        explanation: 'Glitching a clock line triggers spurious flip-flop captures; latch-based ICG cells guarantee glitch-free clock gating.',
        difficulty: 'Intermediate',
      },
      {
        question: 'How does Register Retiming differ from adding a new Pipeline Stage?',
        options: [
          'Retiming redistributes existing flip-flops across logic while preserving total I/O latency; pipelining adds new register stages and latency',
          'Retiming removes all clocks',
          'Pipelining reduces flip-flop count to zero',
          'They are identical operations',
        ],
        correctIndex: 0,
        explanation: 'Retiming shifts existing registers to balance unbalanced combinational delays without altering cycle-level latency.',
        difficulty: 'Advanced',
      },
      {
        question: 'Which mandatory inputs does a logic synthesis tool require to produce a timing-aware gate-level netlist?',
        options: [
          'Only a GDSII file',
          'Verified RTL (.sv/.v), Foundry Standard-Cell Liberty (.lib), and Timing Constraints (.sdc)',
          'Only a GTKWave VCD dump',
          'Only a README Markdown file',
        ],
        correctIndex: 1,
        explanation: 'Synthesis maps RTL into `.lib` cells guided by the clocks and budgets in `.sdc`.',
        difficulty: 'Beginner',
      },
    ],
  },
  {
    id: 'sta-timing-closure-assessments',
    number: 14,
    code: '14',
    sectionId: 'domain-specific-assessments',
    title: 'Static Timing Analysis and Timing Closure Assessments',
    tagline: 'Solve Setup/Hold slack equations, clock skew/jitter, OCV/CRPR, false/multicycle paths, and ECO timing fixes.',
    estimatedMinutes: 20,
    passThresholdPct: 75,
    plainEnglishIntro:
      'Static Timing Analysis (STA) is the ultimate pass/fail judge of chip frequency and silicon functionality. Unlike simulation, STA checks 100% of timing paths mathematically without needing test vectors. This assessment tests your precision on Setup and Hold equations, positive vs negative clock skew, timing exceptions (`set_false_path`, `set_multicycle_path`), On-Chip Variation (OCV), and real timing-closure ECO fixes.',
    analogyTitle: 'Verifying Every Train Schedule Across an Entire National Rail Grid',
    analogyBody:
      'Instead of watching one train run, STA inspects the departure time, track delay, and arrival margin of every single connection in the nation simultaneously—guaranteeing zero missed transfers (Setup) and zero early collisions (Hold).',
    learningObjectives: [
      'Compute exact Setup and Hold slacks incorporating `T_clk`, `T_cq`, `T_comb`, `T_setup`, `T_hold`, skew, and uncertainty.',
      'Explain why positive clock skew helps Setup while hurting Hold (and vice versa).',
      'Apply timing exceptions (`set_false_path`, `set_multicycle_path`) and CRPR/OCV derates accurately.',
    ],
    testedCompetencies: [
      'Exact Setup & Hold slack numerical calculation',
      'Clock skew, jitter, latency & CRPR mechanics',
      'Timing exceptions & silicon timing-closure ECOs',
    ],
    evaluationFormats: [
      'Numerical Setup/Hold slack calculation problems',
      'Timing report debugging & path classification',
      'ECO fix selection (Setup vs Hold fixes)',
    ],
    commonPitfalls: [
      'Including clock jitter in Hold checks (Hold is a same-edge check, so cycle-to-cycle jitter does NOT apply!)',
      'Reversing the sign of Clock Skew (`T_skew = T_capture_clk - T_launch_clk`)',
      'Applying `set_false_path` blindly to real failing paths just to hide red numbers!',
    ],
    samplePromptLabel: 'STA Master Equations',
    samplePromptTitle: 'Setup, Hold & Skew Equations Memorized by Every Silicon Engineer',
    samplePromptContent: `Let T_skew = T_clk_capture - T_clk_launch

1. SETUP CHECK (Next Edge — Max Path):
   Required = T_clk + T_skew - T_setup - T_uncert_setup
   Arrival  = T_cq_max + T_comb_max
   Setup Slack = Required - Arrival  [Must be >= 0]

2. HOLD CHECK (Same Edge — Min Path):
   Arrival  = T_cq_min + T_comb_min
   Required = T_skew + T_hold + T_uncert_hold
   Hold Slack  = Arrival - Required  [Must be >= 0; Independent of T_clk!]`,
    coreConcepts: [
      {
        title: 'Positive vs Negative Clock Skew',
        beginnerExplanation:
          'If the clock reaches the capturing flip-flop slightly *later* than the launching flip-flop (`T_skew > 0`), data gets extra time to arrive (helps Setup) — but also risks racing into the current edge (hurts Hold).',
        examFocus: 'Physical designers intentionally tune small "useful skew" to rescue tough Setup paths when Hold margin is plentiful.',
        commonTrap: 'Mixing up `T_launch - T_capture` vs `T_capture - T_launch`.',
      },
      {
        title: 'Why Hold Is Checked on the Same Clock Edge',
        beginnerExplanation:
          'When the clock ticks at `t = 0`, Launch FF launches new data while Capture FF is still trying to hold the old data safely for `T_hold` picoseconds.',
        examFocus: 'Because both events happen on the same edge, slowing the clock NEVER fixes Hold—and Hold violations permanently break silicon at ALL frequencies!',
        commonTrap: 'Saying "We can just run the chip slower in the lab to work around a Hold failure." (False! Hold failure kills the chip completely.)',
      },
      {
        title: 'CRPR (Clock Reconvergence Pessimism Removal)',
        beginnerExplanation:
          'Under OCV, STA applies slow derates to launch clocks and fast derates to capture clocks—even along shared trunk buffers where a single physical buffer cannot be both slow and fast simultaneously!',
        examFocus: 'CRPR removes this artificial pessimism along the common clock tree trunk.',
        commonTrap: 'Assuming CRPR speeds up physical silicon—it only removes unrealistic analytical pessimism.',
      },
    ],
    visualTitle: 'Static Timing Analysis & Closure Sequence',
    visualSteps: [
      { title: 'Build Timing Graph', caption: 'Compute arrival and required times across all Reg-to-Reg, In-to-Reg, and Reg-to-Out paths.', highlightNode: 0 },
      { title: 'Verify Setup (Max)', caption: 'Check slowest PVT corner against `T_clk + T_skew - T_setup` for WNS/TNS.', highlightNode: 1 },
      { title: 'Verify Hold (Min)', caption: 'Check fastest PVT corner on the same clock edge—independent of clock period.', highlightNode: 2 },
      { title: 'Execute Timing ECOs', caption: 'Upsize/LVT-swap/retime for Setup; insert delay buffers for Hold until clean.', highlightNode: 3 },
    ],
    toolKind: 'concept-challenge',
    toolTitle: 'Live Setup & Hold Slack Calculator Challenge',
    keyTerms: [
      { term: 'Useful Skew', meaning: 'Intentional clock arrival offset borrowing time from a relaxed adjacent stage to help a tight Setup path.' },
      { term: 'CRPR', meaning: 'Clock Reconvergence Pessimism Removal—eliminating impossible dual-speed derates on shared clock buffers.' },
      { term: 'False Path', meaning: 'SDC exception marking a physically unexercisable or async path so STA does not waste effort optimizing it.' },
      { term: 'Multicycle Path', meaning: 'SDC constraint allowing a slow datapath N clock cycles (instead of 1) to propagate safely.' },
    ],
    examQuestions: [
      {
        question: 'A path has T_cq_min = 80 ps, T_comb_min = 40 ps, T_hold = 50 ps, and positive clock skew T_skew = +100 ps (capture arrives 100 ps later). What is the Hold Slack?',
        options: ['+70 ps (PASS)', '-30 ps (HOLD VIOLATION)', '+170 ps (PASS)', '0 ps'],
        correctIndex: 1,
        explanation: 'Hold Arrival = 80 + 40 = 120 ps; Required = T_skew + T_hold = 100 + 50 = 150 ps; Hold Slack = 120 − 150 = −30 ps!',
        difficulty: 'Intermediate',
      },
      {
        question: 'If a fabricated silicon chip comes back from the foundry with a severe HOLD violation on an internal path, can you make the chip work by lowering the clock frequency?',
        options: [
          'Yes, cutting frequency in half fixes it',
          'No—Hold failures are independent of clock period and render the chip non-functional at any frequency',
          'Yes, by running the chip faster',
          'Only if you change the package',
        ],
        correctIndex: 1,
        explanation: 'Hold races happen on the same clock edge regardless of clock period—making Hold closure strictly mandatory before tape-out.',
        difficulty: 'Beginner',
      },
      {
        question: 'How does positive clock skew (`T_clk_capture > T_clk_launch`) affect Setup and Hold timing?',
        options: [
          'Helps Setup, hurts Hold',
          'Hurts Setup, helps Hold',
          'Helps both Setup and Hold',
          'Has zero effect on either',
        ],
        correctIndex: 0,
        explanation: 'Delaying the capture clock gives launching data more time to meet Setup, while making it harder to keep old data stable for Hold.',
        difficulty: 'Beginner',
      },
      {
        question: 'What is the purpose of CRPR (Clock Reconvergence Pessimism Removal) in OCV Static Timing Analysis?',
        options: [
          'To delete the clock tree from the layout',
          'To remove unrealistic dual max/min derating applied simultaneously to the shared common path of launch and capture clocks',
          'To double setup margin artificially',
          'To disable hold checks completely',
        ],
        correctIndex: 1,
        explanation: 'A single physical buffer on the common clock trunk cannot simultaneously run at max and min OCV delay on the same edge.',
        difficulty: 'Advanced',
      },
    ],
  },
  {
    id: 'physical-design-verif-assessments',
    number: 15,
    code: '15',
    sectionId: 'domain-specific-assessments',
    title: 'Physical Design and Physical Verification Assessments',
    tagline: 'Test floorplanning, power grids, IR drop, placement, CTS, routing, crosstalk, Antenna, DRC, and LVS.',
    estimatedMinutes: 19,
    passThresholdPct: 75,
    plainEnglishIntro:
      'Physical Design and Physical Verification turn gate netlists into real manufacturable nanometer silicon. Assessments in this domain test practical intuition for macro placement and keepout halos, IR drop and electromigration, Clock Tree Synthesis skew/latency trade-offs, routing congestion and crosstalk, Antenna violations, and DRC/LVS debugging.',
    analogyTitle: 'Civil Engineering, Electrical Grids & Safety Inspections Combined',
    analogyBody:
      'A beautiful blueprint fails if water mains run dry (IR drop), skyscrapers block highway ramps (macro congestion), or two power lines touch (DRC short). Physical Design assessments test how you prevent and repair every geometric failure.',
    learningObjectives: [
      'Design congestion-free floorplans using macro perimeter placement, pin orientation, and keepout halos.',
      'Diagnose and resolve IR drop, Electromigration (EM), Crosstalk noise, and Antenna violations.',
      'Distinguish DRC, LVS, ERC, and LEC and explain how each protects foundry yield.',
    ],
    testedCompetencies: [
      'Floorplan, macro halos & power mesh / IR drop',
      'Placement density, CTS skew & routing congestion',
      'Crosstalk, Antenna effect, DRC & LVS sign-off',
    ],
    evaluationFormats: [
      'Floorplan & congestion root-cause scenarios',
      'Physical verification fix selection (Antenna, EM, IR)',
      'Metal-layer & CTS architecture MCQs',
    ],
    commonPitfalls: [
      'Placing SRAM macros in the middle of the die with pins facing the outer boundary (starves core routing)',
      'Confusing LVS (layout vs schematic connectivity) with LEC (RTL vs gate logical equivalence)',
      'Forgetting that higher metal layers (M6–M9) are thicker with lower resistance—ideal for VDD/VSS power grids and long global routes',
    ],
    samplePromptLabel: 'Physical Sign-Off Fix Reference',
    samplePromptTitle: 'Physical Failure Mechanisms & Standard Engineering Fixes',
    samplePromptContent: `VIOLATION / EFFECT  | PHYSICAL CAUSE                           | STANDARD FIX
--------------------+------------------------------------------+-----------------------------------------
IR Drop             | High current through resistive power rail| Wider upper-metal stripes, more decap cells
Electromigration    | High current density pushing metal atoms | Widen wire, double-cut vias, limit slew
Antenna Effect      | Plasma charge on long floating metal wire| Layer jump (metal bridge) or Antenna Diode
Crosstalk Delay/Glit| Capacitive coupling from neighbor wire   | NDR double spacing, shielding, buffer victim
DRC / LVS Error     | Foundry geometry rule / netlist mismatch | Reroute metal, fix short/open/pin swap`,
    coreConcepts: [
      {
        title: 'Antenna Effect & Two Classic Fixes',
        beginnerExplanation:
          'During plasma etching, a long metal wire connected to a fragile MOSFET gate oxide acts like a lightning rod—building charge that can puncture the gate oxide!',
        examFocus: 'Fix Antenna violations either by jumping briefly to a higher metal layer (metal bridge) near the gate, or attaching a reverse-biased Antenna Diode to bleed charge safely into the substrate.',
        commonTrap: 'Thinking Antenna violations have anything to do with Wi-Fi radio antennas.',
      },
      {
        title: 'Metal Stack Hierarchy (Lower vs Upper Metals)',
        beginnerExplanation:
          'Lower metals (M1–M3) are thin and narrow for dense local cell connections; upper metals (M6–M10) are thick and wide with low resistance for power grids and global clocks.',
        examFocus: 'Power delivery networks (PDN) always use thick top metals to minimize IR voltage drop.',
        commonTrap: 'Routing global power stripes on thin M1/M2 layers.',
      },
      {
        title: 'Decap, Tap & Filler Cells',
        beginnerExplanation:
          'After routing, empty spaces in standard-cell rows are filled with Filler cells (continuous N-wells), Tap cells (prevent CMOS latch-up), and Decap cells (local charge reservoirs reducing dynamic IR drop).',
        examFocus: 'Every physical verification interview asks the role of Tap cells (latch-up prevention) and Decap cells (IR droop smoothing).',
        commonTrap: 'Assuming filler/tap cells perform Boolean logic.',
      },
    ],
    visualTitle: 'Physical Design & Sign-Off Verification Chain',
    visualSteps: [
      { title: 'Floorplan & PDN', caption: 'Place macros on perimeter with halos, insert tap cells, and build upper-metal power grid.', highlightNode: 0 },
      { title: 'Placement & CTS', caption: 'Optimize wirelength/density and build balanced low-skew clock trees.', highlightNode: 1 },
      { title: 'Route & Crosstalk', caption: 'Complete multi-layer routing with NDR spacing and antenna diodes.', highlightNode: 2 },
      { title: 'DRC, LVS & EM/IR', caption: 'Close 0 DRC, LVS match, IR drop, and electromigration before GDSII release.', highlightNode: 3 },
    ],
    toolKind: 'concept-challenge',
    toolTitle: 'Physical Verification & Sign-Off Fix Selector',
    keyTerms: [
      { term: 'Antenna Violation', meaning: 'Plasma-etch charge accumulation on long metal wires threatening thin MOSFET gate oxide.' },
      { term: 'Electromigration', meaning: 'Gradual displacement of metal atoms by high current density, causing opens or shorts over chip life.' },
      { term: 'Tap Cell', meaning: 'Physical cell tying N-well to V_DD and P-substrate to V_SS periodically to prevent CMOS latch-up.' },
      { term: 'NDR (Non-Default Rule)', meaning: 'Double-width or double-spacing routing rule protecting clocks and sensitive nets from crosstalk.' },
    ],
    examQuestions: [
      {
        question: 'What are the two standard physical fixes for a Process Antenna Violation on a long metal route feeding a MOSFET gate?',
        options: [
          'Remove the clock tree or lower V_DD',
          'Jump briefly to a higher metal layer near the gate (metal hopping) or insert a reverse-biased Antenna Diode',
          'Increase core utilization to 95%',
          'Delete the flip-flop',
        ],
        correctIndex: 1,
        explanation: 'Metal hopping breaks the long floating conductor during lower-layer etching; an antenna diode safely discharges plasma buildup to the substrate.',
        difficulty: 'Intermediate',
      },
      {
        question: 'Why are Tap Cells placed periodically across standard-cell rows in modern CMOS layouts?',
        options: [
          'To store SRAM data',
          'To tie substrate and N-wells to VSS/VDD and prevent destructive CMOS Latch-Up',
          'To compute XOR operations',
          'To act as external bond pads',
        ],
        correctIndex: 1,
        explanation: 'Well/substrate taps keep parasitic PNPN thyristor resistances low, preventing latch-up short circuits.',
        difficulty: 'Intermediate',
      },
      {
        question: 'Why are upper metal layers (e.g., M7–M9) preferred over lower metal layers (M1–M2) for global VDD/VSS power grids?',
        options: [
          'Upper metals are much thinner and higher resistance',
          'Upper metals are thicker and wider, yielding much lower sheet resistance and lower IR voltage drop',
          'M1 cannot carry DC current',
          'Upper metals have zero capacitance',
        ],
        correctIndex: 1,
        explanation: 'Low sheet resistance on thick top metals minimizes resistive IR drop and electromigration across the die.',
        difficulty: 'Beginner',
      },
      {
        question: 'How does inserting Decoupling Capacitor (Decap) cells help physical sign-off?',
        options: [
          'They act as local charge reservoirs supplying sudden switching current spikes and reducing dynamic IR drop',
          'They fix RTL syntax errors',
          'They reduce the number of metal layers needed',
          'They replace LVS checking',
        ],
        correctIndex: 0,
        explanation: 'Local decap cells supply transient switching current immediately next to toggling gates, stabilizing local V_DD.',
        difficulty: 'Intermediate',
      },
    ],
  },
  {
    id: 'analog-memory-fpga-assessments',
    number: 16,
    code: '16',
    sectionId: 'domain-specific-assessments',
    title: 'Analog, Mixed-Signal, Memory and FPGA Assessments',
    tagline: 'Evaluate specialist fluency across current mirrors, op-amps, 6T SRAM cells, ADC/DACs, and FPGA LUT/BRAM fabrics.',
    estimatedMinutes: 18,
    passThresholdPct: 75,
    plainEnglishIntro:
      'Not every semiconductor role lives in standard-cell digital ASICs. Specialist tracks span Analog/Mixed-Signal IC design (op-amps, bandgaps, PLLs, ADCs), Custom Memory design (6T SRAM stability and sense amplifiers), and FPGA prototyping (LUTs, DSP slices, BRAM, and timing closure). This assessment tests high-yield fundamentals across all three specialist domains.',
    analogyTitle: 'Specialist Surgeons Alongside General Architects',
    analogyBody:
      'Every flagship SoC needs analog PLLs to generate clean clocks, custom 6T SRAM arrays for blazing L1 caches, and FPGAs to boot software months before silicon arrives. Specialist fluency multiplies your engineering versatility.',
    learningObjectives: [
      'Analyze single-stage amplifiers, current mirrors, gain-bandwidth product, and phase margin stability.',
      'Explain 6T SRAM Read/Write stability trade-offs (Cell Ratio & Pull-Up Ratio) and sense amplifier operation.',
      'Compare FPGA architecture primitives (LUTs, FFs, BRAM, DSP) against ASIC standard cells.',
    ],
    testedCompetencies: [
      'Analog gain, current mirrors, phase margin & ADCs',
      '6T SRAM cell sizing (Read/Write SNM) & bitlines',
      'FPGA LUT/BRAM/DSP architecture & ASIC prototyping',
    ],
    evaluationFormats: [
      'Analog stability & biasing calculation MCQs',
      '6T SRAM read/write sizing trade-off questions',
      'FPGA resource utilization & timing questions',
    ],
    commonPitfalls: [
      'Assuming a 6T SRAM read and write want the same access-transistor size (they pull in opposite directions!)',
      'Confusing op-amp open-loop gain with closed-loop stability (Phase Margin >= 60° prevents ringing/oscillation)',
      'Treating FPGA block RAM (BRAM) as asynchronous combinational memory (real BRAM reads are synchronous—1 cycle latency!)',
    ],
    samplePromptLabel: 'Specialist Domain Quick Reference',
    samplePromptTitle: 'Analog, 6T SRAM & FPGA Core Principles',
    samplePromptContent: `1. ANALOG STABILITY   : Phase Margin >= 60 deg ensures well-damped step response (no ringing).
   Current Mirror     : I_out / I_ref = (W/L)_out / (W/L)_ref (matching V_GS in Saturation).
2. 6T SRAM SIZING     :
   - Read Stability   : Pull-down NMOS MUST be stronger than Access NMOS (Cell Ratio > 1.2).
   - Writeability     : Access NMOS MUST overpower Pull-up PMOS (Pull-up Ratio < 1).
3. FPGA PRIMITIVES    : 6-input LUT (any 6-var Boolean) + Carry Chain + BRAM (sync) + DSP48.`,
    coreConcepts: [
      {
        title: '6T SRAM Read vs Write Tug-of-War',
        beginnerExplanation:
          'During a Read, the stored `0` node must not rise high enough to flip the cell; during a Write, the bitline must overpower the PMOS to flip the cell.',
        examFocus: 'Pull-down NMOS > Access NMOS > Pull-up PMOS is the golden transistor-strength ordering of a stable 6T SRAM bitcell.',
        commonTrap: 'Making the access transistor huge to speed up reads—which actually destroys Read Static Noise Margin (SNM)!',
      },
      {
        title: 'Analog Feedback & Phase Margin',
        beginnerExplanation:
          'In negative feedback, if phase lag hits 180° while loop gain is still above 1, negative feedback turns into positive feedback and the circuit oscillates!',
        examFocus: 'Analog designers target >=60° Phase Margin at unity-gain frequency using Miller compensation.',
        commonTrap: 'Boosting op-amp DC gain blindly without compensating poles.',
      },
      {
        title: 'FPGA vs ASIC Prototyping Trade-Offs',
        beginnerExplanation:
          'FPGAs use programmable LUTs and routing switches—giving instant reconfigurability and zero mask cost, at ~5–10× lower clock speed and higher power than custom ASICs.',
        examFocus: 'Inference of FPGA BRAM requires synchronous registered reads and no asynchronous reset on the memory array.',
        commonTrap: 'Adding `if (!rst_n) mem <= 0;` on a 32 KB array—which forces FPGA synthesis to burn thousands of flip-flops instead of 1 BRAM!',
      },
    ],
    visualTitle: 'Specialist Semiconductor Domains Evaluation Map',
    visualSteps: [
      { title: 'Analog & AMS', caption: 'Verify biasing, current mirrors, gain-bandwidth, phase margin, and PLL/ADC basics.', highlightNode: 0 },
      { title: '6T SRAM Memory', caption: 'Balance read/write sizing ratios, precharge, and differential sense amplifiers.', highlightNode: 1 },
      { title: 'FPGA Fabric', caption: 'Map RTL cleanly to LUTs, DSP48s, and synchronous BRAM blocks without reset bloat.', highlightNode: 2 },
      { title: 'System Integration', caption: 'Connect AMS, memory macros, and FPGA prototypes seamlessly into full SoCs.', highlightNode: 3 },
    ],
    toolKind: 'concept-challenge',
    toolTitle: '6T SRAM, Analog & FPGA Specialist Warm-Up',
    keyTerms: [
      { term: 'Phase Margin', meaning: 'Degrees away from −180° phase shift at unity loop gain; >=60° guarantees stable, non-oscillating feedback.' },
      { term: '6T SRAM Cell Ratio', meaning: 'Size ratio `(W/L)_pulldown / (W/L)_access` governing Read stability against bitcell upset.' },
      { term: 'Sense Amplifier', meaning: 'Differential analog circuit amplifying tiny ~50 mV bitline swings into full rail-to-rail digital 0/1.' },
      { term: 'BRAM (Block RAM)', meaning: 'Dedicated hardened SRAM tile inside an FPGA offering dense, fast, synchronous memory storage.' },
    ],
    examQuestions: [
      {
        question: 'In a classic 6-transistor (6T) SRAM bitcell, what is the required relative strength ordering of the three transistor pairs for both reliable READ and reliable WRITE?',
        options: [
          'Pull-up PMOS > Access NMOS > Pull-down NMOS',
          'Pull-down NMOS > Access NMOS > Pull-up PMOS',
          'All six transistors must be identical minimum size',
          'Access NMOS must be completely turned off during reads',
        ],
        correctIndex: 1,
        explanation: 'Strong pull-down NMOS protects Read stability, while weaker pull-up PMOS allows the access NMOS to overpower and Write cleanly.',
        difficulty: 'Intermediate',
      },
      {
        question: 'What happens in FPGA synthesis if you add a synchronous or asynchronous reset loop clearing every entry of a large 4096×32 memory array?',
        options: [
          'It automatically maps into 1 BRAM tile',
          'FPGA BRAM hardware has no bulk array reset, forcing synthesis to explode the array into tens of thousands of individual flip-flops',
          'The FPGA clock doubles',
          'It converts the array into a DSP slice',
        ],
        correctIndex: 1,
        explanation: 'Hardened FPGA BRAM blocks do not support single-cycle clear of all addresses; resetting the memory array prevents BRAM inference.',
        difficulty: 'Intermediate',
      },
      {
        question: 'In a feedback operational amplifier, what target Phase Margin at the unity-gain frequency typically ensures a fast, well-damped step response with minimal ringing?',
        options: ['0°', '15°', '>= 60°', '360°'],
        correctIndex: 2,
        explanation: 'A Phase Margin of at least 60° avoids underdamped oscillation and guarantees clean settling.',
        difficulty: 'Beginner',
      },
      {
        question: 'In a matched NMOS current mirror biased in Saturation, if M2 has twice the W/L ratio of reference transistor M1 (ignoring channel-length modulation), what is `I_out`?',
        options: ['0.5 × I_ref', '1.0 × I_ref', '2.0 × I_ref', '4.0 × I_ref'],
        correctIndex: 2,
        explanation: 'Since both transistors share the same `V_GS`, drain current scales linearly with `(W/L)` ratio: `I_out = 2 × I_ref`.',
        difficulty: 'Beginner',
      },
    ],
  },
  {
    id: 'hands-on-eda-challenges',
    number: 17,
    code: '17',
    sectionId: 'practical-evaluations',
    title: 'Hands-On EDA Tool Tests and Simulation Challenges',
    tagline: 'Excel at live lab practicals—Verilator linting, GTKWave debugging, Yosys synthesis, OpenSTA, and Linux/Tcl automation.',
    estimatedMinutes: 19,
    passThresholdPct: 75,
    plainEnglishIntro:
      'Many top semiconductor companies and graduate programs run timed 60-to-120-minute hands-on EDA practical tests: you are dropped into a Linux terminal with broken RTL, a failing testbench, or a violating STA timing report and asked to fix, verify, and report clean sign-off. Speed with Linux, Makefiles, Tcl, waveforms, and log parsing separates confident finishers from panicked test-takers.',
    analogyTitle: 'A Flight Simulator Check-Ride With Live Engine Faults',
    analogyBody:
      'Knowing theory is Step 1; calmly reading cockpit alarms (lint logs, waveform glitches, STA slack tables) and executing exact recovery steps inside a real terminal proves operational readiness.',
    learningObjectives: [
      'Execute a structured 4-step triage workflow during timed Linux/EDA practical exams.',
      'Parse Verilator lint warnings, simulation assertion logs, and OpenSTA timing path reports rapidly.',
      'Automate multi-corner sweeps and report summaries using Bash, Make, and Tcl.',
    ],
    testedCompetencies: [
      'Linux CLI, grep/awk log extraction & Makefile execution',
      'Live waveform root-cause bug isolation',
      'SDC constraint & OpenSTA critical-path triage',
    ],
    evaluationFormats: [
      'Timed Linux + EDA tool practical challenge',
      'Broken-RTL & broken-SDC repair task',
      'Tcl / Bash automation mini-script evaluation',
    ],
    commonPitfalls: [
      'Editing 5 things at once without re-running `make sim` between changes',
      'Failing to read the VERY FIRST error line in a compiler/STA log (later errors are usually cascading noise)',
      'Leaving debug `$display` clutter or uncleaned syntax edits before final submission',
    ],
    samplePromptLabel: 'Timed Practical Exam Checklist',
    samplePromptTitle: '10-Minute Triage Routine for Any Hands-On EDA Test',
    samplePromptContent: `STEP 1 [2 min] : Read README/spec & run baseline 'make lint && make sim' unchanged.
STEP 2 [3 min] : Capture the FIRST failing timestamp/assertion or worst STA path.
STEP 3 [3 min] : Open GTKWave / report_checks, trace 1-2 cycles backward to root cause.
STEP 4 [2 min] : Apply minimal targeted fix, re-run ALL tests + lint + synth, verify 0 errors!

USEFUL CLI ONE-LINERS:
grep -n "Error\\|Warning\\|VIOLATED" build/*.log | head -n 20`,
    coreConcepts: [
      {
        title: 'Baseline First, Change One Thing at a Time',
        beginnerExplanation:
          'Never edit a single line of an exam repository until you run the existing build and observe the exact baseline failure.',
        examFocus: 'Reproducing the bug cleanly proves your environment works and gives an unmistakable pass/fail signal after your fix.',
        commonTrap: 'Changing 4 files immediately and losing track of what caused a new compile error.',
      },
      {
        title: 'Reading STA Path Reports Top-to-Bottom',
        beginnerExplanation:
          'An STA timing report shows Launch Clock → Launch FF `T_cq` → every combinational gate delay → Capture Clock → Required Time → Slack.',
        examFocus: 'Spot the single biggest delay contributor immediately: Is it huge fanout? Unconstrained I/O? Missing pipeline stage? Excessive clock skew?',
        commonTrap: 'Only reading the final `VIOLATED` line without inspecting *which* gate or net consumed 60% of the path delay.',
      },
      {
        title: 'Automation Advantage via Tcl & Bash',
        beginnerExplanation:
          'When asked to sweep 5 clock frequencies or 20 random seeds, a 5-line Bash/Tcl loop finishes cleanly with zero typos.',
        examFocus: 'Always save clean log outputs (`| tee sim.log`) so you can verify and submit exact evidence.',
        commonTrap: 'Manually retyping long tool invocations 15 times during a timed exam.',
      },
    ],
    visualTitle: 'Hands-On EDA Practical Triage Workflow',
    visualSteps: [
      { title: 'Run Baseline Build', caption: 'Execute `make lint && make sim` to capture exact unmodified error logs.', highlightNode: 0 },
      { title: 'Isolate First Failure', caption: 'Focus strictly on the earliest failing timestamp, assertion, or worst STA path.', highlightNode: 1 },
      { title: 'Apply Minimal Fix', caption: 'Patch RTL, SDC, or script cleanly without breaking unrelated functionality.', highlightNode: 2 },
      { title: 'Full Regression Proof', caption: 'Re-run lint, full testbench, and timing/synthesis checks before submission.', highlightNode: 3 },
    ],
    toolKind: 'practical-rubric',
    toolTitle: 'Interactive Hands-On EDA & Design Challenge Rubric Evaluator',
    keyTerms: [
      { term: 'Baseline Run', meaning: 'Running an unmodified project first to confirm tool setup and capture original failures.' },
      { term: 'Cascading Error', meaning: 'Secondary compiler or simulation error triggered solely by an earlier first error.' },
      { term: 'Critical Path', meaning: 'Slowest timing path (worst slack) limiting maximum operating frequency of a design.' },
      { term: 'Regression Suite', meaning: 'Full collection of directed and random tests re-run after any fix to ensure nothing broke.' },
    ],
    examQuestions: [
      {
        question: 'At the start of a timed hands-on EDA debugging test, what should you do FIRST before modifying any RTL file?',
        options: [
          'Delete the existing testbench',
          'Run the baseline lint/simulation/STA flow unmodified to reproduce and log the exact starting failure',
          'Reformat every file with a new style',
          'Increase the clock frequency by 10×',
        ],
        correctIndex: 1,
        explanation: 'Establishing a reproducible baseline confirms the toolchain works and ensures your fix truly resolves the target issue.',
        difficulty: 'Beginner',
      },
      {
        question: 'When a SystemVerilog compiler prints 45 errors after a build, which error should you investigate first?',
        options: [
          'Error #45 at the bottom',
          'Error #1 at the very top, because many later errors are cascading side effects of the first syntax or declaration bug',
          'A random error in the middle',
          'Ignore compiler errors and open GTKWave anyway',
        ],
        correctIndex: 1,
        explanation: 'A single missing semicolon or undeclared signal at line 12 often spawns dozens of cascading errors downstream.',
        difficulty: 'Beginner',
      },
      {
        question: 'In an OpenSTA report showing Setup slack = −420 ps, you notice one single net has fanout = 64 and accounts for 550 ps of delay. What is the cleanest fix?',
        options: [
          'Add `set_false_path` to hide the error',
          'Insert a buffer tree / high-drive cell (or clone the driving register) to reduce fanout capacitive load',
          'Remove the clock constraint',
          'Add a Hold delay buffer on the same path',
        ],
        correctIndex: 1,
        explanation: 'High fanout creates huge RC slew/delay; buffering or register cloning slashes the capacitive load and closes Setup cleanly.',
        difficulty: 'Intermediate',
      },
      {
        question: 'Why must you re-run the FULL regression suite after fixing a single bug in a hands-on evaluation?',
        options: [
          'To waste remaining exam time',
          'To confirm your fix did not introduce a regression that breaks previously passing corner cases',
          'Because simulators delete old files',
          'To increase waveform size',
        ],
        correctIndex: 1,
        explanation: 'A localized RTL fix can accidentally alter reset or edge-case behavior elsewhere; full regression verifies overall integrity.',
        difficulty: 'Beginner',
      },
    ],
  },
  {
    id: 'project-design-evaluations',
    number: 18,
    code: '18',
    sectionId: 'practical-evaluations',
    title: 'VLSI Project Evaluations and Practical Design Challenges',
    tagline: 'Audit your VLSI projects against real engineering review rubrics—architecture, verification, PPA, and defense.',
    estimatedMinutes: 17,
    passThresholdPct: 75,
    plainEnglishIntro:
      'In both academic capstones and semiconductor portfolio interviews, reviewers score your projects using structured engineering rubrics—looking far beyond "it simulated once." This module shows you exactly how senior engineers grade RTL quality, verification depth, synthesis/STA closure, and technical communication so your projects earn top marks every time.',
    analogyTitle: 'A Design Review Before Tape-Out Sign-Off',
    analogyBody:
      'Every real chip undergoes formal Architecture, RTL, Verification, and Physical Design Reviews where peers ask tough "what-if" questions. Practicing with a real grading rubric prepares you to sail through every project defense.',
    learningObjectives: [
      'Evaluate any hardware project objectively across five weighted engineering rubric dimensions.',
      'Spot weak portfolio signals (untested corner cases, lint warnings, missing PPA tables) and fix them quickly.',
      'Prepare crisp 3-minute architecture walkthroughs and bug-story defenses for live reviews.',
    ],
    testedCompetencies: [
      'Weighted design-review rubric auditing',
      'Verification completeness & PPA reporting',
      'Concise technical presentation & Q&A defense',
    ],
    evaluationFormats: [
      '5-pillar weighted project rubric audit',
      'Live architecture walkthrough & Q&A defense',
      'GitHub repository & artifact completeness check',
    ],
    commonPitfalls: [
      'Presenting only high-level slides with zero waveform, coverage, or synthesis numbers',
      'Being unable to explain a module inside your own project ("my teammate wrote that part")',
      'Forgetting to quantify PPA results (area, Fmax, gate count, power, coverage %)',
    ],
    samplePromptLabel: 'Official Project Review Rubric',
    samplePromptTitle: '100-Point Semiconductor Project Grading Matrix',
    samplePromptContent: `PILLAR                        | WEIGHT | TOP-SCORE CRITERIA
------------------------------+--------+---------------------------------------------------
1. Architecture & Spec        |  20%   | Clean block diagram, port table, reset & timing spec
2. RTL Hygiene & Lint         |  20%   | Parameterized SV, 0 lint warnings, 0 inferred latches
3. Verification & Coverage    |  25%   | Self-checking scoreboard, SVA, corner cases >=95% cov
4. Synthesis / STA / Physical |  20%   | Clean SDC, positive WNS, area/power/DRC metrics logged
5. Docs & Live Defense        |  15%   | Reproducible Makefile, clear README, strong bug story`,
    coreConcepts: [
      {
        title: 'Quantified Engineering Evidence',
        beginnerExplanation:
          'Replace vague claims ("my ALU is fast and small") with real numbers ("32-bit pipelined ALU: 412 MHz on Sky130, 1,420 cells, +48 ps Setup slack, 100% opcode coverage").',
        examFocus: 'Reviewers immediately trust engineers who present measured PPA and coverage numbers.',
        commonTrap: 'Submitting a project with zero timing, area, or coverage measurements.',
      },
      {
        title: 'The "Hardest Bug I Fixed" Defense',
        beginnerExplanation:
          'Almost every VLSI project evaluator asks: "Tell me about the trickiest bug you hit and how you debugged it."',
        examFocus: 'Structure your answer cleanly: Symptom → Waveform/Log Clue → Root Cause → Verification Proof of Fix.',
        commonTrap: 'Saying "Everything worked on the first try!" (sounds unverified or copied!).',
      },
      {
        title: 'One-Command Reproducibility',
        beginnerExplanation:
          'A reviewer cloning your repository should see clean folder structure and passing checks with `make lint && make sim`.',
        examFocus: 'Polished automation signals immediate readiness for team-based corporate EDA workflows.',
        commonTrap: 'Uploading 20 loose `.v` files into a flat folder with hardcoded local file paths.',
      },
    ],
    visualTitle: 'Five-Pillar VLSI Project Evaluation Flow',
    visualSteps: [
      { title: 'Audit Spec & RTL', caption: 'Verify clean architecture diagrams, parameterization, and 0 lint warnings.', highlightNode: 0 },
      { title: 'Verify Depth', caption: 'Check automated scoreboards, SVA assertions, and corner-case coverage.', highlightNode: 1 },
      { title: 'Inspect PPA Metrics', caption: 'Validate SDC constraints, Setup/Hold WNS, area, power, and DRC/LVS.', highlightNode: 2 },
      { title: 'Defend Trade-Offs', caption: 'Present a concise walkthrough and explain key design decisions and bug fixes.', highlightNode: 3 },
    ],
    toolKind: 'practical-rubric',
    toolTitle: 'Interactive 100-Point VLSI Project Portfolio Rubric Grader',
    keyTerms: [
      { term: 'Design Review', meaning: 'Peer engineering audit inspecting specs, RTL, verification, and closure metrics before sign-off.' },
      { term: 'PPA Summary', meaning: 'Concise quantitative table reporting Power, Performance (Fmax/Latency), and Area.' },
      { term: 'Bug Story', meaning: 'Structured account of a real failure, waveform diagnosis, and verified fix proving authentic authorship.' },
      { term: 'Grade Tier (S/A/B/C)', meaning: 'Rubric classification measuring overall project maturity from prototype to industry-ready.' },
    ],
    examQuestions: [
      {
        question: 'Which statement makes the STRONGEST impression during a VLSI project evaluation or interview?',
        options: [
          '"My UART worked on the first try without needing any testbench."',
          '"My 8N1 UART+FIFO achieved 100% scoreboard pass across 256 loopback bytes, 0 lint warnings, and +64 ps slack at 200 MHz on Sky130."',
          '"I copied a 10-line Verilog file from a blog."',
          '"I skipped synthesis because simulation looked fine."',
        ],
        correctIndex: 1,
        explanation: 'Concrete, quantified verification, lint, and synthesis metrics prove authentic end-to-end engineering rigor.',
        difficulty: 'Beginner',
      },
      {
        question: 'In a 100-point semiconductor project rubric, why does Verification & Coverage carry the single largest weight (25%)?',
        options: [
          'Because RTL does not matter',
          'Because unverified hardware cannot be trusted for tape-out, and verification dominates real chip development effort',
          'Because testbenches are easier to copy',
          'Because synthesis ignores testbenches',
        ],
        correctIndex: 1,
        explanation: 'Proving correctness across corner cases, assertions, and coverage is the hardest and most critical part of silicon engineering.',
        difficulty: 'Beginner',
      },
      {
        question: 'What is the best structure for answering "Tell me about the hardest bug you debugged in your project"?',
        options: [
          'Claim you never had any bugs',
          'State the failing symptom, how you isolated the exact cycle in waveforms/SVA, the root cause, and how you added a test to prevent regression',
          'Blame the simulator tool',
          'Recite every line of your Makefile',
        ],
        correctIndex: 1,
        explanation: 'A crisp Symptom → Diagnosis → Root Cause → Regression-Proof story showcases real debugging maturity.',
        difficulty: 'Intermediate',
      },
      {
        question: 'Why do evaluators immediately penalize hardcoded absolute paths (like `C:/Users/me/proj/rtl.sv`) in a VLSI project repository?',
        options: [
          'They break reproducibility on any other engineer’s Linux or CI machine',
          'Verilog does not allow capital letters',
          'They double silicon area',
          'They cause hold violations',
        ],
        correctIndex: 0,
        explanation: 'Relative paths inside a Makefile/script guarantee anyone can clone and verify your build cleanly.',
        difficulty: 'Beginner',
      },
    ],
  },
  {
    id: 'technical-interviews-recruitment',
    number: 19,
    code: '19',
    sectionId: 'career-certification-prep',
    title: 'VLSI Technical Interviews, Coding Tests and Recruitment Assessments',
    tagline: 'Conquer online screening tests, whiteboard RTL/FIFO/STA rounds, and behavioral engineering interviews.',
    estimatedMinutes: 20,
    passThresholdPct: 75,
    plainEnglishIntro:
      'Semiconductor recruitment at companies like NVIDIA, Apple, AMD, Qualcomm, Intel, Broadcom, Synopsys, and Cadence follows a predictable multi-round pipeline: Online Screening Test → Technical Phone Screen → 3–4 Panel Rounds (Digital/RTL, Coding/Verification or STA/PD, Project Deep-Dive) → Hiring Manager Round. Knowing how interviewers think lets you walk in calm, structured, and sharp.',
    analogyTitle: 'Studying Game Film Before Championship Finals',
    analogyBody:
      'Elite athletes never improvise on finals day—they study opponent patterns, rehearse high-pressure plays, and communicate clearly with teammates. Rehearsing classic FIFO, FSM, STA, CDC, and C++/Python problems makes live silicon interviews feel familiar.',
    learningObjectives: [
      'Navigate every stage of semiconductor recruitment from online screening to onsite whiteboard rounds.',
      'Communicate structured problem-solving out loud: Clarify Spec → Edge Cases → Architecture → Clean Code → Verify.',
      'Master top recurring interview questions: Async FIFO, Clock Dividers, Setup/Hold, CDC, Sequence Detectors, and Bit Manipulation.',
    ],
    testedCompetencies: [
      'Whiteboard RTL & protocol design under time pressure',
      'C/C++/Python bit manipulation & scripting tests',
      'Structured communication & edge-case clarification',
    ],
    evaluationFormats: [
      'Timed online MCQ + coding screening test',
      'Live collaborative RTL/STA whiteboard round',
      'Resume project deep-dive & trade-off questioning',
    ],
    commonPitfalls: [
      'Jumping straight into coding without asking clarifying questions (bus width? sync/async reset? latency? overflow behavior?)',
      'Staying completely silent for 5 minutes while stuck instead of narrating your engineering reasoning',
      'Listing a skill or project on your resume that you cannot defend in detail on a whiteboard',
    ],
    samplePromptLabel: 'Interview Execution Framework',
    samplePromptTitle: 'The 5-Step Whiteboard Protocol Used by Top Silicon Candidates',
    samplePromptContent: `1. CLARIFY (2 min)  : Ask width, clock/reset polarity, latency, backpressure & corner rules.
2. DIAGRAM (3 min)  : Draw clean block diagram / state bubbles / 4-cycle timing waveform.
3. CODE    (12 min) : Write clean, latch-free SystemVerilog with explicit widths & comments.
4. TRACE   (4 min)  : Dry-run reset, normal transfer, full/empty, and wrap-around by hand.
5. SCALE   (4 min)  : Discuss PPA trade-offs, pipelining, CDC, or SVA verification extensions.`,
    coreConcepts: [
      {
        title: 'Clarifying Requirements Signals Seniority',
        beginnerExplanation:
          'Interviewers often give intentionally underspecified prompts ("Design a FIFO") to see if you ask about depth, synchronous vs asynchronous clocks, and reset polarity.',
        examFocus: 'Asking 3 sharp clarifying questions in the first 90 seconds immediately separates you from junior rote coders.',
        commonTrap: 'Assuming synchronous single-clock when the interviewer wanted an asynchronous CDC FIFO.',
      },
      {
        title: 'Top 8 Evergreen VLSI Whiteboard Prompts',
        beginnerExplanation:
          'Master these eight cold: (1) Async FIFO sizing & Gray pointers, (2) Sequence Detector FSM, (3) Divide-by-3 clock divider, (4) Setup/Hold skew math, (5) 2-FF & Pulse CDC, (6) Round-Robin Arbiter, (7) CMOS gate transistor sketching, (8) Bit manipulation in C/Python.',
        examFocus: 'Nearly every campus and lateral VLSI loop features at least 2–3 variations of these core eight.',
        commonTrap: 'Practicing obscure trivia while stumbling on a basic 50% duty-cycle divide-by-3 divider or Setup/Hold check.',
      },
      {
        title: 'Think Out Loud & Welcome Hints',
        beginnerExplanation:
          'Interviewers grade *how* you debug and adapt when given a new constraint ("Now what if the clock doubles to 2 GHz?").',
        examFocus: 'Narrate assumptions clearly, verify edge cases proactively, and treat interviewer follow-ups as collaborative design reviews.',
        commonTrap: 'Getting defensive when an interviewer points out a missing reset branch.',
      },
    ],
    visualTitle: 'Semiconductor Technical Interview Pipeline',
    visualSteps: [
      { title: 'Online Screening', caption: 'Pass timed digital, STA, C/Python, and Verilog/SV MCQ & coding filters.', highlightNode: 0 },
      { title: 'Clarify & Sketch', caption: 'Lock ports, latency, and timing waveforms before writing whiteboard RTL.', highlightNode: 1 },
      { title: 'Code & Dry-Run', caption: 'Write clean hardware and trace reset and boundary corner cases live.', highlightNode: 2 },
      { title: 'Project Defense', caption: 'Defend your capstone architecture, PPA numbers, and toughest bug fixes.', highlightNode: 3 },
    ],
    toolKind: 'certification-tracker',
    toolTitle: 'VLSI Interview & Certification Readiness Dashboard',
    keyTerms: [
      { term: 'Dry-Run Trace', meaning: 'Stepping through your whiteboard RTL cycle-by-cycle by hand to catch off-by-one bugs before finishing.' },
      { term: 'FIFO Depth Sizing', meaning: 'Classic interview calculation finding minimum FIFO depth to absorb burst writes without overflow.' },
      { term: 'Divide-by-3 (50%)', meaning: 'Classic sequential puzzle combining posedge and negedge flip-flops (`OR`ed) to achieve exact 50% duty cycle.' },
      { term: 'Resume Defensibility', meaning: 'Golden rule: never write any tool, protocol, or project on your resume you cannot explain deeply.' },
    ],
    examQuestions: [
      {
        question: 'A producer writes bursts of 100 words at 100 MHz (1 word/cycle) into a FIFO while a consumer reads at 80 MHz (1 word/cycle, idle 0 cycles during burst). What is the minimum FIFO depth to prevent overflow?',
        options: ['10 entries', '20 entries', '80 entries', '100 entries'],
        correctIndex: 1,
        explanation: 'Write time for 100 words = 100 × 10 ns = 1000 ns. In 1000 ns, consumer reads 1000 ns / 12.5 ns = 80 words. Minimum FIFO depth = 100 − 80 = 20 entries!',
        difficulty: 'Intermediate',
      },
      {
        question: 'In a live VLSI whiteboard round, the interviewer asks "Design a FIFO." What should you do in the first 60 seconds?',
        options: [
          'Start writing `always_ff` silently',
          'Clarify sync vs async clocks, depth/width, reset polarity, latency, and full/empty/almost-full requirements',
          'Ask for a completely different question',
          'Draw a power mesh first',
        ],
        correctIndex: 1,
        explanation: 'Clarifying constraints upfront demonstrates real silicon engineering discipline and prevents solving the wrong problem.',
        difficulty: 'Beginner',
      },
      {
        question: 'How do you generate a divide-by-3 clock with an EXACT 50% duty cycle from a 50% input clock?',
        options: [
          'Use only a single posedge flip-flop',
          'Generate a 1-cycle-high mod-3 pulse on `posedge clk`, delay a copy by half a cycle on `negedge clk`, and OR the two signals',
          'Connect an inverter to the clock',
          'It is mathematically impossible',
        ],
        correctIndex: 1,
        explanation: 'OR-ing a 1-cycle posedge pulse with its half-cycle negedge-shifted copy produces a 1.5-cycle HIGH / 1.5-cycle LOW (50% duty cycle) divide-by-3 waveform.',
        difficulty: 'Advanced',
      },
      {
        question: 'In a C/SystemVerilog coding test, what does the classic bitwise idiom `(n > 0) && ((n & (n - 1)) == 0)` check?',
        options: [
          'Whether `n` is an odd number',
          'Whether `n` is an exact power of 2 (strictly one bit set)',
          'Whether `n` is negative',
          'Whether `n` is divisible by 3',
        ],
        correctIndex: 1,
        explanation: 'Subtracting 1 clears the lowest set bit and sets all lower bits; ANDing with `n` yields 0 iff `n` has exactly one `1` bit.',
        difficulty: 'Beginner',
      },
    ],
  },
  {
    id: 'certification-final-exams',
    number: 20,
    code: '20',
    sectionId: 'career-certification-prep',
    title: 'VLSI Certification Preparation, Final Examinations and Skill Validation',
    tagline: 'Complete the comprehensive cross-domain final examination and generate your SILQORIX VLSI Skill Certificate.',
    estimatedMinutes: 25,
    passThresholdPct: 75,
    plainEnglishIntro:
      'You have trained across every layer of semiconductor engineering—from electrical transients, silicon physics, and digital logic through SystemVerilog RTL, UVM/Formal verification, CDC/Low Power, Synthesis, STA, and Physical Design sign-off. This final comprehensive exam integrates all five tracks and unlocks your live SILQORIX VLSI Skill Validation Certificate right inside the interactive credential tracker below.',
    analogyTitle: 'The Engineering Licensing Capstone Board Exam',
    analogyBody:
      'A final certification examination validates not just isolated chapter recall, but your ability to connect the dots end-to-end—linking an RTL coding choice to its verification assertion, STA timing arc, and physical layout impact.',
    learningObjectives: [
      'Synthesize cross-domain concepts spanning Physics, Digital, RTL, Verification, STA, and Physical Design.',
      'Track live completion scores across all 20 SILQORIX assessments inside the Certification Dashboard.',
      'Generate and review your verified SILQORIX VLSI Competency Tier credential.',
    ],
    testedCompetencies: [
      'Full-stack RTL-to-GDSII cross-domain synthesis',
      'End-to-end timing, verification, CDC & physical judgment',
      'Final certification exam mastery (>=75% pass)',
    ],
    evaluationFormats: [
      'Cross-domain comprehensive final examination',
      'Live multi-assessment mastery tracker',
      'Personalized SILQORIX Skill Certificate preview',
    ],
    commonPitfalls: [
      'Rushing through multi-domain scenarios without checking which design stage the question targets',
      'Leaving individual domain exams unfinished before taking the comprehensive final',
      'Forgetting to pair certification credentials with live GitHub projects and lab proofs',
    ],
    samplePromptLabel: 'Certification Tiers',
    samplePromptTitle: 'SILQORIX VLSI Skill Validation Credential Tiers',
    samplePromptContent: `CREDENTIAL TIER                | REQUIREMENT
-------------------------------+----------------------------------------------------
Foundational VLSI Certified    | Complete >= 5 assessments with >= 75% pass score
Associate VLSI Engineer        | Complete >= 12 assessments with >= 75% pass score
Master Silicon Specialist      | Complete all 20 assessments with >= 80% average`,
    coreConcepts: [
      {
        title: 'Connecting Every Stage of the Chip Lifecycle',
        beginnerExplanation:
          'True mastery means seeing how one RTL line flows into a verification assertion, a synthesized gate, a timing arc, and a copper wire on silicon.',
        examFocus: 'Final exam questions intentionally bridge two domains (e.g., RTL + STA, or CDC + Verification).',
        commonTrap: 'Treating Front-End and Back-End as completely separate universes.',
      },
      {
        title: 'Continuous Calibration Beyond Certification',
        beginnerExplanation:
          'Process nodes evolve from FinFET to GAA nanosheets and chiplets—but first principles (RC delay, Setup/Hold, CDC, Verification rigor) stay timeless.',
        examFocus: 'Retake timed domain exams before major interviews to keep quantitative speed razor-sharp.',
        commonTrap: 'Stopping active practice after passing once.',
      },
      {
        title: 'Showcasing Your Validated Profile',
        beginnerExplanation:
          'Combine your certified competency tier with your ALU, UART, FIFO, and Mini-SoC capstone portfolio for maximum hiring impact.',
        examFocus: 'Use the interactive Certificate Tracker below to audit your exact strengths and remaining exam targets.',
        commonTrap: 'Under-presenting your verified breadth across RTL, Verification, and Physical Design.',
      },
    ],
    visualTitle: 'SILQORIX Final Certification & Skill Validation Path',
    visualSteps: [
      { title: 'Audit 20 Exams', caption: 'Review live scores across Foundations, Core, Domain, Practical, and Career tracks.', highlightNode: 0 },
      { title: 'Close Final Gaps', caption: 'Retake any assessment below 75% until every core pillar is certified.', highlightNode: 1 },
      { title: 'Pass Final Board', caption: 'Clear the cross-domain comprehensive examination under Timed Mode.', highlightNode: 2 },
      { title: 'Unlock Credential', caption: 'View your personalized SILQORIX VLSI Competency Certificate and next-step plan.', highlightNode: 3 },
    ],
    toolKind: 'certification-tracker',
    toolTitle: 'SILQORIX Live Certification Tracker & Skill Certificate Generator',
    keyTerms: [
      { term: 'Comprehensive Final', meaning: 'Cross-domain examination testing integrated understanding from physics through GDSII sign-off.' },
      { term: 'Skill Validation', meaning: 'Objective verification of engineering proficiency via scored exams and rubric-evaluated projects.' },
      { term: 'Competency Tier', meaning: 'Earned credential level (Foundational, Associate, or Master) based on verified exam scores.' },
      { term: 'Full-Flow Fluency', meaning: 'Ability to reason accurately across RTL, Verification, Synthesis, STA, and Physical Design.' },
    ],
    examQuestions: [
      {
        question: 'A 200 MHz synchronous chip passes RTL simulation 100% cleanly, passes LEC after synthesis, passes Setup STA (+120 ps), has Hold slack = −18 ps, and passes Magic DRC (0 errors). Is it ready for foundry tape-out?',
        options: [
          'Yes—Setup is positive and DRC is 0',
          'NO—any negative Hold slack (−18 ps) will cause permanent silicon failure at all clock frequencies until fixed with Hold ECO buffers',
          'Yes—just run the chip at 100 MHz instead',
          'Yes—simulation passed 100%',
        ],
        correctIndex: 1,
        explanation: 'Hold closure is strictly non-negotiable; negative Hold slack breaks silicon regardless of clock speed and must be fixed before GDSII release.',
        difficulty: 'Intermediate',
      },
      {
        question: 'Which end-to-end artifact chain accurately traces a digital chip from design intent to foundry photomask?',
        options: [
          'GDSII → RTL → Testbench → Spec',
          'Spec (.md) → RTL (.sv) + Constraints (.sdc) → Gate Netlist (.v) → Routed Layout (.def) + Parasitics (.spef) → Tape-Out (.gds)',
          'VCD → SPICE → Makefile → Python',
          'Liberty (.lib) → RTL (.sv) → UVM → Verilog',
        ],
        correctIndex: 1,
        explanation: 'Every modern ASIC progresses cleanly through Spec → RTL/SDC → Synthesized Netlist → Placed/Routed DEF + SPEF → Signed-Off GDSII.',
        difficulty: 'Beginner',
      },
      {
        question: 'You are reviewing an RTL-to-GDSII SoC where an 8-bit status bus crosses from a 300 MHz PCIe clock to a 100 MHz CPU clock, and the PCIe block can power down during sleep. Which TWO hardware structures are mandatory at that boundary?',
        options: [
          'Only a resistor and a 7-segment display',
          'A multi-bit CDC synchronizer (e.g., Async Gray FIFO / Handshake) AND UPF Isolation Cells clamped in the always-ON CPU domain',
          'Eight parallel 2-FF synchronizers and zero isolation cells',
          'A ripple clock divider and an inferred latch',
        ],
        correctIndex: 1,
        explanation: 'Multi-bit async crossings require safe CDC synchronization, and power-gated boundaries require UPF isolation cells to stop X-state crowbar currents.',
        difficulty: 'Advanced',
      },
      {
        question: 'Why are BOTH Functional Verification (UVM/SVA) and Formal Logic Equivalence Checking (LEC) required in a tape-out flow?',
        options: [
          'They test the exact same thing twice',
          'Functional verification proves the RTL meets the specification; LEC proves the synthesized/optimized gate netlist still matches that verified RTL 100%',
          'LEC replaces all testbenches',
          'UVM checks metal spacing DRC rules',
        ],
        correctIndex: 1,
        explanation: 'Verification validates spec-to-RTL correctness; LEC validates RTL-to-Gate equivalence after synthesis and ECOs.',
        difficulty: 'Intermediate',
      },
    ],
  },
];
