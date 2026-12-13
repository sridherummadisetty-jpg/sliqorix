import type { EdaTopic } from './types.ts';

export const EDA_TOPICS_11_TO_20: EdaTopic[] = [
  {
    id: 'dft-tools',
    number: 11,
    code: '11',
    sectionId: 'synthesis-implementation-tools',
    title: 'Design for Testability (DFT) Tools',
    tagline: 'Inserting scan chains, compression, MBIST, JTAG boundary scan, and generating ATPG fault patterns.',
    estimatedMinutes: 11,
    plainEnglishIntro:
      'Even a mathematically perfect chip design will suffer microscopic dust specks, broken vias, or shorted wires during wafer manufacturing. Design for Testability (DFT) tools automatically weave test structures into the chip—turning normal flip-flops into controllable scan chains, adding self-test engines for SRAMs (MBIST), and generating compressed Automatic Test Pattern Generation (ATPG) vectors so factory testers can screen defective dies in milliseconds.',
    analogyTitle: 'Built-In Medical Diagnostic Ports',
    analogyBody:
      'Modern cars include an OBD-II diagnostic port so mechanics can query every sensor instantly without tearing apart the engine. DFT tools wire an electronic diagnostic network directly into every flip-flop and memory bank inside your chip.',
    learningObjectives: [
      'Explain how scan-chain stitching turns sequential circuits into easily testable shift registers.',
      'Understand Stuck-At vs. At-Speed Transition Delay fault models in ATPG tools.',
      'Identify the roles of EDT/compression, MBIST (Memory BIST), and IEEE 1149.1 JTAG boundary scan.',
    ],
    commercialTools: [
      'Siemens Tessent (Shell, Scan, TestKompress, MemoryBIST, FastScan)',
      'Synopsys DFTMAX, TestMAX ATPG & SMS',
      'Cadence Modus DFT Software Solution',
    ],
    openSourceTools: [
      'Fault (Open-source DFT scan insertion & ATPG)',
      'Atalanta (Academic ATPG fault grading engine)',
      'Yosys custom scan-cell mapping passes',
    ],
    inputsAndOutputs: [
      'Inputs: Synthesized gate netlist, DFT architecture spec, SRAM models, test timing constraints',
      'Outputs: Scan-inserted netlist, SCANDEF for P&R reordering, STIL/WGL ATE patterns, fault coverage reports',
    ],
    commandTitle: 'Scan Insertion, Compression & ATPG Fault Grading Flow',
    commandLanguage: 'tcl',
    commandSnippet: `# 1. Replace normal flops with muxed scan flops & insert test compression
set_dft_configuration -scan enable -scan_compression enable
set_scan_configuration -chain_count 64 -clock_mixing mix_edges
create_test_protocol -infer_asynch -infer_clock
dft_drc                    ;# Verify clocks & resets are scan-controllable
insert_dft                 ;# Stitch scan chains & EDT compressor/decompressor
write_scan_def -output out/core_scan.def   ;# Hand off to P&R for reordering

# 2. Run ATPG to generate factory tester vectors (>99% stuck-at coverage)
set_faults -model stuck
add_faults -all
run_atpg -auto_compression
write_patterns out/core_stuck_at.stil -format stil`,
    coreConcepts: [
      {
        title: 'Scan Chains & Test Compression (EDT)',
        beginnerExplanation:
          'In test mode, muxed scan flip-flops link together like daisy-chained Christmas lights. Testers shift test bits in, pulse one clock cycle to capture internal logic values, and shift the results out to check for manufacturing defects.',
        engineeringDepth:
          'Test compression (e.g., Tessent TestKompress / DFTMAX) feeds hundreds of short internal scan chains from just a few chip pins, slashing ATE tester memory and per-chip test cost by 10x–50x.',
        realUsage:
          'DFT tools export a SCANDEF file so place-and-route can physically reorder scan flops by proximity to eliminate long criss-crossing scan wires.',
      },
      {
        title: 'ATPG Fault Models (Stuck-At & At-Speed)',
        beginnerExplanation:
          'ATPG software simulates thousands of hypothetical physical defects—like a wire permanently shorted to 0 or 1—and computes the smallest set of test patterns guaranteed to expose them.',
        engineeringDepth:
          'Beyond Stuck-At faults, advanced nodes mandate Transition Delay (At-Speed) and Cell-Aware ATPG to catch resistive vias and tiny timing slowdowns that only fail at full operating frequency.',
        realUsage:
          'Automotive and server chips routinely target >99% Stuck-At and >90% At-Speed fault coverage before shipping.',
      },
      {
        title: 'MBIST & JTAG Boundary Scan',
        beginnerExplanation:
          'Because SRAM arrays contain millions of tightly packed bitcells, DFT tools attach dedicated on-chip Memory Built-In Self-Test (MBIST) controllers that run March algorithms and even swap in spare redundant rows automatically.',
        engineeringDepth:
          'IEEE 1149.1 (JTAG) TAP controllers provide standardized board-level access to trigger MBIST, scan chains, and silicon debug modes over 4–5 pins.',
        realUsage:
          'Every SoC with embedded SRAMs integrates automated MBIST insertion and BISR (Built-In Self-Repair) fuse logic.',
      },
    ],
    visualTitle: 'DFT Architecture: Scan Compression, MBIST & ATPG Pipeline',
    visualSteps: [
      {
        title: 'Scan & DFT Rule Check',
        caption: 'Audits clocks, resets, and tri-states, then swaps standard flops for muxed scan flops.',
        highlightNode: 0,
      },
      {
        title: 'Compression & MBIST Insertion',
        caption: 'Adds decompressor/compactor logic, JTAG TAP, and automated SRAM MBIST controllers.',
        highlightNode: 1,
      },
      {
        title: 'SCANDEF Handoff to P&R',
        caption: 'Passes logical scan connectivity so P&R reorders chains for minimal routing congestion.',
        highlightNode: 2,
      },
      {
        title: 'ATPG & STIL Tester Patterns',
        caption: 'Generates compressed Stuck-At & At-Speed patterns exported to wafer ATE machines.',
        highlightNode: 3,
      },
    ],
    labKind: 'pnr-sta-optimizer',
    labTitle: 'Synthesis, P&R & STA Timing Closure Lab',
    keyTerms: [
      { term: 'Scan Chain', meaning: 'Series of muxed flip-flops wired as a shift register in test mode to observe and control internal logic.' },
      { term: 'ATPG', meaning: 'Automatic Test Pattern Generation—engine computing minimal test vectors for high defect coverage.' },
      { term: 'MBIST', meaning: 'Memory Built-In Self-Test—on-chip hardware engine that tests and repairs embedded SRAM arrays.' },
      { term: 'SCANDEF', meaning: 'File describing reorderable scan chains so physical placement optimizes wire length.' },
      { term: 'STIL', meaning: 'Standard Test Interface Language (IEEE 1450) transferring ATPG vectors to factory ATE testers.' },
      { term: 'Transition Fault', meaning: 'At-speed defect model detecting slow rising/falling transitions caused by resistive vias or weak transistors.' },
    ],
    quiz: [
      {
        question: 'Why do DFT tools export a SCANDEF file to the Place-and-Route team?',
        options: [
          'To turn off all timing checks during routing',
          'So the P&R tool can physically reorder flip-flops inside each scan chain based on actual coordinates, avoiding massive wire congestion',
          'To convert Verilog into GDSII directly',
          'To disable JTAG pins after fabrication',
        ],
        correctIndex: 1,
        explanation:
          'Alphabetical scan stitching creates huge criss-crossing wires across the die; SCANDEF lets P&R reconnect scan flops to their nearest physical neighbors.',
      },
      {
        question: 'Why are Transition Delay (At-Speed) ATPG patterns needed in addition to Stuck-At patterns on modern chips?',
        options: [
          'Stuck-At patterns cannot test logic gates',
          'Some nanometer defects (like resistive vias) pass slow DC tests but fail to switch within one real high-speed clock period',
          'At-Speed patterns eliminate the need for SRAMs',
          'Stuck-At patterns only work on FPGAs',
        ],
        correctIndex: 1,
        explanation:
          'Resistive opens and subtle process variations behave normally at slow scan frequencies but cause timing failures at full GHz operating speeds.',
      },
    ],
  },
  {
    id: 'floorplanning-physical-design-tools',
    number: 12,
    code: '12',
    sectionId: 'synthesis-implementation-tools',
    title: 'Floorplanning and Physical Design Tools',
    tagline: 'Partitioning the silicon die, placing SRAM/analog macros, assigning I/O pins, and building power grids.',
    estimatedMinutes: 11,
    plainEnglishIntro:
      'Floorplanning is the city planning phase of microchip design. Before placing millions of tiny standard cells, physical design tools let engineers define the die dimensions, partition major subsystems, place large hard macros (SRAMs, PLLs, PHYs) with clean routing channels, position I/O pins along block edges, and construct a robust multi-layer Power Delivery Network (PDN) that feeds clean voltage to every transistor without IR-drop brownouts.',
    analogyTitle: 'Master City Blueprint Before Building Houses',
    analogyBody:
      'Before constructing thousands of homes, city planners locate highways, airports, power substations, and water mains. A poor floorplan creates permanent traffic jams (routing congestion) and power blackouts (IR drop) that no downstream router can fix.',
    learningObjectives: [
      'Define die utilization, aspect ratio, macro keep-out halos, and standard-cell placement rows.',
      'Understand flyline analysis to minimize wire distance between communicating macros and block pins.',
      'Design a multi-layer Power Delivery Network (rings, straps, standard-cell rails, and power switches).',
    ],
    commercialTools: [
      'Synopsys IC Compiler II (ICC2) & Fusion Compiler',
      'Cadence Innovus Implementation System',
      'Siemens Aprisa',
    ],
    openSourceTools: [
      'OpenROAD (`initialize_floorplan`, `macro_placement`, `pdngen`)',
      'OpenLane 2 Automated RTL-to-GDSII Orchestrator',
      'KLayout (Floorplan & Macro Layout Inspector)',
    ],
    inputsAndOutputs: [
      'Inputs: Synthesized/DFT gate netlist, SDC, UPF power domains, tech LEF, macro LEF/LIB',
      'Outputs: Floorplanned DEF/checkpoint with macro coordinates, pin locations, power grid, and blockages',
    ],
    commandTitle: 'Floorplan Initialization, Macro Halo & Power Grid Creation',
    commandLanguage: 'tcl',
    commandSnippet: `# Define die area, core margins, and initial target utilization (68%)
initialize_floorplan -core_utilization 0.68 -side_ratio {1 1} \
                     -core_offset {20 20 20 20}

# Place SRAM macros along perimeter with routing halos to prevent pin congestion
set_macro_relative_location -target_object u_l1_sram_0 -anchor_corner tl
create_keepout_margin -type hard -outer {5 5 5 5} [get_cells -hier *sram*]

# Insert physical-only endcap & well-tap cells across standard-cell rows
create_tap_cells -lib_cell TAPCELLBWP -distance 30 -pattern stagger

# Synthesize multi-layer Power Delivery Network (M8/M9 mesh + M1 rails)
compile_pg -strategies {mesh_m8_m9_vdd_vss stdcell_m1_rails}`,
    coreConcepts: [
      {
        title: 'Macro Placement & Flyline Optimization',
        beginnerExplanation:
          'Large SRAMs and analog macros act like immovable skyscrapers on the die. Placing them cleanly along block edges leaves a big open central courtyard for standard cells and straight wiring paths.',
        engineeringDepth:
          'Engineers inspect flylines (logical connections drawn between macros and pins), reserve keep-out halos around macro pins, and avoid narrow channels that choke metal routing tracks.',
        realUsage:
          'A single hour refining macro orientation can eliminate thousands of downstream DRC shorts and improve timing by 150 ps.',
      },
      {
        title: 'Power Delivery Network (PDN) & Low-Power Islands',
        beginnerExplanation:
          'Every gate needs steady VDD and VSS power. Physical design tools build thick upper-metal power meshes dropping down via stacked vias to fine lower-metal standard-cell rails.',
        engineeringDepth:
          'When UPF defines switchable power domains, floorplan tools carve voltage areas, insert header/footer power switches, and drop level shifters and isolation cells along domain boundaries.',
        realUsage:
          'Weak power grids cause voltage droop (IR drop) during peak switching, slowing gates down and causing intermittent silicon crashes.',
      },
      {
        title: 'Physical-Only Cells (Endcaps, Well-Taps, Decaps)',
        beginnerExplanation:
          'Beyond logic gates, silicon physics requires helper cells: well-taps prevent destructive latch-up currents, endcaps protect row edges, and decoupling capacitors act as tiny local voltage batteries.',
        engineeringDepth:
          'Foundry rules dictate exact maximum well-tap spacing (e.g., every 30 µm) and boundary cell placement before logic placement even begins.',
        realUsage:
          'Physical design tools insert all tap, boundary, and tie-high/tie-low cells automatically via Tcl policies.',
      },
    ],
    visualTitle: 'Floorplanning & Power Grid Construction Sequence',
    visualSteps: [
      {
        title: 'Die Area & Pin Assignment',
        caption: 'Sets block dimensions, utilization target, and top-level port pin locations.',
        highlightNode: 0,
      },
      {
        title: 'Macro Placement & Halos',
        caption: 'Positions SRAMs/IPs along edges using flylines and adds routing keep-out margins.',
        highlightNode: 1,
      },
      {
        title: 'Power Mesh & UPF Domains',
        caption: 'Builds upper-metal VDD/VSS stripes, via pillars, power switches, and voltage islands.',
        highlightNode: 2,
      },
      {
        title: 'Tap Cells & Congestion Check',
        caption: 'Inserts well-taps/endcaps and runs early trial routing to confirm routability.',
        highlightNode: 3,
      },
    ],
    labKind: 'pnr-sta-optimizer',
    labTitle: 'Synthesis, P&R & STA Timing Closure Lab',
    keyTerms: [
      { term: 'Utilization', meaning: 'Percentage of core die area occupied by standard cells and macros (typically 60%–75% initially).' },
      { term: 'Keep-Out Halo', meaning: 'Reserved buffer zone around a macro preventing standard cells from blocking macro pins.' },
      { term: 'PDN', meaning: 'Power Delivery Network—multi-layer metal grid supplying VDD and VSS across the chip.' },
      { term: 'Flyline', meaning: 'Visual rat’s-nest line showing logical connectivity between macros or pins to guide placement.' },
      { term: 'Well-Tap Cell', meaning: 'Physical-only cell tying silicon N-well/P-substrate to power rails to prevent CMOS latch-up.' },
      { term: 'IR Drop', meaning: 'Voltage reduction (V = I × R) caused by high switching current flowing through resistive metal power grids.' },
    ],
    quiz: [
      {
        question: 'Why are large SRAM macros typically placed near the edges of a floorplan rather than scattered randomly in the center?',
        options: [
          'Because SRAMs only work near the edge of a silicon wafer',
          'To keep a contiguous central region for standard cells and prevent routing channels from fragmenting and congesting',
          'Because EDA tools cannot place macros in the center',
          'To disable power mesh connections',
        ],
        correctIndex: 1,
        explanation:
          'Grouping macros cleanly along boundaries leaves an unobstructed core area for standard-cell placement, balanced clock trees, and uncongested metal routing.',
      },
      {
        question: 'What is the purpose of inserting well-tap cells at regular intervals during floorplanning?',
        options: [
          'To increase the chip’s clock frequency',
          'To connect silicon wells/substrates to VDD/VSS rails and prevent destructive CMOS latch-up',
          'To store user firmware',
          'To replace standard logic gates',
        ],
        correctIndex: 1,
        explanation:
          'Well-tap cells maintain low-resistance substrate/well bias across rows, satisfying foundry latch-up prevention rules.',
      },
    ],
  },
  {
    id: 'placement-cts-routing-tools',
    number: 13,
    code: '13',
    sectionId: 'synthesis-implementation-tools',
    title: 'Placement, Clock Tree Synthesis and Routing Tools',
    tagline: 'Turning a floorplan and gate netlist into legalized cells, balanced GHz clock trees, and DRC-clean metal tracks.',
    estimatedMinutes: 12,
    plainEnglishIntro:
      'Once the floorplan and power grid are ready, the core Place-and-Route (P&R) engines perform three monumental geometric optimizations: Placement positions millions of standard cells to minimize wirelength and timing bottlenecks; Clock Tree Synthesis (CTS) builds a balanced distribution tree so the clock reaches every flip-flop nearly simultaneously; and Routing weaves tens of millions of copper wires across 10–15 stacked metal layers without a single short or spacing violation.',
    analogyTitle: 'Seating Guests, Synchronizing Metronomes & Wiring a Skyscraper',
    analogyBody:
      'Placement seats collaborators at neighboring desks so conversations stay short; CTS builds an acoustic network so every musician hears the conductor’s beat at the exact same instant; Routing installs insulated copper conduits across 12 floors without any wires touching.',
    learningObjectives: [
      'Trace the progression from Global Placement → Legalization → Physical Optimization.',
      'Understand Clock Tree Synthesis (CTS) goals: minimal insertion delay, tight skew, useful skew, and clock shielding.',
      'Differentiate Global Routing, Track Assignment, Detailed Routing, and Post-Route Optimization.',
    ],
    commercialTools: [
      'Synopsys Fusion Compiler & IC Compiler II (ICC2)',
      'Cadence Innovus Implementation System',
      'Siemens Aprisa',
    ],
    openSourceTools: [
      'OpenROAD (RePlAce global placement, OpenDP legalization, TritonCTS, FastRoute & TritonRoute)',
      'OpenLane 2 Flow Engine',
      'KLayout & Magic (Post-route geometry inspection)',
    ],
    inputsAndOutputs: [
      'Inputs: Floorplanned DB/DEF, SCANDEF, SDC timing constraints, NDR clock rules, multi-corner .lib',
      'Outputs: Fully routed DEF & GDSII, post-route Verilog netlist, clock skew & DRC/congestion reports',
    ],
    commandTitle: 'Complete Place → CTS → Route → Post-Route Opt Flow (Fusion Compiler / ICC2)',
    commandLanguage: 'tcl',
    commandSnippet: `# 1. Timing-, congestion-, and power-driven Placement + Scan Reordering
place_opt

# 2. Clock Tree Synthesis (balance skew & transition across all flip-flops)
set_clock_routing_rules -clocks [all_clocks] -rules NDR_2W2S -min_routing_layer M4
clock_opt -from build_clock -to route_clock
clock_opt -from final_opto                    ;# Hold fixing with real propagated clocks

# 3. Global, Track & Detailed Signal Routing + Post-Route Optimization
route_auto -max_detail_route_iterations 20
route_opt                                     ;# Fix crosstalk, setup/hold & residual DRCs
write_gds out/core_routed.gds`,
    coreConcepts: [
      {
        title: 'Placement & Congestion Management',
        beginnerExplanation:
          'Global placement spreads cells smoothly like elastic springs pulling connected gates together; legalization then snaps every cell cleanly onto standard-cell rows with zero overlap.',
        engineeringDepth:
          'Timing-driven placement pulls critical paths tight, while congestion-driven spreading relieves dense pin hotspots (such as wide multiplexers or crossbars) before routing begins.',
        realUsage:
          'Placement also performs High-Fanout Net Synthesis (HFNS), buffering reset and enable nets so no single gate tries to drive 5,000 loads.',
      },
      {
        title: 'Clock Tree Synthesis (CTS) & Skew Balancing',
        beginnerExplanation:
          'Before CTS, the clock is treated as an ideal wire arriving everywhere at t = 0. CTS inserts balanced trees of clock buffers/inverters—or H-tree meshes—so all flip-flops tick in tight harmony.',
        engineeringDepth:
          'CTS balances insertion delay (latency) and minimizes skew while honoring Non-Default Rules (NDRs: double-width, double-spacing) and metal shielding to prevent crosstalk noise on the clock.',
        realUsage:
          'Right after CTS, clocks switch from ideal to propagated mode—this is when real Hold violations appear and get fixed by inserting delay buffers.',
      },
      {
        title: 'Global Routing, Detailed Routing & ECO Opt',
        beginnerExplanation:
          'Global routing plans rough neighborhoods for every wire like highways on a map; detailed routing draws exact nanometer copper rectangles and vias obeying hundreds of foundry spacing rules.',
        engineeringDepth:
          'Post-route optimization (`route_opt`) runs with real extracted wire parasitics to fix crosstalk delta-delay, antenna violations (inserting diodes or metal jumpers), and residual setup/hold timing.',
        realUsage:
          'Advanced-node routers manage double-patterning coloring, via doubling for yield, and metal-fill density simultaneously.',
      },
    ],
    visualTitle: 'Place-and-Route Engine: Cells, Clocks & Metal Layers',
    visualSteps: [
      {
        title: 'Global & Legalized Placement',
        caption: 'Places millions of cells onto rows, reorders scan chains, and buffers high-fanout nets.',
        highlightNode: 0,
      },
      {
        title: 'Clock Tree Synthesis (CTS)',
        caption: 'Builds low-skew clock buffer trees/meshes with NDR shielding and fixes hold paths.',
        highlightNode: 1,
      },
      {
        title: 'Global & Detailed Routing',
        caption: 'Routes signal nets across stacked metal layers honoring spacing, via, and antenna rules.',
        highlightNode: 2,
      },
      {
        title: 'Post-Route Optimization',
        caption: 'Sizes gates, fixes crosstalk and residual DRCs, and streams out routed GDSII.',
        highlightNode: 3,
      },
    ],
    labKind: 'pnr-sta-optimizer',
    labTitle: 'Synthesis, P&R & STA Timing Closure Lab',
    keyTerms: [
      { term: 'Legalization', meaning: 'Snapping globally placed cells cleanly onto valid row sites with zero overlaps.' },
      { term: 'Clock Skew', meaning: 'Difference in clock arrival time between a launching flip-flop and a capturing flip-flop.' },
      { term: 'NDR', meaning: 'Non-Default Rule assigning wider metal traces and extra spacing to critical clock or power nets.' },
      { term: 'Routing Congestion', meaning: 'Condition where wire demand in a region exceeds available metal routing tracks.' },
      { term: 'Crosstalk (SI)', meaning: 'Signal integrity interference where a fast-switching aggressor wire capacitively shifts a neighbor wire’s delay.' },
      { term: 'Antenna Effect', meaning: 'Charge buildup on long floating metal segments during plasma etching that can damage transistor gate oxide.' },
    ],
    quiz: [
      {
        question: 'Why do Hold timing violations usually get fixed AFTER Clock Tree Synthesis (CTS) rather than during Logic Synthesis?',
        options: [
          'Synthesis tools cannot read flip-flops',
          'Before CTS clocks are ideal (zero skew); real hold violations depend on actual clock-tree arrival skew between launching and capturing flops',
          'Hold violations only happen on external PCB boards',
          'Fixing hold requires deleting the clock tree',
        ],
        correctIndex: 1,
        explanation:
          'Hold checks depend heavily on real clock skew (`T_skew`); fixing hold before CTS would waste area buffering paths that change once real clock trees are built.',
      },
      {
        question: 'Why do physical design engineers apply Non-Default Rules (NDRs) like double-width and double-spacing to clock nets?',
        options: [
          'To make the chip consume more area',
          'To lower wire resistance, reduce electromigration risk, and shield clocks from capacitive crosstalk noise',
          'To turn digital gates into analog amplifiers',
          'To bypass DRC verification',
        ],
        correctIndex: 1,
        explanation:
          'Wider metal reduces RC delay and electromigration stress, while extra spacing reduces coupling capacitance from neighboring switching nets.',
      },
    ],
  },
  {
    id: 'sta-optimization-tools',
    number: 14,
    code: '14',
    sectionId: 'synthesis-implementation-tools',
    title: 'Static Timing Analysis and Optimization Tools',
    tagline: 'Certifying every picosecond across all PVT corners, OCV derates, crosstalk, and timing ECOs.',
    estimatedMinutes: 12,
    plainEnglishIntro:
      'A microchip running at 3 GHz has only 333 picoseconds between clock ticks for electrical signals to race through logic gates and copper wires. Static Timing Analysis (STA) tools mathematically evaluate EVERY single path in the chip—without needing simulation vectors—to guarantee zero Setup violations (signal arriving too late) and zero Hold violations (signal arriving too early) across every voltage, temperature, and manufacturing corner.',
    analogyTitle: 'Every-Route Train Timetable Auditor',
    analogyBody:
      'Instead of riding one train at a time to see if passengers make their connections, an STA engine checks every track, transfer time, and weather delay simultaneously to guarantee zero missed connections anywhere in the railway network.',
    learningObjectives: [
      'Compute Setup Slack and Hold Slack from launch delay, combinational/wire delay, clock skew, and flip-flop constraints.',
      'Understand Multi-Mode Multi-Corner (MMMC) sign-off, On-Chip Variation (OCV/POCV), and Signal Integrity (SI) crosstalk.',
      'Use automated timing ECO flows (PrimeTime DMSA / Tempus ECO) to close the final picoseconds without re-running full P&R.',
    ],
    commercialTools: [
      'Synopsys PrimeTime (PX, SI, ADV / DMSA)',
      'Cadence Tempus Timing Signoff Solution',
      'Ansys RedHawk-SC (Timing-aware IR-drop sign-off)',
    ],
    openSourceTools: [
      'OpenSTA (Industry-grade open-source STA engine)',
      'OpenROAD integrated Resizer & STA',
      'Static timing analyzers inside Yosys / NextPNR',
    ],
    inputsAndOutputs: [
      'Inputs: Post-route gate netlist (.vg), SPEF wire parasitics, multi-corner .lib, SDC constraints, POCV tables',
      'Outputs: WNS/TNS Setup & Hold sign-off reports, clock/SI reports, automated ECO Tcl patches for P&R',
    ],
    commandTitle: 'Multi-Corner Sign-Off STA & Automated Timing ECO (PrimeTime)',
    commandLanguage: 'tcl',
    commandSnippet: `# Load post-route netlist, SPEF extracted parasitics, and constraints
read_verilog out/core_routed.vg
current_design core_top; link_design
read_parasitics -format spef ext/core_rcworst_125c.spef.gz
read_sdc cons/core_func.sdc

# Enable Signal Integrity crosstalk & Parametric On-Chip Variation (POCV)
set si_enable_analysis true
set timing_pocvm_enable_analysis true
update_timing -full

# Inspect worst Setup (max) and Hold (min) timing paths
report_timing -delay_type max -max_paths 10 -crosstalk_delta -input_pins
report_timing -delay_type min -max_paths 10 -input_pins

# Generate targeted ECO script (cell swap / buffer insert) to close small violations
fix_eco_timing -type setup -methods {size_cell}
fix_eco_timing -type hold  -buffer_list {DEL1BWP DEL2BWP}
write_changes -format icc2tcl -output eco/timing_fix.tcl`,
    coreConcepts: [
      {
        title: 'Setup vs. Hold Timing Equations',
        beginnerExplanation:
          'Setup ensures data finishes racing across the logic BEFORE the next clock edge arrives (limits maximum frequency). Hold ensures new data does NOT overwrite the previous value too fast right after the clock edge (causes catastrophic chip failure at ANY frequency).',
        engineeringDepth:
          'Setup Slack = (T_clk + T_capture_clk - T_setup) - (T_launch_clk + T_ck2q + T_combo + T_wire). Hold Slack = (T_launch_clk + T_ck2q + T_combo + T_wire) - (T_capture_clk + T_hold). Zero negative slack (WNS ≥ 0) is mandatory.',
        realUsage:
          'A chip with a small setup violation can still run at a slightly slower clock; a chip with a hold violation is dead silicon at every frequency.',
      },
      {
        title: 'MMMC, POCV & Signal Integrity (SI)',
        beginnerExplanation:
          'Transistors switch slowly when cold/hot and low-voltage (worst for Setup) and race super fast at high voltage (worst for Hold). Even two neighboring transistors on the same die vary slightly due to atomic-scale differences.',
        engineeringDepth:
          'Sign-off STA runs across 20–100+ MMMC views (Functional, Scan Shift, Scan Capture × SS/FF/TT corners × RC-best/worst) with Parametric OCV (POCV) statistical derates and capacitive crosstalk delay windows.',
        realUsage:
          'Distributed Multi-Scenario Analysis (DMSA) splits corners across server farms so one ECO fixes Setup at slow corner without breaking Hold at fast corner.',
      },
      {
        title: 'Sign-Off Timing ECO Closure',
        beginnerExplanation:
          'When a 10-million-gate chip has only 35 small timing violations left, re-running a 24-hour P&R job would move everything around and create new problems. Instead, STA tools generate surgical ECO scripts.',
        engineeringDepth:
          'Physically-aware ECO engines resize cells in place (swapping SVT→LVT with identical footprint!) or drop tiny hold buffers into nearby empty whitespace, then P&R routes only the touched nets.',
        realUsage:
          'Footprint-compatible Vt swapping closes late setup violations without changing a single metal wire.',
      },
    ],
    visualTitle: 'Static Timing Path Analysis & Sign-Off Closure Loop',
    visualSteps: [
      {
        title: 'Netlist + SPEF + SDC Load',
        caption: 'Combines post-route gates, extracted wire RC parasitics, and multi-mode clock constraints.',
        highlightNode: 0,
      },
      {
        title: 'Delay & Crosstalk Calculation',
        caption: 'Computes cell + interconnect delays across all MMMC corners with POCV & SI effects.',
        highlightNode: 1,
      },
      {
        title: 'Setup & Hold Graph Check',
        caption: 'Evaluates every register-to-register path to compute WNS, TNS, and failing endpoints.',
        highlightNode: 2,
      },
      {
        title: 'Surgical Timing ECO & Sign-Off',
        caption: 'Emits Vt-swap and hold-buffer ECOs until every corner signs off with positive slack.',
        highlightNode: 3,
      },
    ],
    labKind: 'pnr-sta-optimizer',
    labTitle: 'Synthesis, P&R & STA Timing Closure Lab',
    keyTerms: [
      { term: 'WNS / TNS', meaning: 'Worst Negative Slack (single worst failing path) and Total Negative Slack (sum of all failing endpoints).' },
      { term: 'Setup Violation', meaning: 'Data arrives too late before the capture clock edge; resolved by speeding logic or lowering frequency.' },
      { term: 'Hold Violation', meaning: 'Data changes too quickly after the clock edge; fixed by adding delay buffers regardless of clock speed.' },
      { term: 'MMMC', meaning: 'Multi-Mode Multi-Corner analysis verifying functional & test modes across worst-case PVT corners.' },
      { term: 'POCV', meaning: 'Parametric On-Chip Variation—statistical modeling of local transistor variation across the same die.' },
      { term: 'ECO', meaning: 'Engineering Change Order—targeted surgical netlist/cell patch avoiding a full P&R rebuild.' },
    ],
    quiz: [
      {
        question: 'Why is an unfixed Hold violation considered even more dangerous than a small Setup violation on fabricated silicon?',
        options: [
          'Hold violations increase chip area',
          'Hold timing is independent of clock period, so lowering the clock frequency on the lab bench cannot rescue the chip',
          'Hold violations only affect SRAMs',
          'Setup violations are automatically fixed by the foundry',
        ],
        correctIndex: 1,
        explanation:
          'You can slow down the clock to work around a setup violation during bring-up, whereas hold violations occur on the same clock edge and break operation at every frequency.',
      },
      {
        question: 'Why do engineers love footprint-compatible Vt swapping (e.g., SVT → LVT) during late-stage Setup ECO closure?',
        options: [
          'It deletes clock trees completely',
          'The faster cell has the exact same physical size and pin locations, fixing timing without disturbing surrounding routing',
          'It eliminates leakage current completely',
          'It removes the need for SPEF extraction',
        ],
        correctIndex: 1,
        explanation:
          'Identical-footprint Vt swaps speed up critical gates in place with zero legalization movement or metal rerouting.',
      },
    ],
  },
  {
    id: 'physical-verification-extraction-tools',
    number: 15,
    code: '15',
    sectionId: 'synthesis-implementation-tools',
    title: 'Physical Verification and Parasitic Extraction Tools',
    tagline: 'Extracting 3D wire RC parasitics (SPEF) and signing off foundry DRC, LVS, ERC, and EM/IR checks.',
    estimatedMinutes: 12,
    plainEnglishIntro:
      'Before a foundry accepts your GDSII/OASIS mask database, two golden sign-off tool families inspect the final physical polygons down to the angstrom. Parasitic Extraction (PEX) engines compute exact 3D wire resistance and coupling capacitance (SPEF/DSPF) so STA and SPICE see real physics; Physical Verification engines run Design Rule Checking (DRC), Layout Versus Schematic (LVS), Electrical Rule Checking (ERC), and EM/IR analysis to guarantee the chip is manufacturable and matches the circuit schematic 100%.',
    analogyTitle: 'Microscopic Quality Inspector & Blueprint X-Ray',
    analogyBody:
      'DRC uses a microscopic caliper to ensure no two metal traces are too thin or too close to print cleanly in lithography; LVS strips off the paint and compares the built physical wiring against the original schematic wire by wire.',
    learningObjectives: [
      'Understand how Parasitic Extraction (StarRC, Quantus) calculates wire R, grounded C, and coupling C into SPEF/DSPF.',
      'Differentiate DRC (geometry rules), LVS (schematic-to-layout connectivity), ERC (electrical health), and Antenna/Density checks.',
      'Explain why Electromigration (EM) and dynamic IR-drop sign-off protect long-term silicon reliability.',
    ],
    commercialTools: [
      'Siemens Calibre (nmDRC, nmLVS, xACT) — industry gold standard',
      'Synopsys IC Validator (ICV) & StarRC Parasitic Extraction',
      'Cadence Pegasus Verification System, Quantus Extraction & Voltus EM/IR',
    ],
    openSourceTools: [
      'Magic VLSI (DRC & SPICE Parasitic Extraction)',
      'Netgen (Open-source LVS comparison engine)',
      'KLayout (DRC/LVS rule-deck scripting & GDSII/OASIS viewer)',
    ],
    inputsAndOutputs: [
      'Inputs: Final GDSII/OASIS layout, LVS SPICE/CDL netlist, foundry SVRF/Pegasus rule decks, extraction techfiles',
      'Outputs: SPEF/DSPF parasitic files, zero-error DRC/LVS sign-off reports, RVE visual error markers, EM/IR heatmaps',
    ],
    commandTitle: 'Golden Parasitic Extraction (StarRC) & Calibre DRC/LVS Sign-Off',
    commandLanguage: 'bash',
    commandSnippet: `# 1. 3D Interconnect Parasitic Extraction -> SPEF for Sign-Off STA
$ StarXtract -clean starrc_rcworst.cmd
# Generates: ext/core_rcworst_125c.spef.gz (R + grounded C + coupling C)

# 2. Foundry-Certified Design Rule Check (Calibre nmDRC across 32 CPU cores)
$ calibre -drc -hier -turbo 32 -hyper rules/foundry_n5_drc.svrf

# 3. Layout Versus Schematic Check (Calibre nmLVS: GDSII vs CDL Netlist)
$ calibre -lvs -hier -turbo 32 rules/foundry_n5_lvs.svrf
# Target verdict:  CORRECT  (0 shorts, 0 opens, 0 device parameter mismatches)`,
    coreConcepts: [
      {
        title: 'Parasitic Extraction (PEX): From Polygons to SPEF',
        beginnerExplanation:
          'Copper wires on a chip are not ideal zero-delay connections—they act like tiny distributed resistors and capacitors coupling with neighboring wires above, below, and beside them.',
        engineeringDepth:
          '2.5D/3D field-solver engines (StarRC, Quantus) read foundry interconnect technology profiles (ITF/ICT) across RC-best, RC-worst, C-best, and C-worst corners, outputting SPEF for digital STA and DSPF for analog post-layout SPICE.',
        realUsage:
          'Accurate coupling-capacitance extraction is essential to detect crosstalk-induced timing slowdowns and glitches.',
      },
      {
        title: 'DRC, Antenna & Metal Density Sign-Off',
        beginnerExplanation:
          'Foundry lithography lasers and chemical polishing machines impose thousands of geometric rules—minimum metal width, spacing, enclosure around vias, and uniform metal density across the die.',
        engineeringDepth:
          'Advanced-node DRC decks contain 10,000+ rules including multi-patterning color conflicts, FinFET fin-grid alignment, antenna ratio limits, and dummy metal fill verification.',
        realUsage:
          'Engineers load DRC marker databases into Calibre RVE overlaid on the layout to fix every single violation until the clean tape-out banner appears.',
      },
      {
        title: 'LVS, ERC & Power-Grid EM/IR Reliability',
        beginnerExplanation:
          'LVS extracts the transistor-and-wire network directly from the GDSII shapes and checks that it matches the golden netlist—catching hidden metal shorts, open wires, or swapped pins.',
        engineeringDepth:
          'ERC flags floating gates and missing well ties, while Voltus / RedHawk-SC check static/dynamic IR drop and Electromigration (metal atom migration under high DC/RMS current density over 10-year lifetimes).',
        realUsage:
          'A chip that passes LVS with a hidden EM hotspot might work in the lab for two weeks and then burn open in the field.',
      },
    ],
    visualTitle: 'Final Sign-Off Gauntlet: Extraction, DRC, LVS & EM/IR',
    visualSteps: [
      {
        title: 'GDSII / OASIS & Netlist Input',
        caption: 'Merges routed block GDSII with standard-cell, SRAM, and IO pad layouts.',
        highlightNode: 0,
      },
      {
        title: 'Parasitic Extraction (SPEF)',
        caption: 'Computes 3D wire R and coupling C across all RC corners for STA & IR-drop.',
        highlightNode: 1,
      },
      {
        title: 'DRC & Antenna / Density Check',
        caption: 'Audits thousands of foundry lithography, spacing, via, and metal-fill rules.',
        highlightNode: 2,
      },
      {
        title: 'LVS & EM/IR Tape-Out Seal',
        caption: 'Certifies 100% layout-to-schematic equivalence and 10-year EM/IR reliability.',
        highlightNode: 3,
      },
    ],
    labKind: 'pnr-sta-optimizer',
    labTitle: 'Synthesis, P&R & STA Timing Closure Lab',
    keyTerms: [
      { term: 'DRC', meaning: 'Design Rule Checking—verifying layout polygons obey foundry geometric manufacturability rules.' },
      { term: 'LVS', meaning: 'Layout Versus Schematic—proving extracted layout connectivity and devices match the golden circuit netlist.' },
      { term: 'PEX', meaning: 'Parasitic Extraction—computing real wire resistances and capacitances from layout geometry.' },
      { term: 'SPEF / DSPF', meaning: 'Standard / Detailed Standard Parasitic Format files feeding digital STA and analog SPICE.' },
      { term: 'Electromigration (EM)', meaning: 'Gradual displacement of metal atoms caused by excessive current density, causing long-term opens/shorts.' },
      { term: 'Dummy Metal Fill', meaning: 'Non-functional copper squares inserted in empty areas to keep chemical-mechanical polishing (CMP) flat.' },
    ],
    quiz: [
      {
        question: 'What is the fundamental difference between DRC and LVS during physical sign-off?',
        options: [
          'DRC checks Verilog syntax while LVS runs UVM tests',
          'DRC checks geometric manufacturability rules (widths, spacings, vias), while LVS proves the layout connectivity matches the golden schematic/netlist',
          'LVS is only for FPGAs while DRC is only for ASICs',
          'DRC extracts wire capacitance while LVS synthesizes gates',
        ],
        correctIndex: 1,
        explanation:
          'A layout can be 100% DRC-clean yet have an accidental short or missing wire—LVS catches connectivity and device mismatches against the schematic.',
      },
      {
        question: 'Why do foundries require dummy metal fill to be inserted into sparse regions of a chip layout?',
        options: [
          'To act as extra memory storage',
          'To equalize metal density across the die so chemical-mechanical planarization (CMP) does not dish or erode metal layers during fabrication',
          'To speed up RTL simulation',
          'To replace power supply pads',
        ],
        correctIndex: 1,
        explanation:
          'Uniform metal density ensures flat wafer surfaces during CMP polishing, preventing thickness variations and lithography defocus.',
      },
    ],
  },
  {
    id: 'analog-mixed-signal-tools',
    number: 16,
    code: '16',
    sectionId: 'specialist-tools',
    title: 'Analog and Mixed-Signal Design Tools',
    tagline: 'Transistor schematic capture, SPICE/FastSPICE solvers, custom layout editors, and AMS co-simulation.',
    estimatedMinutes: 12,
    plainEnglishIntro:
      'Digital logic lives in clean 0s and 1s, but every real microchip depends on analog and mixed-signal (AMS) blocks: Phase-Locked Loops (PLLs) that generate GHz clocks, SerDes transceivers, voltage regulators, temperature sensors, and ADC/DAC converters. Analog EDA suites let engineers draw transistor schematics, solve nonlinear differential equations with SPICE across PVT and Monte Carlo variations, hand-craft matched custom layouts, and co-simulate analog circuits alongside digital RTL.',
    analogyTitle: 'Master Watchmaker’s Workbench & Oscilloscope',
    analogyBody:
      'While digital P&R automates assembling millions of identical blocks like a factory robot, analog EDA is a precision watchmaker’s bench—tuning individual transistor widths, checking microvolt noise margins, and carefully balancing symmetrical layouts by hand.',
    learningObjectives: [
      'Trace the full-custom AMS flow: Schematic Entry → Pre-Layout SPICE → Custom Layout → PEX → Post-Layout SPICE.',
      'Understand DC, AC, Transient, Noise, PSS/RF, and Monte Carlo mismatch analyses in SPICE simulators.',
      'Explain how Mixed-Signal (AMS) co-simulation couples SPICE analog blocks with digital SystemVerilog RTL.',
    ],
    commercialTools: [
      'Cadence Virtuoso Studio & Spectre (APS, X, RF) / AMS Designer',
      'Synopsys Custom Compiler, HSPICE & PrimeSim (XA / Continuum)',
      'Siemens Analog FastSPICE (AFS) & Tanner EDA',
    ],
    openSourceTools: [
      'Xschem (Schematic Capture) + Ngspice / Xyce (SPICE Simulators)',
      'Magic & KLayout (Custom Analog Layout)',
      'ALIGN & BAG (Automated Analog Layout Generators)',
    ],
    inputsAndOutputs: [
      'Inputs: Transistor schematics, foundry BSIM-CMG SPICE models, custom layout Pcells, stimulus testbenches',
      'Outputs: Bode/gain-phase plots, eye diagrams, Monte Carlo yield histograms, post-layout DSPF-verified macros (.gds/.lib/.lef)',
    ],
    commandTitle: 'Multi-Corner & Monte Carlo SPICE Simulation Deck (Spectre / Ngspice)',
    commandLanguage: 'spice',
    commandSnippet: `* Differential Amplifier — AC Gain/Phase & PVT Corner Check
.include "/pdk/n5/models/bsimcmg_tt.sp"

XM1 outn inp  tail vss nfet_svt w=2u l=20n m=4
XM2 outp inn  tail vss nfet_svt w=2u l=20n m=4
XM3 outn outn vdd  vdd pfet_svt w=4u l=20n m=4
XM4 outp outn vdd  vdd pfet_svt w=4u l=20n m=4
Ibias tail vss DC 200u

* Run DC operating point, AC frequency sweep & Transient step response
.op
.ac dec 50 1k 100G
.tran 1p 10n
.meas ac gain_db  FIND vdb(outp) AT=10k
.meas ac ugbw_hz  WHEN vdb(outp)=0
.end`,
    coreConcepts: [
      {
        title: 'SPICE, FastSPICE & RF Solvers',
        beginnerExplanation:
          'SPICE calculates exact continuous voltages and currents at every node using physics-based transistor equations (BSIM-CMG) rather than simplified digital 0/1 logic.',
        engineeringDepth:
          'True SPICE (Spectre, HSPICE) delivers sub-millivolt accuracy for op-amps and bandgaps; FastSPICE partitions huge blocks (like full SRAM arrays) for 10x–100x speedup; Periodic Steady State (PSS/HB) engines analyze GHz PLLs and RF mixers.',
        realUsage:
          'Monte Carlo simulations run 1,000+ randomized mismatch trials to confirm 3-sigma/6-sigma offset and yield specs.',
      },
      {
        title: 'Custom Layout, Matching & Post-Layout Parasitics',
        beginnerExplanation:
          'In analog circuits, even tiny layout asymmetries ruin precision. Engineers use Virtuoso or Custom Compiler to lay out matched differential pairs in interdigitated or common-centroid patterns.',
        engineeringDepth:
          'After custom layout passes DRC and LVS, engineers extract full transistor-level RC parasitics (DSPF/Calibre View) and re-run SPICE—often discovering parasitic capacitance that shifts bandwidth or phase margin.',
        realUsage:
          'Parameterized Cells (Pcells) automatically draw multi-finger FinFET transistors with guard rings to isolate substrate noise.',
      },
      {
        title: 'Mixed-Signal (AMS) Co-Simulation & Real-Number Modeling',
        beginnerExplanation:
          'Modern PLLs and SerDes combine analog front-ends with complex digital calibration state machines. AMS tools link a SPICE solver and a digital Verilog simulator in lockstep.',
        engineeringDepth:
          'For full-chip SoC verification where full SPICE is too slow, analog engineers deliver SystemVerilog Real-Number Models (RNM / `wreal`) that mimic analog voltage/frequency behavior at digital simulation speeds.',
        realUsage:
          'RNM verification catches miswired polarity bits and calibration sequence bugs between digital RTL and analog macros before tape-out.',
      },
    ],
    visualTitle: 'Full-Custom Analog & Mixed-Signal Design Loop',
    visualSteps: [
      {
        title: 'Schematic & Pcell Sizing',
        caption: 'Captures transistor topology (W/L, fingers, bias currents) in Virtuoso / Xschem.',
        highlightNode: 0,
      },
      {
        title: 'Pre-Layout SPICE & Monte Carlo',
        caption: 'Verifies gain, phase margin, noise, and jitter across PVT corners and mismatch.',
        highlightNode: 1,
      },
      {
        title: 'Matched Custom Layout & DRC/LVS',
        caption: 'Crafts common-centroid pairs, guard rings, and symmetric routing; passes DRC/LVS.',
        highlightNode: 2,
      },
      {
        title: 'Post-Layout PEX & AMS Sign-Off',
        caption: 'Re-simulates with DSPF parasitics and co-verifies with digital RTL via AMS / RNM.',
        highlightNode: 3,
      },
    ],
    labKind: 'specialist-tools-lab',
    labTitle: 'Specialist Semiconductor Tool Bench',
    keyTerms: [
      { term: 'SPICE', meaning: 'Simulation Program with Integrated Circuit Emphasis—nonlinear circuit solver for transistor voltages and currents.' },
      { term: 'Pcell', meaning: 'Parameterized Cell that dynamically generates compliant transistor or passive layouts from width/length parameters.' },
      { term: 'Common-Centroid', meaning: 'Symmetrical 2D transistor layout arrangement canceling on-die process and thermal gradients.' },
      { term: 'Monte Carlo', meaning: 'Statistical SPICE simulation varying random device mismatch across hundreds of runs to predict silicon yield.' },
      { term: 'RNM (Real-Number Model)', meaning: 'Fast SystemVerilog model representing continuous voltages/currents as floating-point numbers for SoC co-sim.' },
      { term: 'Guard Ring', meaning: 'Diffused substrate ring surrounding sensitive analog circuits to block switching noise from nearby digital logic.' },
    ],
    quiz: [
      {
        question: 'Why must analog designers always re-run SPICE simulations AFTER completing custom layout and parasitic extraction?',
        options: [
          'Pre-layout schematics do not support transistors',
          'Real metal wire resistance and coupling capacitance extracted from layout can degrade bandwidth, phase margin, and matching',
          'Foundries ignore schematic files completely',
          'Post-layout SPICE replaces the need for LVS',
        ],
        correctIndex: 1,
        explanation:
          'Ideal schematic wires have zero resistance and capacitance; post-layout DSPF extraction reveals real RC loading that frequently requires re-tuning compensation or sizing.',
      },
      {
        question: 'How do SoC verification teams verify digital-to-analog connectivity at full-chip speed without waiting weeks for full SPICE simulation?',
        options: [
          'By deleting all analog blocks during verification',
          'By using SystemVerilog Real-Number Models (RNM) that model analog behavior at digital simulation speed alongside targeted AMS co-sim',
          'By running DRC instead of simulation',
          'By converting analog circuits into SRAM macros',
        ],
        correctIndex: 1,
        explanation:
          'RNMs capture real-valued voltages, bias enables, and lock frequencies cleanly inside digital simulators, while AMS co-sim verifies critical transistor-level handoffs.',
      },
    ],
  },
  {
    id: 'fpga-design-prototyping-tools',
    number: 17,
    code: '17',
    sectionId: 'specialist-tools',
    title: 'FPGA Design, Simulation and Prototyping Tools',
    tagline: 'Mapping RTL onto LUTs, BRAMs, and DSPs for standalone FPGAs and pre-silicon ASIC prototyping.',
    estimatedMinutes: 11,
    plainEnglishIntro:
      'Field-Programmable Gate Arrays (FPGAs) let engineers compile RTL into real working hardware in hours instead of waiting months for an ASIC wafer fab. FPGA EDA suites handle synthesis, mapping onto configurable Look-Up Tables (LUTs), Block RAMs, and DSP slices, place-and-route, static timing analysis, bitstream generation, and live on-chip logic analyzers—serving both production FPGA systems and pre-silicon ASIC emulation/prototyping.',
    analogyTitle: 'Reconfigurable Breadboard Supercomputer',
    analogyBody:
      'An ASIC is a custom-cast metal engine block; an FPGA is a giant pre-manufactured matrix of programmable logic switches that FPGA EDA tools rewire on demand by downloading a configuration bitstream.',
    learningObjectives: [
      'Compare the FPGA implementation flow (LUT/BRAM/DSP mapping → Bitstream) against the ASIC standard-cell flow.',
      'Understand XDC timing constraints, IP integrators, and on-chip Integrated Logic Analyzers (ILA).',
      'Explain how multi-FPGA prototyping and hardware emulation accelerate firmware bring-up months before ASIC silicon arrives.',
    ],
    commercialTools: [
      'AMD Vivado Design Suite & Vitis HLS',
      'Altera (Intel) Quartus Prime Pro',
      'Synopsys ProtoCompiler / ZeBu & Cadence Protium / Palladium',
    ],
    openSourceTools: [
      'Yosys + nextpnr (Open-source FPGA synthesis & P&R)',
      'Project IceStorm / Trellis / OpenXC7 (Open bitstream flows)',
      'SymbiFlow / F4PGA (Multi-architecture open FPGA toolchain)',
    ],
    inputsAndOutputs: [
      'Inputs: RTL (.sv/.v/.vhd), XDC/SDC pin & timing constraints, IP catalog blocks (DDR, PCIe, AXI)',
      'Outputs: Programming bitstream (.bit/.sof), utilization & timing reports, hardware debug probe files (.ltx)',
    ],
    commandTitle: 'Non-Project Batch FPGA Synthesis, P&R & Bitstream Script (Vivado Tcl)',
    commandLanguage: 'tcl',
    commandSnippet: `# Automated Vivado batch flow targeting a Versal/UltraScale+ FPGA
read_verilog -sv [glob ./rtl/*.sv]
read_xdc cons/board_pins_clocks.xdc

# Synthesize RTL to FPGA LUTs, FFs, BRAMs, and DSP slices
synth_design -top video_pipeline -part xcu250-figd2104-2L-e

# Optimize, Place, Route & Check Timing Closure
opt_design
place_design
phys_opt_design
route_design
report_utilization -file reports/fpga_util.rpt
report_timing_summary -file reports/fpga_timing.rpt

# Generate downloadable hardware bitstream
write_bitstream -force out/video_pipeline.bit`,
    coreConcepts: [
      {
        title: 'FPGA Fabrics: LUTs, Flip-Flops, BRAMs & DSPs',
        beginnerExplanation:
          'Instead of fabricating custom NAND/NOR gates, FPGA synthesis packs boolean equations into tiny programmable truth tables called Look-Up Tables (LUTs) paired with fixed flip-flops, SRAM blocks (BRAM/URAM), and hard multiply-accumulate DSP slices.',
        engineeringDepth:
          'FPGA P&R routes signals through fixed programmable switchboxes; hitting >80% LUT/routing utilization causes severe routing congestion and timing collapse—requiring careful pipelining.',
        realUsage:
          'Vivado and Quartus include IP Integrator canvases that auto-wire DDR memory controllers, PCIe endpoints, and Ethernet MACs in minutes.',
      },
      {
        title: 'On-Chip Hardware Debugging (ILA / SignalTap)',
        beginnerExplanation:
          'Once a bitstream runs on a physical FPGA board at 250 MHz, you cannot attach oscilloscope probes to internal signals. FPGA tools embed tiny capture memories inside unused BRAMs to snapshot real-time waveforms over JTAG.',
        engineeringDepth:
          'Marking nets with `(* mark_debug = "true" *)` inserts an Integrated Logic Analyzer (ILA) core triggered on custom bit patterns, streaming live hardware waveforms right back into the Vivado/Quartus GUI.',
        realUsage:
          'Hardware engineers use ILA / SignalTap to diagnose real-world board-level PCIe, DDR, and sensor timing glitches in seconds.',
      },
      {
        title: 'ASIC Pre-Silicon Prototyping & Emulation',
        beginnerExplanation:
          'Software RTL simulation runs at ~10–100 Hz (too slow to boot Linux!). Multi-FPGA prototyping systems compile an entire SoC RTL onto arrays of giant FPGAs running at 10–50 MHz so software engineers can boot Android/Linux 6 months before tape-out.',
        engineeringDepth:
          'Partitioning tools (like Synopsys ProtoCompiler or Cadence Protium) automatically slice billion-gate SoCs across 4–64 FPGAs, time-multiplex inter-FPGA cables (TDM), and convert ASIC gated clocks into FPGA-friendly clock enables.',
        realUsage:
          'Hardware emulators (Palladium, ZeBu, Veloce) trade some speed for 100% full-visibility waveform debugging across billions of cycles.',
      },
    ],
    visualTitle: 'FPGA Compilation, On-Chip Debug & ASIC Prototyping Flow',
    visualSteps: [
      {
        title: 'RTL + XDC Constraints',
        caption: 'Ingests SystemVerilog RTL, IP blocks, board pin assignments, and clock definitions.',
        highlightNode: 0,
      },
      {
        title: 'LUT / BRAM / DSP Synthesis',
        caption: 'Maps digital logic into target FPGA primitives and inserts ILA debug cores.',
        highlightNode: 1,
      },
      {
        title: 'FPGA Place, Route & STA',
        caption: 'Maps logic onto CLBs, routes programmable switchboxes, and verifies setup/hold.',
        highlightNode: 2,
      },
      {
        title: 'Bitstream & Live Bring-Up',
        caption: 'Downloads `.bit` file to hardware for real-speed firmware boot and JTAG ILA debug.',
        highlightNode: 3,
      },
    ],
    labKind: 'specialist-tools-lab',
    labTitle: 'Specialist Semiconductor Tool Bench',
    keyTerms: [
      { term: 'LUT', meaning: 'Look-Up Table—programmable SRAM-based truth table implementing combinational logic inside an FPGA.' },
      { term: 'Bitstream (.bit)', meaning: 'Binary configuration image loaded into an FPGA to program all LUTs, switchboxes, and I/Os.' },
      { term: 'BRAM / DSP', meaning: 'Dedicated hardened Block RAM and Multiply-Accumulate arithmetic blocks embedded in FPGA silicon.' },
      { term: 'ILA / SignalTap', meaning: 'On-chip Integrated Logic Analyzer capturing live internal FPGA signals over JTAG.' },
      { term: 'XDC', meaning: 'Xilinx Design Constraints—SDC-based timing plus physical FPGA package pin locations.' },
      { term: 'Hardware Emulation', meaning: 'Specialized pre-silicon hardware boxes running ASIC RTL millions of times faster than software simulation with full debug.' },
    ],
    quiz: [
      {
        question: 'Why do ASIC chip companies spend millions on multi-FPGA prototyping systems months before fabricating real silicon?',
        options: [
          'Because FPGAs replace foundry DRC rules',
          'Because prototypes run RTL at tens of MHz—fast enough to boot full operating systems and validate firmware/drivers before tape-out',
          'Because software simulators cannot compile Verilog',
          'To generate SPICE transistor models',
        ],
        correctIndex: 1,
        explanation:
          'Booting Linux or running real AI workloads in software RTL simulation would take months; FPGA prototypes run at MHz speeds so software teams bring up drivers pre-silicon.',
      },
      {
        question: 'What tool feature lets an engineer capture live internal waveforms from a running FPGA board over a JTAG cable?',
        options: [
          'Logic Equivalence Checker (LEC)',
          'Integrated Logic Analyzer (ILA / SignalTap)',
          'Parasitic Extractor (SPEF)',
          'Standard Cell Library Compiler',
        ],
        correctIndex: 1,
        explanation:
          'ILA (Vivado) and SignalTap (Quartus) use spare on-chip BRAMs to record real-time internal signal traces triggered by user-defined hardware events.',
      },
    ],
  },
  {
    id: 'memory-design-characterization-tools',
    number: 18,
    code: '18',
    sectionId: 'specialist-tools',
    title: 'Memory Design, Characterization and Verification Tools',
    tagline: 'SRAM memory compilers, FastSPICE bitcell stability, timing/power characterization, and array verification.',
    estimatedMinutes: 11,
    plainEnglishIntro:
      'On modern CPUs, GPUs, and AI accelerators, embedded SRAM caches and scratchpads often occupy 50% to 70% of the entire silicon die area! Because SRAM bitcells push transistors to their absolute physical lithography limits, chip teams rely on dedicated Memory Compilers, FastSPICE bitcell-yield analyzers, and automated characterization tools to generate hundreds of customized, fully verified SRAM macros with complete P&R and sign-off views.',
    analogyTitle: 'Custom Automated Warehouse Factory',
    analogyBody:
      'Instead of hand-building every warehouse brick by brick, you enter "1024 shelves deep, 64 boxes wide, dual loading docks, low-leakage sleep mode" into a Memory Compiler—and it automatically prints the blueprint, structural test report, and electrical datasheet.',
    learningObjectives: [
      'Understand what a Memory Compiler generates (GDSII, LEF, multi-corner Liberty .lib, Verilog, MBIST view, CDL).',
      'Explain SRAM bitcell stability metrics (Read SNM, Write Margin, Vmin) verified by FastSPICE and High-Sigma Monte Carlo.',
      'See how automated characterization tools extract accurate timing and power lookup tables across dozens of PVT corners.',
    ],
    commercialTools: [
      'Synopsys DesignWare Memory Compilers, PrimeSim & SiliconSmart',
      'Arm Artisan Physical IP Memory Compilers & Cadence Liberate MX',
      'Siemens Solido Design Environment (High-Sigma 6σ Bitcell Yield)',
    ],
    openSourceTools: [
      'OpenRAM (Open-source Python SRAM memory compiler)',
      'FABulous / OpenFASoC memory integration flows',
      'Ngspice + OpenRAM automated timing characterizer',
    ],
    inputsAndOutputs: [
      'Inputs: Memory specs (words, bits, mux, ports, redundancy, power modes), foundry 6T/8T bitcell & PDK',
      'Outputs: Complete SRAM macro kit (.gds, .lef, .lib/.db, .v, .cdl, MBIST collar, EM/IR views)',
    ],
    commandTitle: 'Generating & Characterizing an Embedded SRAM Macro (Memory Compiler)',
    commandLanguage: 'bash',
    commandSnippet: `# Configure an embedded Single-Port High-Density SRAM instance:
# 4096 words x 64 bits (32 KB), Column Mux 8, Redundant Row + Sleep Mode
$ sram_compiler_n5 -config mem_specs/l1_data_4096x64.cfg \
                   -views "gds lef lib verilog cdl mbist" \
                   -corners "ssg_0p67v_125c tt_0p75v_25c ffg_0p82v_m40c" \
                   -outdir libs/sram_4096x64/

# Run High-Sigma (6-sigma) Monte Carlo read/write margin check on 6T bitcell
$ solido_hsmc --testbench tb/bitcell_6t_vmin.sp --target_sigma 6.0`,
    coreConcepts: [
      {
        title: 'Memory Compilers & Multi-View Macro Kits',
        beginnerExplanation:
          'Every block on an SoC needs different memory sizes (e.g., 512×32, 4096×128, dual-port register files). Memory Compilers tile foundry-verified bitcells, row decoders, sense amplifiers, and control logic automatically.',
        engineeringDepth:
          'A single compiler invocation emits every view downstream teams need: GDSII layout, LEF abstract for P&R, multi-corner Liberty (.lib) for STA, Verilog simulation model with timing checks, CDL netlist for LVS, and MBIST configuration files.',
        realUsage:
          'Changing Column Mux (CM4 vs CM8 vs CM16) reshapes an SRAM’s aspect ratio (tall/skinny vs short/wide) to fit neatly inside a tight floorplan.',
      },
      {
        title: 'High-Sigma (6σ) Bitcell Yield & Vmin Verification',
        beginnerExplanation:
          'A large AI chip can contain 500 million SRAM bitcells. Even a 1-in-a-million weak transistor will ruin dozens of chips unless designers prove bitcell stability out to 6-sigma rarity.',
        engineeringDepth:
          'Running 1 billion brute-force SPICE runs is impossible; High-Sigma ML-accelerated Monte Carlo tools (like Siemens Solido) focus statistical sampling directly on the rare tail failures to certify Read Static Noise Margin (SNM), Write Margin, and minimum operating voltage (Vmin).',
        realUsage:
          'Adding redundant spare rows/columns plus Read/Write Assist circuits rescues borderline cells and boosts wafer yield dramatically.',
      },
      {
        title: 'Automated Memory Characterization & Equivalence',
        beginnerExplanation:
          'Digital STA tools cannot run SPICE on every SRAM access. Characterization engines run thousands of targeted SPICE simulations on the compiled memory to build accurate Liberty (.lib) timing and power tables.',
        engineeringDepth:
          'Tools like Cadence Liberate MX and Synopsys SiliconSmart characterize clock-to-Q access time, address/data setup/hold, dynamic read/write energy, and retention leakage, while Memory Equivalence Checkers prove the Verilog behavioral model matches the SPICE netlist.',
        realUsage:
          'Inaccurate SRAM characterization creates false timing failures or hidden silicon crashes—automated QA checks validate monotonicity and correlation across all corners.',
      },
    ],
    visualTitle: 'From Bitcell Physics to SoC-Ready SRAM Macro Kit',
    visualSteps: [
      {
        title: 'Memory Configuration Spec',
        caption: 'Selects depth, bit-width, column mux aspect ratio, ports, redundancy, and sleep modes.',
        highlightNode: 0,
      },
      {
        title: 'Bitcell 6σ Yield & FastSPICE',
        caption: 'Certifies Read SNM, Write Margin, and Vmin across millions of statistical bitcells.',
        highlightNode: 1,
      },
      {
        title: 'Multi-Corner Characterization',
        caption: 'Extracts Liberty (.lib) access delays, setup/hold tables, and leakage/dynamic power.',
        highlightNode: 2,
      },
      {
        title: 'Complete Macro Delivery Kit',
        caption: 'Packages verified GDSII, LEF, LIB, Verilog, CDL, and MBIST views for SoC P&R.',
        highlightNode: 3,
      },
    ],
    labKind: 'specialist-tools-lab',
    labTitle: 'Specialist Semiconductor Tool Bench',
    keyTerms: [
      { term: 'Memory Compiler', meaning: 'Automated EDA generator tiling custom-sized SRAM/ROM macros and all associated design views.' },
      { term: '6T Bitcell', meaning: 'Compact 6-transistor SRAM storage cell engineered at the tightest foundry lithography pitch.' },
      { term: 'High-Sigma (6σ)', meaning: 'Statistical yield verification targeting failure rates below ~1 in 500 million bitcells.' },
      { term: 'Vmin', meaning: 'Lowest supply voltage at which an SRAM array reliably reads, writes, and retains every bit.' },
      { term: 'Column Mux', meaning: 'Compiler parameter trading macro width against height to optimize floorplan shape and bitline delay.' },
      { term: 'Characterization', meaning: 'Running automated SPICE sweeps to build Liberty (.lib) timing and power lookup models.' },
    ],
    quiz: [
      {
        question: 'Why do SRAM designers use High-Sigma (6σ) statistical tools instead of standard 3-sigma Monte Carlo?',
        options: [
          'Because 3-sigma tools do not support Verilog',
          'Because modern chips contain hundreds of millions of SRAM bitcells—a 3-sigma (~0.13%) failure rate would guarantee almost every chip has thousands of broken bits',
          'Because 6-sigma skips DRC verification',
          'Because SRAMs have no transistors',
        ],
        correctIndex: 1,
        explanation:
          'With hundreds of millions of identical bitcells on a single die, bitcell failure probability must be pushed into the 5σ–6σ tail (combined with spare-row redundancy) to achieve viable wafer yield.',
      },
      {
        question: 'Which parameter in an SRAM Memory Compiler lets a physical design engineer change a memory macro’s physical aspect ratio (tall vs. wide)?',
        options: [
          'JTAG TAP ID',
          'Column Mux (e.g., CM4, CM8, CM16)',
          'Git branch name',
          'Simulation random seed',
        ],
        correctIndex: 1,
        explanation:
          'Adjusting Column Mux reorganizes the row-to-column array folding, reshaping the macro’s width and height while also tuning bitline capacitance and power.',
      },
    ],
  },
  {
    id: 'post-silicon-validation-failure-analysis-tools',
    number: 19,
    code: '19',
    sectionId: 'specialist-tools',
    title: 'Post-Silicon Validation, Testing and Failure Analysis Tools',
    tagline: 'ATE wafer test software, Shmoo plots, JTAG silicon debuggers, scan diagnosis, and yield analytics.',
    estimatedMinutes: 11,
    plainEnglishIntro:
      'Engineering software does not stop at tape-out! When the first packaged chips arrive back from the foundry—a thrilling milestone called First-Silicon Bring-Up—specialized post-silicon software takes over. Automated Test Equipment (ATE) platforms run STIL/ATPG patterns at wafer sort, bench tools plot Voltage-vs-Frequency Shmoo maps, JTAG debuggers probe live registers, and Volume Scan Diagnosis software maps factory test failures straight back to exact nanometer coordinates inside the GDSII layout.',
    analogyTitle: 'Flight Telemetry + Forensic Black-Box Analyzer',
    analogyBody:
      'Once an aircraft takes off, flight-test engineers record speed/altitude envelopes (Shmoo plots) and trace any anomaly back to a specific bolt (Scan Diagnosis). Post-silicon tools turn silent black silicon packages into transparent, inspectable systems.',
    learningObjectives: [
      'Interpret Voltage-vs-Frequency Shmoo plots to characterize silicon speed bins and Vmin margins.',
      'Understand how ATE test-program software translates ATPG STIL files into production wafer-sort programs.',
      'Trace how Volume Scan Diagnosis bridges failing factory test logs directly to physical GDSII failure-analysis microscopes.',
    ],
    commercialTools: [
      'Advantest SmarTest 8 & Teradyne IG-XL (ATE Test Software)',
      'Siemens Tessent Diagnosis & Synopsys Silicon.da / Yield Explorer',
      'Lauterbach TRACE32, Arm DS & Keysight/Tektronix Lab Automation',
    ],
    openSourceTools: [
      'OpenOCD (Open On-Chip JTAG/SWD Debugger)',
      'PyVISA & Python SciPy/Pandas (Automated Lab Bench Characterization)',
      'GDB + OpenOCD Silicon Bring-Up Stack',
    ],
    inputsAndOutputs: [
      'Inputs: STIL ATPG vectors, packaged silicon on ATE/EVB boards, wafer maps, GDSII/netlist DB',
      'Outputs: Pass/Fail Shmoo plots, speed-binning histograms, pinpointed physical defect coordinates, yield pareto charts',
    ],
    commandTitle: 'Automated Bench Shmoo Sweep & Volume Scan Diagnosis Flow',
    commandLanguage: 'python',
    commandSnippet: `# 1. Automated Python/PyVISA Voltage vs. Frequency Shmoo Characterization
import pyvisa
rm = pyvisa.ResourceManager()
psu = rm.open_resource("TCPIP0::192.168.1.50::INSTR")  # Programmable Supply

for vdd in [0.65, 0.70, 0.75, 0.80, 0.85]:
    psu.write(f"VOLT {vdd:.2f}")
    row = [run_chip_test(freq_ghz=f) for f in [1.2, 1.6, 2.0, 2.4, 2.8]]
    print(f"VDD={vdd:.2f}V | " + " ".join("PASS" if ok else "FAIL" for ok in row))

# 2. Volume Scan Diagnosis: map ATE failure log -> exact GDSII suspect metal net
# $ tessent -shell -dofile scripts/run_scan_diagnosis.do`,
    coreConcepts: [
      {
        title: 'ATE Test Programs & Wafer Map Analytics',
        beginnerExplanation:
          'At wafer sort, precision probe cards touch every die on a 300mm wafer. ATE software runs DC parametric tests, MBIST, and ATPG scan patterns in fractions of a second, marking bad dies on a digital wafer map.',
        engineeringDepth:
          'Platforms like Advantest SmarTest and Teradyne IG-XL compile STIL vectors into high-speed pin waveforms, bin chips by maximum frequency and leakage, and feed STDF data into yield analytics suites to spot systematic wafer-edge or reticle defects.',
        realUsage:
          'Trimming 50 milliseconds off a production ATE test program can save millions of dollars across high-volume consumer chips.',
      },
      {
        title: 'Shmoo Plotting & Silicon Bring-Up Debug',
        beginnerExplanation:
          'A Shmoo plot is a 2D grid sweeping supply voltage (VDD) against clock frequency (GHz) or temperature, coloring passing points green and failing points red to reveal the chip’s true operating envelope.',
        engineeringDepth:
          'Weird "holes" or "walls" inside a Shmoo plot tell silicon engineers immediately whether a failure is caused by a hold violation (fails at all frequencies), power-grid IR drop, or a marginal SRAM bitcell.',
        realUsage:
          'JTAG/SWD debuggers (TRACE32, OpenOCD) halt on-chip CPUs, dump live trace buffers, and apply firmware workarounds on evaluation boards.',
      },
      {
        title: 'Layout-Aware Scan Diagnosis & Physical Failure Analysis',
        beginnerExplanation:
          'When a chip fails scan test on the factory floor, how do you know which one of 10 billion transistors broke? Scan Diagnosis software back-traces the failing output bits to narrow down the suspect physical via or wire.',
        engineeringDepth:
          'Layout-aware diagnosis cross-references failing ATPG vectors with the routed GDSII database to pinpoint exact (X, Y, Metal Layer) coordinates—guiding Focused Ion Beam (FIB) cross-sectioning and Scanning Electron Microscopes (SEM) straight to the microscopic defect.',
        realUsage:
          'Volume diagnosis across thousands of failing dies uncovers systematic foundry yield limiters (such as a fragile via stack) weeks faster than manual microscopy.',
      },
    ],
    visualTitle: 'Post-Silicon Bring-Up, Shmoo Characterization & Diagnosis',
    visualSteps: [
      {
        title: 'Wafer Sort & ATE Execution',
        caption: 'Runs STIL ATPG, MBIST, and parametric screens across every die on the wafer.',
        highlightNode: 0,
      },
      {
        title: 'Bring-Up & Shmoo Sweeps',
        caption: 'Sweeps VDD, frequency, and temperature on lab boards while probing via JTAG.',
        highlightNode: 1,
      },
      {
        title: 'Layout-Aware Scan Diagnosis',
        caption: 'Maps failing ATE scan logs back to exact suspect gates and GDSII metal coordinates.',
        highlightNode: 2,
      },
      {
        title: 'Yield Ramp & Physical FA',
        caption: 'Guides SEM/FIB microscopy and feeds lessons back to foundry & design rules.',
        highlightNode: 3,
      },
    ],
    labKind: 'specialist-tools-lab',
    labTitle: 'Specialist Semiconductor Tool Bench',
    keyTerms: [
      { term: 'Shmoo Plot', meaning: '2D pass/fail characterization grid sweeping two parameters such as Supply Voltage vs. Clock Frequency.' },
      { term: 'ATE', meaning: 'Automated Test Equipment—high-speed factory machines testing wafers and packaged chips.' },
      { term: 'STDF', meaning: 'Standard Test Data Format—industry binary log capturing per-die ATE measurements for yield analysis.' },
      { term: 'Scan Diagnosis', meaning: 'Software analyzing failing ATPG scan outputs to pinpoint suspect gates and layout coordinates.' },
      { term: 'Wafer Map', meaning: 'Visual spatial plot of pass/fail bins across a circular silicon wafer revealing systematic process patterns.' },
      { term: 'FIB / SEM', meaning: 'Focused Ion Beam and Scanning Electron Microscope physical inspection tools guided by EDA diagnosis.' },
    ],
    quiz: [
      {
        question: 'What does a Shmoo plot typically visualize during post-silicon validation?',
        options: [
          'The Git commit history of RTL developers',
          'Pass/Fail silicon behavior across a 2D sweep of operating conditions such as Supply Voltage (VDD) vs. Clock Frequency',
          'Standard cell library area tables',
          'Linux compute farm CPU utilization',
        ],
        correctIndex: 1,
        explanation:
          'Shmoo plots reveal operating margins, Vmin limits, maximum speed bins, and telltale failure signatures (such as voltage walls or hold failures).',
      },
      {
        question: 'How does Layout-Aware Scan Diagnosis assist Physical Failure Analysis (PFA) engineers?',
        options: [
          'It automatically repairs broken silicon wafers',
          'It maps failing ATE scan test logs back to exact suspect gates and (X, Y, metal layer) GDSII coordinates for SEM/FIB inspection',
          'It replaces the need for wafer fabrication',
          'It compiles C firmware into Verilog',
        ],
        correctIndex: 1,
        explanation:
          'Without scan diagnosis, locating a single 10nm broken via inside a billion-transistor chip under an electron microscope would be like finding one broken grain of sand on a beach.',
      },
    ],
  },
  {
    id: 'linux-eda-automation-infrastructure',
    number: 20,
    code: '20',
    sectionId: 'engineering-infrastructure',
    title: 'Linux, EDA Automation, Computing Infrastructure and Semiconductor Design Environments',
    tagline: 'Enterprise Linux, LSF/Slurm server farms, FlexLM license managers, storage I/O, and CI/CD silicon pipelines.',
    estimatedMinutes: 12,
    plainEnglishIntro:
      'Every commercial EDA suite in the world runs on enterprise Linux—and serious chip projects never run on a single laptop. Tape-out teams operate massive high-memory compute farms (tens of thousands of CPU cores with 512 GB to 2 TB RAM per node), orchestrated by batch job schedulers like IBM LSF or Slurm, governed by floating FlexLM license servers, backed by blazing-fast parallel NFS/NVMe storage, and automated end-to-end with CI/CD regression pipelines.',
    analogyTitle: 'Air Traffic Control for a Supercomputing Airport',
    analogyBody:
      'Think of your engineering compute farm like a major airport: EDA jobs are airplanes, compute nodes (CPUs + RAM) are runways, floating tool licenses are takeoff slots, and job schedulers (LSF/Slurm) act as air traffic control keeping hundreds of engineers moving without gridlock.',
    learningObjectives: [
      'Explain why enterprise Linux (RHEL / Rocky / SLES) and Environment Modules are the universal foundation of EDA.',
      'Submit, monitor, and right-size distributed EDA jobs on LSF or Slurm farms (CPU cores, RAM, wall-time, license tokens).',
      'Diagnose compute-bound vs. license-bound bottlenecks and understand hybrid cloud bursting for tape-out peaks.',
    ],
    commercialTools: [
      'IBM Spectrum LSF & Altair Grid Engine (EDA Job Schedulers)',
      'FlexNet Publisher (FlexLM) & Altair LicenseMonitor',
      'Perforce Helix Core, Cliosoft SOS & AWS/Azure/GCP EDA Cloud',
    ],
    openSourceTools: [
      'Slurm Workload Manager (Open-source HPC scheduler)',
      'Lmod / Environment Modules & Apptainer/Singularity Containers',
      'Git, Jenkins / GitLab CI, GNU Make & Python Workflow Runners',
    ],
    inputsAndOutputs: [
      'Inputs: Batch submission wrappers, resource requests (cores/RAM/licenses), tool version modules, CI triggers',
      'Outputs: Distributed simulation/P&R/sign-off runs, live farm/license telemetry, automated daily QoR dashboards',
    ],
    commandTitle: 'Submitting Resource- & License-Aware EDA Jobs on LSF & Slurm',
    commandLanguage: 'bash',
    commandSnippet: `# 1. Load pinned, reproducible EDA tool versions via Environment Modules
$ module purge
$ module load synopsys/fc/2025.03 synopsys/pt/2025.03 siemens/calibre/2025.1

# 2. Submit a 16-core, 256GB RAM P&R job to an IBM LSF compute farm
$ bsub -q pnr_highmem -n 16 \
       -R "rusage[mem=256000:fc_lic=1] span[hosts=1]" \
       -J "soc_core_pnr" -o logs/pnr_%J.out \
       "fc_shell -f scripts/run_pnr.tcl"

# 3. Check live queue & floating EDA license availability (FlexLM)
$ bjobs -u $USER
$ lmstat -a -c 27000@lic-server.corp | grep "Users of FusionCompiler"`,
    coreConcepts: [
      {
        title: 'Enterprise Linux, Modules & Reproducible Environments',
        beginnerExplanation:
          'If Engineer A runs synthesis with tool version 2024.09 and Engineer B runs 2025.03, their timing results will not match. Environment Modules (`module load`) and Linux containers pin exact tool binaries, PDK paths, and libraries for the entire team.',
        engineeringDepth:
          'Semiconductor CAD teams maintain shared read-only NFS/GPFS tool trees on RHEL/Rocky Linux, using Lmod or Apptainer containers so any regression run can be reproduced bit-for-bit months later.',
        realUsage:
          'Every professional VLSI engineer navigates Linux effortlessly—using `tmux`/`screen`, `ssh`, `grep`, `awk`, `top`, and job queue commands daily.',
      },
      {
        title: 'Distributed Compute Farms & FlexLM License Orchestration',
        beginnerExplanation:
          'A single full-chip Calibre DRC or PrimeTime DMSA run can require 512 GB of RAM and 32 CPU cores, while UVM regressions launch 5,000 lightweight jobs overnight. Job schedulers match each job to the right server automatically.',
        engineeringDepth:
          'EDA licenses cost tens to hundreds of thousands of dollars per floating seat. License-aware schedulers (LSF License Scheduler / Slurm) hold jobs in queue until BOTH a server slot AND a FlexLM license token are free—preventing idle licenses or crashed jobs.',
        realUsage:
          'Near tape-out deadlines, teams burst overflow regression and sign-off workloads onto cloud HPC clusters (AWS/GCP/Azure) with encrypted foundry compliance.',
      },
      {
        title: 'High-Speed Storage, Data Management & Silicon CI/CD',
        beginnerExplanation:
          'Thousands of parallel simulations writing logs and waveforms simultaneously will freeze ordinary disks. Chip centers use high-IOPS parallel filesystems (NetApp, Vast, Lustre) and automated nightly CI pipelines.',
        engineeringDepth:
          'Hardware version-control tools (Git + LFS, Perforce, Cliosoft SOS) manage both text RTL and multi-gigabyte binary analog/layout databases, while Jenkins/GitLab CI runs automatic Lint, smoke UVM, and weekly synthesis QoR tracking on every merge.',
        realUsage:
          'Automated nightly dashboards alert leads immediately if a single RTL commit spiked chip area by 8% or broke setup timing by 120 ps.',
      },
    ],
    visualTitle: 'Semiconductor Compute Farm, License & CI/CD Architecture',
    visualSteps: [
      {
        title: 'Linux Workspace & Modules',
        caption: 'Engineers author scripts in pinned Linux environments synced via Git / Perforce.',
        highlightNode: 0,
      },
      {
        title: 'LSF / Slurm Job Scheduler',
        caption: 'Dispatches thousands of UVM, P&R, and sign-off jobs matching CPU/RAM requirements.',
        highlightNode: 1,
      },
      {
        title: 'FlexLM Floating License Pool',
        caption: 'Coordinates scarce commercial tool seats across compute nodes without starvation.',
        highlightNode: 2,
      },
      {
        title: 'Parallel Storage & CI Dashboards',
        caption: 'Writes high-IOPS logs/databases and publishes daily coverage & timing QoR trends.',
        highlightNode: 3,
      },
    ],
    labKind: 'eda-infra-scheduler',
    labTitle: 'Linux Compute Farm & License Queue Simulator',
    keyTerms: [
      { term: 'LSF / Slurm', meaning: 'Cluster workload schedulers dispatching EDA batch jobs across thousands of Linux server cores.' },
      { term: 'FlexLM', meaning: 'Floating license server daemon managing concurrent seat checkouts for commercial EDA software.' },
      { term: 'Environment Modules', meaning: 'Linux utility (`module load`) dynamically configuring exact tool versions and PATH variables.' },
      { term: 'License-Bound', meaning: 'Bottleneck where compute servers sit idle because all available EDA tool licenses are already checked out.' },
      { term: 'High-Memory Node', meaning: 'Specialized Linux server equipped with 512 GB – 4 TB RAM for full-chip P&R, STA, and DRC.' },
      { term: 'Cloud Bursting', meaning: 'Temporarily expanding on-premises EDA compute capacity onto secure cloud HPC nodes before tape-out.' },
    ],
    quiz: [
      {
        question: 'If your compute farm has 200 free Linux CPU slots, 100 pending simulation jobs, and only 20 floating simulator licenses, what is your bottleneck?',
        options: [
          'The workload is compute-bound (not enough servers)',
          'The workload is license-bound—at most 20 jobs can run simultaneously despite idle CPUs',
          'Linux cannot run more than 20 jobs',
          'You need larger monitor screens',
        ],
        correctIndex: 1,
        explanation:
          'Concurrent throughput is bounded by `min(available compute slots, available floating tool licenses)`. Here only 20 licenses exist, leaving 180 CPU slots idle until licenses free up.',
      },
      {
        question: 'Why do semiconductor CAD teams enforce Environment Modules (`module load`) or containers across the entire engineering team?',
        options: [
          'To slow down tool startup times',
          'To guarantee every engineer and batch job runs the exact same pinned EDA tool version, PDK, and library paths for reproducible results',
          'To replace Git version control',
          'To avoid writing Tcl scripts',
        ],
        correctIndex: 1,
        explanation:
          'Different EDA minor releases can produce slightly different synthesis or timing results; pinned modules guarantee bit-for-bit reproducibility across teams and regressions.',
      },
    ],
  },
];
