import type { EdaTopic } from './types.ts';

export const EDA_TOPICS_01_TO_10: EdaTopic[] = [
  {
    id: 'intro-eda-tools-software',
    number: 1,
    code: '01',
    sectionId: 'eda-fundamentals',
    title: 'Introduction to EDA Tools and Semiconductor Engineering Software',
    tagline: 'Why billion-transistor chips cannot be designed by hand without Electronic Design Automation.',
    estimatedMinutes: 10,
    plainEnglishIntro:
      'Electronic Design Automation (EDA) is the specialized software ecosystem used to design, simulate, synthesize, lay out, and verify microchips before spending millions of dollars fabricating silicon. Modern SoCs contain tens of billions of transistors packed into a fingernail-sized die—EDA tools automate the math, physics, and optimization required to make every transistor switch reliably on first silicon.',
    analogyTitle: 'Architectural CAD Meets Wind-Tunnel Physics',
    analogyBody:
      'Designing a modern skyscraper or jetliner requires CAD blueprints, structural stress simulators, and safety inspectors. EDA plays all three roles for microchips—except instead of steel beams, it places nanometer-scale wires and checks picosecond electrical timing.',
    learningObjectives: [
      'Explain why EDA software is indispensable for modern VLSI design and first-silicon success.',
      'Identify the major commercial EDA vendors alongside rising open-source silicon toolchains.',
      'Understand how EDA bridges human-written RTL code and foundry lithography masks.',
    ],
    commercialTools: [
      'Synopsys (VCS, Fusion Compiler, PrimeTime)',
      'Cadence (Xcelium, Genus, Innovus, Virtuoso)',
      'Siemens EDA (Questa, Calibre, Tessent)',
    ],
    openSourceTools: [
      'Verilator & Icarus Verilog (Simulation)',
      'Yosys & OpenROAD (RTL-to-GDSII)',
      'Magic, KLayout & Ngspice (Layout & SPICE)',
    ],
    inputsAndOutputs: [
      'Inputs: Architecture specs, RTL (.sv/.v), PDK rules, standard cell libraries (.lib/.lef)',
      'Outputs: Verified netlists, timing/power sign-off reports, GDSII/OASIS mask layouts',
    ],
    commandTitle: 'Checking EDA Tool Versions in a Linux Shell',
    commandLanguage: 'bash',
    commandSnippet: `# Verify commercial & open-source EDA tools loaded via Environment Modules
$ module load synopsys/vcs synopsys/fc cadence/innovus siemens/calibre
$ vcs -ID                  # RTL simulator version & build date
$ fc_shell -version        # Unified RTL-to-GDSII compiler
$ calibre -version         # Sign-off DRC/LVS verification engine
$ yosys -V && verilator --version`,
    coreConcepts: [
      {
        title: 'Complexity Scaling Beyond Human Limits',
        beginnerExplanation:
          'In the 1970s engineers drew transistor polygons by hand on Mylar sheets with Rubylith tape. Today a single GPU holds over 100 billion transistors—manual layout is physically impossible.',
        engineeringDepth:
          'EDA algorithms solve NP-hard combinatorial problems (boolean optimization, Steiner-tree routing, graph partitioning) using heuristics, SAT solvers, and multi-threaded timing engines.',
        realUsage:
          'Automated place-and-route engines optimize millions of standard cells simultaneously across dozens of PVT corners.',
      },
      {
        title: 'Left-Shift Verification & First-Silicon Success',
        beginnerExplanation:
          'Finding a bug in software simulation costs minutes; finding the same bug after fabricating a 3nm chip costs tens of millions of dollars and months of delay.',
        engineeringDepth:
          'EDA enables multi-abstraction verification—from transaction-level models and RTL simulation down to transistor-level SPICE and post-extraction STA.',
        realUsage:
          'Teams run tens of thousands of overnight regression tests before ever signing off a tape-out.',
      },
      {
        title: 'Commercial Ecosystems vs. Open-Source Silicon',
        beginnerExplanation:
          'Three major vendors—Synopsys, Cadence, and Siemens EDA—dominate commercial chip production, while open-source suites empower universities, startups, and researchers.',
        engineeringDepth:
          'Commercial tools are foundry-certified for advanced FinFET/GAA nodes (5nm, 3nm, 2nm) with encrypted compact models, whereas open-source flows like OpenROAD excel on mature nodes (130nm/180nm).',
        realUsage:
          'Most industry teams combine commercial sign-off tools with open-source scripts, Python analytics, and fast open simulators like Verilator.',
      },
    ],
    visualTitle: 'From Human Idea to Foundry Masks via EDA',
    visualSteps: [
      {
        title: 'Design Capture & RTL',
        caption: 'Engineers describe digital behavior in SystemVerilog/Verilog or draw analog schematics.',
        highlightNode: 0,
      },
      {
        title: 'Simulation & Verification',
        caption: 'Simulators, UVM testbenches, and formal provers confirm logical correctness before synthesis.',
        highlightNode: 1,
      },
      {
        title: 'Synthesis & Place-and-Route',
        caption: 'Compilers map RTL to foundry standard cells, build clock trees, and route metal layers.',
        highlightNode: 2,
      },
      {
        title: 'Sign-Off & Tape-Out',
        caption: 'STA, IR-drop, DRC, and LVS tools certify the GDSII/OASIS database for wafer manufacturing.',
        highlightNode: 3,
      },
    ],
    labKind: 'eda-flow-workbench',
    labTitle: 'EDA Toolchain & Database Explorer',
    keyTerms: [
      { term: 'EDA', meaning: 'Electronic Design Automation—software used to design and verify electronic systems and ICs.' },
      { term: 'Tape-Out', meaning: 'Final release of a fully verified GDSII/OASIS layout database to a semiconductor foundry.' },
      { term: 'PDK', meaning: 'Process Design Kit—foundry files describing transistor models, metal rules, and design constraints.' },
      { term: 'First-Silicon Success', meaning: 'Achieving a working, spec-compliant chip on the very first fabrication run without respins.' },
      { term: 'Sign-Off', meaning: 'Formal engineering certification that timing, power, DRC, and LVS checks pass foundry standards.' },
      { term: 'Foundry-Certified', meaning: 'EDA engines mathematically validated by TSMC, Samsung, or Intel Foundry for a specific process node.' },
    ],
    quiz: [
      {
        question: 'Why are EDA tools mandatory for designing modern VLSI microchips?',
        options: [
          'They physically manufacture silicon wafers inside the office',
          'They automate design, verification, optimization, and physical checks across billions of transistors',
          'They replace the need for hardware description languages completely',
          'They eliminate the need for semiconductor foundries',
        ],
        correctIndex: 1,
        explanation:
          'Billion-transistor chips cannot be manually drawn or timed; EDA automates synthesis, P&R, simulation, and sign-off to achieve first-silicon success.',
      },
      {
        question: 'Which trio represents the three dominant commercial EDA vendors used across advanced-node tape-outs?',
        options: [
          'Oracle, Adobe, and Autodesk',
          'Synopsys, Cadence, and Siemens EDA',
          'GitHub, Docker, and Kubernetes',
          'NVIDIA, AMD, and Qualcomm',
        ],
        correctIndex: 1,
        explanation:
          'Synopsys, Cadence Design Systems, and Siemens EDA (formerly Mentor Graphics) supply the core foundry-certified commercial toolchains.',
      },
    ],
  },
  {
    id: 'eda-categories-applications',
    number: 2,
    code: '02',
    sectionId: 'eda-fundamentals',
    title: 'Understanding EDA Categories and Their Applications',
    tagline: 'Mapping every software category—from front-end simulators to physical sign-off—onto the chip lifecycle.',
    estimatedMinutes: 10,
    plainEnglishIntro:
      'No single monolithic program designs an entire chip. Instead, EDA software is organized into specialized categories: front-end verification, logic synthesis, design-for-test, physical implementation, timing/power sign-off, analog/mixed-signal, FPGA prototyping, and silicon test. Knowing which category solves which engineering problem is the first step to reading any semiconductor workflow.',
    analogyTitle: 'Specialist Hospital Departments',
    analogyBody:
      'A hospital does not use one machine for X-rays, blood tests, and surgery. Likewise, chip teams use specialized EDA engines—simulators test logic behavior, synthesizers build gate circuits, routers wire metal tracks, and DRC engines inspect nanometer clearances.',
    learningObjectives: [
      'Classify EDA tools into front-end, implementation, sign-off, analog, FPGA, and test categories.',
      'Match each EDA category to the engineering team and lifecycle milestone it serves.',
      'Understand why "point tools" are increasingly linked into unified cockpit platforms.',
    ],
    commercialTools: [
      'Front-End: VCS, Xcelium, Questa, SpyGlass, Jasper',
      'Back-End: Fusion Compiler, Innovus, Aprisa, PrimeTime, Tempus',
      'Sign-Off & AMS: Calibre, ICV, StarRC, Virtuoso, Spectre, HSPICE',
    ],
    openSourceTools: [
      'Front-End: Verilator, SymbiYosys, Verible',
      'Back-End: Yosys, OpenROAD, OpenSTA',
      'Sign-Off & AMS: Magic, Netgen, Xschem, Ngspice',
    ],
    inputsAndOutputs: [
      'Inputs: Stage-specific design views (RTL, SDC, netlist, DEF, SPEF, SPICE)',
      'Outputs: Verified databases, coverage dashboards, timing/DRC/LVS sign-off logs',
    ],
    commandTitle: 'Typical Multi-Category EDA Tool Matrix in a Tape-Out Makefile',
    commandLanguage: 'makefile',
    commandSnippet: `# Each target invokes a distinct EDA category along the chip flow
lint:       ; sg_shell -tcl scripts/run_lint.tcl          # Static RTL & CDC
sim:        ; vcs -sverilog -f rtl.f tb_top.sv -R         # Dynamic Simulation
synth:      ; dc_shell -f scripts/run_synth.tcl           # Logic Synthesis
pnr:        ; innovus -batch -files scripts/run_pnr.tcl   # Place & Route
sta:        ; pt_shell -f scripts/run_sta.tcl             # Sign-Off Timing
drc_lvs:    ; calibre -drc -hier rules/drc.svrf           # Physical Sign-Off`,
    coreConcepts: [
      {
        title: 'Front-End vs. Back-End Tool Split',
        beginnerExplanation:
          'Front-end tools focus on whether the chip computes the right answer; back-end tools turn that logic into real silicon geometry that meets speed, power, and area targets.',
        engineeringDepth:
          'Front-end tools work on symbolic RTL ASTs and event queues, while back-end tools operate on geometric grids, delay tables (NLDM/CCS), and RC parasitic networks.',
        realUsage:
          'RTL and verification engineers spend 90% of their day in simulators, waveform viewers, and formal tools; PD engineers live inside P&R and STA cockpits.',
      },
      {
        title: 'Point Tools vs. Unified Platforms',
        beginnerExplanation:
          'Historically every stage used a separate tool with file transfers in between. Modern platforms share one unified database so synthesis already knows about physical wire distances.',
        engineeringDepth:
          'Unified RTL-to-GDSII engines (like Fusion Compiler or Genus+Innovus iSpatial) eliminate correlation gaps between synthesis delay estimates and post-route reality.',
        realUsage:
          'Even with unified implementation platforms, independent golden sign-off tools (PrimeTime, Calibre) still run final checks to prevent blind spots.',
      },
      {
        title: 'Domain-Specific & Post-Silicon Tools',
        beginnerExplanation:
          'Digital logic is only part of an SoC—analog PLLs, SRAM arrays, FPGA prototypes, and factory ATE testers each rely on their own specialized EDA software.',
        engineeringDepth:
          'SPICE solves nonlinear differential equations for transistor currents, whereas ATPG tools compute fault-grading vectors for manufacturing defect screening.',
        realUsage:
          'Mixed-signal SoCs integrate digital P&R blocks with custom analog macros verified through AMS co-simulation.',
      },
    ],
    visualTitle: 'Six Core Categories of Semiconductor EDA Software',
    visualSteps: [
      {
        title: 'Front-End Verification',
        caption: 'Lint, CDC, Simulation, UVM, and Formal engines validate RTL correctness.',
        highlightNode: 0,
      },
      {
        title: 'Synthesis & DFT',
        caption: 'Maps RTL into standard-cell gate netlists and inserts scan/BIST test structures.',
        highlightNode: 1,
      },
      {
        title: 'Physical Implementation',
        caption: 'Floorplanning, placement, clock tree synthesis, and multi-layer metal routing.',
        highlightNode: 2,
      },
      {
        title: 'Sign-Off & Specialist Suites',
        caption: 'STA, extraction, DRC/LVS, AMS SPICE, FPGA, and ATE test tools seal silicon readiness.',
        highlightNode: 3,
      },
    ],
    labKind: 'eda-flow-workbench',
    labTitle: 'EDA Toolchain & Database Explorer',
    keyTerms: [
      { term: 'Point Tool', meaning: 'A specialized EDA program optimized for a single narrow task such as extraction or DRC.' },
      { term: 'Golden Sign-Off', meaning: 'The foundry-trusted reference tool whose final pass/fail verdict governs tape-out approval.' },
      { term: 'Correlation', meaning: 'How closely timing or power estimates in an early stage match final post-route sign-off.' },
      { term: 'PPA', meaning: 'Power, Performance, and Area—the three primary optimization axes in digital implementation.' },
      { term: 'AMS', meaning: 'Analog and Mixed-Signal design combining continuous-time circuits with digital logic.' },
      { term: 'ATPG', meaning: 'Automatic Test Pattern Generation—software creating vectors to catch manufacturing defects.' },
    ],
    quiz: [
      {
        question: 'Why do chip teams run an independent "golden sign-off" tool even when their place-and-route tool has built-in timing and DRC checks?',
        options: [
          'Because place-and-route tools cannot export files',
          'To provide an independent, foundry-certified accuracy check that avoids single-engine blind spots',
          'Because sign-off tools replace the need for RTL simulation',
          'To compress Verilog files into PDFs',
        ],
        correctIndex: 1,
        explanation:
          'Internal P&R timers optimize for speed during iterations, whereas golden sign-off engines deliver full foundry-certified accuracy across every corner.',
      },
      {
        question: 'Which EDA category translates human-written RTL code into a gate-level netlist mapped to standard cells?',
        options: [
          'Physical Verification (DRC/LVS)',
          'Logic Synthesis',
          'SPICE Circuit Simulation',
          'Post-Silicon Failure Analysis',
        ],
        correctIndex: 1,
        explanation:
          'Logic synthesis tools elaborate RTL, optimize boolean logic, and map it to foundry standard cells under timing and area constraints.',
      },
    ],
  },
  {
    id: 'eda-tool-architecture-workflows',
    number: 3,
    code: '03',
    sectionId: 'eda-fundamentals',
    title: 'EDA Tool Architecture, Workflows and Design Environments',
    tagline: 'Inside an EDA tool: Tcl command shells, unified in-memory databases, batch runs, and GUI cockpits.',
    estimatedMinutes: 11,
    plainEnglishIntro:
      'Unlike consumer apps built around mouse clicks, professional EDA software is architected as a high-performance C/C++ computational core controlled through a scriptable Tcl shell, with an optional graphical interface layered on top. Engineers run repeatable batch jobs on Linux servers via scripts and open the GUI mainly to inspect waveforms, floorplans, congestion heatmaps, and critical timing paths visually.',
    analogyTitle: 'Autopilot Flight Computer + Glass Cockpit',
    analogyBody:
      'Pilots do not manually flap ailerons with bare hands—they program deterministic flight plans into the flight computer while monitoring visual instruments. In EDA, Tcl scripts drive reproducible batch execution while GUIs provide visual diagnostics.',
    learningObjectives: [
      'Understand the layered architecture of an EDA tool: C++ engine, in-memory DB, Tcl API, and GUI.',
      'Distinguish interactive GUI debugging from automated batch-mode regression execution.',
      'Recognize how unified data models (OpenAccess, NDM) keep schematic, netlist, and layout in sync.',
    ],
    commercialTools: [
      'Synopsys Unified Shell (fc_shell / pt_shell / dc_shell)',
      'Cadence Common UI (Stylus CUI across Genus, Innovus, Tempus)',
      'Siemens Calibre RVE & Questa Visualizer GUI',
    ],
    openSourceTools: [
      'OpenROAD Tcl/Python Shell + OpenROAD GUI',
      'Yosys Interactive Shell + Netlistsvg',
      'GTKWave & Surfer Waveform Viewers',
    ],
    inputsAndOutputs: [
      'Inputs: Setup Tcl scripts, design databases, constraint files, license tokens',
      'Outputs: Checkpointed binary databases, HTML/text QoR reports, interactive GUI views',
    ],
    commandTitle: 'Batch vs. Interactive GUI Launch Pattern in an EDA Shell',
    commandLanguage: 'tcl',
    commandSnippet: `# Standard batch execution with full log capture (reproducible & version-controlled)
# $ innovus -stylus -batch -files scripts/place_opt.tcl -log logs/place_opt.log

# Inside place_opt.tcl: query & inspect the live in-memory design database
read_db checkpoints/floorplan.enc
set_multi_cpu_usage -local_cpu 16
place_opt_design -out_dir reports/place_opt
report_timing -max_paths 20 -path_type full_clock > reports/setup_top20.rpt
write_db checkpoints/placed.enc
# Later open GUI only for visual debug:  innovus -stylus -init checkpoints/placed.enc`,
    coreConcepts: [
      {
        title: 'C++ Core + Tcl Control Layer',
        beginnerExplanation:
          'Heavy calculations (routing millions of wires, solving timing graphs) run in optimized C++, while engineers steer every option using clean Tcl commands.',
        engineeringDepth:
          'Exposing internal design objects (cells, pins, nets, timing paths) as Tcl collections (`get_cells`, `get_timing_paths`) lets engineers write custom DRC waivers, ECO patches, and QoR analyzers.',
        realUsage:
          'Almost every commercial implementation tool shares a standardized SDC/Tcl query vocabulary so engineers can script across stages seamlessly.',
      },
      {
        title: 'Batch Reproducibility vs. GUI Inspection',
        beginnerExplanation:
          'Clicking menus manually is error-prone and impossible to repeat identically across 50 chip blocks. Real tape-outs run 100% scripted in batch mode.',
        engineeringDepth:
          'Checkpointing (`write_db` / `save_block`) lets engineers save binary snapshots after each stage so they can open a GUI on a failing stage without re-running 12 hours of prior work.',
        realUsage:
          'GUIs shine for visual tasks: inspecting routing congestion maps, clock tree skew plots, IR-drop hotspots, and waveform causality traces.',
      },
      {
        title: 'Unified In-Memory Data Models',
        beginnerExplanation:
          'A single design database stores logical connectivity, physical shapes, and timing attributes together so tools do not waste hours parsing text files.',
        engineeringDepth:
          'Standards like OpenAccess (OA) and vendor-native models like Synopsys NDM (New Data Model) store hierarchical instances, pin geometries, and multi-corner timing views in compact binary structures.',
        realUsage:
          'Multi-threaded EDA engines lock-free partition the database across 16–64 CPU cores to slash runtime.',
      },
    ],
    visualTitle: 'Layered Architecture Inside a Modern EDA Engine',
    visualSteps: [
      {
        title: 'Tcl / Python Script Layer',
        caption: 'Deterministic batch scripts configure variables, constraints, and flow stages.',
        highlightNode: 0,
      },
      {
        title: 'Unified In-Memory Database',
        caption: 'Holds netlist hierarchy, cell coordinates, metal shapes, and timing graphs simultaneously.',
        highlightNode: 1,
      },
      {
        title: 'Multi-Threaded C++ Engines',
        caption: 'Parallel solvers execute synthesis, placement, routing, and STA across 16–64 CPU threads.',
        highlightNode: 2,
      },
      {
        title: 'Checkpoints, Reports & GUI',
        caption: 'Outputs binary checkpoints, QoR metrics, and visual heatmaps/waveforms for engineer debug.',
        highlightNode: 3,
      },
    ],
    labKind: 'eda-flow-workbench',
    labTitle: 'EDA Toolchain & Database Explorer',
    keyTerms: [
      { term: 'Batch Mode', meaning: 'Running an EDA tool headlessly from a script without opening a graphical window.' },
      { term: 'Checkpoint', meaning: 'A saved binary database snapshot enabling instant resume or GUI debugging at a specific stage.' },
      { term: 'OpenAccess (OA)', meaning: 'An industry-standard binary database format allowing interoperability across EDA tools.' },
      { term: 'NDM', meaning: 'Synopsys New Data Model unifying logical (.db) and physical (.lef/.gds) library views.' },
      { term: 'QoR', meaning: 'Quality of Results—summary metrics covering WNS, TNS, area, power, congestion, and DRC count.' },
      { term: 'CUI (Common UI)', meaning: 'Unified Tcl command syntax standardized across Cadence Genus, Innovus, and Tempus.' },
    ],
    quiz: [
      {
        question: 'Why do production semiconductor teams execute EDA implementation flows in scripted batch mode instead of clicking GUI menus?',
        options: [
          'EDA tools do not have graphical interfaces',
          'Batch scripts guarantee repeatability, version control, and automated overnight runs on compute farms',
          'GUI mode produces slower transistors',
          'Tcl scripts bypass foundry design rules',
        ],
        correctIndex: 1,
        explanation:
          'Batch scripts ensure every run is deterministic, auditable in Git, and executable in parallel across Linux server farms; GUIs are used primarily for visual debugging.',
      },
      {
        question: 'What is the primary purpose of saving a binary database checkpoint after floorplanning or placement?',
        options: [
          'To delete the original Verilog RTL files',
          'To reload that exact design state quickly for GUI inspection or downstream iterations without re-running earlier stages',
          'To email the chip directly to a wafer foundry',
          'To reduce the number of transistors in the design',
        ],
        correctIndex: 1,
        explanation:
          'Checkpoints preserve full in-memory connectivity, geometry, and timing context so engineers can branch experiments or debug visually in seconds.',
      },
    ],
  },
  {
    id: 'eda-projects-libraries-scripts-databases',
    number: 4,
    code: '04',
    sectionId: 'eda-fundamentals',
    title: 'Understanding EDA Projects, Libraries, Scripts and Databases',
    tagline: 'How PDKs, standard cell libraries, macro IP views, scripts, and run directories stay organized.',
    estimatedMinutes: 11,
    plainEnglishIntro:
      'Before an EDA tool can synthesize a single gate or draw a single wire, it must load the exact "building blocks" of the target semiconductor process. Those building blocks live in foundry PDKs and standard-cell libraries (.lib, .lef, .db, .gds, techfiles) mounted read-only across the project, while engineers maintain clean Git-tracked RTL, constraint scripts, and isolated run databases.',
    analogyTitle: 'LEGO Factory Catalog + Construction Blueprints',
    analogyBody:
      'Imagine designing a huge LEGO city: the official LEGO brick catalog (exact shapes, stud spacing, and strength) is your foundry library and PDK, your assembly instructions are your Tcl flow scripts, and your completed model on the table is the design database.',
    learningObjectives: [
      'Differentiate logical timing libraries (.lib/.db), physical abstracts (.lef), and full mask layouts (.gds).',
      'Explain what a foundry PDK contains (techfile, layer map, SPICE models, DRC/LVS rule decks).',
      'Organize a clean, scalable EDA project directory separating read-only libraries, RTL, scripts, and outputs.',
    ],
    commercialTools: [
      'Synopsys Library Compiler (lc_shell) & Library Manager',
      'Cadence Liberate (Standard Cell Characterization)',
      'Foundry PDKs (TSMC, Samsung, GlobalFoundries, Intel)',
    ],
    openSourceTools: [
      'SkyWater SKY130 & GF180MCU Open PDKs',
      'IHP SG13G2 Open BiCMOS PDK',
      'Open_PDKs & Volare PDK Version Manager',
    ],
    inputsAndOutputs: [
      'Inputs: Foundry PDK, Liberty (.lib), LEF (.lef), Techfile (.tf), Macro IP views, RTL & SDC',
      'Outputs: Compiled NDM/OA reference libraries, versioned run databases, clean handoff packages',
    ],
    commandTitle: 'Standard Chip Project Tree & Library Setup Script',
    commandLanguage: 'tcl',
    commandSnippet: `# Clean project workspace layout
# project_soc/
#   ├── pdk/        (read-only mount: techfiles, SPICE models, DRC/LVS decks)
#   ├── libs/       (read-only: stdcell .lib/.lef/.gds, SRAM macros, IO pads)
#   ├── rtl/        (Git-tracked SystemVerilog source & filelists)
#   ├── cons/       (SDC timing constraints & UPF power intent)
#   ├── scripts/    (Reusable Tcl flow recipes & tool config)
#   └── runs/       (Ephemeral outputs: logs/, reports/, checkpoints/)

# Loading target & link libraries in synthesis/STA
set search_path    [list ./rtl ./cons /proj/libs/n5_stdcell/db]
set target_library [list sc9_svt_ssg_0p67v_125c.db sc9_lvt_ssg_0p67v_125c.db]
set link_library   [concat "*" $target_library sram_256x64_ssg.db]`,
    coreConcepts: [
      {
        title: 'Multi-View Library Representation',
        beginnerExplanation:
          'Every standard cell (like a 2-input NAND gate) has several companion files: one tells the tool how fast it is, one tells its outer shape and pin locations, and one holds its full silicon mask polygons.',
        engineeringDepth:
          'Liberty (.lib / compiled .db) captures NLDM/CCS delay, transition, setup/hold, and power lookup tables across PVT corners; LEF defines abstract PR boundaries and pin metal layers; GDSII holds full transistor polygons for final stream-out.',
        realUsage:
          'Mismatched library versions between synthesis and STA are a classic source of tape-out bugs—teams lock exact PDK/library manifests via checksums.',
      },
      {
        title: 'Process Design Kits (PDKs) & Technology Files',
        beginnerExplanation:
          'A PDK is the foundry rulebook for a specific manufacturing node (e.g., 5nm or 130nm), telling EDA tools how thick each metal layer is and how closely wires can sit without shorting.',
        engineeringDepth:
          'PDKs bundle technology LEF/TF files, TLUPlus/QRC parasitic techfiles, BSIM-CMG transistor models for SPICE, and golden SVRF/Pegasus decks for DRC, LVS, and antenna checks.',
        realUsage:
          'Engineers never edit PDK files directly; they mount versioned PDK releases read-only across all servers.',
      },
      {
        title: 'Target vs. Link Libraries & Macro Integration',
        beginnerExplanation:
          'Tools need to know which gates they are allowed to pick when building new logic (target libraries) versus pre-built blocks like SRAMs or PLLs that they should only connect to (link libraries).',
        engineeringDepth:
          'Multi-Vt libraries (ULVT, LVT, SVT, HVT) let synthesis pick fast-but-leaky cells only on critical timing paths while using low-leakage cells everywhere else.',
        realUsage:
          'Hard IP macros ship with a complete delivery kit: .v behavioral model, .lib timing views, .lef physical abstract, .gds layout, and .cdl LVS netlist.',
      },
    ],
    visualTitle: 'How Libraries, PDKs & Scripts Feed an EDA Project',
    visualSteps: [
      {
        title: 'Foundry PDK & Techfiles',
        caption: 'Defines metal stack, via rules, parasitic RC models, and sign-off DRC/LVS rule decks.',
        highlightNode: 0,
      },
      {
        title: 'Standard Cell & Macro Libraries',
        caption: 'Supplies timing/power (.lib), physical abstracts (.lef), and mask layouts (.gds).',
        highlightNode: 1,
      },
      {
        title: 'RTL, Constraints & Tcl Scripts',
        caption: 'Git-controlled design source, SDC clocks, UPF power intent, and flow recipes.',
        highlightNode: 2,
      },
      {
        title: 'Versioned Run Databases',
        caption: 'Produces isolated checkpoints, QoR dashboards, and clean stage-to-stage handoffs.',
        highlightNode: 3,
      },
    ],
    labKind: 'eda-flow-workbench',
    labTitle: 'EDA Toolchain & Database Explorer',
    keyTerms: [
      { term: 'Liberty (.lib)', meaning: 'Industry-standard file describing cell timing delays, power consumption, and pin capacitances.' },
      { term: 'LEF', meaning: 'Library Exchange Format giving abstract cell outlines, pin geometries, and routing blockages.' },
      { term: 'Techfile (.tf)', meaning: 'Foundry definition of metal layers, routing pitches, preferred directions, and via rules.' },
      { term: 'Multi-Vt', meaning: 'Using cells with multiple threshold voltages (LVT/SVT/HVT) to trade speed against leakage power.' },
      { term: 'Hard Macro', meaning: 'Pre-implemented IP block (SRAM, PHY, PLL) dropped into a floorplan as a fixed black-box geometry.' },
      { term: 'PVT Corner', meaning: 'Specific Process, Voltage, and Temperature operating condition used to verify worst-case timing.' },
    ],
    quiz: [
      {
        question: 'Which pair of library files provides timing/power behavior versus abstract physical pin geometry for place-and-route?',
        options: [
          'Verilog (.v) and Makefile',
          'Liberty (.lib) for timing/power and LEF (.lef) for physical abstracts',
          'GDSII (.gds) for RTL and SDC (.sdc) for transistor doping',
          'SPEF (.spef) for schematics and PDF for routing',
        ],
        correctIndex: 1,
        explanation:
          'Liberty (.lib/.db) captures cell delay and power tables across PVT corners, while LEF (.lef) provides cell sizes, pin shapes, and metal obstructions.',
      },
      {
        question: 'Why do synthesis tools distinguish between `target_library` and `link_library`?',
        options: [
          'Target libraries are only for analog circuits',
          'Target libraries define standard cells synthesis may map new logic onto, while link libraries also include pre-instantiated macros like SRAMs',
          'Link libraries are used solely for Git version control',
          'Target libraries store wafer test results',
        ],
        correctIndex: 1,
        explanation:
          'Synthesis chooses gates from `target_library` to implement RTL logic, while `link_library` resolves references to all cells plus pre-built macros such as SRAMs and IOs.',
      },
    ],
  },
  {
    id: 'rtl-design-code-dev-tools',
    number: 5,
    code: '05',
    sectionId: 'front-end-tools',
    title: 'RTL Design and Code Development Tools',
    tagline: 'Specialized hardware IDEs, language servers, register generators, and IP packagers for clean RTL.',
    estimatedMinutes: 10,
    plainEnglishIntro:
      'Writing tens of thousands of lines of SystemVerilog or VHDL across multi-engineer teams takes much more than a plain text editor. RTL developers use hardware-aware IDEs, SystemVerilog Language Server Protocol (LSP) engines, automated register-map generators, schematic visualizers, and IP-XACT assemblers to catch syntax typos, port-width mismatches, and connectivity bugs as they type.',
    analogyTitle: 'Spellcheck + Structural Blueprint Auto-Drafter',
    analogyBody:
      'Just as modern software developers rely on autocomplete and type checkers to avoid wiring bugs, RTL designers rely on hardware IDEs that live-check bit-widths, auto-wire module hierarchies, and render instant schematic previews of every `always_ff` block.',
    learningObjectives: [
      'Use hardware-aware IDEs and LSP servers for real-time SystemVerilog/VHDL navigation and refactoring.',
      'Understand how register generators (SystemRDL / IP-XACT) keep RTL, UVM, firmware headers, and docs synchronized.',
      'Leverage RTL schematic explorers and auto-connect utilities to avoid manual top-level wiring errors.',
    ],
    commercialTools: [
      'AMIQ DVT Eclipse & DVT IDE for VS Code',
      'Sigasi Visual HDL',
      'Synopsys coreAssembler & Agnisys IDesignSpec',
    ],
    openSourceTools: [
      'VS Code + Verible / slang / svls LSP',
      'PeakRDL (SystemRDL Register Generator)',
      'Emacs Verilog-Mode (AUTOINST / AUTOWIRE) & TerosHDL',
    ],
    inputsAndOutputs: [
      'Inputs: SystemVerilog/VHDL source, filelists (.f), SystemRDL/IP-XACT specs',
      'Outputs: Clean formatted RTL, auto-generated CSR blocks, C headers, UVM RAL models, RTL schematics',
    ],
    commandTitle: 'Generating Synchronized CSR RTL, UVM RAL & C Headers with PeakRDL',
    commandLanguage: 'bash',
    commandSnippet: `# Single source of truth: compile SystemRDL register spec into RTL + UVM + C + HTML docs
$ peakrdl regblock  specs/uart_csr.rdl -o rtl/generated/
$ peakrdl uvm       specs/uart_csr.rdl -o dv/ral/uart_ral_pkg.sv
$ peakrdl c-header  specs/uart_csr.rdl -o fw/include/uart_regs.h
$ peakrdl html      specs/uart_csr.rdl -o docs/uart_regs/

# Real-time SystemVerilog syntax & style formatting via Verible
$ verible-verilog-format --inplace rtl/uart_tx.sv`,
    coreConcepts: [
      {
        title: 'Hardware-Aware IDEs & Language Servers',
        beginnerExplanation:
          'Standard text editors do not understand hardware hierarchies, macros, or `ifdef` branches. Hardware IDEs compile your filelist in the background so you can jump from any signal to its driver or load instantly.',
        engineeringDepth:
          'Modern SystemVerilog parsers (like `slang`, Verible, or DVT) resolve parameterized modules, packages, interfaces, and UVM macros to flag width truncation, undeclared nets, and dead code in real time.',
        realUsage:
          'Clicking "Show Schematic" or "Trace Driver" inside DVT or Sigasi reveals unintended latches or feedback loops minutes after writing code.',
      },
      {
        title: 'Single-Source-of-Truth Register & IP Generators',
        beginnerExplanation:
          'A single SoC can have 50,000 control and status registers (CSRs). Typing register decoders by hand guarantees mismatches between RTL, software drivers, and user manuals.',
        engineeringDepth:
          'Register compilers read SystemRDL or IP-XACT XML and emit synthesizable AXI/APB register blocks, UVM Register Abstraction Layer (RAL) models, C firmware headers, and HTML tables simultaneously.',
        realUsage:
          'Top-level SoC integration tools wire hundreds of IP blocks and buses automatically from IP-XACT XML manifests.',
      },
      {
        title: 'Auto-Instantiation & Style Formatters',
        beginnerExplanation:
          'Connecting a module with 300 ports by hand is tedious and error-prone. Tools like Emacs Verilog-Mode (`/*AUTOINST*/`) and formatter suites automate port hookups and style consistency.',
        engineeringDepth:
          'Integrating formatters (`verible-verilog-format`) and pre-commit hooks into Git prevents noisy diffs and enforces team-wide naming conventions.',
        realUsage:
          'Clean, standardized RTL reduces downstream lint warnings and makes peer code reviews twice as fast.',
      },
    ],
    visualTitle: 'Modern RTL Authoring & Generation Pipeline',
    visualSteps: [
      {
        title: 'Spec & Register Input',
        caption: 'Authors define CSR maps in SystemRDL / IP-XACT alongside microarchitecture specs.',
        highlightNode: 0,
      },
      {
        title: 'Hardware IDE & LSP Analysis',
        caption: 'Live compiler resolves filelists, parameters, and port widths as engineers type.',
        highlightNode: 1,
      },
      {
        title: 'Auto-Generation & Formatting',
        caption: 'Emits synchronized CSR RTL, UVM RAL, C headers, and clean formatted SystemVerilog.',
        highlightNode: 2,
      },
      {
        title: 'Git Commit & CI Trigger',
        caption: 'Clean RTL enters version control, triggering automated lint and smoke simulations.',
        highlightNode: 3,
      },
    ],
    labKind: 'frontend-debug-lab',
    labTitle: 'Front-End Verification & Bug-Catcher Lab',
    keyTerms: [
      { term: 'LSP', meaning: 'Language Server Protocol providing live symbol jump, diagnostics, and autocomplete inside IDEs.' },
      { term: 'SystemRDL', meaning: 'IEEE standard language for specifying hardware control and status registers (CSRs).' },
      { term: 'IP-XACT', meaning: 'IEEE 1685 XML standard describing IP interfaces, buses, and memory maps for automated SoC assembly.' },
      { term: 'Filelist (.f)', meaning: 'Manifest listing RTL files, include directories (+incdir+), and compile-time macros (+define+).' },
      { term: 'CSR', meaning: 'Control and Status Register accessed by software over APB/AXI to configure hardware blocks.' },
      { term: 'RAL', meaning: 'UVM Register Abstraction Layer modeling hardware registers for automated bus verification.' },
    ],
    quiz: [
      {
        question: 'Why do semiconductor teams use SystemRDL or IP-XACT generators for Control and Status Registers (CSRs)?',
        options: [
          'To avoid writing any clock constraints',
          'To generate RTL, UVM register models, C firmware headers, and documentation from one consistent source',
          'To replace the need for logic synthesis',
          'To compress GDSII files before tape-out',
        ],
        correctIndex: 1,
        explanation:
          'A single register specification eliminates manual copy-paste mismatches between hardware RTL, verification models, firmware drivers, and user documentation.',
      },
      {
        question: 'What advantage does a hardware-aware IDE (like DVT, Sigasi, or VS Code + slang LSP) offer over a plain text editor?',
        options: [
          'It fabricates test silicon automatically',
          'It compiles filelists in the background to trace drivers/loads, check bit widths, and visualize hierarchy in real time',
          'It removes the need for simulation testbenches',
          'It automatically generates SPICE transistor models',
        ],
        correctIndex: 1,
        explanation:
          'Hardware IDEs parse SystemVerilog/VHDL hierarchy and parameters live, catching mismatches and enabling instant signal tracing while coding.',
      },
    ],
  },
  {
    id: 'rtl-simulation-debugging-tools',
    number: 6,
    code: '06',
    sectionId: 'front-end-tools',
    title: 'RTL Simulation and Debugging Tools',
    tagline: 'Event-driven simulators, compiled-code acceleration, FSDB/VCD waveforms, and root-cause debuggers.',
    estimatedMinutes: 12,
    plainEnglishIntro:
      'RTL simulation tools execute your hardware description in software time so you can observe every bit transition cycle by cycle before building physical gates. Paired with dedicated waveform debuggers, simulators let engineers trace an incorrect output backward through logic cones, examine X-propagation hazards, and verify both RTL and post-synthesis gate-level netlists.',
    analogyTitle: 'High-Speed Slow-Motion Flight Recorder',
    analogyBody:
      'Think of an RTL simulator as a virtual test track that runs your chip in software, while the waveform debugger is a million-frames-per-second slow-motion camera letting you rewind to the exact nanosecond a signal went wrong.',
    learningObjectives: [
      'Distinguish event-driven 4-state simulators (VCS, Xcelium, Questa) from cycle-accurate 2-state simulators (Verilator).',
      'Understand the compile → elaborate → simulate → waveform-debug workflow.',
      'Use waveform databases (FSDB, SHM, VCD, FST) and schematic/driver tracing to isolate bugs rapidly.',
    ],
    commercialTools: [
      'Synopsys VCS & Verdi Automated Debug System',
      'Cadence Xcelium & SimVision / Indago',
      'Siemens QuestaSim & Visualizer',
    ],
    openSourceTools: [
      'Verilator (Ultra-fast C++ cycle-accurate simulator)',
      'Icarus Verilog & GHDL (VHDL simulator)',
      'GTKWave & Surfer (Open-source waveform viewers)',
    ],
    inputsAndOutputs: [
      'Inputs: RTL (.sv/.v/.vhd), testbench, compile filelist (.f), random seeds, SDF (for GLS)',
      'Outputs: Simulation pass/fail logs, waveform dumps (.fsdb/.vcd/.fst), code coverage DB',
    ],
    commandTitle: 'Three-Step Compile, Elaborate & Simulate Flow (VCS + Verdi)',
    commandLanguage: 'bash',
    commandSnippet: `# 1. Compile SystemVerilog RTL & testbench with debug access enabled
$ vlogan -full64 -sverilog +incdir+./rtl -f rtl.f tb/fifo_tb.sv

# 2. Elaborate design hierarchy & link Verdi FSDB waveform dumper
$ vcs -full64 -debug_access+all -kdb -lca tb_top -o simv

# 3. Run simulation with a specific random seed & dump waveforms
$ ./simv +ntb_random_seed=42 +fsdb+autoflush -l sim_seed42.log

# 4. Launch waveform & schematic root-cause debugger
$ verdi -dbdir simv.daidir -ssf waves.fsdb &`,
    coreConcepts: [
      {
        title: 'Event-Driven 4-State vs. Cycle-Accurate 2-State',
        beginnerExplanation:
          'Hardware wires can be 0, 1, X (unknown), or Z (high-impedance). Full event-driven simulators track all four states and sub-cycle timing, while 2-state simulators like Verilator run 10x–50x faster by compiling RTL into native C++.',
        engineeringDepth:
          'IEEE 1800 event regions (Active, Inactive, NBA, Observed, Reactive) prevent race conditions between RTL and testbenches; X-propagation options (`-xprop`) reveal optimistic RTL `if/else` bugs that hide uninitialized registers.',
        realUsage:
          'Teams use Verilator for rapid software-driven bring-up and commercial 4-state simulators for UVM sign-off and SDF-annotated gate-level simulation (GLS).',
      },
      {
        title: 'Waveform Databases & Performance Trade-offs',
        beginnerExplanation:
          'Dumping every signal in a million-gate chip slows simulation dramatically and eats gigabytes of disk. Engineers disable dumps during overnight regressions and re-run only failing seeds with waveforms turned on.',
        engineeringDepth:
          'Binary compressed formats like FSDB (Verdi), SHM (Cadence), and FST (open-source) are 10x–30x smaller and much faster to load than plain-text ASCII VCD files.',
        realUsage:
          'Modern debuggers link waveforms directly to RTL source and schematic views so double-clicking a glitch jumps straight to the driving line of code.',
      },
      {
        title: 'Interactive Root-Cause Debugging',
        beginnerExplanation:
          'Debugging a failure is detective work: you start at the mismatched output bit and trace backward through time and logic until you find the first faulty cycle.',
        engineeringDepth:
          'Temporal Flow View (TFV) in Verdi and Indago automatically walks backward across clock cycles through fan-in cones to highlight the exact cycle and condition that injected an X or wrong value.',
        realUsage:
          'Engineers often spend 50%+ of verification time debugging—mastering waveform tracers saves weeks per project.',
      },
    ],
    visualTitle: 'RTL Simulation & Waveform Debug Cycle',
    visualSteps: [
      {
        title: 'Compile & Elaborate',
        caption: 'Parses RTL + testbench into a native compiled executable (`simv`) and design KDB.',
        highlightNode: 0,
      },
      {
        title: 'Event Queue Execution',
        caption: 'Advances simulated time through Active, NBA, and Observed scheduling regions.',
        highlightNode: 1,
      },
      {
        title: 'Waveform & Log Capture',
        caption: 'Writes pass/fail logs, coverage databases, and compressed FSDB/FST waveform traces.',
        highlightNode: 2,
      },
      {
        title: 'Root-Cause Trace & Fix',
        caption: 'Debugger cross-probes waveform transitions back to RTL lines and schematic drivers.',
        highlightNode: 3,
      },
    ],
    labKind: 'frontend-debug-lab',
    labTitle: 'Front-End Verification & Bug-Catcher Lab',
    keyTerms: [
      { term: 'Event-Driven Simulation', meaning: 'Simulator evaluates logic blocks only when an input signal changes value.' },
      { term: '4-State Logic', meaning: 'Signal values 0, 1, X (unknown/uninitialized), and Z (tri-state/floating).' },
      { term: 'FSDB / FST', meaning: 'Fast compressed binary waveform formats preferred over bulky text VCD files.' },
      { term: 'Elaboration', meaning: 'Resolving module parameters, hierarchy instances, and port connections before running simulation.' },
      { term: 'GLS', meaning: 'Gate-Level Simulation running the post-synthesis or post-route netlist with real SDF timing delays.' },
      { term: 'X-Propagation', meaning: 'Checking whether uninitialized X values realistically spread instead of being masked by RTL conditionals.' },
    ],
    quiz: [
      {
        question: 'Why do verification teams usually turn waveform dumping OFF during massive overnight regressions and turn it ON only for failing seeds?',
        options: [
          'Waveforms only work during daytime hours',
          'Dumping every signal slows simulation speed and consumes huge disk space',
          'Simulators cannot log errors if waveforms are enabled',
          'Waveforms disable SystemVerilog assertions',
        ],
        correctIndex: 1,
        explanation:
          'Recording millions of signal transitions incurs heavy I/O overhead; teams run fast dump-free regressions and reproduce only failing seeds with FSDB/FST enabled.',
      },
      {
        question: 'What is the main trade-off between Verilator (2-state cycle-accurate) and VCS/Xcelium/Questa (4-state event-driven)?',
        options: [
          'Verilator cannot run on Linux',
          'Verilator runs extremely fast for digital functional execution, while 4-state simulators model X/Z states, full UVM, and SDF gate timing',
          'Event-driven simulators do not support SystemVerilog',
          'Verilator is only for analog SPICE circuits',
        ],
        correctIndex: 1,
        explanation:
          'Verilator compiles synthesizable RTL into blazing-fast C++ (2-state), whereas commercial 4-state simulators cover full UVM, X-propagation, and SDF-annotated GLS.',
      },
    ],
  },
  {
    id: 'functional-verification-uvm-tools',
    number: 7,
    code: '07',
    sectionId: 'front-end-tools',
    title: 'Functional Verification and UVM Tools',
    tagline: 'Constrained-random solvers, UVM class debuggers, coverage closure managers, and regression cockpits.',
    estimatedMinutes: 12,
    plainEnglishIntro:
      'Running a handful of hand-written directed tests can never cover the trillions of corner cases inside a modern processor or bus fabric. Functional verification tools combine constrained-random stimulus solvers, Universal Verification Methodology (UVM) debuggers, assertion monitors, and Verification Planning & Management (vPlan) dashboards to prove every line of spec has been thoroughly exercised.',
    analogyTitle: 'Automated Crash-Test Fleet + Flight Safety Checklist',
    analogyBody:
      'Instead of driving a prototype car around one smooth oval track, verification tools unleash thousands of randomized drivers over ice, potholes, and emergency braking scenarios—then check off every safety requirement on a master coverage dashboard.',
    learningObjectives: [
      'Understand how constraint solvers, UVM phase debuggers, and scoreboards work inside verification tools.',
      'Measure verification completeness using Code Coverage, Functional Coverage, and Assertion Coverage.',
      'Track regression health and bug triage across thousands of random seeds using verification management platforms.',
    ],
    commercialTools: [
      'Synopsys VCS + Verdi UVM Debug + VC Execution Manager (vManager equivalent)',
      'Cadence Xcelium + Verisium Manager (vManager) + Indago',
      'Siemens Questa Verification IQ & Visualizer',
    ],
    openSourceTools: [
      'cocotb (Python-based coroutine verification framework)',
      'Verilator + SystemVerilog Coverage + pyuvm',
      'VUnit & FuseSoC (Open regression runners)',
    ],
    inputsAndOutputs: [
      'Inputs: UVM testbench, sequences, verification plan (.vplan), VIPs (AXI/PCIe/USB), regression seeds',
      'Outputs: Merged UCDB/VDB coverage databases, triage failure buckets, verification sign-off reports',
    ],
    commandTitle: 'Running Coverage-Enabled UVM Regression & Merging Databases',
    commandLanguage: 'bash',
    commandSnippet: `# Run UVM test with constrained-random seed & full code + functional coverage
$ ./simv +UVM_TESTNAME=axi_burst_stress_test \
         +UVM_VERBOSITY=UVM_MEDIUM \
         +ntb_random_seed=1087 \
         -cm line+cond+fsm+tgl+branch+assert \
         -cm_dir cov/axi_stress_1087.vdb

# Merge 500 regression runs into one unified coverage database & generate report
$ urg -dir cov/*.vdb -dbname cov/merged_all.vdb -report cov_html_report/`,
    coreConcepts: [
      {
        title: 'Constrained-Random Solvers & VIPs',
        beginnerExplanation:
          'Rather than hardcoding every test packet, engineers write rules ("packet length between 1 and 64 bytes, valid address aligned to 4B") and the EDA constraint solver automatically invents thousands of legal—and sneaky boundary—scenarios.',
        engineeringDepth:
          'Commercial Verification IP (VIP) for AXI, PCIe, DDR, and USB provides pre-verified UVM agents, protocol checkers, and coverage collectors right out of the box.',
        realUsage:
          'Every regression test runs with a unique random seed; any failing seed is deterministically reproducible for debugging.',
      },
      {
        title: 'Coverage Closure (Code + Functional + Assertions)',
        beginnerExplanation:
          'Passing 10,000 tests means nothing if none of them ever triggered the FIFO-full error condition. Coverage tools track both which RTL lines executed and which specification features occurred.',
        engineeringDepth:
          'Tools merge Code Coverage (line, branch, toggle, FSM), Functional Coverage (`covergroup` bins & cross coverage), and SVA coverage into a Verification Plan (vPlan) linked back to architecture requirements.',
        realUsage:
          'Tape-out sign-off typically requires >98–100% functional coverage and reviewed waivers for every unreachable code line.',
      },
      {
        title: 'Regression Management & AI Triage',
        beginnerExplanation:
          'When 400 overnight tests fail due to one RTL bug, engineers cannot manually inspect 400 logs. Verification management tools cluster failures by signature so teams fix root causes in minutes.',
        engineeringDepth:
          'Platforms like Verisium Manager and Questa Verification IQ launch distributed farm jobs, bucket error signatures, rank tests by incremental coverage gain, and track bug burn-down.',
        realUsage:
          'Coverage ranking trims bloated 12-hour regressions down to lean 2-hour regressions without losing coverage.',
      },
    ],
    visualTitle: 'Metric-Driven Verification & Coverage Closure Loop',
    visualSteps: [
      {
        title: 'Verification Plan (vPlan)',
        caption: 'Captures every architectural requirement, corner case, and protocol scenario.',
        highlightNode: 0,
      },
      {
        title: 'Constrained-Random UVM Farm',
        caption: 'Constraint solver launches hundreds of seeded UVM tests and protocol VIPs in parallel.',
        highlightNode: 1,
      },
      {
        title: 'Coverage Merge & Ranking',
        caption: 'Combines code, functional, and assertion databases to spotlight untested holes.',
        highlightNode: 2,
      },
      {
        title: 'Triage & Closure Sign-Off',
        caption: 'Buckets failures, guides targeted constraints, and certifies 100% spec coverage.',
        highlightNode: 3,
      },
    ],
    labKind: 'frontend-debug-lab',
    labTitle: 'Front-End Verification & Bug-Catcher Lab',
    keyTerms: [
      { term: 'Constraint Solver', meaning: 'Mathematical engine inside simulators generating legal random transactions from SystemVerilog constraints.' },
      { term: 'VIP', meaning: 'Verification IP—pre-built UVM agents and protocol checkers for standards like AXI, PCIe, or Ethernet.' },
      { term: 'Functional Coverage', meaning: 'User-defined `covergroup` metrics tracking whether every intended spec feature actually occurred.' },
      { term: 'Code Coverage', meaning: 'Automated simulator metric measuring executed RTL lines, branches, conditions, toggles, and FSM states.' },
      { term: 'vPlan', meaning: 'Executable verification plan mapping spec items directly to coverage metrics and tests.' },
      { term: 'Failure Bucketing', meaning: 'Automatically grouping hundreds of simulation failures sharing the same root-cause error signature.' },
    ],
    quiz: [
      {
        question: 'If a chip achieves 100% Code Coverage, why is Functional Coverage still required before tape-out?',
        options: [
          'Code coverage ignores clock signals',
          'Code coverage only proves existing RTL lines ran—it cannot tell if a required specification feature was never coded or a cross-scenario never occurred',
          'Functional coverage runs faster than synthesis',
          'Code coverage only applies to VHDL designs',
        ],
        correctIndex: 1,
        explanation:
          'You can execute 100% of written code and still miss an unimplemented spec feature or a subtle interaction between two blocks; functional coverage measures spec completeness.',
      },
      {
        question: 'How do verification management platforms speed up debugging after an overnight regression fails on 200 seeds?',
        options: [
          'By deleting failing logs automatically',
          'By clustering failures into root-cause error signature buckets and ranking tests by coverage contribution',
          'By disabling assertions on failing tests',
          'By converting UVM into SPICE netlists',
        ],
        correctIndex: 1,
        explanation:
          'Failure bucketing collapses hundreds of duplicate failures caused by a single bug into one triage item so engineers diagnose root causes immediately.',
      },
    ],
  },
  {
    id: 'formal-verification-equivalence-tools',
    number: 8,
    code: '08',
    sectionId: 'front-end-tools',
    title: 'Formal Verification and Equivalence Checking Tools',
    tagline: 'Proving bug absence mathematically with model checkers and certifying RTL-to-Gate equivalence.',
    estimatedMinutes: 12,
    plainEnglishIntro:
      'Simulation tests sample inputs one by one, but Formal Verification uses mathematical solvers to explore EVERY possible input combination simultaneously. Formal tools fall into two powerhouse families: Formal Property Verification (FPV), which proves SystemVerilog Assertions (SVA) and finds deep deadlock/security bugs without writing testbenches, and Logic Equivalence Checking (LEC), which proves that synthesis and P&R never broke your RTL logic.',
    analogyTitle: 'Algebraic Proof vs. Plugging In Numbers',
    analogyBody:
      'Simulation checks `a + b = b + a` by plugging in 10,000 random pairs of numbers. Formal verification proves the identity holds for ALL possible numbers—or hands you the exact counterexample waveform that breaks it.',
    learningObjectives: [
      'Distinguish Formal Property Verification (FPV) from Logic Equivalence Checking (LEC).',
      'Read formal verification verdicts: Proven, Counterexample (CEX), and Bounded Proof.',
      'Explain why LEC is mandatory after logic synthesis, DFT scan insertion, and physical optimization.',
    ],
    commercialTools: [
      'Cadence Jasper (JasperGold) & Conformal LEC',
      'Synopsys VC Formal & Formality',
      'Siemens Questa Formal & SLEC',
    ],
    openSourceTools: [
      'SymbiYosys (sby) with Z3 / Bitwuzla / ABC solvers',
      'Yosys `equiv_simple` / EQY (Equivalence Checking)',
      'Z3 SMT Solver (Underlying mathematical engine)',
    ],
    inputsAndOutputs: [
      'Inputs: RTL + SVA properties (FPV), OR Golden RTL + Revised Gate Netlist + SVF guidance (LEC)',
      'Outputs: Mathematical proofs, shortest counterexample waveforms (CEX), non-equivalent compare points',
    ],
    commandTitle: 'Formal Property Proof (Jasper) & RTL-to-Gate LEC (Formality)',
    commandLanguage: 'tcl',
    commandSnippet: `# --- Part A: Formal Property Verification (SVA proof) ---
analyze -sv12 rtl/arbiter.sv props/arbiter_sva.sv
elaborate -top arbiter
clock clk; reset !rst_n
prove -all                ;# Returns PROVEN or shortest CEX waveform

# --- Part B: Logic Equivalence Checking (Golden RTL vs Post-Synth Netlist) ---
set_svf synth/default.svf ;# Synthesis guidance (ungrouping, retiming)
read_verilog -r rtl/arbiter.sv        ;# Reference (Golden)
read_verilog -i synth/arbiter_net.v   ;# Implementation (Revised)
match                     ;# Pair every flip-flop & output compare point
verify                    ;# Mathematical SAT proof -> SUCCEEDED / FAILED`,
    coreConcepts: [
      {
        title: 'Formal Property Verification (FPV) & Counterexamples',
        beginnerExplanation:
          'You write rules (assertions) such as "two bus masters must never get grant at the same cycle" and "every request eventually receives an ack." The formal engine tries every conceivable sequence to break your rule.',
        engineeringDepth:
          'Formal engines convert RTL into state-transition formulas solved by SAT, SMT, BDD, and k-induction engines. If a bug exists, the tool emits the mathematically shortest Counterexample (CEX) trace.',
        realUsage:
          'FPV excels on arbiters, FIFOs, cache coherency protocols, deadlocks, X-propagation, and security isolation paths.',
      },
      {
        title: 'Logic Equivalence Checking (LEC)',
        beginnerExplanation:
          'Logic synthesis and place-and-route rewrite millions of gates to meet speed and area goals. LEC compares the Golden RTL against the transformed gate netlist to prove both compute identical outputs on every clock edge.',
        engineeringDepth:
          'LEC partitions the chip into combinational cones between state-holding compare points (flip-flops and primary outputs) and proves boolean equivalence cone by cone—completing in minutes instead of weeks of gate simulation.',
        realUsage:
          'No modern chip tapes out without a clean 100% passing LEC sign-off from RTL → Post-Synth → Post-DFT → Post-P&R.',
      },
      {
        title: 'Formal Apps & State-Space Complexity',
        beginnerExplanation:
          'Formal proofs can hit "state-space explosion" on huge multipliers or deep pipelines. Specialized Formal Apps solve focused problems automatically without requiring engineers to write complex SVA.',
        engineeringDepth:
          'Out-of-the-box Formal Apps handle Connectivity Checking, Register Verification (CSR), Deadlock/Livelock (FSV), Reset/X-Prop, and Sequential Equivalence Checking (SEC) for clock-gating and retiming.',
        realUsage:
          'Using SVF guidance files lets LEC handle aggressive synthesis transforms like register retiming and FSM re-encoding smoothly.',
      },
    ],
    visualTitle: 'How Formal Engines Prove Properties & Netlist Equivalence',
    visualSteps: [
      {
        title: 'Model & Property / Golden Input',
        caption: 'Translates RTL + SVA (or Golden RTL vs Revised Netlist) into mathematical logic cones.',
        highlightNode: 0,
      },
      {
        title: 'SAT / SMT Solver Engines',
        caption: 'Parallel proof engines exhaustively search all reachable states without test vectors.',
        highlightNode: 1,
      },
      {
        title: 'Verdict Classification',
        caption: 'Marks each property or compare point as Proven, Bounded, or Failing Counterexample.',
        highlightNode: 2,
      },
      {
        title: 'CEX Trace or Sign-Off Proof',
        caption: 'Generates shortest bug waveform for instant fix, or certifies 100% equivalence.',
        highlightNode: 3,
      },
    ],
    labKind: 'frontend-debug-lab',
    labTitle: 'Front-End Verification & Bug-Catcher Lab',
    keyTerms: [
      { term: 'FPV', meaning: 'Formal Property Verification—mathematically proving SystemVerilog Assertions across all input sequences.' },
      { term: 'LEC', meaning: 'Logic Equivalence Checking—proving a synthesized or routed gate netlist matches the golden RTL.' },
      { term: 'CEX', meaning: 'Counterexample—the shortest exact waveform trace demonstrating how a formal property can fail.' },
      { term: 'Compare Point', meaning: 'A flip-flop, latch, or primary output whose logic cone is matched and proved by LEC.' },
      { term: 'SVF Guidance', meaning: 'Automated Setup Verification File emitted by synthesis so LEC tracks renamed or retimed registers.' },
      { term: 'SAT / SMT Solver', meaning: 'Boolean satisfiability mathematical engines powering modern formal verification tools.' },
    ],
    quiz: [
      {
        question: 'What is the primary job of a Logic Equivalence Checking (LEC) tool such as Conformal or Formality?',
        options: [
          'To measure routing congestion on Metal 5',
          'To mathematically prove that a post-synthesis or post-route gate netlist is functionally identical to the golden RTL',
          'To generate constrained-random UVM packets',
          'To extract wire capacitance from GDSII',
        ],
        correctIndex: 1,
        explanation:
          'LEC proves that synthesis, DFT insertion, and physical optimizations never altered the chip’s logical behavior compared to the golden RTL.',
      },
      {
        question: 'When a Formal Property Verification (FPV) tool finds a violation of an SVA assertion, what does it output?',
        options: [
          'A random guess of which file might be wrong',
          'The shortest concrete Counterexample (CEX) waveform showing the exact input sequence that broke the rule',
          'A synthesized standard cell library',
          'A spice transient plot',
        ],
        correctIndex: 1,
        explanation:
          'Formal engines return a deterministic Counterexample (CEX) trace, making root-cause debugging dramatically faster than hunting through long simulation runs.',
      },
    ],
  },
  {
    id: 'lint-cdc-rdc-analysis-tools',
    number: 9,
    code: '09',
    sectionId: 'front-end-tools',
    title: 'Lint, CDC and RDC Analysis Tools',
    tagline: 'Static RTL analyzers that catch synthesis hazards, metastability bugs, and reset glitches before simulation.',
    estimatedMinutes: 11,
    plainEnglishIntro:
      'Some of the deadliest silicon bugs never show up in standard RTL simulation—such as inferred latches, simulation-vs-synthesis mismatches, or metastability when a signal crosses between two asynchronous clocks or reset domains. Static sign-off tools for Lint, Clock Domain Crossing (CDC), and Reset Domain Crossing (RDC) analyze RTL structure directly and catch these silent silicon killers early.',
    analogyTitle: 'Electrical Building Code Inspector',
    analogyBody:
      'A house might look fine when you flip one light switch, yet hide ungrounded wires behind the drywall that cause a fire months later. Lint, CDC, and RDC tools act like X-ray code inspectors scanning every wire before the concrete is poured.',
    learningObjectives: [
      'Identify classic RTL bugs caught by Lint tools (inferred latches, width mismatches, multi-driven nets, blocking/non-blocking mixups).',
      'Explain how CDC tools verify 2-FF synchronizers, Gray-coded async FIFOs, and reconvergence hazards.',
      'Understand why Reset Domain Crossing (RDC) analysis is critical in multi-power-domain SoCs.',
    ],
    commercialTools: [
      'Synopsys VC SpyGlass (Lint, CDC, RDC)',
      'Siemens Questa Lint, Questa CDC & Questa RDC',
      'Cadence Jasper Superlint & Jasper CDC',
    ],
    openSourceTools: [
      'Verilator `--lint-only -Wall`',
      'Verible SystemVerilog Linter',
      'Yosys structural & latch check passes',
    ],
    inputsAndOutputs: [
      'Inputs: RTL source, SGDC / SDC clock & reset definitions, team waiver files',
      'Outputs: Categorized error/warning reports, structural crossing schematics, signed-off waiver logs',
    ],
    commandTitle: 'Running Static Lint & CDC Sign-Off Checks (SpyGlass / Verilator)',
    commandLanguage: 'tcl',
    commandSnippet: `# Fast developer pre-commit lint check with Verilator
# $ verilator --lint-only -Wall -Werror-LATCH -f rtl.f --top-module dma_ctrl

# Commercial CDC & RDC sign-off flow (VC SpyGlass Tcl)
read_file -type verilog -f rtl.f
read_file -type sgdc cons/clocks_resets.sgdc  ;# Define async clock & reset groups
set_goal cdc/cdc_verify_struct                ;# Check 2-FF syncs & combo before sync
run_goal
set_goal rdc/rdc_verify_struct                ;# Check async reset domain crossings
run_goal
report_summary -file reports/cdc_rdc_signoff.rpt`,
    coreConcepts: [
      {
        title: 'RTL Lint: Enforcing Synthesizable Hygiene',
        beginnerExplanation:
          'Just because Verilog compiles in a simulator does not mean it builds safe hardware. Lint tools flag dangerous constructs like missing `else` branches (unintended latches), mismatched bit widths, and uninitialized loops.',
        engineeringDepth:
          'Lint rule packs (STARC, Reuse Methodology Manual, company-custom policies) enforce simulation-synthesis equivalence, preventing `full_case`/`parallel_case` traps and combinational loops.',
        realUsage:
          'Teams gate Git pull requests on zero-error Lint checks so low-level coding bugs never enter the main branch.',
      },
      {
        title: 'Clock Domain Crossing (CDC) & Metastability',
        beginnerExplanation:
          'When a signal jumps from Clock A (e.g., 500 MHz) to an unrelated Clock B (e.g., 133 MHz), the receiving flip-flop can sample mid-transition and enter an unstable half-way state called metastability.',
        engineeringDepth:
          'CDC tools trace every cross-domain path, verifying proper 2-stage flip-flop synchronizers for single bits, zero combinational glitch logic before a synchronizer, Gray-coded pointers for async FIFOs, and no multi-bit reconvergence skew.',
        realUsage:
          'Standard RTL simulation cannot see metastability unless specialized CDC metastability injection models are turned on.',
      },
      {
        title: 'Reset Domain Crossing (RDC) Hazards',
        beginnerExplanation:
          'Even if two flip-flops share the SAME clock, resetting the source flop asynchronously while the destination flop stays awake can still trigger metastability on the destination flop!',
        engineeringDepth:
          'RDC tools analyze independent software resets, power-island resets, and reset sequencing order to ensure asynchronous reset assertions are cleanly isolated or synchronized.',
        realUsage:
          'Modern mobile and AI chips with dozens of independently resettable subsystems treat RDC sign-off as mandatory alongside CDC.',
      },
    ],
    visualTitle: 'Static RTL Hygiene: Lint, CDC & RDC Structural Inspection',
    visualSteps: [
      {
        title: 'RTL + Clock/Reset Spec',
        caption: 'Reads RTL hierarchy alongside SGDC/SDC definitions of asynchronous clocks and resets.',
        highlightNode: 0,
      },
      {
        title: 'Lint Rule Analysis',
        caption: 'Flags inferred latches, width truncation, undriven signals, and synthesis mismatches.',
        highlightNode: 1,
      },
      {
        title: 'CDC Crossing Audit',
        caption: 'Verifies 2-FF synchronizers, glitch-free inputs, Gray-coded FIFOs, and reconvergence.',
        highlightNode: 2,
      },
      {
        title: 'RDC Audit & Waiver Sign-Off',
        caption: 'Validates async reset isolation and records peer-reviewed waivers for tape-out.',
        highlightNode: 3,
      },
    ],
    labKind: 'frontend-debug-lab',
    labTitle: 'Front-End Verification & Bug-Catcher Lab',
    keyTerms: [
      { term: 'Inferred Latch', meaning: 'Unintended level-sensitive memory created when an `if`/`case` omits a default assignment.' },
      { term: 'Metastability', meaning: 'Indeterminate electrical state caused when a flip-flop input toggles inside its setup/hold window.' },
      { term: '2-FF Synchronizer', meaning: 'Two back-to-back flip-flops in the destination clock domain giving metastability time to settle.' },
      { term: 'Reconvergence', meaning: 'Hazard where two independently synchronized bits recombine in logic on different clock cycles.' },
      { term: 'RDC', meaning: 'Reset Domain Crossing—metastability hazard when an async reset toggles a source flop feeding an un-reset destination.' },
      { term: 'Waiver', meaning: 'Documented, peer-reviewed approval explaining why a specific static tool warning is provably safe.' },
    ],
    quiz: [
      {
        question: 'Why must you NEVER place combinational logic (such as an AND/OR gate) immediately before the input of a 2-FF CDC synchronizer?',
        options: [
          'Combinational gates cannot run at high voltage',
          'Combinational logic can emit brief glitches that the asynchronous destination clock may sample as false pulses',
          'Synthesis tools delete combinational gates automatically',
          'It doubles the number of pins on the chip package',
        ],
        correctIndex: 1,
        explanation:
          'Always register a signal in the source clock domain right before crossing into a synchronizer; combinational glitches can easily be captured as spurious events across async domains.',
      },
      {
        question: 'How can a Reset Domain Crossing (RDC) hazard happen even when both flip-flops share the exact same clock?',
        options: [
          'Because clocks stop working during synthesis',
          'If the source flip-flop is asynchronously reset at any instant, its Q output can toggle inside the destination flip-flop’s setup/hold window',
          'Because Verilog does not support reset signals',
          'Only when using VHDL instead of SystemVerilog',
        ],
        correctIndex: 1,
        explanation:
          'An asynchronous reset assertion is independent of the clock edge, so resetting the launching flop while the receiving flop stays active creates a setup/hold metastability hazard.',
      },
    ],
  },
  {
    id: 'logic-synthesis-tools',
    number: 10,
    code: '10',
    sectionId: 'synthesis-implementation-tools',
    title: 'Logic Synthesis Tools',
    tagline: 'Translating behavioral RTL + SDC constraints into optimized, multi-Vt standard-cell gate netlists.',
    estimatedMinutes: 12,
    plainEnglishIntro:
      'Logic Synthesis is the bridge from abstract software-like RTL code to real physical standard-cell gates. Synthesis tools parse your SystemVerilog/VHDL, infer flip-flops and arithmetic structures, simplify boolean algebra, insert clock-gating cells to save dynamic power, and map everything onto your foundry standard-cell library to hit target frequency (Performance), minimal silicon footprint (Area), and low Power (PPA).',
    analogyTitle: 'Optimizing Compiler Turning Code into Silicon Bricks',
    analogyBody:
      'Just as GCC or LLVM compiles high-level C code into fast machine instructions for a specific CPU, a logic synthesizer compiles RTL into optimized NAND, NOR, MUX, and Flip-Flop cells from a specific foundry library.',
    learningObjectives: [
      'Trace the three core synthesis phases: Translation (GTECH), Logic Optimization, and Technology Mapping.',
      'Understand how SDC constraints (clock period, I/O delays, false paths) steer synthesis PPA trade-offs.',
      'Recognize physical-aware synthesis, Integrated Clock Gating (ICG), and multi-Vt optimization.',
    ],
    commercialTools: [
      'Synopsys Design Compiler NXT & Fusion Compiler',
      'Cadence Genus Synthesis Solution',
      'Siemens Oasys-RTL',
    ],
    openSourceTools: [
      'Yosys (Open-source RTL synthesis suite)',
      'ABC (Berkeley logic optimization & tech mapping engine)',
      'Slang + Yosys SystemVerilog front-end',
    ],
    inputsAndOutputs: [
      'Inputs: Synthesizable RTL, SDC constraints, UPF power intent, .lib/.db libraries, optional floorplan DEF',
      'Outputs: Gate-level Verilog netlist (.vg), mapped SDC, SVF guidance for LEC, QoR timing/area/power reports',
    ],
    commandTitle: 'Physical-Aware Logic Synthesis Script (Design Compiler / Genus Style)',
    commandLanguage: 'tcl',
    commandSnippet: `# Load RTL, elaborate top module, and link standard-cell libraries
analyze -format sverilog -vcs "-f rtl.f"
elaborate riscv_core
current_design riscv_core
link

# Apply timing constraints (SDC) & low-power clock gating
read_sdc cons/riscv_core.sdc
set_clock_gating_style -minimum_bitwidth 4 -positive_edge_logic integrated

# Run timing-, power-, and congestion-driven synthesis
compile_ultra -gate_clock -spg

# Export gate netlist & PPA quality reports
write_file -format verilog -hierarchy -output out/riscv_core_synth.vg
report_qor > reports/synth_qor.rpt
report_power -hierarchy > reports/synth_power.rpt`,
    coreConcepts: [
      {
        title: 'Elaboration, Optimization & Tech Mapping',
        beginnerExplanation:
          'First the tool turns RTL into generic math and gate blocks; next it simplifies redundant logic and shares sub-expressions; finally it picks the best real foundry gates to meet your clock speed.',
        engineeringDepth:
          'Datapath engines select fast adder/multiplier architectures (Kogge-Stone, Wallace trees), while ABC/tech-mappers balance cell drive strength, fanout buffering, and Vt mix.',
        realUsage:
          'Tightening the clock period constraint pushes synthesis to swap in larger, faster LVT cells—improving speed at the cost of higher area and leakage power.',
      },
      {
        title: 'Physical-Aware Synthesis (SPG / iSpatial)',
        beginnerExplanation:
          'At 7nm and below, wire delay rivals gate delay. Old synthesis guessed wire lengths statistically; modern physical synthesis reads the floorplan DEF so it knows where macros and pins actually sit.',
        engineeringDepth:
          'By running fast coarse placement inside synthesis, the engine estimates real Manhattan wire RC delays, dramatically improving correlation with downstream place-and-route.',
        realUsage:
          'Physical synthesis eliminates surprises where a netlist looked clean at synthesis but exploded with -300 ps setup violations after placement.',
      },
      {
        title: 'Automatic Clock Gating & Retiming',
        beginnerExplanation:
          'Flip-flops burn power every clock tick even when their data does not change. Synthesis automatically inserts Integrated Clock Gating (ICG) cells to pause the clock on idle registers.',
        engineeringDepth:
          'Register retiming can even slide flip-flops forward or backward across combinational logic cones to equalize critical-path stages—recorded in SVF so LEC stays clean.',
        realUsage:
          'Automatic ICG insertion routinely cuts chip dynamic power by 30%–50% with zero RTL rewrite.',
      },
    ],
    visualTitle: 'Inside the Logic Synthesis Transformation Pipeline',
    visualSteps: [
      {
        title: 'RTL Elaboration (GTECH)',
        caption: 'Parses SystemVerilog into generic boolean logic, muxes, datapaths, and flip-flops.',
        highlightNode: 0,
      },
      {
        title: 'Constraint & Power Analysis',
        caption: 'Reads SDC clock targets, UPF domains, and enables automatic ICG clock gating.',
        highlightNode: 1,
      },
      {
        title: 'Tech Mapping & Physical Opt',
        caption: 'Maps generic logic onto multi-Vt foundry cells using floorplan-aware wire estimates.',
        highlightNode: 2,
      },
      {
        title: 'Gate Netlist & QoR Handoff',
        caption: 'Exports synthesized Verilog netlist, SVF for LEC, and timing/area/power reports.',
        highlightNode: 3,
      },
    ],
    labKind: 'pnr-sta-optimizer',
    labTitle: 'Synthesis, P&R & STA Timing Closure Lab',
    keyTerms: [
      { term: 'GTECH', meaning: 'Technology-independent generic gate representation created right after RTL elaboration.' },
      { term: 'Tech Mapping', meaning: 'Selecting real standard cells (drive strengths & Vt flavors) from the foundry library to implement logic.' },
      { term: 'ICG', meaning: 'Integrated Clock Gating cell—glitch-free latch+AND cell that gates clocks to idle flip-flop banks.' },
      { term: 'SDC', meaning: 'Synopsys Design Constraints defining clocks, I/O delays, false paths, and multicycle paths.' },
      { term: 'Physical Synthesis', meaning: 'Synthesis guided by floorplan coordinates to estimate real wire RC delays and congestion.' },
      { term: 'Retiming', meaning: 'Moving flip-flops across combinational gates to balance pipeline stage delays without altering I/O behavior.' },
    ],
    quiz: [
      {
        question: 'Why does physical-aware synthesis load a floorplan DEF file before mapping standard cells?',
        options: [
          'To skip static timing analysis completely',
          'To estimate realistic interconnect wire delays and congestion based on actual macro and pin locations',
          'To convert Verilog into Python scripts',
          'To eliminate the need for a foundry PDK',
        ],
        correctIndex: 1,
        explanation:
          'In advanced nodes, wire delay dominates timing; coarse placement inside physical synthesis models real wire distances so synthesis correlates closely with P&R.',
      },
      {
        question: 'What is the main benefit of enabling automatic Integrated Clock Gating (ICG) during logic synthesis?',
        options: [
          'It doubles the maximum clock frequency',
          'It significantly reduces dynamic switching power by pausing clocks to idle register banks',
          'It removes all flip-flops from the chip',
          'It replaces the need for DFT scan chains',
        ],
        correctIndex: 1,
        explanation:
          'Clock networks account for a large share of dynamic power; ICG cells safely turn off clocks whenever register enable signals are inactive.',
      },
    ],
  },
];
