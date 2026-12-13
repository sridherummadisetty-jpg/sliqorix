import type { VlsiDomainTopic } from './types.ts';

export const VLSI_DOMAIN_TOPICS_01_TO_11: VlsiDomainTopic[] = [
  /* ======================================================================== */
  /* SECTION 1: Understanding VLSI engineering domains (Topics 01–04)         */
  /* ======================================================================== */
  {
    number: 1,
    code: '01',
    id: 'intro-vlsi-domains',
    sectionId: 'understanding-domains',
    title: 'Introduction to VLSI Engineering Domains',
    tagline: 'Why building one modern microchip requires dozens of specialized engineering disciplines.',
    estimatedMinutes: 10,
    responsibilities: [
      'Understand how chip design splits across architecture, logic, physical, and silicon validation teams',
      'Identify which skills match your strengths—coding, math, physics, or hardware debugging',
      'Navigate engineering handoffs and ownership boundaries in an SoC program',
    ],
    toolsAndLanguages: ['SystemVerilog', 'Python / Tcl', 'EDA Suites (Synopsys, Cadence, Siemens)', 'Git & CI'],
    collaboratesWith: ['System Architects', 'Front-End Teams', 'Back-End Teams', 'Silicon Validation'],
    labKind: 'team-handoff-map',
    labTitle: 'Interactive SoC Engineering Team Map',
    labPrompt: 'Click any VLSI engineering domain below to inspect what it owns, what files it receives, and who it hands off to.',
    learningObjectives: [
      'Explain why no single engineer designs an entire modern SoC alone',
      'Distinguish the four major pillars of VLSI engineering specializations',
      'Map personal interests (software, digital logic, physics, lab debug) to VLSI domains',
    ],
    plainEnglishIntro:
      'A modern smartphone or AI chip packs 20 to 100 billion transistors onto a fingernail-sized piece of silicon. Because no human can simultaneously design high-speed CPU pipelines, write bug-free verification suites, route miles of microscopic copper wires, and design radio-frequency analog circuits, the VLSI industry divides chip creation into distinct engineering domains—each with deep expertise, specialized EDA tools, and clear deliverables.',
    analogyTitle: 'Constructing a Mega-Skyscraper',
    analogyBody:
      'Building a 100-story skyscraper requires structural architects, electrical engineers, HVAC specialists, safety inspectors, and crane operators. In VLSI, Architects plan the chip, RTL engineers draft the logic blueprints, Verification engineers stress-test every corner case, Physical Design engineers lay out the physical rooms and wiring, and Post-Silicon engineers inspect the real building once built.',
    coreConcepts: [
      {
        title: 'Specialization by Abstraction Level',
        beginnerExplanation: 'Each VLSI domain operates at a different zoom level—from high-level C++ system models down to individual nanometer polygons.',
        engineeringDepth: 'Abstraction layers (ESL → RTL → Gate Netlist → Layout GDSII → Packaged Silicon) let teams optimize independently while maintaining strict mathematical equivalence.',
        industryContext: 'Apple, NVIDIA, AMD, and Qualcomm organize thousands of engineers around these abstraction boundaries.',
      },
      {
        title: 'Front-End vs. Back-End vs. Specialized Silicon',
        beginnerExplanation: 'Front-end teams define what the chip computes; back-end teams turn that logic into physical layout; specialized teams handle analog, memory, FPGA, and lab bring-up.',
        engineeringDepth: 'Front-end focuses on functional correctness, IPC, and protocol compliance; back-end focuses on PPA (Power, Performance, Area), signal integrity, and foundry manufacturability.',
        industryContext: 'Hiring pipelines and college recruiting explicitly separate RTL/DV (Front-End) from PD/STA/DFT (Back-End) and AMS/Memory.',
      },
      {
        title: 'Cross-Domain Collaboration (Shift-Left)',
        beginnerExplanation: 'Modern engineers must understand neighboring domains so bugs and power/timing problems are caught early.',
        engineeringDepth: 'Physical-aware synthesis and RTL-level power estimation require RTL engineers to understand wire congestion, while PD engineers must understand microarchitectural pipelines.',
        industryContext: 'T-shaped engineers—deep in one specialty, fluent across adjacent ones—advance fastest to Principal and Fellow levels.',
      },
    ],
    visualSteps: [
      {
        title: 'Product & Architecture Vision',
        narration: 'Architects translate customer workloads (AI, 5G, graphics) into block diagrams, memory bandwidth, and power budgets.',
        takeaway: 'Every VLSI domain starts from a clear architectural target.',
      },
      {
        title: 'Front-End Logic & Verification',
        narration: 'RTL engineers code the hardware behavior while Verification, Formal, CDC, and Low-Power specialists prove zero logic bugs.',
        takeaway: 'Front-end guarantees the chip behaves right before touching silicon geometry.',
      },
      {
        title: 'Back-End Synthesis & Physical Layout',
        narration: 'Synthesis, DFT, Physical Design, STA, and Physical Verification teams map gates onto nanometer silicon and sign off timing and DRC.',
        takeaway: 'Back-end converts code into a manufacturable blueprint for the fab.',
      },
      {
        title: 'Analog, Memory, FPGA & Post-Silicon',
        narration: 'Analog, SRAM, FPGA prototyping, and Post-Silicon teams integrate real-world interfaces and validate manufactured microchips.',
        takeaway: 'All domains unite to deliver reliable chips at mass scale.',
      },
    ],
    keyTerms: [
      { term: 'SoC (System-on-Chip)', meaning: 'A single microchip combining CPUs, GPUs, AI accelerators, memory, and I/O interfaces.', usage: 'Target product of multi-domain VLSI teams' },
      { term: 'PPA', meaning: 'Power, Performance, and Area—the three core metrics every VLSI domain balances.', usage: 'Architecture, Synthesis, and Physical Design' },
      { term: 'Abstraction Layer', meaning: 'A level of detail (Behavior, RTL, Gates, Transistors, Polygons) used to manage complexity.', usage: 'Defines domain boundaries across the chip flow' },
    ],
    quiz: [
      {
        question: 'Why does the semiconductor industry divide chip development into specialized VLSI domains?',
        options: [
          'Modern chips contain billions of transistors spanning software, logic, physics, and manufacturing',
          'Because EDA tools only run on one computer at a time',
          'Foundries legally prohibit engineers from learning both RTL and layout',
          'Only analog circuits require specialized knowledge',
        ],
        correctIndex: 0,
        explanation: 'Billion-transistor SoCs require deep expertise across architecture, verification, physical implementation, analog/memory, and post-silicon validation.',
      },
      {
        question: 'What does PPA stand for in VLSI engineering?',
        options: [
          'Pins, Packages, and Assembly',
          'Power, Performance, and Area',
          'Protocol, Pipeline, and Alignment',
          'Process, Photomask, and Annealing',
        ],
        correctIndex: 1,
        explanation: 'Every engineering domain optimizes Power, Performance, and Area (PPA) to hit product targets.',
      },
    ],
  },
  {
    number: 2,
    code: '02',
    id: 'semiconductor-industry-teams',
    sectionId: 'understanding-domains',
    title: 'Overview of the Semiconductor Industry and Engineering Teams',
    tagline: 'How fabless companies, foundries, IDMs, OSATs, EDA, and IP vendors work together.',
    estimatedMinutes: 11,
    responsibilities: [
      'Understand the global semiconductor ecosystem: Fabless, Foundry, IDM, IP, EDA, and OSAT',
      'Recognize typical team ratios (e.g., Verification often outnumbers RTL designers 2:1)',
      'See how project management, PDK teams, and CAD infrastructure support chip execution',
    ],
    toolsAndLanguages: ['PDK Kits', 'EDA Tool Flows', 'Compute Farms (LSF / Slurm)', 'Bug Trackers (Jira)'],
    collaboratesWith: ['Foundry Process Teams', 'EDA Application Engineers', 'IP Vendors', 'OSAT Packaging Partners'],
    labKind: 'team-handoff-map',
    labTitle: 'Semiconductor Company & Team Structure Explorer',
    labPrompt: 'Inspect how an SoC engineering organization allocates engineers across domains and partners with external vendors.',
    learningObjectives: [
      'Differentiate Fabless, Foundry, IDM, OSAT, IP, and EDA business models',
      'Understand real-world engineering headcount distributions across VLSI teams',
      'Explain the role of CAD/Methodology engineers inside a chip company',
    ],
    plainEnglishIntro:
      'Designing and manufacturing a microchip is one of the most globally coordinated industries on Earth. Rather than every company building its own $20-billion fabrication plant, the industry evolved into specialized company types: Fabless designers (NVIDIA, Qualcomm, Apple), Pure-Play Foundries (TSMC, GlobalFoundries), Integrated Device Manufacturers (Intel, Samsung, Texas Instruments), EDA software providers (Synopsys, Cadence, Siemens), IP vendors (Arm, Synopsys), and OSAT packaging houses (ASE, Amkor).',
    analogyTitle: 'A Hollywood Blockbuster Production Ecosystem',
    analogyBody:
      'A film studio (Fabless) writes the script and directs the movie, camera makers (EDA) build the production tools, stunt/VFX libraries (IP vendors) provide reusable effects, printing/distribution labs (Foundries & OSATs) manufacture the physical copies, and some giant studios (IDMs) own both the soundstages and the distribution factories.',
    coreConcepts: [
      {
        title: 'Fabless vs. Foundry vs. IDM',
        beginnerExplanation: 'Fabless firms design chips and outsource manufacturing to Foundries; IDMs do both design and manufacturing in-house.',
        engineeringDepth: 'Leading-edge 3nm/2nm fabs cost $20B+ and require massive wafer volumes, driving most compute companies toward the fabless-foundry partnership model.',
        industryContext: 'NVIDIA and AMD are fabless; TSMC is a pure-play foundry; Texas Instruments, Micron, and Intel operate as IDMs.',
      },
      {
        title: 'IP Vendors, EDA & OSAT Partners',
        beginnerExplanation: 'IP vendors sell pre-verified chip blocks (CPU cores, PCIe, USB); EDA companies build chip design software; OSATs package and test silicon.',
        engineeringDepth: 'Licensing standard interfaces (DDR5, PCIe Gen6, Arm Neoverse) cuts 12–18 months off SoC schedules while teams focus on differentiating accelerators.',
        industryContext: 'Many VLSI engineers build lucrative careers inside Synopsys, Cadence, Siemens EDA, Arm, or ASE.',
      },
      {
        title: 'Internal SoC Team Ratios',
        beginnerExplanation: 'A flagship SoC team can exceed 500 engineers, with Design Verification and Physical Design often being the two largest groups.',
        engineeringDepth: 'Typical digital SoC split: ~15% Architecture/RTL, ~30–35% Verification/Formal, ~25% Physical Design/STA/DFT, ~15% Analog/Memory, ~15% Post-Silicon/CAD.',
        industryContext: 'High verification and physical design ratios explain why entry-level hiring is strongest in DV, PD, and DFT.',
      },
    ],
    visualSteps: [
      {
        title: 'EDA & IP Ecosystem',
        narration: 'EDA vendors supply simulators, synthesizers, and layout tools while IP vendors provide standard CPU, SerDes, and memory controllers.',
        takeaway: 'No chip company builds every tool or standard interface from scratch.',
      },
      {
        title: 'Fabless Design Organization',
        narration: 'Internal Architecture, Front-End, Back-End, and CAD teams integrate proprietary accelerators with licensed IP into a verified GDSII.',
        takeaway: 'Design teams focus on architectural differentiation and PPA.',
      },
      {
        title: 'Foundry Manufacturing',
        narration: 'Foundries provide PDKs (Process Design Kits) and fabricate 300 mm wafers across 1,000+ cleanroom lithography and etch steps.',
        takeaway: 'Foundries turn verified digital layouts into physical silicon wafers.',
      },
      {
        title: 'OSAT Assembly & Global Delivery',
        narration: 'OSAT facilities dice wafers, package chips into BGA/CoWoS substrates, run production ATE tests, and ship units to OEMs.',
        takeaway: 'Global ecosystem synergy makes affordable billion-transistor chips possible.',
      },
    ],
    keyTerms: [
      { term: 'Fabless Company', meaning: 'A semiconductor company that designs and sells chips while outsourcing wafer fabrication.', usage: 'NVIDIA, Qualcomm, Broadcom, AMD' },
      { term: 'Pure-Play Foundry', meaning: 'A company dedicated exclusively to manufacturing wafers designed by other firms.', usage: 'TSMC, GlobalFoundries, UMC' },
      { term: 'OSAT', meaning: 'Outsourced Semiconductor Assembly and Test—specializes in packaging and production testing.', usage: 'ASE, Amkor, JCET' },
    ],
    quiz: [
      {
        question: 'Which company model designs chips internally and outsources wafer manufacturing to a foundry?',
        options: ['Pure-Play Foundry', 'Fabless Semiconductor Company', 'OSAT Partner', 'EDA Software Vendor'],
        correctIndex: 1,
        explanation: 'Fabless companies focus on chip architecture, design, and verification while foundries like TSMC manufacture the wafers.',
      },
      {
        question: 'Which engineering group frequently has one of the largest headcounts on a complex SoC project?',
        options: ['Photomask sales', 'Design Verification (DV)', 'PCB box artwork', 'Office networking'],
        correctIndex: 1,
        explanation: 'Because finding bugs before tape-out is critical, Design Verification teams often outnumber RTL designers roughly 2:1.',
      },
    ],
  },
  {
    number: 3,
    code: '03',
    id: 'frontend-backend-postsilicon',
    sectionId: 'understanding-domains',
    title: 'Understanding Front-End, Back-End and Post-Silicon Engineering',
    tagline: 'Compare the three mega-pillars of chip engineering—skills, mindsets, and daily workflows.',
    estimatedMinutes: 12,
    responsibilities: [
      'Contrast Front-End (logical behavior), Back-End (physical silicon), and Post-Silicon (real hardware debug)',
      'Identify the daily deliverables, programming languages, and sign-off metrics of each pillar',
      'Choose a career pillar aligned with software-like vs. physics-like vs. lab-bench work',
    ],
    toolsAndLanguages: ['SystemVerilog / UVM (Front-End)', 'Tcl / EDA P&R / STA (Back-End)', 'C / Python / Oscilloscopes (Post-Silicon)'],
    collaboratesWith: ['RTL & DV Leads', 'Physical Implementation Leads', 'Silicon Bring-Up Leads'],
    labKind: 'team-handoff-map',
    labTitle: 'Three Pillars Comparison Workbench',
    labPrompt: 'Compare Front-End, Back-End, and Post-Silicon domains side-by-side to see their inputs, tools, and sign-off goals.',
    learningObjectives: [
      'Clearly define the boundary between Front-End and Back-End VLSI engineering',
      'Explain why Post-Silicon engineering is essential even after 100% pre-silicon verification',
      'Recognize the coding and analytical skills most valued in each pillar',
    ],
    plainEnglishIntro:
      'Every VLSI engineering role belongs to one of three major worlds. Front-End engineering is software-adjacent and logic-driven: engineers architect features, write RTL hardware descriptions, and prove correctness in simulation and formal tools. Back-End engineering is geometry- and physics-driven: engineers synthesize logic into millions of standard cells, place and wire them on nanometer silicon, and close timing, power, and manufacturing rules. Post-Silicon engineering happens in the hardware lab: once real chips return from the factory, engineers power them up on boards, run operating systems, measure voltages and clocks on oscilloscopes, and qualify chips for millions of customers.',
    analogyTitle: 'Author, Typesetter/Printer, and Quality Reviewer',
    analogyBody:
      'Front-End engineers write and fact-check the book manuscript (logic and verification). Back-End engineers format the exact typography, margins, and ink layers for the printing press (physical layout). Post-Silicon engineers inspect the real printed books off the press to confirm every page is readable under real lighting (silicon bring-up).',
    coreConcepts: [
      {
        title: 'Front-End Engineering (Logic & Behavior)',
        beginnerExplanation: 'Works with code (SystemVerilog, UVM, C++) to define and verify exact cycle-by-cycle chip behavior.',
        engineeringDepth: 'Key outputs include lint-clean RTL, 100% functional/code coverage, formal proofs, CDC/RDC sign-off, and UPF power intent.',
        industryContext: 'Ideal for engineers who enjoy digital logic, computer architecture, object-oriented verification, and algorithmic problem solving.',
      },
      {
        title: 'Back-End Engineering (Gates & Silicon Geometry)',
        beginnerExplanation: 'Turns RTL code into real nanometer transistors and copper wiring that meet clock speed, power, and foundry rules.',
        engineeringDepth: 'Covers Synthesis, DFT scan insertion, Floorplanning, Placement, Clock Tree Synthesis, Routing, Parasitic Extraction, STA, IR-drop, and DRC/LVS.',
        industryContext: 'Ideal for engineers who love spatial optimization, timing analysis, Tcl/Python automation, and transistor/wire physics.',
      },
      {
        title: 'Post-Silicon Engineering (Real Hardware Bring-Up)',
        beginnerExplanation: 'Tests real packaged microchips on evaluation boards and factory ATE machines to uncover subtle electrical or system bugs.',
        engineeringDepth: 'Executes boot-up diagnostics, PVT Shmoo plots, high-speed SerDes eye diagrams, thermal characterization, and yield-ramp root-cause analysis.',
        industryContext: 'Ideal for hands-on engineers who enjoy hardware labs, embedded C/firmware, lab instruments, and detective-style debugging.',
      },
    ],
    visualSteps: [
      {
        title: 'Front-End: Define & Prove Logic',
        narration: 'Architects, RTL designers, and verification engineers build and test the chip virtually using SystemVerilog, UVM, and formal solvers.',
        takeaway: 'Front-end hands off verified RTL + timing/power intent (SDC/UPF).',
      },
      {
        title: 'Back-End: Synthesize, Place & Route',
        narration: 'Synthesis, DFT, PD, STA, and PV engineers transform RTL into an optimized, rule-clean GDSII mask database.',
        takeaway: 'Back-end hands off sign-off-clean physical masks to the foundry.',
      },
      {
        title: 'Foundry Fabrication & Packaging',
        narration: 'Foundries manufacture 300 mm wafers and OSATs package known-good dice into final BGA/chiplet packages.',
        takeaway: 'Virtual geometry becomes physical silicon hardware.',
      },
      {
        title: 'Post-Silicon: Bring-Up & Production',
        narration: 'Validation and product engineers boot real chips on EVBs, characterize voltage/frequency margins, and release silicon to mass production.',
        takeaway: 'Post-silicon closes the loop and feeds lessons back into next-gen designs.',
      },
    ],
    keyTerms: [
      { term: 'Netlist', meaning: 'A gate-level structural file listing standard cells and their wire connections—the bridge from Front-End to Back-End.', usage: 'Synthesis output & Physical Design input' },
      { term: 'Tape-Out', meaning: 'The milestone when final sign-off-clean GDSII files are sent to the foundry for mask making.', usage: 'Completion of Back-End implementation' },
      { term: 'Silicon Bring-Up', meaning: 'Powering on the first physical chip samples in the lab and running initial boot/diagnostic tests.', usage: 'Post-Silicon Validation' },
    ],
    quiz: [
      {
        question: 'Which engineering pillar primarily works with SystemVerilog RTL, UVM testbenches, and Formal assertions?',
        options: ['Front-End Engineering', 'OSAT Packaging', 'Wafer Lithography', 'ATE Handler Mechanics'],
        correctIndex: 0,
        explanation: 'Front-End engineering focuses on architecture, RTL coding, functional verification, formal verification, CDC/RDC, and UPF low-power intent.',
      },
      {
        question: 'Why is Post-Silicon Validation still needed if Pre-Silicon Verification achieved 100% coverage?',
        options: [
          'Real silicon runs billions of cycles per second with real electrical noise, temperature, and full OS software',
          'Pre-silicon simulators cannot simulate AND gates',
          'Post-silicon replaces all RTL coding',
          'Foundries do not check GDSII files',
        ],
        correctIndex: 0,
        explanation: 'Simulators run orders of magnitude slower than real silicon and cannot capture every subtle electrical, thermal, and full-system software interaction.',
      },
    ],
  },
  {
    number: 4,
    code: '04',
    id: 'domains-connect-lifecycle',
    sectionId: 'understanding-domains',
    title: 'How Different VLSI Domains Connect in a Chip Development Lifecycle',
    tagline: 'Trace every file handoff, feedback loop, and ECO that links teams from Day 1 to mass production.',
    estimatedMinutes: 12,
    responsibilities: [
      'Track standard VLSI handoff files: Spec → RTL/SDC/UPF → Netlist → DEF/SPEF → GDSII → Wafer/ATE data',
      'Understand concurrent engineering where RTL, DV, DFT, and PD overlap rather than waiting strictly in series',
      'Manage late-stage ECOs (Engineering Change Orders) cleanly across teams',
    ],
    toolsAndLanguages: ['RTL (.sv)', 'SDC Constraints (.sdc)', 'UPF Power Intent (.upf)', 'SPEF / SDF / GDSII / STDF'],
    collaboratesWith: ['All SoC Engineering Domains', 'Program Management', 'Foundry Tape-Out Desk'],
    labKind: 'team-handoff-map',
    labTitle: 'Lifecycle Artifact & Feedback Loop Explorer',
    labPrompt: 'Select any stage in the chip lifecycle to inspect exact input/output file formats and cross-team feedback loops.',
    learningObjectives: [
      'Identify the exact engineering files exchanged between VLSI domains',
      'Explain why modern SoC flows run overlapping milestones (RTL drops 0.5, 0.8, 1.0) instead of pure waterfall',
      'Describe how an ECO fixes a late bug without restarting the entire physical layout',
    ],
    plainEnglishIntro:
      'Chip development is NOT a rigid assembly line where one team finishes completely and throws files over a wall. Instead, domains operate in tightly synchronized loops. Physical Design engineers run early floorplan trials on preliminary RTL ("RTL 0.5") months before RTL Freeze so they can alert architects about routing congestion or long wire delays. Verification engineers reuse real synthesized gate netlists with real SDF wire delays, and Post-Silicon engineers feed real silicon timing data back to STA and Analog teams.',
    analogyTitle: 'A Symphony Orchestra Playing From One Synchronized Score',
    analogyBody:
      'Strings, brass, woodwinds, and percussion do not play one after another—they enter on shared tempo cues, listen closely to each other, and adjust dynamics in real time. Shared files like SDC timing constraints and UPF power specs act as the sheet music keeping every VLSI domain synchronized.',
    coreConcepts: [
      {
        title: 'The Golden File Handoff Chain',
        beginnerExplanation: 'Every domain speaks through standardized industry file formats so tools from different vendors can connect cleanly.',
        engineeringDepth: 'RTL (.sv) + SDC (.sdc) + UPF (.upf) → Gate Netlist (.v) + Scan DEF → Routed Layout (.def) + Parasitics (.spef) → Final Mask (.gds/.oas).',
        industryContext: 'Knowing these file extensions immediately signals real VLSI literacy in interviews.',
      },
      {
        title: 'Iterative Milestones (RTL Drops & Trial Runs)',
        beginnerExplanation: 'Teams exchange early snapshots (0.3, 0.5, 0.8, 1.0) so timing, area, and power surprises are discovered early.',
        engineeringDepth: 'Running early trial placement on immature RTL exposes memory-macro bottlenecks and clock-domain congestion while RTL changes are still cheap.',
        industryContext: 'Schedules track formal milestone gates: Arch Freeze, RTL Freeze, Netlist Freeze, and Tape-Out.',
      },
      {
        title: 'ECOs (Engineering Change Orders)',
        beginnerExplanation: 'When a bug or timing violation appears late in layout, teams apply a surgical patch (ECO) using pre-placed spare cells.',
        engineeringDepth: 'Functional ECOs tweak logic using spare gates and minimal metal-layer re-routing; Timing ECOs resize cells or swap Vt flavors without disturbing global placement.',
        industryContext: 'Metal-only ECOs can even fix a post-silicon bug by changing just 2–3 upper metal masks instead of all 80+ masks.',
      },
    ],
    visualSteps: [
      {
        title: 'Spec & RTL Drop 0.5',
        narration: 'Architects and RTL teams release early code alongside initial SDC clocks and UPF power domains.',
        takeaway: 'Early drops unlock parallel work for DV, DFT, and Physical Design.',
      },
      {
        title: 'Verification & Early Physical Feedback',
        narration: 'DV catches logic bugs while PD runs trial floorplans and sends congestion/timing feedback back to RTL.',
        takeaway: 'Bidirectional feedback prevents unroutable or timing-broken blocks.',
      },
      {
        title: 'Freeze, Sign-Off & Surgical ECOs',
        narration: 'Once RTL freezes, Synthesis, DFT, PD, STA, and PV converge to zero violations, using spare-cell ECOs for any last-minute fixes.',
        takeaway: 'Convergent sign-off aligns every domain before tape-out.',
      },
      {
        title: 'Post-Silicon Feedback Loop',
        narration: 'Lab validation and ATE yield analytics correlate real silicon speed against STA models to refine next-generation margins.',
        takeaway: 'Every chip generation makes the next lifecycle faster and higher yielding.',
      },
    ],
    keyTerms: [
      { term: 'SDC (Synopsys Design Constraints)', meaning: 'Standard file specifying clock frequencies, input/output delays, and timing exceptions.', usage: 'Shared across RTL, Synthesis, PD, and STA' },
      { term: 'SPEF', meaning: 'Standard Parasitic Exchange Format—stores extracted wire resistance (R) and capacitance (C).', usage: 'Handoff from Extraction to Sign-Off STA' },
      { term: 'ECO (Engineering Change Order)', meaning: 'A targeted late-stage fix to logic or timing without redoing full placement and routing.', usage: 'Late Back-End & Post-Silicon Metal Fixes' },
    ],
    quiz: [
      {
        question: 'Why do Physical Design teams run trial floorplans on early "RTL 0.5" drops before RTL is completely finished?',
        options: [
          'To detect area, macro placement, and routing congestion issues early while RTL changes are still easy',
          'Because synthesis tools refuse to accept final RTL',
          'To skip Design Verification altogether',
          'To manufacture early test wafers before coding ends',
        ],
        correctIndex: 0,
        explanation: 'Concurrent trial runs surface physical bottlenecks early, saving months of schedule pain near tape-out.',
      },
      {
        question: 'Which file carries extracted wire resistance and capacitance from Physical Design to Sign-Off STA?',
        options: ['PDF', 'SPEF', 'CSV', 'JPEG'],
        correctIndex: 1,
        explanation: 'SPEF (Standard Parasitic Exchange Format) captures exact post-route wire R and C values for accurate timing sign-off.',
      },
    ],
  },

  /* ======================================================================== */
  /* SECTION 2: Front-end design specializations (Topics 05–11)               */
  /* ======================================================================== */
  {
    number: 5,
    code: '05',
    id: 'digital-design-engineering',
    sectionId: 'frontend-specializations',
    title: 'Digital Design Engineering',
    tagline: 'Design the combinational datapaths, finite state machines, and synchronous control blocks that power digital chips.',
    estimatedMinutes: 11,
    responsibilities: [
      'Translate mathematical algorithms and protocols into clean synchronous digital hardware',
      'Design finite state machines (FSMs), arbiters, FIFOs, counters, and arithmetic datapaths',
      'Balance latency, throughput, gate count, and switching power at the block level',
    ],
    toolsAndLanguages: ['Verilog / SystemVerilog', 'Waveform Viewers (Verdi / SimVision)', 'Boolean & Timing Analysis'],
    collaboratesWith: ['Microarchitects', 'RTL Integration Teams', 'Verification Engineers', 'Synthesis Engineers'],
    labKind: 'frontend-workbench',
    labTitle: 'Front-End Digital Design & Pipeline Workbench',
    labPrompt: 'Experiment with pipeline depth, bit-width, and datapath parallelism to observe throughput, latency, and area trade-offs.',
    learningObjectives: [
      'Distinguish datapath logic from control-path FSM design',
      'Explain how pipelining and parallelism trade area and latency for higher clock frequency',
      'Apply synchronous design rules to prevent glitches and race conditions',
    ],
    plainEnglishIntro:
      'Digital Design Engineering is the bedrock of all digital VLSI. Digital designers take functional requirements—such as an AES encryption accelerator, a memory arbiter, or a DMA engine—and craft the exact registers, multiplexers, adders, FIFOs, and state machines that execute that function cleanly on every clock tick.',
    analogyTitle: 'Designing an Automated Factory Conveyor System',
    analogyBody:
      'Think of a factory line where parts arrive, get stamped, inspected, buffered in waiting bins (FIFOs), and routed to shipping bays by traffic controllers (FSMs & arbiters). Digital Design engineers choreograph every station so no part collides, stalls, or drops.',
    coreConcepts: [
      {
        title: 'Control Path vs. Datapath Partitioning',
        beginnerExplanation: 'Datapaths crunch numbers (ALUs, multipliers, shifters); control paths decide what happens next (FSMs, handshakes).',
        engineeringDepth: 'Cleanly separating control and datapath simplifies verification, enables clock gating on idle datapaths, and improves synthesis optimization.',
        industryContext: 'Used universally in CPUs, DSPs, GPUs, and networking packet processors.',
      },
      {
        title: 'Valid/Ready Handshaking & Backpressure',
        beginnerExplanation: 'Two digital blocks coordinate data transfers safely using two wires: VALID ("I have data") and READY ("I can accept it").',
        engineeringDepth: 'Data transfers on the clock edge when both VALID && READY are high; skid buffers break combinational READY paths to close high-frequency timing.',
        industryContext: 'Core mechanism of ARM AXI, PCIe internal buses, and AI tensor streaming engines.',
      },
      {
        title: 'Arbitration & Buffering (FIFOs)',
        beginnerExplanation: 'FIFOs absorb traffic bursts while arbiters (Round-Robin, Priority) fairly grant shared bus access.',
        engineeringDepth: 'Sizing FIFO depth requires calculating peak burst rate minus drain rate plus round-trip credit latency.',
        industryContext: 'Prevents deadlocks and memory starvation in multi-core SoCs.',
      },
    ],
    visualSteps: [
      {
        title: 'Specification to Block Diagram',
        narration: 'Break the feature into input queues, datapath computation stages, and a controlling Finite State Machine.',
        takeaway: 'Good digital design starts on a whiteboard before typing code.',
      },
      {
        title: 'Datapath Pipelining',
        narration: 'Insert flip-flop pipeline stages along long arithmetic paths so the circuit hits its target clock period.',
        takeaway: 'Pipelining boosts Fmax and throughput at modest register cost.',
      },
      {
        title: 'Handshake & Stall Control',
        narration: 'Add VALID/READY flow control and FIFO full/empty flags so downstream stalls never drop data.',
        takeaway: 'Clean backpressure guarantees zero data corruption under load.',
      },
      {
        title: 'Timing & Power Refinement',
        narration: 'Balance logic depth across stages and gate clocks when blocks are idle to meet PPA budgets.',
        takeaway: 'Great digital design hits speed, area, and power targets together.',
      },
    ],
    keyTerms: [
      { term: 'FSM (Finite State Machine)', meaning: 'A synchronous sequential circuit transitioning between defined states based on inputs.', usage: 'Protocol controllers and schedulers' },
      { term: 'Skid Buffer', meaning: 'A tiny 2-entry pipeline register that breaks combinational READY backpressure paths.', usage: 'High-speed AXI/streaming interfaces' },
      { term: 'Arbiter', meaning: 'Digital logic that selects which requester gets access to a shared resource like DRAM.', usage: 'SoC interconnects and memory controllers' },
    ],
    quiz: [
      {
        question: 'In a VALID/READY digital handshake, when does a data transfer occur?',
        options: [
          'Whenever VALID is low',
          'On the active clock edge when both VALID and READY are asserted high',
          'Only during chip reset',
          'Whenever READY toggles asynchronously',
        ],
        correctIndex: 1,
        explanation: 'A transfer completes strictly on the clock edge where both sender (VALID) and receiver (READY) agree.',
      },
      {
        question: 'Why do digital designers insert a skid buffer on a high-frequency READY signal?',
        options: [
          'To break long combinational timing paths on the backpressure path',
          'To remove the chip clock completely',
          'To increase analog voltage gain',
          'To replace SRAM memories',
        ],
        correctIndex: 0,
        explanation: 'Registering the READY signal via a skid buffer prevents backpressure chains from becoming the chip’s critical timing path.',
      },
    ],
  },
  {
    number: 6,
    code: '06',
    id: 'rtl-design-engineering',
    sectionId: 'frontend-specializations',
    title: 'RTL Design Engineering',
    tagline: 'Write clean, lint-free, synthesizable SystemVerilog/Verilog RTL that maps directly to fast, low-power gates.',
    estimatedMinutes: 12,
    responsibilities: [
      'Author synthesizable SystemVerilog/Verilog RTL for IP blocks and SoC subsystems',
      'Enforce strict coding guidelines: zero inferred latches, clean reset schemes, deterministic FSMs',
      'Collaborate with Synthesis and STA engineers to fix RTL timing bottlenecks and power hotspots',
    ],
    toolsAndLanguages: ['SystemVerilog (IEEE 1800)', 'Verilog', 'SpyGlass / Jasper Lint', 'Git & Regression CI'],
    collaboratesWith: ['Design Verification', 'Logic Synthesis', 'CDC/RDC Engineers', 'SoC Integration'],
    labKind: 'frontend-workbench',
    labTitle: 'RTL Coding Quality & Synthesis Impact Lab',
    labPrompt: 'Toggle RTL coding structures and see how blocking vs. non-blocking assignments, latch traps, and mux priority affect synthesized hardware.',
    learningObjectives: [
      'Understand what makes RTL "synthesizable" versus simulation-only testbench code',
      'Avoid classic RTL bugs such as inferred latches, race conditions, and priority-encoder bloat',
      'Write hardware-aware SystemVerilog using always_ff, always_comb, and parameterized modules',
    ],
    plainEnglishIntro:
      'RTL (Register-Transfer Level) Design Engineers express digital hardware in code—primarily SystemVerilog or Verilog. Unlike software programmers who instruct a CPU step-by-step, RTL engineers describe parallel circuits where thousands of registers and logic clouds operate simultaneously on every rising clock edge. Great RTL engineers always visualize the exact flip-flops, muxes, and adders their code will synthesize into.',
    analogyTitle: 'Writing Sheet Music for 10,000 Simultaneous Instruments',
    analogyBody:
      'Software code is like a solo singer singing one note after another. RTL code is like an orchestral conductor’s score specifying what thousands of hardware blocks do concurrently at every single tick of the metronome (the clock).',
    coreConcepts: [
      {
        title: 'Thinking in Hardware, Not Software',
        beginnerExplanation: 'Every `if/else`, `case`, and `for` loop in RTL builds real physical gates—loops unroll into parallel hardware copies!',
        engineeringDepth: 'Modern SystemVerilog separates combinational (`always_comb`) and sequential (`always_ff`) intent so compilers immediately flag accidental latches or multi-driven nets.',
        industryContext: 'Hardware-aware RTL coding can cut block area and power by 20–40% compared to naive behavioral code.',
      },
      {
        title: 'Parameterization & IP Reuse',
        beginnerExplanation: 'Good RTL uses parameters (DATA_WIDTH, FIFO_DEPTH) so one proven module works across many chips.',
        engineeringDepth: 'Using SystemVerilog packages, structs, interfaces, and generate blocks prevents copy-paste drift and accelerates SoC integration.',
        industryContext: 'Standard practice at Arm, Synopsys IP, and internal platform teams across major silicon companies.',
      },
      {
        title: 'RTL Sign-Off Hygiene (Lint, Synthesis & Coverage)',
        beginnerExplanation: 'Before handing off RTL, engineers run static lint checks, early synthesis trials, and fix unreachable code.',
        engineeringDepth: 'Clean RTL sign-off requires zero lint errors, clean bit-width matching, explicit default states, and met pre-layout timing estimates.',
        industryContext: 'Automated CI pipelines block any Git merge that introduces new lint or synthesis warnings.',
      },
    ],
    visualSteps: [
      {
        title: 'Microarchitecture Spec Intake',
        narration: 'Review pipeline diagrams, CSR register maps, and interface protocols before writing the first line of SystemVerilog.',
        takeaway: 'Clear interfaces prevent expensive rewrites during SoC integration.',
      },
      {
        title: 'Synthesizable SystemVerilog Coding',
        narration: 'Code modular blocks using always_ff, always_comb, non-blocking register assignments, and clean parameters.',
        takeaway: 'Every line of RTL directly shapes real gates and wires.',
      },
      {
        title: 'Static Lint & Early Synthesis Check',
        narration: 'Run SpyGlass/Ascent Lint and trial synthesis to eliminate latches, width mismatches, and deep logic cones.',
        takeaway: 'Catching structural defects in seconds saves weeks downstream.',
      },
      {
        title: 'Debug & Timing Closure Loops',
        narration: 'Fix bugs found by Verification and restructure critical combinational paths flagged by Synthesis/STA.',
        takeaway: 'RTL engineers own their block from first commit through final tape-out.',
      },
    ],
    keyTerms: [
      { term: 'Synthesizable RTL', meaning: 'Subset of SystemVerilog/Verilog that EDA synthesis tools can translate into real standard-cell gates.', usage: 'All production chip hardware blocks' },
      { term: 'Inferred Latch', meaning: 'An unintended level-sensitive storage element caused by an incomplete if/case branch in combinational logic.', usage: 'Top RTL lint error to eliminate' },
      { term: 'CSR (Control & Status Register)', meaning: 'Software-accessible configuration registers mapped to memory addresses inside an RTL block.', usage: 'HW/SW interface definition' },
    ],
    quiz: [
      {
        question: 'In SystemVerilog, which construct should be used to model edge-triggered flip-flops?',
        options: ['always_ff with non-blocking (<=) assignments', 'always_comb with blocking (=) assignments', 'initial blocks with #10 delays', 'while(1) loops'],
        correctIndex: 0,
        explanation: '`always_ff` clearly signals flip-flop intent, and non-blocking `<=` assignments prevent simulation race conditions between registers.',
      },
      {
        question: 'What typically causes an unintended inferred latch in combinational RTL?',
        options: [
          'Assigning a signal only inside an `if` branch without a default or `else` assignment',
          'Using too many comments',
          'Declaring module parameters',
          'Using synchronous reset on flip-flops',
        ],
        correctIndex: 0,
        explanation: 'When a combinational output is not assigned in every branch, synthesis must infer a latch to remember its previous value.',
      },
    ],
  },
  {
    number: 7,
    code: '07',
    id: 'design-architecture-microarchitecture',
    sectionId: 'frontend-specializations',
    title: 'Design Architecture and Microarchitecture',
    tagline: 'Define the big-picture SoC blueprint, instruction execution pipelines, caches, and memory hierarchy.',
    estimatedMinutes: 13,
    responsibilities: [
      'Model workload performance using C++/SystemC cycle-accurate simulators before writing RTL',
      'Architect CPU cores, AI tensor arrays, cache coherence, NoC interconnects, and memory bandwidth',
      'Write detailed Microarchitecture Specifications (MAS) guiding RTL and Verification teams',
    ],
    toolsAndLanguages: ['C++ / SystemC', 'gem5 / Performance Simulators', 'Python Analytics', 'Roofline Modeling'],
    collaboratesWith: ['Product Marketing', 'Software/Compiler Teams', 'RTL Leads', 'Physical Design Leads'],
    labKind: 'frontend-workbench',
    labTitle: 'Microarchitecture Performance & Cache Explorer',
    labPrompt: 'Explore how cache hierarchy, pipeline depth, and execution width impact Instructions Per Cycle (IPC) and chip power.',
    learningObjectives: [
      'Distinguish System Architecture (what software sees) from Microarchitecture (how hardware implements it)',
      'Explain how performance modeling prevents over-building or under-building silicon',
      'Understand key bottlenecks: memory bandwidth wall, branch misprediction, and cache misses',
    ],
    plainEnglishIntro:
      'Architects and Microarchitects are the master planners of a silicon chip. System Architects decide what blocks exist on the SoC, how much memory bandwidth is required, and how hardware interacts with software (the ISA and memory map). Microarchitects zoom inside each engine—deciding how many instructions a CPU decodes per cycle, how deep the pipeline is, how large L1/L2 caches should be, and how AI matrix units stream weights without stalling.',
    analogyTitle: 'City Master Planner vs. Building Structural Engineer',
    analogyBody:
      'System Architecture designs the city’s highways, power plants, and train hubs so traffic flows smoothly. Microarchitecture designs the exact floor layouts, elevator speeds, and lobbies inside each landmark building.',
    coreConcepts: [
      {
        title: 'Architecture vs. Microarchitecture',
        beginnerExplanation: 'Architecture is the software contract (e.g., ARMv9 or RISC-V); Microarchitecture is the secret sauce inside (out-of-order depth, branch predictors).',
        engineeringDepth: 'Two chips running the exact same instruction set can differ 5× in speed and power purely due to microarchitectural innovation.',
        industryContext: 'Apple M-series, AMD Zen, and NVIDIA Blackwell differentiate primarily through microarchitecture.',
      },
      {
        title: 'Performance Modeling & Roofline Analysis',
        beginnerExplanation: 'Architects simulate real workloads in C++ months before RTL exists to find whether compute or memory bandwidth is the bottleneck.',
        engineeringDepth: 'Roofline analysis plots operational intensity (FLOPs/byte) against peak compute and DRAM bandwidth to size SRAM buffers optimally.',
        industryContext: 'Prevents wasting tens of mm² of silicon on compute units starved by DRAM.',
      },
      {
        title: 'The Microarchitecture Spec (MAS)',
        beginnerExplanation: 'A detailed blueprint documenting every pipeline stage, queue depth, hazard rule, and register bitfield.',
        engineeringDepth: 'A crisp MAS eliminates ambiguity between RTL and Verification engineers, cutting late-stage architectural bugs dramatically.',
        industryContext: 'Every major chip milestone starts with formal MAS peer review.',
      },
    ],
    visualSteps: [
      {
        title: 'Workload Profiling',
        narration: 'Analyze real customer applications (LLMs, video codecs, gaming) to identify hot loops and memory bottlenecks.',
        takeaway: 'Great architecture is driven by real workload traces, never guesswork.',
      },
      {
        title: 'C++ / SystemC Exploration',
        narration: 'Sweep cache sizes, bus widths, and pipeline queues in fast C++ models to find the highest performance per watt.',
        takeaway: 'C++ models test 100 architectural options in days instead of years.',
      },
      {
        title: 'SoC Partitioning & Coherence',
        narration: 'Define NoC topology, cache coherence protocols, and shared memory arbitration across CPU, GPU, and NPU clusters.',
        takeaway: 'Data movement often costs more energy than computation itself.',
      },
      {
        title: 'MAS Handoff to RTL & DV',
        narration: 'Publish the golden Microarchitecture Specification and C++ reference model for RTL coding and verification scoreboards.',
        takeaway: 'The architectural C++ model doubles as the verification golden oracle.',
      },
    ],
    keyTerms: [
      { term: 'ISA (Instruction Set Architecture)', meaning: 'The programmer-visible contract of instructions, registers, and memory behavior.', usage: 'RISC-V, ARMv9, x86-64' },
      { term: 'IPC (Instructions Per Cycle)', meaning: 'Average number of instructions completed per clock cycle—a key microarchitecture metric.', usage: 'CPU performance benchmarking' },
      { term: 'NoC (Network-on-Chip)', meaning: 'Packet-switched on-chip highway routing data between cores, caches, and memory.', usage: 'Multi-core SoC architecture' },
    ],
    quiz: [
      {
        question: 'What is the main difference between Architecture (ISA) and Microarchitecture?',
        options: [
          'Architecture defines the software-visible contract; Microarchitecture defines the internal hardware implementation',
          'Architecture is only for analog chips; Microarchitecture is only for FPGAs',
          'Microarchitecture is written only after wafer fabrication',
          'They are identical terms for physical floorplanning',
        ],
        correctIndex: 0,
        explanation: 'Multiple chips can share one ISA (like RISC-V) while using completely different microarchitectures (in-order vs. wide out-of-order).',
      },
      {
        question: 'Why do architects build C++/SystemC performance models before RTL coding starts?',
        options: [
          'To rapidly evaluate cache sizes, bandwidth, and pipeline trade-offs against real workloads',
          'Because SystemVerilog cannot model registers',
          'To skip foundry photomask generation',
          'To replace standard-cell libraries',
        ],
        correctIndex: 0,
        explanation: 'Fast C++ models let architects explore dozens of design options and size buffers accurately before committing hundreds of RTL engineering hours.',
      },
    ],
  },
  {
    number: 8,
    code: '08',
    id: 'design-verification-engineering',
    sectionId: 'frontend-specializations',
    title: 'Design Verification Engineering',
    tagline: 'Hunt down every subtle hardware bug using constrained-random UVM testbenches, scoreboards, and coverage closure.',
    estimatedMinutes: 13,
    responsibilities: [
      'Architect reusable UVM (Universal Verification Methodology) testbenches in SystemVerilog',
      'Create constrained-random stimulus sequences, self-checking scoreboards, and SystemVerilog Assertions (SVA)',
      'Drive code and functional coverage to 100% and debug waveform failures with RTL owners',
    ],
    toolsAndLanguages: ['SystemVerilog & UVM', 'VCS / Xcelium / Questa', 'Verdi Waveform Debugger', 'Python / Perl'],
    collaboratesWith: ['RTL Engineers', 'Architects', 'Formal Verification', 'Emulation Teams'],
    labKind: 'frontend-workbench',
    labTitle: 'UVM Bug-Hunting & Coverage Closure Lab',
    labPrompt: 'Switch to the Verification tab to test how directed vs. constrained-random tests and assertions catch elusive hardware bugs.',
    learningObjectives: [
      'Understand why Design Verification consumes up to 60–70% of pre-silicon engineering effort',
      'Explain the core components of a UVM testbench (Sequencer, Driver, Monitor, Scoreboard)',
      'Differentiate code coverage from functional coverage',
    ],
    plainEnglishIntro:
      'Once a microchip is sent to the foundry, a single logic bug can cost $10 million to $50 million and delay a product by six months. Design Verification (DV) Engineers are the elite detectives who try to break the RTL before tape-out. Rather than writing a handful of manual tests, DV engineers build sophisticated object-oriented UVM environments that unleash millions of randomized corner-case scenarios and automatically verify every output against a golden reference model.',
    analogyTitle: 'Crash-Testing Aircraft in a Hurricane Simulator',
    analogyBody:
      'Instead of testing a plane only on sunny days, verification engineers simulate wind shear, lightning, dual-engine failure, and icy runways all at once—tracking a giant checklist (functional coverage) until every possible storm combination has been survived.',
    coreConcepts: [
      {
        title: 'Constrained-Random Stimulus',
        beginnerExplanation: 'Generates thousands of legal yet unpredictable traffic bursts that humans would never think to hand-code.',
        engineeringDepth: 'SystemVerilog `rand` variables and `constraint` blocks steer randomization toward nasty boundary conditions like simultaneous FIFO full, interrupts, and power-down.',
        industryContext: 'Catches 80%+ of deep multi-block interaction bugs that directed tests miss.',
      },
      {
        title: 'UVM Architecture & Scoreboards',
        beginnerExplanation: 'Standard modular testbench blueprint: Drivers wiggle pins, Monitors watch traffic, and Scoreboards compare DUT outputs against a golden model.',
        engineeringDepth: 'UVM factory overrides and TLM analysis ports allow block-level agents to be vertically reused at full-SoC level.',
        industryContext: 'UVM is the universal industry standard across virtually all digital ASIC teams.',
      },
      {
        title: 'Code vs. Functional Coverage',
        beginnerExplanation: 'Code coverage checks whether every line of RTL ran; Functional coverage checks whether every feature in the spec was actually tested.',
        engineeringDepth: '100% code coverage can still miss an unimplemented spec feature—true verification sign-off requires closing BOTH code and functional coverage.',
        industryContext: 'Tape-out sign-off meetings review live coverage dashboards block-by-block.',
      },
    ],
    visualSteps: [
      {
        title: 'Verification Plan (vPlan)',
        narration: 'Extract every requirement, corner case, and error condition from the spec into a measurable verification plan.',
        takeaway: 'You cannot verify what you have not explicitly planned to check.',
      },
      {
        title: 'Build UVM Environment',
        narration: 'Assemble Agents (Sequencer, Driver, Monitor), SVA protocol checkers, and a reference-model Scoreboard.',
        takeaway: 'Self-checking scoreboards validate millions of cycles automatically.',
      },
      {
        title: 'Run Nightly Regression Farms',
        narration: 'Launch thousands of randomized seeds across compute clusters and triage every mismatch in waveform viewers.',
        takeaway: 'Compute farms uncover rare bugs while engineers sleep.',
      },
      {
        title: 'Coverage Closure & Sign-Off',
        narration: 'Analyze coverage holes, write targeted tests for unhit corner cases, and reach 100% verified sign-off.',
        takeaway: 'Zero open critical bugs + closed coverage unlocks synthesis and tape-out.',
      },
    ],
    keyTerms: [
      { term: 'UVM', meaning: 'Universal Verification Methodology—standardized SystemVerilog class library for building reusable testbenches.', usage: 'Industry-standard DV framework' },
      { term: 'Scoreboard', meaning: 'Verification component that automatically compares actual DUT outputs against expected golden results.', usage: 'Self-checking UVM testbenches' },
      { term: 'SVA (SystemVerilog Assertions)', meaning: 'Concise temporal rules checking that hardware protocols hold true on every clock cycle.', usage: 'Both dynamic simulation and formal verification' },
    ],
    quiz: [
      {
        question: 'Why is 100% code coverage alone NOT sufficient for verification sign-off?',
        options: [
          'Code coverage cannot detect a required spec feature that was accidentally never coded in RTL',
          'Code coverage only runs on analog circuits',
          'Code coverage ignores flip-flops',
          'Simulators cannot report code coverage',
        ],
        correctIndex: 0,
        explanation: 'Functional coverage maps directly to the specification, proving that every intended feature and corner-case scenario was exercised.',
      },
      {
        question: 'In a UVM testbench, which component automatically checks if the DUT produced the right output?',
        options: ['Driver', 'Sequencer', 'Scoreboard', 'Clock generator'],
        correctIndex: 2,
        explanation: 'The Scoreboard compares observed DUT transactions from Monitors against a golden reference predictor.',
      },
    ],
  },
  {
    number: 9,
    code: '09',
    id: 'formal-verification-engineering',
    sectionId: 'frontend-specializations',
    title: 'Formal Verification Engineering',
    tagline: 'Use mathematical theorem solvers to exhaustively prove hardware properties across all possible input sequences.',
    estimatedMinutes: 12,
    responsibilities: [
      'Write formal properties (SVA assertions, assumptions, and cover points) capturing exact protocol rules',
      'Prove absence of deadlocks, livelocks, arbiter starvation, X-propagation, and security leaks mathematically',
      'Debug shortest counterexample traces (CEX) and resolve state-space complexity bottlenecks',
    ],
    toolsAndLanguages: ['SystemVerilog Assertions (SVA)', 'JasperGold (Cadence)', 'VC Formal (Synopsys)', 'Questa Formal'],
    collaboratesWith: ['RTL Engineers', 'Design Verification', 'Security Architects'],
    labKind: 'frontend-workbench',
    labTitle: 'Formal Proof vs. Simulation Explorer',
    labPrompt: 'Compare how exhaustive formal solvers prove 100% of reachable states without needing testbench stimulus.',
    learningObjectives: [
      'Explain how Formal Verification differs fundamentally from simulation-based verification',
      'Define Assert, Assume, and Cover in Formal Property Verification (FPV)',
      'Recognize ideal formal targets: arbiters, FIFOs, bus protocols, security isolation, and FSM deadlocks',
    ],
    plainEnglishIntro:
      'Simulation can run billions of tests and STILL miss a bug that only triggers on a bizarre 1-in-a-trillion sequence of inputs. Formal Verification Engineers take a radically different approach: they convert the RTL into mathematical Boolean equations and use SAT/BDD proof engines to check EVERY possible input combination simultaneously—with zero testbench stimulus required! Either the tool mathematically proves the bug is impossible, or it instantly hands you the shortest waveform trace breaking the rule.',
    analogyTitle: 'Proving a Geometry Theorem vs. Measuring Triangles',
    analogyBody:
      'Simulation is like measuring 10,000 triangles with a ruler to check if angles sum to 180°. Formal Verification is writing a mathematical proof showing that EVERY triangle in the universe MUST sum to 180°—or immediately constructing one counterexample triangle that fails.',
    coreConcepts: [
      {
        title: 'Assert, Assume, and Cover',
        beginnerExplanation: '`assume` defines legal inputs, `assert` defines rules that must never break, and `cover` confirms interesting scenarios are reachable.',
        engineeringDepth: 'Over-constraining `assume` statements can hide real bugs ("vacuous proof"), so formal engineers always verify reachability with `cover` properties.',
        industryContext: 'Core methodology for verifying AXI/CHI interconnects, cache controllers, and hardware root-of-trust security.',
      },
      {
        title: 'Counterexamples (CEX) & Shortest Bug Traces',
        beginnerExplanation: 'When formal finds a bug, it automatically generates the shortest possible waveform (often just 5–10 clock cycles!) showing exactly how it failed.',
        engineeringDepth: 'Short counterexamples make root-cause debugging dramatically faster than sifting through 50-million-cycle simulation dumps.',
        industryContext: 'RTL designers love formal because bugs are caught within minutes of writing code.',
      },
      {
        title: 'Managing State-Space Explosion',
        beginnerExplanation: 'Deep datapaths (like 64-bit multipliers) have too many states for naive proofs, so formal engineers apply abstractions and cutpoints.',
        engineeringDepth: 'Techniques like black-boxing datapaths, induction, case-splitting, and bounded proofs let formal scale to massive SoC subsystems.',
        industryContext: 'Formal also powers automatic apps: Connectivity Checking, CSR Verification, Deadlock Detection, and Equivalence Checking (LEC).',
      },
    ],
    visualSteps: [
      {
        title: 'Capture Rules as SVA Properties',
        narration: 'Encode invariants like "FIFO never overflows", "Two masters never get grant simultaneously", and "Secret key never leaks to debug port".',
        takeaway: 'Formal replaces manual test sequences with exact mathematical rules.',
      },
      {
        title: 'Constrain Legal Environment',
        narration: 'Write minimal `assume` constraints describing valid input protocols and verify them with `cover` checks.',
        takeaway: 'Keep assumptions minimal to avoid masking real bugs.',
      },
      {
        title: 'Run SAT/SMT Proof Engines',
        narration: 'Formal engines exhaustively explore all reachable hardware states mathematically in parallel.',
        takeaway: 'Either a 100% proof is achieved or a minimal counterexample is produced.',
      },
      {
        title: 'Fix Bug & Lock Exhaustive Sign-Off',
        narration: 'Resolve counterexamples with RTL owners and achieve mathematical proof across critical control blocks.',
        takeaway: 'Formal delivers mathematical certainty where random testing can only guess.',
      },
    ],
    keyTerms: [
      { term: 'FPV (Formal Property Verification)', meaning: 'Mathematically proving SVA properties on an RTL block without running simulation vectors.', usage: 'Control logic, arbiters, and security verification' },
      { term: 'Counterexample (CEX)', meaning: 'A concrete waveform trace generated by a formal solver proving an assertion can fail.', usage: 'Formal bug debugging' },
      { term: 'State-Space Explosion', meaning: 'Exponential growth in reachable hardware states as register count increases.', usage: 'Primary scaling challenge in Formal Verification' },
    ],
    quiz: [
      {
        question: 'What is the biggest advantage of Formal Verification over simulation for control blocks like arbiters and FIFOs?',
        options: [
          'It exhaustively explores all possible input sequences mathematically without missing rare corner cases',
          'It automatically generates GDSII photomasks',
          'It replaces the need for clocks',
          'It requires writing 100,000 manual test vectors first',
        ],
        correctIndex: 0,
        explanation: 'Formal solvers mathematically check every reachable state, proving absence of deadlocks or protocol violations across all possible sequences.',
      },
      {
        question: 'What happens when a Formal engine finds that an `assert` property can be violated?',
        options: [
          'It produces a minimal counterexample (CEX) waveform showing how the failure occurs',
          'It silently deletes the RTL file',
          'It ignores the violation until silicon fabrication',
          'It asks the user to run a 24-hour random simulation first',
        ],
        correctIndex: 0,
        explanation: 'Formal tools immediately emit the shortest waveform trace demonstrating the exact input sequence that triggers the bug.',
      },
    ],
  },
  {
    number: 10,
    code: '10',
    id: 'cdc-rdc-engineering',
    sectionId: 'frontend-specializations',
    title: 'Clock Domain Crossing (CDC) and Reset Domain Crossing (RDC) Engineering',
    tagline: 'Eliminate metastability and asynchronous reset hazards across chips with dozens of independent clocks.',
    estimatedMinutes: 12,
    responsibilities: [
      'Run static structural and protocol CDC/RDC analysis across full-chip multi-clock RTL',
      'Verify proper synchronizers (2-FF, Gray-coded Async FIFOs, MCP handshakes) on every asynchronous crossing',
      'Detect reconvergence, combo logic before synchronizers, and asynchronous reset glitches (RDC)',
    ],
    toolsAndLanguages: ['SpyGlass CDC', 'VC SpyGlass', 'Questa CDC / RDC', 'JasperGold CDC', 'SGDC Constraints'],
    collaboratesWith: ['RTL Designers', 'Clock/Reset Architects', 'STA Engineers', 'DFT Engineers'],
    labKind: 'frontend-workbench',
    labTitle: 'CDC Synchronizer & Metastability Guard Lab',
    labPrompt: 'Switch to the CDC / Low-Power tab to test 0-FF vs. 2-FF synchronizers and inspect why multi-bit buses need Async FIFOs or Gray codes.',
    learningObjectives: [
      'Explain metastability and why ordinary RTL simulation completely misses CDC bugs',
      'Choose the right synchronizer for single-bit signals vs. multi-bit buses',
      'Understand Reset Domain Crossing (RDC) hazards when one block resets while its neighbor stays active',
    ],
    plainEnglishIntro:
      'A modern SoC does not run on a single clock—it can contain 30 to 100 independent clocks (CPU at 3.2 GHz, USB at 480 MHz, DDR at 1.6 GHz, Always-On sensor at 32 kHz). Whenever a signal crosses between two unrelated clock domains, it can arrive right as the receiving flip-flop samples, pushing the transistor into an unstable half-0/half-1 limbo called **metastability**. CDC and RDC engineers make sure every single crossing across the entire chip is mathematically immune to metastability and reset glitches.',
    analogyTitle: 'Throwing a Package Between Two Moving Trains',
    analogyBody:
      'If two trains move at unrelated speeds, tossing a fragile box directly from one window to another will drop it mid-air. A CDC synchronizer is a padded catch-and-hold airlock (or a multi-slot Asynchronous FIFO mailbox) guaranteeing safe delivery without losing data.',
    coreConcepts: [
      {
        title: 'Metastability & 2-FF Synchronizers',
        beginnerExplanation: 'When a signal changes too close to a clock edge, a flip-flop output can hover at an illegal voltage before randomly settling to 0 or 1.',
        engineeringDepth: 'Chaining two (or three at ultra-high Fmax) dedicated synchronizer flip-flops raises Mean Time Between Failures (MTBF) from milliseconds to thousands of years.',
        industryContext: 'Never place combinational logic directly in front of a synchronizer—glitches will be captured!',
      },
      {
        title: 'Multi-Bit Crossings (Gray Code & Async FIFO)',
        beginnerExplanation: 'You CANNOT synchronize a 32-bit bus with 32 separate 2-FF synchronizers because bits settle on different cycles, scrambling the value!',
        engineeringDepth: 'Multi-bit pointers use Gray encoding (only 1 bit flips at a time); multi-bit data payloads use Gray-coded Asynchronous FIFOs or Request-Acknowledge MCP handshakes.',
        industryContext: 'Multi-bit incoherency is one of the most notorious causes of flaky silicon failures in the field.',
      },
      {
        title: 'Reset Domain Crossing (RDC)',
        beginnerExplanation: 'If Block A gets asynchronously reset while Block B keeps running, Block A’s outputs snap to 0 mid-cycle and cause metastability in Block B!',
        engineeringDepth: 'RDC sign-off enforces deterministic reset sequencing, isolation/clamping between reset domains, or synchronized reset de-assertion.',
        industryContext: 'Essential in modern SoCs where individual subsystems (GPU, modem, NPU) reset independently without rebooting the whole chip.',
      },
    ],
    visualSteps: [
      {
        title: 'Clock & Reset Tree Mapping',
        narration: 'Identify every independent clock root, generated clock, and asynchronous reset tree in the chip constraints.',
        takeaway: 'Accurate clock/reset definitions are the foundation of CDC/RDC.',
      },
      {
        title: 'Structural Crossing Detection',
        narration: 'Static CDC tools trace every net crossing from Clock Domain A to Clock Domain B and flag unsynchronized paths.',
        takeaway: 'Static analysis checks 100% of crossings even when simulation misses them.',
      },
      {
        title: 'Protocol & Reconvergence Audit',
        narration: 'Verify that multi-bit buses use Async FIFOs or Gray codes and that synchronized control bits never reconverge inconsistently.',
        takeaway: 'A 2-FF sync alone is NOT enough for multi-bit data buses.',
      },
      {
        title: 'RDC Reset Sequencing Sign-Off',
        narration: 'Audit every cross-reset-domain boundary so subsystem resets never corrupt active neighboring blocks.',
        takeaway: 'Zero unwaived CDC and RDC violations are mandatory before tape-out.',
      },
    ],
    keyTerms: [
      { term: 'Metastability', meaning: 'An unstable electrical state where a flip-flop fails to resolve cleanly to 0 or 1 within a clock cycle.', usage: 'Root physical hazard of CDC/RDC' },
      { term: 'Async FIFO', meaning: 'A buffer using Gray-coded read/write pointers to safely transfer multi-bit data across unrelated clocks.', usage: 'Standard multi-bit CDC architecture' },
      { term: 'RDC (Reset Domain Crossing)', meaning: 'A signal crossing from a flip-flop with one reset to a flip-flop with an independent reset.', usage: 'Multi-subsystem reset sign-off' },
    ],
    quiz: [
      {
        question: 'Why is using individual 2-FF synchronizers on each bit of a 16-bit binary counter unsafe across clock domains?',
        options: [
          'Different bits can resolve on different clock cycles, producing a corrupted intermediate value',
          'Flip-flops cannot hold 16 bits of data',
          'It doubles the supply voltage',
          'Synthesis tools refuse to compile 16-bit signals',
        ],
        correctIndex: 0,
        explanation: 'When multiple bits change simultaneously (e.g., 0111 → 1000), skew and metastability cause bits to arrive on different destination edges—Gray coding or an Async FIFO is required.',
      },
      {
        question: 'What creates a Reset Domain Crossing (RDC) hazard?',
        options: [
          'An asynchronous reset asserts on a source flip-flop while the receiving flip-flop in another reset domain is actively clocking',
          'Using synchronous counters',
          'Running the whole chip on a single global power-on reset',
          'Adding extra metal routing layers',
        ],
        correctIndex: 0,
        explanation: 'Asynchronous reset assertion behaves like an asynchronous data edge, causing setup/hold violations and metastability in the receiving domain.',
      },
    ],
  },
  {
    number: 11,
    code: '11',
    id: 'low-power-design-engineering',
    sectionId: 'frontend-specializations',
    title: 'Low-Power Design Engineering',
    tagline: 'Engineer power domains, DVFS, clock gating, and UPF verification so chips hit extreme battery and thermal limits.',
    estimatedMinutes: 12,
    responsibilities: [
      'Architect multi-voltage domains, power-gating islands, and Dynamic Voltage & Frequency Scaling (DVFS)',
      'Author and verify IEEE 1801 UPF (Unified Power Format) power-intent files across RTL, Synthesis, and PD',
      'Analyze dynamic switching power and static leakage to eliminate wasted milliwatts',
    ],
    toolsAndLanguages: ['UPF (IEEE 1801)', 'VC LP / Conformal Low Power', 'PowerArtist / PrimePower', 'SystemVerilog'],
    collaboratesWith: ['System Architects', 'RTL Engineers', 'Physical Design', 'Package & Thermal Engineers'],
    labKind: 'frontend-workbench',
    labTitle: 'UPF Power-Domain & Leakage Simulator',
    labPrompt: 'Switch to the CDC / Low-Power tab to toggle power gating, isolation clamps, and retention registers and verify UPF safety.',
    learningObjectives: [
      'Apply the dynamic power equation (P = α · C · V² · f) to pick the highest-impact power reductions',
      'Explain the role of Isolation Cells, Level Shifters, Retention Flip-Flops, and Power Switches',
      'Understand how UPF carries power intent consistently from RTL simulation to physical layout',
    ],
    plainEnglishIntro:
      'Power is the number-one limiting factor in modern chip design—whether extending a smartphone’s battery life or keeping a 1,000-watt AI data-center GPU from melting. Low-Power Design Engineers combine smart RTL techniques (clock gating, operand isolation) with architectural power management (turning off idle blocks completely and scaling voltage dynamically) and codify every rule in UPF files verified from RTL through final silicon.',
    analogyTitle: 'Smart Building Lighting & Breaker Automation',
    analogyBody:
      'Clock gating is like motion-sensor lights turning off in empty rooms. Power gating is flipping the master circuit breaker to an entire unused floor so even standby leakage drops to zero—while keeping hallway safety gates locked (isolation cells) and saving desk notes in a fireproof safe (retention flops).',
    coreConcepts: [
      {
        title: 'Dynamic vs. Static (Leakage) Power',
        beginnerExplanation: 'Dynamic power burns when transistors switch (`αCV²f`); Static leakage drips continuously even when circuits sit idle.',
        engineeringDepth: 'Because dynamic power scales with V², cutting voltage by 20% slashes dynamic power by 36%! At 3nm/5nm, subthreshold leakage makes power gating mandatory.',
        industryContext: 'Power-aware architects budget every single milliwatt across CPU, GPU, NPU, and Always-On domains.',
      },
      {
        title: 'The Four Low-Power Special Cells',
        beginnerExplanation: 'Power Switches cut VDD; Isolation Cells clamp OFF outputs to 0/1; Level Shifters bridge different voltages; Retention Flops preserve state during sleep.',
        engineeringDepth: 'Missing an isolation cell lets floating voltages drive both PMOS and NMOS on simultaneously in the receiving Always-On gate, creating destructive crowbar short-circuit current.',
        industryContext: 'All four cell types are specified cleanly in UPF without polluting functional RTL code.',
      },
      {
        title: 'UPF Verification & Power-Aware Simulation',
        beginnerExplanation: 'Power-aware simulation actually corrupts powered-down blocks to `X` so teams verify wake-up and save/restore sequences work bug-free.',
        engineeringDepth: 'Static low-power tools (VC LP) verify structural UPF rules at RTL, post-synthesis, and post-route stages.',
        industryContext: 'Prevents catastrophic dead-on-arrival wake-up bugs in mobile and automotive chips.',
      },
    ],
    visualSteps: [
      {
        title: 'Power Architecture & DVFS Table',
        narration: 'Partition the SoC into Always-On, Switchable, and Variable-Voltage domains with defined sleep and active states.',
        takeaway: 'Voltage scaling delivers quadratic dynamic power savings.',
      },
      {
        title: 'Write IEEE 1801 UPF Spec',
        narration: 'Declare power domains, isolation clamp rules, level shifters, and retention strategies in a single golden UPF file.',
        takeaway: 'UPF keeps power architecture clean and decoupled from RTL.',
      },
      {
        title: 'Power-Aware Simulation & Static LP Checks',
        narration: 'Run power-down/wake-up sequences with X-corruption enabled and verify zero missing isolation or level-shifter cells.',
        takeaway: 'Verifies that waking from sleep never leaves corrupted state.',
      },
      {
        title: 'Sign-Off Power Profiling',
        narration: 'Measure realistic workload switching activity (SAIF/FSDB) on post-route netlists to validate thermal and battery targets.',
        takeaway: 'Real activity-driven power analysis avoids costly thermal throttling.',
      },
    ],
    keyTerms: [
      { term: 'UPF (Unified Power Format)', meaning: 'IEEE 1801 standard file describing power domains, isolation, retention, and voltage rails.', usage: 'Low-power Front-End & Back-End flows' },
      { term: 'DVFS', meaning: 'Dynamic Voltage and Frequency Scaling—lowering both clock speed and voltage when workloads are light.', usage: 'Mobile SoCs, CPUs, and GPUs' },
      { term: 'Isolation Cell', meaning: 'A special clamp gate forcing outputs of a powered-off block to a known 0 or 1.', usage: 'Power-domain boundaries' },
    ],
    quiz: [
      {
        question: 'In the dynamic power equation P = α · C · V² · f, reducing which parameter yields the largest quadratic power savings?',
        options: ['Supply voltage (V)', 'Wire length only', 'Testbench seed count', 'Number of comments in UPF'],
        correctIndex: 0,
        explanation: 'Because power scales with voltage squared (V²), reducing supply voltage delivers the steepest drop in dynamic power.',
      },
      {
        question: 'Why must Isolation Cells be placed on signals leaving a powered-off domain into an Always-On domain?',
        options: [
          'To clamp floating signals to a safe 0 or 1 and prevent X-propagation and short-circuit current',
          'To double the clock frequency',
          'To replace all flip-flops with SRAM',
          'To convert digital signals into radio waves',
        ],
        correctIndex: 0,
        explanation: 'Unclamped floating wires from an OFF domain cause undefined logic values and crowbar current in Always-On receivers.',
      },
    ],
  },
];
