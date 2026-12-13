import type { VlsiProjectTopic } from './types.ts';

export const VLSI_PROJECTS_01_TO_10: VlsiProjectTopic[] = [
  {
    id: 'intro-vlsi-projects',
    number: 1,
    code: '01',
    sectionId: 'project-foundations',
    title: 'Introduction to VLSI Projects and Practical Implementation',
    tagline: 'Bridge textbook concepts and real silicon engineering by building verifiable hardware projects.',
    estimatedMinutes: 14,
    plainEnglishIntro:
      'Reading about MOSFETs, Boolean algebra, and SystemVerilog builds vocabulary, but hiring managers and real chip teams evaluate what you have designed, verified, debugged, and taped out. Structured VLSI projects turn abstract theory into concrete engineering artifacts—clean RTL repositories, passing waveform regressions, timing reports, and layout screenshots.',
    analogyTitle: 'Flight Hours Over Aviation Manuals',
    analogyBody:
      'No airline hires a pilot who only memorized an aerodynamics textbook without logging real simulator and cockpit hours. In semiconductor engineering, every completed RTL block, testbench, and synthesis report is your verified flight log.',
    learningObjectives: [
      'Understand why practical hardware projects are the fastest path to VLSI engineering mastery.',
      'Differentiate toy classroom scripts from industry-grade portfolio projects.',
      'Select project scopes aligned with Front-End, Verification, or Physical Design tracks.',
    ],
    deliverables: [
      'Structured Git project repository with README & block diagram',
      'Cleanly separated RTL, testbench, and scripts folders',
      'Pass/Fail regression summary and waveform evidence',
    ],
    toolsAndLanguages: ['SystemVerilog / Verilog', 'Verilator / Icarus', 'Git & Markdown', 'GTKWave'],
    buildMilestones: [
      'Define target function, interface ports, and clock/reset strategy',
      'Write clean synthesizable RTL and verify with a self-checking testbench',
      'Synthesize to gates and document PPA metrics and waveform proof',
    ],
    codeLabel: 'Project Portfolio Blueprint',
    codeTitle: 'What Makes an Industry-Ready VLSI Project Repository',
    codeSnippet: `my_vlsi_project/
├── docs/
│   ├── architecture_spec.md     # Block diagram, port table, timing diagram
│   └── verification_plan.md     # Feature list, corner cases, coverage goals
├── rtl/
│   └── top_design.sv            # Lint-clean synthesizable SystemVerilog
├── tb/
│   └── tb_top_design.sv         # Self-checking scoreboard + SVA assertions
├── synth/
│   ├── constraints.sdc          # Clock period & I/O timing constraints
│   └── run_yosys.ys             # Automated gate-level synthesis script
└── Makefile                     # One-command: make lint | sim | synth`,
    coreConcepts: [
      {
        title: 'Proof Over Claims',
        beginnerExplanation:
          'Writing "Knows Verilog" on a resume is weak; showing a UART or FIFO with 100% passing assertions and synthesized gate area proves genuine skill.',
        engineeringDepth:
          'Recruiters and technical interviewers inspect edge-case handling—reset recovery, backpressure stalls, clock-domain crossings, and synthesis latch checks.',
        portfolioTip: 'Include a crisp block diagram and a screenshot of a passing waveform in every GitHub README.',
      },
      {
        title: 'Progressive Complexity Ladder',
        beginnerExplanation:
          'Start with small combinational and sequential blocks before combining them into bus-connected subsystems like ALUs, UARTs, and FIFOs.',
        engineeringDepth:
          'Incremental complexity isolates bugs early so you never debug basic syntax errors inside a 10,000-gate SoC.',
        portfolioTip: 'Keep every beginner module parameterized so you can reuse it inside your intermediate and capstone chips.',
      },
      {
        title: 'Reproducible One-Command Flows',
        beginnerExplanation:
          'Anyone cloning your project should be able to run `make sim` or `make synth` without manually clicking through ten menus.',
        engineeringDepth:
          'Scripted Makefiles and Tcl flows mirror real enterprise CI pipelines used at NVIDIA, AMD, Qualcomm, and Apple.',
        portfolioTip: 'Automate lint, simulation, and synthesis in a Makefile from Day 1.',
      },
    ],
    visualTitle: 'From Idea to Portfolio-Ready Silicon Artifact',
    visualSteps: [
      { title: 'Pick Real Hardware Scope', caption: 'Choose a clear, well-bounded hardware block with defined inputs, outputs, and timing rules.', highlightNode: 0 },
      { title: 'Build Clean RTL & Docs', caption: 'Draw the microarchitecture first, then code clean SystemVerilog with zero lint warnings.', highlightNode: 1 },
      { title: 'Verify Corner Cases', caption: 'Drive directed and randomized stimuli with automated scoreboards and assertions.', highlightNode: 2 },
      { title: 'Synthesize & Publish Proof', caption: 'Run synthesis/STA, capture area and Fmax metrics, and document results clearly.', highlightNode: 3 },
    ],
    studioKind: 'project-blueprint-studio',
    studioTitle: 'VLSI Project Charter & Portfolio Readiness Studio',
    keyTerms: [
      { term: 'Deliverable', meaning: 'A concrete engineering output such as RTL source, verification report, or synthesized netlist.' },
      { term: 'Self-Checking TB', meaning: 'A testbench that automatically compares DUT outputs against a golden reference model.' },
      { term: 'PPA Metrics', meaning: 'Power, Performance (frequency/latency), and Area measurements of a hardware build.' },
      { term: 'Reproducibility', meaning: 'Ability to re-run lint, simulation, and synthesis identically using automated scripts.' },
    ],
    quiz: [
      {
        question: 'What transforms a classroom Verilog file into an industry-ready VLSI portfolio project?',
        options: [
          'Using long variable names without comments',
          'Adding clear specs, lint-clean RTL, a self-checking testbench, synthesis metrics, and a Makefile',
          'Only simulating a single input vector manually',
          'Skipping documentation to save time',
        ],
        correctIndex: 1,
        explanation: 'Real chip teams value documented specs, automated self-checking verification, clean lint/synthesis metrics, and scripted reproducibility.',
      },
      {
        question: 'Why should VLSI projects follow a progressive complexity ladder?',
        options: [
          'To avoid ever writing SystemVerilog',
          'Because smaller verified blocks become reliable building blocks for complex SoCs',
          'Because EDA tools cannot compile large projects',
          'To increase simulation runtime',
        ],
        correctIndex: 1,
        explanation: 'Mastering and verifying small blocks first prevents compounding bugs when assembling full subsystems and SoCs.',
      },
    ],
  },
  {
    id: 'vlsi-project-lifecycle',
    number: 2,
    code: '02',
    sectionId: 'project-foundations',
    title: 'Understanding the VLSI Project Lifecycle',
    tagline: 'Master the exact milestone gates that take a hardware project from specification to sign-off.',
    estimatedMinutes: 15,
    plainEnglishIntro:
      'A successful VLSI project never starts by opening a blank `.sv` file and typing code. Professional silicon teams move through disciplined lifecycle gates: Specification Freeze → Microarchitecture → RTL & Lint → Verification Closure → Synthesis & STA → Physical Implementation → Final Sign-Off.',
    analogyTitle: 'Commercial Aircraft Manufacturing Gates',
    analogyBody:
      'Engineers do not rivet aluminum wings before wind-tunnel aerodynamics and structural blueprints are signed off. Likewise, chip teams freeze specifications and pass verification gates before paying for synthesis and physical layout closure.',
    learningObjectives: [
      'Sequence all major milestones in a structured VLSI engineering project.',
      'Identify entry and exit criteria (gates) between specification, RTL, verification, and implementation.',
      'Recognize why catching bugs at the spec or RTL stage is 100x cheaper than during layout.',
    ],
    deliverables: [
      'Project milestone schedule with exit criteria',
      'Bug-tracking log from RTL through sign-off',
      'Phase handoff checklist (.md → .sv → .v → .def → .gds)',
    ],
    toolsAndLanguages: ['Spec Docs', 'Verilator / Questa', 'Yosys / Genus', 'OpenROAD / Innovus'],
    buildMilestones: [
      'Gate 1: Freeze Specification & Interface Protocol',
      'Gate 2: Complete Lint-Clean RTL & 100% Verification Closure',
      'Gate 3: Close Synthesis, STA Timing, Physical Layout & DRC/LVS',
    ],
    codeLabel: 'Lifecycle Gate Checklist',
    codeTitle: 'Hardware Engineering Exit Criteria by Phase',
    codeSnippet: `GATE 1 [SPEC FREEZE]   : Port list, clock domains, latency & reset table signed off.
GATE 2 [RTL FREEZE]    : 0 Verilator lint warnings, 0 inferred latches, CDC checked.
GATE 3 [VERIF CLOSURE] : 100% testbench pass, 0 SVA fails, >95% functional coverage.
GATE 4 [SYNTH CLOSURE] : Setup/Hold timing met pre-layout, LEC formally equivalent.
GATE 5 [SIGNOFF/GDSII] : Post-route STA clean, 0 DRC errors, LVS matched, GDSII out.`,
    coreConcepts: [
      {
        title: 'Shift-Left Defect Discovery',
        beginnerExplanation:
          'Finding a missing protocol rule during specification takes 5 minutes; finding it after physical routing can waste weeks of rework.',
        engineeringDepth:
          'Each downstream stage locks more physical decisions (floorplan, clock tree, metal routes), making late RTL ECOs exponentially more expensive.',
        portfolioTip: 'Always write a 1-page spec and timing diagram before coding your first `module` line.',
      },
      {
        title: 'Entry and Exit Criteria',
        beginnerExplanation:
          'Do not move to logic synthesis until simulation and linting are completely clean.',
        engineeringDepth:
          'Explicit phase gates prevent "garbage-in, garbage-out" iterations where physical designers optimize buggy RTL.',
        portfolioTip: 'Track gate status right in your project README using a milestone checklist table.',
      },
      {
        title: 'Artifact-Driven Handoffs',
        beginnerExplanation:
          'Every stage outputs a standard file format consumed by the next tool in the flow.',
        engineeringDepth:
          'Spec (.md) → RTL (.sv) + Constraints (.sdc) → Netlist (.v) → Layout (.def) → Parasitics (.spef) → Tape-Out (.gds).',
        portfolioTip: 'Keep generated outputs inside a clean `build/` directory ignored by Git.',
      },
    ],
    visualTitle: 'End-to-End VLSI Project Lifecycle Gates',
    visualSteps: [
      { title: '1. Spec & Architecture', caption: 'Define requirements, pinouts, timing latency, and state diagrams before writing code.', highlightNode: 0 },
      { title: '2. RTL & Lint', caption: 'Translate block diagrams into clean, parameterized, synthesizable SystemVerilog.', highlightNode: 1 },
      { title: '3. Verification Closure', caption: 'Stress-test every feature and corner case until coverage and assertions close cleanly.', highlightNode: 2 },
      { title: '4. Synth, P&R & Sign-Off', caption: 'Map to gates, place and route on silicon, and sign off timing, power, DRC, and LVS.', highlightNode: 3 },
    ],
    studioKind: 'project-blueprint-studio',
    studioTitle: 'VLSI Project Lifecycle Gate & Risk Analyzer',
    keyTerms: [
      { term: 'Spec Freeze', meaning: 'Milestone where functional and interface requirements are locked so RTL coding can begin.' },
      { term: 'RTL Freeze', meaning: 'Point at which RTL changes stop except for critical verified bug fixes (ECOs).' },
      { term: 'Shift-Left', meaning: 'Detecting and fixing design flaws as early in the lifecycle as possible.' },
      { term: 'Sign-Off', meaning: 'Final verification that timing, power, DRC, and LVS meet foundry tape-out requirements.' },
    ],
    quiz: [
      {
        question: 'Why should specification and microarchitecture be frozen before RTL coding begins?',
        options: [
          'Because SystemVerilog requires a Markdown file to compile',
          'To prevent interface misunderstandings and costly late-stage rework',
          'To eliminate the need for verification testbenches',
          'Because synthesis tools ignore RTL ports',
        ],
        correctIndex: 1,
        explanation: 'A clear, frozen specification aligns RTL, testbench, and synthesis constraints before code is written.',
      },
      {
        question: 'Which gate must be satisfied before launching full physical placement and routing?',
        options: [
          'Only drawing a logo',
          'Lint-clean RTL, passing verification, and timing-clean pre-layout synthesis',
          'Skipping static timing analysis',
          'Deleting all assertions',
        ],
        correctIndex: 1,
        explanation: 'Physical implementation should only run on verified, lint-clean RTL whose synthesized netlist meets constraints.',
      },
    ],
  },
  {
    id: 'vlsi-project-environment',
    number: 3,
    code: '03',
    sectionId: 'project-foundations',
    title: 'Setting Up a VLSI Project Environment',
    tagline: 'Configure a clean Linux, Git, Makefile, and open-source EDA workspace for repeatable builds.',
    estimatedMinutes: 16,
    plainEnglishIntro:
      'Professional VLSI engineers live in structured Linux workspaces where version control, Makefiles, simulators, synthesis engines, and waveform viewers work together smoothly. Setting up a clean directory structure and automated toolchain once saves hundreds of hours across every project you build.',
    analogyTitle: 'A Chef’s Mise en Place Kitchen Station',
    analogyBody:
      'Before cooking a five-course meal, a chef organizes every knife, pan, and ingredient within reach. A well-structured VLSI project environment lets you lint, simulate, view waveforms, and synthesize with a single keystroke.',
    learningObjectives: [
      'Organize an industry-standard VLSI project directory tree with Git version control.',
      'Write a modular Makefile automating linting, compilation, simulation, and synthesis.',
      'Verify open-source EDA tool installations (Verilator, Icarus Verilog, GTKWave, Yosys, OpenROAD).',
    ],
    deliverables: [
      'Version-controlled Git repository with `.gitignore` for build artifacts',
      'Automated `Makefile` with `lint`, `sim`, `wave`, `synth`, and `clean` targets',
      'Environment check script confirming tool versions',
    ],
    toolsAndLanguages: ['Linux / WSL2', 'Git', 'GNU Make', 'Verilator / Yosys / GTKWave'],
    buildMilestones: [
      'Create standardized `rtl/`, `tb/`, `docs/`, `constraints/`, `scripts/`, and `build/` folders',
      'Add `.gitignore` excluding `.vcd`, `.fst`, `obj_dir/`, and temporary logs',
      'Author a `Makefile` so every team member runs identical commands',
    ],
    codeLabel: 'Project Automation Makefile',
    codeTitle: 'Reusable Makefile for Any SystemVerilog VLSI Project',
    codeSnippet: `TOP      := alu_top
RTL_SRCS := rtl/$(TOP).sv
TB_SRCS  := tb/tb_$(TOP).sv
BUILD    := build

.PHONY: lint sim wave synth clean

lint:
\tverilator --lint-only -Wall $(RTL_SRCS)

sim:
\tmkdir -p $(BUILD)
\tiverilog -g2012 -o $(BUILD)/sim.vvp $(RTL_SRCS) $(TB_SRCS)
\tvvp $(BUILD)/sim.vvp

wave:
\tgtkwave $(BUILD)/dump.vcd &

synth:
\tyosys -p "read_verilog -sv $(RTL_SRCS); synth -top $(TOP); stat"

clean:
\trm -rf $(BUILD) obj_dir`,
    coreConcepts: [
      {
        title: 'Separation of Source vs Generated Artifacts',
        beginnerExplanation:
          'Never mix hand-written `.sv` files with generated `.vcd` waveform dumps or compiled binaries.',
        engineeringDepth:
          'Keeping all tool outputs inside `build/` keeps `git status` spotless and allows instant `make clean` resets.',
        portfolioTip: 'Always commit a `.gitignore` file so multi-megabyte `.vcd` files never bloat your GitHub repository.',
      },
      {
        title: 'Strict Linting as First Target',
        beginnerExplanation:
          'Running `verilator --lint-only -Wall` catches width mismatches, unused signals, and inferred latches in under one second.',
        engineeringDepth:
          'Treating lint warnings as build errors enforces clean coding standards across multi-engineer repositories.',
        portfolioTip: 'Run `make lint` before every single `git commit`.',
      },
      {
        title: 'Containerized / Reproducible Toolchains',
        beginnerExplanation:
          'Tool version mismatches cause subtle differences in synthesis and simulation output.',
        engineeringDepth:
          'Open-source PDKs (Sky130, GF180) and OpenLane/LibreLane Docker containers guarantee identical results on any machine.',
        portfolioTip: 'Document exact tool versions in your project README under "Environment Requirements".',
      },
    ],
    visualTitle: 'Automated VLSI Project Workspace Architecture',
    visualSteps: [
      { title: 'Structured Repo Tree', caption: 'Separate docs, rtl, tb, constraints, and scripts cleanly under Git version control.', highlightNode: 0 },
      { title: 'Fast RTL Lint Check', caption: 'Run static code checks to catch width bugs and latches before compiling simulation.', highlightNode: 1 },
      { title: 'Compile & Simulate', caption: 'Execute automated testbenches to produce pass/fail logs and VCD/FST waveforms.', highlightNode: 2 },
      { title: 'Synthesize & Archive', caption: 'Map RTL to standard cells, capture PPA reports, and clean temporary build artifacts.', highlightNode: 3 },
    ],
    studioKind: 'project-blueprint-studio',
    studioTitle: 'VLSI Project Directory & Toolchain Configurator',
    keyTerms: [
      { term: 'Makefile', meaning: 'Build automation script defining repeatable targets like `lint`, `sim`, `synth`, and `clean`.' },
      { term: '.gitignore', meaning: 'Git configuration listing generated files (`build/`, `*.vcd`) that should not be committed.' },
      { term: 'PDK', meaning: 'Process Design Kit containing foundry standard cells, timing models, and DRC/LVS decks.' },
      { term: 'VCD / FST', meaning: 'Waveform dump formats generated during simulation and inspected in GTKWave.' },
    ],
    quiz: [
      {
        question: 'Why should generated files like `.vcd` waveforms and `obj_dir/` be listed in `.gitignore`?',
        options: [
          'Because Git cannot store files larger than 1 KB',
          'To keep version control focused on human-authored source files and avoid repo bloat',
          'Because GTKWave deletes tracked files',
          'To stop Makefiles from running',
        ],
        correctIndex: 1,
        explanation: 'Generated build outputs can be recreated anytime with `make sim` and should not clutter Git history.',
      },
      {
        question: 'What is the primary benefit of adding a `lint` target in your project Makefile?',
        options: [
          'It draws a PCB layout automatically',
          'It catches inferred latches, width mismatches, and coding hazards before simulation or synthesis',
          'It replaces all testbenches',
          'It increases clock frequency directly',
        ],
        correctIndex: 1,
        explanation: 'Linting catches subtle synthesizability and structural bugs in milliseconds before running longer flows.',
      },
    ],
  },
  {
    id: 'project-specs-documentation',
    number: 4,
    code: '04',
    sectionId: 'project-foundations',
    title: 'Understanding Project Specifications, Requirements and Documentation',
    tagline: 'Write crisp architecture specs, port tables, register maps, and verification plans like a senior architect.',
    estimatedMinutes: 15,
    plainEnglishIntro:
      'Ambiguous requirements are the #1 cause of broken hardware projects. A strong VLSI specification leaves zero guesswork about pin directions, bit widths, active-low resets, handshake latency, corner-case behavior, and clock/area targets—turning a vague idea into an unmistakable engineering contract.',
    analogyTitle: 'Architectural Blueprints for a Skyscraper',
    analogyBody:
      'Electricians, plumbers, and steelworkers all build from the same dimensioned blueprint so pipes never collide with beams. In VLSI, the specification document keeps RTL, verification, and physical design perfectly aligned.',
    learningObjectives: [
      'Author a complete interface port table specifying direction, width, clock domain, and reset state.',
      'Document functional requirements, timing diagrams, register maps, and non-functional PPA targets.',
      'Translate specification bullet points directly into a traceable verification plan.',
    ],
    deliverables: [
      '1-page Hardware Architecture Specification (`architecture_spec.md`)',
      'Pinout / Interface Table & Register Map',
      'Traceable Verification Matrix mapping requirements to tests',
    ],
    toolsAndLanguages: ['Markdown', 'WaveDrom Timing Diagrams', 'Register Map Tables', 'Traceability Matrix'],
    buildMilestones: [
      'Define functional summary, operating modes, and clock/reset policy',
      'Complete exact port table with bit widths and handshake protocol rules',
      'Link every requirement ID (`REQ-01..REQ-N`) to a verification test case',
    ],
    codeLabel: 'Hardware Specification Template',
    codeTitle: 'Production-Style Interface & Requirement Table',
    codeSnippet: `# Module Spec: sync_fifo_8x16
## 1. Targets (PPA)
- Clock Frequency : >= 250 MHz (4.0 ns period)
- Reset Policy    : Active-low synchronous reset (rst_n)
- Depth / Width   : Parameterized DEPTH=16, DATA_W=8

## 2. Port Interface Table
| Port     | Dir | Width  | Description                                |
|----------|-----|--------|--------------------------------------------|
| clk      | in  | 1      | Rising-edge system clock                   |
| rst_n    | in  | 1      | Active-low reset; clears count=0, empty=1  |
| wr_en    | in  | 1      | Write strobe (ignored when full==1)        |
| wr_data  | in  | DATA_W | Input payload latched on posedge clk       |
| rd_en    | in  | 1      | Read strobe (ignored when empty==1)        |
| rd_data  | out | DATA_W | Oldest stored payload                      |
| full     | out | 1      | High when occupancy == DEPTH               |
| empty    | out | 1      | High when occupancy == 0                   |`,
    coreConcepts: [
      {
        title: 'Functional vs Non-Functional Requirements',
        beginnerExplanation:
          'Functional requirements describe *what* the circuit computes; non-functional requirements specify *how fast, small, and low-power* it must be.',
        engineeringDepth:
          'Both are mandatory: a 32-bit multiplier that computes the right product at 10 MHz fails if the spec demands 500 MHz.',
        portfolioTip: 'Always state your target clock frequency and reset polarity at the top of your spec.',
      },
      {
        title: 'Cycle-Accurate Timing Contracts',
        beginnerExplanation:
          'State clearly whether an output appears on the same cycle (combinational) or one clock cycle later (registered).',
        engineeringDepth:
          'One-cycle latency misunderstandings between RTL and testbench cause 90% of initial scoreboard failures.',
        portfolioTip: 'Sketch a 6-cycle timing diagram for every handshake or memory read interface.',
      },
      {
        title: 'Requirement-to-Test Traceability',
        beginnerExplanation:
          'Number every requirement (`REQ-01`, `REQ-02`) and list the exact testbench case that proves it works.',
        engineeringDepth:
          'Safety-critical automotive (ISO 26262) and aerospace chips legally mandate full requirement traceability.',
        portfolioTip: 'Adding a small 5-row verification matrix instantly elevates a student project to senior-engineer quality.',
      },
    ],
    visualTitle: 'Specification-Driven Hardware Development Loop',
    visualSteps: [
      { title: 'Capture Requirements', caption: 'List functional behaviors, corner cases, reset states, and clock/area targets.', highlightNode: 0 },
      { title: 'Lock Interface & Timing', caption: 'Specify every port width, active polarity, and cycle-by-cycle handshake timing.', highlightNode: 1 },
      { title: 'Code & Verify Against Spec', caption: 'Build RTL and testbench independently from the same spec contract.', highlightNode: 2 },
      { title: 'Publish Final Datasheet', caption: 'Update documentation with final measured area, timing slack, and usage examples.', highlightNode: 3 },
    ],
    studioKind: 'project-blueprint-studio',
    studioTitle: 'Hardware Spec & Requirement Traceability Studio',
    keyTerms: [
      { term: 'Interface Contract', meaning: 'Exact rules governing port widths, signal polarities, and cycle timing between blocks.' },
      { term: 'Register Map', meaning: 'Address-by-address specification of software-accessible control and status registers.' },
      { term: 'Reset State', meaning: 'Guaranteed logic value of every output and internal flip-flop immediately after reset.' },
      { term: 'Verification Plan', meaning: 'Document mapping every design requirement to directed tests, assertions, and coverage bins.' },
    ],
    quiz: [
      {
        question: 'Which detail is MOST critical to prevent scoreboard mismatches between an RTL designer and a verification engineer?',
        options: [
          'Choosing matching editor color themes',
          'Documenting exact cycle latency, port widths, and reset polarity in the spec',
          'Omitting corner-case behavior from the document',
          'Writing the spec only after tape-out',
        ],
        correctIndex: 1,
        explanation: 'Cycle-accurate timing and reset behavior ensure both the RTL and golden reference model agree on every clock edge.',
      },
      {
        question: 'What is a non-functional requirement in a VLSI project specification?',
        options: [
          'The Boolean truth table of an ALU opcode',
          'Target clock frequency (>= 250 MHz), max silicon area, and power budget',
          'The bit width of the data bus',
          'The reset value of the FIFO empty flag',
        ],
        correctIndex: 1,
        explanation: 'Non-functional requirements define PPA targets (Performance, Power, Area) rather than logical behavior.',
      },
    ],
  },
  {
    id: 'basic-electrical-circuit-projects',
    number: 5,
    code: '05',
    sectionId: 'beginner-projects',
    title: 'Basic Electrical Circuit Design Projects',
    tagline: 'Design safe LED drivers, resistive voltage dividers, and RC timing filters from first principles.',
    estimatedMinutes: 16,
    plainEnglishIntro:
      'Every digital chip still lives in an analog electrical world of supply rails, current limits, and RC delays. Beginner electrical circuit projects teach you to apply Ohm’s Law, Kirchhoff’s Laws, and power dissipation math to design safe, predictable hardware interfaces before jumping into pure digital HDL.',
    analogyTitle: 'Plumbing Pressure Regulators and Flow Valves',
    analogyBody:
      'Just as a pressure regulator keeps household water pipes from bursting under city main pressure, a current-limiting resistor protects an LED or chip I/O pin from burning out under a 5 V supply.',
    learningObjectives: [
      'Size a current-limiting resistor and verify its wattage rating using Ohm’s Law and P = I²R.',
      'Design a resistive voltage divider and understand how load resistance shifts output voltage.',
      'Calculate RC filter cutoff frequencies and rise-time constants for power-on reset circuits.',
    ],
    deliverables: [
      'LED current-limiter design calculation & SPICE DC verification',
      'Voltage divider level-shifter schematic & load regulation check',
      'Power-On Reset (POR) RC delay network transient simulation',
    ],
    toolsAndLanguages: ['ngspice / LTspice', 'Ohm’s & Kirchhoff’s Laws', 'SPICE Netlist (.sp)'],
    buildMilestones: [
      'Compute exact resistor value R = (Vcc - Vf) / If and choose nearest E24 standard value',
      'Verify resistor power dissipation stays below 50% of rated wattage',
      'Simulate DC operating point and transient step response in SPICE',
    ],
    codeLabel: 'SPICE Project Netlist',
    codeTitle: 'LED Driver & Power-On Reset RC Circuit (ngspice)',
    codeSnippet: `* Beginner Project 05: 3.3V LED Driver + RC Power-On Reset
Vcc vdd 0 DC 3.3

* 1. LED Current Limiter (Target If = 10 mA, Vf ~ 2.0V -> R = 130 ohm)
R_lim vdd n_led 130
D_led n_led 0 DMOD
.model DMOD D(IS=1e-18 N=2.2)

* 2. RC Power-On Reset Delay (tau = 10k * 1uF = 10 ms)
R_por vdd rst_n 10k
C_por rst_n 0 1u IC=0

.tran 0.2m 40m UIC
.control
  run
  print v(n_led) i(Vcc)
.endc
.end`,
    coreConcepts: [
      {
        title: 'Current Limiting & Thermal Derating',
        beginnerExplanation:
          'Diodes and LEDs have very low resistance once turned on—without a series resistor, huge current immediately destroys the device.',
        engineeringDepth:
          'Always compute P = (Vcc − Vf)² / R and pick a resistor rated at least 2× higher than worst-case dissipation.',
        portfolioTip: 'Include both the theoretical resistance and the nearest standard E24 resistor (e.g., 130 Ω or 150 Ω) in your report.',
      },
      {
        title: 'Voltage Dividers & Loading Effects',
        beginnerExplanation:
          'Two resistors in series produce V_out = V_in · R2 / (R1 + R2), ideal for sensing voltages or generating high-impedance references.',
        engineeringDepth:
          'If a heavy load connects to V_out, it sits in parallel with R2 and pulls the divided voltage downward—so never use resistive dividers for power supplies.',
        portfolioTip: 'Verify divider accuracy under both no-load and realistic input-impedance loads.',
      },
      {
        title: 'RC Power-On Reset (POR)',
        beginnerExplanation:
          'When power turns on, an RC capacitor holds `rst_n` low for a few milliseconds so flip-flops initialize cleanly after V_DD stabilizes.',
        engineeringDepth:
          'Combining an RC delay with a Schmitt trigger prevents slow-ramp glitches on the reset tree.',
        portfolioTip: 'Plot `V_DD` and `rst_n` on the same transient graph to verify clean reset release.',
      },
    ],
    visualTitle: 'Electrical Circuit Project Verification Workflow',
    visualSteps: [
      { title: 'Compute Hand Math', caption: 'Apply Ohm’s Law, KVL/KCL, and power equations to pick component values.', highlightNode: 0 },
      { title: 'Build SPICE Netlist', caption: 'Connect supply sources, resistors, capacitors, and diode models cleanly.', highlightNode: 1 },
      { title: 'Run DC & Transient', caption: 'Check steady-state currents, node voltages, and RC charging curves.', highlightNode: 2 },
      { title: 'Verify Safety Margins', caption: 'Confirm currents and wattages stay well within component ratings.', highlightNode: 3 },
    ],
    studioKind: 'beginner-hardware-builder',
    studioTitle: 'LED Current-Limiter & Voltage Divider Project Builder',
    keyTerms: [
      { term: 'Forward Voltage (V_f)', meaning: 'Voltage drop across a conducting LED (typically ~1.8 V red to ~3.0 V blue/white).' },
      { term: 'Power Derating', meaning: 'Selecting a resistor with at least 2× higher wattage rating than its operating heat load.' },
      { term: 'Voltage Divider', meaning: 'Series resistor pair scaling an input voltage proportionally by R2 / (R1 + R2).' },
      { term: 'POR (Power-On Reset)', meaning: 'RC circuit keeping a digital chip in reset briefly while supply voltage ramps up.' },
    ],
    quiz: [
      {
        question: 'For a 5.0 V supply driving a red LED (V_f = 2.0 V) at 15 mA, what series resistor is required?',
        options: ['50 Ω', '200 Ω', '1 kΩ', '3300 Ω'],
        correctIndex: 1,
        explanation: 'R = (V_CC − V_f) / I = (5.0 − 2.0) / 0.015 = 200 Ω.',
      },
      {
        question: 'Why should a resistive voltage divider NOT be used to power a high-current digital IC?',
        options: [
          'Resistors only work with AC signals',
          'Varying load current changes the parallel resistance with R2, causing severe voltage droop and wasted heat',
          'Voltage dividers always double the voltage',
          'SPICE cannot simulate two resistors',
        ],
        correctIndex: 1,
        explanation: 'A load drawing current pulls down the divider node; voltage regulators are required for active power rails.',
      },
    ],
  },
  {
    id: 'digital-logic-gate-projects',
    number: 6,
    code: '06',
    sectionId: 'beginner-projects',
    title: 'Digital Logic Gate Implementation Projects',
    tagline: 'Construct universal NAND/NOR gate networks, parity checkers, and alarm controllers in Verilog.',
    estimatedMinutes: 15,
    plainEnglishIntro:
      'Every complex microprocessor is ultimately composed of simple CMOS logic gates—especially universal NAND and NOR primitives. In this beginner project, you implement NOT, AND, OR, and XOR purely from 2-input NAND gates, verify every truth-table row automatically, and map a multi-sensor safety alarm controller.',
    analogyTitle: 'Building Any Structure from One LEGO Brick',
    analogyBody:
      'A 2-input NAND gate is the universal LEGO brick of silicon: connect its inputs together to make an inverter, chain two to make an AND, or wire four to create an XOR—meaning a foundry only needs to perfect a tiny library of primitives to build anything.',
    learningObjectives: [
      'Implement NOT, AND, OR, and XOR logic functions using only 2-input NAND gates.',
      'Apply De Morgan’s Laws to simplify gate depth and reduce transistor count.',
      'Write an exhaustive 4-row self-checking Verilog testbench for combinational gates.',
    ],
    deliverables: [
      'Structural Verilog implementation of universal NAND gate library',
      'Multi-input Home/Lab Security Alarm logic controller',
      'Exhaustive truth-table verification log (0 mismatches)',
    ],
    toolsAndLanguages: ['Verilog / SystemVerilog', 'Icarus Verilog', 'Boolean Algebra', 'De Morgan’s Laws'],
    buildMilestones: [
      'Create a reusable `nand2_cell` structural primitive',
      'Wire `not`, `and`, `or`, and `xor` modules exclusively from `nand2_cell` instances',
      'Verify all input combinations with an exhaustive testbench loop',
    ],
    codeLabel: 'Structural Gate-Level Verilog',
    codeTitle: '4-NAND Universal XOR Gate Implementation',
    codeSnippet: `module nand2_cell (
  input  logic a, b,
  output logic y
);
  assign y = ~(a & b);
endmodule

module xor_from_nand (
  input  logic a, b,
  output logic y
);
  logic n1, n2, n3;
  nand2_cell u1 (.a(a),  .b(b),  .y(n1));
  nand2_cell u2 (.a(a),  .b(n1), .y(n2));
  nand2_cell u3 (.a(b),  .b(n1), .y(n3));
  nand2_cell u4 (.a(n2), .b(n3), .y(y));
endmodule`,
    coreConcepts: [
      {
        title: 'Functional Completeness of NAND & NOR',
        beginnerExplanation:
          'Any Boolean equation in the universe can be built exclusively from NAND gates (or exclusively from NOR gates).',
        engineeringDepth:
          'In CMOS silicon, NAND2 uses only 4 transistors and is faster than NOR2 because NMOS electrons have higher mobility than PMOS holes.',
        portfolioTip: 'Compare transistor count between behavioral XOR and 4-NAND XOR (16 transistors) in your project notes.',
      },
      {
        title: 'Structural vs Behavioral Modeling',
        beginnerExplanation:
          'Structural Verilog wires individual gate instances together; behavioral Verilog describes the logic formula (`assign y = a ^ b`).',
        engineeringDepth:
          'Both synthesize to standard cells, but practicing structural instantiation builds intuition for how synthesis netlists look.',
        portfolioTip: 'Verify that your structural and behavioral versions produce bit-identical outputs in the same testbench.',
      },
      {
        title: 'Exhaustive Truth-Table Verification',
        beginnerExplanation:
          'For 2 to 8 inputs, a simple `for` loop in your testbench can test 100% of possible input vectors in microseconds.',
        engineeringDepth:
          'Exhaustive testing guarantees zero undetected logical bugs for small combinational blocks.',
        portfolioTip: 'Always print `PASS: All 2^N vectors matched` at the end of your testbench.',
      },
    ],
    visualTitle: 'Universal Gate Project Build & Verification Flow',
    visualSteps: [
      { title: 'Write Truth Table', caption: 'Define exact desired outputs for every binary combination of inputs.', highlightNode: 0 },
      { title: 'Apply De Morgan', caption: 'Convert AND/OR/XOR expressions into pure 2-input NAND structures.', highlightNode: 1 },
      { title: 'Wire Structural HDL', caption: 'Instantiate `nand2_cell` primitives and connect internal nets cleanly.', highlightNode: 2 },
      { title: 'Exhaustive Test', caption: 'Sweep every input vector and confirm 100% match against the Boolean spec.', highlightNode: 3 },
    ],
    studioKind: 'beginner-hardware-builder',
    studioTitle: 'Universal NAND Gate Constructor Workbench',
    keyTerms: [
      { term: 'Universal Gate', meaning: 'A logic gate (NAND or NOR) capable of constructing any Boolean function.' },
      { term: 'Structural HDL', meaning: 'Hardware description style that explicitly instantiates and wires sub-modules or gates.' },
      { term: 'Logic Depth', meaning: 'Number of cascaded gates along the longest path from input to output.' },
      { term: 'Exhaustive Test', meaning: 'Simulating every possible input combination (2^N vectors) to prove complete correctness.' },
    ],
    quiz: [
      {
        question: 'How many 2-input NAND gates are needed to build a 2-input XOR gate?',
        options: ['1', '2', '4', '8'],
        correctIndex: 2,
        explanation: 'A classic minimal NAND-only XOR uses exactly 4 two-input NAND gates.',
      },
      {
        question: 'Why do CMOS designers prefer NAND2 gates over NOR2 gates whenever possible?',
        options: [
          'NAND2 uses 10 transistors while NOR2 uses 2',
          'NAND2 places faster NMOS transistors in series, giving better switching speed and smaller area',
          'NOR2 cannot be synthesized',
          'NAND2 requires no power supply',
        ],
        correctIndex: 1,
        explanation: 'Electrons in NMOS have higher mobility than holes in PMOS, so stacking NMOS in NAND2 outperforms stacking PMOS in NOR2.',
      },
    ],
  },
  {
    id: 'binary-arithmetic-calculator-projects',
    number: 7,
    code: '07',
    sectionId: 'beginner-projects',
    title: 'Binary Arithmetic and Calculator Projects',
    tagline: 'Build a 4-bit two’s-complement adder/subtractor and mini binary calculator with status flags.',
    estimatedMinutes: 17,
    plainEnglishIntro:
      'Computers perform subtraction using the exact same adder hardware by flipping the bits of operand B and setting Carry-In to 1 (two’s-complement arithmetic). In this project, you build a parameterized ripple-carry adder/subtractor with Carry, Zero, Negative, and Signed Overflow detection.',
    analogyTitle: 'A Mechanical Odometer Turning Forward and Backward',
    analogyBody:
      'On a 4-digit odometer, adding 9999 rolls the counter around to the same result as subtracting 1. Two’s-complement binary hardware uses that exact modular wrap-around so one compact circuit handles both addition and subtraction.',
    learningObjectives: [
      'Cascade full adders into an N-bit ripple-carry adder/subtractor using XOR bit-inversion.',
      'Distinguish unsigned Carry-Out from signed Two’s-Complement Overflow.',
      'Verify all 512 combinations of a 4-bit adder/subtractor automatically in SystemVerilog.',
    ],
    deliverables: [
      'Parameterized `adder_subtractor #(WIDTH=4)` SystemVerilog module',
      'Flag generator computing `carry`, `zero`, `neg`, and `overflow`',
      'Exhaustive 512-case self-checking arithmetic testbench',
    ],
    toolsAndLanguages: ['SystemVerilog', 'Two’s Complement Math', 'Verilator', 'Yosys'],
    buildMilestones: [
      'Implement a 1-bit `full_adder` and chain 4 instances with a `generate` loop',
      'Add `sub` control signal feeding `b_eff = b ^ {WIDTH{sub}}` and `cin = sub`',
      'Add signed overflow check `ovf = (a[W-1] == b_eff[W-1]) && (sum[W-1] != a[W-1])`',
    ],
    codeLabel: 'Synthesizable Arithmetic RTL',
    codeTitle: '4-Bit Two’s-Complement Adder / Subtractor with Flags',
    codeSnippet: `module add_sub_4b (
  input  logic [3:0] a, b,
  input  logic       sub,      // 0 = ADD, 1 = SUB (A - B)
  output logic [3:0] result,
  output logic       carry,
  output logic       zero,
  output logic       overflow
);
  logic [3:0] b_mod;
  logic [4:0] wide_sum;

  assign b_mod    = b ^ {4{sub}};
  assign wide_sum = {1'b0, a} + {1'b0, b_mod} + {4'b0, sub};

  assign result   = wide_sum[3:0];
  assign carry    = wide_sum[4];
  assign zero     = (result == 4'd0);
  assign overflow = (a[3] == b_mod[3]) && (result[3] != a[3]);
endmodule`,
    coreConcepts: [
      {
        title: 'Two’s-Complement Subtraction Trick',
        beginnerExplanation:
          'To compute A − B, flip every bit of B (`~B`) and add 1 via the carry-in pin—turning subtraction into addition.',
        engineeringDepth:
          'This shares 100% of the adder silicon, costing only one XOR gate per bit on the B operand path.',
        portfolioTip: 'Test extreme boundary cases like `0 - 1 = 15 (0xF)` and `7 + 1 = -8 (overflow)` in your testbench.',
      },
      {
        title: 'Carry vs Signed Overflow',
        beginnerExplanation:
          'Carry warns that an *unsigned* result exceeded 15; Overflow warns that a *signed* result crossed outside [−8, +7].',
        engineeringDepth:
          'Signed overflow occurs when adding two positives produces a negative (MSB=1) or adding two negatives produces a positive (MSB=0).',
        portfolioTip: 'Being able to explain Carry vs Overflow cleanly is a classic VLSI fresh-graduate interview winner.',
      },
      {
        title: 'Carry Chain Delay Scaling',
        beginnerExplanation:
          'In a ripple-carry adder, bit 3 must wait for carries from bits 0, 1, and 2—making wider adders linearly slower.',
        engineeringDepth:
          'In synthesis, writing `a + b` lets the tool infer fast carry-lookahead or Kogge-Stone trees when timing is tight.',
        portfolioTip: 'Compare synthesized `Fmax` of a manual ripple-carry chain versus `a + b` at 16-bit width.',
      },
    ],
    visualTitle: '4-Bit Binary Adder/Subtractor Dataflow',
    visualSteps: [
      { title: 'Condition Operand B', caption: 'XOR operand B with `sub` so addition passes B unchanged and subtraction computes ~B.', highlightNode: 0 },
      { title: 'Propagate Carry Chain', caption: 'Inject `cin = sub` into bit 0 and compute sums and carries across all 4 bits.', highlightNode: 1 },
      { title: 'Compute Status Flags', caption: 'Derive Carry-Out, Zero detect, and Signed Overflow from MSB transitions.', highlightNode: 2 },
      { title: 'Verify 512 Vectors', caption: 'Test all 16 × 16 × 2 combinations against golden integer math.', highlightNode: 3 },
    ],
    studioKind: 'beginner-hardware-builder',
    studioTitle: 'Interactive 4-Bit Binary Adder / Subtractor Calculator',
    keyTerms: [
      { term: 'Two’s Complement', meaning: 'Standard signed binary encoding where −B equals (~B) + 1.' },
      { term: 'Signed Overflow', meaning: 'Condition where signed arithmetic exceeds the representable range (e.g., +7 + 1 in 4-bit).' },
      { term: 'Ripple-Carry Adder', meaning: 'Cascaded full adders where each bit waits for the previous bit’s carry-out.' },
      { term: 'Zero Flag (Z)', meaning: 'Status output asserted high whenever every bit of the arithmetic result is 0.' },
    ],
    quiz: [
      {
        question: 'In 4-bit signed two’s-complement arithmetic (range −8 to +7), what happens when you compute 4\'b0111 (+7) + 4\'b0001 (+1)?',
        options: [
          'Result is +8 with no flags set',
          'Result is 4\'b1000 (−8) and the Signed Overflow flag is asserted',
          'Result is 0 and Carry is 1',
          'The circuit enters reset',
        ],
        correctIndex: 1,
        explanation: 'Adding two positive numbers yields MSB=1 (−8 in signed 4-bit), triggering Signed Overflow.',
      },
      {
        question: 'How does an adder/subtractor compute A − B using only an adder and XOR gates?',
        options: [
          'By inverting A and setting Cin = 0',
          'By XORing B with `sub=1` (forming ~B) and setting `Cin = 1`',
          'By shifting B left by 1 bit',
          'By disabling the MSB carry',
        ],
        correctIndex: 1,
        explanation: 'A + (~B) + 1 equals A − B in two’s-complement arithmetic.',
      },
    ],
  },
  {
    id: 'combinational-circuit-projects',
    number: 8,
    code: '08',
    sectionId: 'beginner-projects',
    title: 'Combinational Circuit Design Projects',
    tagline: 'Design glitch-free multiplexers, priority encoders, and a 7-segment BCD display decoder.',
    estimatedMinutes: 16,
    plainEnglishIntro:
      'Combinational circuits act as the routing switches and translators inside every digital chip—selecting data buses (multiplexers), resolving competing interrupt requests (priority encoders), and translating binary values into human-readable displays (BCD-to-7-segment decoders). Designing them cleanly in `always_comb` prevents the notorious inferred-latch bug.',
    analogyTitle: 'Railway Track Switches and Departure Boards',
    analogyBody:
      'A multiplexer works like a railway switch routing one of four tracks onto a main line, while a 7-segment decoder translates a 4-bit train code into the exact LED bars needed to show a clear digit on the station board.',
    learningObjectives: [
      'Implement a 4:1 multiplexer, 4-to-2 priority encoder, and BCD-to-7-segment decoder in `always_comb`.',
      'Prevent unintentional latch inference using default assignments and complete `case` statements.',
      'Analyze how combinational propagation delay limits maximum system clock speed.',
    ],
    deliverables: [
      'BCD-to-7-Segment LED decoder (`bcd_to_7seg.sv`)',
      '4-input Priority Encoder with `valid` flag (`prio_enc4.sv`)',
      'Latch-free Verilator lint report & simulation pass log',
    ],
    toolsAndLanguages: ['SystemVerilog (`always_comb`)', 'Verilator Lint', 'Truth Tables', 'Karnaugh Maps'],
    buildMilestones: [
      'Map digits 0–9 to active-high segment vectors `{a,b,c,d,e,f,g}`',
      'Handle invalid BCD inputs (10–15) safely via a `default` branch',
      'Run `verilator --lint-only` to confirm zero inferred latches',
    ],
    codeLabel: 'Latch-Free Combinational RTL',
    codeTitle: 'BCD-to-7-Segment Display Decoder in SystemVerilog',
    codeSnippet: `module bcd_to_7seg (
  input  logic [3:0] bcd,
  output logic [6:0] seg   // {a, b, c, d, e, f, g} active-high
);
  always_comb begin
    unique case (bcd)
      4'd0: seg = 7'b1111110;
      4'd1: seg = 7'b0110000;
      4'd2: seg = 7'b1101101;
      4'd3: seg = 7'b1111001;
      4'd4: seg = 7'b0110011;
      4'd5: seg = 7'b1011011;
      4'd6: seg = 7'b1011111;
      4'd7: seg = 7'b1110000;
      4'd8: seg = 7'b1111111;
      4'd9: seg = 7'b1111011;
      default: seg = 7'b0000001; // Dash '-' for invalid BCD 10..15
    endcase
  end
endmodule`,
    coreConcepts: [
      {
        title: 'Why Default Assignments Prevent Latches',
        beginnerExplanation:
          'If a combinational block forgets to specify an output for one input case, hardware assumes it must *remember* the previous value—accidentally creating a latch.',
        engineeringDepth:
          'Assigning default values at the top of `always_comb` (or including a `default:` branch) guarantees pure combinational logic.',
        portfolioTip: 'Using SystemVerilog `always_comb` instead of Verilog `always @(*)` lets compilers flag incomplete assignments immediately.',
      },
      {
        title: 'Priority Encoders vs Parallel Decoders',
        beginnerExplanation:
          'A decoder activates 1 of N outputs from a binary index; a priority encoder finds the highest-priority active request bit.',
        engineeringDepth:
          'Priority `if / else if` chains create cascaded muxes; when inputs are guaranteed one-hot, parallel `case` structures synthesize faster and smaller.',
        portfolioTip: 'Always include a `valid` output on priority encoders so downstream logic distinguishes "input 0 active" from "no inputs active".',
      },
      {
        title: 'Combinational Glitches',
        beginnerExplanation:
          'Because different wires have slightly different delays, a combinational output can briefly flicker before settling.',
        engineeringDepth:
          'Glitches are harmless if sampled by a downstream flip-flop after settling, but must NEVER be used as a clock or asynchronous reset!',
        portfolioTip: 'Register combinational decoder outputs before driving external chip pins.',
      },
    ],
    visualTitle: 'Combinational Decoder & Routing Pipeline',
    visualSteps: [
      { title: 'Encode Input Table', caption: 'Specify output bit patterns for every valid and invalid input code.', highlightNode: 0 },
      { title: 'Code `always_comb`', caption: 'Write clean `case` logic with complete `default` coverage to prevent latches.', highlightNode: 1 },
      { title: 'Lint & Simulate', caption: 'Verify 0 latch warnings and sweep all 16 4-bit codes in simulation.', highlightNode: 2 },
      { title: 'Check Delay & Area', caption: 'Synthesize to standard cells and observe how K-map minimization trims gate count.', highlightNode: 3 },
    ],
    studioKind: 'beginner-hardware-builder',
    studioTitle: 'Interactive BCD-to-7-Segment Decoder Builder',
    keyTerms: [
      { term: 'Inferred Latch', meaning: 'Unwanted memory element synthesized when a combinational block omits an assignment path.' },
      { term: 'BCD (Binary-Coded Decimal)', meaning: '4-bit encoding representing decimal digits 0 through 9.' },
      { term: 'Priority Encoder', meaning: 'Combinational circuit outputting the binary index of the highest-priority active input.' },
      { term: 'always_comb', meaning: 'SystemVerilog block enforcing automatic sensitivity and lint checking for combinational logic.' },
    ],
    quiz: [
      {
        question: 'What happens during synthesis if a `case` statement inside `always_comb` handles BCD 0–9 but omits `default` for 10–15?',
        options: [
          'The circuit runs twice as fast',
          'Synthesis infers unwanted latches to hold the previous value for inputs 10–15',
          'Inputs 10–15 automatically become 0',
          'It converts the block into a flip-flop',
        ],
        correctIndex: 1,
        explanation: 'Without a default assignment for unhandled cases, synthesis preserves state by inserting latches.',
      },
      {
        question: 'Why does a 4-to-2 priority encoder need a separate `valid` output bit?',
        options: [
          'To increase power consumption',
          'To distinguish between `req[0] == 1` (index 00) and all inputs being 0 (no active request)',
          'Because 2-bit buses cannot hold the value 0',
          'To act as a clock signal',
        ],
        correctIndex: 1,
        explanation: 'Both "only req[0] active" and "no request active" output index 2\'b00, so `valid` resolves the ambiguity.',
      },
    ],
  },
  {
    id: 'sequential-circuit-projects',
    number: 9,
    code: '09',
    sectionId: 'beginner-projects',
    title: 'Sequential Circuit Design Projects',
    tagline: 'Build clocked registers, 2-flop input synchronizers, and single-cycle rising-edge detectors.',
    estimatedMinutes: 17,
    plainEnglishIntro:
      'While combinational logic computes instantaneously, real digital systems need memory synchronized to a heartbeat clock. In this project, you build foundational sequential blocks every real SoC relies on: an enable-controlled register, a 2-FF metastability synchronizer for external buttons, and a rising-edge pulse detector.',
    analogyTitle: 'A Photographic Shutter Freezing Motion',
    analogyBody:
      'A flip-flop acts like a camera shutter that opens only at the exact rising edge of the clock—ignoring noisy intermediate changes until the next tick, keeping every subsystem marching in lockstep.',
    learningObjectives: [
      'Code clean edge-triggered registers using `always_ff` and non-blocking assignments (`<=`).',
      'Build a 2-stage flip-flop synchronizer + edge detector for clean external button pulses.',
      'Compare synchronous vs asynchronous active-low reset behavior in waveforms.',
    ],
    deliverables: [
      '2-FF Synchronizer & Rising-Edge Pulse Detector (`edge_detect.sv`)',
      'Enable-gated register bank (`reg_en.sv`)',
      'Multi-cycle waveform demonstrating single-cycle pulse capture and reset recovery',
    ],
    toolsAndLanguages: ['SystemVerilog (`always_ff`)', 'GTKWave', 'Timing Diagrams', 'Reset Strategy'],
    buildMilestones: [
      'Cascade two synchronization flip-flops (`sync1`, `sync2`) to isolate asynchronous inputs',
      'Add a 3rd delay flop (`prev_q`) and compute `rise_pulse = sync2 & ~prev_q`',
      'Simulate asynchronous button presses and verify exactly 1-clock-wide output pulses',
    ],
    codeLabel: 'Sequential Synchronizer RTL',
    codeTitle: '2-FF Input Synchronizer + Rising-Edge Detector',
    codeSnippet: `module sync_edge_detector (
  input  logic clk,
  input  logic rst_n,
  input  logic async_btn,
  output logic synced_lvl,
  output logic rise_pulse
);
  logic sync1_q, sync2_q, prev_q;

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      sync1_q <= 1'b0;
      sync2_q <= 1'b0;
      prev_q  <= 1'b0;
    end else begin
      sync1_q <= async_btn; // Stage 1: resolve metastability
      sync2_q <= sync1_q;   // Stage 2: clean synchronized level
      prev_q  <= sync2_q;   // Stage 3: 1-cycle delayed copy
    end
  end

  assign synced_lvl = sync2_q;
  assign rise_pulse = sync2_q & ~prev_q;
endmodule`,
    coreConcepts: [
      {
        title: 'Non-Blocking Assignments (`<=`) in `always_ff`',
        beginnerExplanation:
          'Using `<=` ensures all flip-flops sample their old values simultaneously on the clock edge before updating together.',
        engineeringDepth:
          'Using blocking `=` across shift stages collapses `sync1 -> sync2 -> prev` into a single wire in simulation, breaking hardware equivalence.',
        portfolioTip: 'Rule of thumb in every VLSI interview: `=` in `always_comb`, `<=` in `always_ff`.',
      },
      {
        title: 'Why External Signals Need 2-FF Synchronizers',
        beginnerExplanation:
          'A human button press happens at a random time relative to a 100 MHz clock—potentially violating a flip-flop’s setup/hold window.',
        engineeringDepth:
          'A 2-stage synchronizer gives any metastable voltage a full clock cycle to settle before downstream logic reads `sync2_q`.',
        portfolioTip: 'Never feed an unsynchronized external pin directly into an FSM or counter!',
      },
      {
        title: 'Single-Cycle Edge Detection',
        beginnerExplanation:
          'Holding a button down for 200 ms lasts millions of clock cycles; `sync2_q & ~prev_q` turns that long press into one crisp 1-cycle trigger.',
        engineeringDepth:
          'Edge detectors bridge human/external events into cycle-accurate digital counters and state machines.',
        portfolioTip: 'Test both short pulses and long held buttons in your waveform verification.',
      },
    ],
    visualTitle: '2-FF Synchronizer & Edge Detector Signal Flow',
    visualSteps: [
      { title: 'Async Input Arrives', caption: 'External button or sensor transitions asynchronously to the chip clock.', highlightNode: 0 },
      { title: 'Stage 1 & 2 Sync', caption: 'Two cascaded flip-flops resolve metastability over a full clock period.', highlightNode: 1 },
      { title: '1-Cycle Delay Compare', caption: 'Compare `sync2_q` with 1-cycle-older `prev_q` to detect a 0→1 transition.', highlightNode: 2 },
      { title: 'Emit 1-Cycle Pulse', caption: 'Output a glitch-free single-cycle `rise_pulse` ready to trigger downstream logic.', highlightNode: 3 },
    ],
    studioKind: 'beginner-hardware-builder',
    studioTitle: 'Interactive 2-FF Synchronizer & Edge-Detector Lab',
    keyTerms: [
      { term: 'Non-Blocking (`<=`)', meaning: 'Assignment operator that schedules flip-flop updates concurrently at the clock edge.' },
      { term: 'Metastability', meaning: 'Temporary undefined voltage state when an input toggles during a flip-flop’s setup/hold window.' },
      { term: '2-FF Synchronizer', meaning: 'Two back-to-back flip-flops safely bringing a 1-bit asynchronous signal into a clock domain.' },
      { term: 'Edge Detector', meaning: 'Sequential circuit producing a single-clock-cycle pulse on a signal’s rising or falling edge.' },
    ],
    quiz: [
      {
        question: 'What happens if you accidentally use blocking `=` instead of non-blocking `<=` inside a 3-flop shift chain in `always_ff`?',
        options: [
          'It adds 3 extra cycles of delay',
          'All three flops receive the new value in the same clock cycle, destroying the 3-stage pipeline',
          'The circuit stops responding to reset',
          'It automatically reduces power by 50%',
        ],
        correctIndex: 1,
        explanation: 'Blocking assignments execute sequentially inside the block, causing downstream stages to read the newly updated value immediately.',
      },
      {
        question: 'What Boolean expression detects a rising edge (0 → 1) using `sync2_q` and its 1-cycle-delayed copy `prev_q`?',
        options: ['sync2_q | prev_q', 'sync2_q & ~prev_q', '~sync2_q & prev_q', 'sync2_q ^ ~prev_q'],
        correctIndex: 1,
        explanation: '`sync2_q & ~prev_q` is 1 only during the single clock cycle where the signal is now 1 and was 0 one cycle earlier.',
      },
    ],
  },
  {
    id: 'counters-registers-shift-projects',
    number: 10,
    code: '10',
    sectionId: 'intermediate-projects',
    title: 'Counters, Registers and Shift Register Projects',
    tagline: 'Build programmable up/down counters, universal shift registers, and serial-to-parallel converters.',
    estimatedMinutes: 18,
    plainEnglishIntro:
      'Counters and shift registers are the workhorses of digital hardware—generating baud-rate ticks, addressing memory arrays, converting serial SPI/UART bits into parallel bytes, and forming scan chains for chip manufacturing tests (DFT). In this project, you engineer a universal 8-bit shift register supporting Hold, Shift-Left, Shift-Right, and Parallel Load modes.',
    analogyTitle: 'An Airport Baggage Conveyor with Four Operating Modes',
    analogyBody:
      'A universal shift register acts like a programmable conveyor belt: pause all bags in place (Hold), move bags forward one slot (Shift-Right), reverse the belt (Shift-Left), or drop eight bags onto all slots at once (Parallel Load).',
    learningObjectives: [
      'Architect an 8-bit universal shift register with 2-bit mode selection (`HOLD`, `SHR`, `SHL`, `LOAD`).',
      'Design a programmable modulo-N up/down counter with terminal-count tick output.',
      'Understand how shift registers directly power SPI/UART serializers and DFT scan chains.',
    ],
    deliverables: [
      'Universal 8-bit Shift Register (`univ_shift_reg.sv`)',
      'Programmable Modulo-N Counter with `tick` pulse (`mod_n_counter.sv`)',
      'Directed & randomized mode-switching testbench',
    ],
    toolsAndLanguages: ['SystemVerilog', 'Verilator', 'GTKWave', 'Yosys'],
    buildMilestones: [
      'Implement 4-mode `case (mode)` register update inside `always_ff`',
      'Expose both parallel bus `q[7:0]` and serial outputs (`q[7]`, `q[0]`)',
      'Verify PISO (Parallel-In Serial-Out) and SIPO (Serial-In Parallel-Out) byte transfers',
    ],
    codeLabel: 'Intermediate Subsystem RTL',
    codeTitle: '8-Bit Universal Shift Register (Hold / SHR / SHL / Load)',
    codeSnippet: `module univ_shift_reg #(
  parameter int W = 8
) (
  input  logic         clk, rst_n,
  input  logic [1:0]   mode,    // 00:HOLD, 01:SHR, 10:SHL, 11:LOAD
  input  logic         ser_in,
  input  logic [W-1:0] par_in,
  output logic [W-1:0] q
);
  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      q <= '0;
    end else begin
      unique case (mode)
        2'b00: q <= q;                       // Hold
        2'b01: q <= {ser_in, q[W-1:1]};      // Shift Right (MSB <- ser_in)
        2'b10: q <= {q[W-2:0], ser_in};      // Shift Left  (LSB <- ser_in)
        2'b11: q <= par_in;                  // Parallel Load
      endcase
    end
  end
endmodule`,
    coreConcepts: [
      {
        title: 'SIPO & PISO Serialization',
        beginnerExplanation:
          'Chips have limited external pins, so serial interfaces like UART and SPI shift 8 or 32 bits across a single wire using shift registers.',
        engineeringDepth:
          'Parallel-load followed by 8 right-shifts implements a transmitter (PISO); 8 serial shifts followed by parallel read implements a receiver (SIPO).',
        portfolioTip: 'Your UART project in Project 13 will reuse this exact shift-register architecture!',
      },
      {
        title: 'Modulo-N Tick Counters vs Divided Clocks',
        beginnerExplanation:
          'Never use a counter’s MSB directly as a clock for other flip-flops—instead, generate a 1-cycle clock-enable `tick` pulse.',
        engineeringDepth:
          'Clock-enable ticks keep the entire design in a single synchronous clock domain, eliminating ugly CDC skew and STA complexity.',
        portfolioTip: 'Mention "synchronous clock-enable tick instead of ripple clock divider" in interviews—senior engineers love hearing it.',
      },
      {
        title: 'Scan-Chain Connection to DFT',
        beginnerExplanation:
          'During chip manufacturing tests, thousands of normal flip-flops temporarily link together into giant shift registers called scan chains.',
        engineeringDepth:
          'A `scan_enable` mux switches each flop between functional D input and serial `scan_in`, enabling >99% stuck-at fault coverage.',
        portfolioTip: 'Notice how `mode == 2\'b01` vs `2\'b11` is conceptually identical to a DFT scan-muxed register.',
      },
    ],
    visualTitle: 'Universal Shift Register Mode Execution',
    visualSteps: [
      { title: 'Parallel Load Byte', caption: 'Set `mode = 11` to capture all 8 bits from the parallel bus on one clock edge.', highlightNode: 0 },
      { title: 'Shift Serial Bits', caption: 'Switch to `mode = 01` or `10` to stream bits out one per clock tick.', highlightNode: 1 },
      { title: 'Hold State Safely', caption: 'Set `mode = 00` to freeze register contents without gating the system clock.', highlightNode: 2 },
      { title: 'Verify Serial Stream', caption: 'Confirm LSB-first and MSB-first shifts match expected bit ordering.', highlightNode: 3 },
    ],
    studioKind: 'intermediate-subsystem-studio',
    studioTitle: 'Interactive 8-Bit Universal Shift Register Lab',
    keyTerms: [
      { term: 'PISO / SIPO', meaning: 'Parallel-In Serial-Out (serializer) and Serial-In Parallel-Out (deserializer) shift registers.' },
      { term: 'Clock-Enable Tick', meaning: 'Single-cycle enable strobe derived from a counter to run slower logic inside one clock domain.' },
      { term: 'Terminal Count', meaning: 'Condition when a counter reaches its programmed maximum (or zero) and wraps around.' },
      { term: 'Scan Chain', meaning: 'Test mode connecting chip flip-flops into a long shift register for manufacturing fault detection.' },
    ],
    quiz: [
      {
        question: 'In the 8-bit shift register above, what happens on the next rising clock edge when `mode == 2\'b01` (Shift Right) with `q = 8\'b1010_0000` and `ser_in = 1`?',
        options: ['q becomes 8\'b0100_0001', 'q becomes 8\'b1101_0000', 'q remains 8\'b1010_0000', 'q becomes 8\'b0000_0000'],
        correctIndex: 1,
        explanation: 'Shift Right concatenates `{ser_in, q[7:1]}`, placing `1` at bit 7 and shifting `1010000` down to bits 6..0 → `1101_0000`.',
      },
      {
        question: 'Why should slower periodic events be driven by a synchronous counter `tick` enable rather than a divided ripple clock?',
        options: [
          'Ripple clocks use fewer wires',
          'A clock-enable `tick` keeps all flip-flops in one clean clock domain, avoiding clock skew and CDC bugs',
          'Flip-flops cannot toggle slower than 100 MHz',
          'Yosys does not support counters',
        ],
        correctIndex: 1,
        explanation: 'Single-clock-domain enables keep Static Timing Analysis and Clock Tree Synthesis clean and predictable.',
      },
    ],
  },
];
