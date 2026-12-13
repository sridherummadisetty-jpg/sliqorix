import type { VlsiGlossaryTopic } from './types.ts';

export const GLOSSARY_TOPICS_11_TO_20: VlsiGlossaryTopic[] = [
  {
    id: 'formal-sva-coverage-terminology',
    code: '11',
    number: 11,
    sectionId: 'vlsi-design-verification-glossary',
    title: 'Formal Verification, Assertions and Coverage Terminology',
    tagline: 'Mathematical property proofs, SystemVerilog Assertions (SVA), LEC, and code vs. functional coverage metrics',
    estimatedMinutes: 10,
    plainEnglishIntro:
      'Simulation tests only the input sequences you generate, whereas Formal Property Verification (FPV) uses SAT/BDD mathematical solvers to exhaustively check all possible reachable states. Paired with SystemVerilog Assertions (SVA) and rigorous code and functional coverage metrics, formal methods eliminate deadlocks, protocol violations, and elusive corner-case bugs.',
    analogyTitle: 'Mathematical Proof vs. Spot-Testing Bridges',
    analogyBody:
      'Dynamic simulation drives thousands of random trucks across a bridge; formal verification solves the structural equations to prove whether any legally loaded combination of trucks could ever collapse it.',
    keyTakeaways: [
      'Distinguish `assert` (prove property), `assume` (constrain environment), and `cover` (prove reachability)',
      'Read SVA operators accurately: overlapping (`|->`) vs. non-overlapping (`|=>`) implication, `##[1:4]`, and `$past()`',
      'Differentiate code coverage (line, branch, toggle, FSM) from functional coverage (`covergroup`, `cross`) and mutation checks',
    ],
    toolKind: 'glossary-explorer',
    toolTitle: 'Formal, SVA & Coverage Glossary Explorer',
    toolDescription:
      'Search, bookmark, and self-test formal proof engines, SVA temporal operators, and coverage closure vocabulary.',
    primaryStandards: [
      'IEEE 1800 Chapter 16 (SystemVerilog Assertions)',
      'IEEE 1800 Chapter 19 (Functional Coverage)',
      'Accellera Formal Verification Standards',
    ],
    referencedArtifacts: [
      'SVA Bind Files (`*_sva.sv`)',
      'Formal Counterexample (CEX) Waveforms',
      'Logical Equivalence Checking (LEC) Sign-Off Logs',
    ],
    commonConfusions: [
      'Mistaking vacuous pass (antecedent never triggered) for real proof — always pair assertions with `cover` properties!',
      'Over-constraining `assume` directives so tightly that legitimate bug scenarios are accidentally excluded',
      'Believing 100% line coverage guarantees bug-free silicon — missing features have no lines to cover',
    ],
    cheatSheetLabel: 'SVA Quick Syntax',
    cheatSheetTitle: 'Essential SystemVerilog Assertion (SVA) Operators & Patterns',
    cheatSheetContent: `// Overlapping (|-> same cycle) vs Non-Overlapping (|=> next cycle)
property p_req_ack;
  @(posedge clk) disable iff (!rst_n)
  req |-> ##[1:4] ack;                 // ack must assert 1 to 4 cycles after req
endproperty

// Protocol Stability While Stalled (AXI/Valid-Ready Handshake)
property p_valid_stable;
  @(posedge clk) disable iff (!rst_n)
  (valid && !ready) |=> (valid && $stable(data));
endproperty

// Formal Triplet: Always bind assert + cover + carefully reviewed assume
a_valid_stable : assert property (p_valid_stable);
c_handshake    : cover  property (@(posedge clk) valid && ready);`,
    flowStages: [
      { label: 'SVA Properties', sub: 'Assert · Assume · Cover' },
      { label: 'Formal Solver', sub: 'SAT · BMC · Induction' },
      { label: 'Equivalence (LEC)', sub: 'RTL vs Synth Netlist' },
      { label: 'Coverage Closure', sub: 'Code + Functional + Waivers' },
    ],
    glossaryEntries: [
      {
        term: 'SVA',
        fullName: 'SystemVerilog Assertions',
        definition: 'Declarative temporal logic syntax describing exact cycle-by-cycle design invariants checked in both dynamic simulation and formal engines.',
        context: 'Attached non-invasively to RTL modules via `bind` statements.',
      },
      {
        term: 'CEX',
        fullName: 'Formal Counterexample',
        definition: 'Shortest exact waveform trace produced by a formal solver demonstrating how a design violates an `assert` property.',
        context: 'Immediate deterministic debug trace without hunting through long simulation logs.',
      },
      {
        term: 'BMC',
        fullName: 'Bounded Model Checking',
        definition: 'Formal proof technique verifying that no property violation exists within the first K clock cycles from reset.',
        context: 'When full unbounded proof hits state-space explosion, engineers track bounded proof depth K.',
      },
      {
        term: 'Vacuity',
        fullName: 'Vacuous Assertion Pass',
        definition: 'Condition where an implication assertion (`A |-> B`) passes trivially because its precondition `A` never became true.',
        context: 'Detected by writing companion `cover` properties verifying `A` is actually reachable.',
      },
      {
        term: 'LEC / FEV',
        fullName: 'Logic / Formal Equivalence Checking',
        definition: 'Mathematical proof verifying that a synthesized, DFT-inserted, or ECO-modified gate netlist is functionally identical to golden RTL.',
        context: 'Mandatory sign-off gate run via Conformal LEC or Synopsys Formality.',
      },
      {
        term: 'Code Coverage',
        fullName: 'Structural RTL Coverage',
        definition: 'Automatically extracted simulator metrics measuring exercised lines, branches, conditions, FSM transitions, and bit toggles.',
        context: 'Shows what was executed in RTL, not whether specification requirements were tested.',
      },
      {
        term: 'Functional Coverage',
        fullName: 'Specification-Driven Covergroup Metrics',
        definition: 'User-defined `coverpoint` and `cross` bins tracking whether every architectural feature, corner case, and error scenario from the vPlan occurred.',
        context: 'Drives regression sign-off closure together with code coverage.',
      },
      {
        term: 'UNR',
        fullName: 'Unreachable Code Analysis',
        definition: 'Formal analysis identifying dead RTL branches or FSM transitions that can mathematically never execute under legal inputs, producing auditable waivers.',
        context: 'Prevents engineers from wasting weeks writing impossible coverage tests.',
      },
    ],
    highlights: [
      {
        title: 'Always Audit Formal Assumptions',
        explanation: 'A contradictory `assume` can make every assertion pass vacuously because no legal input trace exists.',
        practicalUse: 'Run formal over-constraint checks and verify every input assumption as an assertion at the parent SoC level.',
        pitfallToAvoid: 'Writing assumptions that prohibit back-to-back requests when the upstream bus actually issues them.',
      },
      {
        title: 'Using `disable iff (!rst_n)`',
        explanation: 'Without disabling assertions during reset, protocol invariants will fail falsely while flip-flops are initializing.',
        practicalUse: 'Include `disable iff (!rst_n)` in every temporal property unless specifically checking reset behavior.',
        pitfallToAvoid: 'Leaving reset unmasked and polluting simulation logs with false cycle-0 assertion errors.',
      },
      {
        title: 'Combining Code and Functional Coverage',
        explanation: 'High code coverage with low functional coverage means RTL runs, but key cross-scenarios are untested; the reverse indicates dead or redundant RTL.',
        practicalUse: 'Require ≥95–98% reviewed closure on both metrics before RTL freeze.',
        pitfallToAvoid: 'Rubber-stamping coverage waivers without verifying why a branch was never hit.',
      },
    ],
    quickCheck: {
      question: 'In SystemVerilog Assertions (SVA), what is the difference between overlapping implication (`|->`) and non-overlapping implication (`|=>`)?',
      options: [
        '`|->` is used only in formal tools; `|=>` is used only in simulation',
        '`|->` evaluates the consequent starting in the same clock cycle as the antecedent; `|=>` starts in the next clock cycle',
        '`|=>` disables checking during reset automatically',
        'They are identical aliases in IEEE 1800',
      ],
      correctIndex: 1,
      explanation: 'Overlapping implication (`A |-> B`) checks `B` starting on the same clock tick where `A` matches; non-overlapping implication (`A |=> B`) is shorthand for `A |-> ##1 B`, checking `B` starting one cycle later.',
    },
  },
  {
    id: 'cdc-rdc-lowpower-terminology',
    code: '12',
    number: 12,
    sectionId: 'vlsi-design-verification-glossary',
    title: 'CDC, RDC, Reset and Low-Power Design Terminology',
    tagline: 'Metastability, synchronizers, reset domain crossings, UPF power domains, isolation, retention, and DVFS',
    estimatedMinutes: 10,
    plainEnglishIntro:
      'Modern SoCs contain dozens of asynchronous clocks, independent reset trees, and power-gated voltage islands that shut down dynamically to save battery or server energy. Specialized CDC, RDC, and IEEE 1801 UPF terminology governs how signals safely cross clock, reset, and power boundaries without metastability, corruption, or crowbar currents.',
    analogyTitle: 'Airlocks Between Pressurized Spacecraft Modules',
    analogyBody:
      'Passing data across asynchronous clocks or powered-off voltage domains without synchronizers, isolation clamps, and level shifters is like opening a spacecraft hatch without an airlock.',
    keyTakeaways: [
      'Identify CDC hazards (metastability, reconvergence, glitching) and match them to 2-FF, MUX, Handshake, or Async FIFO synchronizers',
      'Recognize Reset Domain Crossing (RDC) corruption when an asynchronously resetting flop drives a non-resetting domain',
      'Master IEEE 1801 UPF low-power cells: Power Switches, Isolation Cells, Level Shifters, Retention Flops, and Always-On Buffers',
    ],
    toolKind: 'glossary-explorer',
    toolTitle: 'CDC, RDC & UPF Low-Power Glossary Explorer',
    toolDescription:
      'Filter, bookmark, and self-test clock/reset crossing structures and IEEE 1801 UPF power-intent vocabulary.',
    primaryStandards: [
      'IEEE 1801-2018 Unified Power Format (UPF 3.1)',
      'CPF (Common Power Format) Legacy Reference',
      'SpyGlass CDC / VC SpyGlass / Questa CDC Rules',
    ],
    referencedArtifacts: [
      'UPF Power Intent Scripts (`.upf`)',
      'CDC / RDC Structural & Waiver Sign-Off Reports',
      'Low-Power Simulation (PA-Sim) Logs',
    ],
    commonConfusions: [
      'Synchronizing each bit of a multi-bit binary bus independently with 2-FF synchronizers (causes skew/coherency corruption!)',
      'Forgetting that combinational logic between the source flop and synchronizer input can inject glitches across domains',
      'Omitting isolation cells on outputs leaving a power-gated domain, propagating floating X values into always-on logic',
    ],
    cheatSheetLabel: 'CDC & UPF Matrix',
    cheatSheetTitle: 'Quick Selection Guide: Synchronizers & UPF Special Cells',
    cheatSheetContent: `# CDC Synchronizer Selection
1-bit slow control level  -> 2-stage (or 3-stage) Flip-Flop Synchronizer (no combo before sync!)
1-bit fast-to-slow pulse  -> Toggle Synchronizer or Closed-Loop Req/Ack Handshake
Multi-bit data bus        -> Async FIFO (Gray pointers) or Qualified Mux-Recirculation Sync
Async Reset De-assertion  -> Reset Synchronizer (async assert, synchronous release to dest clk)

# IEEE 1801 UPF Power-Boundary Cells
Power Switch (Header/Footer) -> Cuts VDD/VSS to sleep domain (MTCMOS)
Isolation Cell (ISO)         -> Clamps outputs of OFF domain to known 0, 1, or latch value
Level Shifter (LS)           -> Translates voltage levels (e.g., 0.75V <-> 1.1V) across domains
Retention Flip-Flop (RFF)    -> Saves state in tiny always-on balloon latch during sleep`,
    flowStages: [
      { label: 'Clock Crossings', sub: '2-FF · Async FIFO · MTBF' },
      { label: 'Reset Crossings', sub: 'Async Assert · Sync Release' },
      { label: 'UPF Power Intent', sub: 'Domains · ISO · LS · Ret' },
      { label: 'PA-Sim & Sign-Off', sub: 'CLP · Power-Aware Verify' },
    ],
    glossaryEntries: [
      {
        term: 'Metastability',
        fullName: 'Indeterminate Flip-Flop Resolution State',
        definition: 'Unstable intermediate voltage state occurring when an asynchronous input violates a flip-flop’s setup/hold window, resolving unpredictably after extra settling time.',
        context: 'Cannot be eliminated completely, only suppressed to acceptable MTBF via synchronizers.',
      },
      {
        term: 'Reconvergence',
        fullName: 'CDC Multi-Path Reconvergence Hazard',
        definition: 'Bug occurring when two independently synchronized signals recombine in downstream logic, arriving on different destination clock cycles due to +/-1 cycle sync uncertainty.',
        context: 'Solved by bundling correlated bits through a single handshake or FIFO.',
      },
      {
        term: 'RDC',
        fullName: 'Reset Domain Crossing',
        definition: 'Path where a register driven by one asynchronous reset feeds another register that is not simultaneously held in reset, causing metastability on reset assertion.',
        context: 'Mitigated with reset ordering sequences, isolation/gating, or synchronized resets.',
      },
      {
        term: 'UPF',
        fullName: 'Unified Power Format (IEEE 1801)',
        definition: 'Tcl-based standard specifying power domains, supply nets, power state tables (PST), isolation, level shifting, and retention without polluting RTL.',
        context: 'Consumed consistently by simulation, synthesis, PnR, and Conformal Low Power.',
      },
      {
        term: 'Isolation Cell',
        fullName: 'Power-Domain Isolation Clamp',
        definition: 'Special standard cell placed at the boundary of a switchable power domain to clamp its outputs to 0 or 1 before power-down so always-on receivers see clean logic.',
        context: 'Prevents X-propagation and massive crowbar leakage in receiving gates.',
      },
      {
        term: 'Level Shifter',
        fullName: 'Voltage Domain Level Shifter (LS)',
        definition: 'Dual-rail cell translating signals safely between domains operating at different supply voltages (L-to-H or H-to-L).',
        context: 'Low-to-high crossings without a level shifter fail to turn off receiver PMOS, causing DC short current.',
      },
      {
        term: 'Retention Flop',
        fullName: 'State-Retention Power-Gating Register (SRPG)',
        definition: 'Dual-supply flip-flop containing a low-leakage always-on shadow latch that preserves architectural state while the main power domain is turned off.',
        context: 'Enables fast microsecond wake-up without reloading full context from DRAM.',
      },
      {
        term: 'ICG',
        fullName: 'Integrated Clock Gating Cell',
        definition: 'Foundry-hardened latch-plus-AND cell that safely gates a branch clock when `enable` is low, slashing dynamic clock-tree power without creating clock glitches.',
        context: 'Automatically inferred by synthesis tools when RTL uses `if (en) q <= d;`.',
      },
    ],
    highlights: [
      {
        title: 'Asynchronous Assert, Synchronous De-Assert Reset',
        explanation: 'A reset synchronizer lets reset take effect immediately even if the clock is stopped, while synchronizing reset release so every flop exits reset on the exact same clock edge.',
        practicalUse: 'Standard reset bridge placed locally inside every clock domain.',
        pitfallToAvoid: 'Releasing an asynchronous reset unsynchronized, causing recovery/removal violations and half-reset FSMs.',
      },
      {
        title: 'Power-Down and Power-Up Sequencing',
        explanation: 'A domain must follow strict sequence order: stop clock -> save retention -> assert isolation -> turn off power switch (and exact reverse on wake-up).',
        practicalUse: 'Verified in Power-Aware Simulation (PA-Sim) using UPF corruption semantics.',
        pitfallToAvoid: 'Cutting power before isolation enable asserts, leaking corrupted spikes into active domains.',
      },
      {
        title: 'Why Gray Pointers Still Need 2-FF Sync',
        explanation: 'Gray coding guarantees only 1 bit transitions at a time, while the 2-FF synchronizer ensures that changing bit settles cleanly without propagating metastability.',
        practicalUse: 'Every async FIFO combines binary-to-Gray conversion, 2-FF sync, and Gray-to-binary compare.',
        pitfallToAvoid: 'Converting to Gray code combinatorially right before the sync without registering the Gray value in the launch clock domain first.',
      },
    ],
    quickCheck: {
      question: 'Why must an Isolation Cell be enabled BEFORE turning off the power switch of a switchable power domain?',
      options: [
        'To boost clock frequency during sleep mode',
        'To clamp floating outputs to a known 0 or 1 so powered-on receiving logic avoids X-corruption and crowbar current',
        'To double the voltage of the always-on domain',
        'To convert Gray code pointers back to binary',
      ],
      correctIndex: 1,
      explanation: 'When a power domain collapses to 0 V, its un-clamped outputs float at mid-rail voltages, turning on both PMOS and NMOS inside always-on receivers (causing crowbar short-circuit current and logic corruption).',
    },
  },
  {
    id: 'logic-synthesis-opt-terminology',
    code: '13',
    number: 13,
    sectionId: 'vlsi-design-verification-glossary',
    title: 'Logic Synthesis and Design Optimization Terminology',
    tagline: 'Elaboration, technology mapping, retiming, boundary optimization, DFT scan insertion, and Liberty libraries',
    estimatedMinutes: 9,
    plainEnglishIntro:
      'Logic synthesis transforms behavioral RTL into an optimized gate-level netlist built from foundry standard cells while honoring timing (SDC), power (UPF), area, and testability (DFT) targets. Knowing synthesis vocabulary—such as GTECH elaboration, technology mapping, multibit banking, retiming, and scan stitching—helps you interpret synthesis QOR reports accurately.',
    analogyTitle: 'Optimizing Compiler for Physical Silicon',
    analogyBody:
      'Just as GCC or LLVM translates C++ into tuned assembly instructions for a target CPU ISA, a synthesis engine compiles SystemVerilog into an optimized network of foundry standard-cell gates.',
    keyTakeaways: [
      'Trace the three synthesis stages: Translation (GTECH), Logic Optimization, and Technology Mapping',
      'Understand key optimization levers: Retiming, Multibit Flip-Flop Banking (MBFF), Clock Gating, and Boundary Optimization',
      'Connect DFT terminology (Scan Chains, ATPG, Fault Coverage, MBIST, JTAG) directly into the synthesis flow',
    ],
    toolKind: 'glossary-explorer',
    toolTitle: 'Synthesis & DFT Glossary Explorer',
    toolDescription:
      'Browse, bookmark, and self-test logic synthesis, optimization, and Design-for-Testability terms.',
    primaryStandards: [
      'Synopsys Liberty (`.lib`) Cell Characterization Format',
      'Synopsys Design Constraints (SDC)',
      'IEEE 1149.1 JTAG & IEEE 1500 Core Test Wrapper',
    ],
    referencedArtifacts: [
      'Gate-Level Verilog Netlist (`*_synth.v`)',
      'QoR (Quality of Results) Area/Timing/Power Report',
      'DFT Scan DEF & ATPG Test Pattern Files (STIL/WGL)',
    ],
    commonConfusions: [
      'Assuming synthesis delay estimates equal post-route reality — wireload models ignore real congestion unless Physical Synthesis (PLE/SPG) is used',
      'Confusing `set_dont_touch` (blocks all optimization) with `set_size_only` (allows drive-strength resizing while keeping logic topology)',
      'Overlooking multibit flip-flop (MBFF) naming changes when writing formal LEC or post-synth testbench scripts',
    ],
    cheatSheetLabel: 'Synthesis QoR',
    cheatSheetTitle: 'Key Logic Synthesis Commands & QoR Checklist',
    cheatSheetContent: `# Core Synthesis Flow Checkpoints
1. Read & Elaborate RTL   -> Check zero unresolved references, zero unintended latches
2. Apply SDC + UPF        -> Verify 100% constrained ports (check_timing clean!)
3. Physical-Aware Compile -> Enable clock gating (ICG), MBFF banking, and boundary opt
4. DFT Scan Insertion     -> Replace DFFs with Scan-DFFs; stitch scan chains; export ScanDEF
5. Post-Synth Sign-Off    -> Run LEC (RTL vs Netlist) + QoR audit (Area, WNS/TNS, Leakage, Comb/Seq ratio)`,
    flowStages: [
      { label: 'RTL + SDC + .lib', sub: 'Inputs & Constraints' },
      { label: 'GTECH & Opt', sub: 'Boolean · Structuring' },
      { label: 'Tech Mapping', sub: 'Cells · ICG · MBFF' },
      { label: 'DFT & LEC', sub: 'Scan · Netlist Sign-Off' },
    ],
    glossaryEntries: [
      {
        term: 'Technology Mapping',
        fullName: 'Standard-Cell Gate Mapping',
        definition: 'Synthesis step matching technology-independent Boolean networks (GTECH) to concrete foundry cells (NAND, AOI22, MUX, DFF) that meet PPA goals.',
        context: 'Selects drive strengths (X1, X2, X4) and Vt flavors (HVT/SVT/LVT) per path.',
      },
      {
        term: 'Physical Synthesis',
        fullName: 'Topology/Placement-Aware Synthesis',
        definition: 'Synthesis mode ingesting floorplan DEF and RC tech files to estimate real wire delays and congestion during gate mapping.',
        context: 'Closes the correlation gap between synthesis and PnR.',
      },
      {
        term: 'MBFF',
        fullName: 'Multi-Bit Flip-Flop Banking',
        definition: 'Merging 2, 4, or 8 single-bit flip-flops sharing identical clock/reset into one compact multi-bit cell sharing internal clock inverters.',
        context: 'Cuts clock-tree dynamic power, area, and clock-pin count significantly.',
      },
      {
        term: 'Retiming',
        fullName: 'Register Retiming Optimization',
        definition: 'Automated relocation of flip-flops across combinational logic cones to balance stage delays and boost Fmax without altering I/O cycle latency.',
        context: 'Widely used in pipelined multipliers and DSP blocks; requires LEC retiming guidance.',
      },
      {
        term: 'Boundary Opt',
        fullName: 'Hierarchical Boundary Optimization',
        definition: 'Optimization propagating constants, inverted polarities, and unused pins across module boundaries to prune redundant logic.',
        context: 'May rename or delete internal module ports unless `ungroup`/`boundary_optimization` is controlled.',
      },
      {
        term: 'Scan Chain',
        fullName: 'DFT Shift-Register Test Chain',
        definition: 'Serial connection of muxed scan flip-flops (`SI` -> `Q`) allowing ATE testers to shift arbitrary test vectors in and observe internal chip states out.',
        context: 'Reordered spatially during PnR using ScanDEF to minimize routing congestion.',
      },
      {
        term: 'ATPG',
        fullName: 'Automatic Test Pattern Generation',
        definition: 'EDA algorithms generating compact manufacturing test vectors targeting stuck-at (0/1) and at-speed transition-delay faults.',
        context: 'Targets >99% stuck-at and >90% transition fault coverage before tape-out.',
      },
      {
        term: 'MBIST',
        fullName: 'Memory Built-In Self-Test',
        definition: 'On-chip controller executing March test algorithms at full speed across embedded SRAM arrays to detect stuck, coupling, and retention defects.',
        context: 'Paired with redundant rows/columns for laser or eFuse memory repair (BISR).',
      },
    ],
    highlights: [
      {
        title: 'Why `check_timing` Comes Before Compilation',
        explanation: 'Unconstrained input/output ports or missing clock definitions give the synthesizer zero optimization pressure on those paths.',
        practicalUse: 'Audit `check_timing` until zero unconstrained endpoints and zero missing clock definitions remain.',
        pitfallToAvoid: 'Seeing 0.00 ns WNS only because half the block paths were accidentally unconstrained.',
      },
      {
        title: 'Complex Gates (AOI / OAI) Beat Naive Gates',
        explanation: 'An `AOI21` cell implements `!((A&B)|C)` in a single CMOS stage with 6 transistors—faster and smaller than separate AND + OR + INV cells.',
        practicalUse: 'Write clean behavioral Boolean logic and let the synthesizer map optimal AOI/OAI/MUX complexes.',
        pitfallToAvoid: 'Hand-instantiating primitive gates in RTL except for CDC/clock/analog boundary cells.',
      },
      {
        title: 'High Logic Depth Warning Signs',
        explanation: 'Paths exceeding 15–25 logic levels at multi-GHz targets rarely close timing in physical design regardless of buffer sizing.',
        practicalUse: 'Check synthesis logic-level histograms early and pipeline deep cones at RTL rather than fighting PnR.',
        pitfallToAvoid: 'Blaming physical design for a 40-level unpipelined RTL combinational cone.',
      },
    ],
    quickCheck: {
      question: 'What is the primary PPA advantage of Multi-Bit Flip-Flop (MBFF) banking during logic synthesis and placement?',
      options: [
        'It eliminates the need for static timing analysis',
        'Sharing internal clock drivers across 2–8 grouped flops reduces clock-tree power, clock-pin capacitance, and area',
        'It converts synchronous registers into asynchronous latches',
        'It automatically fixes all clock-domain crossings',
      ],
      correctIndex: 1,
      explanation: 'Grouping nearby flops with identical clock/reset into an MBFF shares the local clock inverter and reduces total clock-tree endpoints, lowering dynamic clock power and silicon area.',
    },
  },
  {
    id: 'sta-timing-closure-terminology',
    code: '14',
    number: 14,
    sectionId: 'vlsi-design-verification-glossary',
    title: 'Static Timing Analysis and Timing Closure Terminology',
    tagline: 'Setup/hold equations, skew, jitter, CRPR, SI crosstalk, MCMM corners, and SDC exception constraints',
    estimatedMinutes: 10,
    plainEnglishIntro:
      'Static Timing Analysis (STA) exhaustively checks every timing path in a chip without requiring simulation vectors, verifying that data arrives neither too late (Setup) nor too early (Hold) across every Process-Voltage-Temperature (PVT) corner and operating mode. Fluent STA terminology is indispensable for both front-end designers writing SDCs and back-end sign-off engineers.',
    analogyTitle: 'Baton Pass in a Relay Race',
    analogyBody:
      'In a clocked relay race, the outgoing runner must receive the baton before the finish window closes (Setup time) and the next runner cannot snatch the old baton away before it is firmly gripped (Hold time).',
    keyTakeaways: [
      'Derive Setup and Hold slack equations incorporating clock-to-Q, combinational delay, skew, uncertainty/jitter, and CRPR',
      'Apply SDC timing exceptions accurately: `set_false_path`, `set_multicycle_path`, `set_clock_groups`, and `set_max_delay`',
      'Understand advanced sign-off phenomena: Signal Integrity (SI) crosstalk delta delay, OCV/POCV, and MCMM scenarios',
    ],
    toolKind: 'glossary-explorer',
    toolTitle: 'STA & Timing Closure Glossary Explorer',
    toolDescription:
      'Search, bookmark, and review essential PrimeTime/Tempus timing equations, SDC constraints, and SI sign-off terms.',
    primaryStandards: [
      'Synopsys Design Constraints (SDC 2.1)',
      'IEEE 1497 Standard Delay Format (SDF)',
      'Liberty NLDM & CCS/ECSM Timing Models',
    ],
    referencedArtifacts: [
      'SDC Timing Constraints (`.sdc`)',
      'SPEF / DSPF Extracted RC Parasitics',
      'MCMM Sign-Off Timing & SI Reports',
    ],
    commonConfusions: [
      'Thinking lowering clock frequency fixes Hold violations — Hold checks the same clock edge and is frequency-independent!',
      'Writing `set_multicycle_path -setup 2` without adding `-hold 1`, accidentally creating a strict 1-cycle hold check',
      'Using `set_false_path` blindly to hide genuine timing bugs instead of fixing real critical paths',
    ],
    cheatSheetLabel: 'STA Equations',
    cheatSheetTitle: 'Golden Setup, Hold & SDC Constraint Reference',
    cheatSheetContent: `# Fundamental STA Equations
Setup Slack = (T_clk + T_skew - T_setup - T_unc_setup) - (T_c2q + T_comb_max) >= 0
Hold Slack  = (T_c2q_min + T_comb_min) - (T_skew + T_hold + T_unc_hold)       >= 0

# Note: Setup depends on T_clk (frequency); Hold is INDEPENDENT of T_clk!

# Common SDC Commands
create_clock -name clk_core -period 1.0 [get_ports clk]
set_clock_uncertainty -setup 0.08 [get_clocks clk_core]
set_clock_groups -asynchronous -group {clk_core} -group {clk_uart}
set_multicycle_path -setup 2 -from [get_cells A*] -to [get_cells B*]
set_multicycle_path -hold  1 -from [get_cells A*] -to [get_cells B*]`,
    flowStages: [
      { label: 'SDC & Corners', sub: 'MCMM · PVT · Modes' },
      { label: 'Delay Calc', sub: 'CCS · SPEF · SI Delta' },
      { label: 'Graph STA', sub: 'Setup · Hold · CRPR' },
      { label: 'Timing ECO', sub: 'Sizing · Vt Swap · Buffers' },
    ],
    glossaryEntries: [
      {
        term: 'Setup Time (tsu)',
        fullName: 'Register Setup Timing Requirement',
        definition: 'Minimum time data must remain stable BEFORE the capturing clock edge so the flip-flop latches the correct value reliably.',
        context: 'Checked at max-delay (slow) corners; sets maximum chip clock frequency.',
      },
      {
        term: 'Hold Time (th)',
        fullName: 'Register Hold Timing Requirement',
        definition: 'Minimum time data must remain stable AFTER the capturing clock edge so the new launching data does not overwrite the current capture.',
        context: 'Frequency-independent; a silicon hold failure cannot be rescued by slowing the clock!',
      },
      {
        term: 'Clock Skew',
        fullName: 'Capture-to-Launch Clock Arrival Difference',
        definition: 'Difference in clock arrival time between capture and launch flip-flops (`T_capture - T_launch`); positive skew helps setup but hurts hold.',
        context: 'Deliberately tuned via Useful Skew during timing closure.',
      },
      {
        term: 'CRPR / CPPR',
        fullName: 'Clock Reconvergence Pessimism Removal',
        definition: 'STA adjustment removing artificial OCV early/late delay pessimism accumulated along the shared physical trunk of launch and capture clock paths.',
        context: 'Standard enabled feature in PrimeTime and Tempus sign-off.',
      },
      {
        term: 'SI Crosstalk',
        fullName: 'Signal Integrity Capacitive Coupling',
        definition: 'Delay slowdown/speedup or voltage glitch induced on a victim net when adjacent aggressor wires switch simultaneously via coupling capacitance.',
        context: 'Mitigated by shielding, wire widening, spacing, or upsizing victim drivers.',
      },
      {
        term: 'MCMM',
        fullName: 'Multi-Corner Multi-Mode Analysis',
        definition: 'Concurrent optimization and sign-off across combinations of functional/test modes (Func, Scan, BIST) and PVT/RC corners (SS, FF, TT, Cmax, Cmin).',
        context: 'Advanced nodes routinely sign off 40–100+ active MCMM scenarios.',
      },
      {
        term: 'Recovery / Removal',
        fullName: 'Asynchronous Reset Timing Checks',
        definition: 'Recovery is the setup-like minimum time between async reset de-assertion and the next clock edge; Removal is the hold-like minimum time after the edge.',
        context: 'Prevents reset-release metastability on asynchronously reset flip-flops.',
      },
      {
        term: 'CCS / ECSM',
        fullName: 'Composite Current Source / Effective Current Source Model',
        definition: 'Current-based standard-cell delay models replacing voltage-based NLDM to capture Miller capacitance and high-resistance interconnect nonlinearity accurately.',
        context: 'Mandatory below 28nm for accurate sign-off STA and SI analysis.',
      },
    ],
    highlights: [
      {
        title: 'Why Hold Violations Are Silicon Killers',
        explanation: 'If first silicon has a setup failure at 2.0 GHz, you can still bring up and debug at 1.5 GHz; if it has a hold failure, it fails at 1 MHz too.',
        practicalUse: 'Apply conservative hold margin across both fast-cold and slow-hot corners (accounting for temperature inversion!).',
        pitfallToAvoid: 'Checking hold timing only at FF corner without checking SS corner on low-VDD nodes.',
      },
      {
        title: 'Temperature Inversion in FinFET Nodes',
        explanation: 'Below ~28nm at low VDD, reduced threshold voltage at high temperature can outweigh mobility loss—making 125°C faster than -40°C!',
        practicalUse: 'Check both `-40°C` and `125°C` for setup and hold corners rather than assuming cold is always fast.',
        pitfallToAvoid: 'Dropping cold-slow (`SS_-40C`) corners from your MCMM sign-off matrix.',
      },
      {
        title: 'Slew & Max-Transition Discipline',
        explanation: 'A sluggish signal transition (high slew) increases downstream gate delay, spikes short-circuit power, and makes nets highly vulnerable to crosstalk glitches.',
        practicalUse: 'Fix `max_transition` and `max_capacitance` DRVs before chasing subtle path-level timing tweaks.',
        pitfallToAvoid: 'Leaving 500 ps slews on long global wires.',
      },
    ],
    quickCheck: {
      question: 'If a newly fabricated chip suffers from a Hold timing violation on a synchronous register-to-register path, what happens when you reduce the clock frequency in the lab?',
      options: [
        'The hold violation disappears because the clock period is longer',
        'The hold violation persists because hold timing checks the same clock edge and is independent of clock period',
        'The hold violation converts into a setup violation automatically',
        'CRPR eliminates the hold violation at lower frequencies',
      ],
      correctIndex: 1,
      explanation: 'Hold checks whether newly launched data races through to corrupt the capture flip-flop on the very same clock edge. Because T_clk does not appear in the hold equation, slowing the clock cannot fix it.',
    },
  },
  {
    id: 'floorplan-place-cts-route-terminology',
    code: '15',
    number: 15,
    sectionId: 'physical-design-manufacturing-refs',
    title: 'Floorplanning, Placement, CTS and Routing Terminology',
    tagline: 'Die planning, power grids, macro halos, H-tree clock synthesis, track routing, and congestion closure',
    estimatedMinutes: 10,
    plainEnglishIntro:
      'Physical Design (Place-and-Route / PnR) turns an abstract gate-level netlist into exact nanometer-scale polygons across dozens of silicon and metal layers. Mastering PnR terms—utilization, aspect ratio, power stripes, placement blockages, CTS skew/latency, NDR rules, and DRC-clean detailed routing—lets you diagnose congestion, IR drop, and timing closure bottlenecks.',
    analogyTitle: 'Urban City Master Planning & Transit Grid',
    analogyBody:
      'Floorplanning zones parks and skyscrapers (SRAM macros), power planning lays water/power mains (PDN), placement assigns houses (standard cells), CTS synchronizes every city clock tower, and routing builds multi-level highways (metal layers) without traffic jams.',
    keyTakeaways: [
      'Control floorplan quality via utilization, macro orientation, halos/keepouts, and robust Power Delivery Networks (PDN)',
      'Evaluate Clock Tree Synthesis (CTS) using insertion delay (latency), global/local skew, and Non-Default Rules (NDR)',
      'Distinguish Global Routing, Track Assignment, Detailed Routing, and Post-Route Timing/Filler ECO steps',
    ],
    toolKind: 'glossary-explorer',
    toolTitle: 'Physical Design & PnR Glossary Explorer',
    toolDescription:
      'Filter, bookmark, and review core floorplanning, placement, clock-tree, and routing terms.',
    primaryStandards: [
      'LEF / DEF (Library & Design Exchange Format)',
      'OpenAccess Physical Database Standard',
      'UPF Physical Implementation Extensions',
    ],
    referencedArtifacts: [
      'Floorplan & Placed/Routed DEF Files',
      'Congestion Maps & GCell Overflow Reports',
      'CTS Skew/Latency Histograms & IR-Drop Heatmaps',
    ],
    commonConfusions: [
      'Confusing Standard-Cell Utilization (initial floorplan ~60–70%) with post-route utilization after buffers and hold-fix cells are added',
      'Thinking shorter clock latency always gives lower skew — sometimes balanced latency trades slightly more depth for tighter skew and lower OCV',
      'Routing dense pins over narrow macro channels without placement halos, creating unroutable pin-access DRC shorts',
    ],
    cheatSheetLabel: 'PnR Stage Sequence',
    cheatSheetTitle: 'End-to-End Physical Implementation Stage Reference',
    cheatSheetContent: `# Physical Design (PnR) Execution Flow
1. Floorplan & PDN   -> Die/core boundary, I/O pins, SRAM macro placement + halos, VDD/VSS mesh
2. Placement & Opt   -> Coarse/legal placement, scan-chain reorder, HFN buffering, congestion opt
3. CTS               -> Build balanced clock tree (buffers/inverters, NDR double-width/spacing)
4. Post-CTS Opt      -> Propagated-clock setup & hold fixing, useful skew tuning
5. Global/Detail Rte -> Layer assignment, via doubling, crosstalk/antenna fixes, DRC cleanup
6. Chip Finishing    -> Filler/decap cells, metal fill, GDSII/OASIS stream-out for sign-off`,
    flowStages: [
      { label: 'Floorplan & PDN', sub: 'Macros · Halos · Power Grid' },
      { label: 'Placement', sub: 'Legalize · Congestion Opt' },
      { label: 'CTS', sub: 'Skew · Latency · NDR' },
      { label: 'Routing & Finish', sub: 'Global · Detail · Decaps' },
    ],
    glossaryEntries: [
      {
        term: 'Utilization',
        fullName: 'Core Area Utilization Ratio',
        definition: 'Percentage of available core row area occupied by standard cells and macros; typically targeted at 60–75% upfront to leave room for routing and ECO buffers.',
        context: 'Exceeding 85% causes severe routing congestion and timing divergence.',
      },
      {
        term: 'Macro Halo',
        fullName: 'Placement Keepout Margin Around Hard Macros',
        definition: 'Buffer zone drawn around SRAMs or analog IP preventing standard cells from crowding macro pin edges and blocking routing access.',
        context: 'Follows the macro automatically if the macro is moved during floorplan iterations.',
      },
      {
        term: 'PDN / IR Drop',
        fullName: 'Power Delivery Network & Resistive Voltage Drop',
        definition: 'Multi-layer mesh of top-metal rings and stripes distributing VDD/VSS; resistive current flow (`I×R`) reduces local supply voltage, slowing gates.',
        context: 'Evaluated for both Static IR drop and Dynamic (switching peak) IR drop.',
      },
      {
        term: 'CTS',
        fullName: 'Clock Tree Synthesis',
        definition: 'Automated insertion of balanced clock buffers/inverters from clock root to every sequential sink to minimize skew, insertion delay, and clock power.',
        context: 'Transitions timing analysis from ideal clocks to real propagated clocks.',
      },
      {
        term: 'NDR',
        fullName: 'Non-Default Routing Rule',
        definition: 'Custom routing constraints (e.g., double width `2W`, double spacing `2S`, or flanking ground shields) applied to clocks and sensitive analog/high-speed nets.',
        context: 'Reduces wire resistance, electromigration risk, and crosstalk coupling.',
      },
      {
        term: 'Congestion / Overflow',
        fullName: 'Global Routing Track Overflow',
        definition: 'Condition where required routing wires crossing a global routing cell (GCell) exceed available horizontal or vertical metal tracks.',
        context: 'Resolved via cell padding, partial placement blockages, or macro channel widening.',
      },
      {
        term: 'Decap Cell',
        fullName: 'Decoupling Capacitor Filler Cell',
        definition: 'Passive capacitance cell inserted in empty standard-cell gaps to act as a local charge reservoir during sudden simultaneous switching events.',
        context: 'Mitigates dynamic IR drop while keeping gate-oxide leakage within budget.',
      },
      {
        term: 'Double Via',
        fullName: 'Redundant Via Insertion',
        definition: 'Replacing single inter-layer vias with dual vias wherever spacing permits to improve manufacturing yield and electromigration lifetime.',
        context: 'Standard DFM (Design for Manufacturability) step before GDSII stream-out.',
      },
    ],
    highlights: [
      {
        title: 'Flylines Guide Smart Macro Placement',
        explanation: 'Displaying logical connection flylines between macros and I/O pins reveals natural dataflow channels immediately.',
        practicalUse: 'Keep macros near core edges with pins facing inward toward standard-cell logic to leave a large contiguous central region.',
        pitfallToAvoid: 'Scattering SRAM macros in the dead center of the block, fragmenting standard-cell placement into skinny alleys.',
      },
      {
        title: 'Useful Skew vs. Zero Skew',
        explanation: 'Rather than forcing 0 ps skew everywhere, Useful Skew deliberately delays a capture clock slightly to borrow timing slack from a non-critical next stage.',
        practicalUse: 'Recovers 5–10% Fmax on stubborn critical paths without adding area.',
        pitfallToAvoid: 'Pushing useful skew so far that it triggers hold violations across fast corners.',
      },
      {
        title: 'Why Preferred Layer Directions Alternate',
        explanation: 'Metal layers alternate orthogonal preferred routing directions (e.g., M1/M3/M5 Horizontal, M2/M4/M6 Vertical) to maximize routing capacity and simplify via junctions.',
        practicalUse: 'Reserve upper thick low-resistance layers (M7–M10+) for power grids, global clocks, and long cross-chip buses.',
        pitfallToAvoid: 'Routing long millimeter buses on thin high-resistance M2/M3 layers.',
      },
    ],
    quickCheck: {
      question: 'Why do physical design engineers commonly apply Non-Default Rules (NDRs) such as double width and double spacing (`2W2S`) to clock tree nets?',
      options: [
        'To intentionally increase clock wire resistance and slow down signals',
        'To lower wire resistance, reduce crosstalk coupling from neighbors, and strengthen electromigration reliability',
        'To allow clock nets to bypass DRC rules completely',
        'To reduce the number of flip-flops needed in the design',
      ],
      correctIndex: 1,
      explanation: 'Double width lowers wire resistance and electromigration current density (critical for 100%-activity clocks), while double spacing sharply reduces coupling capacitance and SI crosstalk jitter.',
    },
  },
  {
    id: 'phys-verif-drc-lvs-pex-terminology',
    code: '16',
    number: 16,
    sectionId: 'physical-design-manufacturing-refs',
    title: 'Physical Verification, DRC, LVS and Parasitic Extraction Terminology',
    tagline: 'DRC, LVS, ERC, Antenna checks, Parasitic Extraction (PEX), Electromigration (EM), and DFM sign-off',
    estimatedMinutes: 9,
    plainEnglishIntro:
      'Before a foundry invests millions into EUV photomasks, Physical Verification (PV) proves that the final layout obeys every geometric lithography limit (DRC), matches the logical schematic connectivity one-to-one (LVS), avoids plasma charging damage (Antenna), and passes full RC parasitic extraction (PEX) and electromigration (EM) reliability sign-off.',
    analogyTitle: 'Building Code Inspector + Circuit Continuity Meter',
    analogyBody:
      'DRC is the structural building-code inspector measuring every beam width and clearance; LVS is the electrical inspector confirming every wall switch actually connects to the exact light fixture on the blueprint.',
    keyTakeaways: [
      'Distinguish DRC (geometry rules), LVS (layout-vs-schematic netlist match), ERC (electrical sanity), and Antenna checks',
      'Understand Parasitic Extraction (PEX) outputting SPEF/DSPF resistance and coupling capacitance networks for sign-off STA',
      'Recognize reliability and manufacturability terms: Electromigration (EM), Metal Density/CMP Fill, and OPC/Litho hotspots',
    ],
    toolKind: 'glossary-explorer',
    toolTitle: 'Sign-Off Physical Verification Glossary Explorer',
    toolDescription:
      'Search, bookmark, and review essential Calibre/ICV/StarRC sign-off DRC, LVS, PEX, and reliability terms.',
    primaryStandards: [
      'IEEE 1481 SPEF (Standard Parasitic Exchange Format)',
      'Foundry Calibre / IC Validator Sign-Off Decks',
      'Black’s Equation Electromigration Reliability Limits',
    ],
    referencedArtifacts: [
      'DRC Violation Database (`.rdb` / `.ascii`)',
      'LVS Comparison & Netlist Extract Reports',
      'Sign-Off SPEF / DSPF Parasitic Files',
    ],
    commonConfusions: [
      'Assuming PnR internal router "0 DRC" means foundry sign-off DRC is clean — full foundry Calibre/ICV decks check hundreds of complex multi-patterning and density rules',
      'Confusing an LVS Short (two distinct nets accidentally touching) with an LVS Open (one logical net broken physically into two pieces)',
      'Ignoring Process Antenna violations — unfixed long metal wires act as plasma antennas during fabrication and destroy thin gate oxides!',
    ],
    cheatSheetLabel: 'PV Sign-Off Checklist',
    cheatSheetTitle: 'Mandatory Pre-Tape-Out Physical Verification Sign-Off Suite',
    cheatSheetContent: `# Tape-Out Physical Verification Sign-Off Suite
1. DRC (Design Rule Check)       -> Width, spacing, enclosure, density, multi-patterning coloring
2. LVS (Layout vs. Schematic)    -> Device count, W/L parameters, pin names, 0 shorts, 0 opens
3. ERC (Electrical Rule Check)   -> Floating wells/substrates, floating gates, missing taps
4. Antenna Check                 -> Gate-oxide plasma charge ratio; fix via layer-hop or diode
5. PEX (Parasitic Extraction)    -> 3D field-solver RC extraction -> SPEF (digital) / DSPF (analog)
6. EM / IR Sign-Off              -> Peak/RMS/Avg metal & via current limits + dynamic IR drop`,
    flowStages: [
      { label: 'Layout GDSII', sub: 'Merged Top + IP' },
      { label: 'DRC / Antenna', sub: 'Geometry · Plasma Safe' },
      { label: 'LVS / ERC', sub: 'Netlist Match · Wells' },
      { label: 'PEX & EM/IR', sub: 'SPEF · Reliability Sign-Off' },
    ],
    glossaryEntries: [
      {
        term: 'DRC',
        fullName: 'Design Rule Checking',
        definition: 'Exhaustive geometric verification of layout polygons against foundry width, spacing, via enclosure, density, and double-patterning rules.',
        context: 'Zero waiver-free DRC violations required before mask release.',
      },
      {
        term: 'LVS',
        fullName: 'Layout Versus Schematic',
        definition: 'Verification extracting transistors and nets from GDSII layout polygons and proving topological and parametric equivalence to the golden CDL/SPICE schematic.',
        context: 'Catches shorts, opens, swapped pins, and wrong transistor sizes.',
      },
      {
        term: 'ERC',
        fullName: 'Electrical Rule Checking',
        definition: 'Checks detecting electrical hazards such as floating N-wells, unconnected gate inputs, missing ESD clamps, or direct VDD-to-VSS shorts.',
        context: 'Often executed alongside LVS using foundry rule decks.',
      },
      {
        term: 'Antenna Effect',
        fullName: 'Plasma-Induced Gate Oxide Damage',
        definition: 'Accumulation of static charge on long floating metal routes during plasma etching that discharges through a connected transistor’s thin gate oxide.',
        context: 'Fixed by hopping briefly to a higher metal layer (metal jumper) or attaching a reverse-biased antenna diode.',
      },
      {
        term: 'PEX',
        fullName: 'Parasitic Extraction',
        definition: 'Calculation of distributed interconnect resistances (R) and ground/coupling capacitances (C) from 3D layout geometry and foundry dielectric stack profiles.',
        context: 'Feeds sign-off STA (SPEF) and post-layout analog SPICE simulation (DSPF).',
      },
      {
        term: 'Electromigration (EM)',
        fullName: 'Current-Induced Metal Atom Migration',
        definition: 'Gradual transport of metal atoms by high-density electron wind, eventually creating open-circuit voids or short-circuit hillocks over chip lifetime.',
        context: 'Governed by Black’s Equation; checked for Avg (DC), RMS (Joule heating), and Peak current.',
      },
      {
        term: 'Dummy Metal Fill',
        fullName: 'CMP Planarization Metal Density Fill',
        definition: 'Insertion of electrically floating (or grounded) dummy metal squares in sparse layout areas to maintain uniform metal density during Chemical Mechanical Polishing (CMP).',
        context: 'Prevents dishing and erosion that ruin lithography depth-of-focus.',
      },
      {
        term: 'Multi-Patterning',
        fullName: 'Double/Quadruple Patterning Coloring (DPT/MPT)',
        definition: 'Splitting ultra-fine pitch polygons across two or more photomasks ("colors") when feature spacing falls below single-exposure lithography resolution.',
        context: 'Creates "odd-cycle" coloring DRC conflicts that routers must resolve.',
      },
    ],
    highlights: [
      {
        title: 'Fixing Process Antenna Violations',
        explanation: 'A metal jumper breaks a long lower-layer wire into a short segment near the gate, connecting the long span only after an upper metal layer is etched.',
        practicalUse: 'Prefer layer-hopping jumpers first (zero leakage/capacitance penalty); add antenna diodes when upper layers are congested.',
        pitfallToAvoid: 'Adding diodes on sensitive high-speed analog nodes without checking extra junction capacitance.',
      },
      {
        title: 'Digital SPEF vs. Analog DSPF Extraction',
        explanation: 'SPEF abstracts parasitics at the standard-cell pin level for fast full-chip STA; DSPF retains transistor-level sub-nodes for detailed analog SPICE accuracy.',
        practicalUse: 'Extract multi-corner SPEF (`Cmax`, `Cmin`, `RCmax`, `RCmin`) for MCMM sign-off.',
        pitfallToAvoid: 'Signing off timing using only a single typical RC corner.',
      },
      {
        title: 'Metal Fill & Coupling Capacitance',
        explanation: 'Dummy metal fill placed too close to unshielded clock or critical nets alters their wire capacitance and skew.',
        practicalUse: 'Run final PEX and STA AFTER foundry dummy metal fill is merged into the chip.',
        pitfallToAvoid: 'Treating dummy fill as electrically invisible on multi-GHz clock trees.',
      },
    ],
    quickCheck: {
      question: 'What are the two standard layout techniques used to resolve a Process Antenna DRC violation on a long metal route connected to a transistor gate?',
      options: [
        'Increasing clock frequency or lowering VDD',
        'Inserting a higher-metal layer jumper near the gate or attaching a reverse-biased antenna diode',
        'Converting the gate from LVT to HVT',
        'Deleting well-tap cells near the gate',
      ],
      correctIndex: 1,
      explanation: 'Hopping briefly up to a higher metal layer disconnects the long antenna span until after lower layers finish etching; alternatively, an antenna diode safely bleeds plasma charge into the substrate.',
    },
  },
  {
    id: 'fab-packaging-test-yield-terminology',
    code: '17',
    number: 17,
    sectionId: 'physical-design-manufacturing-refs',
    title: 'Semiconductor Fabrication, Packaging, Testing and Yield Terminology',
    tagline: 'EUV lithography, etching, CMP, 2.5D/3D chiplet packaging, ATE wafer sort, burn-in, and yield math',
    estimatedMinutes: 9,
    plainEnglishIntro:
      'Turning signed-off GDSII masks into millions of reliable shipped chips spans wafer fabrication (lithography, deposition, etch, implant, CMP), advanced packaging (flip-chip BGA, 2.5D silicon interposers, 3D hybrid bonding), automated testing (Wafer Sort, Final Test, Shmoo plots), and statistical yield engineering.',
    analogyTitle: 'Microscopic Architectural Printing & Quality Control',
    analogyBody:
      'Fabrication builds a 100-story microscopic metropolis layer by layer across a 300mm silicon wafer, packaging mounts it into an armored heat-spreading module, and ATE testing inspects every single apartment before delivery.',
    keyTakeaways: [
      'Understand key wafer fab steps: EUV/DUV Lithography, OPC, Etching, Ion Implantation, CVD/ALD Deposition, and CMP',
      'Compare packaging architectures: Wirebond, Flip-Chip BGA, 2.5D CoWoS/Silicon Interposer, and 3D Hybrid Bonding',
      'Interpret testing and yield metrics: Wafer Sort (CP), Final Test (FT), Shmoo Plots, Binning, DPM, and Murphy/Poisson Yield',
    ],
    toolKind: 'glossary-explorer',
    toolTitle: 'Fab, Packaging & Yield Glossary Explorer',
    toolDescription:
      'Browse, bookmark, and self-test wafer processing, advanced packaging, ATE test, and yield terminology.',
    primaryStandards: [
      'UCIe (Universal Chiplet Interconnect Express)',
      'JEDEC JESD47 Stress-Test-Driven Qualification',
      'SEMI E142 Wafer Mapping Standard',
    ],
    referencedArtifacts: [
      'Wafer Map & Binning Pareto Charts',
      'Voltage-vs-Frequency Shmoo Plots',
      'HTOL / Burn-In Reliability Qualification Reports',
    ],
    commonConfusions: [
      'Confusing Wafer Sort (CP — probing bare dies on uncut wafers) with Final Test (FT — testing packaged parts)',
      'Assuming larger monolithic dies always beat chiplets — yield drops exponentially with die area (`Y ≈ e^(-A·D0)`), making chiplets far more economical at large reticle sizes',
      'Mixing up infant-mortality screening (Burn-In) with wear-out end-of-life testing',
    ],
    cheatSheetLabel: 'Yield & Test Reference',
    cheatSheetTitle: 'Die Yield Models & Post-Silicon Test Flow',
    cheatSheetContent: `# Classic Wafer Yield Estimation Models
Poisson Yield      : Y = exp(-A · D0)           // A = die area (cm^2), D0 = defect density (defects/cm^2)
Bose-Einstein / Neg Binomial : Accounts for defect clustering (more realistic for large dies)

# Silicon Test & Qualification Flow
1. WAT / PCM   -> Parametric test structures in wafer scribe lines (Vth, Idsat, sheet R)
2. CP (Sort)   -> Wafer probe testing: continuity, scan ATPG, MBIST + eFuse redundancy repair
3. Assembly    -> Wafer thinning, dicing, flip-chip/2.5D attach, underfill, lid/TIM
4. FT & Binning-> Packaged high-speed functional/at-speed test -> Speed/Power SKU binning
5. Burn-In/HTOL-> Elevated V & T stress screening infant mortality & certifying 10-year life`,
    flowStages: [
      { label: 'Wafer Fab', sub: 'EUV · ALD · Etch · CMP' },
      { label: 'Wafer Sort (CP)', sub: 'Probe · MBIST · Repair' },
      { label: '2.5D / 3D Pack', sub: 'Flip-Chip · Interposer' },
      { label: 'Final Test & Yield', sub: 'Shmoo · Binning · DPM' },
    ],
    glossaryEntries: [
      {
        term: 'EUV Lithography',
        fullName: 'Extreme Ultraviolet Lithography (13.5 nm)',
        definition: 'Advanced optical patterning using 13.5 nm light and reflective mirrors inside vacuum to print sub-7nm features in fewer masks than DUV multi-patterning.',
        context: 'High-NA EUV (0.55 NA) pushes single-exposure resolution into 2nm and sub-2nm nodes.',
      },
      {
        term: 'OPC',
        fullName: 'Optical Proximity Correction',
        definition: 'Computational pre-distortion of photomask shapes (adding serifs and assist features) to compensate for light diffraction so printed silicon matches intended layout.',
        context: 'Performed by foundry mask data prep (MDP) after GDSII/OASIS delivery.',
      },
      {
        term: 'CMP',
        fullName: 'Chemical Mechanical Planarization',
        definition: 'Wafer polishing process combining chemical slurry and mechanical pad abrasion to flatten each oxide or copper layer before patterning the next level.',
        context: 'Requires uniform layout metal density (dummy fill) to prevent surface dishing.',
      },
      {
        term: '2.5D Interposer',
        fullName: '2.5D Advanced Chiplet Packaging (e.g., CoWoS)',
        definition: 'Packaging placing multiple dies (e.g., GPU + HBM memory stacks) side-by-side atop a fine-pitch silicon interposer containing TSVs for ultra-high bandwidth.',
        context: 'Enables AI accelerators exceeding single-reticle area limits.',
      },
      {
        term: 'TSV',
        fullName: 'Through-Silicon Via',
        definition: 'Vertical copper electrical conduit etched directly through a thinned silicon wafer or interposer to connect stacked dies in 2.5D/3D packages.',
        context: 'Key building block of HBM memory stacks and 3D stacked cache.',
      },
      {
        term: 'Shmoo Plot',
        fullName: '2D Parametric Pass/Fail Operating Plot',
        definition: 'Diagnostic grid plotting pass/fail status as two variables—typically supply voltage VDD vs. clock frequency—are swept on ATE or lab boards.',
        context: 'Instantly reveals setup walls, hold walls, Vmin knees, and noise holes.',
      },
      {
        term: 'Speed Binning',
        fullName: 'Post-Test Performance & Power Sorting',
        definition: 'Categorizing manufactured dies by measured Fmax and leakage into distinct commercial product tiers (SKUs) to maximize wafer revenue.',
        context: 'Turns natural PVT process spread into multiple marketable speed grades.',
      },
      {
        term: 'DPPM / DPM',
        fullName: 'Defective Parts Per Million',
        definition: 'Quality metric counting customer-escaping defective chips per million shipped; automotive AEC-Q100 targets near-zero (<1–10 DPPM).',
        context: 'Driven down through high ATPG transition coverage, IDDQ, and outlier screening.',
      },
    ],
    highlights: [
      {
        title: 'Why Chiplets Transform Yield Economics',
        explanation: 'Cutting one huge 800 mm² reticle-limit die into four 200 mm² chiplets raises per-die yield dramatically because a single random dust defect ruins only one small die instead of the entire chip.',
        practicalUse: 'Pairs advanced 3nm compute chiplets with cheaper mature-node I/O dies via UCIe interconnects.',
        pitfallToAvoid: 'Forgetting to budget extra die-to-die PHY area, latency, and Known-Good-Die (KGD) wafer test costs.',
      },
      {
        title: 'Reading a Shmoo Plot Wall',
        explanation: 'A diagonal boundary where higher VDD allows higher Fmax indicates normal setup-limited silicon; a vertical failure cliff at all frequencies signals a hold or functional bug.',
        practicalUse: 'First diagnostic plot generated during A0 silicon bring-up.',
        pitfallToAvoid: 'Misdiagnosing an IR-drop "hole" in the middle of a Shmoo plot as a simple Fmax ceiling.',
      },
      {
        title: 'WAT Structures Catch Fab Drift Early',
        explanation: 'Wafer Acceptance Test (WAT) micro-circuits placed in the unused dicing streets let the foundry measure ring-oscillator speed and transistor Vth before full wafer sort.',
        practicalUse: 'Correlates silicon corners directly back to SPICE slow/typical/fast model corners.',
        pitfallToAvoid: 'Ignoring WAT corner skew when debugging unexpected A0 leakage.',
      },
    ],
    quickCheck: {
      question: 'According to the Poisson yield model `Y = exp(-A · D0)`, what happens to manufacturing yield when die area `A` doubles at constant defect density `D0`?',
      options: [
        'Yield doubles linearly',
        'Yield drops exponentially (`Y_new = Y_old^2`), motivating chiplet partitioning for massive SoCs',
        'Yield stays unchanged because wafer diameter is fixed',
        'Yield drops by a constant 5%',
      ],
      correctIndex: 1,
      explanation: 'Because yield decays exponentially with die area `A`, doubling die area squares the original yield fraction (e.g., 70% drops to 49%), making smaller chiplets much more cost-effective.',
    },
  },
  {
    id: 'vlsi-standards-protocols-guidelines',
    code: '18',
    number: 18,
    sectionId: 'standards-formats-resources',
    title: 'VLSI Industry Standards, Protocols and Design Guidelines',
    tagline: 'IEEE HDL/power/test standards, Arm AMBA on-chip fabrics, PCIe/DDR/UCIe I/O protocols, and safety guidelines',
    estimatedMinutes: 10,
    plainEnglishIntro:
      'Interoperability is the backbone of modern SoC integration. Rather than inventing custom buses and test ports for every block, teams build on formal standards from IEEE, Accellera, Arm AMBA, PCI-SIG, JEDEC, MIPI, and UCIe. Knowing which standard governs each layer of an SoC accelerates IP selection, verification planning, and compliance sign-off.',
    analogyTitle: 'Universal Shipping Containers & Ports',
    analogyBody:
      'Standardized shipping containers let any crane, ship, or truck move cargo worldwide without custom adapters. AMBA AXI, PCIe, JTAG, and UCIe let third-party silicon IP blocks snap together across vendors cleanly.',
    keyTakeaways: [
      'Map major IEEE & Accellera standards: IEEE 1800 (SV), 1800.2 (UVM), 1801 (UPF), 1149.1 (JTAG), 1685 (IP-XACT), 1666 (SystemC)',
      'Compare on-chip AMBA fabrics (APB, AHB, AXI4, AXI4-Stream, CHI) and off-chip/die-to-die protocols (PCIe, CXL, DDR/HBM, UCIe)',
      'Recognize automotive and reliability design standards such as ISO 26262 (ASIL) and AEC-Q100',
    ],
    toolKind: 'standards-matrix',
    toolTitle: 'Interactive VLSI Standards & Protocol Matrix',
    toolDescription:
      'Filter industry standards, on-chip bus protocols, and EDA file formats by engineering domain and inspect compliance scope.',
    primaryStandards: [
      'IEEE 1800 / 1800.2 / 1801 / 1149.1 / 1685',
      'Arm AMBA 5 (AXI5 / ACE / CHI / APB5)',
      'PCIe 6.0 · CXL 3.0 · JEDEC DDR5/HBM3E · UCIe',
    ],
    referencedArtifacts: [
      'Protocol Compliance Verification IP (VIP)',
      'IP-XACT Packaging & Bus Definition XML',
      'Functional Safety (FuSa) FMEDA Spreadsheets',
    ],
    commonConfusions: [
      'Confusing AXI4 (memory-mapped 5-channel burst bus) with AXI4-Stream (address-less unidirectional streaming data)',
      'Using AXI4 where a lightweight APB peripheral bus suffices for low-bandwidth CSR register reads/writes',
      'Mixing up JTAG IEEE 1149.1 (board/chip boundary scan) with IJTAG IEEE 1687 (reconfigurable internal instrument networks)',
    ],
    cheatSheetLabel: 'Standards Directory',
    cheatSheetTitle: 'Essential Semiconductor Standards Quick Directory',
    cheatSheetContent: `# Core IEEE & Accellera VLSI Standards
IEEE 1800   : SystemVerilog Design, Assertions (SVA) & Verification
IEEE 1800.2 : Universal Verification Methodology (UVM)
IEEE 1801   : Unified Power Format (UPF) for Low-Power Intent
IEEE 1666   : SystemC (C++ ESL Architecture & Virtual Prototyping)
IEEE 1685   : IP-XACT (XML Metadata for SoC IP Assembly & CSRs)
IEEE 1149.1 : JTAG Boundary Scan & Test Access Port (TAP)
IEEE 1500   : Embedded Core Test Wrapper | IEEE 1687: IJTAG

# Key Interconnect & System Protocols
On-Chip     : AMBA APB (CSRs) · AHB (MCU) · AXI4/5 (High-BW) · CHI (Coherent Mesh) · TileLink
Off-Chip    : PCIe / CXL (Host/Coherent I/O) · DDR5/LPDDR5X/HBM3E · Ethernet · USB4 · MIPI
Die-to-Die  : UCIe (Universal Chiplet Interconnect Express) · BoW`,
    flowStages: [
      { label: 'HDL & Power', sub: 'IEEE 1800 · 1801 UPF' },
      { label: 'On-Chip Bus', sub: 'AMBA AXI · APB · CHI' },
      { label: 'Test & Meta', sub: 'JTAG · IJTAG · IP-XACT' },
      { label: 'System & Safety', sub: 'PCIe · UCIe · ISO 26262' },
    ],
    glossaryEntries: [
      {
        term: 'AMBA AXI4',
        fullName: 'Advanced eXtensible Interface 4',
        definition: 'High-performance burst-oriented on-chip protocol featuring five independent channels (AW, W, B, AR, R), out-of-order IDs, and VALID/READY handshakes.',
        context: 'De-facto standard interconnect for SoC DMA, accelerators, and memory subsystems.',
      },
      {
        term: 'AMBA APB',
        fullName: 'Advanced Peripheral Bus',
        definition: 'Simple, low-power, non-pipelined 2-cycle peripheral bus designed for low-bandwidth register access (UART, SPI, I2C, CSR banks).',
        context: 'Minimizes gate count and routing overhead on control planes.',
      },
      {
        term: 'AMBA CHI',
        fullName: 'Coherent Hub Interface',
        definition: 'Packetized, layered cache-coherent mesh protocol scaling to dozens or hundreds of CPU cores, GPUs, and system-level caches.',
        context: 'Replaces legacy ACE in modern server and flagship mobile SoCs.',
      },
      {
        term: 'IEEE 1149.1 (JTAG)',
        fullName: 'Joint Test Action Group Boundary Scan',
        definition: '4/5-pin serial Test Access Port (TCK, TMS, TDI, TDO, TRST) enabling PCB interconnect testing, silicon bring-up, MBIST launch, and CPU debug.',
        context: 'First interface verified during A0 silicon lab bring-up.',
      },
      {
        term: 'IEEE 1687 (IJTAG)',
        fullName: 'Internal JTAG Instrument Network',
        definition: 'Standardized reconfigurable scan network (SIBs, ICL, PDL) managing hundreds of embedded sensors, MBIST controllers, and SerDes monitors.',
        context: 'Scales on-chip debug and test instruments cleanly across large SoCs.',
      },
      {
        term: 'UCIe',
        fullName: 'Universal Chiplet Interconnect Express',
        definition: 'Open die-to-die packaging standard enabling multi-vendor chiplets to communicate over standard organic or advanced 2.5D silicon interposers.',
        context: 'Maps PCIe, CXL, and streaming protocols onto ultra-dense short-reach lanes.',
      },
      {
        term: 'IP-XACT',
        fullName: 'IEEE 1685 IP Metadata Standard',
        definition: 'XML schema capturing IP ports, bus interfaces, parameters, and memory maps for automated SoC assembly and documentation generation.',
        context: 'Eliminates error-prone manual top-level SoC wiring.',
      },
      {
        term: 'ISO 26262',
        fullName: 'Automotive Functional Safety Standard',
        definition: 'Safety lifecycle standard defining Automotive Safety Integrity Levels (ASIL-A to ASIL-D), requiring ECC, lockstep CPUs, and LBIST safety mechanisms.',
        context: 'Mandatory for ADAS, autonomous driving, and EV powertrain semiconductors.',
      },
    ],
    highlights: [
      {
        title: 'AXI VALID/READY Deadlock Rule',
        explanation: 'Per the AMBA AXI specification, a source must NEVER wait for `READY` before asserting `VALID`, whereas a receiver MAY wait for `VALID` before asserting `READY`.',
        practicalUse: 'Check this rule with protocol SVA assertions to prevent catastrophic system-wide bus deadlocks.',
        pitfallToAvoid: 'Building a cyclic combinational dependency where master waits for READY and slave waits for VALID.',
      },
      {
        title: 'Why Coherent Fabrics Need CHI/CXL',
        explanation: 'When CPUs and AI accelerators share memory, hardware cache coherency prevents stale data without slow software cache flushes.',
        practicalUse: 'Use CHI on-die and CXL over PCIe lanes for coherent memory expansion across sockets.',
        pitfallToAvoid: 'Connecting a non-coherent DMA directly to cached memory without explicit cache maintenance.',
      },
      {
        title: 'ASIL-D Hardware Redundancy',
        explanation: 'Safety-critical automotive chips use Dual-Core Lockstep (DCLS), SECDED ECC on every SRAM, and runtime Logic BIST to detect single-point faults in milliseconds.',
        practicalUse: 'Account for 15–30% extra area and verification fault-injection effort when targeting ASIL-B/D.',
        pitfallToAvoid: 'Bolting safety mechanisms on after RTL freeze instead of architecting them from M0.',
      },
    ],
    quickCheck: {
      question: 'According to the Arm AMBA AXI4 handshake specification, which dependency rule is mandatory to prevent bus deadlocks?',
      options: [
        'A transmitter must wait for READY before asserting VALID',
        'A transmitter must NOT wait for READY before asserting VALID, and must hold VALID and payload stable until READY is high',
        'VALID and READY must toggle on alternating cycles only',
        'READY must always be tied permanently high',
      ],
      correctIndex: 1,
      explanation: 'AXI forbids `VALID` depending on `READY` so a master and slave cannot enter a mutual wait deadlock; once `VALID` asserts, the transfer payload must remain unchanged until the `VALID && READY` handshake completes.',
    },
  },
  {
    id: 'vlsi-file-formats-engineering-data',
    code: '19',
    number: 19,
    sectionId: 'standards-formats-resources',
    title: 'VLSI File Formats, Engineering Data and Technical Documentation',
    tagline: 'Complete reference map of EDA file extensions from .sv, .lib, and .sdc to .lef, .def, .spef, .gds, and .oas',
    estimatedMinutes: 9,
    plainEnglishIntro:
      'Every stage in an RTL-to-GDSII pipeline consumes and produces specialized ASCII or binary engineering formats. Understanding exactly what data lives inside `.sv`, `.lib`, `.db`, `.sdc`, `.upf`, `.lef`, `.def`, `.spef`, `.sdf`, `.cdl`, `.gds`, and `.oas` lets you trace data handoffs across EDA tools and debug broken build flows immediately.',
    analogyTitle: 'Specialized File Formats in Film Production',
    analogyBody:
      'A film studio hands off scripts, 3D geometry meshes, lighting maps, color LUTs, and final cinema DCP reels—each format tailored to one stage. VLSI file formats mirror that exact precision pipeline from RTL to foundry masks.',
    keyTakeaways: [
      'Identify the producer EDA stage, consumer EDA stage, and data contents of every major VLSI file extension',
      'Distinguish abstract physical views (`.lef`) from full detailed polygon layouts (`.gds` / `.oas`)',
      'Compare waveform databases (`.vcd`, `.fsdb`, `.shm`), timing formats (`.lib`, `.sdc`, `.sdf`, `.spef`), and netlists (`.v`, `.cdl`, `.sp`)',
    ],
    toolKind: 'standards-matrix',
    toolTitle: 'Interactive EDA File Format & Handoff Matrix',
    toolDescription:
      'Inspect every major VLSI file extension, filter by design stage, and trace producer-to-consumer EDA handoffs.',
    primaryStandards: [
      'SEMI P39 OASIS Layout Stream Standard',
      'IEEE 1481 SPEF & IEEE 1497 SDF',
      'Synopsys Liberty & LEF/DEF 5.8 Specs',
    ],
    referencedArtifacts: [
      'RTL / Gate Netlists (`.sv`, `.v`, `.cdl`)',
      'Timing & Power Views (`.lib`, `.sdc`, `.upf`, `.spef`, `.sdf`)',
      'Physical & Mask Streams (`.lef`, `.def`, `.gds`, `.oas`)',
    ],
    commonConfusions: [
      'Confusing `.lef` (abstract pin/obstruction geometry for routers) with `.gds`/`.oas` (full transistor/mask polygons for fab & DRC/LVS)',
      'Confusing `.spef` (raw RC parasitic values) with `.sdf` (computed pin-to-pin gate and wire delays for gate-level simulation)',
      'Checking massive binary `.fsdb`/`.gds` files directly into Git instead of using LFS/Perforce/artifact storage',
    ],
    cheatSheetLabel: 'File Extension Map',
    cheatSheetTitle: 'RTL-to-GDSII Engineering File Format Quick Reference',
    cheatSheetContent: `# Front-End & Verification
.sv / .v    : SystemVerilog / Verilog RTL or Gate Netlist
.vcd / .fsdb: Simulation waveform dumps (FSDB is compressed & ~10x smaller than ASCII VCD)
.upf        : IEEE 1801 Power Intent (domains, isolation, retention, switches)

# Synthesis & Timing Sign-Off
.lib / .db  : Liberty cell timing/power/noise characterization (ASCII .lib / binary .db)
.sdc        : Synopsys Design Constraints (clocks, I/O delays, false/multicycle paths)
.spef / .dspf: Extracted RC parasitics (Digital SPEF / Transistor-level Analog DSPF)
.sdf        : Back-annotated pin-to-pin timing delays for Gate-Level Simulation (GLS)

# Physical Design & Tape-Out
.lef / .def : Abstract cell/tech library (.lef) & placed/routed floorplan netlist (.def)
.cdl / .sp  : Transistor-level schematic netlist for LVS comparison & SPICE simulation
.gds / .oas : Final mask layout polygons (OASIS is ~10-50x more compact than legacy GDSII)`,
    flowStages: [
      { label: 'Design Intent', sub: '.sv · .sdc · .upf' },
      { label: 'Cell & RC Views', sub: '.lib · .lef · .spef' },
      { label: 'Implementation', sub: '.v · .def · .sdf' },
      { label: 'Mask Sign-Off', sub: '.cdl · .gds · .oas' },
    ],
    glossaryEntries: [
      {
        term: 'Liberty (.lib)',
        fullName: 'Standard-Cell Timing, Power & Noise Library',
        definition: 'ASCII database characterizing every standard cell’s pin capacitance, setup/hold tables, CCS/NLDM delay curves, leakage, and switching energy at one PVT corner.',
        context: 'Compiled into binary `.db` for fast Synopsys tool ingestion.',
      },
      {
        term: 'LEF',
        fullName: 'Library Exchange Format',
        definition: 'Abstract physical representation defining metal layer rules (Tech LEF) and cell outlines, pin locations, and routing blockages (Macro/Cell LEF) without internal polygons.',
        context: 'Keeps PnR tools fast while hiding proprietary foundry transistor shapes.',
      },
      {
        term: 'DEF',
        fullName: 'Design Exchange Format',
        definition: 'ASCII physical snapshot storing die area, placement rows, exact cell/macro X-Y coordinates, power grids, ScanDEF ordering, and routed wire segments.',
        context: 'Transfers physical design state cleanly between floorplanning, synthesis, PnR, and extraction.',
      },
      {
        term: 'SPEF',
        fullName: 'Standard Parasitic Exchange Format',
        definition: 'IEEE 1481 file capturing lumped and distributed wire resistances, ground capacitances, and net-to-net coupling capacitances extracted from layout.',
        context: 'Primary parasitic input for sign-off STA (PrimeTime/Tempus).',
      },
      {
        term: 'SDF',
        fullName: 'Standard Delay Format',
        definition: 'IEEE 1497 back-annotation file listing computed cell propagation delays, interconnect delays, and setup/hold timing check limits.',
        context: 'Loaded into Gate-Level Simulation (GLS) to validate timing with reset and X-propagation.',
      },
      {
        term: 'GDSII (.gds)',
        fullName: 'Graphic Data System II Stream Format',
        definition: 'Legacy binary polygon hierarchy format representing every physical mask layer shape for DRC, LVS, and foundry photomask creation.',
        context: 'Still universally supported though increasingly superseded by OASIS for huge dies.',
      },
      {
        term: 'OASIS (.oas)',
        fullName: 'Open Artwork System Interchange Standard',
        definition: 'Modern SEMI P39 binary layout format achieving 10–50× smaller file sizes than GDSII via polygon repetition, modal encoding, and integer compression.',
        context: 'Preferred tape-out format for multi-billion-transistor advanced-node chips.',
      },
      {
        term: 'FSDB / VCD',
        fullName: 'Fast Signal Database / Value Change Dump',
        definition: 'Waveform dump formats recording signal transitions over simulation time; VCD is IEEE ASCII text, while FSDB is a compact high-speed binary database.',
        context: 'Opened in Verdi, SimVision, or GTKWave for waveform debugging.',
      },
    ],
    highlights: [
      {
        title: 'LEF + DEF vs. GDSII/OASIS',
        explanation: 'Routers work on lightweight LEF/DEF abstractions; at chip finishing, the foundry merges cell GDSIIs into the DEF coordinates to emit the full mask-ready GDSII/OASIS.',
        practicalUse: 'Verify that every hard macro’s LEF pin geometries align identically with its final GDSII pins before tape-out.',
        pitfallToAvoid: 'Delivering a DEF without merging full standard-cell and IP GDSII streams.',
      },
      {
        title: 'Why OASIS Replaced GDSII at Advanced Nodes',
        explanation: 'A single 3nm SoC GDSII can exceed hundreds of gigabytes, slowing network transfers and DRC reads; OASIS compresses repetitive SRAM and fill arrays drastically.',
        practicalUse: 'Enable OASIS output and strict checksum verification (`sha256sum`) during foundry upload.',
        pitfallToAvoid: 'Using legacy 16-bit coordinate limits in old GDSII scripts on reticle-sized chips.',
      },
      {
        title: 'SPEF Feeds STA; STA Writes SDF',
        explanation: 'Extraction tools (`StarRC`, `Quantus`) generate SPEF from layout; STA tools compute accurate stage delays from SPEF + `.lib` and export SDF for Gate-Level Simulation.',
        practicalUse: 'Always generate min-corner and max-corner SDF files for GLS sign-off.',
        pitfallToAvoid: 'Trying to feed raw SPEF directly into a Verilog logic simulator.',
      },
    ],
    quickCheck: {
      question: 'Which engineering file format provides abstract cell outlines, pin locations, and metal routing rules to a Place-and-Route tool without exposing full transistor-level mask polygons?',
      options: ['GDSII (.gds)', 'LEF (.lef)', 'SPEF (.spef)', 'CDL (.cdl)'],
      correctIndex: 1,
      explanation: 'Library Exchange Format (LEF) captures abstract physical views—cell boundary, pin shapes, routing obstructions, and metal pitch/width rules—while full detailed transistor polygons live in GDSII/OASIS.',
    },
  },
  {
    id: 'semiconductor-resources-papers-libraries',
    code: '20',
    number: 20,
    sectionId: 'standards-formats-resources',
    title: 'Semiconductor Technical Resources, Research Papers, Reference Manuals and Learning Libraries',
    tagline: 'Curated textbooks, IEEE journals, premier conferences (ISSCC, DAC, VLSI), open-source PDKs, and EDA communities',
    estimatedMinutes: 9,
    plainEnglishIntro:
      'Semiconductor technology evolves every 18–24 months. Top VLSI engineers cultivate a lifelong technical library combining foundational textbooks (Weste & Harris, Razavi, Hennessy & Patterson), premier IEEE conferences (ISSCC, DAC, Symposium on VLSI), open-source silicon ecosystems (Sky130, GF180, OpenLane, Verilator, cocotb), and vendor methodology papers (SNUG, DVCon).',
    analogyTitle: 'An Engineer’s Master Workbench & Reference Shelf',
    analogyBody:
      'Textbooks supply timeless first principles, IEEE conferences reveal what is shipping 3 years ahead, and open-source PDKs let anyone tape out real silicon from a laptop.',
    keyTakeaways: [
      'Navigate the classic VLSI textbook canon across CMOS, Digital Architecture, Analog IC, Verification, and STA',
      'Follow premier semiconductor conferences and journals: ISSCC, DAC, ICCAD, DVCon, SNUG, IEEE JSSC, and IEEE TCAD',
      'Leverage open-source silicon libraries and tools: SkyWater SKY130 / IHP SG13G2 PDKs, OpenLane, OpenROAD, Verilator, and RISC-V',
    ],
    toolKind: 'resource-curator',
    toolTitle: 'Curated VLSI Reference Library & Study Roadmap',
    toolDescription:
      'Filter authoritative textbooks, IEEE conferences, open-source PDKs, and methodology manuals by skill level and category, and bookmark your personal reading list.',
    primaryStandards: [
      'IEEE Solid-State Circuits Society (SSCS)',
      'IEEE Council on Electronic Design Automation (CEDA)',
      'RISC-V International ISA Specifications',
    ],
    referencedArtifacts: [
      'IEEE JSSC & ISSCC Digest of Technical Papers',
      'DVCon / SNUG / CDNLive Methodology Proceedings',
      'Open-Source PDKs (SKY130, GF180MCU, IHP SG13G2)',
    ],
    commonConfusions: [
      'Reading advanced ISSCC papers before mastering fundamental CMOS, STA, and Verilog textbook basics',
      'Ignoring conference proceedings like DVCon and SNUG—they often contain the most practical real-world UVM, CDC, and STA recipes',
      'Assuming you need a million-dollar commercial EDA license to practice RTL-to-GDSII when OpenROAD, OpenLane, Verilator, and Sky130 are completely free',
    ],
    cheatSheetLabel: 'Curated Library',
    cheatSheetTitle: 'Essential VLSI Textbooks, Conferences & Open-Source Silicon Links',
    cheatSheetContent: `# Classic Foundational Textbooks
CMOS VLSI Design        : Weste & Harris ("CMOS VLSI Design: A Circuits and Systems Perspective")
Digital & Architecture  : Harris & Harris · Hennessy & Patterson ("Computer Architecture")
Analog CMOS IC Design   : Behzad Razavi ("Design of Analog CMOS Integrated Circuits")
STA & Timing Closure    : Bhasker & Chadha ("Static Timing Analysis for Nanometer Designs")
SystemVerilog & UVM     : Stuart Sutherland (SV) · Clifford Cummings (Sunburst CDC/RTL Papers)

# Premier Conferences & Open-Source Silicon
Conferences : ISSCC (Circuits) · DAC / ICCAD (EDA) · Hot Chips (Arch) · DVCon / SNUG (Flows)
Open Silicon: OpenROAD / OpenLane · Verilator / Icarus / cocotb · SkyWater SKY130 · Tiny Tapeout`,
    flowStages: [
      { label: 'Core Textbooks', sub: 'CMOS · Arch · STA · Analog' },
      { label: 'IEEE / LRMs', sub: '1800 · 1801 · AMBA · RISC-V' },
      { label: 'Conferences', sub: 'ISSCC · DAC · DVCon · SNUG' },
      { label: 'Open Silicon', sub: 'SKY130 · OpenLane · Verilator' },
    ],
    glossaryEntries: [
      {
        term: 'ISSCC',
        fullName: 'IEEE International Solid-State Circuits Conference',
        definition: 'Flagship global conference ("Chip Olympics") where industry and academia unveil state-of-the-art CPUs, AI chips, memories, PLLs, and data converters.',
        context: 'Held annually every February in San Francisco; papers expand into IEEE JSSC.',
      },
      {
        term: 'DAC / ICCAD',
        fullName: 'Design Automation Conference / Int. Conf. on CAD',
        definition: 'Premier global conferences covering EDA algorithms, synthesis, physical design, formal verification, and AI-assisted chip design.',
        context: 'Primary venue for both commercial EDA breakthroughs and academic tools like OpenROAD.',
      },
      {
        term: 'DVCon',
        fullName: 'Design and Verification Conference',
        definition: 'Accellera-sponsored practitioner conference showcasing real-world SystemVerilog, UVM, Formal/SVA, Portable Stimulus, and UPF papers.',
        context: 'Goldmine of copy-ready verification and CDC methodologies.',
      },
      {
        term: 'JSSC',
        fullName: 'IEEE Journal of Solid-State Circuits',
        definition: 'Leading peer-reviewed archival journal publishing in-depth circuit architectures, measured silicon results, and die micrographs.',
        context: 'Essential reference for analog, mixed-signal, memory, and high-speed digital designers.',
      },
      {
        term: 'Sunburst Papers',
        fullName: 'Clifford Cummings Technical Papers',
        definition: 'Celebrated series of practical Verilog/SystemVerilog papers detailing non-blocking assignments, FSM styles, async FIFO design, and CDC techniques.',
        context: 'Widely cited in industry RTL coding guidelines and technical interviews.',
      },
      {
        term: 'OpenROAD / OpenLane',
        fullName: 'Open-Source Autonomous RTL-to-GDSII Flow',
        definition: 'End-to-end open-source ASIC implementation toolchain combining Yosys synthesis, OpenSTA timing, OpenROAD PnR, and Magic/KLayout DRC/LVS.',
        context: 'Enables students and researchers to execute real tape-outs with zero commercial licenses.',
      },
      {
        term: 'SKY130 / SG13G2',
        fullName: 'Open-Source Foundry Process Design Kits',
        definition: 'Publicly accessible 130 nm CMOS/BiCMOS PDKs (SkyWater SKY130, IHP SG13G2) complete with SPICE models, standard cells, and DRC/LVS decks.',
        context: 'Powering thousands of community tape-outs via Tiny Tapeout and ChipFoundry shuttles.',
      },
      {
        term: 'Verilator & cocotb',
        fullName: 'Open-Source Fast Simulator & Python Verification Framework',
        definition: 'Verilator compiles synthesizable Verilog/SV into blazing-fast C++ models; cocotb lets engineers write coroutine-based testbenches in Python.',
        context: 'Widely adopted for open-source RISC-V verification and rapid RTL CI pipelines.',
      },
    ],
    highlights: [
      {
        title: 'How to Read an IEEE Chip Paper Efficiently',
        explanation: 'Start with the Abstract, die micrograph, and comparison table (FOM, Power/GHz, Area) before diving into circuit schematics and measurement plots.',
        practicalUse: 'Builds strong architectural intuition for realistic PPA benchmarks at each process node.',
        pitfallToAvoid: 'Comparing a 3nm FinFET paper’s power directly against a 28nm planar design without technology scaling normalization.',
      },
      {
        title: 'Build Real Silicon Portfolio Proof with Open PDKs',
        explanation: 'Running your own UART, ALU, or RISC-V core through Yosys + OpenROAD + OpenSTA on SKY130 teaches more about real DEF/SPEF/DRC flows than weeks of passive reading.',
        practicalUse: 'Document GDSII layouts, OpenSTA timing reports, and cocotb test results on GitHub for VLSI interviews.',
        pitfallToAvoid: 'Stopping at behavioral simulation without ever inspecting synthesized gates or post-route timing.',
      },
      {
        title: 'Bookmark Official LRMs Over Forums',
        explanation: 'Online Q&A threads frequently repeat outdated Verilog-1995 myths; checking the free IEEE 1800 or AMBA AXI specification takes two minutes and gives certainty.',
        practicalUse: 'Keep local PDF copies of IEEE 1800, IEEE 1801 UPF, AMBA AXI4, and RISC-V Unprivileged ISA on your workstation.',
        pitfallToAvoid: 'Copying unverified forum SDC or CDC snippets into production chip flows.',
      },
    ],
    quickCheck: {
      question: 'Which open-source toolchain enables engineers and students to run a complete RTL-to-GDSII ASIC flow—including synthesis, placement, CTS, routing, and STA—on open PDKs like SKY130?',
      options: [
        'IEEE 1149.1 JTAG',
        'OpenLane / OpenROAD (with Yosys, OpenSTA, and Magic/KLayout)',
        'AMBA CHI',
        'JEDEC JESD51',
      ],
      correctIndex: 1,
      explanation: 'OpenLane wraps Yosys (synthesis), OpenROAD (floorplan, placement, CTS, routing), OpenSTA (static timing), and Magic/KLayout (DRC/LVS) into a complete open-source RTL-to-GDSII flow.',
    },
  },
];
