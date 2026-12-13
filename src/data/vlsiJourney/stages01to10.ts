import type { VlsiStageItem } from './types.ts';

export const VLSI_STAGES_01_TO_10: VlsiStageItem[] = [
  /* ==================== PHASE 1 (STAGES 1–4) ==================== */
  {
    number: 1,
    code: '01',
    id: 'product-idea-market-requirements',
    title: 'Product Idea and Market Requirements',
    tagline: 'Defining WHY a new chip should exist—target customer pain points, volume, price ceiling, and Power-Performance-Area (PPA) goals.',
    estimatedMinutes: 6,
    phaseNumber: 1,
    inputs: ['Customer Pain Points', 'Market Gap Analysis', 'Competitor Benchmarks'],
    outputs: ['Market Requirements Document (MRD)', 'Target Unit Cost & Volume', 'Launch Window'],
    tools: ['Product Roadmaps', 'Benchmark Suites', 'PPA Cost Spreadsheets'],
    labKind: 'ppa-product-planner',
    labTitle: 'Chip PPA & Foundry Node Trade-Off Planner',
    labPrompt: 'Select target product segment and process node to balance Die Cost, Power Budget, Clock Speed, and Time-to-Market.',
    learningObjectives: [
      'Explain why building a custom ASIC starts with a clear Market Requirements Document (MRD)',
      'Balance the three competing silicon dimensions: Performance, Power, and Area (PPA)',
      'Connect target launch window and wafer volume to financial viability',
    ],
    plainEnglishIntro:
      'Designing a modern microchip can cost anywhere from $2 million to over $200 million before the first unit sells. Every successful chip begins by proving a real market need—defining who will buy it, how fast it must run, how little battery power it can consume, and what selling price makes business sense.',
    analogyTitle: 'Choosing the Right Vehicle Before Drawing Blueprints',
    analogyBody:
      'Before an automaker touches CAD software, they decide whether they are building an ultra-efficient city commuter or a 300 km/h track car. A smartwatch chip and a datacenter AI GPU have completely different PPA priorities from Day 1.',
    coreConcepts: [
      {
        title: 'Market Requirements Document (MRD)',
        beginnerExplanation:
          'The MRD states WHAT the customer needs in plain product terms—battery hours, camera frames per second, AI TOPS, wireless range, and target bill-of-materials (BOM) price—without dictating low-level circuits yet.',
        engineeringNote:
          'Clear MRD boundaries prevent mid-project "feature creep," which is the #1 cause of missed tapeout schedules.',
        realWorldExample:
          'An earbuds SoC MRD demands <5 mW Bluetooth playback power and <$2.50 die cost so the final product hits mass retail.',
      },
      {
        title: 'The Eternal PPA Triangle',
        beginnerExplanation:
          'Performance (speed), Power (battery/heat), and Area (silicon cost) constantly pull against one another. Pushing higher clock speed usually increases both die area and heat.',
        engineeringNote:
          'Product teams rank PPA explicitly—e.g. Mobile = Power first; Server GPU = Performance first; IoT Sensor = Area/Cost first.',
        realWorldExample:
          'Choosing 22 nm instead of 3 nm for an IoT sensor cuts mask NRE cost by 15× while still hitting multi-year coin-cell battery life.',
      },
      {
        title: 'Market Window & Volume Economics',
        beginnerExplanation:
          'Missing a holiday smartphone launch by 3 months can forfeit an entire year of revenue. High upfront engineering/mask costs (NRE) only pay off if projected chip volume is large enough.',
        engineeringNote:
          'Total chip cost per unit = (Fixed NRE / Total Volume) + Variable Wafer/Package/Test Cost.',
        realWorldExample:
          'Startups shipping 5,000 units often pick FPGAs; companies shipping 50 million units build custom ASICs.',
      },
    ],
    visualSteps: [
      { title: 'Spot Real Market Need', narration: 'Product managers interview customers and benchmark rivals to define exact speed, battery, and cost targets.', takeaway: 'Never build silicon searching for a problem.' },
      { title: 'Lock PPA Priority', narration: 'Rank Performance, Power, and Area clearly so every downstream architect and physical designer makes aligned trade-offs.', takeaway: 'PPA rankings steer every technical decision for the next 18 months.' },
      { title: 'Approve MRD & Schedule', narration: 'Align engineering, foundry capacity, and customer launch windows into a signed Market Requirements Document.', takeaway: 'MRD launches Stage 02 Feasibility.' },
    ],
    keyTerms: [
      { term: 'MRD', simpleMeaning: 'Market Requirements Document outlining customer needs, price targets, and launch timing.', whereUsed: 'Phase 1 product kickoff.' },
      { term: 'PPA', simpleMeaning: 'Power, Performance, and Area—the three core optimization metrics of every microchip.', whereUsed: 'Every VLSI stage from concept to signoff.' },
      { term: 'NRE Cost', simpleMeaning: 'Non-Recurring Engineering costs (EDA licenses, IP, salaries, photomasks) paid once before mass production.', whereUsed: 'ASIC business case & node selection.' },
    ],
    quiz: [
      {
        question: 'What does the acronym PPA stand for in VLSI chip planning?',
        options: ['Power, Performance, and Area', 'Pins, Packaging, and Assembly', 'Protons, Photons, and Atoms'],
        correctIndex: 0,
        explanation: 'Every silicon engineering decision trades off Power, Performance (speed), and Area (die size/cost).',
      },
      {
        question: 'Why might a low-volume industrial product (2,000 units/year) choose an FPGA instead of a custom 3 nm ASIC?',
        options: ['Custom leading-edge ASIC mask and engineering NRE costs cannot be amortized over small unit volumes', 'FPGAs cannot implement digital logic', '3 nm ASICs have zero NRE cost'],
        correctIndex: 0,
        explanation: 'High upfront mask and NRE investments make custom leading-edge ASICs economical mainly at high shipment volumes.',
      },
    ],
  },
  {
    number: 2,
    code: '02',
    id: 'product-feasibility-planning',
    title: 'Product Feasibility and Planning',
    tagline: 'Stress-testing whether the chip can actually be built on budget and on time: foundry node, die size estimate, thermal limits, and team plan.',
    estimatedMinutes: 6,
    phaseNumber: 1,
    inputs: ['MRD', 'Foundry Node Roadmaps', 'IP Vendor Quotes'],
    outputs: ['Feasibility Report', 'Target Foundry & Process Node', 'Die Size, Power & Schedule Plan'],
    tools: ['Die-Per-Wafer Estimators', 'Thermal Models', 'Project Gantt & Risk Registers'],
    labKind: 'ppa-product-planner',
    labTitle: 'Feasibility Estimator: Node, Die Size & Cost Per Chip',
    labPrompt: 'Test different process nodes and die footprints to evaluate feasibility, thermal dissipation, and per-chip manufacturing cost.',
    learningObjectives: [
      'Evaluate technical, thermal, schedule, and financial feasibility before staffing a full chip team',
      'Select the right semiconductor process node (e.g., 28 nm vs. 7 nm vs. 3 nm) based on analog/digital needs and cost',
      'Estimate die area, wafers per month, and key execution risks upfront',
    ],
    plainEnglishIntro:
      'Before hiring 80 engineers and buying millions of dollars of IP licenses, senior architects run a ruthless Feasibility Study. Can this chip physically fit within a 5 W thermal envelope? Is a 28 nm foundry node sufficient, or do we truly need 5 nm? Answering these hard questions early saves companies from billion-dollar mistakes.',
    analogyTitle: 'Structural & Budget Survey Before Breaking Ground',
    analogyBody:
      'Before pouring concrete for a bridge, engineers test soil strength, wind loads, steel prices, and construction timelines. Feasibility checks confirm the dream obeys physics and budgets.',
    coreConcepts: [
      {
        title: 'Process Node & Foundry Selection',
        beginnerExplanation:
          'Newer nodes (5 nm, 3 nm) pack more transistors per mm² and save digital power, but carry huge mask costs and harder analog design. Mature nodes (65 nm, 28 nm, 16 nm) offer lower cost, high yield, and mature analog/RF IPs.',
        engineeringNote:
          'Foundry selection (TSMC, Samsung, Intel Foundry, GlobalFoundries, UMC) also locks PDK availability and multi-project wafer (MPW) shuttle dates.',
        realWorldExample:
          'Many automotive radar and Wi-Fi chips pick 28 nm or 22 nm FD-SOI—balancing low leakage, analog RF performance, and affordable masks.',
      },
      {
        title: 'Early Die-Size, Yield & Thermal Budgeting',
        beginnerExplanation:
          'Architects sum rough areas for CPU cores, SRAM megabytes, AI accelerators, and I/O pad rings to estimate die mm². Larger dice yield fewer good chips per 300 mm wafer because random dust defects hit larger targets more often!',
        engineeringNote:
          'Thermal Design Power (TDP) determines whether a cheap plastic QFN package works or an expensive vapor-chamber heatsink is mandatory.',
        realWorldExample:
          'Cutting a die from 400 mm² to 200 mm² more than DOUBLES the number of good chips yielded per wafer.',
      },
      {
        title: 'Build vs. Buy & Risk Mitigation',
        beginnerExplanation:
          'Teams decide which blocks are unique secret sauce (build in-house, e.g., AI engine) vs. standard commodities (buy proven IP, e.g., USB, DDR5, PCIe) to hit the launch date safely.',
        engineeringNote:
          'Identifying high-risk blocks early lets teams run prototype synthesis or FPGA emulation months before RTL freeze.',
        realWorldExample:
          'Licensing a silicon-proven PCIe Gen5 PHY saves 18 months of high-risk analog SerDes development.',
      },
    ],
    visualSteps: [
      { title: 'Select Foundry & Node', narration: 'Compare transistor density, leakage, analog capability, and mask NRE across mature and leading-edge nodes.', takeaway: 'Pick the most cost-effective node that safely meets PPA.' },
      { title: 'Estimate Area, Power & Yield', narration: 'Sum rough logic, SRAM, and I/O footprints to verify thermal envelope and unit die cost.', takeaway: 'Smaller die area boosts wafer yield and cuts unit cost dramatically.' },
      { title: 'Lock Schedule & Build-vs-Buy', narration: 'Map IP procurement, staffing, EDA tool budget, and tapeout milestones into an executable plan.', takeaway: 'Green-lit feasibility unlocks formal System Specification.' },
    ],
    keyTerms: [
      { term: 'Process Node', simpleMeaning: 'A foundry manufacturing generation (e.g., 28 nm, 5 nm, 3 nm) defining transistor density, speed, and cost.', whereUsed: 'Foundry selection and PDK licensing.' },
      { term: 'Die Yield', simpleMeaning: 'The percentage of manufactured chips on a silicon wafer that pass testing without defects.', whereUsed: 'Unit cost forecasting and fab quality tracking.' },
      { term: 'Build vs. Buy', simpleMeaning: 'Deciding whether to engineer a hardware block internally or license silicon-proven third-party IP.', whereUsed: 'Chip planning and schedule risk reduction.' },
    ],
    quiz: [
      {
        question: 'Why does shrinking die area reduce manufacturing cost even faster than linearly?',
        options: ['More dice fit on each 300 mm wafer AND each smaller die is less likely to be struck by a random manufacturing defect (higher yield)', 'Smaller dice require zero testing', 'Foundries give wafers away for free below 100 mm²'],
        correctIndex: 0,
        explanation: 'Both gross dice per wafer AND defect-free yield percentage improve when die area shrinks.',
      },
      {
        question: 'Why do most SoC teams license third-party IP for interfaces like PCIe, USB, or DDR rather than designing them from scratch?',
        options: ['Silicon-proven standard IP reduces schedule risk, compliance risk, and engineering headcount so the team focuses on differentiation', 'Verilog cannot describe USB', 'Foundries forbid in-house engineers from designing interfaces'],
        correctIndex: 0,
        explanation: 'Standard high-speed protocols are complex and risky; buying proven IP accelerates time-to-market.',
      },
    ],
  },
  {
    number: 3,
    code: '03',
    id: 'system-requirements-specification',
    title: 'System Requirements and Specification',
    tagline: 'Translating product goals into concrete system-level hardware/software boundaries, interfaces, throughput, latency, and safety requirements.',
    estimatedMinutes: 6,
    phaseNumber: 1,
    inputs: ['MRD', 'Feasibility Report', 'Industry Protocol Standards'],
    outputs: ['Product Requirements Document (PRD)', 'HW/SW Partitioning Plan', 'Interface & Throughput Budgets'],
    tools: ['SystemC / Python Performance Models', 'Requirements Trackers', 'Bandwidth Calculators'],
    labKind: 'ppa-product-planner',
    labTitle: 'System Requirement & Throughput Budget Explorer',
    labPrompt: 'Balance workload throughput, power mode budgets, and process node capabilities to verify system-level requirements.',
    learningObjectives: [
      'Translate high-level market goals into measurable engineering requirements (MB/s, ms latency, mW modes)',
      'Decide Hardware vs. Software partitioning cleanly',
      'Define external board interfaces, security/safety standards, and power states',
    ],
    plainEnglishIntro:
      'Now product wishes turn into hard engineering numbers. Instead of saying "fast camera video," the System Specification states: "4K60 H.265 encoding at <16.6 ms latency, 12.8 GB/s LPDDR5 bandwidth, under 1.2 W active power." It also draws the sharp line between what runs in software (CPU) vs. dedicated silicon hardware.',
    analogyTitle: 'Writing the Kitchen Workflow Before Buying Appliances',
    analogyBody:
      'To serve 200 dinners an hour, you calculate exact oven capacity, prep speed, and waiter handoffs—deciding which dishes are hand-cooked (flexible software) and which need a dedicated high-speed machine (custom hardware accelerator).',
    coreConcepts: [
      {
        title: 'Hardware vs. Software Partitioning',
        beginnerExplanation:
          'Software running on a CPU is flexible and easy to update after launch, but burns more energy per operation. Dedicated hardware accelerators run 50–500× more efficiently for heavy repetitive math (AI, video, crypto) but are fixed in silicon.',
        engineeringNote:
          'System architects run workload profiling to offload only the true computational hotspots into custom RTL accelerators.',
        realWorldExample:
          'Smartphones handle app UI on ARM CPU cores (software) while offloading 4K video decoding and neural networks to dedicated hardware blocks.',
      },
      {
        title: 'End-to-End Bandwidth, Latency & Power Modes',
        beginnerExplanation:
          'Every data stream is budgeted from input pin to memory and back. Power states (Active, Idle, Deep Sleep, Retention) specify exact wake-up microseconds and standby microamps.',
        engineeringNote:
          'Memory bandwidth—not raw compute TOPS—is frequently the real bottleneck in modern AI and multimedia SoCs.',
        realWorldExample:
          'Specifying Deep Sleep <15 μA with <2 ms wake-up directly shapes the power-domain architecture later in UPF.',
      },
      {
        title: 'Safety, Security & Standards Compliance',
        beginnerExplanation:
          'Automotive chips must satisfy ISO 26262 functional safety (lockstep CPUs, ECC memory); payment/cloud chips require Hardware Root of Trust and side-channel resistance.',
        engineeringNote:
          'Safety and security cannot be bolted on after RTL freeze—they must be first-class requirements at Stage 03.',
        realWorldExample:
          'Dual-Core Lockstep (DCLS) runs two identical CPU cores side-by-side in an EV brake controller to catch radiation bit-flips in 1 clock cycle.',
      },
    ],
    visualSteps: [
      { title: 'Quantify Every Metric', narration: 'Replace vague goals with exact throughput (GB/s), latency (ms), power (mW), and operating temperature (−40 to 125 °C).', takeaway: 'If a requirement cannot be measured, it cannot be verified.' },
      { title: 'Partition HW vs. SW', narration: 'Assign flexible control logic to CPU firmware and high-throughput math kernels to custom hardware blocks.', takeaway: 'Optimal HW/SW co-design wins both efficiency and programmability.' },
      { title: 'Lock Interfaces & Compliance', narration: 'Freeze external standards (PCIe, MIPI, LPDDR, CAN) and safety/security rules into the System Spec.', takeaway: 'Sets the exact contract for detailed Chip Specification.' },
    ],
    keyTerms: [
      { term: 'HW/SW Partitioning', simpleMeaning: 'Deciding which system functions run as software on a processor vs. dedicated silicon hardware.', whereUsed: 'System architecture and SoC definition.' },
      { term: 'Throughput vs. Latency', simpleMeaning: 'Throughput is total work completed per second; Latency is the time from start to finish of one task.', whereUsed: 'Memory, bus, and accelerator specifications.' },
      { term: 'ISO 26262 (ASIL)', simpleMeaning: 'Automotive functional safety standard requiring fault detection and redundancy inside vehicle chips.', whereUsed: 'EV, ADAS, and autonomous driving silicon.' },
    ],
    quiz: [
      {
        question: 'Why do system architects offload repetitive tasks like AI matrix math or video decoding into dedicated hardware instead of running everything in CPU software?',
        options: ['Dedicated hardware delivers orders of magnitude higher throughput per watt than general-purpose CPU execution', 'CPUs cannot execute loops', 'Hardware blocks require zero verification'],
        correctIndex: 0,
        explanation: 'Custom hardware eliminates instruction-fetch overhead and executes massive parallel math at a fraction of CPU energy.',
      },
      {
        question: 'When should functional safety (e.g., ECC memory, lockstep) and hardware security requirements be defined?',
        options: ['Upfront during System Requirements & Specification (Stage 03)', 'After the wafer returns from the foundry', 'Only during packaging'],
        correctIndex: 0,
        explanation: 'Safety and security deeply affect architecture, area, and verification—they must be built in from specification day one.',
      },
    ],
  },
  {
    number: 4,
    code: '04',
    id: 'chip-specification-design-planning',
    title: 'Chip Specification and Design Planning',
    tagline: 'Creating the master Chip Architecture Spec: clock/reset plans, power domains, memory map, pinout, and verification/physical milestones.',
    estimatedMinutes: 7,
    phaseNumber: 1,
    inputs: ['System Requirements Spec (PRD)', 'Foundry PDK Specs', 'Package Pin Limits'],
    outputs: ['Master Chip Specification', 'Address Map & Pinout', 'Clock, Reset & Power Plan'],
    tools: ['Register Generators (IP-XACT / SystemRDL)', 'Spreadsheet Pinout Planners', 'Milestone Dashboards'],
    labKind: 'ppa-product-planner',
    labTitle: 'Chip Specification & Milestone Lock Planner',
    labPrompt: 'Review how target PPA, node selection, and design planning lock the contract before Phase 2 architecture begins.',
    learningObjectives: [
      'List the essential sections of a real Chip Specification (blocks, clocks, resets, power domains, memory map, pinout)',
      'Understand why a single source-of-truth Register Map (SystemRDL / IP-XACT) aligns RTL, firmware, and verification',
      'Connect design planning checkpoints (RTL Freeze, Netlist Freeze, Tapeout) across the entire chip schedule',
    ],
    plainEnglishIntro:
      'The Chip Specification is the constitution of the entire engineering project. It breaks the chip into named functional blocks, defines every external pin, assigns every memory address, charts every clock frequency and power island, and establishes the master milestone schedule for all downstream teams.',
    analogyTitle: 'The Master Architectural Blueprint Set',
    analogyBody:
      'Electricians, plumbers, and framers cannot guess where walls and pipes belong—they all work from one locked master blueprint. In VLSI, RTL designers, verification teams, firmware writers, and physical designers all synchronize around the Chip Specification.',
    coreConcepts: [
      {
        title: 'Clocking, Reset & Power Domain Architecture Plan',
        beginnerExplanation:
          'A single SoC can have 15 different clocks (e.g., 3 GHz CPU, 800 MHz bus, 32 kHz always-on timer) and 6 switchable power islands. Planning these cleanly upfront avoids chaotic clock-crossing bugs later.',
        engineeringNote:
          'Documenting synchronous vs. asynchronous clock relationships in Stage 04 directly drives SDC timing constraints and CDC signoff.',
        realWorldExample:
          'An "Always-On" (AON) power domain stays awake at 10 μW listening for "Hey wake word" while the main CPU power domain sleeps completely at 0 V.',
      },
      {
        title: 'Unified Memory Map & Register Specs (CSR)',
        beginnerExplanation:
          'Software talks to hardware by reading and writing numbered Control & Status Registers (CSRs) at specific Hex memory addresses (e.g. 0x4000_0000).',
        engineeringNote:
          'Modern teams author CSRs once in SystemRDL or IP-XACT, auto-generating matching RTL register banks, UVM RAL verification models, C firmware headers, and PDF docs!',
        realWorldExample:
          'Auto-generating registers eliminates a notorious class of bugs where firmware writes bit [3] while RTL expected bit [4].',
      },
      {
        title: 'Pinout, Package & Tapeout Execution Plan',
        beginnerExplanation:
          'Every high-speed signal, power pin, and ground pin is mapped early so board PCB designers and package engineers can begin work in parallel with RTL coding.',
        engineeringNote:
          'Key schedule gates: Spec Freeze → RTL 0.5 → RTL 1.0 (Feature Freeze) → Netlist Freeze → Physical Signoff → Tapeout.',
        realWorldExample:
          'High-speed DDR pins are grouped together along one chip edge so PCB traces stay short and length-matched.',
      },
    ],
    visualSteps: [
      { title: 'Define Blocks & Memory Map', narration: 'Partition the chip into clear sub-blocks with unambiguous register addresses and inter-block protocols.', takeaway: 'Single-source CSR definitions align hardware and software teams.' },
      { title: 'Plan Clocks, Resets & Power', narration: 'Chart every clock tree, reset sequence, and power island before a single line of Verilog is written.', takeaway: 'Prevents catastrophic CDC and power-up deadlock bugs.' },
      { title: 'Freeze Chip Spec & Milestones', narration: 'Sign off the Chip Specification, package pinout, and schedule gates to launch Phase 2 Architecture.', takeaway: 'Phase 1 complete — ready to architect the silicon!' },
    ],
    keyTerms: [
      { term: 'Chip Specification', simpleMeaning: 'The complete technical contract defining all blocks, interfaces, clocks, power domains, registers, and PPA goals.', whereUsed: 'Phase 1 signoff and Phase 2 kickoff.' },
      { term: 'CSR (Control/Status Register)', simpleMeaning: 'Memory-mapped hardware registers that allow CPU software to configure and monitor hardware blocks.', whereUsed: 'SoC integration, firmware drivers, and UVM verification.' },
      { term: 'Power Domain', simpleMeaning: 'A group of chip blocks sharing a power rail that can be independently switched off or voltage-scaled to save energy.', whereUsed: 'Low-power SoC design and UPF signoff.' },
    ],
    quiz: [
      {
        question: 'Why do modern VLSI teams describe Control & Status Registers (CSRs) in a single machine-readable format like SystemRDL or IP-XACT?',
        options: ['It auto-generates consistent RTL, UVM verification models, C firmware headers, and documentation from one source of truth', 'It replaces the need for silicon wafers', 'It compiles C++ directly into copper wires'],
        correctIndex: 0,
        explanation: 'Single-source CSR generation eliminates manual mismatches between RTL designers, verification engineers, and firmware teams.',
      },
      {
        question: 'What is the main purpose of planning separate Power Domains during Chip Specification?',
        options: ['To allow idle chip blocks to shut off completely (power gating) or run at lower voltage while an Always-On block stays active', 'To make every transistor run at 100 V', 'To eliminate the ground pin from the package'],
        correctIndex: 0,
        explanation: 'Independent power domains slash standby leakage and enable DVFS across modern mobile and server SoCs.',
      },
    ],
  },

  /* ==================== PHASE 2 (STAGES 5–9) ==================== */
  {
    number: 5,
    code: '05',
    id: 'system-architecture',
    title: 'System Architecture',
    tagline: 'Designing the high-level SoC blueprint: CPU/accelerator topology, memory hierarchy, Network-on-Chip (NoC) interconnect, and dataflow.',
    estimatedMinutes: 7,
    phaseNumber: 2,
    inputs: ['Master Chip Specification', 'Workload Traces', 'IP Performance Models'],
    outputs: ['System Architecture Document (SAD)', 'NoC / Bus Topology', 'Memory & Cache Sizing'],
    tools: ['SystemC / TLM-2.0', 'gem5 / Performance Simulators', 'Bus Traffic Analyzers'],
    labKind: 'arch-rtl-explorer',
    labTitle: 'Architecture, Pipeline & RTL Quality Explorer',
    labPrompt: 'Inspect System Architecture topology, Microarchitecture pipelining, IP bus handshakes, and clean RTL lint rules interactively.',
    learningObjectives: [
      'Architect the top-level SoC topology connecting CPUs, accelerators, DMA, SRAM caches, and DRAM controllers',
      'Size caches, buffers, and interconnect buses (AXI / CHI / NoC) using transaction-level performance modeling',
      'Balance latency, bandwidth, coherency, and Quality of Service (QoS) across competing masters',
    ],
    plainEnglishIntro:
      'System Architecture designs the "city map" of the microchip. Architects decide how many processor cores sit on the die, how big the L1/L2/L3 caches should be, how fast the internal data highway (AXI or Network-on-Chip) must run, and how every block shares memory without traffic jams.',
    analogyTitle: 'Urban Highway & Logistics Planning',
    analogyBody:
      'Even the fastest factory (CPU/NPU) stalls if its delivery roads (interconnect bus) are jammed and its local warehouse (SRAM cache) is too small. System architects size highways and warehouses together using traffic simulations.',
    coreConcepts: [
      {
        title: 'Compute, Memory & Interconnect Triangle',
        beginnerExplanation:
          'Modern SoCs link multiple masters (CPU, GPU, NPU, ISP, DMA) to shared SRAM and external DRAM via standardized buses (AMBA AXI4 / CHI) or a packet-switched Network-on-Chip (NoC).',
        engineeringNote:
          'Hardware cache coherency (e.g. ACE / CHI) lets CPU and accelerators share data smoothly without slow manual software cache flushes.',
        realWorldExample:
          'A flagship smartphone SoC uses a high-bandwidth coherent NoC moving >100 GB/s between CPU clusters, GPU, camera ISP, and LPDDR5X.',
      },
      {
        title: 'Performance Modeling Before RTL (SystemC / TLM)',
        beginnerExplanation:
          'Writing full Verilog takes months. Architects first build fast C++/SystemC models that simulate millions of cycles in minutes to prove cache sizes and bus widths actually hit frame-rate and latency goals.',
        engineeringNote:
          'Quality of Service (QoS) priority tags ensure real-time display/camera streams never drop frames even when an AI engine saturates memory.',
        realWorldExample:
          'Simulations often catch that doubling L2 cache from 512 KB to 1 MB cuts expensive external DRAM traffic by 35%, saving huge system power.',
      },
      {
        title: 'Reset, Boot & Debug Architecture',
        beginnerExplanation:
          'Architects specify exact boot order (ROM → Secure Bootloader → OS), JTAG/SWD hardware debug ports, and internal trace buffers so engineers can bring up the real chip easily in Phase 7.',
        engineeringNote:
          'Building clean observability hooks and performance counters at Stage 05 is priceless during silicon bring-up.',
        realWorldExample:
          'An on-chip Boot ROM verifies cryptographic signatures before releasing the main application cores from reset.',
      },
    ],
    visualSteps: [
      { title: 'Assemble Top-Level Block Topology', narration: 'Place CPUs, accelerators, memory controllers, and peripherals onto a unified NoC / AXI interconnect.', takeaway: 'Data movement dominates modern chip energy and latency.' },
      { title: 'Simulate Real Traffic & Queues', narration: 'Run SystemC workload traces to tune cache sizes, FIFO depths, and QoS priorities before coding RTL.', takeaway: 'Fixing an architectural bottleneck takes days now vs. a year after tapeout.' },
      { title: 'Freeze System Architecture Doc', narration: 'Hand each block team exact interface protocols, latency targets, and bandwidth contracts.', takeaway: 'Sets clear boundaries for Stage 06 Microarchitecture.' },
    ],
    keyTerms: [
      { term: 'NoC (Network-on-Chip)', simpleMeaning: 'A scalable packet-routed internal communication fabric connecting dozens of SoC blocks cleanly.', whereUsed: 'Modern multi-core CPUs, GPUs, and AI SoCs.' },
      { term: 'AMBA AXI', simpleMeaning: 'The industry-standard on-chip bus protocol featuring separate read/write channels and burst transfers.', whereUsed: 'ARM, RISC-V, and FPGA/ASIC SoC integration.' },
      { term: 'Cache Coherency', simpleMeaning: 'Hardware rules guaranteeing all processor cores and accelerators always see the latest updated copy of shared memory.', whereUsed: 'Multi-core CPUs and heterogeneous SoCs.' },
    ],
    quiz: [
      {
        question: 'Why do architects simulate chip performance in high-level C++/SystemC before writing Verilog RTL?',
        options: ['It runs thousands of times faster, letting architects size caches, buses, and buffers accurately before investing months in RTL coding', 'Foundries fabricate chips directly from C++', 'SystemC eliminates the need for clocks'],
        correctIndex: 0,
        explanation: 'High-level performance modeling reveals memory/bus bottlenecks early when architectural changes are cheap and fast.',
      },
      {
        question: 'What role does Quality of Service (QoS) play on an SoC interconnect bus?',
        options: ['It gives time-critical streams (like display or camera) guaranteed bandwidth priority over background bulk transfers', 'It increases chip temperature', 'It removes SRAM caches'],
        correctIndex: 0,
        explanation: 'QoS arbitration ensures real-time streams never stutter even when other engines flood the shared memory controller.',
      },
    ],
  },
  {
    number: 6,
    code: '06',
    id: 'microarchitecture',
    title: 'Microarchitecture',
    tagline: 'Designing inside each hardware block: pipelines, datapaths, FIFOs, arbiters, FSM state diagrams, and exact cycle-by-cycle behavior.',
    estimatedMinutes: 7,
    phaseNumber: 2,
    inputs: ['System Architecture Document', 'Target Clock Frequency', 'Interface Protocols'],
    outputs: ['Microarchitecture Spec (MAS)', 'Pipeline Diagrams', 'FSM & FIFO Sizing Specs'],
    tools: ['Timing Diagrams (WaveDrom)', 'State Diagram Tools', 'Cycle-Accurate C Models'],
    labKind: 'arch-rtl-explorer',
    labTitle: 'Microarchitecture Pipeline & Throughput Lab',
    labPrompt: 'Explore how splitting combinational work into deeper pipeline stages boosts clock frequency (F_max) and throughput.',
    learningObjectives: [
      'Distinguish Architecture (WHAT a block does) from Microarchitecture (HOW it executes cycle-by-cycle)',
      'Design hardware pipelines, hazard forwarding, skid buffers, FIFOs, and round-robin arbiters',
      'Estimate logic depth per pipeline stage to guarantee the target clock frequency is realistic',
    ],
    plainEnglishIntro:
      'If System Architecture is the city map, Microarchitecture is the exact interior floorplan of every single building! Here engineers design every register stage, ALU datapath, FIFO buffer, handshake protocol (`valid`/`ready`), and Finite State Machine down to exact clock-cycle behavior before writing RTL.',
    analogyTitle: 'Assembly Line Stations Inside One Factory',
    analogyBody:
      'Architecture says "this factory produces 1 car per minute." Microarchitecture divides construction into 5 balanced 1-minute pipeline stations (frame → engine → paint → interior → test) so 5 cars advance simultaneously every tick!',
    coreConcepts: [
      {
        title: 'Pipelining & Balanced Logic Depth',
        beginnerExplanation:
          'Breaking a long combinational calculation into N shorter stages separated by Flip-Flop registers lets the clock run nearly N× faster, outputting one finished result EVERY clock cycle once the pipeline fills!',
        engineeringNote:
          'Experienced microarchitects budget ~15–25 FO4 gate delays per cycle at multi-GHz frequencies so downstream synthesis can close Setup timing cleanly.',
        realWorldExample:
          'RISC-V and ARM processors split execution into Fetch → Decode → Execute → Memory → Writeback pipeline stages.',
      },
      {
        title: 'Valid/Ready Handshaking, FIFOs & Arbiters',
        beginnerExplanation:
          'Hardware blocks rarely run in rigid lockstep—data moves reliably using two handshake wires (`valid` from sender, `ready` from receiver), buffered by FIFOs to absorb traffic bursts without dropping data.',
        engineeringNote:
          'Remember Little’s Law for FIFO sizing: Buffer Depth ≥ Bandwidth × Round-Trip Latency to prevent pipeline stalls!',
        realWorldExample:
          'AXI channels use `VALID/READY` handshakes—and skid buffers break long combinational `ready` timing paths between blocks.',
      },
      {
        title: 'Control FSM + Datapath Blueprint (MAS)',
        beginnerExplanation:
          'Every block’s Microarchitecture Specification (MAS) draws exact block diagrams, FSM state tables, corner-case waveforms, and error recovery behavior so RTL coding becomes clean and deterministic.',
        engineeringNote:
          'Spending 2 extra weeks perfecting the MAS routinely saves 3 months of chaotic verification debugging.',
        realWorldExample:
          'A DMA engine MAS specifies descriptor fetch states, burst-splitting math, and exact behavior if a bus error arrives mid-transfer.',
      },
    ],
    visualSteps: [
      { title: 'Divide Datapath Into Pipeline Stages', narration: 'Insert flip-flop stages so each cycle contains balanced combinational delay matching target F_max.', takeaway: 'Pipelining multiplies throughput without duplicating entire units.' },
      { title: 'Size FIFOs & Valid/Ready Flow Control', narration: 'Add elastic buffers and fair arbiters so bursty traffic flows smoothly without deadlock or overflow.', takeaway: 'Backpressure (`ready`) prevents silent data loss.' },
      { title: 'Document Cycle-Accurate MAS', narration: 'Review state diagrams, waveforms, and corner cases with verification engineers before writing RTL.', takeaway: 'A sharp MAS makes Stage 08 RTL coding fast and bug-resistant.' },
    ],
    keyTerms: [
      { term: 'Microarchitecture (MAS)', simpleMeaning: 'The detailed cycle-by-cycle hardware blueprint of pipelines, registers, FIFOs, and FSMs inside a block.', whereUsed: 'Pre-RTL design reviews.' },
      { term: 'Pipelining', simpleMeaning: 'Splitting a long operation into sequential clocked stages so multiple operations overlap in flight for higher frequency.', whereUsed: 'CPUs, GPUs, DSPs, and high-speed packet engines.' },
      { term: 'Backpressure (Valid/Ready)', simpleMeaning: 'A 2-wire flow-control handshake letting a busy receiver pause upstream senders without losing data.', whereUsed: 'AXI, Avalon, and virtually all streaming RTL pipelines.' },
    ],
    quiz: [
      {
        question: 'What is the primary benefit of splitting a 4-nanosecond combinational calculation into a balanced 4-stage pipeline?',
        options: ['The clock period can shrink near ~1 ns (up to ~4× higher clock frequency and throughput once filled)', 'It reduces the number of flip-flops to zero', 'It removes the need for a clock signal'],
        correctIndex: 0,
        explanation: 'Shorter combinational paths between registers enable dramatically higher clock speeds and 1-result-per-cycle throughput.',
      },
      {
        question: 'In a streaming Valid/Ready hardware handshake, when does a data transfer officially occur?',
        options: ['On a rising clock edge when BOTH valid = 1 AND ready = 1', 'Whenever valid = 0', 'Only when reset is asserted'],
        correctIndex: 0,
        explanation: 'A transfer commits strictly on the clock edge where the sender asserts `valid` and the receiver confirms `ready`.',
      },
    ],
  },
  {
    number: 7,
    code: '07',
    id: 'ip-selection-integration-planning',
    title: 'IP Selection and Integration Planning',
    tagline: 'Sourcing silicon-proven Soft & Hard IP blocks (CPUs, SRAMs, PLLs, PCIe/DDR PHYs) and planning clean SoC integration.',
    estimatedMinutes: 6,
    phaseNumber: 2,
    inputs: ['System Architecture Doc', 'Foundry PDK', 'IP Vendor Datasheets'],
    outputs: ['IP Matrix & License Plan', 'Top-Level Integration Spec', 'Memory Compiler Macro List'],
    tools: ['Foundry Memory Compilers', 'IP-XACT SoC Assemblers', 'Protocol Bridges'],
    labKind: 'arch-rtl-explorer',
    labTitle: 'SoC IP Integration & Soft vs. Hard IP Explorer',
    labPrompt: 'Inspect how Soft IP, Hard IP, and Compiled SRAM Macros integrate cleanly onto a shared SoC fabric.',
    learningObjectives: [
      'Differentiate Soft IP (synthesizable RTL), Hard IP (fixed GDSII/LEF macros like PHYs & PLLs), and Foundry Memory Compilers',
      'Check critical IP compatibility criteria: foundry node, metal stack, PPA, silicon maturity, and verification collateral',
      'Plan top-level glue logic, clock/reset bridges, and IP-XACT automated wiring cleanly',
    ],
    plainEnglishIntro:
      'No company designs every single circuit on a modern SoC from scratch—an SoC is an ecosystem combining your custom differentiating blocks with carefully vetted third-party Intellectual Property (IP) such as ARM/RISC-V cores, LPDDR/PCIe PHYs, PLLs, and foundry-compiled SRAM macros.',
    analogyTitle: 'Sourcing Certified Engines & Avionics for a New Aircraft',
    analogyBody:
      'An airplane manufacturer designs the custom airframe and cabin, while integrating certified jet engines, radar, and landing gear from specialist suppliers—checking every bolt pattern, voltage, and safety certificate before assembly.',
    coreConcepts: [
      {
        title: 'Soft IP vs. Hard IP vs. SRAM Macros',
        beginnerExplanation:
          'Soft IP arrives as Verilog/SystemVerilog RTL that your team synthesizes and places freely (e.g., CPU core, DMA). Hard IP arrives as pre-laid-out physical silicon geometry (LEF/GDSII) for delicate analog/high-speed blocks (PLL, SerDes PHY, ADC).',
        engineeringNote:
          'SRAM arrays are generated automatically using Foundry Memory Compilers tailored to exact depth, bit-width, mux factor, and power-sleep modes.',
        realWorldExample:
          'A PCIe Gen5 subsystem typically pairs a Soft IP digital controller with a foundry-specific Hard IP 32 GT/s analog PHY.',
      },
      {
        title: 'IP Evaluation & Silicon Provenness',
        beginnerExplanation:
          'Before buying an IP, teams verify: Has it already passed real silicon testing on our EXACT foundry node and metal stack? Does it include clean Liberty (.lib) timing models, UPF power intent, and verification VIP?',
        engineeringNote:
          'Missing or buggy IP collateral (wrong .lib timing or mismatched pin names) is a major cause of late-stage SoC integration delays.',
        realWorldExample:
          'Always verify that a Hard IP macro’s top metal routing layers match your chip’s chosen foundry metal stack option (e.g., 13M vs. 15M).',
      },
      {
        title: 'SoC Top-Level Assembly & Glue Logic',
        beginnerExplanation:
          'Integration engineers stitch dozens of IPs together using bus width converters, clock-crossing async FIFOs, interrupt controllers, and top-level pin muxing—increasingly automated via IP-XACT XML scripts.',
        engineeringNote:
          'Standardizing on AXI/APB/AHB bus wrappers across all in-house and external IPs keeps SoC assembly clean and repeatable.',
        realWorldExample:
          'An automated IP-XACT assembler connects 40,000+ top-level SoC wires cleanly without typo-prone manual copy-paste.',
      },
    ],
    visualSteps: [
      { title: 'Audit & Select Soft / Hard IPs', narration: 'Vet vendors for exact foundry node match, PPA metrics, and silicon-proven test reports.', takeaway: 'Silicon-proven Hard IP de-risks analog and high-speed interfaces.' },
      { title: 'Generate Custom SRAM Macros', narration: 'Run foundry memory compilers to produce exact timing (.lib), layout (.lef/.gds), and Verilog models for every cache.', takeaway: 'SRAM often consumes ~50% of SoC silicon area.' },
      { title: 'Plan Top-Level Fabric & Wrappers', narration: 'Standardize bus adapters, clock/reset domains, and IP-XACT connectivity before RTL integration.', takeaway: 'Clean integration planning prevents last-minute wiring chaos.' },
    ],
    keyTerms: [
      { term: 'Soft IP', simpleMeaning: 'Reusable hardware delivered as synthesizable RTL source code that can target any foundry node.', whereUsed: 'CPUs, GPUs, bus interconnects, and protocol controllers.' },
      { term: 'Hard IP', simpleMeaning: 'Pre-designed, fixed physical layout (GDSII/LEF) tuned for one specific foundry process node.', whereUsed: 'PLLs, ADCs, DDR/PCIe/USB high-speed PHYs.' },
      { term: 'Memory Compiler', simpleMeaning: 'A foundry EDA generator that builds custom-sized SRAM/ROM layouts and timing models on demand.', whereUsed: 'L1/L2 caches, line buffers, and register files.' },
    ],
    quiz: [
      {
        question: 'Why are high-speed analog interfaces like PLLs and PCIe PHYs almost always delivered as Hard IP instead of Soft RTL IP?',
        options: ['Their sensitive analog and multi-GHz physics require hand-crafted, foundry-specific physical transistor layouts that automated digital synthesis cannot produce', 'Hard IP uses zero transistors', 'Soft IP cannot run faster than 1 kHz'],
        correctIndex: 0,
        explanation: 'Analog matching, parasitics, and high-speed signal integrity demand exact foundry-verified physical layouts.',
      },
      {
        question: 'How are dozens of custom-sized on-chip SRAM caches typically created for an SoC?',
        options: ['Generated using a Foundry Memory Compiler specifying word depth, bit width, and power modes', 'Hand-drawn transistor by transistor in MS Paint', 'Synthesized out of millions of standalone D Flip-Flops'],
        correctIndex: 0,
        explanation: 'Foundry memory compilers output ultra-dense 6T SRAM arrays along with matching .lib, .lef, .gds, and simulation models.',
      },
    ],
  },
  {
    number: 8,
    code: '08',
    id: 'rtl-design-coding',
    title: 'RTL Design and Coding',
    tagline: 'Writing clean, synthesizable Verilog / SystemVerilog / VHDL that describes real concurrent hardware—not sequential software.',
    estimatedMinutes: 8,
    phaseNumber: 2,
    inputs: ['Microarchitecture Spec (MAS)', 'CSR Register Map', 'Coding Guidelines'],
    outputs: ['Synthesizable RTL Source (.sv / .v / .vhd)', 'Block Constraints', 'Initial Smoke Tests'],
    tools: ['SystemVerilog / Verilog / VHDL', 'Git Version Control', 'RTL Simulators'],
    labKind: 'arch-rtl-explorer',
    labTitle: 'Synthesizable SystemVerilog RTL Structure Explorer',
    labPrompt: 'Inspect real synthesizable RTL patterns (always_ff vs. always_comb, blocking vs. non-blocking) and see what physical hardware each line creates.',
    learningObjectives: [
      'Think in parallel hardware concurrency rather than line-by-line software execution',
      'Apply golden SystemVerilog rules: non-blocking (`<=`) inside `always_ff` and blocking (`=`) inside `always_comb`',
      'Prevent classic RTL bugs like unintended latches, multi-driven nets, and unsynthesizable delays',
    ],
    plainEnglishIntro:
      'Register-Transfer Level (RTL) coding is where blueprints become real, living digital hardware! Using Hardware Description Languages like SystemVerilog, Verilog, or VHDL, designers describe every flip-flop register and every piece of combinational logic transferring data between registers on each clock edge.',
    analogyTitle: 'Describing a Live Orchestra Playing Together',
    analogyBody:
      'Normal software executes one line after another like reading a novel. RTL describes an entire orchestra where every musician (every hardware block and flip-flop) plays simultaneously in lockstep to the conductor’s baton (the Clock)!',
    coreConcepts: [
      {
        title: 'Hardware Concurrency: Always Think in Gates & Flip-Flops',
        beginnerExplanation:
          'Every `always_ff @(posedge clk)` block builds physical D Flip-Flops; every `always_comb` or `assign` builds combinational gates and MUXes. All blocks execute IN PARALLEL on the chip at every nanosecond!',
        engineeringNote:
          'Good RTL engineers mentally picture the exact MUXes, adders, and registers their SystemVerilog lines will synthesize into.',
        realWorldExample:
          'Writing `if (sel) y = a; else y = b;` literally instantiates a hardware 2:1 Multiplexer—not a software jump instruction!',
      },
      {
        title: 'Golden Blocking (`=`) vs. Non-Blocking (`<=`) Rule',
        beginnerExplanation:
          'Inside sequential `always_ff` blocks, ALWAYS use non-blocking `<=` so all flip-flops sample their old inputs simultaneously before updating together on the clock edge. Inside combinational `always_comb` blocks, ALWAYS use blocking `=`.',
        engineeringNote:
          'Mixing `=` into sequential flip-flop chains causes simulation/synthesis race conditions where simulated behavior disagrees with fabricated silicon!',
        realWorldExample:
          'A clean 2-stage shift register uses `q1 <= d; q2 <= q1;` so both flip-flops update cleanly on the exact same rising edge.',
      },
      {
        title: 'Preventing Unintended Latches & Coding for PPA',
        beginnerExplanation:
          'If an `if` or `case` inside `always_comb` forgets to assign an output in some branch, hardware must remember the old value—silently creating an unintended level-sensitive Latch! Always assign default values upfront.',
        engineeringNote:
          'SystemVerilog’s `always_comb`, `always_ff`, `logic`, and `enum` catch latch and multi-driver bugs automatically at compile time.',
        realWorldExample:
          'Adding clock-gating enable conditions (`if (en) q <= d;`) lets synthesis automatically insert Integrated Clock Gating (ICG) cells to save dynamic power.',
      },
    ],
    visualSteps: [
      { title: 'Code Sequential State (`always_ff`)', narration: 'Describe every clocked register and clean reset value using non-blocking `<=` assignments.', takeaway: 'Every `always_ff` maps cleanly to D Flip-Flops.' },
      { title: 'Code Combinational Datapath (`always_comb`)', narration: 'Describe adders, MUXes, and next-state equations with complete defaults so zero unintended latches appear.', takeaway: 'Think of the exact gate structure as you type.' },
      { title: 'Assemble & Smoke-Test Clean RTL', narration: 'Connect sub-modules into clean hierarchies ready for linting and rigorous Phase 3 verification.', takeaway: 'Clean RTL accelerates synthesis, timing closure, and debugging.' },
    ],
    keyTerms: [
      { term: 'RTL (Register-Transfer Level)', simpleMeaning: 'Hardware code describing clocked registers and the combinational logic flowing between them.', whereUsed: 'Verilog, SystemVerilog, and VHDL chip design.' },
      { term: 'Non-Blocking Assignment (`<=`)', simpleMeaning: 'Verilog/SystemVerilog assignment used in clocked `always_ff` blocks so all flip-flops update simultaneously on the clock edge.', whereUsed: 'All sequential RTL flip-flops and shift registers.' },
      { term: 'Inferred Latch', simpleMeaning: 'An accidental level-sensitive storage cell created when combinational RTL leaves an output unassigned in a branch.', whereUsed: 'Common RTL bug flagged by synthesis and lint tools.' },
    ],
    quiz: [
      {
        question: 'Which assignment operator should ALWAYS be used for flip-flop updates inside a clocked `always_ff @(posedge clk)` block?',
        options: ['Non-blocking assignment (`<=`)', 'Blocking assignment (`=`)', 'Comparison operator (`==`)'],
        correctIndex: 0,
        explanation: 'Non-blocking `<=` models simultaneous flip-flop sampling on the clock edge and prevents simulation-vs-silicon race mismatches.',
      },
      {
        question: 'What causes an unintended Latch to be inferred inside an `always_comb` block?',
        options: ['Failing to assign a value to an output variable across every possible `if / else` or `case` branch', 'Using a 32-bit wire width', 'Naming a signal `data_out`'],
        correctIndex: 0,
        explanation: 'When a combinational path does not specify an output value in one branch, synthesis must preserve its previous value using a latch.',
      },
    ],
  },
  {
    number: 9,
    code: '09',
    id: 'rtl-review-linting-checks',
    title: 'RTL Review, Linting and Coding Checks',
    tagline: 'Catching static structural bugs in minutes before simulation: automated RTL Lint, width-mismatch checks, synthesis dry-runs, and peer code reviews.',
    estimatedMinutes: 6,
    phaseNumber: 2,
    inputs: ['RTL Source Files', 'Company Coding Standards', 'Lint Rule Deck'],
    outputs: ['Lint-Clean RTL Report', 'Zero-Waiver Checklist', 'Peer Review Signoff'],
    tools: ['Synopsys SpyGlass', 'Cadence Jasper Superlint', 'Siemens Questa Lint'],
    labKind: 'arch-rtl-explorer',
    labTitle: 'Automated RTL Lint & Static Check Inspector',
    labPrompt: 'Inspect classic static lint violations (inferred latches, bit-width truncation, combinational loops, floating wires) and see how engineers fix them.',
    learningObjectives: [
      'Explain what RTL Linting checks statically without running a single simulation testbench',
      'Spot high-severity lint errors: combinational loops, bit-width mismatches, undriven nets, and latch inference',
      'Run effective peer RTL reviews and early synthesis checks to keep Phase 2 handoff spotless',
    ],
    plainEnglishIntro:
      'Just like a spell-checker and compiler catch typos in software before you run it, RTL Linting scans every line of Verilog/SystemVerilog statically—flagging hidden structural traps like bit-width truncation, combinational feedback loops, undriven floating wires, and inferred latches in minutes instead of weeks!',
    analogyTitle: 'Preflight Cockpit Inspection Checklist',
    analogyBody:
      'Pilots never wait until takeoff to discover an open fuel hatch. RTL linting and peer code reviews walk through an automated safety checklist on the ground before expensive verification and synthesis ever begin.',
    coreConcepts: [
      {
        title: 'High-Severity Static Lint Traps',
        beginnerExplanation:
          'Lint tools automatically catch silent bugs that compilers happily accept: assigning a 9-bit sum into an 8-bit wire (dropping the carry!), wiring a gate output straight back to its own input (combinational loop), or forgetting to reset a register.',
        engineeringNote:
          'Most tapeout signoff flows enforce a strict "Zero Unwaived Errors" lint policy before allowing code merge into main RTL branches.',
        realWorldExample:
          'A single missing bit on a bus width (`[6:0]` instead of `[7:0]`) can pass basic tests and fail catastrophically on silicon—SpyGlass catches it in 4 seconds!',
      },
      {
        title: 'Synthesisability & Simulation-vs-Silicon Parity',
        beginnerExplanation:
          'Some Verilog features (`#5` delays, `initial` blocks, `===` case equality, `full_case`/`parallel_case` pragmas) behave differently in simulation vs. synthesized gates. Lint blocks them immediately.',
        engineeringNote:
          'Eliminating `#delay` and `X`-optimism bugs early keeps RTL simulation faithful to actual gate-level silicon.',
        realWorldExample:
          'Lint flags `casex` statements that can accidentally mask unknown `X` values during reset verification.',
      },
      {
        title: 'Human Peer RTL Design Reviews',
        beginnerExplanation:
          'Automated tools catch syntax and structure; experienced teammates catch missing protocol edge cases, confusing naming, suboptimal pipeline depth, and subtle corner-case deadlocks.',
        engineeringNote:
          'Running lint + early trial synthesis right in CI/CD on every Git pull request prevents broken RTL from blocking verification engineers.',
        realWorldExample:
          'A 30-minute peer review noticing an unguarded FIFO full condition saves days of debugging a mysterious AXI hang in Phase 3.',
      },
    ],
    visualSteps: [
      { title: 'Run Automated Static Lint', narration: 'Scan all RTL files against foundry & company rule decks to catch width mismatches, latches, and loops.', takeaway: 'Static analysis finds structural bugs in seconds without writing testbenches.' },
      { title: 'Fix Root Causes (Minimize Waivers)', narration: 'Fix every genuine bug cleanly in RTL rather than blindly waiving warnings—only document proven intentional exceptions.', takeaway: 'Blind waivers hide real silicon bugs.' },
      { title: 'Pass Peer Review & Merge', narration: 'Teammates verify microarchitecture fidelity and clarity, handing spotless RTL into Phase 3 Verification.', takeaway: 'Phase 2 complete — RTL is clean, structured, and ready to verify!' },
    ],
    keyTerms: [
      { term: 'RTL Linting', simpleMeaning: 'Static automated analysis of Verilog/SystemVerilog source code to detect structural, coding, and synthesis traps.', whereUsed: 'Daily RTL development and CI/CD signoff.' },
      { term: 'Combinational Loop', simpleMeaning: 'A zero-register feedback loop of combinational gates that oscillates unpredictably and breaks timing analysis.', whereUsed: 'Critical lint error forbidden in synchronous ASICs.' },
      { term: 'Width Mismatch', simpleMeaning: 'Connecting signals of unequal bit widths, silently truncating upper bits or zero-padding unexpectedly.', whereUsed: 'One of the most frequent real-world RTL bugs.' },
    ],
    quiz: [
      {
        question: 'How does RTL Linting differ from Functional Simulation?',
        options: ['Linting statically analyzes RTL structure and coding rules without needing test vectors or clock waveforms', 'Linting fabricates a test wafer first', 'Linting only checks power supply voltages'],
        correctIndex: 0,
        explanation: 'Static linting inspects the code and structural graph directly, catching latches, loops, and width bugs in seconds.',
      },
      {
        question: 'What is the proper engineering response when a lint tool flags a real bit-width mismatch error?',
        options: ['Fix the bit widths cleanly in the RTL source code rather than blindly waiving the error', 'Delete the lint tool', 'Ignore it until after tapeout'],
        correctIndex: 0,
        explanation: 'Fixing root causes cleanly prevents subtle truncation bugs from slipping into silicon.',
      },
    ],
  },

  /* ==================== PHASE 3 START (STAGE 10) ==================== */
  {
    number: 10,
    code: '10',
    id: 'functional-simulation',
    title: 'Functional Simulation',
    tagline: 'Bringing RTL to life for the first time: writing directed testbenches, driving clocks/resets, and inspecting digital waveforms.',
    estimatedMinutes: 7,
    phaseNumber: 3,
    inputs: ['Lint-Clean RTL', 'Block Spec Waveforms', 'Directed Test Vectors'],
    outputs: ['Pass/Fail Simulation Logs', 'Waveform Dumps (FSDB / VCD)', 'Initial Bug Fixes'],
    tools: ['Synopsys VCS', 'Cadence Xcelium', 'Siemens QuestaSim', 'Verilator / GTKWave'],
    labKind: 'verification-cdc-upf',
    labTitle: 'Verification, Coverage, CDC & Low-Power Lab',
    labPrompt: 'Run interactive checks across Functional Simulation/UVM coverage, Formal proofs, CDC synchronizers, and UPF power-domain isolation.',
    learningObjectives: [
      'Explain how an event-driven RTL simulator evaluates concurrent Verilog blocks cycle-by-cycle',
      'Build a clean self-checking testbench (Clock/Reset generator, Stimulus Driver, DUT, Golden Checker)',
      'Debug hardware failures visually using digital waveform viewers (FSDB / VCD)',
    ],
    plainEnglishIntro:
      'Functional Simulation is the thrilling moment your RTL code runs for the very first time! An event-driven simulator creates a virtual world where your Design Under Test (DUT) receives simulated clocks, resets, and binary stimulus—letting you zoom into every single wire across time in a waveform viewer to verify basic operation.',
    analogyTitle: 'Flight Simulator Before Building a Real Jet',
    analogyBody:
      'Before risking a $100M prototype jet, pilots fly thousands of missions inside a software simulator recording every gauge and sensor. Functional simulation lets you inspect every internal wire inside a chip at picosecond resolution for pennies!',
    coreConcepts: [
      {
        title: 'Anatomy of a Self-Checking Testbench',
        beginnerExplanation:
          'A testbench wraps around your RTL Design Under Test (DUT), generates the clock and reset pulses, feeds test inputs, and automatically compares DUT outputs against expected golden answers.',
        engineeringNote:
          'Never rely solely on eyeballing waveforms—automated self-checking assertions (`if (out !== expected) $error(...)`) turn tests into repeatable regression suites.',
        realWorldExample:
          'For an ALU block, a directed testbench checks ADD, SUB, AND, OR, overflow flags, and zero-flag edge cases in milliseconds.',
      },
      {
        title: 'Debugging With Waveform Viewers (VCD / FSDB)',
        beginnerExplanation:
          'When a test fails, engineers open waveforms (Verdi / SimVision / GTKWave) showing clocks, state names, hex buses, and red `X` (unknown) or blue `Z` (high-impedance) markers—tracing backward cycle by cycle to the exact buggy flip-flop!',
        engineeringNote:
          'Spotting where an uninitialized `X` first originates after reset is one of the fastest debugging skills in VLSI.',
        realWorldExample:
          'Seeing `ready` drop 1 cycle late in Verdi immediately reveals an off-by-one pipeline register bug in a FIFO controller.',
      },
      {
        title: 'Directed Smoke Tests vs. Regression Speed',
        beginnerExplanation:
          'Stage 10 focuses on fast directed tests proving core features work as intended (reset, basic transactions, simple reads/writes). Once smoke tests pass cleanly, Stage 11 unleashes massive randomized UVM verification!',
        engineeringNote:
          'Open-source Verilator compiles RTL to multi-threaded C++ for ultra-fast cycle-accurate simulation alongside commercial VCS/Xcelium.',
        realWorldExample:
          'Every nightly CI run replays hundreds of fast smoke tests so no developer accidentally breaks basic chip functionality.',
      },
    ],
    visualSteps: [
      { title: 'Drive Clocks, Reset & Stimulus', narration: 'Testbench brings the DUT cleanly out of reset and drives directed protocol transactions.', takeaway: 'Always verify clean reset initialization with zero lingering `X` states.' },
      { title: 'Compare Against Golden Model', narration: 'Automated checkers verify every output transaction cycle-by-cycle and flag exact mismatch timestamps.', takeaway: 'Self-checking tests scale effortlessly to thousands of runs.' },
      { title: 'Trace Failures in Waveform Viewer', narration: 'Inspect internal signals, FSM states, and bus handshakes in FSDB/VCD waveforms to pinpoint root causes.', takeaway: 'Passing smoke simulation unlocks deep UVM Functional Verification.' },
    ],
    keyTerms: [
      { term: 'DUT (Design Under Test)', simpleMeaning: 'The RTL hardware block or full SoC instantiated inside a testbench for simulation.', whereUsed: 'All RTL and gate-level verification.' },
      { term: 'Waveform (FSDB / VCD)', simpleMeaning: 'A recorded time-series trace of every signal’s 0, 1, X, and Z transitions used for visual hardware debugging.', whereUsed: 'Synopsys Verdi, Cadence SimVision, GTKWave.' },
      { term: 'Self-Checking Testbench', simpleMeaning: 'A simulation wrapper that automatically verifies DUT outputs against a golden reference without manual waveform inspection.', whereUsed: 'Unit tests and nightly CI regressions.' },
    ],
    quiz: [
      {
        question: 'What does a red `X` value typically represent inside a digital RTL waveform viewer?',
        options: ['An unknown or uninitialized logic state (neither cleanly 0 nor 1, or a contention conflict)', 'A high-speed 10 GHz clock', 'A completed chip tapeout'],
        correctIndex: 0,
        explanation: '`X` indicates unknown/uninitialized flip-flops or two drivers fighting over the same net—a critical bug to trace and resolve.',
      },
      {
        question: 'Why are self-checking testbenches strongly preferred over manually inspecting waveforms?',
        options: ['They automatically verify thousands of transactions and catch regressions on every code commit without human error', 'Waveforms cannot display binary numbers', 'Self-checking tests remove the need for RTL'],
        correctIndex: 0,
        explanation: 'Automated checkers scale to millions of cycles across nightly regressions while visual waveforms are used to debug failures.',
      },
    ],
  },
];
