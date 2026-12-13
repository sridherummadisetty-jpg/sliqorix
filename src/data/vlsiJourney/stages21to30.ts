import type { VlsiStageItem } from './types.ts';

export const VLSI_STAGES_21_TO_30: VlsiStageItem[] = [
  /* ==================== PHASE 5 CONT. (STAGES 21–25) ==================== */
  {
    number: 21,
    code: '21',
    id: 'clock-tree-synthesis',
    title: 'Clock Tree Synthesis',
    tagline: 'Building the precision clock distribution network (H-Trees, Clock Buffers, Useful Skew) so the clock edge hits every flip-flop in tight picosecond lockstep.',
    estimatedMinutes: 8,
    phaseNumber: 5,
    inputs: ['Placed Legalized Design', 'Clock Spec & Skew Targets', 'Clock Buffer/Inverter Cells'],
    outputs: ['Synthesized Clock Tree', 'Propagated Clock Timing', 'Post-CTS Setup & Hold Fixed Netlist'],
    tools: ['Synopsys Fusion Compiler / ICC2', 'Cadence Innovus CCOpt'],
    labKind: 'physical-design-flow',
    labTitle: 'Clock Tree Synthesis (CTS) Skew & Hold-Fix Lab',
    labPrompt: 'Inspect clock tree balancing, insertion delay, clock skew, and why real Hold-time fixing begins immediately after CTS.',
    learningObjectives: [
      'Explain the twin goals of CTS: minimizing Clock Skew (arrival difference) and Insertion Delay (total latency)',
      'Recognize symmetrical clock topologies (H-Tree, Clock Mesh, Spine) built from special equal-rise/fall clock buffers',
      'Understand why real Hold-Time Fixing starts right after CTS once clocks switch from "ideal" to "propagated"',
    ],
    plainEnglishIntro:
      'Before Stage 21, every timing tool pretended the clock magically teleported to all 500,000 flip-flops at the exact same instant ("ideal clock"). Clock Tree Synthesis (CTS) builds the real physical network of balanced wires and symmetric buffers that delivers the clock heartbeat across the entire die with sub-20-picosecond skew—and launches Hold-time fixing!',
    analogyTitle: 'Synchronized Audio Speakers Across a Huge Stadium',
    analogyBody:
      'If one end of a stadium hears the starting pistol half a second late, runners start out of sync. CTS routes carefully length-matched, symmetrically buffered clock branches (like an H-Tree) so every single flip-flop hears the rising tick together!',
    coreConcepts: [
      {
        title: 'Clock Skew, Latency & Symmetric Clock Cells',
        beginnerExplanation:
          'CTS balances wire lengths and buffer stages from the PLL root down to every flip-flop clock pin using special Clock Buffers/Inverters engineered with identical rise and fall times (preserving crisp 50% duty cycle!).',
        engineeringNote:
          'Clock wires typically get Non-Default Rules (NDRs): double-width wires (lower resistance) and double-spacing + ground shielding (blocking crosstalk!).',
        realWorldExample:
          'High-frequency 5 GHz desktop CPUs often use a low-skew global Clock Mesh on top metal layers to hold skew below ~10 ps across huge cores.',
      },
      {
        title: 'Propagated Clocks & First Real Hold Fixing',
        beginnerExplanation:
          'The instant CTS finishes, tools switch from "ideal" to "propagated" real clock delays. Now real clock skew exists between launch and capture flip-flops—exposing Hold violations on short paths that tools immediately fix by inserting tiny delay buffers!',
        engineeringNote:
          'Wait: why not fix Hold before CTS? Because before real clock skew exists, you would waste thousands of unnecessary buffers in the wrong spots!',
        realWorldExample:
          'Post-CTS optimization balances Setup and Hold simultaneously—even applying intentional "Useful Skew" to lend extra picoseconds to tough critical paths.',
      },
      {
        title: 'Clock Power Optimization (30–40% of Dynamic Power)',
        beginnerExplanation:
          'Because the clock toggles EVERY single cycle (activity factor = 2!), the clock tree alone can consume 30–40% of a chip’s dynamic power! CTS clones/merges ICG clock-gating cells close to their flip-flop sinks to trim wasteful toggling wire capacitance.',
        engineeringNote:
          'Shortening total clock wirelength directly drops both chip power and On-Chip Variation (OCV) skew uncertainty.',
        realWorldExample:
          'Placing an ICG gate close to a 64-bit register bank saves power across the entire downstream clock branch whenever that bank sleeps.',
      },
    ],
    visualSteps: [
      { title: 'Build Balanced Clock Tree / H-Tree', narration: 'Route symmetric clock inverters/buffers with wide shielded NDR wires from PLL root to every flip-flop.', takeaway: 'Minimizes skew, insertion delay, and duty-cycle distortion.' },
      { title: 'Switch to Propagated Clocks', narration: 'Replace ideal clock assumptions with actual physical arrival times at every register clock pin.', takeaway: 'Reveals true Setup AND Hold timing across the die.' },
      { title: 'Run Post-CTS Setup & Hold Fixing', narration: 'Insert small delay cells to clean Hold violations and tune Useful Skew to close Setup paths.', takeaway: 'The chip now beats with a real, balanced physical clock!' },
    ],
    keyTerms: [
      { term: 'Clock Skew', simpleMeaning: 'The arrival-time difference of the same clock edge between two communicating flip-flops.', whereUsed: 'CTS quality targets and Setup/Hold equations.' },
      { term: 'NDR (Non-Default Rule)', simpleMeaning: 'Special wider-wire and wider-spacing routing rules applied to clocks to cut resistance and crosstalk noise.', whereUsed: 'Clock tree routing in Phase 5.' },
      { term: 'Useful Skew', simpleMeaning: 'Intentionally delaying a capture clock slightly to give a slow critical path extra Setup time (while preserving Hold margin).', whereUsed: 'Advanced Post-CTS timing closure.' },
    ],
    quiz: [
      {
        question: 'Why are Hold-time violations fixed AFTER Clock Tree Synthesis (CTS) rather than during pre-layout synthesis?',
        options: ['True Hold violations depend strongly on real physical clock skew, which only exists once the clock tree is built and propagated', 'Hold time does not apply to flip-flops before CTS', 'Clock buffers cannot be added after synthesis'],
        correctIndex: 0,
        explanation: 'Before CTS, clocks are assumed ideal with zero skew; real skew appears once CTS builds physical clock branches.',
      },
      {
        question: 'Why do clock nets commonly use Non-Default Rules (double width, double spacing, or shielding)?',
        options: ['Wider metal lowers RC delay/slew and extra spacing shields the critical clock from neighboring switching crosstalk', 'To make clock wires break easily', 'To increase clock jitter'],
        correctIndex: 0,
        explanation: 'Clean, fast, noise-free clock edges are vital to prevent jitter, duty-cycle distortion, and timing degradation.',
      },
    ],
  },
  {
    number: 22,
    code: '22',
    id: 'routing',
    title: 'Routing',
    tagline: 'Connecting millions of gate pins through 10–15 stacked microscopic copper metal layers without a single short, open, or spacing violation.',
    estimatedMinutes: 7,
    phaseNumber: 5,
    inputs: ['Post-CTS Placed & Clocked Design', 'Foundry Metal Stack & DRC Rules'],
    outputs: ['Fully Routed Physical Layout', 'Zero-Short / Zero-Open Wiring', 'Post-Route Optimized Netlist'],
    tools: ['Synopsys ICC2 / Fusion Compiler', 'Cadence Innovus NanoRoute'],
    labKind: 'physical-design-flow',
    labTitle: 'Multi-Layer Metal Routing & Crosstalk Explorer',
    labPrompt: 'Explore orthogonal metal layer routing (Horizontal M2/M4 vs. Vertical M3/M5), via stacking, and crosstalk shielding.',
    learningObjectives: [
      'Trace the three stages of Automated Routing: Global Routing → Track Assignment → Detailed Routing',
      'Explain orthogonal preferred metal directions (alternating Horizontal and Vertical layers joined by Vias)',
      'Prevent routing defects: DRC shorts, crosstalk coupling, antenna violations, and via electromigration',
    ],
    plainEnglishIntro:
      'Think of Routing as solving the world’s largest 3D jigsaw maze: connecting tens of millions of microscopic transistor pins across 10 to 15 ultra-thin stacked layers of copper wires and vertical tungsten/copper pillars (Vias)—with ZERO accidental shorts, ZERO broken wires, and strict spacing rules down to a few nanometers!',
    analogyTitle: 'Multi-Level 3D Underground Subway Grid',
    analogyBody:
      'To connect millions of city destinations without colliding intersections, even-numbered subway tunnels run strictly East-West (Horizontal metal layers), odd-numbered tunnels run strictly North-South (Vertical metal layers), and vertical elevators (Vias) transfer passengers between floors!',
    coreConcepts: [
      {
        title: 'Global Routing → Track Assignment → Detailed Routing',
        beginnerExplanation:
          'Global Routing plans rough highway corridors through grid cells ("G-cells") to avoid traffic jams. Track Assignment places long trunks onto exact parallel lanes. Detailed Routing weaves every exact nanometer polygon and via cleanly around pin obstacles.',
        engineeringNote:
          'Lower thin metal layers (M1–M3) connect tight local logic; mid layers (M4–M7) carry medium signals; thick upper layers (M8+) carry long global buses, clocks, and power.',
        realWorldExample:
          'A single modern smartphone SoC contains over 100 kilometers of microscopic routed metal wire packed inside 1 cm²!',
      },
      {
        title: 'Signal Integrity (Crosstalk) & Double-Via Insertion',
        beginnerExplanation:
          'Two parallel nanometer wires separated by 20 nm form a tiny coupling capacitor—when an "aggressor" wire flips violently, it can induce a glitch or slow down its "victim" neighbor (Crosstalk)! Routers space sensitive nets apart and insert redundant Double Vias to boost manufacturing reliability.',
        engineeringNote:
          'Multi-cut (double) vias cut via resistance in half AND protect against single-via open-circuit defects during wafer fabrication.',
        realWorldExample:
          'Switching a critical wire up to a thicker, wider-spaced upper layer ("layer promotion") cuts RC delay and crosstalk simultaneously.',
      },
      {
        title: 'Antenna Effect Fixing During Routing',
        beginnerExplanation:
          'During plasma etching in the fab, a long exposed metal wire acts like a radio antenna collecting static charge that can punch through and destroy a thin MOSFET gate oxide! Routers fix this by jumping briefly up to a higher metal layer ("metal hopping") or adding tiny Antenna Diodes.',
        engineeringNote:
          'Metal hopping breaks the long exposed wire until the final top layer connects everything safely after lower etch steps finish.',
        realWorldExample:
          'Ignoring antenna rules leads to mysterious dead transistors scattered across otherwise healthy wafers.',
      },
    ],
    visualSteps: [
      { title: 'Plan Corridors (Global Routing)', narration: 'Map rough congestion-aware wire paths across 10–15 orthogonal Horizontal/Vertical metal layers.', takeaway: 'Balances wire tracks across the die before drawing exact shapes.' },
      { title: 'Draw Exact Polygons & Vias (Detailed Route)', narration: 'Assign exact nanometer copper tracks, insert redundant double vias, and prevent crosstalk coupling.', takeaway: 'Zero opens, zero shorts, and clean signal integrity.' },
      { title: 'Fix Antenna Rules & Post-Route Opt', narration: 'Apply metal-layer hops or antenna diodes and optimize final routes for clean parasitic timing.', takeaway: 'Every single logical connection now exists as real 3D metal geometry!' },
    ],
    keyTerms: [
      { term: 'Via', simpleMeaning: 'A microscopic vertical metal pillar connecting a wire on one metal layer up or down to an adjacent layer.', whereUsed: 'All multi-layer IC routing and power grids.' },
      { term: 'Crosstalk', simpleMeaning: 'Unwanted electrical interference coupled capacitively from a switching aggressor wire onto a neighboring victim wire.', whereUsed: 'Signal integrity and Post-Route timing signoff.' },
      { term: 'Antenna Effect', simpleMeaning: 'Manufacturing plasma charge collected by long exposed metal wires that can rupture thin transistor gate oxides.', whereUsed: 'Routing DRC and fab yield rules.' },
    ],
    quiz: [
      {
        question: 'Why do semiconductor metal stacks alternate preferred routing directions (e.g., M2 Horizontal, M3 Vertical, M4 Horizontal)?',
        options: ['Orthogonal layers let millions of wires cross over and under one another cleanly in 3D without colliding or creating shorts', 'Copper only conducts electrons horizontally on even layers', 'It eliminates the need for vias'],
        correctIndex: 0,
        explanation: 'Alternating orthogonal layers joined by vertical vias turns 2D routing gridlock into a clean, high-density 3D interconnect fabric.',
      },
      {
        question: 'How do routers commonly fix an Antenna Violation on a long metal wire tied to a MOSFET gate?',
        options: ['Break the wire with a short jump to an upper metal layer (metal hopping) or attach a reverse-biased antenna protection diode', 'Increase supply voltage to 10 V', 'Delete the MOSFET gate'],
        correctIndex: 0,
        explanation: 'Metal hopping limits exposed wire area connected to the gate during lower plasma etch steps, preventing oxide damage.',
      },
    ],
  },
  {
    number: 23,
    code: '23',
    id: 'parasitic-extraction-optimization',
    title: 'Parasitic Extraction and Optimization',
    tagline: 'Measuring exact real-world Resistance (R) and Capacitance (C) of every routed copper wire (SPEF) to close Post-Route Timing, SI, and Power.',
    estimatedMinutes: 7,
    phaseNumber: 5,
    inputs: ['Routed Physical Layout', 'Foundry Interconnect Tech Files (ITF / QRC)'],
    outputs: ['Exact Parasitic SPEF Files (Multi-Corner)', 'Timing-Closed Post-Route Netlist', 'Metal Fill'],
    tools: ['Synopsys StarRC', 'Cadence Quantus QRC', 'Siemens Calibre xRC'],
    labKind: 'physical-design-flow',
    labTitle: 'Parasitic RC Extraction (SPEF) & Post-Route Closure Lab',
    labPrompt: 'Compare pre-route estimated wire delay vs. true extracted 3D RC parasitics (C_ground + C_coupling) and apply post-route timing fixes.',
    learningObjectives: [
      'Explain what Parasitic Extraction (PEX) calculates from final routed metal polygons and outputs into SPEF files',
      'Distinguish Ground Capacitance vs. Coupling Capacitance (Crosstalk) across RC corners (C_worst, RC_worst, C_best)',
      'Perform Post-Route ECO Optimization (Vt swapping, cell resizing, buffer insertion) to close final timing cleanly',
    ],
    plainEnglishIntro:
      'Every copper wire you routed in Stage 22 is NOT an ideal zero-delay line—it has exact physical resistance (from its width, thickness, and vias) and exact capacitance to every neighboring wire above, below, and beside it! Parasitic Extraction (PEX) solves 3D electromagnetic field equations across the entire chip to measure every single femtofarrad and ohm into a golden SPEF file.',
    analogyTitle: 'Weighing the Actual Built Aircraft Before Flight Certification',
    analogyBody:
      'During design you estimate plane weight from spreadsheets. Once built, you roll the real aircraft onto precision scales to measure true weight and balance down to the kilogram—then make final fine-tuned trim adjustments.',
    coreConcepts: [
      {
        title: '3D Field-Solver Extraction & SPEF Output',
        beginnerExplanation:
          'Extraction engines (StarRC / Quantus) inspect every routed wire’s exact length, width, via count, and neighbor spacing—producing a Standard Parasitic Exchange Format (`SPEF`) file listing an RC network for every net on the chip!',
        engineeringNote:
          'Because foundry metal thickness and etching vary slightly across wafers, extraction runs across multiple RC corners (`C_max`, `C_min`, `RC_max`, `RC_min`) to bound both slowest Setup and fastest Hold.',
        realWorldExample:
          'In 3 nm nodes, narrow lower-layer wires can have >200 Ω/μm resistance—making exact SPEF extraction essential for accurate timing.',
      },
      {
        title: 'Coupling Capacitance & Crosstalk Delay (SI)',
        beginnerExplanation:
          'PEX separates wire capacitance into Ground Cap (to substrate/power) and Coupling Cap (to adjacent signal wires). When two neighbors switch in opposite directions simultaneously, effective coupling capacitance DOUBLES (Miller Effect), adding sudden delay!',
        engineeringNote:
          'Signoff Signal Integrity (SI) STA uses coupled SPEF files to check both crosstalk-induced timing slowdowns ("delta delay") and false voltage spikes ("glitches").',
        realWorldExample:
          'Upsizing a victim driver or spreading two parallel M4 wires apart by 1 track immediately wipes out a 35 ps crosstalk delta-delay violation.',
      },
      {
        title: 'Surgical Post-Route Optimization & Dummy Metal Fill',
        beginnerExplanation:
          'With real SPEF numbers in hand, tools make surgical ECO fixes—swapping an HVT cell to SVT/LVT (zero layout disturbance!), resizing gates, or nudging a few wires—then add tiny floating "Dummy Metal Fill" squares so the fab’s chemical-mechanical polishing (CMP) stays dead-flat!',
        engineeringNote:
          'Same-footprint V_T swapping is the gold-standard late ECO move because it improves Setup slack without rerouting a single wire!',
        realWorldExample:
          'Remember to re-extract SPEF AFTER inserting Dummy Metal Fill, because floating metal squares slightly increase wire capacitance!',
      },
    ],
    visualSteps: [
      { title: 'Extract Exact 3D Wire R & C', narration: 'Field solvers compute resistance, via resistance, ground cap, and neighbor coupling cap across every routed net.', takeaway: 'Produces golden multi-corner SPEF files.' },
      { title: 'Analyze Real SI & Delay Impact', narration: 'Feed SPEF into STA to uncover true wire RC delays and crosstalk delta-delay hotspots.', takeaway: 'Replaces rough estimates with physical reality.' },
      { title: 'Apply Surgical ECOs & Metal Fill', narration: 'Close remaining picoseconds via V_T swaps/sizing and add uniform CMP dummy metal fill.', takeaway: 'Layout is electrically optimized and ready for physical DRC/LVS verification.' },
    ],
    keyTerms: [
      { term: 'SPEF', simpleMeaning: 'Standard Parasitic Exchange Format—the industry file recording exact extracted wire resistances and capacitances.', whereUsed: 'Bridge from Extraction (StarRC/Quantus) to Signoff STA.' },
      { term: 'Coupling Capacitance', simpleMeaning: 'Side-to-side capacitance between adjacent wires that drives crosstalk noise and delta delay.', whereUsed: 'Signal integrity analysis in advanced nodes.' },
      { term: 'CMP Dummy Metal Fill', simpleMeaning: 'Small non-functional metal squares inserted into empty layout areas so wafer polishing stays uniformly flat.', whereUsed: 'Pre-tapeout manufacturing compliance.' },
    ],
    quiz: [
      {
        question: 'What exact physical information is stored inside a SPEF file generated during Parasitic Extraction?',
        options: ['The extracted resistance (R) and ground/coupling capacitances (C) of every routed interconnect wire and via', 'The SystemVerilog UVM testbench source code', 'The customer marketing brochure'],
        correctIndex: 0,
        explanation: 'SPEF captures the true physical RC network of every routed wire so signoff STA calculates exact silicon timing.',
      },
      {
        question: 'Why is same-footprint V_T cell swapping (e.g., HVT → LVT) so popular during late Post-Route timing optimization?',
        options: ['It speeds up a failing path immediately without moving cells or rerouting surrounding copper wires', 'It cuts chip leakage by 90%', 'It deletes the clock tree'],
        correctIndex: 0,
        explanation: 'Because HVT, SVT, and LVT variants share identical pin locations and footprints, swapping them preserves existing clean routing.',
      },
    ],
  },
  {
    number: 24,
    code: '24',
    id: 'physical-verification',
    title: 'Physical Verification',
    tagline: 'Proving the final GDSII mask geometry obeys every single foundry manufacturing rule (DRC), matches the circuit schematic 100% (LVS), and passes ERC & Antenna checks.',
    estimatedMinutes: 8,
    phaseNumber: 5,
    inputs: ['Final Merged GDSII / OASIS Layout', 'Final Gate-Level Netlist', 'Foundry Signoff Rule Decks'],
    outputs: ['100% Clean DRC Report', '100% Matched LVS Report', 'ERC & Antenna Signoff'],
    tools: ['Siemens Calibre (nmDRC / nmLVS)', 'Synopsys IC Validator (ICV)', 'Cadence Pegasus'],
    labKind: 'physical-design-flow',
    labTitle: 'Physical Verification Inspector (DRC · LVS · ERC · Antenna)',
    labPrompt: 'Audit final mask layout geometry against foundry Design Rule Checks (DRC) and Layout-Versus-Schematic (LVS) verification.',
    learningObjectives: [
      'Explain Design Rule Checking (DRC): minimum width, spacing, enclosure, density, and lithographic manufacturability',
      'Explain Layout-Versus-Schematic (LVS): extracting transistors directly from mask polygons to prove 100% match to the netlist',
      'Understand ERC (Electrical Rule Check), Antenna rules, and Latch-Up well-tap verification',
    ],
    plainEnglishIntro:
      'Before a foundry accepts your layout to build $10M+ photomasks, every single one of billions of nanometer rectangles must pass ruthless Physical Verification! DRC verifies the shapes can actually be printed cleanly without merging or breaking; LVS verifies those printed shapes actually form the EXACT transistors and wires your netlist intended!',
    analogyTitle: 'Building Code Inspector + Blueprint Cross-Check',
    analogyBody:
      'DRC checks physical building safety codes ("Are beams thick enough? Are stairs wide enough so they won’t collapse?"). LVS walks through the finished building counting every room, wire, and switch to confirm it matches the architect’s schematic 100%!',
    coreConcepts: [
      {
        title: 'DRC (Design Rule Checking)',
        beginnerExplanation:
          'Foundries provide a massive rule deck (thousands of rules at 3 nm!) defining minimum metal width, minimum wire spacing, via enclosure, poly-to-diffusion margins, and metal density windows. Even ONE unwaived DRC error blocks tapeout!',
        engineeringNote:
          'Advanced nodes also run DFM (Design for Manufacturability) and Lithography Hotspot checks to catch patterns that barely pass geometric DRC yet print poorly under EUV light.',
        realWorldExample:
          'Two copper wires placed 1 nm too close violate minimum spacing DRC and could fuse into a permanent dead short during fab etching.',
      },
      {
        title: 'LVS (Layout-Versus-Schematic)',
        beginnerExplanation:
          'How do you prove your merged GDSII polygons didn’t accidentally short V_DD to GND or drop a single wire? LVS reads ONLY the raw polygons, reconstructs every MOSFET and wire into an extracted SPICE netlist, and mathematically matches it 1-to-1 against your verified gate netlist!',
        engineeringNote:
          'A clean LVS run displays the happiest icon in all of VLSI: the famous green Calibre "Smiley Face" (CORRECT)!',
        realWorldExample:
          'LVS immediately catches a subtle top-level typo where an analog IP’s ground pin was left disconnected from the chip’s VSS ring.',
      },
      {
        title: 'ERC (Electrical Rules), Antenna & Latch-Up',
        beginnerExplanation:
          'ERC flags electrical mistakes like floating wells, missing substrate taps (which invite destructive CMOS Latch-Up!), or gates tied directly to V_DD without tie-high cells. Antenna checks verify zero plasma-charge oxide risks across the full merged chip.',
        engineeringNote:
          'Full-chip merged GDSII verification merges standard cells, SRAMs, Hard IPs, I/O pads, and seal ring together so cross-boundary errors can never hide.',
        realWorldExample:
          'ERC spots an N-well missing a V_DD well-tap within the foundry’s mandatory 30 μm radius, preventing latch-up failure.',
      },
    ],
    visualSteps: [
      { title: 'Merge Full-Chip GDSII / OASIS', narration: 'Combine routed core polygons with full internal layouts of every standard cell, SRAM, Hard IP, and I/O pad.', takeaway: 'Verify the exact complete geometry going onto foundry masks.' },
      { title: 'Achieve 100% Clean DRC & Antenna', narration: 'Fix every spacing, enclosure, density, and plasma-antenna violation against the official foundry signoff rule deck.', takeaway: 'Guarantees the chip is physically manufacturable at high yield.' },
      { title: 'Achieve 100% Matched LVS & ERC', narration: 'Extract transistors back from polygons and verify 1-to-1 match with the verified netlist plus clean well ties.', takeaway: 'Proves the drawn polygons ARE your exact verified circuit!' },
    ],
    keyTerms: [
      { term: 'DRC (Design Rule Check)', simpleMeaning: 'Verifying every mask polygon obeys foundry geometric width, spacing, enclosure, and density rules.', whereUsed: 'Mandatory foundry signoff via Calibre / ICV.' },
      { term: 'LVS (Layout vs. Schematic)', simpleMeaning: 'Extracting transistors and nets directly from final GDSII polygons to prove 100% equivalence to the schematic/netlist.', whereUsed: 'Mandatory tapeout signoff.' },
      { term: 'ERC (Electrical Rule Check)', simpleMeaning: 'Checking electrical sanity rules such as proper well/substrate taps, floating gates, and ESD clamp connectivity.', whereUsed: 'Full-chip physical verification.' },
    ],
    quiz: [
      {
        question: 'What is the fundamental difference between DRC and LVS during Physical Verification?',
        options: ['DRC checks geometric manufacturing rules (width/spacing/density), while LVS proves the layout polygons electrically match the schematic/netlist', 'DRC writes Verilog code and LVS packages chips', 'They are two names for functional simulation'],
        correctIndex: 0,
        explanation: 'DRC ensures the shapes can be manufactured reliably; LVS ensures those shapes actually implement the intended circuit.',
      },
      {
        question: 'Why does ERC enforce strict spacing limits on substrate and well-tap cells across a CMOS layout?',
        options: ['To keep well resistances low and prevent destructive parasitic CMOS Latch-Up shorts', 'To increase wire capacitance', 'To turn off clock signals'],
        correctIndex: 0,
        explanation: 'Regular well and substrate taps keep local body voltages firmly tied to V_DD/GND, preventing parasitic PNPN latch-up.',
      },
    ],
  },
  {
    number: 25,
    code: '25',
    id: 'final-sign-off-analysis',
    title: 'Final Sign-off Analysis',
    tagline: 'The ultimate pre-tapeout quality gauntlet: Multi-Mode Multi-Corner (MMMC) STA, Dynamic IR Drop, Electromigration (EM), Gate-Level Sim, and Final LEC.',
    estimatedMinutes: 8,
    phaseNumber: 5,
    inputs: ['DRC/LVS-Clean Layout', 'Golden Multi-Corner SPEF', 'Final Netlist, SDC & UPF'],
    outputs: ['Full Signoff Checklist (100% Pass)', 'Final Tapeout Approval', 'Frozen Golden GDSII/OASIS'],
    tools: ['PrimeTime / Tempus (STA)', 'Ansys RedHawk-SC / Voltus (EM/IR)', 'Conformal / Formality (LEC)'],
    labKind: 'physical-design-flow',
    labTitle: 'Final Tapeout Signoff Gatekeeper Dashboard',
    labPrompt: 'Review all mandatory signoff pillars (MMMC STA, SI, Static/Dynamic IR Drop, EM, LEC, GLS, DRC/LVS) required before releasing masks.',
    learningObjectives: [
      'Understand Multi-Mode Multi-Corner (MMMC) STA across every functional/test mode and PVT + RC extreme',
      'Explain Static & Dynamic IR Drop and Electromigration (EM) signoff for power-grid reliability',
      'Recognize why Final RTL-to-GDS LEC and Back-Annotated Gate-Level Simulation (GLS) close the loop before tapeout',
    ],
    plainEnglishIntro:
      'Once you send your chip to the foundry, a single missed bug costs millions of dollars and months of lost market time. Final Sign-Off is the rigorous "Go / No-Go" flight readiness review where independent golden tools prove Timing, Power Integrity, Reliability, Functionality, and Manufacturability across EVERY conceivable corner before hitting Send!',
    analogyTitle: 'NASA Launch Control "Go / No-Go" Poll',
    analogyBody:
      'Before igniting a rocket, every station—Propulsion, Guidance, Thermal, Avionics, Weather—must independently declare "GO." If even ONE station flags a Hold violation, EM failure, or LVS error, tapeout holds until resolved!',
    coreConcepts: [
      {
        title: 'MMMC Signoff STA & On-Chip Variation (POCV)',
        beginnerExplanation:
          'Golden STA verifies Setup and Hold timing simultaneously across every operating Mode (Functional, Scan Shift, Scan Capture, Turbo, Low-Power) and dozens of PVT + RC corners—modeling local transistor variation (POCV) and crosstalk SI!',
        engineeringNote:
          'Zero Hold violations across ALL corners is strictly non-negotiable; Setup must meet target frequency with aging/IR guardbands.',
        realWorldExample:
          'Checking 60+ MMMC scenarios guarantees the chip works flawlessly from −40 °C Arctic cold to +125 °C car-engine heat.',
      },
      {
        title: 'Dynamic IR Drop & Electromigration (EM) Signoff',
        beginnerExplanation:
          'Ansys RedHawk-SC / Voltus simulates realistic peak switching bursts to verify voltage sag (Dynamic IR Drop) stays tiny everywhere, and checks every metal wire and via against Electromigration (EM) so intense current won’t wear wires open over 10 years!',
        engineeringNote:
          'High localized IR drop not only risks brownout—it slows down victim gates right during peak switching, creating hidden timing failures unless co-analyzed (IR-aware STA).',
        realWorldExample:
          'Adding local decoupling capacitors ("decap cells") around an AI matrix array immediately cools a Dynamic IR-drop hotspot from 9% down to 2.5%.',
      },
      {
        title: 'Final LEC, Power-Aware Checks & Gate-Level Sim (GLS)',
        beginnerExplanation:
          'Final LEC proves the finished post-route netlist still matches Golden RTL 100%. Back-annotated Gate-Level Simulation (SDF GLS) runs critical boot, reset, and scan patterns using real picosecond gate delays to catch subtle reset `X` or async timing surprises.',
        engineeringNote:
          'Once every single signoff checklist item turns green, the VP of Engineering signs the official Tapeout Release!',
        realWorldExample:
          'Running SDF Gate-Level Simulation on the chip’s boot sequence and JTAG/ATPG scan patterns catches real-delay reset glitches that zero-delay RTL could never show.',
      },
    ],
    visualSteps: [
      { title: 'Close MMMC Timing & Crosstalk SI', narration: 'Pass Setup, Hold, Max-Transition, and Signal Integrity across every Mode, PVT, and RC corner.', takeaway: 'Zero Hold violations and full target-frequency Setup closure.' },
      { title: 'Pass EM, IR Drop & Thermal Signoff', narration: 'Confirm Dynamic/Static IR drop stays inside budget and every wire/via meets 10-year Electromigration limits.', takeaway: 'Guarantees both peak-load stability and multi-year silicon lifespan.' },
      { title: 'Sign Off Final LEC, GLS & DRC/LVS', narration: 'Verify Final RTL-to-Netlist equivalence, SDF Gate-Level boot tests, and clean DRC/LVS for official Tapeout Go!', takeaway: 'Phase 5 complete — chip is officially cleared for Tape-Out!' },
    ],
    keyTerms: [
      { term: 'MMMC STA', simpleMeaning: 'Multi-Mode Multi-Corner Static Timing Analysis checking all chip modes across all Process, Voltage, Temperature, and RC extremes.', whereUsed: 'Final timing signoff.' },
      { term: 'Dynamic IR Drop', simpleMeaning: 'Instantaneous supply voltage sag caused by rapid picosecond current bursts through power-grid resistance and inductance.', whereUsed: 'RedHawk-SC / Voltus power-integrity signoff.' },
      { term: 'GLS (Gate-Level Sim)', simpleMeaning: 'Simulating the final post-route gate netlist with real back-annotated SDF wire and gate delays.', whereUsed: 'Final reset, boot, and DFT pattern validation.' },
    ],
    quiz: [
      {
        question: 'Why does Final Signoff run Dynamic IR Drop analysis in addition to Static (average) IR Drop?',
        options: ['Simultaneous clock-edge switching creates massive brief current spikes that cause sharp local voltage sags missed by average-power checks', 'Dynamic IR drop removes the need for ground pins', 'Static IR drop checks only analog resistors'],
        correctIndex: 0,
        explanation: 'Instantaneous peak current bursts at clock edges can droop local V_DD severely, slowing gates and breaking timing.',
      },
      {
        question: 'What does SDF-annotated Gate-Level Simulation (GLS) verify right before tapeout?',
        options: ['Critical boot, reset, power-up, and DFT test sequences running on real synthesized gates with extracted picosecond delays', 'Only the marketing price of the chip', 'Foundry cleanroom humidity'],
        correctIndex: 0,
        explanation: 'SDF GLS provides a final real-delay sanity check on reset initialization, timing exceptions, and factory scan patterns.',
      },
    ],
  },

  /* ==================== PHASE 6 (STAGES 26–28) ==================== */
  {
    number: 26,
    code: '26',
    id: 'tapeout-mask-preparation',
    title: 'Tape-out and Mask Preparation',
    tagline: 'Freezing the final GDSII/OASIS database, running Optical Proximity Correction (OPC), and writing ultra-precise quartz photomasks (reticles).',
    estimatedMinutes: 7,
    phaseNumber: 6,
    inputs: ['Signoff-Clean GDSII / OASIS', 'Foundry Reticle Frame Plan', 'Test Structures (Scribe Line)'],
    outputs: ['OPC-Corrected Mask Data', '60–100+ Quartz Photomasks (Reticles)', 'Foundry Lot Release'],
    tools: ['Siemens Calibre OPC / RET', 'Synopsys Proteus', 'Electron-Beam Mask Writers'],
    labKind: 'fab-litho-yield',
    labTitle: 'Mask OPC, EUV Fabrication & Wafer Yield Map Lab',
    labPrompt: 'Explore how OPC pre-distorts mask shapes, trace wafer fab cycles, and inspect a live 300 mm Wafer Sort yield map.',
    learningObjectives: [
      'Understand the historical origin of "Tape-Out" and the modern encrypted GDSII / OASIS delivery to the foundry',
      'Explain Optical Proximity Correction (OPC) and Resolution Enhancement Techniques (RET) needed to print sub-wavelength features',
      'Describe how high-precision Electron-Beam writers fabricate a full multi-million-dollar mask set (reticles)',
    ],
    plainEnglishIntro:
      'Tape-Out is the celebrated milestone when chip designers hand their finished digital blueprints (GDSII or OASIS files) to the semiconductor foundry! Before a single silicon wafer enters the cleanroom, the foundry runs massive compute clusters to mathematically pre-warp every tiny shape (OPC) and laser/e-beam-write 60 to 100+ ultra-precise quartz photomasks.',
    analogyTitle: 'Carving Master Printing Plates With Optical Compensation',
    analogyBody:
      'Imagine trying to paint crisp 5 mm sharp-cornered letters using a fuzzy 20 mm spray brush—corners naturally round off! OPC intentionally adds tiny serifs and waves onto the mask stencil so that when fuzzy light passes through, the final printed silicon shape lands razor-sharp!',
    coreConcepts: [
      {
        title: 'GDSII / OASIS Delivery & Scribe-Line Assembly',
        beginnerExplanation:
          'Engineers stream out the final layout in GDSII or compact OASIS format (encrypted with checksum verification). The foundry steps copies of your die across a reticle frame and adds tiny alignment marks and process-monitor test structures inside the narrow "scribe lanes" between dice!',
        engineeringNote:
          'On Multi-Project Wafers (MPW / Shuttle runs), several different chips share one reticle set so startups and universities split mask costs by 5–10×.',
        realWorldExample:
          'The name "Tape-Out" dates back to the 1970s–80s when final chip geometry was literally written onto magnetic reels of tape and flown to the fab.',
      },
      {
        title: 'Optical Proximity Correction (OPC) & ILT',
        beginnerExplanation:
          'Modern transistors are far smaller than the wavelength of light printing them! Diffraction blurs sharp corners and shrinks narrow line ends. OPC and Inverse Lithography Technology (ILT) pre-distort mask shapes so diffraction bends them back into the exact target silicon pattern!',
        engineeringNote:
          'Running OPC on a single leading-edge 3 nm chip can require tens of thousands of CPU/GPU hours at the mask shop.',
        realWorldExample:
          'Under a microscope, a real 5 nm photomask looks like curvy organic ripples rather than neat Manhattan rectangles—yet prints crisp lines on silicon!',
      },
      {
        title: 'Photomask (Reticle) Manufacturing & Inspection',
        beginnerExplanation:
          'Electron-beam writers etch each layer’s pattern at 4× actual chip size onto ultra-flat quartz plates (or reflective Mo/Si mirrors for 13.5 nm EUV!). Every mask is inspected for zero nanometer defects—because ONE single speck on a mask prints onto EVERY chip on EVERY wafer!',
        engineeringNote:
          'A complete advanced-node mask set contains 60 to 100+ distinct reticles and can cost $5M–$20M+.',
        realWorldExample:
          'An ultra-thin transparent membrane ("pellicle") shields the finished reticle from airborne dust inside the lithography scanner.',
      },
    ],
    visualSteps: [
      { title: 'Stream Final GDSII / OASIS to Fab', narration: 'Verify checksums, merge scribe-line monitors, and lock the reticle floorplan at the foundry.', takeaway: 'Tape-Out transfers ownership from Design to Manufacturing.' },
      { title: 'Compute Optical Proximity Correction (OPC)', narration: 'Pre-warp mask polygons mathematically to counter light diffraction at nanometer feature sizes.', takeaway: 'Essential for printing crisp features smaller than light wavelengths.' },
      { title: 'Write & Inspect Quartz / EUV Reticles', narration: 'E-beam writers craft 60–100+ defect-free 4× photomasks ready for wafer exposure.', takeaway: 'Zero-defect masks unlock Stage 27 Wafer Fabrication.' },
    ],
    keyTerms: [
      { term: 'GDSII / OASIS', simpleMeaning: 'Industry-standard binary geometric file formats containing every physical polygon layer of a finished chip.', whereUsed: 'Tape-out handoff to semiconductor foundries.' },
      { term: 'OPC', simpleMeaning: 'Optical Proximity Correction—mathematically pre-warping photomask shapes to compensate for light diffraction.', whereUsed: 'Mask data preparation (MDP) before fabrication.' },
      { term: 'Photomask (Reticle)', simpleMeaning: 'An ultra-precise 4× master stencil plate used by lithography scanners to project one chip layer onto wafers.', whereUsed: 'Wafer fabrication lithography.' },
    ],
    quiz: [
      {
        question: 'Why must foundries apply Optical Proximity Correction (OPC) before writing photomasks for advanced nodes?',
        options: ['Light diffraction blurs sharp corners and tiny features, so OPC pre-distorts mask shapes so they print accurately on silicon', 'To convert copper into silicon', 'To skip testing after fabrication'],
        correctIndex: 0,
        explanation: 'At sub-wavelength scales, optical diffraction distorts simple rectangles; OPC pre-compensates the stencil so silicon prints cleanly.',
      },
      {
        question: 'Why are photomasks inspected to absolute zero-defect perfection before entering wafer fabrication?',
        options: ['A single defect on a master reticle repeats onto every single chip printed across thousands of wafers', 'Masks melt if inspected', 'Each mask is used for only one single transistor'],
        correctIndex: 0,
        explanation: 'Because one reticle stamps hundreds of dice per wafer across entire production runs, a single mask flaw causes catastrophic yield loss.',
      },
    ],
  },
  {
    number: 27,
    code: '27',
    id: 'wafer-fabrication',
    title: 'Wafer Fabrication',
    tagline: 'Inside the billion-dollar cleanroom: 1,000+ repeated cycles of EUV/DUV Photolithography, Etching, Ion Implantation, Deposition, and CMP over 2–4 months.',
    estimatedMinutes: 8,
    phaseNumber: 6,
    inputs: ['300 mm Ultra-Pure Silicon Wafers', '60–100+ Photomasks', 'Cleanroom Process Recipe'],
    outputs: ['Completed Multi-Layer 300 mm Silicon Wafers', 'In-Line Metrology & Defect Data'],
    tools: ['ASML EUV / DUV Scanners', 'Plasma Etchers & Ion Implanters', 'ALD / CVD / CMP Tools'],
    labKind: 'fab-litho-yield',
    labTitle: 'Cleanroom Wafer Fabrication Cycle Explorer',
    labPrompt: 'Step through the repeating cleanroom fab loop (Coat → Expose → Develop → Etch → Implant/Deposit → CMP) that builds FEOL transistors and BEOL copper layers.',
    learningObjectives: [
      'Trace the repeating photolithography loop that sculpts nanometer patterns layer by layer',
      'Distinguish Front-End-of-Line (FEOL: building transistors in silicon) from Back-End-of-Line (BEOL: building 10–15 copper wiring layers)',
      'Appreciate cleanroom purity, atomic-layer deposition (ALD), chemical-mechanical polishing (CMP), and 2–4 month cycle times',
    ],
    plainEnglishIntro:
      'Wafer Fabrication is the most complex manufacturing miracle humans have ever invented. Inside an ISO Class 1 cleanroom—10,000× cleaner than a hospital operating room—automated robots carry 300 mm mirror-smooth silicon wafers through over 1,000 precision steps across 2 to 4 months, building billions of 3D transistors and a towering skyscraper of copper interconnects!',
    analogyTitle: '3D-Printing a Microscopic 15-Story Metropolis Atom by Atom',
    analogyBody:
      'Every single layer is built like microscopic precision screen-printing: coat with light-sensitive photoresist, flash a 4× shrunk mask image with extreme ultraviolet light, wash away exposed coating, etch or deposit atomic films, polish glass-flat—and repeat 80+ times!',
    coreConcepts: [
      {
        title: 'The Core Photolithography + Etch Loop',
        beginnerExplanation:
          '(1) Spin-coat light-sensitive Photoresist, (2) Expose through a 4× Photomask using 193 nm DUV or 13.5 nm EUV light, (3) Develop away soft resist, (4) Etch exposed layers with reactive plasma ions, (5) Strip remaining resist cleanly!',
        engineeringNote:
          'EUV scanners fire high-power lasers at 50,000 tiny molten tin droplets per second inside a vacuum to generate 13.5 nm light—focused by atomic-smooth Bragg mirrors!',
        realWorldExample:
          'Overlay alignment accuracy between Layer 1 and Layer 50 must hold tighter than ~1.5 nanometers—less than 3 silicon crystal cubes!',
      },
      {
        title: 'FEOL (Transistors) → MEOL (Contacts) → BEOL (Wiring)',
        beginnerExplanation:
          'FEOL sculpts silicon fins/nanosheets, grows atomic-thick high-k gate oxide (ALD), implants Boron/Phosphorus dopants, and anneals crystals. BEOL then builds 10–15 copper wiring layers via Dual-Damascene electroplating and Chemical-Mechanical Polishing (CMP)!',
        engineeringNote:
          'CMP literally buffs each layer atomically flat before building the next floor—otherwise upper lithography steps would fall out of focus.',
        realWorldExample:
          'A single wafer lot (25 wafers) travels miles along overhead cleanroom FOUP ceiling tracks through hundreds of automated tools.',
      },
      {
        title: 'In-Line Metrology & Process Control',
        beginnerExplanation:
          'Between steps, optical and e-beam inspection tools measure critical dimensions (CD), film thickness to single-angstrom precision, and defect particles—catching tool drift long before the wafer finishes!',
        engineeringNote:
          'Statistical Process Control (SPC) tunes lithography dose and focus dynamically wafer-by-wafer to maximize final yield.',
        realWorldExample:
          'Detecting a 0.5 nm gate-length drift on Lot #42 lets fab engineers recalibrate the scanner before Lot #43 is exposed.',
      },
    ],
    visualSteps: [
      { title: 'FEOL: Sculpt 3D Transistors in Silicon', narration: 'Pattern fins/nanosheets, deposit atomic high-k gate oxides (ALD), implant dopants, and activate via rapid thermal anneal.', takeaway: 'Creates billions of identical working MOSFET switches.' },
      { title: 'BEOL: Build 10–15 Copper Interconnect Floors', narration: 'Etch trenches/vias, electroplate copper (Dual-Damascene), and polish each floor atomically flat via CMP.', takeaway: 'Wires billions of switches together into complete circuits.' },
      { title: 'Pass Final Passivation & Metrology', narration: 'Seal the finished wafer under protective dielectric leaving only top bond/bump pads exposed for testing.', takeaway: 'Completed wafers now move to Stage 28 Wafer Probing!' },
    ],
    keyTerms: [
      { term: 'EUV Photolithography', simpleMeaning: 'Using 13.5 nm Extreme Ultraviolet light in vacuum to print single-digit nanometer features on silicon wafers.', whereUsed: '7 nm, 5 nm, 3 nm, and 2 nm leading-edge fabs.' },
      { term: 'FEOL / BEOL', simpleMeaning: 'Front-End-of-Line (fabricating transistors in silicon) vs. Back-End-of-Line (fabricating multi-layer metal interconnects).', whereUsed: 'Two major halves of semiconductor wafer fabrication.' },
      { term: 'CMP', simpleMeaning: 'Chemical-Mechanical Planarization—polishing each wafer layer atomically flat between metal/dielectric steps.', whereUsed: 'All modern multi-layer IC manufacturing.' },
    ],
    quiz: [
      {
        question: 'What is built during Front-End-of-Line (FEOL) versus Back-End-of-Line (BEOL) wafer fabrication?',
        options: ['FEOL fabricates the active transistors directly in silicon; BEOL builds the stacked multi-layer copper wiring interconnects above them', 'FEOL writes Verilog; BEOL ships boxes', 'FEOL builds plastic packages; BEOL builds photomasks'],
        correctIndex: 0,
        explanation: 'FEOL creates active semiconductor devices (FinFET/GAA/diodes); BEOL wires them together across 10–15 metal layers.',
      },
      {
        question: 'Why must Chemical-Mechanical Planarization (CMP) polish the wafer flat after metal and dielectric deposition steps?',
        options: ['Uneven surface hills and valleys throw nanometer lithography out of focus and cause broken wires on upper layers', 'To erase the transistors completely', 'To make wafers thicker'],
        correctIndex: 0,
        explanation: 'Nano-scale lithography lenses have ultra-shallow depth of focus—every layer must be polished atomically planar.',
      },
    ],
  },
  {
    number: 28,
    code: '28',
    id: 'wafer-probing-wafer-sort',
    title: 'Wafer Probing and Wafer Sort',
    tagline: 'Testing every single bare die right on the uncut 300 mm wafer using microscopic probe needles to map Known-Good Dice (KGD) and repair SRAMs.',
    estimatedMinutes: 6,
    phaseNumber: 6,
    inputs: ['Completed 300 mm Wafers', 'ATPG & MBIST Test Programs', 'Custom Probe Card'],
    outputs: ['Electronic Wafer Map (Good vs. Bad Dice)', 'SRAM eFuse-Repaired Dice', 'Fab Yield Analytics'],
    tools: ['Automated Test Equipment (Advantest / Teradyne)', 'Micro-Needle Probe Cards', 'Yield Management Software'],
    labKind: 'fab-litho-yield',
    labTitle: 'Interactive 300 mm Wafer Sort & Yield Map Simulator',
    labPrompt: 'Adjust defect density and click individual dice on a live 300 mm Wafer Map to inspect Known-Good Dice (KGD), MBIST-repaired dice, and yield loss.',
    learningObjectives: [
      'Explain why testing bare dice BEFORE packaging saves massive assembly cost (never package a dead die!)',
      'Trace how a Probe Card touches hundreds of micron-sized pads simultaneously to run Continuity, IDDQ, MBIST, and ATPG scans',
      'Read a Wafer Map to distinguish random particle defects from systematic edge/center process failures',
    ],
    plainEnglishIntro:
      'A finished 300 mm wafer holds anywhere from 50 huge GPUs to 2,000 smaller mobile/IoT chips—and not every single die survived 1,000 fab steps defect-free! Before spending expensive money cutting and packaging them, Wafer Sort (Circuit Probe / CP) touches microscopic needle probes directly onto every die on the uncut wafer to identify Known-Good Dice (KGD).',
    analogyTitle: 'Testing Every Light Bulb Before Putting It in a Fancy Retail Box',
    analogyBody:
      'Why pay for luxury packaging and shipping on a broken bulb? Wafer Sort tests every chip right on the factory tray, marks defective dice digitally on the Wafer Map, and sends ONLY healthy Known-Good Dice forward to Packaging!',
    coreConcepts: [
      {
        title: 'Probe Cards & Multi-Site ATE Testing',
        beginnerExplanation:
          'An Automated Test Equipment (ATE) machine lowers a precision Probe Card studded with thousands of hair-thin metallic needles onto a die’s top pads—running electrical open/short checks, standby leakage (IDDQ), MBIST memory tests, and DFT ATPG scan patterns in fractions of a second!',
        engineeringNote:
          'Modern multi-site probe cards test 4, 16, or 64 dice simultaneously in parallel to keep wafer-sort test cost pennies per chip.',
        realWorldExample:
          'For multi-chiplet AI packages (CoWoS / 2.5D), ultra-thorough Known-Good-Die (KGD) testing is mandatory—one bad chiplet would ruin a $10,000 multi-die module!',
      },
      {
        title: 'On-Wafer Memory Repair (MBIST + eFuse)',
        beginnerExplanation:
          'If MBIST discovers two faulty rows inside a huge 32 MB L3 cache, the wafer prober doesn’t throw away an otherwise healthy $500 processor—it blows microscopic on-chip electrical fuses (eFuses) right on the prober to permanently swap in built-in spare rows!',
        engineeringNote:
          'Redundancy repair routinely lifts large-SoC wafer yield by 15–30 percentage points.',
        realWorldExample:
          'Almost every flagship CPU and GPU shipping today uses eFuse-repaired SRAM caches or binned core counts.',
      },
      {
        title: 'Wafer Map Signatures & Yield Learning',
        beginnerExplanation:
          'Every die gets a color-coded Bin on an electronic Wafer Map (Pass, Speed Bin A/B, Leakage Fail, Scan Fail). Yield engineers inspect patterns: scattered red dots mean random cleanroom dust; a red ring around the wafer rim points directly to a CMP or etch edge drift!',
        engineeringNote:
          'Speed binning sorts faster FF dice into premium higher-GHz SKUs and slower SS dice into power-efficient lower-clock SKUs.',
        realWorldExample:
          'Spotting a repeating failure at identical reticle coordinates immediately alerts fab engineers to inspect one specific photomask.',
      },
    ],
    visualSteps: [
      { title: 'Touch Down Micro-Probe Card', narration: 'Align hair-thin probe needles onto die pads across the uncut 300 mm wafer inside an ATE prober.', takeaway: 'Tests bare silicon before investing in expensive packaging.' },
      { title: 'Run Continuity, MBIST Repair & ATPG', narration: 'Check power shorts, run MBIST with live eFuse memory repair, and execute compressed DFT scan vectors.', takeaway: 'Rescues repairable dice and catches microscopic defects.' },
      { title: 'Generate Digital Wafer Map (KGD)', narration: 'Record exact pass/fail bin coordinates digitally so Phase 7 pick-and-place robots package ONLY Known-Good Dice.', takeaway: 'Phase 6 complete — Known-Good Silicon is ready for Packaging!' },
    ],
    keyTerms: [
      { term: 'Wafer Sort (CP)', simpleMeaning: 'Electrical testing of every bare die directly on the uncut silicon wafer using microscopic probe needles.', whereUsed: 'End of wafer fab, prior to dicing and packaging.' },
      { term: 'Known-Good Die (KGD)', simpleMeaning: 'A bare silicon die verified defect-free at wafer sort and cleared for packaging or multi-chiplet assembly.', whereUsed: 'Packaging yield control and 2.5D/3D chiplet integration.' },
      { term: 'Wafer Map', simpleMeaning: 'A digital coordinate map recording pass/fail status and speed bin for every single die on a wafer.', whereUsed: 'Assembly pick-and-place and fab yield engineering.' },
    ],
    quiz: [
      {
        question: 'Why is Wafer Probing / Wafer Sort performed BEFORE cutting and packaging the silicon dice?',
        options: ['To avoid wasting expensive package substrates, assembly time, and multi-chiplet modules on defective dice', 'Because packaged chips cannot be tested electrically', 'To re-melt the silicon wafer'],
        correctIndex: 0,
        explanation: 'Filtering out dead dice early eliminates wasted packaging cost—especially critical in advanced 2.5D/3D chiplet packages.',
      },
      {
        question: 'What does a ring of failing dice concentrated exclusively around the outer rim of a Wafer Map indicate?',
        options: ['A systematic manufacturing edge issue (such as CMP, etch, or lithography focus drift) rather than random dust particles', 'Perfect 100% yield', 'A bug in Verilog syntax'],
        correctIndex: 0,
        explanation: 'Spatial failure signatures on wafer maps guide fab engineers directly to the exact cleanroom tool needing adjustment.',
      },
    ],
  },

  /* ==================== PHASE 7 (STAGES 29–30) ==================== */
  {
    number: 29,
    code: '29',
    id: 'assembly-packaging',
    title: 'Assembly and Packaging',
    tagline: 'Thinning and dicing the wafer, mounting Known-Good Dice via Wirebond, Flip-Chip, or 2.5D/3D Chiplet Interposers, and encapsulating for electrical & thermal protection.',
    estimatedMinutes: 7,
    phaseNumber: 7,
    inputs: ['Probed Wafers + Digital Wafer Map', 'Package Substrate / Leadframe', 'Heat Spreader & Mold Compound'],
    outputs: ['Packaged Microchips (QFN / BGA / CoWoS)', 'X-Ray & Mechanical Inspection Pass'],
    tools: ['Backside Grinders & Laser Dicing Saws', 'Flip-Chip Bonders', 'Package Thermal/SI Simulators'],
    labKind: 'package-ate-shmoo',
    labTitle: 'IC Packaging, ATE Production & Shmoo Validation Lab',
    labPrompt: 'Compare Wirebond vs. Flip-Chip BGA vs. 2.5D Chiplet packages, then inspect a live Voltage-vs-Frequency Silicon Shmoo Plot!',
    learningObjectives: [
      'Trace the physical assembly steps: Wafer Backgrinding → Saw/Laser Dicing → Die Attach → Interconnect → Encapsulation → Solder Balls',
      'Compare packaging technologies: Wirebond QFN/QFP, Flip-Chip BGA, and Advanced 2.5D/3D Chiplet Packaging (CoWoS / Hybrid Bonding)',
      'Explain the four vital jobs of an IC package: Electrical Fan-Out, Mechanical Protection, Thermal Dissipation, and Board Solderability',
    ],
    plainEnglishIntro:
      'A bare silicon die is thinner than a credit card, brittle as glass, and has connection pads far too microscopic to solder onto a circuit board! Assembly and Packaging gently slices Known-Good Dice from the wafer, wires their microscopic pads out to sturdy solder balls, and shields the silicon while whisking away heat.',
    analogyTitle: 'Spacesuit + Power Umbilical + Radiator',
    analogyBody:
      'Think of an IC package as a precision spacesuit: it shields fragile silicon from moisture and shock, routes thousands of high-speed signals cleanly to the motherboard, and conducts intense heat out to the cooling heatsink!',
    coreConcepts: [
      {
        title: 'Wafer Thinning, Dicing & Die Pick-and-Place',
        beginnerExplanation:
          'First, the back of the 300 mm wafer is ground ultra-thin (often 50–300 μm) so chips fit inside slim phones and shed heat faster. Next, diamond saws or stealth lasers cut along scribe lanes, and automated robots pick ONLY Known-Good Dice from the Wafer Map!',
        engineeringNote:
          'Stealth laser dicing eliminates micro-chipping cracks on fragile low-k dielectric layers at advanced nodes.',
        realWorldExample:
          'Smartphone stacked packages (PoP) grind memory and SoC dice down to <100 μm so multiple chips stack inside a 1 mm height!',
      },
      {
        title: 'Wirebond vs. Flip-Chip BGA vs. 2.5D / 3D Chiplets',
        beginnerExplanation:
          'Wirebonding stitches ultra-fine gold/copper wires from chip edges to a leadframe (low cost, great for MCUs/IoT). Flip-Chip flips the die face-down onto thousands of tiny solder micro-bumps across its entire area (ultra-low inductance for CPUs/GPUs!). 2.5D/3D packaging integrates multiple chiplets + HBM memory side-by-side on a silicon interposer!',
        engineeringNote:
          'Chiplets overcome the ~858 mm² lithography reticle size limit and boost yield by combining smaller leading-edge compute dice with mature-node I/O dice.',
        realWorldExample:
          'Modern datacenter AI accelerators connect 2 giant compute chiplets + 8 stacks of HBM3E memory on a single CoWoS 2.5D silicon interposer.',
      },
      {
        title: 'Encapsulation, Thermal Interface & Reliability',
        beginnerExplanation:
          'Epoxy mold compound seals out humidity and physical damage, or a metal Integrated Heat Spreader (IHS) lid sits atop high-power CPUs to pull 300–700 W safely into a heatsink or liquid cold-plate.',
        engineeringNote:
          'Packages undergo brutal qualification stress: 1,000 thermal shock cycles (−55 °C to +125 °C), high-humidity autoclave, and drop tests.',
        realWorldExample:
          'A tiny thermal interface void between die and metal lid can raise CPU hotspot temperature by +15 °C and trigger throttling.',
      },
    ],
    visualSteps: [
      { title: 'Backgrind & Dice Known-Good Silicon', narration: 'Thin the 300 mm wafer, laser-dice along scribe lines, and pick strictly Known-Good Dice from the Wafer Map.', takeaway: 'Zero broken edges and zero wasted packages on bad dice.' },
      { title: 'Connect Die to Substrate (Wirebond / Flip-Chip / 2.5D)', narration: 'Bond microscopic die pads to multi-layer organic substrates or silicon interposers with low-L solder bumps.', takeaway: 'Fans out nanometer pads to millimeter PCB solder balls.' },
      { title: 'Encapsulate, Lid & Attach BGA Balls', narration: 'Seal in protective epoxy or attach metal heat spreaders, laser-mark lot codes, and inspect via X-ray.', takeaway: 'The chip is now a rugged, solderable microchip ready for Final Test!' },
    ],
    keyTerms: [
      { term: 'Flip-Chip BGA', simpleMeaning: 'Flipping the silicon die upside-down onto an array of tiny solder bumps for thousands of low-inductance connections.', whereUsed: 'CPUs, GPUs, smartphones, and networking ASICs.' },
      { term: '2.5D / 3D Chiplets', simpleMeaning: 'Advanced packaging uniting multiple smaller specialized silicon dice (compute + HBM) tightly on an interposer or stacked vertically.', whereUsed: 'Flagship AI GPUs and server processors.' },
      { term: 'Wirebonding', simpleMeaning: 'Connecting die edge pads to package leads using microscopic gold or copper wires—economical and reliable for low/medium pin counts.', whereUsed: 'Microcontrollers, sensors, and analog ICs.' },
    ],
    quiz: [
      {
        question: 'Why do high-power CPUs and GPUs use Flip-Chip BGA packaging instead of traditional edge Wirebonding?',
        options: ['Flip-chip uses area-array bumps across the whole die, providing thousands of connections with far lower L·dI/dt inductance and better backside heat removal', 'Wirebonding cannot connect to silicon', 'Flip-chip packages need no power'],
        correctIndex: 0,
        explanation: 'Area-array bumps slash power/ground inductance, multiply I/O count, and expose the bare die back directly to a heat spreader.',
      },
      {
        question: 'Why has 2.5D/3D Chiplet packaging become essential for modern datacenter AI accelerators?',
        options: ['It lets engineers combine multiple compute dice and HBM memory beyond a single reticle’s maximum size while improving overall yield', 'It replaces transistors with inductors', 'It removes the need for silicon wafers'],
        correctIndex: 0,
        explanation: 'Chiplets scale total transistor count past single-die reticle limits and keep individual die yields high.',
      },
    ],
  },
  {
    number: 30,
    code: '30',
    id: 'final-testing-characterization-validation',
    title: 'Final Testing, Characterization and Silicon Validation',
    tagline: 'The finish line of the VLSI Journey: Package Final Test (FT), Shmoo-Plot Silicon Bring-Up, System Validation, Qualification, and Mass Production!',
    estimatedMinutes: 8,
    phaseNumber: 7,
    inputs: ['First Packaged Silicon Samples', 'ATE Final Test Program', 'Bring-Up Evaluation Board (EVB)'],
    outputs: ['Shmoo Plots & Datasheet Limits', 'Validated Booting Real System', 'Mass Production Release (RTM)'],
    tools: ['High-Speed ATE Testers', 'Oscilloscopes & Logic Analyzers', 'JTAG Debuggers & Thermal Chambers'],
    labKind: 'package-ate-shmoo',
    labTitle: 'Interactive Silicon Bring-Up Shmoo Plot & Validation Lab',
    labPrompt: 'Sweep Supply Voltage (V_DD) vs. Clock Frequency (GHz) and Temperature to explore a real Silicon Bring-Up Shmoo Plot and validate safe production margins!',
    learningObjectives: [
      'Trace Final Test (FT) on packaged chips across speed, power, RF/analog specs, and automated Speed Binning',
      'Read a Silicon Characterization Shmoo Plot (Voltage vs. Frequency pass/fail map) during First Silicon Bring-Up',
      'Connect Post-Silicon Validation, Reliability Qualification (HTOL / ESD), and Mass Production Ramp',
    ],
    plainEnglishIntro:
      'First Silicon arrives in the lab—the most electrifying day in any chip engineer’s career! Engineers drop the freshly packaged chip into an Evaluation Board, apply power carefully, boot firmware over JTAG, sweep Voltage and Frequency across live Shmoo Plots, verify every real-world feature, and certify the chip for millions of units of Mass Production!',
    analogyTitle: 'Maiden Flight & Airline Safety Certification',
    analogyBody:
      'After years of design and factory assembly, test pilots power up the real aircraft, test every flight envelope extreme (altitude, speed, crosswinds), verify every passenger system works flawlessly, and earn final certification to enter global commercial service!',
    coreConcepts: [
      {
        title: 'Final Test (FT) & Production Speed Binning',
        beginnerExplanation:
          'Packaging can occasionally crack a bump or shift high-speed impedance. Every single packaged chip runs through high-speed Final Test (FT) across room and hot temperatures—testing full digital ATPG, analog/RF specs, high-speed SerDes eye diagrams, and sorting into final Speed Bins (e.g., 3.2 GHz vs. 3.6 GHz)!',
        engineeringNote:
          'Test engineers aggressively optimize FT program duration (often <2 seconds per chip) because every extra second on a $3M ATE tester adds directly to unit cost.',
        realWorldExample:
          'Notice how the same CPU die sells as Core i5, i7, and i9? Production FT speed and core-yield binning makes that possible!',
      },
      {
        title: 'Silicon Bring-Up & Characterization Shmoo Plots',
        beginnerExplanation:
          'During First Silicon Bring-Up, validation engineers sweep Supply Voltage (V_DD) on one axis and Clock Frequency (GHz) on the other—generating a color-coded **Shmoo Plot** of passing vs. failing points to confirm real silicon matches STA predictions with generous safety margin!',
        engineeringNote:
          'If a Shmoo Plot reveals a "hole" or cliff, engineers correlate back to PVT models, dynamic IR drop, or critical path debug via on-chip scan dump.',
        realWorldExample:
          'Watching the very first Linux kernel prompt or camera video appear live on First Silicon bring-up board is an unforgettable VLSI moment.',
      },
      {
        title: 'Post-Silicon System Validation & Reliability Qualification',
        beginnerExplanation:
          'Post-Silicon Validation boots real operating systems, runs real apps, and checks full hardware/software compliance across thousands of boards. Simultaneously, Reliability Qualification bakes chips for 1,000 hours at 125 °C+ (HTOL) and fires 2,000 V ESD zaps to prove a 10+ year lifespan before Release-to-Manufacturing (RTM)!',
        engineeringNote:
          'Zero major errata + passing HTOL/ESD/Latch-up qualification + healthy production yield = Official Mass Production Launch!',
        realWorldExample:
          'You have now traveled all 7 Phases and all 30 Stages—from a blank Product Idea all the way to a validated microchip shipping worldwide!',
      },
    ],
    visualSteps: [
      { title: 'Power-Up & First Silicon Bring-Up', narration: 'Drop packaged engineering samples onto the bring-up EVB, verify power rails, connect JTAG, and boot first code!', takeaway: 'Proves the silicon is alive and functional in the real world.' },
      { title: 'Characterize Shmoo Plots & Speed Bins', narration: 'Sweep Voltage, Frequency, and Temperature across real silicon to map safe operating margins and calibrate ATE limits.', takeaway: 'Shmoo plots reveal true silicon performance vs. signoff predictions.' },
      { title: 'Pass Qualification & Ramp Mass Production', narration: 'Complete system validation, 1,000-hour HTOL/ESD qualification, and high-volume Final Test to ship millions of chips!', takeaway: 'Congratulations — You completed all 30 Stages of the VLSI Journey!' },
    ],
    keyTerms: [
      { term: 'Shmoo Plot', simpleMeaning: 'A 2D pass/fail characterization map (typically Voltage vs. Frequency) showing a chip’s true silicon operating margin.', whereUsed: 'First Silicon Bring-Up and production guardbanding.' },
      { term: 'Final Test (FT)', simpleMeaning: 'High-speed automated electrical testing of every finished packaged chip before shipping to customers.', whereUsed: 'High-volume OSAT/fab production test floors.' },
      { term: 'HTOL Qualification', simpleMeaning: 'High-Temperature Operating Life—stressing chips at elevated temperature & voltage for ~1,000 hours to certify 10+ year reliability.', whereUsed: 'JEDEC / AEC-Q100 production qualification.' },
    ],
    quiz: [
      {
        question: 'What does a Silicon Characterization Shmoo Plot display during First Silicon Bring-Up?',
        options: ['A 2D pass/fail sweep across two operating parameters—typically Supply Voltage (V_DD) versus Clock Frequency—showing true hardware margin', 'The 3D layout of photomask reticles', 'A list of marketing prices'],
        correctIndex: 0,
        explanation: 'Shmoo plots visualize the exact physical operating boundary of real silicon across voltage, frequency, and temperature.',
      },
      {
        question: 'Why must packaged chips still undergo Final Test (FT) even if every bare die already passed Wafer Sort?',
        options: ['Assembly and packaging can introduce solder/bond defects, thermal stresses, or high-speed I/O shifts that must be screened before shipping', 'Wafer sort does not use electricity', 'Final test writes the Verilog RTL'],
        correctIndex: 0,
        explanation: 'Final Test verifies post-assembly electrical integrity, high-speed full-package specs, and final production speed binning.',
      },
    ],
  },
];
