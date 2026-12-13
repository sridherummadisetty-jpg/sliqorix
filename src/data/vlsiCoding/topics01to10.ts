import type { VlsiCodingTopic } from './types.ts';

export const VLSI_CODING_TOPICS_01_TO_10: VlsiCodingTopic[] = [
  /* ======================================================================== */
  /* SECTION 1: Introduction to VLSI languages and formats (Topics 01–04)     */
  /* ======================================================================== */
  {
    number: 1,
    code: '01',
    id: 'intro-vlsi-coding-formats',
    sectionId: 'intro-languages-formats',
    title: 'Introduction to VLSI Coding Languages and Engineering Formats',
    tagline: 'Discover the complete language stack every chip engineer uses—from HDLs and verification OOP to Tcl, Python, and silicon file formats.',
    estimatedMinutes: 10,
    primaryUseCases: [
      'Describe parallel digital hardware circuits (HDLs)',
      'Verify designs with randomized testbenches and golden models',
      'Automate EDA flows and exchange standardized design databases',
    ],
    fileExtensions: ['.sv', '.v', '.vhd', '.tcl', '.py', '.sdc', '.gds'],
    industryTools: ['VCS / Xcelium', 'Fusion Compiler / Innovus', 'PrimeTime / Calibre', 'Git & Linux'],
    codeSnippetTitle: 'A Complete VLSI Multi-Language Stack in One Glance',
    codeLanguage: 'text',
    codeSnippet: `# 1. Hardware Description (SystemVerilog): defines real registers & logic
always_ff @(posedge clk) q <= d;

# 2. Timing Constraint (SDC): defines target clock speed (2 GHz = 0.5 ns)
create_clock -name sys_clk -period 0.5 [get_ports clk]

# 3. EDA Automation (Tcl): runs synthesis & reports worst timing path
compile_ultra
report_timing -max_paths 5 -slack_lesser_than 0.0`,
    labKind: 'sw-vs-hdl-explorer',
    labTitle: 'Software vs. Hardware Mindset & Project Explorer',
    labPrompt: 'Compare sequential software execution against parallel hardware execution and browse a real chip project directory tree.',
    learningObjectives: [
      'Group VLSI languages into four families: HDLs, Verification, Scripting, and Engineering Formats',
      'Understand why no single programming language can run an entire semiconductor flow',
      'Recognize which languages matter most for Front-End vs. Back-End careers',
    ],
    plainEnglishIntro:
      'Unlike web or mobile development where you might write an entire app in one or two languages, modern chip engineering relies on a specialized multi-language toolbox. Engineers write **HDLs** (SystemVerilog, Verilog, VHDL) to describe real circuits, **Verification languages** (UVM, C++, Python) to hunt bugs, **Scripting languages** (Tcl, Bash, Perl, AWK) to drive EDA tools on Linux farms, and **Engineering File Formats** (SDC, UPF, LIB, LEF, DEF, SPEF, GDSII) to pass exact physics and geometry between teams.',
    analogyTitle: 'Languages Spoken Inside an International Airport',
    analogyBody:
      'Pilots speak standardized aviation English to air traffic control (HDLs), maintenance crews read engineering schematics (File Formats), scheduling computers automate gate assignments (Tcl/Python scripting), and safety simulators stress-test flights (UVM/C++). Every language solves a distinct job with zero ambiguity.',
    coreConcepts: [
      {
        title: 'Four Pillars of the VLSI Language Stack',
        beginnerExplanation: 'HDLs build the chip, Verification languages test it, Scripts automate the EDA software, and Formats carry data between steps.',
        engineeringDepth: 'Mastering one core HDL (SystemVerilog) plus one scripting language (Tcl or Python) unlocks 90% of entry-level VLSI roles.',
        realUsage: 'Job descriptions routinely list "SystemVerilog + UVM + Python/Tcl + Linux".',
      },
      {
        title: 'Why Text Formats & Binary Databases Both Exist',
        beginnerExplanation: 'Human-readable ASCII formats (`.sv`, `.sdc`, `.upf`) make editing easy, while compact binary formats (`.oas`, `.fsdb`) handle gigabytes of silicon data.',
        engineeringDepth: 'A full-chip 3nm layout in uncompressed ASCII would consume terabytes; OASIS compresses billions of polygons into manageable files.',
        realUsage: 'Engineers edit text files in Git and inspect binary databases inside EDA GUI viewers.',
      },
      {
        title: 'IEEE & Accellera Open Standards',
        beginnerExplanation: 'Open industry standards let a Synopsys synthesizer talk cleanly to a Cadence router and a Siemens DRC checker.',
        engineeringDepth: 'Key standards include IEEE 1800 (SystemVerilog), IEEE 1801 (UPF), IEEE 1076 (VHDL), and IEEE 1149.1 (JTAG).',
        realUsage: 'Prevents vendor lock-in across multi-vendor chip sign-off flows.',
      },
    ],
    visualSteps: [
      {
        title: 'Describe Hardware (HDLs)',
        narration: 'Engineers code digital circuits in SystemVerilog, Verilog, or VHDL describing concurrent registers and combinational paths.',
        takeaway: 'HDLs describe physical structure and timing, not sequential CPU recipes.',
      },
      {
        title: 'Verify & Model (SV / UVM / C++)',
        narration: 'Verification teams combine UVM testbenches, C++ golden models, and SVA assertions to prove zero functional bugs.',
        takeaway: 'Verification uses full object-oriented programming power.',
      },
      {
        title: 'Automate EDA (Tcl / Bash / Python)',
        narration: 'Tcl scripts command synthesis, placement, and STA tools while Python, Bash, and Makefiles orchestrate Linux regressions.',
        takeaway: 'Scripting turns manual clicks into reproducible, push-button chip builds.',
      },
      {
        title: 'Exchange Standardized Formats',
        narration: 'SDC, UPF, LIB, LEF, DEF, SPEF, and GDSII/OASIS carry exact constraints, parasitics, and polygons all the way to the fab.',
        takeaway: 'File formats are the universal contracts connecting every VLSI tool.',
      },
    ],
    keyTerms: [
      { term: 'HDL (Hardware Description Language)', meaning: 'A specialized language for modeling concurrent electronic hardware circuits.', example: 'SystemVerilog, Verilog, VHDL' },
      { term: 'EDA Tool Scripting', meaning: 'Automating chip compilation, placement, and analysis via embedded command languages.', example: 'Tcl scripts in Fusion Compiler & PrimeTime' },
      { term: 'Sign-Off Format', meaning: 'A standardized file capturing final verified timing, parasitics, or mask geometry.', example: 'SPEF, SDF, GDSII, OASIS' },
    ],
    quiz: [
      {
        question: 'Which language is the universal command-and-control scripting language embedded inside almost every major EDA synthesis, P&R, and STA tool?',
        options: ['Tcl', 'HTML', 'Swift', 'SQL'],
        correctIndex: 0,
        explanation: 'Tcl (Tool Command Language) is embedded as the standard command shell inside Synopsys, Cadence, Siemens, and AMD/Intel EDA tools.',
      },
      {
        question: 'Why does the VLSI industry rely on open IEEE/Accellera standards like IEEE 1800 (SystemVerilog) and IEEE 1801 (UPF)?',
        options: [
          'So files and designs work seamlessly across tools from different EDA vendors and foundries',
          'To prevent engineers from using Linux',
          'Because chips only use one file format from start to finish',
          'To replace hardware clocks with web browsers',
        ],
        correctIndex: 0,
        explanation: 'Open standards allow teams to mix best-in-class tools (e.g., Synopsys VCS + Cadence Innovus + Siemens Calibre) cleanly.',
      },
    ],
  },
  {
    number: 2,
    code: '02',
    id: 'software-vs-hdl',
    sectionId: 'intro-languages-formats',
    title: 'Understanding Software Programming vs Hardware Description Languages',
    tagline: 'Rewire your thinking from step-by-step CPU instructions to parallel wires, clocks, and physical silicon gates.',
    estimatedMinutes: 12,
    primaryUseCases: [
      'Avoid classic beginner mistakes when transitioning from C/Python to SystemVerilog',
      'Reason accurately about concurrency, clock edges, and hardware timing',
      'Predict the exact flip-flops and gates synthesized from every code block',
    ],
    fileExtensions: ['.c / .py (Software)', '.sv / .v / .vhd (Hardware)'],
    industryTools: ['Simulators (Event-Driven)', 'Synthesizers (RTL-to-Gate)', 'Waveforms'],
    codeSnippetTitle: 'Sequential Software vs. Concurrent Hardware',
    codeLanguage: 'systemverilog',
    codeSnippet: `// SOFTWARE (C/Python): executes line 1, THEN line 2 sequentially
// a = b;  b = a;   --> both become old b!

// HARDWARE (SystemVerilog): ALL flip-flops update SIMULTANEOUSLY on posedge clk!
always_ff @(posedge clk) begin
  a <= b; // Non-blocking (<=): samples old 'b' at clock edge
  b <= a; // Non-blocking (<=): samples old 'a' at clock edge -> CLEAN SWAP!
end`,
    labKind: 'sw-vs-hdl-explorer',
    labTitle: 'Parallel Hardware vs. Sequential Software Simulator',
    labPrompt: 'Toggle between Software (sequential) and Hardware (parallel clock-edge) execution to see how a swap and loop behave differently!',
    learningObjectives: [
      'Contrast sequential instruction execution in software against massive spatial concurrency in HDLs',
      'Understand what a `for` loop does in synthesizable HDL (spatial replication) versus C/Python (time iteration)',
      'Explain why hardware has 4-state logic (0, 1, X, Z) and explicit notions of physical time',
    ],
    plainEnglishIntro:
      'The single biggest mental leap in VLSI is realizing that **writing Verilog or SystemVerilog is NOT programming a computer—it is wiring up physical electronic circuits using text**. In Python or C, lines execute one at a time on a CPU. In an HDL, ten thousand `always_ff` blocks and `assign` statements all execute **at the exact same picosecond** on every rising clock edge, because each block becomes real physical transistors on silicon!',
    analogyTitle: 'Cooking a Recipe Solo vs. Running a 50-Chef Kitchen Simultaneously',
    analogyBody:
      'Software is one chef following Steps 1, 2, 3, 4 in order. Hardware Description Languages wire up 50 chefs standing at 50 stations who all chop, sear, and plate at the exact same tick of a kitchen metronome (the clock).',
    coreConcepts: [
      {
        title: 'Concurrency & Physical Parallelism',
        beginnerExplanation: 'Order of separate `assign` and `always` blocks in an HDL file does NOT control execution order—they all run simultaneously in hardware.',
        engineeringDepth: 'Event-driven HDL simulators emulate physical concurrency using stratified event queues (Active, NBA/Non-Blocking Assignment regions) so race-free hardware behavior is modeled deterministically.',
        realUsage: 'Explains why `<=` (non-blocking) is mandatory for flip-flops.',
      },
      {
        title: 'Loops Build Extra Silicon, Not Extra Time',
        beginnerExplanation: 'In C, `for (i=0; i<64; i++)` takes 64 clock steps; in synthesizable RTL, it stamps out 64 parallel hardware copies in 1 clock cycle!',
        engineeringDepth: 'Synthesis unrolls fixed-bound `for` loops into parallel combinational logic or register arrays; variable-bound loops cannot even be synthesized.',
        realUsage: 'Crucial for controlling chip area and preventing accidental 10,000-gate monsters.',
      },
      {
        title: '4-State Logic (0, 1, X, Z) & Bit-Exact Widths',
        beginnerExplanation: 'Software uses 32/64-bit integers; hardware lets you build exact 7-bit or 13-bit buses—and tracks `X` (unknown) and `Z` (high-impedance).',
        engineeringDepth: 'Tracking `X` propagation catches uninitialized registers and power-down bugs before silicon; exact bit-widths save massive area and routing capacitance.',
        realUsage: 'A 5-bit counter uses half the flip-flops of a wasteful 10-bit counter.',
      },
    ],
    visualSteps: [
      {
        title: 'Software Runs in Time (Sequential)',
        narration: 'A CPU fetches instruction 1, finishes it, then fetches instruction 2—sharing one ALU over many clock cycles.',
        takeaway: 'Software trades time for simplicity on fixed hardware.',
      },
      {
        title: 'Hardware Runs in Space (Parallel)',
        narration: 'Every HDL module instantiates its own dedicated gates and flip-flops operating concurrently every cycle.',
        takeaway: 'Hardware achieves extreme speed and energy efficiency through parallelism.',
      },
      {
        title: 'Clock Edge Synchronization',
        narration: 'Combinational logic settles between ticks, and all flip-flops sample inputs simultaneously on the rising clock edge.',
        takeaway: 'Non-blocking assignments (`<=`) faithfully mirror simultaneous flip-flop capture.',
      },
      {
        title: 'Synthesis Compiles Code Into Silicon',
        narration: 'Instead of producing a `.exe` binary, synthesis translates HDL directly into real standard-cell transistors and copper nets.',
        takeaway: 'Always picture the physical circuit behind every line of HDL you write.',
      },
    ],
    keyTerms: [
      { term: 'Concurrency', meaning: 'Simultaneous execution of thousands of hardware blocks on every clock cycle.', example: 'Multiple always_ff blocks clocking together' },
      { term: '4-State Logic', meaning: 'Hardware signal states: 0 (low), 1 (high), X (unknown/conflict), Z (floating/tristate).', example: 'SystemVerilog `logic` data type' },
      { term: 'Loop Unrolling', meaning: 'Synthesis converting a fixed `for` loop into parallel replicated hardware gates.', example: '32-bit bitwise XOR loop' },
    ],
    quiz: [
      {
        question: 'In synthesizable SystemVerilog, what happens to a fixed `for (int i = 0; i < 16; i++)` loop inside an `always_comb` block?',
        options: [
          'Synthesis unrolls it into 16 parallel hardware copies executing in the same cycle',
          'The chip automatically pauses for 16 seconds',
          'It compiles into Python bytecode',
          'It deletes 15 of the 16 iterations',
        ],
        correctIndex: 0,
        explanation: 'Hardware loops unroll spatially into parallel gates rather than iterating sequentially across clock cycles.',
      },
      {
        question: 'What do the states `X` and `Z` represent in 4-state hardware logic?',
        options: [
          'X = Unknown / Uninitialized value; Z = High-Impedance (disconnected/floating)',
          'X = Multiply; Z = Sleep mode',
          'X = Extra speed; Z = Zero power',
          'X = External pin; Z = Internal clock',
        ],
        correctIndex: 0,
        explanation: '`X` flags uninitialized registers or bus contention, while `Z` models tristate/unconnected lines.',
      },
    ],
  },
  {
    number: 3,
    code: '03',
    id: 'vlsi-files-extensions-directories',
    sectionId: 'intro-languages-formats',
    title: 'Understanding VLSI Design Files, File Extensions and Directory Structures',
    tagline: 'Navigate real semiconductor repositories like a senior engineer—knowing every folder, filelist, and extension.',
    estimatedMinutes: 11,
    primaryUseCases: [
      'Organize clean multi-team SoC Git/Perforce repositories',
      'Read `.f` filelists, include paths, and collateral directories effortlessly',
      'Recognize 20+ industry file extensions on sight',
    ],
    fileExtensions: ['.sv / .svh', '.f (Filelist)', '.sdc / .upf', '.lib / .lef / .def', '.spef / .gds'],
    industryTools: ['Linux Shell', 'Git / Perforce', 'Makefiles', 'EDA Run Directories'],
    codeSnippetTitle: 'Standard Production VLSI Block Directory Layout',
    codeLanguage: 'text',
    codeSnippet: `my_soc_block/
├── doc/          # Microarchitecture spec (MAS), CSR register spreadsheet
├── rtl/          # Synthesizable SystemVerilog (.sv, .svh, rtl.f filelist)
├── tb/           # UVM verification env, sequences, SVA binders (.sv)
├── sim/          # Regression run scripts, waveforms (.fsdb / .vcd), logs
├── constraints/  # Timing (.sdc), Power intent (.upf), CDC (.sgdc)
├── syn/          # Synthesis Tcl scripts, gate netlist (.v), QoR reports
├── pnr/          # Floorplan, P&R scripts, routed .def, parasitics .spef
└── signoff/      # STA reports, Calibre DRC/LVS decks, final .gds/.oas`,
    labKind: 'sw-vs-hdl-explorer',
    labTitle: 'Interactive Chip Project Directory & Extension Explorer',
    labPrompt: 'Click any folder in the interactive VLSI project tree to inspect what files live inside and which team owns them.',
    learningObjectives: [
      'Map standard directories (`rtl/`, `tb/`, `constraints/`, `syn/`, `pnr/`, `signoff/`) to engineering teams',
      'Understand `.f` filelists (`+incdir+`, `-f`, `+define+`) used by all EDA compilers',
      'Distinguish source files checked into Git from huge generated run artifacts kept out of version control',
    ],
    plainEnglishIntro:
      'Opening a real semiconductor project repository for the first time can feel overwhelming—hundreds of folders filled with cryptic extensions like `.svh`, `.f`, `.sdc`, `.lib`, `.lef`, `.def`, `.spef`, and `.fsdb`. Fortunately, almost every chip company follows a clean, logical directory layout separating **source collateral** (RTL, testbenches, constraints, scripts) from **generated run outputs** (logs, waveforms, netlists, layouts).',
    analogyTitle: 'A Hospital Records System With Color-Coded Departments',
    analogyBody:
      'Every department knows instantly where lab results, X-rays, prescriptions, and surgical plans live. Similarly, clean directory structure ensures a synthesis script, a verification regression, and a physical designer always pull the exact same golden files.',
    coreConcepts: [
      {
        title: 'Filelists (`.f`) & Compilation Order',
        beginnerExplanation: 'Instead of typing 500 filenames into a compiler command, teams maintain a `.f` filelist specifying packages first, then modules, plus `+incdir+` paths.',
        engineeringDepth: 'Hierarchical filelists (`-f sub_block/rtl.f`) allow IP blocks to be compiled standalone and seamlessly plugged into a full-chip SoC build.',
        realUsage: 'Every simulator, linter, synthesizer, and formal tool accepts `-f design.f`.',
      },
      {
        title: 'Source Collateral vs. Generated Run Artifacts',
        beginnerExplanation: 'Version control (Git/Perforce) stores small human-authored text sources; huge multi-GB waveforms and netlists live on scratch disks.',
        engineeringDepth: 'Clean `.gitignore` rules and immutable release tags prevent bloated repos while keeping tape-out snapshots 100% reproducible.',
        realUsage: 'Release management teams publish frozen "RTL Drops" and "PDK Releases" to read-only paths.',
      },
      {
        title: 'Header Files (`.svh`) vs. Packages (`_pkg.sv`)',
        beginnerExplanation: 'Packages cleanly export shared types, structs, and constants (`import my_pkg::*;`), replacing fragile global `` `include `` macros.',
        engineeringDepth: 'Using SystemVerilog packages avoids macro namespace collisions when integrating 50 different third-party IPs into one SoC.',
        realUsage: 'Headers (`.svh`) are still standard for UVM class files and preprocessor macros.',
      },
    ],
    visualSteps: [
      {
        title: 'Author Clean Source Collateral',
        narration: 'Engineers commit RTL (`.sv`), UVM (`tb/`), constraints (`.sdc`/`.upf`), and automation scripts into structured directories.',
        takeaway: 'Clean folder separation prevents accidental mixing of RTL and testbench code.',
      },
      {
        title: 'Assemble via `.f` Filelists',
        narration: 'EDA tools read `rtl.f` in exact package-first order with `+incdir+` header paths and `+define+` flags.',
        takeaway: 'One golden filelist keeps Simulation, Lint, Formal, and Synthesis 100% aligned.',
      },
      {
        title: 'Generate Isolated Run Directories',
        narration: 'Regression and implementation runs execute inside timestamped `run/` folders producing logs, reports, and waveforms.',
        takeaway: 'Never pollute clean source trees with temporary build files.',
      },
      {
        title: 'Publish Frozen Release Snapshots',
        narration: 'Verified drops (netlists, DEF, SPEF, GDSII) are tagged and handed cleanly to downstream teams.',
        takeaway: 'Traceable releases guarantee any tape-out can be audited years later.',
      },
    ],
    keyTerms: [
      { term: 'Filelist (.f)', meaning: 'Plain-text manifest listing source files, include directories, and compiler options.', example: 'vcs -f rtl.f -f tb.f' },
      { term: 'Collateral', meaning: 'All supporting design views of an IP block (RTL, LIB, LEF, GDS, UPF, Docs).', example: 'SRAM compiler collateral package' },
      { term: 'Scratch Disk', meaning: 'High-speed temporary Linux storage for large simulation waves and P&R databases.', example: '/scratch/sim_runs/' },
    ],
    quiz: [
      {
        question: 'Why do VLSI projects use a single golden `.f` filelist for RTL across Simulation, Lint, Formal, and Synthesis?',
        options: [
          'To guarantee every tool compiles the exact same files, packages, and macros in the right order',
          'Because Linux cannot store more than 3 files in a directory',
          'To replace SystemVerilog syntax with JSON',
          'To compress GDSII files automatically',
        ],
        correctIndex: 0,
        explanation: 'A single golden `.f` filelist prevents mismatches where simulation tests one version of a module while synthesis compiles another.',
      },
      {
        question: 'Why are multi-gigabyte simulation waveform files (`.fsdb`/`.vcd`) NOT checked into Git repositories?',
        options: [
          'They are reproducible generated artifacts that would bloat version control and slow down all engineers',
          'Git refuses to recognize files with four-letter extensions',
          'Waveforms are only used after wafer fabrication',
          'Waveform viewers cannot read files outside Git',
        ],
        correctIndex: 0,
        explanation: 'Version control tracks clean source code, constraints, and scripts; large binary outputs live in scratch run directories.',
      },
    ],
  },
  {
    number: 4,
    code: '04',
    id: 'languages-formats-connect-flow',
    sectionId: 'intro-languages-formats',
    title: 'How Languages and File Formats Connect Across the VLSI Design Flow',
    tagline: 'Follow one chip design from SystemVerilog + C++ all the way to OASIS masks and ATE test logs.',
    estimatedMinutes: 11,
    primaryUseCases: [
      'Trace exact input/output languages and files at every milestone of the ASIC flow',
      'Debug broken tool handoffs caused by mismatched SDC, UPF, or library versions',
      'Design clean automated build pipelines connecting multi-vendor EDA tools',
    ],
    fileExtensions: ['.sv → .v → .def → .spef → .gds → .stdf'],
    industryTools: ['Make / Python Flow Managers', 'EDA Sign-Off Suites', 'Foundry PDK'],
    codeSnippetTitle: 'End-to-End File Transformation Chain Across a Chip Flow',
    codeLanguage: 'text',
    codeSnippet: `Arch (C++/Python) ──▶ RTL (.sv) + Constraints (.sdc) + Power (.upf)
                         │
   [Verification: UVM + SVA + FSDB Waves]
                         ▼
   [Synthesis + DFT: Tcl + .lib] ──▶ Gate Netlist (.v) + Scan DEF + STIL
                         ▼
   [Physical Design: Tcl + .lef + Tech] ──▶ Routed Layout (.def) + GDSII (.gds)
                         ▼
   [Extraction + STA + PV] ──▶ Parasitics (.spef) + SDF (.sdf) + DRC/LVS Clean
                         ▼
   [Fab + ATE Test] ──▶ 300mm Wafer + Production Test Logs (.stdf)`,
    labKind: 'sw-vs-hdl-explorer',
    labTitle: 'End-to-End File Handoff Flow Inspector',
    labPrompt: 'Walk through how each stage consumes upstream files and emits exact downstream formats.',
    learningObjectives: [
      'Memorize the canonical ASIC file transformation chain from `.sv` to `.gds`/`.oas`',
      'Understand how `.sdc` and `.upf` travel alongside the design across almost every stage',
      'Spot how Tcl and Python act as the glue scripts orchestrating every file handoff',
    ],
    plainEnglishIntro:
      'Think of a VLSI flow as a massive data pipeline. Every EDA tool takes a strict set of input files, runs complex optimization or verification algorithms commanded by a **Tcl script**, and writes a standardized output file for the next tool in line. Knowing how `.sv`, `.sdc`, `.upf`, `.lib`, `.lef`, `.def`, `.spef`, `.sdf`, and `.gds` connect gives you X-ray vision over the entire semiconductor design process.',
    analogyTitle: 'Standardized Shipping Containers Across Ships, Trains, and Trucks',
    analogyBody:
      'Because cargo containers follow exact global dimensions, a container packed in Tokyo transfers cleanly from ship to train to truck without repacking. Standard VLSI formats like `.lib`, `.lef`, `.def`, and `.spef` are those shipping containers between Synopsys, Cadence, Siemens, and TSMC.',
    coreConcepts: [
      {
        title: 'Persistent Companion Files (SDC & UPF)',
        beginnerExplanation: 'While the design evolves from RTL → Netlist → Layout, the timing rules (`.sdc`) and power rules (`.upf`) travel right alongside it at every stage!',
        engineeringDepth: 'If an SDC false-path exception is wrong at synthesis, that error propagates through placement, routing, and STA sign-off.',
        realUsage: 'SDC and UPF consistency audits run at every milestone gate.',
      },
      {
        title: 'Foundry PDK Collateral (.lib, .lef, Tech, Spice)',
        beginnerExplanation: 'Foundries provide a PDK describing every standard cell in multiple views: timing/power (`.lib`), abstract pin layout (`.lef`), and full polygon layout (`.gds`).',
        engineeringDepth: 'Separating lightweight `.lef` abstracts from heavy `.gds` geometry lets P&R routers place 20 million cells quickly, merging detailed `.gds` only at final stream-out.',
        realUsage: 'Every back-end tool loads foundry PDK views before reading your design.',
      },
      {
        title: 'Back-Annotation Loops (SPEF & SDF)',
        beginnerExplanation: 'After routing, real copper wire delays are extracted into `.spef` and `.sdf` and fed BACK into STA and Gate-Level Simulation.',
        engineeringDepth: 'SDF back-annotation verifies that real reset releases, CDC timing, and scan-shift patterns still pass with real physical delays.',
        realUsage: 'Closes the gap between pre-layout estimates and physical reality.',
      },
    ],
    visualSteps: [
      {
        title: 'Front-End Inputs (.sv, .sdc, .upf)',
        narration: 'Verified SystemVerilog RTL pairs with SDC timing targets and UPF power domains as the golden front-end handoff.',
        takeaway: 'Clean front-end inputs set up smooth back-end convergence.',
      },
      {
        title: 'Synthesis & DFT Outputs (.v, .stil)',
        narration: 'Synthesis combines RTL with foundry `.lib` models to emit a gate netlist (`.v`), scan DEF, and ATPG test vectors (`.stil`).',
        takeaway: 'Behavior becomes real interconnected foundry gates.',
      },
      {
        title: 'Physical Layout & Extraction (.def, .spef, .gds)',
        narration: 'P&R uses `.lef` abstracts to place and route cells, producing `.def`, extracted wire parasitics (`.spef`), and final `.gds`/`.oas`.',
        takeaway: 'Logical gates become nanometer copper geometry.',
      },
      {
        title: 'Sign-Off & Manufacturing (.sdf, .oas, .stdf)',
        narration: 'STA verifies `.spef`, PV verifies `.oas` DRC/LVS, the fab builds wafers, and ATE logs production `.stdf` yield data.',
        takeaway: 'Every language and file format unites to produce working silicon.',
      },
    ],
    keyTerms: [
      { term: 'PDK (Process Design Kit)', meaning: 'Foundry bundle of `.lib`, `.lef`, `.gds`, SPICE, and DRC/LVS rule decks for a node.', example: 'TSMC 5nm / SkyWater 130nm PDK' },
      { term: 'Back-Annotation', meaning: 'Feeding extracted post-route wire delays (SPEF/SDF) back into timing or gate simulation.', example: 'Post-route SDF gate-level sim' },
      { term: 'Stream-Out', meaning: 'Exporting the final merged physical layout database as GDSII or OASIS.', example: 'Final Tape-Out GDSII release' },
    ],
    quiz: [
      {
        question: 'Why do Place-and-Route tools use `.lef` abstract cell views instead of full transistor-level `.gds` files during routing?',
        options: [
          'LEF contains only cell outlines, pins, and metal blockages, making routing millions of cells vastly faster and lower memory',
          'Because GDS files do not contain geometry',
          'Because LEF files store SystemVerilog testbenches',
          'Foundries forbid using GDS files in verification',
        ],
        correctIndex: 0,
        explanation: 'LEF abstracts away internal transistor polygons so P&R tools can route millions of cells rapidly; detailed GDS is merged at final stream-out.',
      },
      {
        question: 'Which pair of companion constraint files travels with the design from Front-End all the way through Back-End sign-off?',
        options: ['SDC (Timing) and UPF (Power Intent)', 'MP3 and PNG', 'CSV and DOCX', 'CSS and HTML'],
        correctIndex: 0,
        explanation: 'SDC defines clocks/timing and UPF defines power domains across RTL, Synthesis, Physical Design, and Sign-Off.',
      },
    ],
  },

  /* ======================================================================== */
  /* SECTION 2: Hardware Description Languages (HDLs) (Topics 05–09)          */
  /* ======================================================================== */
  {
    number: 5,
    code: '05',
    id: 'verilog-hdl',
    sectionId: 'hardware-description-languages',
    title: 'Verilog HDL',
    tagline: 'Learn the foundational C-like hardware description language (IEEE 1364) that shaped modern digital ASIC design.',
    estimatedMinutes: 12,
    primaryUseCases: [
      'Read and maintain legacy IP blocks and gate-level synthesized netlists',
      'Model combinational (`assign`, `always @(*)`) and sequential (`always @(posedge clk)`) circuits',
      'Master fundamental HDL concepts: `wire` vs `reg`, blocking vs non-blocking, modules, and parameters',
    ],
    fileExtensions: ['.v', '.vh'],
    industryTools: ['Icarus Verilog', 'Verilator', 'VCS / Xcelium / Questa', 'Yosys / Design Compiler'],
    codeSnippetTitle: 'Synthesizable Verilog-2001 Parameterized Counter',
    codeLanguage: 'verilog',
    codeSnippet: `module up_counter #(
  parameter WIDTH = 8
)(
  input  wire             clk,
  input  wire             rst_n,
  input  wire             en,
  output reg  [WIDTH-1:0] count
);
  always @(posedge clk or negedge rst_n) begin
    if (!rst_n)      count <= {WIDTH{1'b0}};
    else if (en)     count <= count + 1'b1;
  end
endmodule`,
    labKind: 'hdl-live-compare',
    labTitle: 'Live HDL Comparison Lab (Verilog · SystemVerilog · VHDL · SVA)',
    labPrompt: 'Pick a hardware circuit below and compare Verilog HDL side-by-side against SystemVerilog, VHDL, and structural gate-level code.',
    learningObjectives: [
      'Distinguish `wire` (continuous connection) from `reg` (procedural variable—NOT always a flip-flop!)',
      'Apply blocking (`=`) inside combinational `always @(*)` and non-blocking (`<=`) inside sequential `always @(posedge clk)`',
      'Write clean parameterized Verilog modules and testbench instantiations',
    ],
    plainEnglishIntro:
      'Created in 1984 and standardized as IEEE 1364, **Verilog HDL** is the C-inspired grandfather of modern chip design. Even though new RTL projects prefer its superset SystemVerilog, **every synthesized gate-level netlist and countless proven IP cores are still pure Verilog (`.v`)**, making fluency in Verilog essential for every hardware engineer.',
    analogyTitle: 'Latin Roots Behind Modern Languages',
    analogyBody:
      'Learning Verilog is like learning the clean core grammar behind SystemVerilog—once you truly understand Verilog modules, wires, procedural blocks, and blocking vs. non-blocking assignments, SystemVerilog feels effortless.',
    coreConcepts: [
      {
        title: 'The Famous `wire` vs. `reg` Misconception',
        beginnerExplanation: '`wire` is driven by continuous `assign` or module outputs; `reg` simply means "assigned inside an `always` block"—it builds a flip-flop ONLY when clocked!',
        engineeringDepth: 'Inside `always @(*)`, a `reg` synthesizes into pure combinational logic (no flip-flop at all!). This confusing naming is why SystemVerilog introduced `logic`.',
        realUsage: 'Classic number-one VLSI fresher interview question!',
      },
      {
        title: 'Blocking (`=`) vs. Non-Blocking (`<=`)',
        beginnerExplanation: 'Use `=` for combinational logic (`always @(*)`) and `<=` for sequential flip-flops (`always @(posedge clk)`). Never mix them in the same block!',
        engineeringDepth: 'Using blocking `=` across communicating clocked blocks creates simulation race conditions where simulation results disagree with real silicon.',
        realUsage: 'Enforced automatically by every RTL linter.',
      },
      {
        title: 'Continuous `assign` & Module Hierarchy',
        beginnerExplanation: 'Modules connect like physical ICs on a circuit board using named port mapping (`.clk(sys_clk)`) so pin order bugs never occur.',
        engineeringDepth: 'Parameterized modules (`#(parameter WIDTH=32)`) and `generate` blocks enable scalable buses and pipelines without copy-pasting code.',
        realUsage: 'Gate-level netlists output by synthesis tools are purely structural Verilog modules.',
      },
    ],
    visualSteps: [
      {
        title: 'Declare Module Ports & Parameters',
        narration: 'Define input/output bus widths and compile-time parameters cleanly at the module header.',
        takeaway: 'Clean port naming simplifies full-chip integration.',
      },
      {
        title: 'Model Combinational Paths',
        narration: 'Use continuous `assign` statements or `always @(*)` with blocking `=` and complete defaults to avoid latches.',
        takeaway: 'Always assign every output in every branch of combinational blocks.',
      },
      {
        title: 'Model Clocked Flip-Flops',
        narration: 'Use `always @(posedge clk)` with non-blocking `<=` and clean reset initialization.',
        takeaway: 'Non-blocking `<=` models simultaneous register updates accurately.',
      },
      {
        title: 'Instantiate & Simulate',
        narration: 'Connect submodules by named ports and verify waveforms across reset and edge cases.',
        takeaway: 'Verilog remains the universal lingua franca of gate-level netlists.',
      },
    ],
    keyTerms: [
      { term: 'wire / reg', meaning: 'Verilog data types: `wire` for continuous nets, `reg` for procedural assignments inside `always`.', example: 'output reg [7:0] count' },
      { term: 'Blocking vs Non-Blocking', meaning: '`=` updates immediately; `<=` schedules all register updates together at the clock edge.', example: 'q <= d;' },
      { term: 'Named Port Mapping', meaning: 'Connecting submodule ports explicitly by name rather than fragile positional order.', example: '.clk(sys_clk), .en(run)' },
    ],
    quiz: [
      {
        question: 'Does declaring a signal as `reg` in Verilog automatically mean it synthesizes into a physical flip-flop?',
        options: [
          'No—`reg` only means it is assigned inside an `always` block; inside `always @(*)` it synthesizes to combinational logic',
          'Yes, every `reg` always builds 8 flip-flops',
          'No, `reg` can only be used for analog voltages',
          'Yes, unless it is wider than 4 bits',
        ],
        correctIndex: 0,
        explanation: 'A `reg` becomes a flip-flop only when assigned inside an edge-triggered `always @(posedge clk)` block.',
      },
      {
        question: 'Which assignment operator should be used inside an edge-triggered sequential `always @(posedge clk)` block?',
        options: ['Non-blocking (`<=`)', 'Blocking (`=`)', 'Bitwise XOR (`^`)', 'Equality (`==`)'],
        correctIndex: 0,
        explanation: 'Non-blocking `<=` prevents race conditions between communicating flip-flops during simulation.',
      },
    ],
  },
  {
    number: 6,
    code: '06',
    id: 'systemverilog-hdl',
    sectionId: 'hardware-description-languages',
    title: 'SystemVerilog',
    tagline: 'Master IEEE 1800 SystemVerilog—the dominant modern language for both RTL design and advanced verification.',
    estimatedMinutes: 13,
    primaryUseCases: [
      'Write safer, cleaner RTL with `logic`, `always_ff`, `always_comb`, `enum`, `struct`, and `interface`',
      'Eliminate classic Verilog bugs at compile time rather than in post-synthesis debug',
      'Unify RTL design, SVA assertions, and UVM verification in one standard language',
    ],
    fileExtensions: ['.sv', '.svh'],
    industryTools: ['VCS / Xcelium / Questa', 'Fusion Compiler / Genus', 'Verilator', 'SpyGlass'],
    codeSnippetTitle: 'Modern SystemVerilog FSM with enum, logic, always_ff & always_comb',
    codeLanguage: 'systemverilog',
    codeSnippet: `typedef enum logic [1:0] { IDLE, RUN, DONE } state_t;

module ctrl_fsm (
  input  logic clk, rst_n, start, finish,
  output logic busy
);
  state_t state, next_state;

  always_ff @(posedge clk or negedge rst_n)
    state <= (!rst_n) ? IDLE : next_state;

  always_comb begin
    next_state = state;
    busy       = (state == RUN);
    unique case (state)
      IDLE: if (start)  next_state = RUN;
      RUN:  if (finish) next_state = DONE;
      DONE:             next_state = IDLE;
      default:          next_state = IDLE;
    endcase
  end
endmodule`,
    labKind: 'hdl-live-compare',
    labTitle: 'SystemVerilog vs. Verilog Upgrade Inspector',
    labPrompt: 'Compare SystemVerilog `always_ff`/`always_comb`/`enum`/`logic` directly against legacy Verilog to see what bugs disappear automatically.',
    learningObjectives: [
      'Use `logic`, `always_ff`, `always_comb`, and `always_latch` to communicate exact hardware intent to tools',
      'Organize complex datapaths cleanly with `typedef enum`, packed `struct`, `package`, and `interface`',
      'Understand why SystemVerilog replaced plain Verilog across virtually all new ASIC projects',
    ],
    plainEnglishIntro:
      '**SystemVerilog (IEEE 1800)** supercharged Verilog into a unified HDVL (Hardware Design and Verification Language). On the RTL side, it fixes Verilog’s sharpest footguns: `logic` replaces the confusing `wire`/`reg` split, `always_comb` and `always_ff` let compilers catch accidental latches or multi-driver bugs instantly, and `enum`/`struct`/`interface` make 50-million-gate SoCs readable and maintainable.',
    analogyTitle: 'TypeScript Compared to Classic JavaScript',
    analogyBody:
      'Just as TypeScript stays 100% compatible with JavaScript while adding strict types and compiler safety nets that catch bugs before code even runs, SystemVerilog stays compatible with Verilog while adding hardware intent checks (`always_ff`, `always_comb`, `enum`, `struct`).',
    coreConcepts: [
      {
        title: 'Intent-Explicit Procedural Blocks',
        beginnerExplanation: '`always_comb` declares combinational intent (auto-sensitivity + flags accidental latches!), while `always_ff` declares flip-flop intent.',
        engineeringDepth: 'Unlike Verilog’s `always @(*)`, `always_comb` also executes at time 0 and descends into called functions, preventing subtle simulation-vs-synthesis mismatches.',
        realUsage: 'Required by modern RTL coding standards at almost every semiconductor firm.',
      },
      {
        title: '`logic`, Packed `struct`, `enum`, and `package`',
        beginnerExplanation: 'Replace cryptic bit-slices (`pkt[47:32]`) with self-documenting packed structs (`pkt.dest_addr`) and waveform-friendly enums (`IDLE`, `RUN`).',
        engineeringDepth: 'Waveform viewers display `enum` names directly instead of raw hex bits—cutting RTL debug time dramatically!',
        realUsage: 'Standard for packet headers, AXI transactions, and CPU pipeline bundles.',
      },
      {
        title: 'Interfaces & Modports',
        beginnerExplanation: 'Bundle 40 wires of an AXI or SPI bus into ONE reusable `interface` port with `modport master` / `modport slave` directions.',
        engineeringDepth: 'Interfaces dramatically reduce top-level SoC wiring typos and can even embed protocol assertions directly inside the bus.',
        realUsage: 'Eliminates hundreds of repetitive port lines in multi-block SoC integration.',
      },
    ],
    visualSteps: [
      {
        title: 'Define Shared Types in Packages',
        narration: 'Place `enum` states, bus widths, and packed `struct` packet headers inside a reusable `_pkg.sv`.',
        takeaway: 'One single source of truth eliminates width mismatches across modules.',
      },
      {
        title: 'Write Explicit `always_ff` & `always_comb`',
        narration: 'Express flip-flops and combinational logic clearly so compilers flag latches and multiple drivers immediately.',
        takeaway: 'Compiler checks catch bugs in 1 second instead of 1 week in lab debug.',
      },
      {
        title: 'Bundle Buses via `interface`',
        narration: 'Connect complex subsystems using clean interfaces and directional `modport` definitions.',
        takeaway: 'Less boilerplate wiring means fewer top-level integration mistakes.',
      },
      {
        title: 'Seamless Path to SVA & UVM',
        narration: 'Add inline assertions and connect directly to SystemVerilog UVM testbenches with zero language friction.',
        takeaway: 'One language powers RTL, Formal, and UVM across the entire Front-End.',
      },
    ],
    keyTerms: [
      { term: 'logic', meaning: 'Unified 4-state SystemVerilog data type replacing both `wire` and `reg` for single-driver signals.', example: 'logic [31:0] data_bus;' },
      { term: 'always_comb / always_ff', meaning: 'Intent-checked SystemVerilog blocks that verify combinational or flip-flop synthesis rules.', example: 'always_ff @(posedge clk)' },
      { term: 'Packed Struct', meaning: 'Contiguous bit-vector structured into named hardware fields.', example: 'typedef struct packed { ... } pkt_t;' },
    ],
    quiz: [
      {
        question: 'Why is `always_comb` preferred over Verilog’s `always @(*)` in modern RTL?',
        options: [
          'It explicitly tells compilers/linters the block must be purely combinational, catching accidental latches and multi-drivers automatically',
          'It automatically inserts flip-flops on every signal',
          'It runs only on FPGAs',
          'It disables syntax checking',
        ],
        correctIndex: 0,
        explanation: '`always_comb` enforces combinational synthesis intent, executes at time 0, and flags unintended latches or multiple drivers immediately.',
      },
      {
        question: 'What is a major debugging advantage of using `typedef enum` for FSM states in SystemVerilog?',
        options: [
          'Waveform viewers display human-readable names like IDLE and RUN instead of raw binary numbers',
          'It removes the need for a clock signal',
          'It reduces chip supply voltage by 50%',
          'It skips static timing analysis',
        ],
        correctIndex: 0,
        explanation: 'Displaying symbolic state names directly in waveform debuggers dramatically speeds up FSM debugging and prevents illegal state assignments.',
      },
    ],
  },
  {
    number: 7,
    code: '07',
    id: 'vhdl-language',
    sectionId: 'hardware-description-languages',
    title: 'VHDL',
    tagline: 'Explore IEEE 1076 VHDL—the strongly typed, ultra-strict HDL prized in aerospace, defense, European silicon, and FPGAs.',
    estimatedMinutes: 11,
    primaryUseCases: [
      'Design mission-critical aerospace, satellite, defense, and automotive FPGA/ASIC systems',
      'Catch signed/unsigned and bit-width mismatches strictly at compile time',
      'Separate interface (`entity`) cleanly from multiple implementations (`architecture`)',
    ],
    fileExtensions: ['.vhd', '.vhdl'],
    industryTools: ['Vivado / Quartus', 'Questa / Riviera-PRO', 'GHDL (Open Source)', 'Synopsys VCS'],
    codeSnippetTitle: 'VHDL Entity + Architecture Synchronous Counter',
    codeLanguage: 'vhdl',
    codeSnippet: `library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

entity up_counter is
  generic (WIDTH : positive := 8);
  port (
    clk   : in  std_logic;
    rst_n : in  std_logic;
    en    : in  std_logic;
    count : out unsigned(WIDTH-1 downto 0)
  );
end entity;

architecture rtl of up_counter is
  signal cnt_r : unsigned(WIDTH-1 downto 0);
begin
  process(clk, rst_n)
  begin
    if rst_n = '0' then
      cnt_r <= (others => '0');
    elsif rising_edge(clk) then
      if en = '1' then cnt_r <= cnt_r + 1; end if;
    end if;
  end process;
  count <= cnt_r;
end architecture;`,
    labKind: 'hdl-live-compare',
    labTitle: 'VHDL vs. SystemVerilog Side-by-Side Lab',
    labPrompt: 'Select VHDL inside the HDL Live Comparator to inspect its strict typing, `entity`/`architecture` split, and `std_logic` safety.',
    learningObjectives: [
      'Understand VHDL’s separation of `entity` (pins/generics) and `architecture` (internal logic)',
      'Explain why VHDL’s strict type system (`std_logic`, `unsigned`, `signed`) prevents silent width truncation bugs',
      'Know where VHDL dominates in industry compared to SystemVerilog',
    ],
    plainEnglishIntro:
      'Born from a U.S. Department of Defense initiative (VHSIC Hardware Description Language) and standardized as IEEE 1076, **VHDL** takes the opposite philosophy from Verilog: it is **verbose, case-insensitive, and ruthlessly strongly typed**. You cannot accidentally add a 5-bit vector to an 8-bit vector or mix signed and unsigned math—the VHDL compiler refuses to compile until every bit and type matches explicitly.',
    analogyTitle: 'An Aviation Pre-Flight Checklist With Zero Shortcuts',
    analogyBody:
      'Verilog lets you fly quickly with shorthand notation—even if you accidentally plug a 4-bit wire into an 8-bit port. VHDL acts like an aerospace safety inspector forcing you to sign off every exact wire width and numeric type before takeoff.',
    coreConcepts: [
      {
        title: '`entity` and `architecture` Split',
        beginnerExplanation: '`entity` declares the chip’s external pins and generics; `architecture` defines the internal circuit—and one entity can even have multiple architectures (e.g., `rtl` vs. `behavioral`).',
        engineeringDepth: 'Cleanly separating interface from implementation enables rapid architectural swapping during system exploration.',
        realUsage: 'Standard across European semiconductor labs, defense contractors, and NASA/ESA space hardware.',
      },
      {
        title: 'Strict Typing (`std_logic` & `numeric_std`)',
        beginnerExplanation: 'VHDL uses 9-valued `std_logic` (`U, X, 0, 1, Z, W, L, H, -`) and forces explicit `unsigned`/`signed` conversions via `ieee.numeric_std`.',
        engineeringDepth: 'Silent zero-extension or truncation bugs that sneak past Verilog compilers are caught instantly at compile time in VHDL.',
        realUsage: 'Major reason VHDL remains preferred in safety-critical avionics (DO-254) and medical FPGAs.',
      },
      {
        title: 'Mixed-Language Co-Simulation',
        beginnerExplanation: 'Real-world SoCs frequently mix VHDL IP blocks with SystemVerilog UVM testbenches in the same simulator!',
        engineeringDepth: 'Commercial simulators (Questa, Xcelium, VCS) and synthesizers seamlessly instantiate VHDL entities inside SystemVerilog and vice versa.',
        realUsage: 'Knowing how to read VHDL even as a SystemVerilog engineer makes you dramatically more versatile.',
      },
    ],
    visualSteps: [
      {
        title: 'Import IEEE Libraries',
        narration: 'Include `ieee.std_logic_1164` for 9-state signals and `ieee.numeric_std` for clean signed/unsigned arithmetic.',
        takeaway: 'Always use standard `numeric_std` over legacy vendor packages.',
      },
      {
        title: 'Define the `entity` Boundary',
        narration: 'Declare `generic` parameters and strongly typed `in`/`out` ports with exact bit ranges (`downto`).',
        takeaway: 'Strict port types eliminate silent bit-width connection errors.',
      },
      {
        title: 'Implement `architecture` Processes',
        narration: 'Code concurrent signal assignments and `process(clk)` sequential logic with `rising_edge(clk)`.',
        takeaway: 'VHDL signals (`<=`) behave like hardware nets; `variable` (`:=`) updates immediately inside a process.',
      },
      {
        title: 'Synthesize or Co-Simulate',
        narration: 'Compile with strict type checks into FPGAs/ASICs or co-simulate inside a SystemVerilog UVM environment.',
        takeaway: 'Strict compile-time discipline pays huge dividends in high-reliability hardware.',
      },
    ],
    keyTerms: [
      { term: 'Entity / Architecture', meaning: 'VHDL’s pair separating a module’s external port interface from its internal hardware logic.', example: 'entity alu ... architecture rtl of alu' },
      { term: 'std_logic', meaning: 'IEEE 1164 9-state logic type modeling uninitialized (`U`), unknown (`X`), `0`, `1`, weak, and high-Z.', example: 'signal valid : std_logic;' },
      { term: 'DO-254', meaning: 'Airborne electronic hardware design assurance standard where VHDL is heavily utilized.', example: 'Avionics & aerospace FPGA certification' },
    ],
    quiz: [
      {
        question: 'In VHDL, what is the role of the `entity` block versus the `architecture` block?',
        options: [
          '`entity` defines external ports and generics; `architecture` defines the internal hardware implementation',
          '`entity` is for synthesis; `architecture` is only for comments',
          '`entity` defines analog voltages; `architecture` defines PCB traces',
          'They are obsolete keywords removed in 1993',
        ],
        correctIndex: 0,
        explanation: 'VHDL cleanly separates a block’s external black-box pin interface (`entity`) from its internal circuit logic (`architecture`).',
      },
      {
        question: 'Why is VHDL particularly popular in aerospace, defense, and safety-critical FPGA industries?',
        options: [
          'Its strict strong typing catches width, signedness, and type mismatches immediately at compile time',
          'It allows skipping simulation completely',
          'It compiles faster than physical light',
          'It uses fewer characters than Verilog',
        ],
        correctIndex: 0,
        explanation: 'VHDL’s uncompromising type checking eliminates silent bit-truncation and type-coercion bugs before hardware is ever simulated.',
      },
    ],
  },
  {
    number: 8,
    code: '08',
    id: 'sva-property-specification',
    sectionId: 'hardware-description-languages',
    title: 'SystemVerilog Assertions (SVA) and Property Specification',
    tagline: 'Write concise temporal hardware rules that catch protocol bugs the exact cycle they happen—in both Simulation and Formal.',
    estimatedMinutes: 12,
    primaryUseCases: [
      'Encode exact bus protocol rules (AXI, AHB, Valid/Ready) directly in temporal logic',
      'Power both dynamic UVM simulation monitors and exhaustive Formal Verification engines',
      'Pinpoint root-cause failures instantly at the exact offending signal and clock cycle',
    ],
    fileExtensions: ['.sv', '_sva.sv'],
    industryTools: ['JasperGold', 'VC Formal', 'VCS / Xcelium / Questa'],
    codeSnippetTitle: 'Concurrent SVA Protocol Check: Request Must Get Grant Within 1–4 Cycles',
    codeLanguage: 'systemverilog',
    codeSnippet: `// Implication operator |-> (same cycle) or |=> (next cycle)
property p_req_to_gnt;
  @(posedge clk) disable iff (!rst_n)
  req |-> ##[1:4] gnt;
endproperty

a_req_to_gnt: assert property (p_req_to_gnt)
  else $error("PROTOCOL FAIL: req was not granted within 4 cycles!");

// Confirm the scenario actually happens during simulation/formal
c_req_to_gnt: cover property (p_req_to_gnt);`,
    labKind: 'hdl-live-compare',
    labTitle: 'SVA Temporal Assertion Inspector',
    labPrompt: 'Select SVA in the HDL Comparator to see how `|->`, `|=>`, `##[1:4]`, and `$stable` turn 50 lines of checking code into 3 crisp lines.',
    learningObjectives: [
      'Distinguish Immediate Assertions (combinational/procedural) from Concurrent Clocked Assertions',
      'Use temporal operators (`##1`, `##[1:4]`, `|->`, `|=>`, `$rose`, `$fell`, `$stable`, `$onehot0`) cleanly',
      'Attach SVA checkers non-invasively to RTL modules using the `bind` construct',
    ],
    plainEnglishIntro:
      'Imagine trying to check a rule like *"whenever `valid` goes high and `ready` is low, `data` must remain frozen until `ready` rises"* using ordinary `if` statements and counters—it takes 40 messy lines of state-machine code! **SystemVerilog Assertions (SVA)** express that exact multi-cycle timing rule in **two crystal-clear lines** that run automatically on every single clock cycle in both simulation and formal verification.',
    analogyTitle: 'Automated Speed-Limit & Red-Light Cameras Inside Every Intersection',
    analogyBody:
      'Instead of checking only at the end of a trip whether the car arrived intact (end-of-test checking), SVA puts tiny vigilant cameras inside every internal block—sounding an alarm the exact millisecond any wire breaks a rule.',
    coreConcepts: [
      {
        title: 'Antecedent, Implication (`|->`, `|=>`) & Consequent',
        beginnerExplanation: '`A |-> B` means "if A happens, B must happen starting THIS cycle"; `A |=> B` means "if A happens, B must happen NEXT cycle".',
        engineeringDepth: 'Using implication operators prevents false failures on cycles where the trigger condition `A` isn’t even active (vacuous pass).',
        realUsage: 'Foundation of every AXI, PCIe, and FIFO protocol checker.',
      },
      {
        title: 'Built-In System Functions (`$rose`, `$stable`, `$onehot0`)',
        beginnerExplanation: 'SVA includes ready-made hardware helpers: `$rose(sig)` detects 0→1 edges, `$stable(bus)` proves data didn’t change, `$onehot0(gnt)` proves at most one arbiter grant is active.',
        engineeringDepth: 'Combining `$stable(data)` with `valid && !ready |=> $stable(data)` catches subtle pipeline overwrite bugs on the exact offending clock cycle.',
        realUsage: 'Standard idiom across every CPU and interconnect verification suite.',
      },
      {
        title: 'Non-Invasive `bind` Files',
        beginnerExplanation: 'Instead of cluttering synthesizable RTL with assertion code, teams put SVA in a separate `_sva.sv` file and attach it via `bind`.',
        engineeringDepth: '`bind dut_mod dut_sva u_sva(.*);` connects directly to internal RTL signals without modifying a single character of golden RTL!',
        realUsage: 'Keeps RTL clean for synthesis while giving verification full white-box visibility.',
      },
    ],
    visualSteps: [
      {
        title: 'Identify Critical Hardware Invariants',
        narration: 'List rules that must NEVER break: FIFO never overflows, arbiter grants are mutually exclusive, data holds during stalls.',
        takeaway: 'Good assertions guard both external interfaces and internal bottlenecks.',
      },
      {
        title: 'Express Timing with Sequences & Implication',
        narration: 'Use `##n`, `|->`, `|=>`, and `disable iff (!rst_n)` so assertions stay clean during chip reset.',
        takeaway: 'Always guard clocked properties with `disable iff (!rst_n)`.',
      },
      {
        title: 'Attach Cleanly via `bind`',
        narration: 'Bind external SVA checker modules onto RTL instances for white-box observability without editing RTL.',
        takeaway: 'Zero RTL edits, 100% internal bug visibility.',
      },
      {
        title: 'Reuse Across Simulation & Formal',
        narration: 'Run the exact same SVA files in UVM nightly regressions AND Formal Verification proof engines.',
        takeaway: 'Write assertions once—catch bugs everywhere.',
      },
    ],
    keyTerms: [
      { term: 'Overlapping Implication (`|->`)', meaning: 'Checks the consequent starting on the SAME clock cycle the antecedent completes.', example: 'valid |-> !$isunknown(data)' },
      { term: 'Non-Overlapping Implication (`|=>`)', meaning: 'Checks the consequent starting on the NEXT clock cycle after the antecedent.', example: 'wr_en |=> !empty' },
      { term: 'SVA `bind`', meaning: 'SystemVerilog directive attaching an external assertion module onto an RTL instance.', example: 'bind fifo fifo_sva u_chk(.*);' },
    ],
    quiz: [
      {
        question: 'What is the difference between `|->` and `|=>` in SystemVerilog Assertions?',
        options: [
          '`|->` evaluates the consequent starting on the same clock cycle; `|=>` starts on the next clock cycle',
          '`|->` is for VHDL; `|=>` is for Python',
          '`|->` ignores clocks completely',
          'There is no difference',
        ],
        correctIndex: 0,
        explanation: '`|->` is overlapping implication (same cycle), whereas `|=>` is non-overlapping implication (equivalent to `|-> ##1`).',
      },
      {
        question: 'Why do engineers use SystemVerilog `bind` for SVA checker modules?',
        options: [
          'To attach assertions to internal RTL signals non-invasively without editing the synthesizable RTL files',
          'To permanently lock the chip’s frequency',
          'To merge two GDSII layouts',
          'To disable reset signals',
        ],
        correctIndex: 0,
        explanation: '`bind` cleanly separates verification assertions from production RTL while maintaining full access to internal signals.',
      },
    ],
  },
  {
    number: 9,
    code: '09',
    id: 'gate-level-modeling',
    sectionId: 'hardware-description-languages',
    title: 'Gate-Level Modeling and Structural Hardware Description',
    tagline: 'Read synthesized standard-cell gate netlists, simulate real SDF timing delays, and debug X-propagation before tape-out.',
    estimatedMinutes: 11,
    primaryUseCases: [
      'Inspect post-synthesis and post-route structural Verilog gate netlists (`.v`)',
      'Run Gate-Level Simulation (GLS) with real back-annotated `.sdf` wire and gate delays',
      'Debug timing violations, reset X-propagation, and scan-chain glitches on real foundry cells',
    ],
    fileExtensions: ['.v (Gate Netlist)', '.sdf (Timing Delays)', '_lib.v (Cell Sim Models)'],
    industryTools: ['VCS / Xcelium / Questa (GLS)', 'Fusion Compiler / Genus', 'Verdi Netlist Tracer'],
    codeSnippetTitle: 'Synthesized Structural Gate-Level Netlist Snippet (Standard Cells)',
    codeLanguage: 'verilog',
    codeSnippet: `module sync_adder_netlist (clk, rst_n, a, b, sum);
  input  clk, rst_n, a, b;
  output sum;
  wire   n1, n2;

  // Real foundry standard cells instantiated structurally:
  XOR2_X1_SVT  U_XOR1 (.A(a),  .B(b),   .Y(n1));
  BUF_X2_LVT   U_BUF1 (.A(n1), .Y(n2));
  DFFR_X1_SVT  U_REG0 (.CK(clk), .RN(rst_n), .D(n2), .Q(sum));
endmodule`,
    labKind: 'hdl-live-compare',
    labTitle: 'RTL-to-Gate Structural Netlist Inspector',
    labPrompt: 'Switch to Gate-Level view in the HDL Comparator to see how behavioral RTL maps into real `NAND2`, `XOR2`, `MUX2`, and `DFFR` foundry cells.',
    learningObjectives: [
      'Read structural Verilog netlists instantiating foundry standard cells (`NAND2_X1`, `DFFR_X2`, `ICG`)',
      'Explain why Gate-Level Simulation (GLS) with SDF delays catches bugs invisible in RTL simulation',
      'Understand timing checks (`$setup`, `$hold`) inside standard-cell Verilog simulation models',
    ],
    plainEnglishIntro:
      'Once Logic Synthesis and Physical Design finish, your readable behavioral RTL (`count <= count + 1`) is gone—replaced by a **Gate-Level Netlist**: a massive structural Verilog file instantiating millions of real foundry standard cells (`NAND2_X1_HVT`, `AOI21_X2_SVT`, `DFFR_X1_LVT`) wired together by auto-generated nets (`n_10482`). Engineers read and simulate these netlists during Gate-Level Simulation (GLS) to verify real delays, reset sequences, and DFT scan shifts.',
    analogyTitle: 'Comparing an Architectural Floorplan Against the Actual Electrical Wiring Diagram',
    analogyBody:
      'RTL says "turn on the hallway light when either switch flips." The gate-level netlist lists the exact model numbers of every breaker, wire gauge, and relay terminal bolted inside the wall.',
    coreConcepts: [
      {
        title: 'Zero-Delay vs. Timing-Annotated GLS (SDF)',
        beginnerExplanation: 'Zero-delay GLS checks reset and X-initialization quickly; SDF-annotated GLS injects real picosecond gate and copper wire delays.',
        engineeringDepth: 'If a flip-flop’s `$setup` or `$hold` timing check fails during SDF GLS, the standard-cell model drives `Q = X`, exposing real timing bugs or missing false-path synchronizer timing disables (`tcheck_off`).',
        realUsage: 'Final safety check for boot-up, reset release, and DFT ATPG patterns before Tape-Out.',
      },
      {
        title: 'Understanding Cell Naming Conventions',
        beginnerExplanation: 'Cell names like `ND2D4BWP7T_LVT` encode exact engineering facts: function (`ND2` = 2-input NAND), drive strength (`D4` = 4× drive), track height (`7T`), and threshold (`LVT`).',
        engineeringDepth: 'Reading cell names lets STA and PD engineers spot slow HVT bottlenecks or undersized drivers instantly inside timing reports.',
        realUsage: 'Daily skill for Synthesis, STA, PD, and GLS engineers.',
      },
      {
        title: 'X-Optimism vs. X-Pessimism',
        beginnerExplanation: 'RTL `if (sel)` treats `X` like `0` (dangerous X-optimism!), whereas real gate-level muxes propagate `X` accurately—exposing uninitialized registers!',
        engineeringDepth: 'GLS routinely uncovers missing reset registers that quietly passed RTL simulation due to Verilog’s optimistic `if/else` behavior.',
        realUsage: 'Modern flows also run RTL X-propagation tools (`Xprop`) early to catch these bugs before GLS.',
      },
    ],
    visualSteps: [
      {
        title: 'Synthesis Emits Structural Netlist',
        narration: 'Behavioral code becomes explicit instantiations of foundry standard cells connected by named wires.',
        takeaway: 'Every line represents physical transistors on silicon.',
      },
      {
        title: 'Load Foundry Cell Models & SDF Delays',
        narration: 'Combine the gate netlist with standard-cell Verilog models (containing specify blocks) and extracted `.sdf` delays.',
        takeaway: 'Every gate and wire now carries realistic picosecond timing.',
      },
      {
        title: 'Simulate Reset, Boot & DFT Scan Modes',
        narration: 'Verify power-on reset clears all `X` states cleanly and that scan-shift/capture patterns pass without setup/hold failures.',
        takeaway: 'GLS catches reset race conditions and X-propagation bugs RTL hides.',
      },
      {
        title: 'Debug Failures Back to RTL/SDC',
        narration: 'Trace any `X` or timing violation in Verdi schematic tracer back to the exact cell, synchronizer, or SDC constraint.',
        takeaway: 'Clean GLS delivers rock-solid confidence ahead of silicon fabrication.',
      },
    ],
    keyTerms: [
      { term: 'GLS (Gate-Level Simulation)', meaning: 'Simulating the synthesized/post-route gate netlist with real cell models and SDF timing.', example: 'Post-route min/max SDF GLS' },
      { term: 'SDF (Standard Delay Format)', meaning: 'ASCII file storing exact pin-to-pin gate and interconnect delays for simulation back-annotation.', example: 'chip_max.sdf / chip_min.sdf' },
      { term: 'Drive Strength (`X1`, `X4`)', meaning: 'Relative transistor sizing of a standard cell determining how much wire capacitance it can drive quickly.', example: 'BUF_X4 drives 4× stronger than BUF_X1' },
    ],
    quiz: [
      {
        question: 'Why does Gate-Level Simulation (GLS) often catch uninitialized-register bugs that passed RTL simulation?',
        options: [
          'RTL `if/else` statements can optimistically treat `X` as `0`, whereas gate-level cells propagate `X` pessimistically like real hardware',
          'GLS runs faster than RTL simulation',
          'RTL simulators ignore clock signals',
          'GLS ignores flip-flops completely',
        ],
        correctIndex: 0,
        explanation: 'Gate-level cell models accurately expose unknown `X` states that RTL’s `if (x)` branch silently routes to `else`.',
      },
      {
        question: 'In a foundry standard-cell name like `INV_X4_LVT`, what do `X4` and `LVT` indicate?',
        options: [
          '4× output drive strength and Low-Threshold Voltage (fast switching)',
          '4 input pins and Low-Volume Test',
          '4-bit bus width and Linux Verified Tool',
          '4 nanometer width and Layout Verified Tapeout',
        ],
        correctIndex: 0,
        explanation: 'Standard cell names encode function (`INV`), relative drive strength (`X4`), and transistor threshold flavor (`LVT`/`SVT`/`HVT`).',
      },
    ],
  },

  /* ======================================================================== */
  /* SECTION 3: Verification and simulation languages (Topics 10–13)          */
  /* ======================================================================== */
  {
    number: 10,
    code: '10',
    id: 'sv-verification-testbench',
    sectionId: 'verification-simulation-languages',
    title: 'SystemVerilog Verification and Testbench Programming',
    tagline: 'Unlock SystemVerilog’s OOP classes, randomization constraints, mailboxes, and covergroups for dynamic verification.',
    estimatedMinutes: 12,
    primaryUseCases: [
      'Model packets and bus transactions cleanly using OOP classes (`class`, `extends`, `virtual`)',
      'Generate thousands of corner-case tests via `rand`, `constraint`, and `randomize()`',
      'Measure verification completeness automatically using `covergroup` and cross-coverage',
    ],
    fileExtensions: ['.sv', '.svh'],
    industryTools: ['Synopsys VCS', 'Cadence Xcelium', 'Siemens Questa', 'Verdi Coverage'],
    codeSnippetTitle: 'SystemVerilog Constrained-Random Transaction & Functional Covergroup',
    codeLanguage: 'systemverilog',
    codeSnippet: `class axi_tx;
  rand bit [31:0] addr;
  rand bit [7:0]  burst_len;
  rand bit        is_write;

  // Keep addresses 4-byte aligned & bias bursts toward corner sizes
  constraint c_valid {
    addr[1:0] == 2'b00;
    burst_len dist { 1 := 20, [2:14] := 50, 15 := 30 };
  }

  covergroup cg_tx;
    cp_rw:    coverpoint is_write;
    cp_burst: coverpoint burst_len { bins single={1}; bins max={15}; }
    cx_all:   cross cp_rw, cp_burst;
  endgroup
endclass`,
    labKind: 'verification-lang-lab',
    labTitle: 'Constrained-Random & Verification Language Workbench',
    labPrompt: 'Generate randomized transactions with live constraints and inspect how functional coverage bins fill across seeds.',
    learningObjectives: [
      'Use SystemVerilog OOP classes, inheritance, and polymorphism for modular testbenches',
      'Write clean `rand` / `constraint` distributions (`dist`, `inside`, `solve...before`)',
      'Track verification progress mathematically with `covergroup`, `coverpoint`, and `cross` bins',
    ],
    plainEnglishIntro:
      'While synthesizable RTL uses only a hardware-friendly subset of SystemVerilog, **SystemVerilog Verification** unleashes the full power of an object-oriented software language tailored for hardware! Verification engineers build transaction classes, constraint solvers that automatically invent legal edge-case packets, concurrent `fork/join` threads, inter-process `mailbox` queues, and built-in `covergroup` monitors that mathematically prove every feature was exercised.',
    analogyTitle: 'An Automated Game AI Exploring Every Hidden Room of a Castle',
    analogyBody:
      'Hand-written directed tests walk one fixed hallway. SystemVerilog constrained-random classes unleash an intelligent explorer with rules (constraints) and a map checklist (covergroups) that discovers every secret trapdoor automatically.',
    coreConcepts: [
      {
        title: 'Classes, Inheritance & Dynamic Containers',
        beginnerExplanation: 'Unlike static hardware modules, testbench `class` objects are created dynamically on the fly, passed through queues and mailboxes, and extended cleanly for error-injection tests.',
        engineeringDepth: 'Dynamic arrays, associative arrays (ideal for modeling giant 64-bit sparse memories!), and queues (`[$]`) make writing reference scoreboards effortless.',
        realUsage: 'Every modern SystemVerilog testbench—even lightweight non-UVM ones—uses OOP transactions.',
      },
      {
        title: 'Constraint Solvers & Seed Reproducibility',
        beginnerExplanation: 'Give the simulator a random seed (`+ntb_random_seed=42`) and a set of legal rules (`constraint`), and the solver invents thousands of realistic stress packets.',
        engineeringDepth: 'Because randomization is deterministic per seed, if Nightly Regression Seed #88172 finds a rare bug, any engineer can replay that EXACT failure locally in seconds.',
        realUsage: 'Core engine of modern bug hunting across CPUs, GPUs, and networking chips.',
      },
      {
        title: 'Functional Covergroups & Cross Coverage',
        beginnerExplanation: '`coverpoint` checks individual values (read vs. write); `cross` checks combinations (e.g., Write + Maximum Burst + FIFO Almost Full simultaneously!).',
        engineeringDepth: 'Coverage-driven verification (CDV) analyzes unhit cross bins and tightens constraints until 100% of the verification plan closes.',
        realUsage: 'Direct input to UVM verification closure dashboards.',
      },
    ],
    visualSteps: [
      {
        title: 'Define Transaction Class & Constraints',
        narration: 'Model bus packets with `rand` fields and legal protocol constraints plus corner-case `dist` weights.',
        takeaway: 'Constraints keep stimulus legal while steering toward tough edge cases.',
      },
      {
        title: 'Drive Pins via Virtual Interfaces',
        narration: 'Connect OOP class objects cleanly to static RTL pins through `virtual interface` handles and clocking blocks.',
        takeaway: 'Clocking blocks eliminate testbench-vs-DUT race conditions.',
      },
      {
        title: 'Monitor & Scoreboard Concurrently',
        narration: 'Use `fork...join` threads and mailboxes so Monitors feed observed DUT traffic to self-checking Scoreboards.',
        takeaway: 'Automated checking validates millions of cycles without manual eye-balling.',
      },
      {
        title: 'Sample Covergroups & Close Holes',
        narration: 'Sample `covergroup` bins on every transaction and write focused constraints for any remaining unhit scenarios.',
        takeaway: 'Reproducible seeds + closed covergroups prove thorough verification.',
      },
    ],
    keyTerms: [
      { term: 'Constraint Solver', meaning: 'Built-in simulator engine finding random variable values satisfying all `constraint` rules simultaneously.', example: 'tx.randomize() with { addr < 1024; }' },
      { term: 'Virtual Interface', meaning: 'Handle allowing dynamic SystemVerilog classes to drive and sample static RTL interface pins.', example: 'virtual axi_if vif;' },
      { term: 'Cross Coverage', meaning: 'Tracking simultaneous combinations of two or more functional coverpoints.', example: 'cross cp_rw, cp_burst;' },
    ],
    quiz: [
      {
        question: 'Why are random simulation seeds crucial in constrained-random SystemVerilog verification?',
        options: [
          'They allow any engineer to deterministically reproduce the exact randomized test sequence that triggered a rare bug',
          'They speed up wafer fabrication',
          'They eliminate the need for clocks',
          'They convert SystemVerilog into VHDL',
        ],
        correctIndex: 0,
        explanation: 'Passing the same random seed reproduces the exact same transaction sequence so RTL and DV engineers can debug and verify the fix.',
      },
      {
        question: 'Which SystemVerilog construct measures whether specific combinations of scenarios (like Write + Max Burst) occurred during simulation?',
        options: ['`covergroup` with `cross` coverage', '`always_latch`', '`parameter`', '`wire`'],
        correctIndex: 0,
        explanation: '`cross` coverage inside a `covergroup` verifies that multi-dimensional combinations of events were actually exercised.',
      },
    ],
  },
];
