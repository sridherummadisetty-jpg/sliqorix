import type { IntroVlsiChapter } from './types.ts';

export const INTRO_VLSI_CHAPTERS_06_10: IntroVlsiChapter[] = [
  {
    number: 6,
    code: '06',
    id: 'ch-06-logic-gates',
    title: 'From Transistors to Logic Gates',
    tagline: 'Watch how 2 to 4 CMOS transistors wire together to make NOT, NAND, and NOR logic decisions.',
    estimatedMinutes: 10,
    labKind: 'cmos-gate-builder',
    labTitle: 'Interactive CMOS Inverter & NAND2 Gate Lab',
    labPrompt: 'Toggle inputs A and B between 0 and 1 to watch the PMOS/NMOS switches flip and verify the live truth table.',
    learningObjectives: [
      'Understand how binary 0 (LOW voltage) and 1 (HIGH voltage) represent information.',
      'See how 1 PMOS + 1 NMOS form a CMOS Inverter (NOT gate).',
      'Explain why NAND and NOR gates are called universal logic gates in CMOS VLSI.',
    ],
    plainEnglishIntro:
      'A single transistor is just an ON/OFF switch. How does a chip add numbers or make decisions? By wiring 2 to 6 transistors together into **Logic Gates** (NOT, NAND, NOR, AND, OR, XOR). Each gate reads voltage levels representing `0` (LOW) or `1` (HIGH) and outputs a deterministic logical answer.',
    analogyTitle: 'Security Doors in Series and Parallel',
    analogyBody:
      'Two doors placed one after another (series) only let you pass if BOTH Door A AND Door B are open. Two doors side by side (parallel) let you pass if EITHER Door A OR Door B is open. CMOS logic builds Boolean math directly out of series and parallel transistor paths!',
    coreConcepts: [
      {
        title: 'The CMOS Inverter (2 Transistors)',
        beginnerExplanation:
          'Connect a PMOS on top (to VDD) and an NMOS on bottom (to Ground). When input is 0, PMOS turns ON and pulls output to 1. When input is 1, NMOS turns ON and pulls output to 0.',
        engineeringNote:
          'Because one transistor is always OFF in steady state, there is never a direct short from VDD to Ground except briefly during switching.',
        realWorldExample:
          'Buffers, clock drivers, and SRAM bit-cells are all built from pairs of CMOS inverters.',
      },
      {
        title: 'Universal Gates: NAND & NOR',
        beginnerExplanation:
          'In CMOS silicon, a 2-input NAND gate needs only 4 transistors (2 PMOS in parallel, 2 NMOS in series), whereas an AND gate needs 6 (NAND + Inverter).',
        engineeringNote:
          'Any Boolean logic function—even an entire microprocessor—can be constructed purely from NAND gates (or purely from NOR gates).',
        realWorldExample:
          'Standard cell libraries heavily favor inverting gates (INV, NAND, NOR) because they are faster and smaller in silicon.',
      },
      {
        title: 'Boolean Algebra & Truth Tables',
        beginnerExplanation:
          'A truth table lists every possible combination of 0s and 1s at the inputs along with the exact output the gate must produce.',
        engineeringNote:
          'Logic synthesis tools apply De Morgan’s laws and Boolean minimization to reduce gate counts, depth, and switching power.',
        realWorldExample:
          'Adding two binary bits uses an XOR gate for the Sum and an AND gate for the Carry.',
      },
    ],
    visualSteps: [
      {
        title: '1. Inputs Drive PMOS and NMOS Gates Together',
        narration: 'Logic inputs 0 (0V) or 1 (VDD) connect simultaneously to the upper pull-up network (PMOS) and lower pull-down network (NMOS).',
        takeaway: 'Every CMOS gate has a complementary pull-up (PMOS) and pull-down (NMOS) network.',
      },
      {
        title: '2. One Network Closes While the Other Opens',
        narration: 'For any input combination, either the path to VDD conducts (output = 1) or the path to GND conducts (output = 0)—never both!',
        takeaway: 'Complementary switching keeps idle power near zero.',
      },
      {
        title: '3. Clean Rail-to-Rail Logic Output',
        narration: 'The output cleanly restores full voltage levels so thousands of downstream gates can read the result without noise buildup.',
        takeaway: 'Logic gates turn raw transistor physics into reliable binary computation.',
      },
    ],
    keyTerms: [
      {
        term: 'Logic Gate',
        simpleMeaning: 'A tiny transistor circuit that performs a basic logical operation (NOT, AND, OR, NAND, NOR, XOR) on binary inputs.',
        whereUsed: 'Standard cell libraries and every digital block inside a chip.',
      },
      {
        term: 'Truth Table',
        simpleMeaning: 'A complete table showing the output value for every possible combination of binary input values.',
        whereUsed: 'Digital logic design, verification, and synthesis.',
      },
      {
        term: 'Standard Cell',
        simpleMeaning: 'A pre-designed, pre-tested transistor layout of a logic gate (like NAND2 or DFF) of uniform height.',
        whereUsed: 'Automated ASIC synthesis and place-and-route.',
      },
    ],
    quiz: [
      {
        question: 'How many transistors does a basic CMOS Inverter (NOT gate) require?',
        options: ['1 transistor', '2 transistors (1 PMOS + 1 NMOS)', '8 transistors', '16 transistors'],
        correctIndex: 1,
        explanation: 'A CMOS Inverter uses one PMOS pull-up transistor and one NMOS pull-down transistor.',
      },
      {
        question: 'Why does CMOS logic consume almost zero static power when inputs are not changing?',
        options: [
          'Because electricity stops existing when idle',
          'Because either the PMOS pull-up or NMOS pull-down path is always OFF, preventing a direct VDD-to-GND path',
          'Because CMOS gates do not connect to power',
          'Because truth tables limit current',
        ],
        correctIndex: 1,
        explanation: 'In steady state, the pull-up and pull-down networks never conduct at the same time.',
      },
    ],
  },
  {
    number: 7,
    code: '07',
    id: 'ch-07-digital-circuits',
    title: 'Understanding Digital Circuits',
    tagline: 'Master the two halves of every digital chip: Combinational logic that computes and Sequential registers that remember.',
    estimatedMinutes: 10,
    labKind: 'comb-vs-seq',
    labTitle: 'Interactive Combinational vs. Sequential Clock Lab',
    labPrompt: 'Toggle Input D and click "Pulse Clock Edge" to see combinational outputs respond immediately while Flip-Flop Q waits for the clock.',
    learningObjectives: [
      'Distinguish combinational circuits (adders, multiplexers) from sequential circuits (flip-flops, registers).',
      'Understand why digital chips need a periodic Clock signal to stay synchronized.',
      'See how Finite State Machines (FSMs) control step-by-step hardware behavior.',
    ],
    plainEnglishIntro:
      'Logic gates alone have no memory—change their inputs and their outputs immediately change. To build a real computer, chips combine **Combinational Circuits** (which compute answers like addition or choosing a signal) with **Sequential Circuits** (which remember results on the steady beat of a **Clock**).',
    analogyTitle: 'An Orchestra Following a Conductor’s Baton',
    analogyBody:
      'Combinational logic is like musicians preparing their next note. Flip-flops are like doors that only open on the exact beat of the conductor’s baton (the rising clock edge). That keeps millions of circuits moving in lockstep instead of creating electrical chaos!',
    coreConcepts: [
      {
        title: 'Combinational Circuits (Pure Computation)',
        beginnerExplanation:
          'Outputs depend ONLY on the current inputs. Common building blocks include Multiplexers (data selectors), Decoders, Comparators, and Adders (ALUs).',
        engineeringNote:
          'Combinational propagation delay (t_comb) between two registers determines the maximum clock frequency of a chip.',
        realWorldExample:
          'A 32-bit Adder computes A + B continuously whenever A or B changes.',
      },
      {
        title: 'Sequential Circuits & Flip-Flops (Memory)',
        beginnerExplanation:
          'A D Flip-Flop captures its input (D) ONLY at the rising edge of the Clock and holds that bit steady on output (Q) until the next clock beat.',
        engineeringNote:
          'Data must arrive at D before Setup Time (Tsu) and remain stable past Hold Time (Th) around the capturing clock edge.',
        realWorldExample:
          'CPU registers, pipeline stages, counters, and shift registers are all arrays of flip-flops.',
      },
      {
        title: 'Finite State Machines (FSMs)',
        beginnerExplanation:
          'Combining flip-flops (current state) with combinational logic (next-state rules) creates an FSM—a hardware brain that steps cleanly through states like IDLE → READ → COMPUTE → DONE.',
        engineeringNote:
          'FSMs orchestrate memory controllers, bus handshakes, boot sequences, and power-management transitions.',
        realWorldExample:
          'A traffic light controller or SPI communication controller is implemented as a hardware FSM.',
      },
    ],
    visualSteps: [
      {
        title: '1. Combinational Block Computes Next Value',
        narration: 'Logic gates evaluate the current inputs and compute a fresh candidate result at the Flip-Flop’s D input.',
        takeaway: 'Combinational logic does the math, but cannot store state on its own.',
      },
      {
        title: '2. Rising Clock Edge Triggers Capture',
        narration: 'When the Clock ticks from 0 to 1, the Flip-Flop snapshots D and locks it cleanly onto output Q.',
        takeaway: 'Synchronous clocking keeps billions of signals orderly and predictable.',
      },
      {
        title: '3. Pipelining Multiplies Throughput',
        narration: 'Placing Flip-Flops between smaller combinational stages lets a chip run at much higher clock frequencies.',
        takeaway: 'All modern CPUs and GPUs are deeply pipelined synchronous digital circuits.',
      },
    ],
    keyTerms: [
      {
        term: 'Combinational Logic',
        simpleMeaning: 'Logic circuits whose output depends strictly on present inputs (no memory).',
        whereUsed: 'Adders, multiplexers, encoders, decoders, ALUs.',
      },
      {
        term: 'Flip-Flop (Register)',
        simpleMeaning: 'A 1-bit clocked memory element that captures input D on a clock edge and holds output Q.',
        whereUsed: 'Pipelines, state machines, CPU register files.',
      },
      {
        term: 'Clock Signal',
        simpleMeaning: 'A rhythmic square wave oscillating between 0 and 1 millions or billions of times per second (MHz / GHz).',
        whereUsed: 'Synchronizing operations across digital synchronous chips.',
      },
    ],
    quiz: [
      {
        question: 'When does a rising-edge D Flip-Flop update its output Q to match input D?',
        options: [
          'Continuously whenever D changes',
          'Only at the rising edge (0 → 1 transition) of the Clock',
          'Only when power is turned off',
          'Randomly every few seconds',
        ],
        correctIndex: 1,
        explanation: 'A rising-edge D Flip-Flop samples D strictly when the clock transitions from LOW to HIGH, keeping Q steady between edges.',
      },
      {
        question: 'Which of the following is a purely combinational circuit?',
        options: ['A binary counter', 'A 2-to-1 Multiplexer (MUX)', 'A shift register', 'A Finite State Machine'],
        correctIndex: 1,
        explanation: 'A Multiplexer routes one of its current inputs directly to its output with no stored state.',
      },
    ],
  },
  {
    number: 8,
    code: '08',
    id: 'ch-08-types-of-ics',
    title: 'Types of Integrated Circuits',
    tagline: 'Compare ASICs, FPGAs, SoCs, Microcontrollers, Memory ICs, and Analog/Mixed-Signal chips.',
    estimatedMinutes: 9,
    labKind: 'ic-comparator',
    labTitle: 'Interactive IC Architecture Selector (ASIC vs. FPGA vs. SoC vs. MCU)',
    labPrompt: 'Adjust production volume and time-to-market sliders to see which IC type makes the best engineering and business sense.',
    learningObjectives: [
      'Clearly distinguish ASIC, FPGA, SoC, MCU, Memory, and Analog/Mixed-Signal ICs.',
      'Understand the trade-off between upfront engineering cost (NRE), unit price, and flexibility.',
      'Identify where each chip category shines in real-world products.',
    ],
    plainEnglishIntro:
      'Not every microchip is a laptop CPU! Depending on whether a product needs extreme speed, ultra-low power, reprogrammability, analog sensor accuracy, or low cost at small volumes, engineers choose among several major families of Integrated Circuits.',
    analogyTitle: 'Custom Tailored Suit vs. Modular Toolkit',
    analogyBody:
      'An ASIC is a custom-tailored racing suit—expensive and slower to create up front, but unbeatable in speed, fit, and unit cost if you make millions. An FPGA is a reconfigurable Lego kit—you can reprogram its hardware in seconds right on your desk!',
    coreConcepts: [
      {
        title: 'ASIC vs. FPGA',
        beginnerExplanation:
          'An ASIC (Application-Specific IC) has permanent, custom-manufactured circuits optimized for one job. An FPGA (Field-Programmable Gate Array) contains reconfigurable logic blocks you can rewire in software after buying the chip.',
        engineeringNote:
          'FPGAs avoid multimillion-dollar mask NRE and enable rapid prototyping, while ASICs deliver 3–10× better power efficiency, speed, and low per-unit cost at high volume.',
        realWorldExample:
          'Bitcoin miners and smartphone AI accelerators are ASICs; 5G base-station prototypes and aerospace avionics often use FPGAs.',
      },
      {
        title: 'SoC vs. Microcontroller (MCU)',
        beginnerExplanation:
          'An MCU is a compact, low-cost computer-on-a-chip for simple control tasks (like a microwave or thermostat). A modern SoC (System-on-Chip) packs powerful multi-core CPUs, GPUs, AI engines, caches, and high-speed I/O on one die.',
        engineeringNote:
          'SoCs typically run rich operating systems (Linux/Android/iOS) with external LPDDR memory, while MCUs run bare-metal or RTOS firmware from embedded Flash.',
        realWorldExample:
          'An STM32/AVR inside a smart thermostat is an MCU; an Apple M-series or Snapdragon chip is an SoC.',
      },
      {
        title: 'Analog, Mixed-Signal & Memory ICs',
        beginnerExplanation:
          'Real-world sound, light, radio waves, and battery voltages are continuous (analog). Analog/Mixed-Signal chips convert and amplify them, while Memory ICs (DRAM, NAND Flash) store gigabytes or terabytes of data.',
        engineeringNote:
          'ADCs, DACs, PLLs, LDOs, and SerDes interfaces bridge physical analog signals with high-speed digital cores.',
        realWorldExample:
          'Your SSD uses 3D NAND Flash memory chips; your earbuds use Mixed-Signal audio codec and Bluetooth RF chips.',
      },
    ],
    visualSteps: [
      {
        title: '1. Need Fast Launch or Reconfigurability? → FPGA / MCU',
        narration: 'Off-the-shelf MCUs and reprogrammable FPGAs let teams ship in months with zero custom silicon mask cost.',
        takeaway: 'FPGAs and MCUs dominate prototypes and low-to-medium volume products.',
      },
      {
        title: '2. Need Peak Speed, Ultra-Low Power & Millions of Units? → ASIC / SoC',
        narration: 'High-volume products amortize custom design cost across millions of chips, unlocking tiny size and unmatched efficiency.',
        takeaway: 'Custom ASICs and SoCs power smartphones, cloud AI, and modern cars.',
      },
      {
        title: '3. Connect the Physical World → Analog & Memory ICs',
        narration: 'Specialized Analog, RF, Power, and Memory chips complete the full electronic system.',
        takeaway: 'Every real product blends digital compute with analog sensing, power, and memory.',
      },
    ],
    keyTerms: [
      {
        term: 'ASIC',
        simpleMeaning: 'Application-Specific Integrated Circuit—a chip custom-designed for one specific product or workload.',
        whereUsed: 'AI accelerators, networking switches, custom automotive and consumer chips.',
      },
      {
        term: 'FPGA',
        simpleMeaning: 'Field-Programmable Gate Array—a chip whose internal digital hardware can be reprogrammed after manufacturing.',
        whereUsed: 'Prototyping, telecom, defense, industrial automation, ASIC emulation.',
      },
      {
        term: 'SoC',
        simpleMeaning: 'System-on-Chip—integrating CPUs, GPU, memory controllers, accelerators, and I/O onto one silicon die.',
        whereUsed: 'Smartphones, laptops, autonomous vehicles, edge AI cameras.',
      },
    ],
    quiz: [
      {
        question: 'Which chip type lets engineers reprogram its internal digital hardware circuits after manufacturing?',
        options: ['Fixed-mask ASIC', 'FPGA', 'Read-Only Memory (ROM)', 'Power resistor'],
        correctIndex: 1,
        explanation: 'FPGAs use programmable lookup tables (LUTs) and routing switches so hardware logic can be updated anytime.',
      },
      {
        question: 'Why do companies invest millions in a custom ASIC when shipping 50 million smartphones?',
        options: [
          'ASICs take only 1 day to manufacture',
          'ASICs achieve much lower per-unit cost, smaller size, and better power efficiency at high volume',
          'FPGAs cannot run digital logic',
          'ASICs do not need verification',
        ],
        correctIndex: 1,
        explanation: 'At high volume, upfront mask cost (NRE) spreads out across millions of chips, making ASICs dramatically cheaper and lower power.',
      },
    ],
  },
  {
    number: 9,
    code: '09',
    id: 'ch-09-modern-chips',
    title: 'Understanding Modern Chips',
    tagline: 'Tour the inside of a modern System-on-Chip—CPU cores, GPU, AI NPU, SRAM caches, interconnects, and chiplets.',
    estimatedMinutes: 9,
    labKind: 'modern-soc-map',
    labTitle: 'Interactive Modern SoC Die Floorplan Explorer',
    labPrompt: 'Click any functional zone on the silicon die (CPU, GPU, NPU, Cache, Memory Controller, I/O) to inspect what it does.',
    learningObjectives: [
      'Identify the major subsystems living inside a modern System-on-Chip.',
      'Understand why heterogeneous computing pairs CPUs, GPUs, and AI NPUs together.',
      'Learn why on-chip caches, NoC interconnects, and chiplets matter today.',
    ],
    plainEnglishIntro:
      'Open up the architectural floorplan of a modern smartphone or laptop processor and you will not just see one "brain"—you will see an entire team of specialized engines sharing one silicon floor, connected by ultra-fast data highways and surrounded by giant memory caches.',
    analogyTitle: 'A Specialized Hospital Instead of One General Doctor',
    analogyBody:
      'A CPU core is like an expert general doctor handling tricky decisions quickly. A GPU is a huge team handling thousands of visual pixels simultaneously. An NPU is a dedicated AI specialist. Putting all three together solves every task faster with less battery drain!',
    coreConcepts: [
      {
        title: 'Heterogeneous Compute (CPU + GPU + NPU)',
        beginnerExplanation:
          'CPUs excel at sequential logic and operating systems; GPUs crunch thousands of parallel math operations for graphics; NPUs accelerate neural networks with tiny energy per math op.',
        engineeringNote:
          'Offloading matrix multiplication to dedicated systolic arrays (NPUs) improves TOPS/Watt by 10–50× compared to general-purpose CPU cores.',
        realWorldExample:
          'When you take a night-mode photo, the ISP cleans sensor noise, the NPU enhances detail, and the CPU saves the file.',
      },
      {
        title: 'On-Chip SRAM Cache & Interconnect (NoC)',
        beginnerExplanation:
          'Fetching data from external RAM takes hundreds of clock cycles. Modern chips dedicate up to half their silicon area to ultra-fast on-chip SRAM caches linked by a Network-on-Chip (NoC).',
        engineeringNote:
          'Data movement energy often exceeds arithmetic energy—keeping working sets in L1/L2/L3 SRAM caches is critical for speed and power.',
        realWorldExample:
          'L1 cache responds in ~1 nanosecond, whereas external DRAM can take 60–100 nanoseconds.',
      },
      {
        title: 'The Shift to Chiplets & 2.5D/3D Packaging',
        beginnerExplanation:
          'Instead of printing one giant, expensive, defect-prone monolithic die, cutting-edge systems connect multiple smaller specialized silicon dies ("chiplets") side-by-side or stacked vertically inside one package.',
        engineeringNote:
          'Chiplets boost wafer yield and let teams mix leading-edge 3nm compute dies with cost-effective 6nm/12nm I/O dies via UCIe and silicon interposers.',
        realWorldExample:
          'Modern server CPUs and flagship AI GPUs combine multiple compute chiplets with stacks of High-Bandwidth Memory (HBM).',
      },
    ],
    visualSteps: [
      {
        title: '1. Specialized Compute Engines Share One Die',
        narration: 'Tasks route automatically to the right engine—control code to CPU cores, graphics to GPU, AI inference to NPU.',
        takeaway: 'Specialization beats brute-force clock speed scaling.',
      },
      {
        title: '2. Network-on-Chip Moves Terabytes per Second',
        narration: 'An internal highway (NoC) ferries data cleanly between cores, shared L3 SRAM cache, and external DDR controllers.',
        takeaway: 'On-chip communication bandwidth is just as critical as raw compute speed.',
      },
      {
        title: '3. High-Speed I/O & Chiplets Scale Beyond One Die',
        narration: 'PCIe, USB, display PHYs, and chiplet bridges connect the silicon to memory stacks, screens, and networks.',
        takeaway: 'Modern chip design is full-system architecture across silicon and advanced packages.',
      },
    ],
    keyTerms: [
      {
        term: 'Heterogeneous Computing',
        simpleMeaning: 'Combining different specialized processors (CPU, GPU, NPU, DSP) on one chip so each runs its best workload.',
        whereUsed: 'Smartphones, laptops, autonomous vehicles, AI data centers.',
      },
      {
        term: 'SRAM Cache',
        simpleMeaning: 'Ultra-fast memory built directly onto the processor die to hold frequently used instructions and data.',
        whereUsed: 'L1, L2, and L3 caches inside every modern processor.',
      },
      {
        term: 'Chiplet',
        simpleMeaning: 'A smaller modular silicon die connected with other chiplets inside one advanced package.',
        whereUsed: 'High-performance CPUs, GPUs, and AI accelerators.',
      },
    ],
    quiz: [
      {
        question: 'Why do modern SoCs include dedicated NPU or GPU engines alongside CPU cores?',
        options: [
          'Because CPUs cannot run software',
          'Because specialized engines run parallel graphics and AI math much faster and with far less power',
          'To increase the physical weight of the chip',
          'To replace SRAM cache completely',
        ],
        correctIndex: 1,
        explanation: 'Dedicated parallel engines like GPUs and NPUs deliver dramatically higher performance per watt on graphics and AI workloads.',
      },
      {
        question: 'What is a key benefit of breaking a huge chip into multiple smaller Chiplets?',
        options: [
          'Higher manufacturing yield and the ability to mix different process nodes in one package',
          'Eliminating the need for power supplies',
          'Removing all copper wiring',
          'Making chips impossible to test',
        ],
        correctIndex: 0,
        explanation: 'Smaller dies have fewer fatal defects per die (higher yield) and allow mixing cutting-edge compute with mature I/O nodes.',
      },
    ],
  },
  {
    number: 10,
    code: '10',
    id: 'ch-10-how-a-chip-works',
    title: 'How a Chip Works',
    tagline: 'Trace a single instruction live inside a processor from Memory Fetch through Decode, ALU Execute, and Write-Back.',
    estimatedMinutes: 10,
    labKind: 'fetch-decode-execute',
    labTitle: 'Interactive CPU Instruction Cycle Simulator',
    labPrompt: 'Step through the 4-stage processor cycle (Fetch → Decode → Execute → Write-Back) to watch registers and data buses come alive.',
    learningObjectives: [
      'Explain how software code compiles down to binary machine instructions (0s and 1s).',
      'Trace the 4 fundamental stages of a processor cycle: Fetch, Decode, Execute, Write-Back.',
      'Understand how memory, buses, registers, and the ALU cooperate on every clock tick.',
    ],
    plainEnglishIntro:
      'When you tap a button in an app, your high-level code (Python, C++, Swift) has already been translated into simple binary instructions like `ADD R3, R1, R2`. Inside the chip, the processor repeats a lightning-fast 4-step heartbeat—**Fetch, Decode, Execute, Write-Back**—billions of times every second!',
    analogyTitle: 'A Chef Following Recipe Cards at 3 Billion Steps per Second',
    analogyBody:
      'The Program Counter is your finger pointing to the next line of a recipe. **Fetch** reads the line, **Decode** understands the action ("mix eggs + flour"), **Execute** performs the mixing in the ALU bowl, and **Write-Back** puts the finished batter into a labeled storage jar (Register).',
    coreConcepts: [
      {
        title: 'From Software Code to Binary Opcodes',
        beginnerExplanation:
          'Hardware does not read English words like `if` or `add`. Compilers convert programs into fixed binary numbers (Instruction Set Architecture, like RISC-V or ARM) stored in memory.',
        engineeringNote:
          'The ISA defines the exact contract between software compilers and hardware microarchitecture (registers, opcodes, memory model).',
        realWorldExample:
          'A 32-bit RISC-V `ADD` instruction packs the operation code and register numbers cleanly into 32 binary bits.',
      },
      {
        title: 'The 4-Stage Heartbeat (Fetch → Decode → Execute → Write-Back)',
        beginnerExplanation:
          'Fetch grabs the instruction from memory; Decode reads source registers; Execute runs math in the ALU; Write-Back saves the answer back into the destination register.',
        engineeringNote:
          'Pipelined processors overlap these stages so 4+ instructions are in flight simultaneously—completing one instruction nearly every clock cycle.',
        realWorldExample:
          'At 3 GHz, one single clock tick lasts just 0.33 nanoseconds—barely enough time for light to travel 10 centimeters!',
      },
      {
        title: 'Data Buses, Control Signals & Memory Hierarchy',
        beginnerExplanation:
          'Address buses say WHERE data lives, Data buses carry the actual bits, and Control signals tell every block whether to read, write, add, or branch.',
        engineeringNote:
          'Load/Store units interface the core pipeline with caches and external DRAM while keeping memory ordering intact.',
        realWorldExample:
          'Every pixel painted on your monitor passed through millions of these register-ALU-memory cycles.',
      },
    ],
    visualSteps: [
      {
        title: '1. FETCH: Read Next Binary Instruction',
        narration: 'The Program Counter (PC) sends an address to Instruction Memory and fetches `ADD R3, R1, R2`.',
        takeaway: 'Every operation begins by fetching binary instructions from memory.',
      },
      {
        title: '2. DECODE: Understand Opcode & Read Registers',
        narration: 'The Control Unit decodes "ADD" and pulls operand values out of Register R1 (12) and Register R2 (8).',
        takeaway: 'Control logic translates binary bits into electrical switch commands.',
      },
      {
        title: '3. EXECUTE & WRITE-BACK: Compute & Store Answer',
        narration: 'The ALU adds 12 + 8 = 20 and writes 20 cleanly into Register R3 on the next clock edge while PC advances.',
        takeaway: 'Repeating this simple loop billions of times per second runs games, AI, and operating systems.',
      },
    ],
    keyTerms: [
      {
        term: 'ALU (Arithmetic Logic Unit)',
        simpleMeaning: 'The calculator engine inside a processor that performs addition, subtraction, comparisons, and bit logic.',
        whereUsed: 'Execute stage of every CPU, MCU, and DSP.',
      },
      {
        term: 'ISA (Instruction Set Architecture)',
        simpleMeaning: 'The official binary language a processor understands (such as RISC-V, ARM, or x86).',
        whereUsed: 'The boundary between software compilers and chip hardware.',
      },
      {
        term: 'Program Counter (PC)',
        simpleMeaning: 'A special register holding the memory address of the next instruction the CPU will run.',
        whereUsed: 'Fetch stage and branch/jump control inside every processor.',
      },
    ],
    quiz: [
      {
        question: 'In the classic 4-stage processor cycle, what happens during the DECODE stage?',
        options: [
          'Silicon wafers are etched in a cleanroom',
          'The chip interprets the binary instruction and reads the needed input registers',
          'The battery is recharged',
          'The screen refreshes at 60 Hz',
        ],
        correctIndex: 1,
        explanation: 'Decode translates the fetched binary opcode into control signals and fetches operand values from the register file.',
      },
      {
        question: 'Which unit inside the processor actually computes arithmetic like `12 + 8 = 20`?',
        options: ['The ALU (Arithmetic Logic Unit)', 'The Epoxy Package', 'The USB Connector', 'The Cooling Fan'],
        correctIndex: 0,
        explanation: 'The Arithmetic Logic Unit (ALU) executes integer math and bitwise logical operations.',
      },
    ],
  },
];
