import type { VlsiLabTopic } from './types.ts';

export const VLSI_LAB_TOPICS_01_TO_10: VlsiLabTopic[] = [
  {
    id: 'intro-interactive-vlsi-labs',
    number: 1,
    code: '01',
    sectionId: 'intro-vlsi-labs',
    title: 'Introduction to Interactive VLSI Labs and Simulations',
    tagline: 'Learning semiconductor engineering by probing real voltages, logic states, waveforms, and layouts interactively.',
    estimatedMinutes: 9,
    plainEnglishIntro:
      'Reading equations about MOSFETs, flip-flops, or timing slack only takes you halfway. Interactive VLSI laboratories let you turn knobs, inject clock pulses, break circuits on purpose, and watch exact physics and digital waveforms react instantaneously—building the hands-on engineering intuition that separates textbook memorization from real silicon mastery.',
    analogyTitle: 'Flight Simulator Before Flying a Real Jet',
    analogyBody:
      'Pilots log hundreds of hours inside flight simulators testing stalls and engine failures safely before ever stepping onto a real runway. Virtual VLSI labs let you burn zero transistors while testing every semiconductor principle.',
    learningObjectives: [
      'Understand why interactive experimentation accelerates VLSI mastery across physics, digital, RTL, and physical design.',
      'Follow the scientific VLSI lab loop: Hypothesize → Apply Stimulus → Measure Waveform → Verify & Debug.',
      'Recognize how browser sandboxes connect directly to real Linux EDA workflows.',
    ],
    labEquipment: [
      'Virtual Signal Generator & Clock Source',
      'Dual-Trace Analog / Digital Waveform Probe',
      'Interactive Parameter Sliders & Pass/Fail Checkers',
    ],
    measuredOutputs: [
      'Real-time voltage/current curves & logic truth states',
      'Timing slack, switching delay, and power telemetry',
      'Verified pass/fail experiment logs',
    ],
    procedureChecklist: [
      'Read the lab objective and predict the expected response before touching a control.',
      'Sweep one parameter at a time in the Interactive Instrument below.',
      'Verify your observation against the Knowledge Check to mark the lab complete.',
    ],
    codeLabel: 'LAB WORKFLOW',
    codeTitle: 'Four-Step Virtual Semiconductor Lab Method',
    codeSnippet: `1. SETUP     -> Choose abstraction level (Physics / Gate / RTL / Physical)
2. STIMULUS  -> Drive input voltage, logic vector, or clock edge
3. OBSERVE   -> Inspect waveform transition, I-V curve, or slack metric
4. ITERATE   -> Modify sizing, logic, or constraints until spec passes`,
    coreConcepts: [
      {
        title: 'Learning Across Four Silicon Abstractions',
        beginnerExplanation:
          'A single chip obeys physics at the transistor level, Boolean algebra at the gate level, concurrency at the RTL level, and 2D geometry at the layout level.',
        engineeringDepth:
          'Virtual labs link these layers visually so you see how transistor resistance drives RC wire delay, which in turn determines digital Setup Slack.',
        experimentTip:
          'Use the Abstraction Selector in the workbench below to compare continuous analog voltage against discrete 0/1 logic thresholds.',
      },
      {
        title: 'Safe Failure & Intentional Bug Injection',
        beginnerExplanation:
          'In a real electronics lab, wiring VDD to ground melts your breadboard. In a virtual VLSI lab, triggering a hold violation or reverse-breakdown shows you exactly WHY it fails with zero damage.',
        engineeringDepth:
          'Real verification engineers intentionally inject bugs ("mutation testing") to prove their testbenches and assertions actually catch failures.',
        experimentTip:
          'Try pushing clock speed too high or lowering rise-time slopes to observe how clean square waves distort.',
      },
      {
        title: 'Quantitative Observation Over Guessing',
        beginnerExplanation:
          'Always record exact numbers—nanoseconds, millivolts, microamps, or picoseconds of slack—just as industry engineers log QoR metrics.',
        engineeringDepth:
          'Comparing two simulation runs quantitatively reveals whether a design tweak improved PPA or merely shifted a bottleneck elsewhere.',
        experimentTip:
          'Move the waveform cursor to measure exact 50%-to-50% propagation delay across transitions.',
      },
    ],
    visualTitle: 'Interactive VLSI Laboratory Experimentation Loop',
    visualSteps: [
      {
        title: 'Define Experiment Spec',
        caption: 'Select circuit topology, target clock, or semiconductor operating corner.',
        highlightNode: 0,
      },
      {
        title: 'Apply Live Stimulus',
        caption: 'Drive bias voltage, binary patterns, or multi-cycle clock pulses.',
        highlightNode: 1,
      },
      {
        title: 'Probe & Measure',
        caption: 'Inspect live I-V curves, waveforms, timing paths, and die heatmaps.',
        highlightNode: 2,
      },
      {
        title: 'Verify & Refine',
        caption: 'Diagnose violations, adjust design parameters, and confirm spec closure.',
        highlightNode: 3,
      },
    ],
    labEngine: 'lab-bench-setup',
    labInstrumentTitle: 'Virtual Lab & Dual-Trace Signal Probe Workbench',
    keyTerms: [
      { term: 'Stimulus', meaning: 'Controlled input voltages, logic patterns, or clock signals applied to a circuit under test.' },
      { term: 'Abstraction Layer', meaning: 'Level of modeling detail—ranging from quantum/SPICE physics up to RTL and architecture.' },
      { term: 'Waveform Probe', meaning: 'Virtual oscilloscope tracing signal value changes over simulated time.' },
      { term: 'Corner Sweep', meaning: 'Systematically varying voltage, temperature, or frequency to test operating margins.' },
      { term: 'DUT', meaning: 'Device (or Design) Under Test—the circuit or RTL block being evaluated in the lab.' },
      { term: 'Golden Reference', meaning: 'Known-correct expected output used to verify simulation results automatically.' },
    ],
    quiz: [
      {
        question: 'Why do semiconductor engineers rely heavily on virtual simulation labs before fabricating physical silicon?',
        options: [
          'Because real silicon transistors cannot carry current',
          'Because virtual labs let engineers test edge cases, inject faults, and measure picosecond behavior safely without multi-million-dollar fabrication costs',
          'Because oscilloscopes do not work on chips',
          'Because virtual labs replace all physics',
        ],
        correctIndex: 1,
        explanation:
          'Virtual simulation enables rapid iteration, deep internal node visibility, and exhaustive corner testing long before committing to expensive silicon masks.',
      },
      {
        question: 'What is the best practice when sweeping parameters in a VLSI simulation lab?',
        options: [
          'Change five unrelated sliders randomly at once',
          'Predict the expected effect, sweep one parameter at a time, and record quantitative output changes',
          'Ignore waveforms and only read file names',
          'Skip reset initialization',
        ],
        correctIndex: 1,
        explanation:
          'Isolating one variable at a time lets you clearly link cause and effect—such as how gate width changes delay or how VDD changes power.',
      },
    ],
  },
  {
    id: 'virtual-labs-simulators-eda-environments',
    number: 2,
    code: '02',
    sectionId: 'intro-vlsi-labs',
    title: 'Understanding Virtual Laboratories, Simulators and EDA Environments',
    tagline: 'How SPICE circuit solvers, event-driven RTL simulators, and layout engines model different silicon physics.',
    estimatedMinutes: 10,
    plainEnglishIntro:
      'A single virtual lab cannot use the same mathematical solver for everything. Solving differential equations for every electron inside a 10-billion-transistor CPU would take longer than the age of the universe! Instead, semiconductor labs match the right simulator engine to the right job: SPICE for transistor voltages, Event-Driven HDL simulators for RTL logic, Static Timers for GHz paths, and Geometric engines for physical layouts.',
    analogyTitle: 'Microscope, Magnifying Glass & Satellite Map',
    analogyBody:
      'You use a microscope to inspect a single cell, a magnifying glass to read fine print, and a satellite map to plan cross-country highways. SPICE, RTL simulators, and P&R engines give you those exact zoom levels on silicon.',
    learningObjectives: [
      'Match each engineering problem to the correct simulator engine (TCAD, SPICE, Event-Driven HDL, STA, P&R).',
      'Understand the fundamental trade-off between physical accuracy and simulation speed.',
      'Compare browser-based educational sandboxes with local Linux open-source and commercial EDA environments.',
    ],
    labEquipment: [
      'Analog SPICE Solver (Continuous Voltage & Current)',
      'Digital Event-Driven Simulator (Discrete 0/1/X/Z)',
      'Physical Layout & Timing Analyzer',
    ],
    measuredOutputs: [
      'Simulation speed vs. physical fidelity comparison',
      'Analog waveform slew vs. digital threshold crossing',
      'Model compatibility across lab stages',
    ],
    procedureChecklist: [
      'Switch between Physics (SPICE), Digital (RTL), and Physical views in the workbench.',
      'Observe how rise time affects analog slew while digital views abstract it into crisp logic edges.',
      'Note which simulator belongs to each stage of a chip project.',
    ],
    codeLabel: 'SIMULATOR SPECTRUM',
    codeTitle: 'Speed vs. Accuracy Across Semiconductor Simulators',
    codeSnippet: `TCAD (Device Physics)   -> ~1 transistor   | Solves Poisson & Drift-Diffusion PDEs (hours)
SPICE (Ngspice/Spectre) -> ~10–10K gates   | Solves KCL/KVL nonlinear ODEs (minutes)
RTL Sim (VCS/Verilator) -> ~1M–100M gates  | Event-driven / cycle-accurate logic (seconds)
FPGA / Emulator         -> Full 10B+ SoC   | Hardware-accelerated MHz execution (real-time)`,
    coreConcepts: [
      {
        title: 'Continuous-Time SPICE vs. Discrete-Event Digital',
        beginnerExplanation:
          'SPICE slices time into tiny picosecond steps and computes exact decimal voltages (like 0.437 V). Digital simulators jump directly from one signal toggle to the next, running thousands of times faster.',
        engineeringDepth:
          'SPICE uses Modified Nodal Analysis (MNA) and Newton-Raphson iteration to solve nonlinear BSIM transistor equations, whereas digital simulators maintain a discrete event queue across IEEE 1800 scheduling regions.',
        experimentTip:
          'Toggle "Rise/Fall Slew" in the lab bench below to see the exact analog transition region where digital logic sees an undefined X zone.',
      },
      {
        title: 'Why Accuracy-Speed Hierarchy Powers Real Tape-Outs',
        beginnerExplanation:
          'Engineers characterize individual standard cells once with slow, ultra-accurate SPICE—then pack those timing numbers into fast `.lib` tables so full-chip STA runs in minutes.',
        engineeringDepth:
          'This hierarchical abstraction chain (TCAD → SPICE → Liberty → STA/RTL) lets teams verify billion-transistor systems with sub-picosecond confidence.',
        experimentTip:
          'Notice how changing abstraction modes preserves the same underlying clock signal while showing different engineering metrics.',
      },
      {
        title: 'Browser Labs vs. Desktop Linux EDA Suites',
        beginnerExplanation:
          'Browser sandboxes give instant zero-install intuition; Linux EDA suites (Verilator, Yosys, OpenROAD, Ngspice, VCS, Innovus) handle massive multi-file chip repositories and foundry PDKs.',
        engineeringDepth:
          'Mastering concepts interactively first makes learning command-line Linux EDA tools 3x faster because you already understand what every switch controls.',
        experimentTip:
          'Use the sample scripts in every lab here as ready-to-run templates when you install local open-source tools.',
      },
    ],
    visualTitle: 'Hierarchy of Virtual Semiconductor Simulation Engines',
    visualSteps: [
      {
        title: 'TCAD & SPICE Solvers',
        caption: 'Models carrier transport and exact transistor voltages/currents for cells & analog.',
        highlightNode: 0,
      },
      {
        title: 'Event-Driven RTL Simulators',
        caption: 'Evaluates concurrent Verilog/SystemVerilog logic across millions of cycles.',
        highlightNode: 1,
      },
      {
        title: 'Synthesis & STA Engines',
        caption: 'Uses SPICE-characterized `.lib` models to time every path statically.',
        highlightNode: 2,
      },
      {
        title: 'Physical & Sign-Off Engines',
        caption: 'Simulates 2D/3D layout geometry, wire RC parasitics, and manufacturing rules.',
        highlightNode: 3,
      },
    ],
    labEngine: 'lab-bench-setup',
    labInstrumentTitle: 'Virtual Lab & Dual-Trace Signal Probe Workbench',
    keyTerms: [
      { term: 'TCAD', meaning: 'Technology CAD—finite-element physics simulator modeling silicon doping and electric fields.' },
      { term: 'MNA', meaning: 'Modified Nodal Analysis—matrix math used by SPICE to solve circuit node voltages.' },
      { term: 'Event Queue', meaning: 'Time-ordered scheduler inside digital simulators processing only active signal transitions.' },
      { term: 'Slew Rate', meaning: 'Transition time (typically 10%–90% or 20%–80%) taken for a voltage edge to rise or fall.' },
      { term: 'Logic Threshold', meaning: 'Voltage levels (VIL / VIH) separating valid digital 0, undefined X, and valid digital 1.' },
      { term: 'Compact Model', meaning: 'Physics-based transistor equation set (such as BSIM-CMG) evaluated rapidly inside SPICE.' },
    ],
    quiz: [
      {
        question: 'Why don’t chip designers run full transistor-level SPICE simulation on an entire 10-billion-transistor SoC?',
        options: [
          'Because SPICE cannot model MOSFETs',
          'Because solving nonlinear differential equations for billions of transistors simultaneously is computationally infeasible; teams use SPICE for cells/analog and abstract to RTL/STA for full chips',
          'Because digital logic does not use voltage',
          'Because SPICE only runs on mobile phones',
        ],
        correctIndex: 1,
        explanation:
          'Hierarchical abstraction uses slow high-accuracy SPICE to characterize standard cells into `.lib` tables, unlocking fast full-chip RTL simulation and STA.',
      },
      {
        question: 'What is the core difference between continuous-time SPICE simulation and discrete event-driven RTL simulation?',
        options: [
          'SPICE solves continuous voltages and currents across small time steps, whereas event-driven simulators evaluate discrete logic states only when signals change',
          'RTL simulation cannot simulate clock edges',
          'SPICE only outputs binary 0 and 1',
          'Event-driven simulators solve atomic quantum equations',
        ],
        correctIndex: 0,
        explanation:
          'SPICE tracks exact analog waveforms (volts & amps); event-driven simulators jump directly between digital toggle events for orders-of-magnitude faster speed.',
      },
    ],
  },
  {
    id: 'simulation-models-inputs-outputs-waveforms',
    number: 3,
    code: '03',
    sectionId: 'intro-vlsi-labs',
    title: 'Understanding Simulation Models, Inputs, Outputs and Waveforms',
    tagline: 'Reading analog traces, 4-state digital buses, timing cursors, propagation delays, and X/Z unknowns like a pro.',
    estimatedMinutes: 10,
    plainEnglishIntro:
      'Every VLSI lab revolves around four ingredients: a Simulation Model describing the hardware, Stimulus Inputs driving voltages or bit patterns, Response Outputs computed by the engine, and Waveforms displaying how every signal evolves over time. Learning to read waveforms fluently—spotting setup alignment, propagation delay, hex bus values, and red X unknowns—is an essential everyday skill for every chip engineer.',
    analogyTitle: 'Reading an Electrocardiogram (ECG) Heart Monitor',
    analogyBody:
      'To an untrained eye an ECG is just green squiggles, but a doctor reads every peak and spacing in half a second. Similarly, a VLSI engineer glances at a waveform window and immediately spots clock-edge alignment, glitches, and reset bugs.',
    learningObjectives: [
      'Interpret 4-state digital waveforms (0, 1, X unknown, Z high-impedance) and multi-bit hex/binary buses.',
      'Measure propagation delay (`t_pd`), clock period (`T`), duty cycle, and rise/fall time using waveform cursors.',
      'Distinguish behavioral RTL models, gate-level netlist models, and transistor SPICE models.',
    ],
    labEquipment: [
      'Waveform Time-Base & Cursor Measurement Tool',
      'Multi-Mode Stimulus Generator (Clock, Step, Pulse, Ramp)',
      'Analog-to-Digital Threshold Comparator',
    ],
    measuredOutputs: [
      'Exact cursor timestamp (ns) and voltage (V)',
      'Digital decoded logic state (0 / 1 / X)',
      'Propagation delay & frequency readout',
    ],
    procedureChecklist: [
      'Switch stimulus waveform shapes (Square Clock, Single Pulse, Step Response) in the bench below.',
      'Drag the Measurement Cursor across rising and falling edges to observe the exact voltage vs. digital state.',
      'Increase Slew Time and note how the analog transition widens the uncertain X threshold zone.',
    ],
    codeLabel: 'VCD / WAVEFORM SPEC',
    codeTitle: 'How Digital Simulators Record Signal Transitions Over Time',
    codeSnippet: `$timescale 1ns / 1ps        // Time unit = 1 ns, precision = 1 ps
// Time  | clk | rst_n | data[7:0] | Meaning
//   0ns |  0  |   0   |   8'hXX   | Uninitialized X before reset propagates
//  10ns |  1  |   0   |   8'h00   | Clean synchronous reset clears output
//  20ns |  1  |   1   |   8'hA5   | Valid rising-edge data capture (0xA5)
//  30ns |  1  |   1   |   8'h5A   | Next clock cycle updates bus cleanly`,
    coreConcepts: [
      {
        title: 'Deciphering 0, 1, X, and Z on Digital Waveforms',
        beginnerExplanation:
          'Green 0/1 lines are healthy logic levels; red X lines mean "unknown" (usually an uninitialized flip-flop or two gates fighting on one wire); blue Z lines mean "high-impedance" (disconnected tri-state bus).',
        engineeringDepth:
          'Finding the very first timestamp where a red X originates—called "tracing the first X"—is the single fastest debugging habit in RTL simulation.',
        experimentTip:
          'Slide the cursor right onto a slow analog slope in the probe below to see why voltages between VIL and VIH trigger undefined X states.',
      },
      {
        title: 'Clock Edges, Propagation Delay & Timescales',
        beginnerExplanation:
          'Nothing in physics happens instantaneously. Even after a clock ticks or an input flips, the output reacts after a finite propagation delay (`t_pd` or `t_ck2q`).',
        engineeringDepth:
          'Verilog `` `timescale 1ns/1ps `` defines both delay unit and rounding precision; mismatched timescales across files are a famous source of simulation timing bugs.',
        experimentTip:
          'Compare the input trace against the delayed output trace in the dual-trace workbench to see real propagation lag.',
      },
      {
        title: 'Behavioral vs. Structural vs. Physical Models',
        beginnerExplanation:
          'The same 4-bit adder can be simulated as 1 line of behavioral RTL (`sum = a + b`), as 30 structural logic gates, or as 180 SPICE transistors—trading speed for increasing physical realism.',
        engineeringDepth:
          'Co-verifying behavioral models against gate-level SDF-annotated models confirms that real delays never break logical behavior.',
        experimentTip:
          'Notice how behavioral models jump cleanly on edges while physical models exhibit exponential RC charging tails.',
      },
    ],
    visualTitle: 'Anatomy of a Simulation Run: Model, Stimulus & Waveforms',
    visualSteps: [
      {
        title: 'Hardware Model Load',
        caption: 'Loads SPICE subcircuit, RTL module, or timing-annotated gate netlist.',
        highlightNode: 0,
      },
      {
        title: 'Stimulus Vector Drive',
        caption: 'Injects clocks, resets, input pulses, or voltage sweeps over simulated time.',
        highlightNode: 1,
      },
      {
        title: 'Solver Evaluation',
        caption: 'Computes node voltages or discrete logic transitions across timestamps.',
        highlightNode: 2,
      },
      {
        title: 'Waveform Probe Analysis',
        caption: 'Inspects cursors, hex buses, propagation delays, and X/Z anomalies.',
        highlightNode: 3,
      },
    ],
    labEngine: 'lab-bench-setup',
    labInstrumentTitle: 'Virtual Lab & Dual-Trace Signal Probe Workbench',
    keyTerms: [
      { term: 'Propagation Delay (t_pd)', meaning: 'Time elapsed between a 50% input transition and the resulting 50% output transition.' },
      { term: 'Timescale', meaning: 'Simulator directive defining base time unit and rounding precision (e.g., 1ns / 1ps).' },
      { term: 'Unknown State (X)', meaning: '4-state logic value indicating uninitialized memory, bus contention, or mid-rail voltage.' },
      { term: 'High-Impedance (Z)', meaning: 'Electrically disconnected output pin that neither drives high nor low.' },
      { term: 'Duty Cycle', meaning: 'Percentage of a clock period during which the clock stays logic HIGH (ideally 50%).' },
      { term: 'Bus Radix', meaning: 'Display format for multi-bit waveform signals (Hexadecimal, Binary, Unsigned, or Signed Decimal).' },
    ],
    quiz: [
      {
        question: 'On a digital RTL waveform viewer, what does a red `X` signal trace typically indicate?',
        options: [
          'Maximum clock frequency achieved',
          'An unknown logic state caused by an uninitialized flip-flop, missing reset, or multiple drivers fighting on the same net',
          'A cleanly grounded wire',
          'Successful tape-out sign-off',
        ],
        correctIndex: 1,
        explanation:
          'Red `X` states warn of uninitialized storage, contention, or timing violations; always trace back to the earliest timestamp where the `X` first appeared.',
      },
      {
        question: 'How is digital Propagation Delay (`t_pd`) conventionally measured between an input and output waveform?',
        options: [
          'From the start of the simulation to the end of the day',
          'From the 50% voltage point of the input transition to the 50% voltage point of the resulting output transition',
          'By adding VDD and VSS together',
          'By counting lines of Verilog code',
        ],
        correctIndex: 1,
        explanation:
          'Measuring 50%-to-50% crossing points gives a consistent, repeatable definition of gate and wire delay across analog and digital views.',
      },
    ],
  },
  {
    id: 'setting-up-virtual-vlsi-lab',
    number: 4,
    code: '04',
    sectionId: 'intro-vlsi-labs',
    title: 'Setting Up a Virtual VLSI Engineering Laboratory',
    tagline: 'Building a zero-cost, industry-aligned Linux open-source silicon workstation on your own laptop.',
    estimatedMinutes: 10,
    plainEnglishIntro:
      'Ten years ago you needed a $250,000 university lab license just to synthesize a gate or inspect a GDSII chip layout. Today, anyone with a standard laptop (Linux, macOS, or Windows WSL2) can install a complete open-source VLSI laboratory—including Verilator, Icarus Verilog, cocotb, GTKWave, Ngspice, Xschem, Yosys, OpenROAD, Magic, Netgen, and the real SkyWater 130nm foundry PDK—for free!',
    analogyTitle: 'Turning Your Laptop Into a Portable Silicon Workshop',
    analogyBody:
      'Just as modern musicians record studio-quality albums on a laptop instead of renting million-dollar studios, open-source EDA containers put a real RTL-to-GDSII silicon lab right on your desk.',
    learningObjectives: [
      'Assemble a complete zero-cost open-source VLSI toolchain covering SPICE, RTL, Verification, Synthesis, and P&R.',
      'Use reproducible Linux/Docker containers (like IIC-OSIC-TOOLS or OpenLane 2) to avoid messy dependency conflicts.',
      'Organize clean project folders with Git and Makefiles for repeatable lab experiments.',
    ],
    labEquipment: [
      'Linux / Windows WSL2 + Docker Container Runtime',
      'Open-Source RTL & Verif: Verilator, Icarus, cocotb, GTKWave',
      'Open-Source Analog & P&R: Ngspice, Xschem, Yosys, OpenROAD, KLayout, SKY130 PDK',
    ],
    measuredOutputs: [
      'Verified tool-version health check across all lab stages',
      'Reproducible Makefile build & waveform launch',
      'Ready-to-run SKY130 open PDK environment',
    ],
    procedureChecklist: [
      'Review the complete open-source lab setup commands below (works on Ubuntu / WSL2 / Docker).',
      'Test stimulus, clock period, and probe cursors in the virtual workbench to validate signal flow.',
      'Use this exact stack when expanding any lab into a GitHub portfolio project.',
    ],
    codeLabel: 'BASH / DOCKER SETUP',
    codeTitle: 'One-Command Open-Source VLSI Virtual Lab Setup (Ubuntu / WSL2 / Docker)',
    codeSnippet: `# Option A: Instant All-in-One Open Silicon Container (Analog + Digital + SKY130 PDK)
$ docker pull hpretl/iic-osic-tools:latest

# Option B: Native Ubuntu / Windows WSL2 Core Digital & SPICE Lab Install
$ sudo apt update && sudo apt install -y \
    verilator iverilog gtkwave yosys ngspice magic klayout python3-pip git make
$ pip install cocotb pytest volare

# Verify your virtual lab workbench is live:
$ verilator --version && yosys -V && ngspice -v && magic --version`,
    coreConcepts: [
      {
        title: 'Complete Open-Source Stack Mirroring Industry',
        beginnerExplanation:
          'Every commercial tool has an open-source counterpart that teaches the exact same engineering principles: Verilator/Icarus ↔ VCS, cocotb ↔ UVM, Yosys ↔ Design Compiler, OpenROAD ↔ Innovus, Magic/KLayout ↔ Calibre, Ngspice ↔ Spectre.',
        engineeringDepth:
          'Open PDKs like SkyWater SKY130 (130nm), GlobalFoundries GF180MCU, and IHP SG13G2 include real foundry SPICE models, standard cells, and DRC/LVS rules—you can even fabricate real chips via TinyTapeout!',
        experimentTip:
          'Keep your lab scripts modular (separate `rtl/`, `tb/`, `sim/`, `synth/`) right from Day 1.',
      },
      {
        title: 'Containers & WSL2 Eliminate Install Headaches',
        beginnerExplanation:
          'Compiling 15 EDA tools from source manually can take all weekend. Pre-built Docker images like `iic-osic-tools` and Nix-based OpenLane 2 boot a tested, version-pinned VLSI lab in minutes.',
        engineeringDepth:
          'Containerized labs mirror real industry CAD environments (Apptainer/Lmod) where exact binary versions are pinned for reproducible results.',
        experimentTip:
          'Windows users should enable WSL2 (Ubuntu 24.04) with WSLg graphics so GTKWave, Xschem, and KLayout open seamlessly.',
      },
      {
        title: 'Automating Every Lab With GNU Make & Git',
        beginnerExplanation:
          'Never retype long 200-character compiler commands by hand. A 15-line `Makefile` lets you type `make sim`, `make wave`, and `make synth` cleanly every time.',
        engineeringDepth:
          'Committing RTL, testbenches, and Makefiles (while `.gitignore`-ing `.vcd`, `obj_dir/`, and build artifacts) creates crisp GitHub portfolios recruiters love.',
        experimentTip:
          'Try switching stimulus modes and timing scales in the virtual probe below before diving into Physics Lab 05.',
      },
    ],
    visualTitle: 'Complete Local & Cloud Virtual VLSI Lab Stack',
    visualSteps: [
      {
        title: 'Linux / WSL2 / Docker Base',
        caption: 'Provides deterministic POSIX environment, Bash, Git, Python, and GNU Make.',
        highlightNode: 0,
      },
      {
        title: 'SPICE & Analog Suite',
        caption: 'Xschem + Ngspice + SKY130 models for transistor physics and CMOS labs.',
        highlightNode: 1,
      },
      {
        title: 'RTL & Verification Suite',
        caption: 'Verilator, Icarus Verilog, cocotb, SymbiYosys, and GTKWave/Surfer.',
        highlightNode: 2,
      },
      {
        title: 'RTL-to-GDSII Suite',
        caption: 'Yosys, OpenROAD, OpenSTA, Magic, Netgen, and KLayout for virtual tape-out.',
        highlightNode: 3,
      },
    ],
    labEngine: 'lab-bench-setup',
    labInstrumentTitle: 'Virtual Lab & Dual-Trace Signal Probe Workbench',
    keyTerms: [
      { term: 'WSL2', meaning: 'Windows Subsystem for Linux enabling native Linux EDA tools and GUI apps directly on Windows.' },
      { term: 'Docker Container', meaning: 'Isolated pre-configured software package bundling pinned EDA binaries and PDKs cleanly.' },
      { term: 'SKY130 PDK', meaning: 'Open-source 130nm CMOS foundry Process Design Kit released by SkyWater and Google.' },
      { term: 'TinyTapeout', meaning: 'Accessible educational shuttle program fabricating student open-source ASIC designs on real silicon.' },
      { term: 'GTKWave / Surfer', meaning: 'Fast open-source digital waveform viewers reading VCD and FST simulation dumps.' },
      { term: 'Makefile', meaning: 'Automation recipe standardizing build, simulate, lint, and synthesis commands in one word.' },
    ],
    quiz: [
      {
        question: 'Which open-source tool combination closely mirrors a commercial RTL-to-GDSII digital ASIC flow?',
        options: [
          'Photoshop + Excel + PowerPoint',
          'Verilator/Icarus (Sim) + Yosys (Synthesis) + OpenROAD/OpenSTA (P&R/STA) + Magic/Netgen/KLayout (DRC/LVS)',
          'HTML + CSS + SQLite',
          'Notepad + Calculator',
        ],
        correctIndex: 1,
        explanation:
          'This open-source silicon stack covers simulation, synthesis, placement, routing, static timing, and DRC/LVS sign-off on real open PDKs like SKY130.',
      },
      {
        question: 'Why do VLSI learners and engineers prefer pre-built Docker containers (like `iic-osic-tools`) for setting up a virtual lab?',
        options: [
          'Because Docker replaces Verilog syntax',
          'Because containers bundle compatible, version-pinned EDA tools and PDKs with zero manual dependency conflicts',
          'Because Docker makes transistors physically smaller',
          'Because Linux cannot run Make without Docker',
        ],
        correctIndex: 1,
        explanation:
          'Containerized toolchains eliminate broken library versions and guarantee identical lab behavior across laptops and operating systems.',
      },
    ],
  },
  {
    id: 'semiconductor-physics-atomic-simulator',
    number: 5,
    code: '05',
    sectionId: 'semiconductor-physics-labs',
    title: 'Semiconductor Physics and Atomic Structure Simulator',
    tagline: 'Interactive Energy Band, Fermi Level, Donor/Acceptor Doping, and Temperature Carrier Lab.',
    estimatedMinutes: 11,
    plainEnglishIntro:
      'Why does adding just 1 phosphorus atom per million silicon atoms increase electrical conductivity by over 10,000 times? In this hands-on physics simulator, you will dope intrinsic silicon with N-type donors (Phosphorus/Arsenic) or P-type acceptors (Boron), heat up the crystal lattice, and watch the Fermi Energy Level (`E_F`) shift across the 1.12 eV Silicon Bandgap while electron (`n`) and hole (`p`) concentrations obey the Mass-Action Law (`n · p = n_i²`).',
    analogyTitle: 'Two-Story Stadium With a Tunable Escalator',
    analogyBody:
      'Think of the Valence Band as the crowded lower deck and the Conduction Band as the open upper running track separated by a 1.12 eV stair gap. Doping installs extra electrons right beneath the upper deck (N-type) or open seats right above the lower deck (P-type).',
    learningObjectives: [
      'Observe how N-type donor doping pulls the Fermi Level `E_F` toward the Conduction Band `E_C` and P-type acceptor doping pulls `E_F` toward the Valence Band `E_V`.',
      'Calculate majority and minority carrier concentrations using the Mass-Action Law (`n · p = n_i²`).',
      'See how rising temperature increases intrinsic carrier density `n_i` exponentially, driving silicon toward intrinsic behavior.',
    ],
    labEquipment: [
      'Interactive Silicon Energy Band Diagram (E_C, E_i, E_F, E_V)',
      'Logarithmic Doping Injector (N-Type Donor / Intrinsic / P-Type Acceptor)',
      'Crystal Temperature Controller (250 K – 450 K)',
    ],
    measuredOutputs: [
      'Fermi Level Offset `(E_F - E_i)` in eV',
      'Electron (`n`) and Hole (`p`) concentrations (cm⁻³)',
      'Material classification (N-Type / Intrinsic / P-Type) & conductivity shift',
    ],
    procedureChecklist: [
      'Start in Intrinsic Silicon at 300 K and verify `n = p = n_i ≈ 1.5 × 10¹⁰ cm⁻³` with `E_F` centered in the gap.',
      'Switch to N-Type doping at `10¹⁷ cm⁻³` and observe `E_F` jump close to `E_C` while holes drop to `~10³ cm⁻³`.',
      'Raise Temperature to 450 K and watch `n_i` surge orders of magnitude—explaining why hot chips leak more current!',
    ],
    codeLabel: 'PHYSICS EQUATIONS',
    codeTitle: 'Silicon Carrier Statistics & Mass-Action Equations',
    codeSnippet: `Silicon Bandgap (300 K):   Eg  = 1.12 eV
Intrinsic Concentration:   ni(T) ∝ T^(3/2) * exp(-Eg / (2 * k * T))  ≈ 1.5e10 cm^-3 @ 300K
Mass-Action Law:           n * p = ni^2
N-Type (ND >> ni):         n ≈ ND,   p ≈ ni^2 / ND,   EF - Ei = +kT * ln(ND / ni)
P-Type (NA >> ni):         p ≈ NA,   n ≈ ni^2 / NA,   EF - Ei = -kT * ln(NA / ni)`,
    coreConcepts: [
      {
        title: 'Fermi Level Position Predicts Carrier Dominance',
        beginnerExplanation:
          'The Fermi Level `E_F` is the statistical energy watermark where the probability of finding an electron is 50%. The closer `E_F` sits to `E_C`, the more free electrons swarm in the conduction band.',
        engineeringDepth:
          'Every 60 mV shift of `E_F` toward `E_C` at 300 K multiplies free electron concentration by 10x—directly governing transistor threshold voltage `V_th` and junction built-in potential `V_bi`.',
        experimentTip:
          'Compare `N_D = 10¹⁵` vs. `N_D = 10¹⁸ cm⁻³` in the simulator below and watch `E_F` climb toward `E_C`.',
      },
      {
        title: 'Mass-Action Law Suppresses Minority Carriers',
        beginnerExplanation:
          'Adding donor electrons does not leave holes unchanged—extra electrons quickly recombine with existing holes so the product `n · p` stays locked at `n_i²`.',
        engineeringDepth:
          'At `N_D = 10¹⁶ cm⁻³` and 300 K, electrons are `10¹⁶` while minority holes collapse to `~2.25 × 10⁴ cm⁻³`—a 12-order-of-magnitude ratio!',
        experimentTip:
          'Watch the minority carrier readout collapse exponentially as you drag the Doping slider higher.',
      },
      {
        title: 'Thermal Runaway & High-Temperature Leakage',
        beginnerExplanation:
          'Heat shakes covalent silicon bonds loose, creating electron-hole pairs even without doping. Above ~450 K, intrinsic carriers flood lightly doped regions and ruin transistor switching.',
        engineeringDepth:
          'This exponential rise of `n_i(T)` explains why automotive and data-center chips must sign off leakage power and timing at 125°C (`398 K`).',
        experimentTip:
          'Slide Temperature from 300 K up to 450 K at light doping (`10¹⁴`) and watch `E_F` drift back toward mid-gap!',
      },
    ],
    visualTitle: 'Silicon Crystal Doping & Energy Band Mechanism',
    visualSteps: [
      {
        title: 'Pure Intrinsic Lattice',
        caption: '4-valence silicon atoms share covalent bonds; `E_F` sits cleanly at mid-gap `E_i`.',
        highlightNode: 0,
      },
      {
        title: 'Donor / Acceptor Doping',
        caption: 'Phosphorus (Group V) donates free electrons; Boron (Group III) creates mobile holes.',
        highlightNode: 1,
      },
      {
        title: 'Fermi Level Shift',
        caption: '`E_F` rises toward `E_C` (N-type) or drops toward `E_V` (P-type) logarithmically.',
        highlightNode: 2,
      },
      {
        title: 'Thermal Carrier Excitation',
        caption: 'Higher temperatures boost `n_i(T)` exponentially, increasing reverse & off-state leakage.',
        highlightNode: 3,
      },
    ],
    labEngine: 'semiconductor-sim-suite',
    labInstrumentTitle: 'Interactive Semiconductor Physics & Band Diagram Simulator',
    keyTerms: [
      { term: 'Bandgap (E_g)', meaning: 'Forbidden energy range (~1.12 eV in silicon) separating valence and conduction bands.' },
      { term: 'Fermi Level (E_F)', meaning: 'Energy level with 50% electron occupation probability governing carrier dominance.' },
      { term: 'Mass-Action Law', meaning: 'Thermal equilibrium identity `n · p = n_i²` linking electron and hole densities.' },
      { term: 'Donor (Group V)', meaning: 'Dopant atom like Phosphorus or Arsenic contributing a free conduction electron (N-type).' },
      { term: 'Acceptor (Group III)', meaning: 'Dopant atom like Boron creating a mobile positive hole (P-type).' },
      { term: 'Intrinsic Density (n_i)', meaning: 'Thermally generated electron/hole concentration in pure undoped silicon (~1.5×10¹⁰ cm⁻³ at 300K).' },
    ],
    quiz: [
      {
        question: 'If silicon is doped N-type with `N_D = 10¹⁶ cm⁻³` at 300 K (where `n_i ≈ 1.5 × 10¹⁰ cm⁻³`), how does the Fermi Level `E_F` move?',
        options: [
          'It moves down close to the Valence Band `E_V`',
          'It moves upward toward the Conduction Band `E_C`, and minority hole concentration drops sharply via `p = n_i² / N_D`',
          'It stays fixed outside the crystal',
          'The silicon bandgap vanishes to 0 eV',
        ],
        correctIndex: 1,
        explanation:
          'Donor doping populates the conduction band with majority electrons, pulling `E_F` near `E_C` and suppressing minority holes via the Mass-Action Law.',
      },
      {
        question: 'What happens to intrinsic carrier concentration `n_i` when chip junction temperature rises from 300 K (27°C) to 400 K (127°C)?',
        options: [
          'It drops to zero',
          'It increases exponentially as thermal energy breaks more covalent bonds, raising off-state leakage currents',
          'It stays mathematically constant at all temperatures',
          'It converts N-type silicon into copper',
        ],
        correctIndex: 1,
        explanation:
          'Thermal generation grows exponentially with temperature (`exp(-E_g / 2kT)`), which is why hot microchips exhibit dramatically higher leakage power.',
      },
    ],
  },
  {
    id: 'pn-junction-diode-sim-lab',
    number: 6,
    code: '06',
    sectionId: 'semiconductor-physics-labs',
    title: 'PN Junction and Diode Simulation Lab',
    tagline: 'Sweeping Forward & Reverse Bias to observe Depletion Width, Built-in Barrier, and Exponential Shockley I-V.',
    estimatedMinutes: 11,
    plainEnglishIntro:
      'Joining P-type and N-type silicon forms the PN Junction—the foundational one-way electrical valve behind every diode, LED, solar cell, ESD protection clamp, and MOSFET source/drain junction. In this lab, you sweep bias voltage from Reverse Bias (`-5 V`) through Zero Equilibrium (`0 V`) into Forward Conduction (`+0.85 V`), watching the depletion barrier physically widen or collapse while real Shockley diode current surges exponentially past the ~0.7 V knee.',
    analogyTitle: 'Spring-Loaded One-Way Check Valve',
    analogyBody:
      'Water pushing backward slams the valve tighter shut (Reverse Bias widens the depletion barrier); water pushing forward overcomes the spring tension at ~0.7 V (Forward Bias collapses the barrier and opens floodgate current).',
    learningObjectives: [
      'Visualize how Reverse Bias widens the depletion region (acting as a voltage-controlled junction capacitor) while Forward Bias narrows it.',
      'Analyze the exponential Shockley Diode Equation `I_D = I_S (exp(V_D / nV_T) - 1)` and knee voltage (`~0.65–0.75 V`).',
      'Recognize how PN junctions create parasitic source/drain junction capacitances inside CMOS transistors.',
    ],
    labEquipment: [
      'Programmable DC Bias Sweep Source (-5.0 V to +0.85 V)',
      'Live Cross-Section Depletion Width Visualizer',
      'Real-Time Shockley I-V Curve Tracer',
    ],
    measuredOutputs: [
      'Diode Current `I_D` (mA / µA) & Operating Regime',
      'Effective Barrier Potential (`V_bi - V_D`)',
      'Depletion Region Width (`W_dep` in µm) & Junction Capacitance',
    ],
    procedureChecklist: [
      'Set Bias Voltage `V_D = 0.0 V` and inspect the equilibrium built-in barrier (`V_bi ≈ 0.72 V`) with zero net current.',
      'Sweep `V_D` negative to `-4.0 V` (Reverse Bias): notice the wide depletion zone blocking current (`I_D ≈ 0`).',
      'Sweep `V_D` positive past `+0.65 V` to `+0.80 V`: watch the barrier shrink and current shoot up exponentially!',
    ],
    codeLabel: 'NGSPICE LAB DECK',
    codeTitle: 'DC Sweep of a Silicon PN Diode in Ngspice',
    codeSnippet: `* Lab 06 — Silicon PN Junction Diode DC I-V Sweep
.model D_SI D(IS=1e-14 N=1.05 RS=2.0 CJO=0.5p VJ=0.72)

Vbias anode 0 DC 0
D1    anode 0 D_SI

* Sweep bias voltage from -5V (Reverse) to +0.85V (Forward)
.dc Vbias -5.0 0.85 0.01
.control
  run
  plot -i(Vbias) title "PN Junction Diode I-V Characteristic"
.endc
.end`,
    coreConcepts: [
      {
        title: 'Built-In Potential & Depletion Region Physics',
        beginnerExplanation:
          'When P and N silicon meet, electrons diffuse into the P side and holes into the N side, leaving behind uncovered fixed ions that create an electric field blocking further diffusion—the depletion region.',
        engineeringDepth:
          'Depletion width scales as `W ∝ √(V_bi - V_D)`. Applying Reverse Bias increases the voltage across the depletion zone, widening it and lowering junction capacitance (`C_j = εA / W`).',
        experimentTip:
          'Watch the shaded depletion strip in the cross-section diagram expand smoothly as you sweep `V_D` from `+0.7 V` down to `-5 V`.',
      },
      {
        title: 'Exponential Forward Conduction (~0.7 V Turn-On)',
        beginnerExplanation:
          'Forward voltage pushes against the built-in barrier. Once `V_D` reaches ~0.65–0.75 V, the barrier drops low enough that massive diffusion current floods across the junction.',
        engineeringDepth:
          'At room temperature (`V_T ≈ 25.85 mV`), every ~60 mV increase in forward voltage multiplies diode current by 10x—until series silicon resistance bends the curve linear.',
        experimentTip:
          'Notice how changing `V_D` from `+0.55 V` to `+0.75 V` leaps from microamps to tens of milliamps!',
      },
      {
        title: 'PN Junctions Inside Every CMOS Chip',
        beginnerExplanation:
          'Every MOSFET source and drain forms a reverse-biased PN junction with the silicon substrate. That reverse-biased diode keeps neighboring transistors electrically isolated without physical air gaps!',
        engineeringDepth:
          'If a chip pin accidentally overshoots VDD or drops below VSS by >0.7 V, parasitic PN junctions forward-bias—triggering ESD clamps or destructive CMOS latch-up.',
        experimentTip:
          'Notice the junction capacitance readout drops under higher reverse bias—the exact principle behind varactor diodes in RF PLLs!',
      },
    ],
    visualTitle: 'PN Junction Barrier & Bias Operation Cycle',
    visualSteps: [
      {
        title: 'Zero-Bias Equilibrium',
        caption: 'Diffusion balances drift across the built-in barrier (`V_bi ≈ 0.72 V`); net current is 0.',
        highlightNode: 0,
      },
      {
        title: 'Reverse Bias Blocking',
        caption: 'Negative `V_D` widens the depletion zone; only tiny nanoamp leakage flows.',
        highlightNode: 1,
      },
      {
        title: 'Forward Knee (~0.7 V)',
        caption: 'Positive `V_D` lowers the barrier, initiating exponential carrier injection.',
        highlightNode: 2,
      },
      {
        title: 'Heavy Conduction',
        caption: 'Barrier collapses; strong forward current limited by series resistance.',
        highlightNode: 3,
      },
    ],
    labEngine: 'semiconductor-sim-suite',
    labInstrumentTitle: 'Interactive PN Junction & Shockley Diode I-V Lab',
    keyTerms: [
      { term: 'Depletion Region', meaning: 'Carrier-free space-charge zone at the P-N boundary acting as an insulating barrier.' },
      { term: 'Built-In Potential (V_bi)', meaning: 'Equilibrium barrier voltage (~0.7 V in silicon) formed by P-N doping difference.' },
      { term: 'Shockley Equation', meaning: 'Exponential I-V law governing ideal PN junction conduction: `I_D = I_S(e^{V/nV_T} - 1)`.' },
      { term: 'Thermal Voltage (V_T)', meaning: '`kT/q ≈ 25.85 mV` at 300 K setting the exponential steepness of diode and subthreshold currents.' },
      { term: 'Junction Capacitance', meaning: 'Voltage-dependent depletion capacitance (`C_j = εA/W`) loading MOSFET source/drain nodes.' },
      { term: 'ESD Diode', meaning: 'Dedicated PN protection diode at chip I/O pads shunting static voltage zaps safely to VDD/VSS.' },
    ],
    quiz: [
      {
        question: 'What happens to the depletion region width and junction capacitance when you increase Reverse Bias voltage on a PN junction?',
        options: [
          'The depletion region shrinks to zero and massive current flows',
          'The depletion region widens, blocking current and reducing junction capacitance (`C_j = εA / W`)',
          'The P-type silicon turns into N-type silicon',
          'Both width and capacitance stay completely unchanged',
        ],
        correctIndex: 1,
        explanation:
          'Reverse bias pulls majority carriers further away from the junction, widening the insulating depletion layer and lowering its parallel-plate capacitance.',
      },
      {
        question: 'Approximately how much forward voltage increase is needed to multiply an ideal silicon diode’s current by 10x at room temperature (300 K)?',
        options: ['~60 mV', '~5.0 V', '~1.0 µV', '~12 V'],
        correctIndex: 0,
        explanation:
          'Because `ln(10) × V_T ≈ 2.303 × 25.85 mV ≈ 60 mV`, ideal exponential junction current rises by a full decade every ~60 mV.',
      },
    ],
  },
  {
    id: 'mosfet-transistor-sim-lab',
    number: 7,
    code: '07',
    sectionId: 'semiconductor-physics-labs',
    title: 'MOSFET and Transistor Simulation Lab',
    tagline: 'Tracing live NMOS I_D–V_DS curves across Cutoff, Linear (Triode), and Saturation regimes with W/L sizing.',
    estimatedMinutes: 12,
    plainEnglishIntro:
      'The MOSFET (Metal-Oxide-Semiconductor Field-Effect Transistor) is the microscopic voltage-controlled switch powering every logic gate, SRAM cell, and amplifier on earth. In this interactive curve-tracer lab, you control Gate-Source Voltage (`V_GS`), Drain-Source Voltage (`V_DS`), and transistor width-to-length ratio (`W/L`), watching the operating point move live across Cutoff (`V_GS < V_th`), Linear/Triode (`V_DS < V_GS - V_th`), and Saturation (`V_DS ≥ V_GS - V_th`).',
    analogyTitle: 'Voltage-Controlled Water Faucet Valve',
    analogyBody:
      'Gate voltage `V_GS` turns the faucet handle (creating a conducting electron channel), Drain voltage `V_DS` provides water pressure, and `W/L` sets the pipe diameter—wider `W` delivers stronger current to charge downstream wires faster!',
    learningObjectives: [
      'Identify the exact boundary conditions separating Cutoff, Linear (Triode), and Saturation regions.',
      'Observe quadratic drive-current scaling with overdrive voltage `(V_GS - V_th)` and linear scaling with `W/L`.',
      'Understand channel-length modulation (`λ`) causing the slight upward slope in Saturation.',
    ],
    labEquipment: [
      'Dual-Rail Gate (`V_GS`) & Drain (`V_DS`) Source Unit',
      'Transistor Aspect-Ratio (`W/L`) Sizing Knob',
      'Interactive `I_D vs. V_DS` Family Curve Tracer',
    ],
    measuredOutputs: [
      'Exact Drain Current `I_D` (mA) & Overdrive `V_ov = V_GS - V_th`',
      'Active Operating Regime (`CUTOFF` / `LINEAR` / `SATURATION`)',
      'Transconductance `g_m` (mS) & Effective On-Resistance `R_on`',
    ],
    procedureChecklist: [
      'Set `V_GS = 0.2 V` (below `V_th = 0.40 V`) and verify the MOSFET stays in CUTOFF (`I_D ≈ 0 mA`) regardless of `V_DS`.',
      'Raise `V_GS = 1.2 V` (`V_ov = 0.8 V`) and sweep `V_DS` from `0.1 V` (LINEAR resistor-like rise) past `0.8 V` into SATURATION (flat current source).',
      'Double `W/L` and verify `I_D` doubles proportionally—showing why bigger standard cells switch faster!',
    ],
    codeLabel: 'NGSPICE LAB DECK',
    codeTitle: 'NMOS Family of I_D–V_DS Curves Simulation',
    codeSnippet: `* Lab 07 — NMOS I_D vs V_DS Family Curve Tracer
.model NMOD NMOS(LEVEL=1 VTO=0.40 KP=250u LAMBDA=0.06)

Vgs g 0 DC 1.2
Vds d 0 DC 1.0
M1  d g 0 0 NMOD W=2.0u L=0.2u   ; W/L = 10

* Dual nested DC sweep: Vds (0 -> 1.8V) across Vgs steps (0.6V -> 1.8V)
.dc Vds 0 1.8 0.02 Vgs 0.6 1.8 0.3
.end`,
    coreConcepts: [
      {
        title: 'Threshold Voltage & Channel Inversion',
        beginnerExplanation:
          'Below Threshold Voltage `V_th` (~0.4 V), the gate cannot attract enough electrons under the oxide—so the switch stays OFF (Cutoff). Above `V_th`, an inverted electron channel links Source to Drain.',
        engineeringDepth:
          'Lowering `V_th` (LVT cells) increases overdrive `(V_GS - V_th)` for faster switching, but exponentially raises subthreshold off-state leakage current.',
        experimentTip:
          'Sweep `V_GS` right across `0.40 V` in the simulator below to watch the transistor cross from CUTOFF to active conduction.',
      },
      {
        title: 'Linear (Triode) vs. Saturation Pinch-Off',
        beginnerExplanation:
          'At small `V_DS`, current rises nearly linearly like a tunable resistor (`R_on`). Once `V_DS` exceeds `V_GS - V_th`, the channel pinches off near the drain and current flattens into Saturation.',
        engineeringDepth:
          'Analog amplifiers bias MOSFETs in Saturation for high output impedance and gain (`g_m · r_o`), while digital logic gates race from Saturation through Linear all the way down to `V_DS = 0 V` during switching.',
        experimentTip:
          'Observe the dashed parabolic pinch-off boundary on the SVG curve tracer dividing Linear on the left from Saturation on the right!',
      },
      {
        title: 'Transistor Sizing (`W/L`) & Delay vs. Power',
        beginnerExplanation:
          'Making a transistor wider (`W`) boosts drive current `I_D` so it charges downstream wire capacitance faster—but it also increases gate area and input capacitance!',
        engineeringDepth:
          'Logic synthesis and STA tools continuously choose between `1X`, `2X`, `4X`, and `8X` cell drive strengths to balance path delay against power and area.',
        experimentTip:
          'Increase `W/L` in the curve tracer and watch every curve scale upward proportionally.',
      },
    ],
    visualTitle: 'MOSFET Gate Field, Channel Inversion & Pinch-Off',
    visualSteps: [
      {
        title: 'Cutoff (V_GS < V_th)',
        caption: 'No conducting electron channel exists under the gate oxide; switch is OFF.',
        highlightNode: 0,
      },
      {
        title: 'Channel Formation',
        caption: 'Gate voltage above `V_th` attracts an N-type inversion layer from Source to Drain.',
        highlightNode: 1,
      },
      {
        title: 'Linear / Triode Region',
        caption: 'Small `V_DS` drives current proportionally like a voltage-controlled resistor.',
        highlightNode: 2,
      },
      {
        title: 'Saturation Pinch-Off',
        caption: '`V_DS ≥ V_GS - V_th` pinches off the drain end; current saturates smoothly.',
        highlightNode: 3,
      },
    ],
    labEngine: 'semiconductor-sim-suite',
    labInstrumentTitle: 'Interactive MOSFET I_D–V_DS Curve Tracer Lab',
    keyTerms: [
      { term: 'Threshold Voltage (V_th)', meaning: 'Minimum Gate-Source voltage required to form a conducting inversion channel.' },
      { term: 'Overdrive Voltage (V_ov)', meaning: 'Effective gate drive `V_GS - V_th` governing both saturation current and pinch-off voltage.' },
      { term: 'Pinch-Off', meaning: 'Condition at `V_DS = V_GS - V_th` where the channel depth reaches zero right at the drain edge.' },
      { term: 'Transconductance (g_m)', meaning: 'Change in drain current per volt of gate change (`∂I_D / ∂V_GS`) measuring transistor gain.' },
      { term: 'Channel-Length Modulation', meaning: 'Slight shortening of effective channel length at higher `V_DS` giving finite output resistance `r_o`.' },
      { term: 'Aspect Ratio (W/L)', meaning: 'Channel width divided by gate length directly scaling transistor drive current.' },
    ],
    quiz: [
      {
        question: 'An NMOS transistor with `V_th = 0.4 V` is biased at `V_GS = 1.2 V` and `V_DS = 1.0 V`. Which operating regime is it in?',
        options: [
          'Cutoff Region',
          'Saturation Region (since `V_DS = 1.0 V ≥ V_GS - V_th = 0.8 V`)',
          'Reverse Breakdown',
          'Linear / Triode Region',
        ],
        correctIndex: 1,
        explanation:
          'Because `V_GS > V_th` (channel is ON) and `V_DS (1.0 V) ≥ V_ov (0.8 V)`, the channel is pinched off at the drain and the MOSFET operates in Saturation.',
      },
      {
        question: 'How does doubling a MOSFET’s channel width `W` (keeping `L`, `V_GS`, and `V_DS` constant) affect its drive current `I_D`?',
        options: [
          'Drive current drops by half',
          'Drive current approximately doubles, enabling faster charging of downstream load capacitance',
          'Drive current stays unchanged',
          'Threshold voltage doubles',
        ],
        correctIndex: 1,
        explanation:
          'Drain current scales directly with `W/L`, which is why high-drive standard cells (`4X`, `8X`) use wider transistors.',
      },
    ],
  },
  {
    id: 'cmos-inverter-logic-gate-lab',
    number: 8,
    code: '08',
    sectionId: 'semiconductor-physics-labs',
    title: 'CMOS Inverter and Logic Gate Simulation Lab',
    tagline: 'Exploring Complementary PMOS/NMOS switching, Voltage Transfer Curves (VTC), Switching Threshold, and Noise Margins.',
    estimatedMinutes: 12,
    plainEnglishIntro:
      'Pairing a Pull-Up PMOS transistor (connected to `V_DD`) with a Pull-Down NMOS transistor (connected to `GND`) creates the CMOS Inverter—the crown jewel of modern electronics. Because only ONE transistor conducts in steady logic 0 or 1, static DC power is nearly zero! In this interactive lab, you sweep input voltage `V_IN`, adjust the PMOS-to-NMOS sizing ratio `β_p / β_n`, and measure the live Voltage Transfer Curve (VTC), switching threshold `V_M`, and Noise Margins (`NM_H`, `NM_L`).',
    analogyTitle: 'Complementary Push-Pull Relay Team',
    analogyBody:
      'When Input is LOW, the PMOS pulls Output strongly to `V_DD` while the NMOS sleeps; when Input is HIGH, the NMOS pulls Output strongly to `GND` while the PMOS sleeps. They only conduct simultaneously for a tiny picosecond handoff in the middle!',
    learningObjectives: [
      'Trace the live Voltage Transfer Curve (`V_OUT vs. V_IN`) of a CMOS inverter across all 5 operating regions.',
      'Observe how sizing PMOS wider than NMOS compensates for lower hole mobility to center `V_M = V_DD / 2` and maximize noise margins.',
      'Understand why CMOS achieves rail-to-rail voltage swing and near-zero static DC current.',
    ],
    labEquipment: [
      'CMOS Inverter Schematic & Live Transistor State Indicator',
      'Input Voltage Sweep (`V_IN`: 0 V → `V_DD`) & PMOS/NMOS Ratio Knob',
      'Live Voltage Transfer Characteristic (VTC) & Noise Margin Analyzer',
    ],
    measuredOutputs: [
      'Output Voltage `V_OUT` & Switching Threshold `V_M` (V)',
      'Noise Margin High (`NM_H`) & Noise Margin Low (`NM_L`)',
      'PMOS / NMOS Conduction States & Short-Circuit Crowbar Current Indicator',
    ],
    procedureChecklist: [
      'Set `β_p / β_n = 1.0` (balanced mobility sizing) and confirm `V_M` sits cleanly at `0.5 × V_DD`, giving symmetric noise margins.',
      'Sweep `V_IN` from `0.0 V` through `V_M` to `1.2 V` and observe the razor-sharp regenerative transition and mid-rail crowbar current peak.',
      'Skew `β_p / β_n` down to `0.3` (weak PMOS) or up to `3.0` (strong PMOS) and watch the VTC curve shift left or right!',
    ],
    codeLabel: 'NGSPICE LAB DECK',
    codeTitle: 'CMOS Inverter Voltage Transfer Curve (VTC) & Transient Deck',
    codeSnippet: `* Lab 08 — Balanced CMOS Inverter (PMOS W = 2x NMOS W for equal mobility)
Vdd vdd 0 DC 1.2
Vin in  0 DC 0

Mp  out in vdd vdd PMOD W=2.4u L=0.18u   ; Pull-Up PMOS (compensates lower hole mobility)
Mn  out in 0   0   NMOD W=1.2u L=0.18u   ; Pull-Down NMOS
Cl  out 0  20f                           ; Fanout wire + gate load capacitance

.dc Vin 0 1.2 0.01                       ; Plot sharp Vout vs Vin VTC curve
.end`,
    coreConcepts: [
      {
        title: 'Rail-to-Rail Swing & Zero Static Power',
        beginnerExplanation:
          'Because PMOS passes a perfect `V_DD` and NMOS passes a perfect `0 V`, a CMOS gate never leaves a direct short from `V_DD` to `GND` in steady state—letting billions of gates fit inside a phone without melting.',
        engineeringDepth:
          'Dynamic energy `E = C_L · V_DD²` is consumed primarily while charging/discharging load capacitance `C_L`, plus brief short-circuit current during the input transition when both transistors are momentarily ON.',
        experimentTip:
          'Set `V_IN` right near `V_M` in the lab below to spot the exact region where BOTH PMOS and NMOS turn ON simultaneously!',
      },
      {
        title: 'Why PMOS Is Sized ~2x Wider Than NMOS',
        beginnerExplanation:
          'In planar silicon, electrons move roughly 2x faster than holes. Making the PMOS transistor wider equalizes pull-up and pull-down strength so rising and falling transitions take identical time.',
        engineeringDepth:
          'Symmetric sizing centers the switching threshold `V_M = V_DD / 2`, maximizing both `NM_H` and `NM_L` against crosstalk and power-grid noise.',
        experimentTip:
          'Drag the `β_p / β_n` slider left and right to see how deliberately skewed inverters (HI-skew / LO-skew) are used in critical timing paths!',
      },
      {
        title: 'Scaling From Inverter to NAND / NOR Gates',
        beginnerExplanation:
          'CMOS NAND and NOR gates follow the exact same rule: put pull-up PMOS transistors in parallel and pull-down NMOS transistors in series (NAND), or vice versa (NOR).',
        engineeringDepth:
          'Because NMOS electrons are faster than PMOS holes, series NMOS (NAND) is faster and smaller than series PMOS (NOR)—making NAND2 the favorite workhorse of digital standard-cell libraries.',
        experimentTip:
          'Verify how steep high-gain VTC slopes regenerate noisy inputs back into crisp 0 V or `V_DD` outputs.',
      },
    ],
    visualTitle: 'Complementary CMOS Inverter Switching & Noise Regeneration',
    visualSteps: [
      {
        title: 'Input LOW (0 V)',
        caption: 'PMOS is ON (Linear), NMOS is OFF (Cutoff); Output pulls cleanly to `V_DD`.',
        highlightNode: 0,
      },
      {
        title: 'Transition Zone (V_IN ≈ V_M)',
        caption: 'Both PMOS and NMOS saturate simultaneously; high gain flips `V_OUT` sharply.',
        highlightNode: 1,
      },
      {
        title: 'Input HIGH (V_DD)',
        caption: 'NMOS is ON (Linear), PMOS is OFF (Cutoff); Output pulls cleanly to `0 V`.',
        highlightNode: 2,
      },
      {
        title: 'Symmetric Noise Margins',
        caption: 'Balanced `β_p / β_n` centers `V_M = V_DD/2` for maximum noise immunity.',
        highlightNode: 3,
      },
    ],
    labEngine: 'semiconductor-sim-suite',
    labInstrumentTitle: 'Interactive CMOS Inverter VTC & Noise Margin Lab',
    keyTerms: [
      { term: 'VTC', meaning: 'Voltage Transfer Characteristic—DC plot of `V_OUT` versus `V_IN` revealing gain and thresholds.' },
      { term: 'Switching Threshold (V_M)', meaning: 'Exact input voltage point where `V_OUT = V_IN` on the VTC curve.' },
      { term: 'Noise Margin (NM_H / NM_L)', meaning: 'Maximum unwanted noise voltage a gate input can tolerate without flipping its logic output.' },
      { term: 'Short-Circuit Current', meaning: 'Brief crowbar current flowing from `V_DD` to `GND` during slow transitions when both PMOS and NMOS are ON.' },
      { term: 'Pull-Up / Pull-Down', meaning: 'Complementary PMOS network driving logic 1 and NMOS network driving logic 0.' },
      { term: 'Skewed Gate', meaning: 'Intentionally asymmetric PMOS/NMOS sizing favoring either faster rising or faster falling edges.' },
    ],
    quiz: [
      {
        question: 'Why does a balanced CMOS inverter typically size its PMOS transistor wider than its NMOS transistor in planar CMOS?',
        options: [
          'To waste extra silicon area',
          'To compensate for lower hole mobility in PMOS compared to electron mobility in NMOS, centering `V_M` and equalizing rise/fall times',
          'Because PMOS transistors cannot connect to `V_DD`',
          'To double static DC current',
        ],
        correctIndex: 1,
        explanation:
          'Wider PMOS compensates for lower hole mobility, balancing pull-up/pull-down drive strength and maximizing symmetric noise margins.',
      },
      {
        question: 'When does a CMOS inverter draw brief short-circuit (crowbar) current directly from `V_DD` to `GND`?',
        options: [
          'When `V_IN = 0 V` in steady state',
          'When `V_IN = V_DD` in steady state',
          'During the mid-rail input transition when `V_th,n < V_IN < V_DD - |V_th,p|` and both transistors conduct simultaneously',
          'Only when the power supply is disconnected',
        ],
        correctIndex: 2,
        explanation:
          'Both PMOS and NMOS are simultaneously ON during the mid-rail transition—which is why slow signal slews (max-transition DRVs) waste extra power!',
      },
    ],
  },
  {
    id: 'basic-electrical-circuit-simulator',
    number: 9,
    code: '09',
    sectionId: 'digital-circuit-labs',
    title: 'Basic Electrical Circuit Simulator',
    tagline: 'Simulating Ohm’s Law, power dissipation, and exponential RC wire charging (`τ = R · C`) in real time.',
    estimatedMinutes: 10,
    plainEnglishIntro:
      'Every microscopic copper wire inside a microchip is really an RC electrical circuit: metal trace resistance `R` driving the capacitance `C` of downstream transistor gates and neighboring wires. In this hands-on simulator, you tune Source Voltage (`V_S`), Series Resistance (`R`), and Load Capacitance (`C`) to compute Ohm’s current, steady-state power, time constant `τ = R · C`, 50% Elmore delay (`0.69 · R · C`), and watch the exact exponential charging waveform `V_C(t)` evolve live!',
    analogyTitle: 'Filling a Water Bucket Through a Garden Hose',
    analogyBody:
      'Voltage `V_S` is water pressure, Resistance `R` is how narrow the hose is, Capacitance `C` is bucket size, and Time Constant `τ = RC` measures how fast the bucket fills up to 63.2% full!',
    learningObjectives: [
      'Apply Ohm’s Law (`V = I · R`) and electrical power (`P = V · I`) interactively.',
      'Calculate RC time constant `τ = R · C` and 50% logic switching delay `t_pd ≈ 0.69 · R · C`.',
      'Connect classic RC step response directly to why long on-chip metal wires limit GHz clock speeds.',
    ],
    labEquipment: [
      'DC / Step Voltage Source (`V_S`: 0.5 V – 5.0 V)',
      'Variable Resistor (`R`: 1 kΩ – 20 kΩ) & Capacitor (`C`: 10 pF – 200 pF)',
      'Live Exponential RC Transient Oscilloscope (`V_C(t)`)',
    ],
    measuredOutputs: [
      'Peak Initial Current `I_0 = V_S / R` (mA) & Peak Power (mW)',
      'Time Constant `τ = R · C` (ns) & 50% Logic Delay `0.69·τ`',
      '10%–90% Rise Time (`2.2 · τ`) & Capacitor Energy `½ C V²`',
    ],
    procedureChecklist: [
      'Set `V_S = 1.2 V`, `R = 2 kΩ`, `C = 50 pF` and verify `τ = 100 ns` and 50% delay `≈ 69 ns`.',
      'Double Resistance `R` to `4 kΩ` and watch the charging curve stretch twice as slow—exactly what happens with thin resistive metal traces!',
      'Lower `V_S` and observe energy `½ C V²` drop quadratically.',
    ],
    codeLabel: 'RC TRANSIENT EQUATIONS',
    codeTitle: 'Fundamental RC Interconnect Delay & Energy Formulas',
    codeSnippet: `Ohm's Law & Peak Current:   I_peak = Vs / R
RC Time Constant:           tau    = R * C
Charging Voltage Curve:     Vc(t)  = Vs * (1 - exp(-t / tau))
50% Propagation Delay:      t_pd   = ln(2) * R * C ≈ 0.693 * tau
10%-to-90% Rise Time:       t_rise = ln(9) * R * C ≈ 2.197 * tau
Stored Capacitive Energy:   E_cap  = 0.5 * C * Vs^2`,
    coreConcepts: [
      {
        title: 'Why `τ = R · C` Rules Modern Chip Speed',
        beginnerExplanation:
          'When a logic gate drives a long wire, the signal cannot teleport to `V_DD`—it charges exponentially with time constant `τ = RC`. Larger `R` or `C` slows every transition.',
        engineeringDepth:
          'Because wire resistance scales with length `L` and wire capacitance also scales with length `L`, an unbuffered wire’s delay grows quadratically (`∝ L²`)! Inserting repeater buffers breaks quadratic wire delay back to linear.',
        experimentTip:
          'Increase both `R` and `C` together in the simulator below and watch `t_pd` quadruple!',
      },
      {
        title: 'The 63.2%, 50%, and 99% Milestones',
        beginnerExplanation:
          'At `t = 0.69·τ` the capacitor crosses 50% (logic flip); at `t = 1·τ` it reaches 63.2%; and by `t = 5·τ` it is >99.3% fully charged.',
        engineeringDepth:
          'Static timing libraries (NLDM/CCS) characterize exact gate delay and output slew as functions of input transition time and total load capacitance `C_load`.',
        experimentTip:
          'Locate the vertical `1τ` (63.2%) and `0.69τ` (50%) markers plotted directly on the live RC oscilloscope.',
      },
      {
        title: 'Capacitive Switching Energy & Power',
        beginnerExplanation:
          'Every time a wire charges from `0` to `V_S`, half the energy drawn from the supply (`½ C V²`) heats up the resistor/transistor and half is stored on the capacitor—then dissipated on discharge.',
        engineeringDepth:
          'Summing `C · V² · f` across billions of toggling nodes produces the dynamic power budget of every microprocessor.',
        experimentTip:
          'Compare `E_cap` at `V_S = 1.0 V` vs `V_S = 2.0 V`—notice energy quadruples!',
      },
    ],
    visualTitle: 'RC Step Response & On-Chip Interconnect Charging',
    visualSteps: [
      {
        title: 'Step Input Applied (t = 0)',
        caption: 'Uncharged capacitor starts at 0 V; maximum surge current `I_0 = V_S / R` flows.',
        highlightNode: 0,
      },
      {
        title: '50% Threshold (0.69 τ)',
        caption: 'Output crosses logic midpoint—defining the gate-plus-wire propagation delay `t_pd`.',
        highlightNode: 1,
      },
      {
        title: 'One Time Constant (1.0 τ)',
        caption: 'Voltage reaches 63.2% of `V_S` while charging current decays exponentially.',
        highlightNode: 2,
      },
      {
        title: 'Steady State (~5 τ)',
        caption: 'Capacitor reaches >99% `V_S`; current drops near zero with stored energy `½ C V²`.',
        highlightNode: 3,
      },
    ],
    labEngine: 'digital-circuit-sim-suite',
    labInstrumentTitle: 'Interactive Ohm’s Law & RC Transient Circuit Simulator',
    keyTerms: [
      { term: 'Time Constant (τ)', meaning: 'Product `R × C` (seconds) governing the exponential charging speed of an RC network.' },
      { term: 'Elmore Delay', meaning: 'Fast analytical RC-tree delay approximation (`0.69 · R · C`) used widely in EDA routing.' },
      { term: 'Repeater Buffer', meaning: 'Inverter/buffer pair inserted along long metal wires to prevent quadratic `L²` RC delay growth.' },
      { term: 'Ohm’s Law', meaning: 'Fundamental linear circuit law relating voltage, current, and resistance: `V = I · R`.' },
      { term: 'Rise Time (10%–90%)', meaning: 'Duration (`≈ 2.2 · τ`) for a rising RC step to climb from 10% to 90% of final voltage.' },
      { term: 'Switching Energy', meaning: 'Total energy (`C · V²`) drawn per full charge-discharge cycle of a capacitive node.' },
    ],
    quiz: [
      {
        question: 'If an on-chip RC wire has resistance `R = 2 kΩ` and load capacitance `C = 50 fF`, what is its time constant `τ = R · C`?',
        options: ['100 ps', '100 ms', '25 ns', '10 µs'],
        correctIndex: 0,
        explanation:
          '`2 × 10³ Ω × 50 × 10⁻¹⁵ F = 100 × 10⁻¹² s = 100 ps` (with 50% logic delay ≈ 69 ps).',
      },
      {
        question: 'Why does Physical Design insert repeater buffers along very long metal interconnects?',
        options: [
          'To make the wire slower',
          'Because unbuffered wire RC delay grows quadratically with length (`L²`); repeaters divide the wire so delay scales linearly',
          'To turn digital wires into inductors',
          'Because copper cannot conduct electricity past 10 microns',
        ],
        correctIndex: 1,
        explanation:
          'Both total resistance and capacitance scale with length `L`, causing `R·C ∝ L²`; breaking the wire into `N` buffered segments slashes total delay dramatically.',
      },
    ],
  },
  {
    id: 'logic-gates-boolean-algebra-simulator',
    number: 10,
    code: '10',
    sectionId: 'digital-circuit-labs',
    title: 'Logic Gates and Boolean Algebra Simulator',
    tagline: 'Probing AND, OR, NAND, NOR, XOR, and XNOR gates live with dynamic signal wires and truth-table highlighting.',
    estimatedMinutes: 10,
    plainEnglishIntro:
      'Every smartphone processor, AI matrix engine, and memory controller reduces down to elementary Boolean logic gates combined using De Morgan’s Laws. In this interactive simulator, select any core logic gate (`AND`, `OR`, `NAND`, `NOR`, `XOR`, `XNOR`), flip inputs `A` and `B` live, watch the SVG gate symbol and signal traces light up in real time, and verify every input combination on the synchronized live truth table.',
    analogyTitle: 'Smart Electronic Decision Switches',
    analogyBody:
      'An AND gate is a bank vault requiring TWO keys turned together; an OR gate is a hallway light controlled by either switch; an XOR gate detects when two switches DISAGREE—the exact building block of binary addition!',
    learningObjectives: [
      'Evaluate all six 2-input fundamental Boolean gates (`AND`, `OR`, `NAND`, `NOR`, `XOR`, `XNOR`) interactively.',
      'Apply De Morgan’s Theorems (`~(A·B) = ~A + ~B`) to explain why NAND and NOR are Universal Gates.',
      'Connect Boolean minimization directly to reducing transistor count and gate area in CMOS synthesis.',
    ],
    labEquipment: [
      '6-Gate Selector (`AND`, `OR`, `NAND`, `NOR`, `XOR`, `XNOR`)',
      'Live Interactive Input Toggles (`A`, `B`) & Animated Signal Wires',
      'Synchronized Boolean Equation & Active-Row Truth Table',
    ],
    measuredOutputs: [
      'Live Gate Output `Y` (0 / 1) & Boolean Equation',
      'CMOS Transistor Count per Gate (4T for NAND/NOR vs. 6T for AND/OR)',
      'Active Truth-Table Row & Universal-Gate Equivalence',
    ],
    procedureChecklist: [
      'Toggle Inputs `A` and `B` across all 4 combinations (`00`, `01`, `10`, `11`) for `NAND` and confirm it outputs `0` ONLY when both inputs are `1`.',
      'Switch to `XOR` and observe it outputs `1` whenever `A ≠ B` (odd parity / half-adder sum bit).',
      'Compare transistor counts: notice `NAND` (4T) uses fewer transistors than `AND` (6T = NAND + Inverter)!',
    ],
    codeLabel: 'SYSTEMVERILOG GATES',
    codeTitle: 'Boolean Operators & De Morgan Equivalence in SystemVerilog',
    codeSnippet: `// Core 2-input combinational logic expressions
assign y_and  =  a & b;          // 6 transistors in CMOS (NAND + INV)
assign y_or   =  a | b;          // 6 transistors in CMOS (NOR  + INV)
assign y_nand = ~(a & b);        // 4 transistors — Universal & fastest CMOS workhorse!
assign y_nor  = ~(a | b);        // 4 transistors — Universal CMOS gate
assign y_xor  =  a ^ b;          // Parity & Binary Adder Sum
assign y_xnor = ~(a ^ b);        // 1-bit Equality Comparator`,
    coreConcepts: [
      {
        title: 'Why CMOS Prefers Inverting Gates (NAND & NOR)',
        beginnerExplanation:
          'In CMOS silicon, building a NAND takes just 4 transistors—whereas building a non-inverting AND takes 6 transistors (a 4T NAND followed by a 2T Inverter).',
        engineeringDepth:
          'Synthesis engines aggressively push bubbles across logic cones using De Morgan’s Law to replace slow 6T AND/OR chains with faster, smaller 4T NAND/NOR/AOI/OAI cells.',
        experimentTip:
          'Compare `NAND` vs. `AND` in the interactive gate simulator below—notice the transistor count and bubble inversion.',
      },
      {
        title: 'Universal Gates & Functional Completeness',
        beginnerExplanation:
          'Both `NAND` and `NOR` are Universal Gates: tying a NAND’s inputs together makes a NOT gate, and combining NANDs builds every digital circuit in existence.',
        engineeringDepth:
          'This universality lets sea-of-gates arrays and ECO spare-cell kits implement arbitrary emergency post-route logic patches using spare NAND/NOR cells.',
        experimentTip:
          'Test setting `A = B` on `NAND` and `NOR` in the truth table: `00 → 1` and `11 → 0` proves both act as an Inverter!',
      },
      {
        title: 'XOR & XNOR: Arithmetic and Comparison Engines',
        beginnerExplanation:
          '`XOR` outputs 1 when inputs differ (making it the Sum bit of binary addition and a parity generator); `XNOR` outputs 1 when inputs match (making it an equality comparator).',
        engineeringDepth:
          'Multi-bit comparators XNOR every bit pair and AND the results—used inside CPU cache tag lookup circuits every single clock cycle.',
        experimentTip:
          'Switch between `XOR` and `XNOR` in the lab below and verify they are exact logical complements on every row.',
      },
    ],
    visualTitle: 'From Boolean Truth Tables to Synthesized CMOS Logic Gates',
    visualSteps: [
      {
        title: 'Truth Table Spec',
        caption: 'Defines exact output `Y` for every binary combination of inputs `A` and `B`.',
        highlightNode: 0,
      },
      {
        title: 'Boolean Minimization',
        caption: 'Applies Karnaugh maps and De Morgan’s laws to remove redundant terms.',
        highlightNode: 1,
      },
      {
        title: 'Inverting CMOS Mapping',
        caption: 'Maps expressions onto fast 4T NAND/NOR and compound AOI/OAI standard cells.',
        highlightNode: 2,
      },
      {
        title: 'Live Signal Verification',
        caption: 'Confirms every input toggle produces the exact intended logic output.',
        highlightNode: 3,
      },
    ],
    labEngine: 'digital-circuit-sim-suite',
    labInstrumentTitle: 'Interactive Logic Gates & Boolean Truth-Table Simulator',
    keyTerms: [
      { term: 'Universal Gate', meaning: 'A gate (`NAND` or `NOR`) capable of implementing any arbitrary Boolean function by itself.' },
      { term: 'De Morgan’s Law', meaning: 'Boolean duality identities: `~(A·B) = ~A + ~B` and `~(A+B) = ~A · ~B`.' },
      { term: 'Truth Table', meaning: 'Exhaustive matrix listing gate outputs for all `2^N` binary input combinations.' },
      { term: 'AOI / OAI Cell', meaning: 'Compound CMOS AND-OR-Invert / OR-AND-Invert standard cell reducing delay and transistor count.' },
      { term: 'Parity Bit', meaning: 'Error-detection bit computed by XOR-ing all data bits to check even or odd 1-count.' },
      { term: 'Equality Comparator', meaning: 'Circuit using XNOR gates to test whether two multi-bit binary values match.' },
    ],
    quiz: [
      {
        question: 'Why does a 2-input CMOS `NAND` gate require fewer transistors and switch faster than a 2-input CMOS `AND` gate?',
        options: [
          'Because `AND` gates require inductors',
          'Because CMOS networks are naturally inverting: `NAND` takes 4 transistors directly, while `AND` requires a 4T `NAND` plus a 2T inverter (6T total)',
          'Because `NAND` only has one input',
          'Because `AND` cannot operate below 5 Volts',
        ],
        correctIndex: 1,
        explanation:
          'Pull-up PMOS and pull-down NMOS naturally invert; non-inverting AND/OR gates require an extra output inverter stage.',
      },
      {
        question: 'Which 2-input logic gate outputs `1` whenever its two inputs are EQUAL (`00` or `11`), making it ideal for cache tag comparators?',
        options: ['XOR', 'XNOR', 'NAND', 'AND'],
        correctIndex: 1,
        explanation:
          '`XNOR` (equivalence) outputs `1` when `A == B` and `0` when `A != B`.',
      },
    ],
  },
];
