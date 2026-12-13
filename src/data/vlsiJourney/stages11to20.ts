import type { VlsiStageItem } from './types.ts';

export const VLSI_STAGES_11_TO_20: VlsiStageItem[] = [
  /* ==================== PHASE 3 CONT. (STAGES 11–14) ==================== */
  {
    number: 11,
    code: '11',
    id: 'functional-verification',
    title: 'Functional Verification',
    tagline: 'Stress-testing the chip to perfection with Constrained-Random UVM testbenches, Scoreboards, Assertions (SVA), and Coverage Closure.',
    estimatedMinutes: 8,
    phaseNumber: 3,
    inputs: ['Verified Smoke-Clean RTL', 'Verification Plan (vPlan)', 'Golden Reference Model'],
    outputs: ['UVM Regression Suite', '100% Code & Functional Coverage', 'Bug-Free Verification Signoff'],
    tools: ['SystemVerilog UVM', 'VCS / Xcelium / Questa', 'Palladium / ZeBu Emulators'],
    labKind: 'verification-cdc-upf',
    labTitle: 'UVM Coverage Closure & Random Verification Simulator',
    labPrompt: 'Run constrained-random seeds, inspect functional vs. code coverage gaps, and observe how UVM traps elusive corner-case bugs.',
    learningObjectives: [
      'Explain why Functional Verification often consumes 50–70% of total chip engineering effort',
      'Trace the UVM testbench architecture: Sequencer → Driver → Monitor → Scoreboard + Reference Model',
      'Distinguish Code Coverage (lines/branches hit) from Functional Coverage (spec features & corner cases proven)',
    ],
    plainEnglishIntro:
      'Directed tests only check scenarios a human remembered to write—yet the deadliest silicon bugs hide in bizarre unexpected overlaps (like an interrupt arriving on the EXACT clock cycle a cache line evicts while a DMA stalls!). Functional Verification uses SystemVerilog UVM and constrained-random testing to bombard the chip with millions of brutal legal scenarios until every corner is proven airtight.',
    analogyTitle: 'Automated Crash-Test & Stress Laboratory',
    analogyBody:
      'Driving a new car around a sunny parking lot is Stage 10 Simulation. Driving it through 10,000 randomized combinations of blizzards, potholes, emergency braking, and steep hills while sensors score every millisecond is Stage 11 Functional Verification!',
    coreConcepts: [
      {
        title: 'Constrained-Random UVM Architecture',
        beginnerExplanation:
          'Universal Verification Methodology (UVM) organizes reusable verification components: Generators create legal randomized traffic, Drivers wiggle DUT pins, Monitors observe responses, and Scoreboards compare results live against an independent golden model.',
        engineeringNote:
          'Randomizing with a reproducible `seed` lets you uncover rare bugs overnight AND replay the exact failing sequence deterministically the next morning!',
        realWorldExample:
          'One UVM testbench can run 10,000 random seeds across a server farm overnight, discovering a rare 3-way bus deadlock no human would ever think to hand-code.',
      },
      {
        title: 'Code Coverage vs. Functional Coverage',
        beginnerExplanation:
          'Code Coverage asks: "Did our tests execute every line, `if/else` branch, and FSM state in the RTL?" Functional Coverage asks: "Did we actually test every feature and nasty cross-scenario promised in the Chip Specification?" You need BOTH near 100%!',
        engineeringNote:
          '100% code coverage can still miss a completely unimplemented feature—which is why Functional Covergroups tied directly to the vPlan are mandatory.',
        realWorldExample:
          'A `cross` coverpoint explicitly tracks whether `fifo_full` was hit simultaneously with `axi_burst_wrap` and `low_power_wakeup`.',
      },
      {
        title: 'SystemVerilog Assertions (SVA) & Hardware Emulation',
        beginnerExplanation:
          'Assertions act like built-in watchdogs embedded right inside the design ("if `req` goes high, `ack` MUST arrive within 1–4 cycles"). For massive full-chip tests booting Linux, teams compile RTL onto hardware Emulators (Palladium/ZeBu) running 1,000× faster than software!',
        engineeringNote:
          'Immediate and concurrent SVA pinpoint the exact micro-event where a protocol rule breaks rather than waiting 5,000 cycles for corrupted output.',
        realWorldExample:
          'Full smartphone SoCs boot Android on a hardware emulator months before tapeout to verify real software drivers against RTL.',
      },
    ],
    visualSteps: [
      { title: 'Generate Constrained-Random Stimulus', narration: 'UVM sequences flood the DUT with thousands of legal randomized bursts, stalls, errors, and simultaneous events.', takeaway: 'Randomization uncovers subtle corner cases humans overlook.' },
      { title: 'Check Live via Scoreboard & SVA', narration: 'Independent reference models and inline SVA assertions flag any single-bit mismatch or protocol violation immediately.', takeaway: 'Automated scoring turns millions of cycles into instant pass/fail insight.' },
      { title: 'Close Code & Functional Coverage', narration: 'Analyze coverage holes, write targeted constraints until both Code and Functional Coverage reach signoff goals.', takeaway: 'Verification signoff proves the chip obeys its spec under extreme stress.' },
    ],
    keyTerms: [
      { term: 'UVM', simpleMeaning: 'Universal Verification Methodology—the industry-standard SystemVerilog framework for scalable, constrained-random chip verification.', whereUsed: 'ASIC/SoC DV (Design Verification) teams worldwide.' },
      { term: 'Coverage Closure', simpleMeaning: 'The metric-driven process of proving every RTL line and every specified scenario/corner case has been thoroughly tested.', whereUsed: 'Tapeout readiness signoff.' },
      { term: 'SVA (Assertions)', simpleMeaning: 'Executable SystemVerilog timing/protocol rules that continuously monitor signals and flag violations immediately.', whereUsed: 'Simulation, UVM VIPs, and Formal Verification.' },
    ],
    quiz: [
      {
        question: 'Why is 100% Code Coverage alone NOT sufficient to declare verification complete?',
        options: ['Code coverage only checks lines that exist in RTL—it cannot detect missing spec features or untested cross-combinations (Functional Coverage)', 'Code coverage only works on analog resistors', 'Code coverage automatically fixes bugs'],
        correctIndex: 0,
        explanation: 'You must combine Code Coverage with spec-driven Functional Coverage to verify both existing code and required feature interactions.',
      },
      {
        question: 'What is the role of the Scoreboard inside a UVM testbench?',
        options: ['It compares actual DUT outputs captured by monitors against expected outputs from an independent golden reference model', 'It draws physical copper layout', 'It manufactures photomasks'],
        correctIndex: 0,
        explanation: 'The Scoreboard automatically checks every transaction end-to-end without manual waveform inspection.',
      },
    ],
  },
  {
    number: 12,
    code: '12',
    id: 'formal-verification',
    title: 'Formal Verification',
    tagline: 'Using mathematical proofs—not random tests—to PROVE critical properties (no deadlock, no FIFO overflow, secure isolation) across EVERY possible input!',
    estimatedMinutes: 7,
    phaseNumber: 3,
    inputs: ['RTL Design', 'SVA Properties (Assert / Assume / Cover)'],
    outputs: ['Mathematical Proofs (PROVEN)', 'Minimal Counterexample Waveforms (CEX)', 'Formal Signoff Report'],
    tools: ['Cadence JasperGold', 'Synopsys VC Formal', 'Siemens Questa Formal'],
    labKind: 'verification-cdc-upf',
    labTitle: 'Formal Property Proof & Counterexample Explorer',
    labPrompt: 'Inspect how Formal engines mathematically explore 100% of reachable states—and generate shortest counterexample traces when a bug exists.',
    learningObjectives: [
      'Contrast Dynamic Simulation (sampling test cases) with Formal Verification (exhaustive mathematical proof)',
      'Write the three core formal directives: `assume` (legal input rules), `assert` (must-hold property), and `cover` (reachability check)',
      'Identify ideal targets for Formal: arbiters, FIFOs, bus protocols, deadlocks, security paths, and FSMs',
    ],
    plainEnglishIntro:
      'Even a billion random simulation cycles cover only a tiny speck of a 64-bit chip’s 2⁶⁴ possible states. Formal Verification takes a completely different path: it converts your RTL and SystemVerilog Assertions into mathematical equations and uses powerful SAT/BDD solvers to PROVE—with 100% mathematical certainty—whether a bug can EVER exist!',
    analogyTitle: 'Testing 100 Bridges vs. Mathematical Proof',
    analogyBody:
      'Simulation checks whether a formula holds for 10,000 test numbers. Formal verification proves the theorem for ALL integers up to infinity—or hands you the single shortest counterexample showing exactly how it breaks!',
    coreConcepts: [
      {
        title: 'Exhaustive Proof vs. Shortest Counterexample (CEX)',
        beginnerExplanation:
          'Give a Formal tool an assertion like "This arbiter can NEVER grant two masters at the same time." Either it returns PROVEN (mathematically impossible for ANY input sequence!), or it returns a Counterexample (CEX): the shortest 6-cycle waveform showing the exact bug!',
        engineeringNote:
          'No testbench or driver is required—saving huge setup time on control-intensive blocks like arbiters, FIFOs, and cache controllers.',
        realWorldExample:
          'Intel famously adopted Formal Verification on floating-point arithmetic units after the 1994 Pentium FDIV bug cost $475M.',
      },
      {
        title: 'Assumptions, Assertions & Over-Constraining Traps',
        beginnerExplanation:
          'Formal explores every input combination, so `assume` rules specify legal environment behavior (e.g., "don’t push when FIFO is full"). Always pair `assume` with `cover` checks so you don’t accidentally over-constrain and make real bugs unreachable!',
        engineeringNote:
          'State-space explosion limits full formal proofs on huge multipliers or deep memories—handled via abstraction, cutpoints, and bounded proofs.',
        realWorldExample:
          'Formal apps (FPV, Connectivity, Security Path, Register Check) verify SoC muxing and secret-key isolation exhaustively in hours.',
      },
      {
        title: 'Liveness & Deadlock Freedom',
        beginnerExplanation:
          'Beyond safety ("bad thing never happens"), Formal proves liveness ("every request is EVENTUALLY granted—zero livelock or starvation!").',
        engineeringNote:
          'Catching a subtle 14-cycle deadlock mathematically before RTL freeze is one of Formal’s highest-ROI superpowers.',
        realWorldExample:
          'Formal proves an AXI crossbar never deadlocks even under arbitrary slave stall patterns.',
      },
    ],
    visualSteps: [
      { title: 'Encode RTL & SVA as Math', narration: 'Formal engine compiles RTL state transitions and SVA assertions into symbolic Boolean logic formulas.', takeaway: 'Zero testbench stimulus code required.' },
      { title: 'Explore All Reachable States', narration: 'SAT/SMT solvers search mathematically across all possible input sequences simultaneously.', takeaway: 'Covers corner cases random simulation might miss for years.' },
      { title: 'Output Proof or Shortest CEX', narration: 'Delivers either an airtight mathematical PROOF or the shortest reproducible bug trace to fix immediately.', takeaway: 'Formal + UVM together form modern gold-standard verification.' },
    ],
    keyTerms: [
      { term: 'Formal Property Verification (FPV)', simpleMeaning: 'Using mathematical solvers to exhaustively prove or disprove SVA assertions on RTL.', whereUsed: 'Arbiters, FIFOs, security, protocols, and FSMs.' },
      { term: 'Counterexample (CEX)', simpleMeaning: 'The shortest exact input waveform produced by a formal solver proving how an assertion can be violated.', whereUsed: 'Rapid root-cause RTL bug fixing.' },
      { term: 'State-Space Explosion', simpleMeaning: 'Exponential growth in internal states on wide datapaths that requires abstraction or bounded formal analysis.', whereUsed: 'Formal complexity management.' },
    ],
    quiz: [
      {
        question: 'What is the unique superpower of Formal Verification compared to random dynamic simulation?',
        options: ['It mathematically explores all possible legal input sequences to prove a property holds universally or produce a counterexample', 'It requires writing 50,000 lines of UVM drivers', 'It runs physical DRC on copper masks'],
        correctIndex: 0,
        explanation: 'Formal solvers mathematically prove assertions across the entire reachable state space rather than sampling random trajectories.',
      },
      {
        question: 'Why must Formal engineers always run `cover` checks alongside `assume` constraints?',
        options: ['To verify they did not accidentally over-constrain inputs so tightly that legitimate operating states became unreachable', 'To increase clock frequency', 'To turn off power domains'],
        correctIndex: 0,
        explanation: 'Over-constraining `assume` rules can create vacuous false proofs; `cover` confirms interesting states remain reachable.',
      },
    ],
  },
  {
    number: 13,
    code: '13',
    id: 'cdc-rdc-analysis',
    title: 'CDC and RDC Analysis',
    tagline: 'Preventing invisible metastability corruption wherever signals cross between asynchronous Clock Domains (CDC) or Reset Domains (RDC).',
    estimatedMinutes: 7,
    phaseNumber: 3,
    inputs: ['Multi-Clock RTL', 'Clock & Reset Definitions (SDC / SGDC)'],
    outputs: ['CDC & RDC Clean Report', 'Verified Synchronizers & Async FIFOs', 'Gray-Code Proofs'],
    tools: ['Synopsys SpyGlass CDC', 'Siemens Questa CDC/RDC', 'Cadence Jasper CDC'],
    labKind: 'verification-cdc-upf',
    labTitle: 'Clock Domain Crossing (CDC) & Synchronizer Simulator',
    labPrompt: 'Test unsynchronized vs. 2-FF synchronized single-bit crossings and Gray-coded multi-bit Async FIFOs against metastability.',
    learningObjectives: [
      'Explain why normal RTL simulation NEVER catches metastability at asynchronous clock boundaries',
      'Pick the right CDC structure: 2-FF Synchronizer (1-bit level), Toggle/Handshake (pulses), Gray-Coded Async FIFO (multi-bit data)',
      'Understand Reset Domain Crossing (RDC) glitches when one domain resets while its neighbor stays active',
    ],
    plainEnglishIntro:
      'A real SoC has dozens of independent clocks (e.g., 3 GHz CPU, 125 MHz Ethernet, 48 MHz USB). Whenever a signal crosses directly between two unrelated clocks, it WILL eventually violate Setup/Hold time and trigger Metastability—corrupting data randomly on real silicon even though normal RTL simulation passed 100%!',
    analogyTitle: 'Passing a Package Between Two Moving Trains',
    analogyBody:
      'Throwing a box straight between two trains moving at unrelated speeds leads to dropped packages and chaos. Instead, you use a dedicated transfer station (a 2-FF Synchronizer or Async FIFO) engineered to hand items safely across speed boundaries!',
    coreConcepts: [
      {
        title: 'Single-Bit vs. Multi-Bit CDC Rules',
        beginnerExplanation:
          'A single slow control bit crosses cleanly through a 2-Flip-Flop Synchronizer (with zero combinational logic before the first FF!). NEVER synchronize a multi-bit bus with separate 2-FFs—bits can arrive on different cycles, creating garbled hybrid numbers ("data incoherency")!',
        engineeringNote:
          'Multi-bit buses MUST cross using a Gray-Coded Asynchronous FIFO (where only 1 pointer bit ever toggles at a time!) or a MUX-recirculation handshake.',
        realWorldExample:
          'If binary counter `0111` → `1000` crosses without Gray coding, skew can sample `1111` (15 instead of 7 or 8!)—instantly corrupting memory pointers.',
      },
      {
        title: 'Why Dedicated Static CDC Tools Are Mandatory',
        beginnerExplanation:
          'Standard Verilog simulators assume crisp 0s and 1s with zero real metastability. Static CDC tools trace every clock cone across the entire chip, flagging every missing synchronizer, combo-before-sync glitch, and reconvergence trap automatically.',
        engineeringNote:
          'Even after static checks pass, teams run Metastability-Injection simulations to confirm logic survives ±1 cycle random synchronizer jitter.',
        realWorldExample:
          'A single unflagged CDC crossing on a reset or interrupt line is one of the most common causes of mysterious "fails once every 3 hours in the lab" silicon bugs.',
      },
      {
        title: 'Reset Domain Crossing (RDC)',
        beginnerExplanation:
          'Even if two flip-flops share the SAME clock, if FF1 gets asynchronously reset while FF2 stays running, FF1’s sudden async drop to 0 can violate FF2’s Setup/Hold and inject metastability! That is an RDC violation.',
        engineeringNote:
          'RDC fixes include ordered reset sequencing (asserting reset safely), isolation clamps, or synchronizing reset de-assertion (Async Assert, Sync De-assert).',
        realWorldExample:
          'Resetting a crashed GPU block while the rest of the SoC stays awake requires strict RDC isolation so the shared NoC bus never hangs.',
      },
    ],
    visualSteps: [
      { title: 'Detect Every Asynchronous Boundary', narration: 'Static CDC/RDC engines trace every clock and reset tree to map every signal crossing between unrelated domains.', takeaway: 'Normal simulation is blind to metastability—CDC tools see every crossing.' },
      { title: 'Apply Proven Synchronizer Structures', narration: 'Use 2-FF syncs for 1-bit levels, Gray-coded Async FIFOs for data buses, and ordered resets for RDC boundaries.', takeaway: 'Never put combinational logic right in front of a 2-FF synchronizer.' },
      { title: 'Verify Reconvergence & Sign Off', narration: 'Confirm synchronized signals never reconverge inconsistently, achieving zero unwaived CDC/RDC errors.', takeaway: 'Clean CDC/RDC guarantees rock-solid multi-clock silicon.' },
    ],
    keyTerms: [
      { term: 'CDC (Clock Domain Crossing)', simpleMeaning: 'A signal passing from flip-flops clocked by one asynchronous clock into flip-flops clocked by another.', whereUsed: 'Multi-clock SoCs, peripherals, and SerDes interfaces.' },
      { term: 'Async FIFO (Gray Code)', simpleMeaning: 'A dual-clock buffer using Gray-coded pointers (1 bit changes per step) to transfer multi-bit data safely across clocks.', whereUsed: 'Universal multi-bit CDC bridge in VLSI.' },
      { term: 'RDC (Reset Domain Crossing)', simpleMeaning: 'A metastability hazard where a launch flip-flop resets asynchronously while its receiving flip-flop stays active.', whereUsed: 'Power-gated and independently resettable SoC subsystems.' },
    ],
    quiz: [
      {
        question: 'Why must you NEVER transfer an 8-bit binary data bus across asynchronous clocks using eight parallel 2-FF synchronizers?',
        options: ['Different bits can resolve on different destination clock edges, producing completely corrupted intermediate values (data incoherency)', '2-FF synchronizers cannot pass Logic 1', 'Eight flip-flops exceed chip area limits'],
        correctIndex: 0,
        explanation: 'Multi-bit buses require a Gray-coded Asynchronous FIFO or handshake MUX so the entire word arrives coherently.',
      },
      {
        question: 'What is a Reset Domain Crossing (RDC) hazard?',
        options: ['When a flip-flop in one reset domain resets asynchronously and toggles right at the capture edge of an active downstream flip-flop', 'When a chip has zero reset pins', 'When two resistors cross on a PCB'],
        correctIndex: 0,
        explanation: 'An asynchronous reset transition acts just like an asynchronous signal—requiring RDC isolation or sequenced resets.',
      },
    ],
  },
  {
    number: 14,
    code: '14',
    id: 'power-intent-low-power-verification',
    title: 'Power Intent and Low-Power Verification',
    tagline: 'Coding UPF (IEEE 1801) power intent, inserting Isolation Cells, Level Shifters, and Retention Flip-Flops, and running Power-Aware Simulation.',
    estimatedMinutes: 7,
    phaseNumber: 3,
    inputs: ['Multi-Domain RTL', 'Power Architecture Spec', 'Low-Power Cell Library'],
    outputs: ['Golden UPF File (IEEE 1801)', 'Power-Aware Sim Signoff', 'Static Low-Power Clean Report'],
    tools: ['Synopsys VC LP', 'Cadence Conformal Low Power', 'VCS / Xcelium PA-Sim'],
    labKind: 'verification-cdc-upf',
    labTitle: 'UPF Power-Domain Isolation & Retention Simulator',
    labPrompt: 'Power down a sleep domain and toggle Isolation Cells, Level Shifters, and Retention Registers to verify zero X-corruption on the Always-On domain.',
    learningObjectives: [
      'Explain why Power Intent is authored in a separate UPF (IEEE 1801) file rather than hard-coded inside RTL',
      'Identify the four special low-power cells: Power Switches, Isolation Cells, Level Shifters, and Retention Flip-Flops',
      'Verify power-down and wake-up sequences via Static Low-Power Checks and Power-Aware Simulation (PA-Sim)',
    ],
    plainEnglishIntro:
      'In a battery-powered smartphone or massive datacenter SoC, turning off idle blocks ("Power Gating") and running blocks at different voltages (DVFS) saves huge power—but creates terrifying electrical traps! If a sleeping block turns off to 0 V and floats into an awake block, it injects floating `X` corruption and short-circuit crowbar current unless guarded by special UPF low-power cells.',
    analogyTitle: 'Watertight Bulkhead Doors on a Submarine',
    analogyBody:
      'Before flooding or shutting down one submarine compartment (a sleeping Power Domain), you slam the watertight isolation doors shut so water (floating `X` voltages) never floods neighboring awake compartments—and save vital logbooks in a waterproof safe (Retention Registers) for instant wake-up!',
    coreConcepts: [
      {
        title: 'UPF (Unified Power Format — IEEE 1801)',
        beginnerExplanation:
          'Rather than cluttering functional Verilog with power wiring, engineers write a clean companion UPF script specifying every power domain, voltage rail, power switch, isolation clamp, level shifter, and retention rule.',
        engineeringNote:
          'The EXACT same Golden UPF flows through Power-Aware Simulation, Synthesis, Place-and-Route, and Signoff—keeping intent consistent from RTL to GDSII.',
        realWorldExample:
          'A single `set_isolation` UPF command automatically instructs synthesis to insert clamp-to-0/1 cells on every signal leaving a power-gated GPU block.',
      },
      {
        title: 'The Four Essential Low-Power Special Cells',
        beginnerExplanation:
          '(1) Power Switch (header/footer MOSFET cutting V_DD), (2) Isolation Cell (clamps sleeping outputs to clean 0 or 1), (3) Level Shifter (translates cleanly between 0.7 V and 1.1 V domains), and (4) Retention Flip-Flop (tiny always-on shadow latch saving state while main logic sleeps).',
        engineeringNote:
          'Forgetting a Level Shifter between a 0.7 V domain and a 1.1 V domain leaves the 1.1 V PMOS partly ON—burning continuous static short-circuit current!',
        realWorldExample:
          'Retention Flip-Flops let a smartwatch MCU wake from deep sleep in microseconds without rebooting its entire firmware state.',
      },
      {
        title: 'Static LP Checks & Power-Aware Simulation (PA-Sim)',
        beginnerExplanation:
          'Static tools (VC LP / Conformal LP) scan every domain crossing for missing isolation or level shifters. Power-Aware Simulation actually injects `X` across powered-down domains during simulation to prove your power-controller FSM follows the exact sequence: Clock-Off → Isolate → Save → Power-Off (and reverse on wake)!',
        engineeringNote:
          'Getting the sequence wrong by 1 cycle (releasing Isolation BEFORE powering up) immediately fires fatal `X` corruption in PA-Sim.',
        realWorldExample:
          'PA-Sim catches subtle power-controller FSM bugs where a reset fails to assert cleanly during wake-up.',
      },
    ],
    visualSteps: [
      { title: 'Author Golden UPF Power Intent', narration: 'Define power domains, supply voltages, isolation rules, level shifters, and retention registers alongside RTL.', takeaway: 'Separating power intent from logic keeps RTL clean and portable.' },
      { title: 'Run Static Low-Power Structural Audit', narration: 'Tools inspect every cross-domain wire to catch missing isolation cells, level shifters, or wrong rail power.', takeaway: 'Prevents floating inputs and cross-voltage crowbar shorts.' },
      { title: 'Verify Sleep/Wake in Power-Aware Sim', narration: 'Simulate live domain shutoff (`X` corruption) and wake-up sequencing to prove airtight low-power transitions.', takeaway: 'Phase 3 complete — RTL is verified functionally, formally, across clocks, and across power states!' },
    ],
    keyTerms: [
      { term: 'UPF (IEEE 1801)', simpleMeaning: 'Unified Power Format—the standard file describing chip power domains, voltages, switches, isolation, and retention.', whereUsed: 'Low-power verification, synthesis, and physical design.' },
      { term: 'Isolation Cell', simpleMeaning: 'A special gate clamping outputs of a powered-off block to a clean 0 or 1 so downstream awake logic never sees floating voltages.', whereUsed: 'Every output exiting a power-gated domain.' },
      { term: 'Level Shifter', simpleMeaning: 'A dual-rail circuit safely translating logic signals between two blocks running at different supply voltages.', whereUsed: 'Multi-voltage and DVFS SoCs.' },
    ],
    quiz: [
      {
        question: 'Why must an Isolation Cell be placed on signals traveling from a power-gated (sleeping) domain into an Always-On (awake) domain?',
        options: ['To clamp floating powered-off wires to a clean known 0 or 1, preventing short-circuit current and `X` logic corruption in the awake domain', 'To double the clock frequency', 'To replace SRAM caches'],
        correctIndex: 0,
        explanation: 'Unclamped powered-off wires float at mid-rail voltages, turning on both PMOS and NMOS in receiving gates and corrupting state.',
      },
      {
        question: 'What is the proper power-down sequence for a power-gated block?',
        options: ['Stop Clock → Enable Isolation → Save Retention State → Turn OFF Power Switch', 'Turn OFF Power Switch first, then enable Isolation later', 'Remove Ground wire while clock runs at max speed'],
        correctIndex: 0,
        explanation: 'Clocks must stop and isolation must clamp outputs safely BEFORE power is cut so zero glitches escape into awake logic.',
      },
    ],
  },

  /* ==================== PHASE 4 (STAGES 15–18) ==================== */
  {
    number: 15,
    code: '15',
    id: 'logic-synthesis',
    title: 'Logic Synthesis',
    tagline: 'Translating abstract verified RTL into an optimized Gate-Level Netlist of real foundry CMOS standard cells targeting exact PPA constraints.',
    estimatedMinutes: 8,
    phaseNumber: 4,
    inputs: ['Verified RTL', 'Foundry Standard Cell Library (.lib)', 'Timing Constraints (SDC) & UPF'],
    outputs: ['Gate-Level Netlist (.v)', 'Area / Power / Timing Reports', 'Mapped Constraints'],
    tools: ['Synopsys Fusion Compiler / DC', 'Cadence Genus', 'Yosys (Open Source)'],
    labKind: 'synthesis-dft-sta',
    labTitle: 'Synthesis, DFT Scan, LEC & Pre-Layout STA Lab',
    labPrompt: 'Tune target frequency, Multi-V_T mix, and DFT scan insertion to observe synthesized gate area, timing slack, and fault coverage.',
    learningObjectives: [
      'Trace the 3 internal steps of Logic Synthesis: Translation (GTECH) → Optimization → Technology Mapping',
      'Understand the essential inputs: RTL, Standard Cell `.lib` timing/power models, and SDC constraints',
      'Apply synthesis PPA levers: clock gating (ICG), Multi-V_T cell selection, retiming, and physical-aware synthesis',
    ],
    plainEnglishIntro:
      'Logic Synthesis is the magical automated compiler of hardware engineering! You feed in your human-readable SystemVerilog RTL, a catalog of pre-designed foundry CMOS gates (`.lib`), and your speed goal (`SDC` clock period). Out comes a Gate-Level Netlist composed of millions of real NAND, NOR, AOI, MUX, and DFF standard cells optimized for Power, Performance, and Area!',
    analogyTitle: 'Compiling High-Level Code Into Native Machine Instructions',
    analogyBody:
      'Just as a C compiler translates `sum = a + b;` into exact CPU machine instructions tuned for a target processor, Logic Synthesis translates Verilog equations into exact CMOS standard cells tuned for a specific foundry node!',
    coreConcepts: [
      {
        title: 'Translation → Boolean Optimization → Tech Mapping',
        beginnerExplanation:
          'First, the tool parses RTL into generic unmapped gates (Translation). Second, it simplifies Boolean equations and shares common adders/MUXes (Optimization). Third, it picks real foundry cells (NAND2X2, DFFQX1, HVT vs. LVT) matching your `.lib` file (Technology Mapping).',
        engineeringNote:
          'Liberty (`.lib`) files contain lookup tables of exact cell delay and switching power as a function of input transition slew and output load capacitance.',
        realWorldExample:
          'Changing one target clock constraint from 500 MHz to 1.5 GHz makes synthesis automatically swap ripple adders for Kogge-Stone trees and upscale weak X1 gates to fast X4 LVT cells!',
      },
      {
        title: 'SDC Constraints: Telling the Tool What Matters',
        beginnerExplanation:
          'Without Synopsys Design Constraints (`SDC`), synthesis has no idea how fast your clock runs, when external pin signals arrive, or which paths are false/multi-cycle.',
        engineeringNote:
          'Garbage SDC in = garbage silicon out! Over-constraining wastes huge power and area; under-constraining yields slow silicon.',
        realWorldExample:
          'Core SDC commands: `create_clock`, `set_input_delay`, `set_output_delay`, `set_false_path`, and `set_multicycle_path`.',
      },
      {
        title: 'Physical-Aware Synthesis & Clock Gating',
        beginnerExplanation:
          'At 5 nm and 3 nm, wire delay rivals gate delay—so modern Physical-Aware Synthesis uses an early floorplan to estimate real wire lengths while mapping gates, and automatically inserts Integrated Clock Gating (ICG) cells to silence idle registers!',
        engineeringNote:
          'Automatic ICG insertion routinely slashes dynamic clock-tree power by 30–50% with negligible area overhead.',
        realWorldExample:
          'If a 64-bit register only loads new data 10% of cycles, one tiny ICG cell stops its clock toggling during the other 90%!',
      },
    ],
    visualSteps: [
      { title: 'Elaborate RTL + Read `.lib` & SDC', narration: 'Compile SystemVerilog into generic logic while loading foundry standard-cell timing tables and clock targets.', takeaway: 'Clean SDC constraints steer every PPA optimization.' },
      { title: 'Optimize & Map to Standard Cells', narration: 'Minimize Boolean depth, insert clock-gating ICG cells, and select optimal drive strengths and HVT/LVT flavors.', takeaway: 'Synthesis balances speed on critical paths with low leakage elsewhere.' },
      { title: 'Output Gate-Level Netlist', narration: 'Emit a technology-mapped Verilog netlist of concrete foundry gates ready for DFT scan insertion.', takeaway: 'Abstract code has officially become real CMOS logic gates!' },
    ],
    keyTerms: [
      { term: 'Gate-Level Netlist', simpleMeaning: 'A structural Verilog file listing every exact foundry standard-cell instance and all wires connecting them.', whereUsed: 'Output of Synthesis; input to DFT and Physical Design.' },
      { term: 'Liberty File (.lib)', simpleMeaning: 'Foundry-provided timing, power, and capacitance lookup tables characterizing every standard cell across PVT corners.', whereUsed: 'Synthesis and Static Timing Analysis.' },
      { term: 'SDC Constraints', simpleMeaning: 'Synopsys Design Constraints file specifying clocks, I/O delays, and timing exceptions.', whereUsed: 'Synthesis, Place-and-Route, and Signoff STA.' },
    ],
    quiz: [
      {
        question: 'What are the three mandatory primary inputs required by a Logic Synthesis tool?',
        options: ['Verified RTL code, Foundry Standard Cell Libraries (`.lib`), and Timing Constraints (`SDC`)', 'Finished silicon wafers, plastic epoxy, and solder balls', 'Only a Python script'],
        correctIndex: 0,
        explanation: 'Synthesis needs the design (RTL), the available gate catalog (`.lib`), and the speed/timing targets (`SDC`).',
      },
      {
        question: 'How does automatic Integrated Clock Gating (ICG) during synthesis reduce chip power?',
        options: ['It turns off the clock toggling to flip-flop banks whenever their enable signal is inactive, cutting dynamic switching power', 'It lowers silicon bandgap to 0 eV', 'It deletes half the registers'],
        correctIndex: 0,
        explanation: 'Clock networks toggle constantly; gating clocks to idle registers eliminates huge wasted C·V²·f power.',
      },
    ],
  },
  {
    number: 16,
    code: '16',
    id: 'dft-implementation',
    title: 'DFT Implementation',
    tagline: 'Designing for Testability so factories can catch tiny microscopic defects on billions of transistors in milliseconds: Scan Chains, ATPG, MBIST, and JTAG.',
    estimatedMinutes: 7,
    phaseNumber: 4,
    inputs: ['Synthesized Gate Netlist', 'Test Coverage Goals (>99%)', 'SRAM Macro List'],
    outputs: ['Scan-Inserted Netlist', 'ATPG Test Patterns (STIL/WGL)', 'MBIST & JTAG Logic'],
    tools: ['Siemens Tessent', 'Synopsys DFTMAX / TestMAX', 'Cadence Modus'],
    labKind: 'synthesis-dft-sta',
    labTitle: 'DFT Scan Chain & Fault Coverage Lab',
    labPrompt: 'Toggle DFT Scan Chain insertion and Compression ratio to see stuck-at fault coverage, test time, and area trade-offs.',
    learningObjectives: [
      'Explain why functional tests alone cannot detect microscopic manufacturing defects inside a 10B-transistor chip',
      'Trace how Scan Chains turn internal flip-flops into giant shift registers for total controllability and observability',
      'Distinguish ATPG (Stuck-at & At-Speed Transition faults), MBIST (for SRAMs), and Boundary Scan (JTAG IEEE 1149.1)',
    ],
    plainEnglishIntro:
      'Even if your RTL is 100% bug-free, real semiconductor manufacturing is never 100% perfect—a stray 10 nm dust particle can short a single transistor to ground! Design for Testability (DFT) builds special self-test highways directly into the chip so factory testers can verify >99% of internal gates in a fraction of a second.',
    analogyTitle: 'Built-In Diagnostic Ports on a Modern Car Engine',
    analogyBody:
      'Instead of tearing an entire car apart to find one faulty spark plug, mechanics plug into the OBD-II diagnostic port and query every sensor directly. DFT adds microscopic test access straight into every flip-flop and SRAM inside the chip!',
    coreConcepts: [
      {
        title: 'Scan Chains: Total Controllability & Observability',
        beginnerExplanation:
          'DFT replaces normal D Flip-Flops with Scan Flip-Flops (adding a tiny 2:1 MUX on D). During normal operation, the chip runs freely; in Test Mode (`SE = 1`), ALL flip-flops link head-to-tail into giant shift registers so testers can shift in any internal state, pulse 1 capture clock, and shift out the result!',
        engineeringNote:
          'On-chip Test Compression (EDT / X-Compact) fans out a few chip scan pins into hundreds of parallel short internal scan chains, slashing ATE tester time and memory by 50–100×.',
        realWorldExample:
          'Every single scan flip-flop lets factory testers inspect buried combinational logic 50 levels deep inside a CPU core.',
      },
      {
        title: 'ATPG: Stuck-At & At-Speed Transition Faults',
        beginnerExplanation:
          'Automated Test Pattern Generation (ATPG) tools compute compact test vectors proving every single wire can cleanly toggle both 0 and 1 (Stuck-At faults) AND switch fast enough at full operating clock speed (Transition / Path-Delay faults).',
        engineeringNote:
          'Automotive/safety chips typically require >99% Stuck-At coverage and >90% At-Speed Transition coverage to keep Defective Parts Per Million (DPPM) near zero.',
        realWorldExample:
          'A resistive via defect might pass slow Stuck-At testing yet fail real 3 GHz operation—At-Speed Launch-on-Capture ATPG catches it!',
      },
      {
        title: 'MBIST (Memory Built-In Self-Test) & JTAG',
        beginnerExplanation:
          'Scan chains test logic, but dense SRAM caches need dedicated on-chip MBIST engines that run fast March read/write algorithms across millions of memory cells automatically—and even swap defective rows with spare redundancy rows! JTAG (IEEE 1149.1) provides the standard 4-5 pin external test/debug tap.',
        engineeringNote:
          'Memory Repair (BISR) using on-chip eFuses rescues wafers with minor SRAM bit defects, dramatically improving fab yield!',
        realWorldExample:
          'When a brand-new server chip powers up in the fab, MBIST tests 256 MB of SRAM in milliseconds and automatically fuses around 3 faulty rows.',
      },
    ],
    visualSteps: [
      { title: 'Swap DFFs into Scan Flip-Flops', narration: 'Replace standard flip-flops with muxed Scan DFFs and stitch them into balanced compressed scan chains.', takeaway: 'Grants direct pin-level visibility into every internal node.' },
      { title: 'Insert MBIST & JTAG Tap', narration: 'Wrap every SRAM macro with self-test MBIST + spare-row repair logic controlled via IEEE 1149.1 JTAG.', takeaway: 'Protects silicon yield across huge on-chip memories.' },
      { title: 'Generate High-Coverage ATPG Vectors', narration: 'Compute Stuck-At and At-Speed test patterns achieving >99% fault detection for Phase 6 & 7 factory testers.', takeaway: 'DFT ensures defective chips never reach customers.' },
    ],
    keyTerms: [
      { term: 'Scan Chain', simpleMeaning: 'Internal flip-flops temporarily chained into shift registers in test mode to control and observe internal logic.', whereUsed: 'Standard ASIC DFT architecture.' },
      { term: 'ATPG', simpleMeaning: 'Automated Test Pattern Generation—software generating minimal test vectors to catch physical stuck-at and delay defects.', whereUsed: 'Factory wafer sort and final chip testing.' },
      { term: 'MBIST', simpleMeaning: 'Memory Built-In Self-Test—autonomous on-chip hardware engines that test and repair SRAM arrays at full speed.', whereUsed: 'All SoCs containing embedded SRAM.' },
    ],
    quiz: [
      {
        question: 'How does Scan Chain insertion solve the challenge of testing deeply buried internal logic inside a huge chip?',
        options: ['It adds a tiny test MUX to each flip-flop so all registers can shift test data in and shift captured results out during Test Mode', 'It drills optical holes through the silicon wafer', 'It slows the CPU permanently to 1 Hz'],
        correctIndex: 0,
        explanation: 'Scan chains turn sequential testing into easy combinational testing with direct controllability and observability at every flip-flop.',
      },
      {
        question: 'Which DFT block tests dense on-chip SRAM caches and enables spare-row memory repair?',
        options: ['MBIST (Memory Built-In Self-Test)', 'An analog Op-Amp', 'A Half-Wave Rectifier'],
        correctIndex: 0,
        explanation: 'MBIST runs high-speed March memory test patterns internally and guides eFuse redundancy repair to boost yield.',
      },
    ],
  },
  {
    number: 17,
    code: '17',
    id: 'equivalence-checking',
    title: 'Equivalence Checking',
    tagline: 'Mathematically proving (LEC / FEV) that the synthesized & DFT-modified gate netlist is 100% functionally identical to golden RTL!',
    estimatedMinutes: 6,
    phaseNumber: 4,
    inputs: ['Golden RTL', 'Revised Gate-Level Netlist', 'DFT Test-Mode Constraints'],
    outputs: ['100% Equivalent LEC Signoff Report', 'Non-Equivalent Debug Cone (if any)'],
    tools: ['Cadence Conformal LEC', 'Synopsys Formality'],
    labKind: 'synthesis-dft-sta',
    labTitle: 'Logic Equivalence Checking (LEC) Proof Explorer',
    labPrompt: 'Inspect how Formal Equivalence compares Golden RTL vs. Revised Netlist cone-by-cone across every register keypoint.',
    learningObjectives: [
      'Explain why running slow gate-level simulation alone cannot prove synthesis never introduced a logic bug',
      'Trace the two steps of LEC: Keypoint Mapping (matching flip-flops/ports) and Cone-by-Cone Boolean Proof',
      'Understand why LEC runs repeatedly after Synthesis, DFT, Place-and-Route, and manual ECOs',
    ],
    plainEnglishIntro:
      'Synthesis, clock-gating, DFT insertion, and physical optimization heavily rewrite your circuit into millions of different standard cells. How do you know 100% that a tool bug or bad optimization never accidentally inverted a single wire? Logic Equivalence Checking (LEC) mathematically proves the Revised Netlist behaves IDENTICALLY to your Golden RTL!',
    analogyTitle: 'Automated Accounting Audit After Currency Conversion',
    analogyBody:
      'If you convert a complex ledger from dollars into yen, euros, and bonds, you run a mathematical balance audit confirming every single cent still matches—never relying on spot-checking 5 random receipts.',
    coreConcepts: [
      {
        title: 'Keypoint Mapping & Cone Comparison',
        beginnerExplanation:
          'LEC aligns all corresponding State Keypoints (Primary Outputs, D Flip-Flops, Latches, Black-Box Macros) between Golden RTL and Revised Netlist, then extracts the combinational logic cone feeding each keypoint and proves Boolean equality mathematically!',
        engineeringNote:
          'When comparing against a DFT-inserted netlist, LEC constrains `scan_enable = 0` and `test_mode = 0` so functional mode matches Golden RTL exactly.',
        realWorldExample:
          'LEC compares a 5-million-gate synthesized netlist against SystemVerilog RTL in under 30 minutes—finding any swapped pin or wrong inverter instantaneously.',
      },
      {
        title: 'Catching Synthesis, Retiming & ECO Mistakes',
        beginnerExplanation:
          'Register retiming, constant propagation, sequential merging, or manual late-stage Engineering Change Orders (ECOs) can subtly break equivalence. LEC is the unblinking gatekeeper run at every single netlist handoff.',
        engineeringNote:
          'Always verify unmapped points carefully—an extra unmapped register or inverted polarity must be fully explained and resolved.',
        realWorldExample:
          'Before final tapeout (Stage 25), RTL-to-Final-Post-Route-Netlist LEC proves that millions of physical timing/buffer tweaks never altered a single bit of chip functionality!',
      },
      {
        title: 'When Sequential Equivalence (SLEC) Is Needed',
        beginnerExplanation:
          'Standard combinational LEC expects matching flip-flop boundaries. If designers move flip-flops across logic (aggressive retiming or C-to-RTL High-Level Synthesis), Sequential Equivalence Checking (SLEC) proves cycle-by-cycle input-to-output equivalence.',
        engineeringNote:
          'Synopsys Formality reads SVF (Setup Verification Format) guidance files emitted by Fusion Compiler to track renamed/retimed registers effortlessly.',
        realWorldExample:
          'Using SVF guidance files prevents thousands of false "unmapped keypoint" headaches after heavy synthesis optimization.',
      },
    ],
    visualSteps: [
      { title: 'Load Golden RTL & Revised Netlist', narration: 'Read both designs plus DFT functional-mode constraints (`test_mode = 0`) into the LEC engine.', takeaway: 'Always compare back to the original verified Golden RTL.' },
      { title: 'Map State Keypoints', narration: 'Pair every flip-flop, primary port, and SRAM pin between Golden and Revised designs.', takeaway: 'Breaks a giant sequential chip into fast combinational cones.' },
      { title: 'Prove 100% Cone-by-Cone Equivalence', narration: 'SAT/BDD engines prove every logic cone mathematically identical—or show exact failing input vectors immediately.', takeaway: 'Zero non-equivalent points required for every handoff.' },
    ],
    keyTerms: [
      { term: 'LEC (Logic Equivalence Check)', simpleMeaning: 'Formal mathematical proof verifying a synthesized or modified gate netlist matches Golden RTL 100%.', whereUsed: 'Post-synthesis, post-DFT, post-PnR, and ECO signoff.' },
      { term: 'Keypoint', simpleMeaning: 'A register, latch, primary output, or macro pin used as a comparison boundary in LEC.', whereUsed: 'Conformal LEC and Formality mapping.' },
      { term: 'ECO (Engineering Change Order)', simpleMeaning: 'A surgical late-stage netlist tweak applied after synthesis or layout to fix a bug or timing path without restarting from scratch.', whereUsed: 'Late Phase 4 and Phase 5 closure.' },
    ],
    quiz: [
      {
        question: 'How does Combinational Logic Equivalence Checking (LEC) verify a multi-million-gate chip so quickly?',
        options: ['It maps matching flip-flops (keypoints) and mathematically proves the smaller combinational logic cones between them are Boolean-identical', 'It runs 10 billion random clock cycles in software', 'It ships a test wafer to the fab'],
        correctIndex: 0,
        explanation: 'Breaking the chip at matching register keypoints turns a massive sequential proof into fast independent combinational cone proofs.',
      },
      {
        question: 'What constraint must be applied in LEC when verifying a DFT Scan-Inserted netlist against Golden RTL?',
        options: ['Constrain `scan_enable = 0` and `test_mode = 0` so the netlist is evaluated in normal functional mode', 'Short V_DD to GND', 'Disable all clocks'],
        correctIndex: 0,
        explanation: 'Golden RTL has no scan shift paths, so LEC holds DFT test signals inactive to verify functional equivalence.',
      },
    ],
  },
  {
    number: 18,
    code: '18',
    id: 'pre-layout-timing-analysis',
    title: 'Pre-layout Timing and Design Analysis',
    tagline: 'Running Static Timing Analysis (STA), auditing SDC constraint quality, checking WNS/TNS, and confirming the netlist is healthy before Physical Design.',
    estimatedMinutes: 7,
    phaseNumber: 4,
    inputs: ['DFT-Inserted Netlist', 'SDC Constraints', 'Foundry `.lib` Models', 'Wire-Load / Trial Estimates'],
    outputs: ['Pre-Layout STA Timing Report (WNS / TNS)', 'Constraint Audit Report', 'Netlist Handoff Package'],
    tools: ['Synopsys PrimeTime', 'Cadence Tempus'],
    labKind: 'synthesis-dft-sta',
    labTitle: 'Pre-Layout STA Slack, WNS & Timing Path Analyzer',
    labPrompt: 'Inspect critical setup paths, WNS/TNS metrics, and see how logic depth and Multi-V_T selection prepare a netlist for Physical Design.',
    learningObjectives: [
      'Understand how Static Timing Analysis (STA) checks 100% of timing paths without running simulation vectors',
      'Read real timing reports: Launch Path, Capture Path, Required Time, Arrival Time, WNS, and TNS',
      'Audit SDC constraint completeness (unconstrained paths, missing clocks, false paths) before entering Phase 5',
    ],
    plainEnglishIntro:
      'Before handing a multi-million-gate netlist over to the Physical Design team, engineers run Pre-Layout Static Timing Analysis (STA) and quality audits. STA checks EVERY single register-to-register path mathematically to verify your target clock speed is achievable—even with estimated wire delays—so physical designers don’t inherit an impossible broken netlist!',
    analogyTitle: 'Checking Structural Load Math Before Pouring Foundation',
    analogyBody:
      'Before moving heavy cranes onto a building site, structural engineers verify the blueprint beams can actually carry the roof weight. Pre-layout STA proves the synthesized netlist has realistic logic depth and clean constraints before Phase 5 begins.',
    coreConcepts: [
      {
        title: 'Static Timing Analysis (STA) vs. Dynamic Simulation',
        beginnerExplanation:
          'Dynamic simulation only checks timing on paths your test vectors happened to toggle. STA mathematically traverses EVERY path in the netlist using worst-case cell delays from `.lib`—guaranteeing 100% timing coverage in minutes!',
        engineeringNote:
          'In Pre-Layout STA, real copper wires do not exist yet, so tools use zero-wire, wire-load models, or physical-synthesis estimated parasitics plus extra clock uncertainty margin.',
        realWorldExample:
          'If a path already has −300 ps setup slack BEFORE real wire delays are even added, RTL pipelining must be fixed now—Phase 5 cannot perform miracles!',
      },
      {
        title: 'Key Metrics: WNS, TNS & Max Logic Depth',
        beginnerExplanation:
          'WNS (Worst Negative Slack) is the single slowest failing path on the chip; TNS (Total Negative Slack) is the sum of all failing paths. Checking Max Logic Depth catches runaway 60-level combinational chains immediately.',
        engineeringNote:
          'Also check Design Rule Constraints (DRCs): max_transition (slow slews), max_capacitance, and max_fanout (high fanout nets like resets).',
        realWorldExample:
          'Spotting a single high-fanout reset wire driving 25,000 flip-flops early ensures proper buffer-tree planning.',
      },
      {
        title: 'SDC Constraint Quality & Clean Handoff',
        beginnerExplanation:
          '`check_timing` hunts down unconstrained endpoints, missing clock definitions, and broken timing loops—ensuring the Physical Design team receives a rock-solid netlist + SDC + UPF handoff.',
        engineeringNote:
          'Hold timing is normally deferred until after Clock Tree Synthesis (Stage 21) when real clock skew exists, though ideal-clock zero-skew sanity checks are run here.',
        realWorldExample:
          'A clean Stage 18 handoff checklist includes: LEC Clean + Lint Clean + Zero Unconstrained Paths + Realistic Pre-Layout WNS.',
      },
    ],
    visualSteps: [
      { title: 'Audit SDC Constraints (`check_timing`)', narration: 'Confirm every clock, I/O port, and flip-flop endpoint is properly constrained with zero accidental gaps.', takeaway: 'Unconstrained paths are invisible time bombs.' },
      { title: 'Analyze Critical Setup Paths (WNS / TNS)', narration: 'Trace the slowest launch-to-capture paths and verify logic depth fits cleanly inside the clock period with wire margin.', takeaway: 'Fix excessive logic depth in RTL before entering Physical Design.' },
      { title: 'Approve Phase 4 Netlist Handoff', narration: 'Package the LEC-verified, DFT-ready netlist + SDC + UPF for Phase 5 Physical Design.', takeaway: 'Phase 4 complete — ready to sculpt physical silicon geometry!' },
    ],
    keyTerms: [
      { term: 'STA (Static Timing Analysis)', simpleMeaning: 'Exhaustive mathematical verification of Setup and Hold timing across 100% of paths in a chip without simulation vectors.', whereUsed: 'PrimeTime / Tempus from synthesis through final signoff.' },
      { term: 'WNS / TNS', simpleMeaning: 'Worst Negative Slack (single worst failing path) and Total Negative Slack (sum of all failing paths).', whereUsed: 'Primary dashboard metrics of timing closure.' },
      { term: 'Netlist Handoff', simpleMeaning: 'The formal quality gate transferring verified Netlist + SDC + UPF from Front-End/Synthesis to Physical Design.', whereUsed: 'Transition from Phase 4 to Phase 5.' },
    ],
    quiz: [
      {
        question: 'Why does Pre-Layout STA add extra "clock uncertainty" margin before real wires are routed?',
        options: ['To reserve realistic timing headroom for future clock skew, jitter, and physical interconnect wire delays in Phase 5', 'Because flip-flops do not have Setup times before layout', 'To disable all clocks'],
        correctIndex: 0,
        explanation: 'Reserving upfront margin prevents passing a netlist that collapses as soon as real RC wire delays appear in layout.',
      },
      {
        question: 'What does `WNS = −120 ps` mean in a Static Timing Analysis report?',
        options: ['The single slowest path in the chip arrives 120 picoseconds too late for the target clock period (a Setup violation)', 'The chip is 120 ps faster than required', 'Power consumption is 120 watts'],
        correctIndex: 0,
        explanation: 'Negative slack means Arrival Time exceeds Required Time; closing timing means bringing WNS ≥ 0 ps.',
      },
    ],
  },

  /* ==================== PHASE 5 START (STAGES 19–20) ==================== */
  {
    number: 19,
    code: '19',
    id: 'floorplanning-power-planning',
    title: 'Floorplanning and Power Planning',
    tagline: 'Laying out the chip’s physical city plan: die aspect ratio, I/O pad ring, SRAM/Hard-IP macro placement, and robust multi-layer Power Delivery Grid.',
    estimatedMinutes: 8,
    phaseNumber: 5,
    inputs: ['Verified Netlist', 'Physical LEF / Tech Files', 'Hard IP & SRAM Macros', 'Pinout Plan'],
    outputs: ['Floorplan DEF', 'Macro Placement & Keepout Halos', 'Complete V_DD/GND Power Mesh'],
    tools: ['Synopsys IC Compiler II / Fusion Compiler', 'Cadence Innovus'],
    labKind: 'physical-design-flow',
    labTitle: 'Interactive Physical Design & Silicon Signoff Lab',
    labPrompt: 'Step through Floorplan utilization, Placement congestion, Clock Tree skew, Metal Routing, RC Extraction, DRC/LVS, and Final Signoff.',
    learningObjectives: [
      'Choose die size, core utilization (~60–75%), aspect ratio, and I/O pad ring placement',
      'Place large Hard IP and SRAM macros cleanly around the perimeter with keepout halos and flyline alignment',
      'Design a low-resistance V_DD / GND Power Delivery Network (rings, stripes, rails, and power-switch meshes)',
    ],
    plainEnglishIntro:
      'Welcome to Phase 5 — Physical Design, where abstract gates become real nanometer geometry! Floorplanning is the foundation of layout quality: just like laying out roads, skyscrapers, and power mains before building houses, a great floorplan prevents routing jams, slashes wire lengths, and prevents IR-drop voltage sag.',
    analogyTitle: 'Master City Zoning & Electrical Grid',
    analogyBody:
      'Place massive stadiums (SRAM macros) cleanly near the edges with clear access corridors instead of blocking downtown traffic—and bury heavy power trunks (V_DD/GND stripes) underneath every neighborhood before placing a single house (standard cell)!',
    coreConcepts: [
      {
        title: 'Die Utilization, Aspect Ratio & I/O Ring',
        beginnerExplanation:
          'Core Utilization is the percentage of silicon floor filled by logic cells (~60–70% initially—leaving room for later clock buffers, hold-fix buffers, and routing channels!). I/O pads or flip-chip bumps are placed along the boundary matching the package pinout.',
        engineeringNote:
          'Starting above ~80% utilization causes severe routing congestion and timing explosion in later stages.',
        realWorldExample:
          'If a chip needs 100 pins on its perimeter ("pad-limited"), the pad ring sets minimum die size even if core logic is small.',
      },
      {
        title: 'Macro Placement Rules (SRAMs & Hard IPs)',
        beginnerExplanation:
          'Large SRAMs and analog PHYs act as giant obstacles. Place them cleanly near edges aligned by flylines (showing heavy connectivity), rotate pins facing the core, leave spacing channels + keepout halos, and NEVER trap tiny dead-end pockets between macros!',
        engineeringNote:
          'Blockage halos around macros stop standard cells from packing tightly against macro pins where routing congestion spikes.',
        realWorldExample:
          'Grouping L1 cache SRAMs right next to their CPU execution unit cuts critical data-fetch wire delay by hundreds of picoseconds.',
      },
      {
        title: 'Power Delivery Network (PDN) Planning',
        beginnerExplanation:
          'Thick upper metal layers (low resistance!) carry heavy V_DD and GND rings and perpendicular stripes across the entire die, dropping vertical via stacks down to thin M1 rails powering every row of standard cells—plus tap cells preventing CMOS latch-up!',
        engineeringNote:
          'In leading 2 nm nodes, Backside Power Delivery Networks (BSPDN) move the entire power grid to the BACK of the silicon wafer, freeing up front-side routing tracks and slashing IR drop!',
        realWorldExample:
          'A poorly spaced power mesh causes 10% IR voltage sag right in the middle of a busy AI core—making silicon fail timing in the lab.',
      },
    ],
    visualSteps: [
      { title: 'Set Die Area, Core & I/O Ring', narration: 'Define die boundary, standard-cell rows, target utilization (~65%), and package-aligned I/O pads/bumps.', takeaway: 'Healthy utilization reserves room for timing and clock optimization.' },
      { title: 'Place SRAM & Hard-IP Macros', narration: 'Arrange memory arrays and analog macros cleanly along flylines with routing channels and keepout halos.', takeaway: 'Macro placement makes or breaks downstream routing and timing.' },
      { title: 'Build Multi-Layer Power Mesh', narration: 'Create thick top-metal V_DD/GND rings, stripes, tap cells, and power switches delivering quiet voltage everywhere.', takeaway: 'Strong power planning prevents IR-drop and electromigration signoff failures.' },
    ],
    keyTerms: [
      { term: 'Floorplan (DEF)', simpleMeaning: 'The physical blueprint defining die boundaries, I/O pins, macro coordinates, and cell rows.', whereUsed: 'Starting layout database of Phase 5.' },
      { term: 'Core Utilization', simpleMeaning: 'The fraction of available core silicon area occupied by standard cells and macros.', whereUsed: 'Controlling routing congestion and buffer headroom.' },
      { term: 'PDN (Power Delivery Network)', simpleMeaning: 'The multi-layer metal mesh of rings, stripes, and vias supplying V_DD and Ground to every transistor.', whereUsed: 'Power planning and EM/IR signoff.' },
    ],
    quiz: [
      {
        question: 'Why do physical designers typically target ~60–70% initial Core Utilization during Floorplanning instead of packing cells to 98%?',
        options: ['To reserve open silicon space for clock trees, timing/hold-fix buffers, ECOs, and congestion-free wire routing', 'Because transistors stop working near each other below 100 μm', 'To make the die unnecessarily expensive'],
        correctIndex: 0,
        explanation: 'CTS, timing optimization, and routing require open silicon headroom; over-packing triggers unroutable congestion.',
      },
      {
        question: 'Why are upper metal layers (e.g., M8–M12) preferred for main V_DD and GND power stripes?',
        options: ['Upper metal layers are much thicker and wider, giving far lower resistance and minimal IR voltage drop', 'Lower metal layers are made of plastic', 'Upper metal layers have zero vias'],
        correctIndex: 0,
        explanation: 'Thick upper metal planes carry heavy current across the entire chip with low ohmic resistance.',
      },
    ],
  },
  {
    number: 20,
    code: '20',
    id: 'placement',
    title: 'Placement',
    tagline: 'Placing millions of standard cells onto exact silicon rows while co-optimizing total wirelength, timing slack, congestion, and power.',
    estimatedMinutes: 7,
    phaseNumber: 5,
    inputs: ['Floorplan + Power Mesh DEF', 'Synthesized Netlist', 'SDC & Physical `.lef`'],
    outputs: ['Legalized Placed Database', 'Congestion Heatmap', 'Pre-CTS Timing Optimization'],
    tools: ['Synopsys ICC2 / Fusion Compiler', 'Cadence Innovus'],
    labKind: 'physical-design-flow',
    labTitle: 'Standard-Cell Placement & Congestion Explorer',
    labPrompt: 'Adjust core utilization and congestion controls to see how placement balances short wirelength, timing slack, and routability.',
    learningObjectives: [
      'Trace the phases of Placement: Global Placement → Congestion/Timing Optimization → Legalization → Detail Placement',
      'Explain Scan-Chain Reordering (preventing crisscrossing scan wires across the die)',
      'Read congestion heatmaps and understand why physical buffering, cell sizing, and pin-density spreading happen right here',
    ],
    plainEnglishIntro:
      'Now it’s time to give every single one of your 10 million standard logic cells an exact (X, Y) home on the silicon floor! Automated Placement engines solve a gigantic optimization puzzle—pulling heavily connected gates close together to shorten wire RC delay while spreading crowded hotspots apart so later copper wires won’t jam.',
    analogyTitle: 'Seating 10,000 Collaborating Teams in One Huge Office',
    analogyBody:
      'Teams that talk constantly sit at adjacent desks (short wirelength & fast timing), while ensuring aisles never jam with overcrowded hallways (low congestion) and every desk snaps cleanly onto power-rail rows (legalization)!',
    coreConcepts: [
      {
        title: 'Global Placement → Legalization → Detail Placement',
        beginnerExplanation:
          'Global Placement spreads connected cells smoothly like springs pulling linked points together (temporarily allowing slight overlaps). Legalization snaps every single cell strictly onto legal site rows with zero overlaps, and Detail Placement fine-tunes swaps to shave extra picoseconds.',
        engineeringNote:
          'Timing-driven placement weights critical setup paths more strongly so their wires stay short and direct.',
        realWorldExample:
          'Pulling an ALU adder and its destination register 40 μm closer cuts wire capacitance and saves 45 ps immediately.',
      },
      {
        title: 'Congestion Management & High-Fanout Synthesis (HFNS)',
        beginnerExplanation:
          'If too many complex multi-pin cells (like 4:1 MUXes or AOI gates) cluster in one square micron, metal tracks run out ("routing hotspot"). Placement detects congestion early and gently spreads dense cell clusters while building balanced buffer trees on high-fanout nets like Reset and Scan Enable.',
        engineeringNote:
          'Checking global-route overflow heatmaps right after placement catches unroutable floorplans days before detailed routing!',
        realWorldExample:
          'Adding cell padding around pin-dense 32-bit crossbars eliminates bright-red congestion blocks on the heatmap.',
      },
      {
        title: 'Scan-Chain Reordering & Pre-CTS Timing Closure',
        beginnerExplanation:
          'Before placement, DFT stitched flip-flops in alphabetical order—which would weave scan wires wildly back and forth across the entire chip! Placement automatically reorders scan chains geographically (nearest neighbor to nearest neighbor), slashing wirelength dramatically.',
        engineeringNote:
          'Pre-CTS optimization inserts buffers, upsizes weak cells, clones heavy drivers, and restructures logic to achieve clean setup timing under ideal clocks.',
        realWorldExample:
          'Physical scan reordering routinely cuts scan-chain wirelength by 70%+ and frees huge routing capacity.',
      },
    ],
    visualSteps: [
      { title: 'Global Timing-Driven Placement', narration: 'Pull heavily communicating standard cells close together while keeping congestion hotspots evenly spread.', takeaway: 'Shorter wires = lower RC delay AND lower switching power.' },
      { title: 'Legalize Rows & Reorder Scan Chains', narration: 'Snap every cell cleanly onto standard-cell V_DD/GND rows and re-stitch DFT scan chains by physical proximity.', takeaway: 'Zero cell overlaps and clean local scan routing.' },
      { title: 'Run Pre-CTS Timing & Buffer Opt', narration: 'Buffer long nets, fix slow slews, and optimize cell sizes so setup timing is clean before Clock Tree Synthesis.', takeaway: 'Every transistor now has an exact legal physical location!' },
    ],
    keyTerms: [
      { term: 'Legalization', simpleMeaning: 'Snapping every placed standard cell neatly onto valid silicon rows with zero overlaps and proper power-rail alignment.', whereUsed: 'Standard-cell placement in Phase 5.' },
      { term: 'Routing Congestion', simpleMeaning: 'Localized crowding where required wire tracks exceed available metal layers in a silicon region.', whereUsed: 'Placement and floorplan quality heatmaps.' },
      { term: 'Scan Reordering', simpleMeaning: 'Reconnecting DFT scan flip-flops in physical nearest-neighbor order after placement to drastically cut wire congestion.', whereUsed: 'Placement stage of ASIC Physical Design.' },
    ],
    quiz: [
      {
        question: 'Why does Physical Placement perform Scan-Chain Reordering right after placing flip-flops?',
        options: ['To reconnect scan chains in physical nearest-neighbor order instead of arbitrary netlist order, slashing wirelength and congestion', 'To delete all DFT testability from the chip', 'To invert every flip-flop output'],
        correctIndex: 0,
        explanation: 'Logical scan order ignores physical coordinates; geographic reordering eliminates massive crisscrossing scan wires.',
      },
      {
        question: 'What happens during the Legalization step of Placement?',
        options: ['Every cell is snapped cleanly onto legal silicon standard-cell rows with zero overlaps and proper V_DD/GND alignment', 'The chip is shipped to customers', 'RTL code is converted to C++'],
        correctIndex: 0,
        explanation: 'Global placement approximates continuous coordinates; legalization enforces exact physical grid and zero-overlap rules.',
      },
    ],
  },
];
