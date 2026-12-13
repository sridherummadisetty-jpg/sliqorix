import type { IntroQuizItem, IntroTopic } from './curriculumTypes.ts';

export const ADDITIONAL_AND_PRACTICAL_TOPICS: IntroTopic[] = [
  /* ========================================================================= */
  /* ADDITIONAL FOUNDATION (11 TOPICS: 10 to 20)                               */
  /* ========================================================================= */
  {
    id: 'analog-and-digital-electronics',
    code: '10',
    trackId: 'additional-foundation',
    title: 'Analog and digital electronics',
    tagline: 'Continuous real-world voltages versus noise-immune binary 1s and 0s—and how mixed-signal chips unite both',
    estimatedMinutes: 7,
    animationKind: 'analog-digital-wave',
    animationTitle: 'Animated Analog vs. Digital Processing',
    animationSteps: [
      { title: 'Continuous Analog', caption: 'Sound, temperature, and light vary smoothly across infinite voltage levels.' },
      { title: 'Discrete Digital', caption: 'Digital circuits snap voltages cleanly to crisp Logic 0 (Low) or Logic 1 (High).' },
      { title: 'Mixed-Signal Bridge', caption: 'ADCs and DACs translate between continuous physical sensors and digital processors.' },
    ],
    simulationKind: 'analog-digital-explorer',
    simulationTitle: 'Analog vs Digital Signal Explorer',
    simulationPrompt: 'Adjust signal frequency, sampling rate, bit resolution, and noise to compare analog and digital fidelity live.',
    plainEnglishIntro:
      'Nature is analog—your voice, sunlight, and room temperature change smoothly without jumps. Computers are digital—representing information strictly as binary 0s and 1s so signals resist electrical noise and copy flawlessly forever.',
    analogyTitle: 'Ramp vs. Staircase',
    analogyBody:
      'An analog dimmer knob glides smoothly along a ramp to any brightness; a digital switch climbs exact numbered stairs (0, 1, 2, 3...) where slight wobbles never confuse which step you are standing on.',
    takeaways: [
      'Understand why digital electronics dominate computation and storage (high noise immunity)',
      'Recognize why analog circuits remain irreplaceable for radio antennas, microphones, power regulators, and clocks',
      'See how Mixed-Signal ICs combine analog front-ends with digital processors on one die',
    ],
    concepts: [
      {
        title: 'Analog Precision',
        explanation: 'Analog amplifiers and filters preserve subtle continuous waveform details like microvolt heartbeats or 5G radio waves.',
        realWorldExample: 'Low-Noise Amplifiers (LNAs) boost faint GPS satellite signals before digitization.',
      },
      {
        title: 'Digital Noise Margin',
        explanation: 'Even if noise bumps a 0.8 V Logic 1 down to 0.7 V, a digital gate still restores a crisp 0.8 V output cleanly.',
        realWorldExample: 'A digital photo copied 10,000 times stays bit-for-bit identical to the original.',
      },
      {
        title: 'Mixed-Signal SoCs',
        explanation: 'Modern chips embed analog PLL clocks, LDO power regulators, and ADCs right next to billions of digital gates.',
        realWorldExample: 'Bluetooth earbuds combine an RF analog radio, audio DAC, and digital DSP core on one tiny die.',
      },
    ],
    keyTerms: [
      { term: 'Analog Electronics', meaning: 'Circuits processing smoothly varying continuous voltage or current signals.' },
      { term: 'Digital Electronics', meaning: 'Circuits using discrete binary voltage levels (0 and 1) for noise-immune logic.' },
      { term: 'Mixed-Signal IC', meaning: 'Single chip containing both analog and digital circuits working together.' },
    ],
    quiz: [
      {
        question: 'Why are digital signals much easier to store and transmit reliably than analog signals?',
        options: [
          'Digital signals use zero electricity',
          'Discrete 0 and 1 voltage thresholds reject small amounts of electrical noise cleanly',
          'Analog signals cannot travel through copper wire',
          'Digital circuits never use transistors',
        ],
        correctIndex: 1,
        explanation: 'Digital gates regenerate clean 0 and 1 voltage rails at every stage, preventing noise from accumulating.',
      },
      {
        question: 'Which circuit block converts a continuous analog microphone voltage into binary numbers for a processor?',
        options: ['Power switch', 'ADC (Analog-to-Digital Converter)', 'Flip-flop only', 'Heat sink'],
        correctIndex: 1,
        explanation: 'An ADC samples and quantizes continuous analog voltage into discrete binary words.',
      },
    ],
  },
  {
    id: 'voltage-current-and-power',
    code: '11',
    trackId: 'additional-foundation',
    title: 'Voltage, current and power',
    tagline: 'Master Ohm’s Law (V = I × R) and Power (P = V × I)—the three numbers behind every chip battery and heatsink',
    estimatedMinutes: 7,
    animationKind: 'voltage-current-power',
    animationTitle: 'Animated Voltage Pressure, Current Flow & Power Heat',
    animationSteps: [
      { title: 'Voltage (Volts)', caption: 'Electrical potential difference pushing electrons across the circuit.' },
      { title: 'Current (Amps)', caption: 'Rate of charge flow per second determined by Ohm’s Law: I = V / R.' },
      { title: 'Power (Watts)', caption: 'Energy consumed per second (P = V × I) turning into work and silicon heat.' },
    ],
    simulationKind: 'circuit-ohm-sim',
    simulationTitle: 'Interactive Ohm’s Law & Power Simulator',
    simulationPrompt: 'Adjust Supply Voltage (V) and Load Resistance (Ω) to compute live Current (mA), Power (mW), and thermal intensity.',
    plainEnglishIntro:
      'Every chip spec starts with three fundamental electrical quantities: Voltage (V, the electrical push), Current (I, the flow of charge in Amperes), and Power (P = V × I, the rate energy is used in Watts). Lowering chip supply voltage from 5 V in the 1980s down to ~0.75 V today is what keeps billions of transistors from melting!',
    analogyTitle: 'Water Pressure, Flow Rate & Turbine Power',
    analogyBody:
      'Voltage is water pressure (PSI), Current is gallons per second flowing through the pipe, Resistance is pipe narrowness, and Power is pressure × flow spinning the water turbine.',
    takeaways: [
      'Apply Ohm’s Law (`V = I × R`) cleanly to predict circuit current and voltage drops',
      'Calculate electrical power (`P = V × I = I²R`) and connect it directly to chip heat and battery life',
      'See why CMOS dynamic power scales with `V² × f`, making lower VDD hugely effective',
    ],
    concepts: [
      {
        title: 'Ohm’s Law (V = I × R)',
        explanation: 'Doubling voltage doubles current through a fixed resistance; doubling resistance cuts current in half.',
        realWorldExample: 'A 3.3 V rail across a 330 Ω resistor drives exactly 10 mA (0.01 A) of current.',
      },
      {
        title: 'Power Dissipation & Heat',
        explanation: 'Every watt consumed by a chip eventually becomes heat that must escape through its package and heatsink.',
        realWorldExample: 'A smartphone SoC budgets ~3–5 W peak; a desktop gaming GPU budgets 300–450 W.',
      },
      {
        title: 'Why Chip Voltages Shrank',
        explanation: 'Because digital switching power is `α · C · V² · f`, dropping VDD by 20% cuts dynamic energy by 36%.',
        realWorldExample: 'Modern CPUs dynamically lower VDD and frequency (DVFS) when idle to save battery.',
      },
    ],
    keyTerms: [
      { term: 'Voltage (V)', meaning: 'Electrical potential energy difference per unit charge pushing current.' },
      { term: 'Current (I)', meaning: 'Flow rate of electric charge measured in Amperes (A) or milliamps (mA).' },
      { term: 'Power (W)', meaning: 'Rate of energy transfer (`P = V × I`) measured in Watts (W) or milliwatts (mW).' },
    ],
    quiz: [
      {
        question: 'If a circuit has a 5 V supply and a 100 Ω resistor, how much current flows according to Ohm’s Law?',
        options: ['500 A', '50 mA (0.05 A)', '20 A', '0.5 mA'],
        correctIndex: 1,
        explanation: 'I = V / R = 5 V / 100 Ω = 0.05 A = 50 mA.',
      },
      {
        question: 'How much electrical power does a microcontroller consume if it runs at 1.8 V and draws 100 mA (0.1 A)?',
        options: ['18 W', '180 mW (0.18 W)', '1.8 W', '0.018 mW'],
        correctIndex: 1,
        explanation: 'P = V × I = 1.8 V × 0.1 A = 0.18 W = 180 mW.',
      },
    ],
  },
  {
    id: 'analog-and-digital-signals',
    code: '12',
    trackId: 'additional-foundation',
    title: 'Analog and digital signals',
    questionLabel: 'Analog vs Digital Signal Explorer',
    featuredQuestion: true,
    tagline: 'Watch continuous waves get sampled in time, quantized into binary bits, and tested against channel noise',
    estimatedMinutes: 8,
    animationKind: 'analog-digital-wave',
    animationTitle: 'Animated Sampling & Binary Quantization',
    animationSteps: [
      { title: 'Continuous Wave', caption: 'A smooth analog sine wave varies continuously across every microsecond.' },
      { title: 'Time Sampling', caption: 'An ADC captures periodic snapshots—faster than 2× the highest wave frequency (Nyquist).' },
      { title: 'Bit Quantization', caption: 'Each snapshot snaps to the nearest binary code (e.g., 1011) for crisp digital processing.' },
    ],
    simulationKind: 'analog-digital-explorer',
    simulationTitle: 'Analog vs Digital Signal Explorer',
    simulationPrompt: 'Sweep Signal Frequency, Sample Rate, Bit Depth (2–6 bits), and Channel Noise to compare waveforms and binary bits live!',
    plainEnglishIntro:
      'Signals carry information as voltages changing over time. Converting an analog wave into a digital signal happens in two magical steps: Sampling (slicing time into regular ticks) and Quantization (rounding each height to a binary number).',
    analogyTitle: 'Flipbook Animation of a Moving Ball',
    analogyBody:
      'Sampling is taking snapshots per second (frame rate), and bit depth is the number of height grid lines on each page. More snapshots and finer grid lines recreate the smooth motion faithfully.',
    takeaways: [
      'Explore live how higher sampling rate prevents aliasing distortion (Nyquist Theorem)',
      'See how adding bits doubles quantization levels (`2^N`) and cuts staircase error in half',
      'Observe firsthand why digital bitstreams shrug off channel noise that blurs analog signals',
    ],
    concepts: [
      {
        title: 'Nyquist Sampling Rule',
        explanation: 'You must sample at more than twice the highest signal frequency (`fs > 2·fmax`) to reconstruct a wave accurately.',
        realWorldExample: 'CD audio captures human hearing up to 20 kHz using a 44.1 kHz sampling rate.',
      },
      {
        title: 'Quantization & Bit Depth',
        explanation: '3 bits give 8 levels, 8 bits give 256 levels, and 16 bits give 65,536 ultra-smooth levels.',
        realWorldExample: 'Smartphone cameras use 12–14 bit ADCs per pixel to capture subtle shadows and highlights.',
      },
      {
        title: 'Bitrate & Bandwidth',
        explanation: 'Total digital data rate equals `Sample Rate × Bits per Sample`—driving bus widths and memory sizes in SoCs.',
        realWorldExample: 'Uncompressed 4K video requires gigabits per second, demanding dedicated hardware video encoders.',
      },
    ],
    keyTerms: [
      { term: 'Sampling', meaning: 'Measuring a continuous analog signal at fixed time intervals.' },
      { term: 'Quantization', meaning: 'Mapping each sampled voltage height to the nearest discrete binary level.' },
      { term: 'Nyquist Rate', meaning: 'Minimum sampling rate (`2 × fmax`) needed to avoid frequency aliasing.' },
    ],
    quiz: [
      {
        question: 'If an audio signal contains frequencies up to 20 kHz, what is the minimum Nyquist sampling rate required to capture it without aliasing?',
        options: ['10 kHz', '20 kHz', 'Greater than 40 kHz', '1 kHz'],
        correctIndex: 2,
        explanation: 'According to the Nyquist-Shannon theorem, sampling rate must exceed twice the maximum signal frequency (>40 kHz).',
      },
      {
        question: 'How many distinct digital voltage levels can a 4-bit ADC represent?',
        options: ['4 levels', '8 levels', '16 levels (2^4)', '32 levels'],
        correctIndex: 2,
        explanation: 'An N-bit binary code represents 2^N distinct levels, so 4 bits give 2^4 = 16 levels.',
      },
    ],
  },
  {
    id: 'sensors-and-signal-processing',
    code: '13',
    trackId: 'additional-foundation',
    title: 'Sensors and signal processing',
    tagline: 'How chips feel temperature, motion, light, and sound—and turn faint raw voltages into smart decisions',
    estimatedMinutes: 7,
    animationKind: 'sensor-signal-chain',
    animationTitle: 'Animated Physical-to-Digital Signal Chain',
    animationSteps: [
      { title: 'Physical Sensor', caption: 'MEMS accelerometers, photodiodes, or thermistors convert real physics into microvolts.' },
      { title: 'Analog Front-End', caption: 'Low-noise amplifiers boost faint signals and anti-aliasing filters remove interference.' },
      { title: 'ADC & Digital DSP', caption: 'Digital filters, FFTs, and AI classifiers extract clean insights and trigger actuators.' },
    ],
    simulationKind: 'sensor-memory-mcu-sim',
    simulationTitle: 'Interactive Sensor-to-Chip Signal Chain Lab',
    simulationPrompt: 'Adjust physical sensor stimulus and inspect live analog conditioning, ADC quantization, DSP filtering, and MCU response.',
    plainEnglishIntro:
      'Chips interact with the physical world through sensors (eyes, ears, skin) and signal-processing chains. A raw sensor output is often tiny and noisy, so an Analog Front-End amplifies and filters it before an ADC and Digital Signal Processor (DSP) make sense of the data.',
    analogyTitle: 'Human Ears and Auditory Brain',
    analogyBody:
      'Your eardrum senses air vibrations (Sensor), inner-ear bones boost the motion (Amplifier), hair cells turn vibrations into nerve pulses (ADC), and your brain recognizes speech in a noisy room (DSP).',
    takeaways: [
      'Trace the 5-stage signal chain: Sensor -> Amplifier/Filter -> ADC -> DSP/MCU -> Actuator',
      'Recognize common silicon MEMS sensors: accelerometers, gyroscopes, microphones, and CMOS image pixels',
      'See how digital filters suppress background noise without bulky physical coils',
    ],
    concepts: [
      {
        title: 'CMOS & MEMS Sensors',
        explanation: 'Micro-Electro-Mechanical Systems carve microscopic moving silicon springs on chips to sense gravity and rotation.',
        realWorldExample: 'Your phone rotates its screen instantly using a 3-axis MEMS accelerometer IC.',
      },
      {
        title: 'Analog Front-End (AFE)',
        explanation: 'Amplifies microvolt signals cleanly and strips out high-frequency radio noise before sampling.',
        realWorldExample: 'Smartwatch ECG sensors use precision AFEs to detect millivolt heartbeats cleanly.',
      },
      {
        title: 'Digital Signal Processing (DSP)',
        explanation: 'Hardware multiply-accumulate (MAC) units run noise cancellation, image sharpening, and radar math in real time.',
        realWorldExample: 'Active noise-cancelling headphones invert ambient noise waves in microseconds using a low-power DSP chip.',
      },
    ],
    keyTerms: [
      { term: 'Sensor (Transducer)', meaning: 'Device converting a physical quantity (light, heat, motion) into an electrical signal.' },
      { term: 'AFE', meaning: 'Analog Front-End circuitry that amplifies and filters weak sensor outputs before an ADC.' },
      { term: 'DSP', meaning: 'Digital Signal Processor optimized for fast filtering, audio, radar, and image math.' },
    ],
    quiz: [
      {
        question: 'What is the main purpose of an Analog Front-End (AFE) sitting between a physical sensor and an ADC?',
        options: [
          'To package the chip in plastic',
          'To amplify weak raw sensor signals and filter out unwanted noise before digitization',
          'To slow down the CPU clock',
          'To replace the battery',
        ],
        correctIndex: 1,
        explanation: 'Raw sensor voltages are often tiny and noisy; the AFE boosts and conditions them to match the ADC input range cleanly.',
      },
      {
        question: 'Which sensor technology uses microscopic etched silicon structures to detect phone tilt and acceleration?',
        options: ['Vacuum tube', 'MEMS (Micro-Electro-Mechanical Systems)', 'Transformer', 'Fuse'],
        correctIndex: 1,
        explanation: 'MEMS fabricates tiny mechanical silicon proof-masses directly alongside microelectronics to sense acceleration and rotation.',
      },
    ],
  },
  {
    id: 'memory-and-data-storage',
    code: '14',
    trackId: 'additional-foundation',
    title: 'Memory and data storage',
    tagline: 'Compare ultra-fast SRAM caches, dense DRAM main memory, and persistent Flash storage across the pyramid',
    estimatedMinutes: 7,
    animationKind: 'memory-hierarchy',
    animationTitle: 'Animated Memory Hierarchy Pyramid',
    animationSteps: [
      { title: 'Registers & SRAM Cache', caption: '6-transistor SRAM cells sit right inside the CPU—sub-nanosecond access, zero refresh.' },
      { title: 'DRAM Main Memory', caption: '1-transistor + 1-capacitor cells pack gigabytes cheaply, refreshed every few milliseconds.' },
      { title: 'NAND Flash / SSD', caption: 'Trapped-charge floating-gate/charge-trap cells hold terabytes permanently even with power OFF.' },
    ],
    simulationKind: 'sensor-memory-mcu-sim',
    simulationTitle: 'Interactive Memory & System Hierarchy Explorer',
    simulationPrompt: 'Compare latency, volatility, cell transistor count, and capacity across Registers, SRAM, DRAM, and NAND Flash.',
    plainEnglishIntro:
      'No single memory technology is simultaneously the fastest, biggest, cheapest, and non-volatile. Computers solve this by building a Memory Hierarchy: tiny blazing-fast SRAM caches right next to CPU cores, gigabytes of DRAM main memory, and terabytes of permanent NAND Flash storage.',
    analogyTitle: 'Desk, Filing Cabinet & Warehouse',
    analogyBody:
      'CPU registers are the paper in your hand, SRAM cache is your desk surface, DRAM is the office filing cabinet, and your SSD is the giant archive warehouse down the street.',
    takeaways: [
      'Distinguish volatile memory (SRAM, DRAM—forgets when power turns off) from non-volatile storage (Flash, ROM)',
      'Compare 6T SRAM cell speed vs. compact 1T1C DRAM density',
      'Understand why up to 40–60% of a modern CPU/SoC die area is dedicated to on-chip SRAM caches',
    ],
    concepts: [
      {
        title: '6T SRAM (On-Chip Cache)',
        explanation: 'Two cross-coupled CMOS inverters hold a bit steadily as long as power stays on—fast enough to match multi-GHz CPUs.',
        realWorldExample: 'L1, L2, and L3 caches inside every processor core are built from dense SRAM arrays.',
      },
      {
        title: '1T1C DRAM (System RAM)',
        explanation: 'Stores each bit as charge on a microscopic vertical capacitor; leaks slightly so a memory controller refreshes it periodically.',
        realWorldExample: 'DDR5, LPDDR5X, and HBM3E stacks provide gigabytes of high-bandwidth working memory.',
      },
      {
        title: '3D NAND Flash (Non-Volatile)',
        explanation: 'Traps electrons inside an insulated layer stacked 200+ floors vertically so photos and apps survive power loss for years.',
        realWorldExample: 'Phone storage and NVMe SSDs store terabytes using 3D NAND chips.',
      },
    ],
    keyTerms: [
      { term: 'SRAM', meaning: 'Static RAM using 6-transistor latches for ultra-fast on-chip CPU caches.' },
      { term: 'DRAM', meaning: 'Dynamic RAM using 1 transistor + 1 capacitor per bit; dense but needs periodic refresh.' },
      { term: 'Non-Volatile', meaning: 'Memory like Flash or ROM that retains stored bits even when power is removed.' },
    ],
    quiz: [
      {
        question: 'Which memory type uses a 1-transistor, 1-capacitor (1T1C) bitcell that must be periodically refreshed to retain data?',
        options: ['SRAM', 'DRAM', 'Mask ROM', 'Flip-Flop'],
        correctIndex: 1,
        explanation: 'DRAM stores each bit as charge on a tiny capacitor that leaks over milliseconds, requiring periodic refresh cycles.',
      },
      {
        question: 'Why do CPUs use on-chip SRAM for L1/L2 caches instead of NAND Flash?',
        options: [
          'SRAM is non-volatile',
          'SRAM operates at sub-nanosecond speeds matching CPU clock cycles with unlimited write endurance',
          'SRAM stores more terabytes per dollar than Flash',
          'Flash cannot store binary 1s and 0s',
        ],
        correctIndex: 1,
        explanation: 'SRAM accesses in under 1 nanosecond and endures endless reads/writes, whereas NAND Flash is thousands of times slower.',
      },
    ],
  },
  {
    id: 'microprocessors-and-microcontrollers',
    code: '15',
    trackId: 'additional-foundation',
    title: 'Microprocessors and microcontrollers',
    tagline: 'Compare high-speed general-purpose CPUs (MPUs) against all-in-one embedded Microcontrollers (MCUs)',
    estimatedMinutes: 7,
    animationKind: 'cpu-mcu-compare',
    animationTitle: 'Animated Microprocessor vs. Microcontroller Architecture',
    animationSteps: [
      { title: 'Microprocessor (MPU)', caption: 'Dedicated multi-GHz CPU cores relying on external gigabyte DRAM and SSDs for heavy OS tasks.' },
      { title: 'Microcontroller (MCU)', caption: 'Combines a compact CPU core, Flash program memory, SRAM, timers, and ADC/GPIO all inside one chip.' },
      { title: 'Fetch-Decode-Execute', caption: 'Both processors run instructions in an endless synchronized Fetch -> Decode -> Execute loop.' },
    ],
    simulationKind: 'sensor-memory-mcu-sim',
    simulationTitle: 'Interactive MCU vs. MPU System Comparison Lab',
    simulationPrompt: 'Switch between embedded MCU and desktop MPU modes to inspect on-chip peripherals, power draw, and real-time control.',
    plainEnglishIntro:
      'Both microprocessors and microcontrollers execute software instructions, but they serve different worlds. A microprocessor (like a laptop CPU) maximizes raw speed and connects to external RAM and storage; a microcontroller packs CPU, Flash, RAM, timers, ADCs, and I/O pins into one tiny low-cost chip to control real-world machines.',
    analogyTitle: 'Executive Brain vs. All-In-One Autonomous Robot',
    analogyBody:
      'A microprocessor is a brilliant scientist working with a huge external library (external DRAM/SSD), while a microcontroller is a self-contained field technician carrying tools, notepad, and stopwatch in one pocket.',
    takeaways: [
      'Tell apart an MPU (external memory, runs Linux/Windows/macOS) from an MCU (on-chip Flash/SRAM, real-time control)',
      'Trace the Fetch -> Decode -> Execute instruction cycle inside every processor core',
      'Recognize popular architectures: Arm Cortex-M/A, RISC-V, and x86',
    ],
    concepts: [
      {
        title: 'Microprocessor (CPU / MPU)',
        explanation: 'Features deep out-of-order pipelines, branch predictors, and large caches for high-throughput multitasking.',
        realWorldExample: 'Laptop and server processors running operating systems, browsers, and EDA software.',
      },
      {
        title: 'Microcontroller (MCU)',
        explanation: 'Integrates CPU + Flash + SRAM + UART/SPI/I2C/PWM/ADC onto a $0.50–$5 chip drawing milliwatts.',
        realWorldExample: 'Runs washing machines, drone flight stabilizers, microwave ovens, and car door modules.',
      },
      {
        title: 'Instruction Set Architecture (ISA)',
        explanation: 'The formal vocabulary of binary machine instructions (like RISC-V or Arm) that hardware decodes and executes.',
        realWorldExample: 'Open-source RISC-V lets engineers build custom MCUs and AI accelerators with zero royalty fees.',
      },
    ],
    keyTerms: [
      { term: 'MPU', meaning: 'Microprocessor Unit focused on high compute throughput with external system memory.' },
      { term: 'MCU', meaning: 'Microcontroller Unit integrating CPU, on-chip Flash/RAM, and I/O peripherals on one chip.' },
      { term: 'ISA', meaning: 'Instruction Set Architecture—the contract between software instructions and CPU hardware.' },
    ],
    quiz: [
      {
        question: 'Which feature is the defining characteristic of a Microcontroller (MCU) compared to a standalone Microprocessor (MPU)?',
        options: [
          'It cannot execute software instructions',
          'It integrates CPU, on-chip Flash/SRAM, timers, and I/O peripherals together on a single self-contained chip',
          'It always consumes more than 200 Watts',
          'It only works inside cloud data centers',
        ],
        correctIndex: 1,
        explanation: 'An MCU packs processor, memory, and control peripherals onto one inexpensive chip for standalone embedded tasks.',
      },
      {
        question: 'What is the classic 3-step loop executed continuously by every CPU core?',
        options: [
          'Etch -> Dope -> Package',
          'Fetch -> Decode -> Execute',
          'Solder -> Melt -> Cool',
          'Charge -> Discharge -> Sleep',
        ],
        correctIndex: 1,
        explanation: 'Processors fetch an instruction from memory, decode what operation it specifies, and execute it in the ALU or load/store unit.',
      },
    ],
  },
  {
    id: 'types-of-integrated-circuits',
    code: '16',
    trackId: 'additional-foundation',
    title: 'Types of integrated circuits',
    tagline: 'Compare ASICs, FPGAs, SoCs, Analog/Mixed-Signal ICs, Memory ICs, and RF chips—and when engineers pick each',
    estimatedMinutes: 7,
    animationKind: 'ic-types',
    animationTitle: 'Animated ASIC vs. FPGA vs. SoC Comparison',
    animationSteps: [
      { title: 'Fixed Custom ASIC', caption: 'Hardwired gates tailored to one job—maximum speed, lowest power, high upfront mask cost.' },
      { title: 'Reconfigurable FPGA', caption: 'Programmable lookup tables (LUTs) rewired in seconds—ideal for prototyping and low volume.' },
      { title: 'SoC, Analog & Memory', caption: 'Specialized chips cover full systems (SoC), power/RF analog, and ultra-dense DRAM/Flash.' },
    ],
    simulationKind: 'inside-chip-explorer',
    simulationTitle: 'Interactive IC Architecture & Trade-Off Explorer',
    simulationPrompt: 'Compare silicon floorplans and see how custom ASIC blocks deliver maximum PPA compared to general-purpose logic.',
    plainEnglishIntro:
      'Not all chips are CPUs! Integrated circuits span distinct families: Analog ICs (power & RF), Digital ICs (CPUs, GPUs), Mixed-Signal ICs, Memory ICs, Field-Programmable Gate Arrays (FPGAs) that can be rewired after manufacturing, and custom ASICs built for peak performance at high volume.',
    analogyTitle: 'Custom Formula-1 Car vs. Modular Lego Kit',
    analogyBody:
      'An ASIC is a custom-molded Formula-1 race car—fastest and lightest, but expensive to design upfront. An FPGA is a reconfigurable Lego Technic kit—you can rebuild it into a new machine in minutes!',
    takeaways: [
      'Contrast ASIC (best PPA at high volume) against FPGA (zero mask NRE, instant hardware updates)',
      'Categorize ICs by signal type (Analog, Digital, Mixed-Signal) and function (Compute, Memory, RF, Power)',
      'Understand why ASIC teams prototype new RTL on FPGAs months before committing to foundry tape-out',
    ],
    concepts: [
      {
        title: 'ASIC (Application-Specific IC)',
        explanation: 'Custom-fabricated silicon optimized for one exact workload such as a 5G baseband, Ethernet switch, or AI TPU.',
        realWorldExample: 'Google TPUs and Apple Neural Engine blocks are custom ASIC architectures.',
      },
      {
        title: 'FPGA (Field-Programmable Gate Array)',
        explanation: 'Grid of SRAM-configured Lookup Tables (LUTs) and programmable routing switches that morph into any digital circuit on boot.',
        realWorldExample: 'Used in cellular base stations, aerospace radar, and pre-silicon SoC prototyping boards.',
      },
      {
        title: 'Analog, Power & RF ICs',
        explanation: 'PMICs manage battery charging and voltage rails; RF front-end ICs transmit Wi-Fi, 5G, and Bluetooth waves.',
        realWorldExample: 'Every smartphone pairs its main digital SoC with dedicated PMIC, RF transceiver, and audio codec ICs.',
      },
    ],
    keyTerms: [
      { term: 'ASIC', meaning: 'Application-Specific Integrated Circuit custom-built for optimal speed, power, and unit cost.' },
      { term: 'FPGA', meaning: 'Reprogrammable chip whose internal digital logic can be reconfigured after manufacturing.' },
      { term: 'PMIC', meaning: 'Power Management Integrated Circuit generating and sequencing all chip voltage rails.' },
    ],
    quiz: [
      {
        question: 'Which chip type allows hardware engineers to reprogram its internal digital logic circuits repeatedly after manufacturing with zero mask cost?',
        options: ['Full-Custom ASIC', 'FPGA (Field-Programmable Gate Array)', 'Mask ROM', 'Fixed Diode Bridge'],
        correctIndex: 1,
        explanation: 'FPGAs use programmable Lookup Tables (LUTs) and routing matrices so engineers can update hardware designs in minutes.',
      },
      {
        question: 'When shipping 50 million identical smartphones, why do companies build a custom ASIC/SoC instead of shipping FPGAs inside every phone?',
        options: [
          'FPGAs cannot implement digital logic',
          'A custom ASIC delivers dramatically lower unit cost, smaller die size, higher speed, and far lower battery power at volume',
          'ASICs require zero engineering design effort',
          'FPGAs cannot run on batteries',
        ],
        correctIndex: 1,
        explanation: 'Once mask NRE is amortized across millions of units, a custom ASIC beats an FPGA overwhelmingly in Power, Performance, Area, and per-chip cost.',
      },
    ],
  },
  {
    id: 'chip-architecture',
    code: '17',
    trackId: 'additional-foundation',
    title: 'Chip architecture',
    questionLabel: 'Inside a Computer Chip',
    featuredQuestion: true,
    tagline: 'Tour a live silicon floorplan: CPU cores, L2/L3 SRAM cache, GPU/NPU arrays, NoC fabric, PLL clocks, and I/O PHYs',
    estimatedMinutes: 8,
    animationKind: 'inside-chip-die',
    animationTitle: 'Animated Inside a Computer Chip Floorplan',
    animationSteps: [
      { title: 'Compute Engines', caption: 'Multi-core CPUs handle control logic while GPU and NPU arrays crunch parallel matrix math.' },
      { title: 'Cache & NoC Highway', caption: 'A Network-on-Chip (NoC) shuttles packets between cores and dense L2/L3 SRAM cache banks.' },
      { title: 'Clocks, Power & I/O', caption: 'PLLs distribute synchronized gigahertz clocks while DDR/PCIe PHYs line the die perimeter.' },
    ],
    simulationKind: 'inside-chip-explorer',
    simulationTitle: 'Inside a Computer Chip — Interactive Die Inspector',
    simulationPrompt: 'Click any zone on the live animated silicon die to inspect its architecture, transistor share, and active data paths.',
    plainEnglishIntro:
      'If you peel back the metal lid of a modern processor and look through a microscope, you won’t see chaos—you’ll see an ultra-organized rectangular city. Architects divide the silicon die into specialized neighborhoods connected by high-speed on-chip data highways.',
    analogyTitle: 'A Precision Airport Hub',
    analogyBody:
      'CPU cores are control towers, GPU/AI units are heavy cargo fleets, SRAM caches are rapid boarding gates, the NoC is the high-speed tram loop, and edge I/O PHYs are international runways.',
    takeaways: [
      'Locate every major subsystem on a modern SoC floorplan: CPU, GPU/NPU, SRAM, NoC, Memory Controller, PLL, and I/O',
      'See why high-speed I/O pads sit along the outer edges of the die for clean shortest-path package routing',
      'Understand how heterogeneous computing assigns each workload to the most energy-efficient engine',
    ],
    concepts: [
      {
        title: 'Heterogeneous Compute Cores',
        explanation: 'Combining Performance CPU cores, Efficiency CPU cores, GPUs, and AI NPUs maximizes speed per watt.',
        realWorldExample: 'Background messages run on tiny efficiency cores while 3D rendering wakes GPU clusters.',
      },
      {
        title: 'Network-on-Chip (NoC)',
        explanation: 'Instead of a single congested wire, a packetized mesh fabric routes parallel data streams across the die.',
        realWorldExample: 'Arm AMBA AXI/CHI coherent fabrics keep CPU and AI accelerator caches synchronized.',
      },
      {
        title: 'Memory & I/O Perimeter',
        explanation: 'DDR/HBM controllers and PCIe/USB PHYs hug the die perimeter to reach package balls with minimal signal distortion.',
        realWorldExample: 'Memory bandwidth often limits AI performance even more than raw compute speed.',
      },
    ],
    keyTerms: [
      { term: 'Floorplan', meaning: 'Physical 2D map assigning exact silicon die regions to every major subsystem.' },
      { term: 'NoC', meaning: 'Network-on-Chip—packet-switched internal data highway linking cores, caches, and I/O.' },
      { term: 'PLL', meaning: 'Phase-Locked Loop analog circuit multiplying a crystal reference into multi-GHz chip clocks.' },
    ],
    quiz: [
      {
        question: 'Where are high-speed DDR memory controllers and PCIe/USB I/O PHYs typically placed on a silicon die floorplan?',
        options: [
          'Buried in the exact center far from pins',
          'Along the outer edges (perimeter) of the die for short, clean connections to package pins',
          'Outside the computer case',
          'Inside the power button',
        ],
        correctIndex: 1,
        explanation: 'Placing I/O PHYs along the die edges minimizes trace resistance, inductance, and crosstalk to the package substrate.',
      },
      {
        question: 'What role does a Phase-Locked Loop (PLL) play inside a computer chip?',
        options: [
          'Storing user photos permanently',
          'Generating clean, stable high-frequency clock signals from a low-frequency external crystal',
          'Cooling the silicon die directly',
          'Replacing SRAM caches',
        ],
        correctIndex: 1,
        explanation: 'A PLL multiplies a slow external crystal oscillator (e.g., 24 MHz) into precise gigahertz internal clocks.',
      },
    ],
  },
  {
    id: 'chip-packaging',
    code: '18',
    trackId: 'additional-foundation',
    title: 'Chip packaging',
    questionLabel: 'Inside a Chip Package',
    featuredQuestion: true,
    tagline: 'Slice open a chip package to inspect the heat spreader, silicon die, micro-bumps, substrate, and BGA solder balls',
    estimatedMinutes: 7,
    animationKind: 'inside-package',
    animationTitle: 'Animated Inside a Chip Package Cutaway',
    animationSteps: [
      { title: 'Heat Spreader (IHS)', caption: 'A nickel-plated copper lid spreads intense silicon heat evenly up to the heatsink.' },
      { title: 'Die & Flip-Chip Bumps', caption: 'The bare silicon die sits upside-down on thousands of microscopic solder micro-bumps.' },
      { title: 'Substrate & BGA Balls', caption: 'Multi-layer organic substrate fans microscopic die pads out to sturdy motherboard solder balls.' },
    ],
    simulationKind: 'inside-package-explorer',
    simulationTitle: 'Inside a Chip Package — Interactive Cutaway Explorer',
    simulationPrompt: 'Click each vertical layer in the package cross-section and toggle power load to trace electrical signals and heat escape.',
    plainEnglishIntro:
      'A bare silicon die is thinner than a credit card, brittle as glass, and has microscopic contact pads far too tiny to solder directly onto a motherboard. The Chip Package protects the fragile silicon, fans nanometer pads out to motherboard pins, supplies clean power, and pulls heat safely away.',
    analogyTitle: 'An Astronaut Spacesuit with Life Support',
    analogyBody:
      'Just as a spacesuit shields an astronaut from harsh surroundings while providing power, communications, and cooling, a chip package shields delicate silicon while connecting power, signals, and thermal dissipation.',
    takeaways: [
      'Identify the 4 core duties of a package: Mechanical Protection, Electrical Fan-Out, Power Delivery, and Heat Removal',
      'Compare traditional Wirebond packages, Flip-Chip BGA, and modern 2.5D/3D Chiplet Interposers',
      'Trace heat flowing from active transistors -> silicon die -> TIM -> copper IHS lid -> heatsink',
    ],
    concepts: [
      {
        title: 'Wirebond vs. Flip-Chip',
        explanation: 'Wirebonding stitches gold/copper threads around the die perimeter; Flip-Chip flips the die onto a full-area grid of thousands of micro-bumps.',
        realWorldExample: 'High-performance CPUs and GPUs use Flip-Chip BGA to deliver hundreds of amps with low inductance.',
      },
      {
        title: 'Substrate Fan-Out',
        explanation: 'The package substrate acts like a mini high-density PCB stepping 40 µm die bump pitches out to 0.8 mm motherboard BGA balls.',
        realWorldExample: 'Modern server packages contain 14–20 ultra-fine redistribution layers inside the substrate.',
      },
      {
        title: '2.5D & 3D Chiplet Packaging',
        explanation: 'Places multiple specialized silicon dies (compute chiplets + HBM memory) side-by-side on a silicon interposer inside one package.',
        realWorldExample: 'Leading AI accelerators link multiple dies together at terabytes/sec using CoWoS / EMIB / hybrid bonding.',
      },
    ],
    keyTerms: [
      { term: 'Flip-Chip BGA', meaning: 'Package mounting the die face-down on micro-bumps atop a Ball Grid Array substrate.' },
      { term: 'IHS', meaning: 'Integrated Heat Spreader—the metal lid conducting heat from the die to a cooler.' },
      { term: 'Chiplet', meaning: 'Smaller modular silicon die combined with other dies inside one advanced package.' },
    ],
    quiz: [
      {
        question: 'Which four essential functions does a semiconductor chip package provide?',
        options: [
          'Only making the chip look black',
          'Mechanical protection, electrical pin fan-out, power distribution, and heat dissipation',
          'Executing Python code directly',
          'Generating ultraviolet lithography light',
        ],
        correctIndex: 1,
        explanation: 'Packaging protects fragile silicon, bridges tiny die pads to PCB traces, delivers low-impedance power, and conducts heat out.',
      },
      {
        question: 'Why do high-power CPUs and GPUs prefer Flip-Chip micro-bumps over perimeter wirebonding?',
        options: [
          'Flip-Chip uses fewer connections',
          'Flip-Chip allows thousands of short, low-inductance power and signal bumps across the entire die area plus direct top-side cooling',
          'Wirebonds cannot carry electricity',
          'Flip-Chip removes the need for silicon',
        ],
        correctIndex: 1,
        explanation: 'Area-array micro-bumps shorten electrical paths dramatically and leave the back of the silicon die unobstructed for direct thermal cooling.',
      },
    ],
  },
  {
    id: 'evolution-of-chips',
    code: '19',
    trackId: 'additional-foundation',
    title: 'Evolution of chips',
    questionLabel: 'Evolution of Chips',
    featuredQuestion: true,
    tagline: 'From the 1947 point-contact transistor and 2,300-transistor 4004 to 200-billion-transistor 2nm GAA AI chiplets',
    estimatedMinutes: 8,
    animationKind: 'chip-evolution',
    animationTitle: 'Animated 80-Year Silicon Scaling Timeline',
    animationSteps: [
      { title: '1947–1971 Birth of Silicon', caption: 'Bell Labs invents the transistor (1947), Kilby/Noyce create the IC (1958), Intel launches the 4004 (2,300 transistors).' },
      { title: '1980s–2000s Moore’s Law', caption: 'Planar CMOS shrinks from 3,000 nm to 45 nm, multiplying transistors millions of times into gigahertz multi-core CPUs.' },
      { title: '2011–Today 3D & Chiplets', caption: '3D FinFETs, 2nm Gate-All-Around nanosheets, EUV lithography, and 2.5D/3D chiplet systems surpass 200 billion transistors.' },
    ],
    simulationKind: 'chip-evolution-explorer',
    simulationTitle: 'Evolution of Chips — Interactive Era Scrubber',
    simulationPrompt: 'Scrub through 6 landmark eras from 1947 to 2026 to compare transistor counts, feature sizes, and 3D transistor geometry.',
    plainEnglishIntro:
      'No technology in human history has scaled faster than microchips. In 1965, Gordon Moore observed that transistor density doubles roughly every two years. Over six decades, chips leaped from 2,300 hand-drawn transistors in 1971 to over 200 billion nanometer-scale 3D transistors in a single modern package!',
    analogyTitle: 'If Cars Had Scaled Like Microchips',
    analogyBody:
      'If airplanes had improved at the same exponential pace as silicon chips since 1971, a jet could circle the Earth in under a second for less than a penny—that is the power of Moore’s Law.',
    takeaways: [
      'Trace key historical breakthroughs: 1947 Transistor -> 1958 IC -> 1971 4004 -> Multi-Core -> FinFET -> GAA Chiplets',
      'Understand why chips shifted from chasing higher clock speed (Dennard scaling limit) to multi-core & specialized AI accelerators',
      'See how 3D transistors (FinFET/GAA) and chiplets keep scaling alive past physical atomic barriers',
    ],
    concepts: [
      {
        title: 'Moore’s Law Exponential Doubling',
        explanation: 'Shrinking transistor dimensions let foundries pack 2× more switches per mm² every ~2 years for decades.',
        realWorldExample: 'Today’s pocket smartphone holds millions of times more compute than the Apollo moon-landing computer.',
      },
      {
        title: 'The Power Wall & Multi-Core Era',
        explanation: 'Around 2005, heat density stopped single-core clocks near ~4–5 GHz, prompting multi-core CPUs and parallel GPUs.',
        realWorldExample: 'Instead of one 20 GHz core, modern chips combine 8 to 192 parallel cores.',
      },
      {
        title: 'More-Than-Moore: GAA & Chiplets',
        explanation: 'At 2nm, transistors wrap gates 360° around stacked nanosheets, and packages stitch multiple dies together via UCIe.',
        realWorldExample: 'Backside power delivery and 3D stacked cache keep pushing energy efficiency forward.',
      },
    ],
    keyTerms: [
      { term: 'Moore’s Law', meaning: 'Historical observation that transistor count on an IC doubles roughly every 2 years.' },
      { term: 'FinFET / GAA', meaning: '3D multi-gate transistor shapes that replaced flat planar MOSFETs to curb leakage.' },
      { term: 'Heterogeneous Scaling', meaning: 'Combining specialized chiplets (CPU + GPU + HBM) inside one advanced package.' },
    ],
    quiz: [
      {
        question: 'Approximately how many transistors were inside the landmark 1971 Intel 4004—the world’s first commercial microprocessor?',
        options: ['12 transistors', '2,300 transistors', '200 million transistors', '50 billion transistors'],
        correctIndex: 1,
        explanation: 'The 1971 Intel 4004 contained 2,300 transistors fabricated on a 10,000 nm (10 µm) process—nearly 100 million times fewer than today’s flagship chips.',
      },
      {
        question: 'Why did the chip industry pivot to multi-core processors and specialized accelerators around the mid-2000s?',
        options: [
          'Transistors stopped working above 100 MHz',
          'Heat density (the Power Wall) prevented single-core clock speeds from scaling freely upward',
          'Software stopped needing speed',
          'Silicon ran out on Earth',
        ],
        correctIndex: 1,
        explanation: 'As Dennard voltage scaling slowed, pushing single-core frequencies higher caused unsustainable heat; parallel cores and specialized engines delivered far more compute per watt.',
      },
    ],
  },
  {
    id: 'semiconductor-applications',
    code: '20',
    trackId: 'additional-foundation',
    title: 'Semiconductor applications',
    tagline: 'How silicon, SiC, GaN, and photonics power clean energy, 5G telecom, healthcare, robotics, and aerospace',
    estimatedMinutes: 6,
    animationKind: 'chip-applications',
    animationTitle: 'Animated Semiconductor Material & Application Matrix',
    animationSteps: [
      { title: 'Silicon CMOS Logic', caption: 'Dominates computing, smartphones, memory, and AI processors at unbeatable scale.' },
      { title: 'SiC & GaN Power', caption: 'Wide-bandgap semiconductors switch high voltages efficiently in EV inverters and fast chargers.' },
      { title: 'Opto & Bio-Silicon', caption: 'LEDs, lasers, solar cells, and lab-on-a-chip biosensors transform energy and medicine.' },
    ],
    simulationKind: 'inside-chip-explorer',
    simulationTitle: 'Explore Specialized Semiconductor Subsystems',
    simulationPrompt: 'See how compute, memory, power, and sensing silicon work together across modern industries.',
    plainEnglishIntro:
      'Semiconductors extend far beyond CPUs! Compound semiconductors like Silicon Carbide (SiC) and Gallium Nitride (GaN) power electric-car drivetrains and pocket 100 W laptop chargers, while photonic semiconductors drive fiber-optic internet lasers, LED lighting, and solar panels.',
    analogyTitle: 'Different Alloys for Different Bridges',
    analogyBody:
      'Engineers pick lightweight aluminum for jets and hardened steel for suspension bridges. Likewise, Silicon rules digital computing while SiC/GaN handle high-voltage EV power and Indium Phosphide drives fiber-optic lasers.',
    takeaways: [
      'See how wide-bandgap SiC and GaN extend electric vehicle range and shrink power chargers',
      'Recognize optoelectronic semiconductors: solar photovoltaic cells, white LEDs, and fiber-optic lasers',
      'Understand radiation-hardened silicon designed to survive cosmic rays in satellites and Mars rovers',
    ],
    concepts: [
      {
        title: 'Clean Energy & EV Power (SiC / GaN)',
        explanation: 'Wide-bandgap materials tolerate higher voltage and heat with minimal switching loss.',
        realWorldExample: 'SiC traction inverters boost electric vehicle driving range by 5–10% on the exact same battery.',
      },
      {
        title: 'Optoelectronics & Silicon Photonics',
        explanation: 'Converts electricity into laser light pulses traveling down optical fibers at terabits per second.',
        realWorldExample: 'Data center racks connect across optical transceivers powered by photonic ICs.',
      },
      {
        title: 'Healthcare & Space Electronics',
        explanation: 'Ultra-low-power bio-chips monitor glucose and heart rhythms; rad-hard chips withstand deep-space radiation.',
        realWorldExample: 'Triple-modular-redundant (TMR) space processors vote out cosmic-ray bit flips mid-flight.',
      },
    ],
    keyTerms: [
      { term: 'SiC / GaN', meaning: 'Wide-bandgap compound semiconductors ideal for high-voltage, high-efficiency power electronics.' },
      { term: 'Optoelectronics', meaning: 'Semiconductors that emit, guide, or detect light (LEDs, lasers, solar cells, image sensors).' },
      { term: 'Rad-Hard', meaning: 'Radiation-hardened chips engineered to resist cosmic-ray upsets in satellites and spacecraft.' },
    ],
    quiz: [
      {
        question: 'Why are Silicon Carbide (SiC) and Gallium Nitride (GaN) rapidly replacing traditional silicon in EV inverters and compact fast chargers?',
        options: [
          'They are softer than plastic',
          'Their wider bandgap handles higher voltage and temperature with much lower switching power loss',
          'They run Windows operating systems faster',
          'They require no electrical connections',
        ],
        correctIndex: 1,
        explanation: 'Wide-bandgap SiC and GaN devices switch high voltages faster with lower resistance and heat loss, shrinking chargers and extending EV range.',
      },
      {
        question: 'Which semiconductor application converts electrical data directly into high-speed laser pulses for fiber-optic networks?',
        options: ['Silicon Photonics / Optoelectronics', 'Mechanical relay', 'Carbon resistor', 'Copper fuse'],
        correctIndex: 0,
        explanation: 'Optoelectronic and silicon photonic chips modulate light pulses to transmit terabits per second over optical fiber.',
      },
    ],
  },

  /* ========================================================================= */
  /* PRACTICAL LEARNING (5 MODULES: 21 to 25)                                  */
  /* ========================================================================= */
  {
    id: 'practical-visual-demonstrations',
    code: '21',
    trackId: 'practical-learning',
    title: 'Visual demonstrations',
    tagline: 'Watch and control an interactive gallery of animated silicon, transistor, signal, chip, and fab visualizers',
    estimatedMinutes: 8,
    animationKind: 'inside-chip-die',
    animationTitle: 'Interactive Visual Demonstration Studio',
    animationSteps: [
      { title: 'Pick Any Mechanism', caption: 'Switch smoothly between electron flow, MOSFET channels, CMOS gates, waves, chip die, and fab animations.' },
      { title: 'Pause & Step', caption: 'Control playback frame by frame to study exactly how charges, signals, and layers interact.' },
      { title: 'Connect Theory to Sight', caption: 'Build durable mental models before diving into equations or Verilog code.' },
    ],
    simulationKind: 'visual-demo-cinema',
    simulationTitle: 'Multi-Scene Animated VLSI Visual Demonstration Cinema',
    simulationPrompt: 'Choose any animated demonstration below to watch live motion physics, pause, or inspect step-by-step explanations.',
    plainEnglishIntro:
      'Seeing invisible electrons, nanometer transistor channels, and microscopic chip layers in motion builds deeper intuition than pages of static text. Use this interactive visual demonstration gallery to watch all key VLSI foundations come alive.',
    analogyTitle: 'Interactive Science Museum Exhibit',
    analogyBody:
      'Just like pushing buttons at an interactive museum display makes complex physics click instantly, stepping through each animated scene reveals how electronics scale up into modern chips.',
    takeaways: [
      'Visually compare electron flow, MOSFET switching, CMOS gates, signal digitization, chip floorplans, and wafer fabrication',
      'Use Play, Pause, and Step controls to explain each hardware mechanism in your own words',
      'Spot the unbroken chain connecting atomic silicon physics to billion-transistor systems',
    ],
    concepts: [
      {
        title: 'Device-Level Motion',
        explanation: 'Watch how gate electric fields pull electrons into a channel to turn a transistor ON with zero moving parts.',
        realWorldExample: 'Forms the foundation for understanding CMOS delay, leakage, and threshold voltage.',
      },
      {
        title: 'Signal & Gate Motion',
        explanation: 'Observe how continuous analog waves convert into noise-immune binary streams processed by CMOS gates.',
        realWorldExample: 'Directly visualizes ADC sampling and digital logic switching.',
      },
      {
        title: 'System & Manufacturing Motion',
        explanation: 'See how die blocks, flip-chip package layers, and EUV lithography unite to deliver working hardware.',
        realWorldExample: 'Connects design choices directly to thermal and fabrication realities.',
      },
    ],
    keyTerms: [
      { term: 'Mental Model', meaning: 'Visual cause-and-effect picture that lets engineers predict hardware behavior rapidly.' },
      { term: 'Cross-Section', meaning: 'Vertical slice view revealing hidden transistor layers or chip package interiors.' },
      { term: 'Floorplan View', meaning: 'Top-down bird’s-eye view of all functional blocks inside a silicon die.' },
    ],
    quiz: [
      {
        question: 'Which layer in a Flip-Chip package conducts heat upward from the silicon die to the external heatsink?',
        options: ['Motherboard fiberglass', 'Integrated Heat Spreader (IHS) via Thermal Interface Material', 'Solder mask ink', 'USB cable'],
        correctIndex: 1,
        explanation: 'Thermal paste/solder (TIM) transfers heat from the back of the silicon die into the copper Integrated Heat Spreader (IHS).',
      },
      {
        question: 'In a MOSFET cross-section animation, what creates the conducting channel between Source and Drain?',
        options: [
          'A tiny metal spring physically moving',
          'An electric field from Gate voltage attracting mobile charge carriers beneath the thin oxide',
          'Melting the silicon crystal',
          'Removing the Drain contact',
        ],
        correctIndex: 1,
        explanation: 'The Gate electric field attracts inversion carriers under the dielectric to open a conducting path instantaneously.',
      },
    ],
  },
  {
    id: 'practical-interactive-simulations',
    code: '22',
    trackId: 'practical-learning',
    title: 'Interactive simulations',
    tagline: 'Experiment freely with live Ohm’s Law, MOSFET switching, CMOS logic gates, and Analog-vs-Digital wave simulators',
    estimatedMinutes: 10,
    animationKind: 'voltage-current-power',
    animationTitle: 'Hands-On Multi-Lab Simulation Bench',
    animationSteps: [
      { title: 'Change Parameters', caption: 'Drag voltage, resistance, gate bias, sampling rate, and binary inputs in real time.' },
      { title: 'Observe Live Response', caption: 'Watch currents, channels, waveforms, and truth tables react instantaneously.' },
      { title: 'Test Edge Cases', caption: 'Push inputs to extremes (high noise, low sample rate, sub-threshold Vgs) to verify physical limits.' },
    ],
    simulationKind: 'analog-digital-explorer',
    simulationTitle: 'Live Analog vs Digital Signal & Circuit Lab',
    simulationPrompt: 'Experiment with live signal sampling, quantization, and noise immunity—and jump into any dedicated lab from the chapters.',
    plainEnglishIntro:
      'True engineering intuition comes from experimenting—twisting knobs, breaking assumptions, and watching live circuit and signal responses. Test how voltage drives current, how gate bias turns silicon ON, and how sampling rate and bit depth govern digital fidelity.',
    analogyTitle: 'A Flight Simulator Before First Solo Flight',
    analogyBody:
      'Interactive simulations let you test extreme voltages, noisy channels, and transistor switches safely with instant visual feedback and zero burned-out components.',
    takeaways: [
      'Predict Ohm’s Law current and power shifts before moving the sliders',
      'Verify Nyquist aliasing firsthand by dropping the sample rate below 2× signal frequency',
      'Confirm CMOS NAND/NOR outputs across all four binary input combinations (00, 01, 10, 11)',
    ],
    concepts: [
      {
        title: 'Experiment-Driven Discovery',
        explanation: 'Hypothesize what happens when you double frequency or halve resistance, then test it immediately.',
        realWorldExample: 'Professional VLSI engineers run SPICE and RTL simulations before ever fabricating silicon.',
      },
      {
        title: 'Parameter Sweeps',
        explanation: 'Sweeping one variable across a range reveals threshold knees like MOSFET Vth and Nyquist aliasing limits.',
        realWorldExample: 'Foundries characterize every standard cell across voltage and temperature sweeps.',
      },
      {
        title: 'Observing Trade-Offs Live',
        explanation: 'Higher ADC bit depth improves accuracy while increasing data bitrate and circuit complexity.',
        realWorldExample: 'Every real engineering design balances accuracy against power and silicon area.',
      },
    ],
    keyTerms: [
      { term: 'Simulation', meaning: 'Mathematical computer model predicting exact circuit or signal behavior before hardware is built.' },
      { term: 'Parameter Sweep', meaning: 'Varying an input (voltage, frequency, load) across values to observe trends and limits.' },
      { term: 'Aliasing', meaning: 'False low-frequency distortion created when a signal is sampled too slowly.' },
    ],
    quiz: [
      {
        question: 'In the Analog vs Digital Signal Explorer, what happens visually when you increase ADC bit depth from 2 bits to 5 bits?',
        options: [
          'The digital staircase becomes much smoother and tracks the original analog wave far more closely',
          'The signal disappears completely',
          'The sampling frequency drops to zero',
          'The signal turns purely mechanical',
        ],
        correctIndex: 0,
        explanation: 'Going from 2 bits (4 levels) to 5 bits (32 levels) shrinks quantization step error by 8×, hugging the original analog curve tightly.',
      },
      {
        question: 'Why do VLSI engineers simulate circuits extensively before sending designs to a wafer foundry?',
        options: [
          'Because photomasks and wafer fabrication cost millions of dollars and take months',
          'Because simulators replace the need for physical chips',
          'Because silicon cannot be tested after manufacturing',
          'Because simulations work without electricity',
        ],
        correctIndex: 0,
        explanation: 'Catching functional, timing, or electrical bugs in simulation avoids hugely expensive silicon re-spins.',
      },
    ],
  },
  {
    id: 'practical-mini-projects',
    code: '23',
    trackId: 'practical-learning',
    title: 'Mini-projects',
    tagline: 'Apply your new foundation with 4 guided beginner electronics, CMOS logic, sensor, and chip-architecture mini-projects',
    estimatedMinutes: 10,
    animationKind: 'transistors-to-gates',
    animationTitle: 'Animated Design-Build-Verify Mini-Project Loop',
    animationSteps: [
      { title: '1. Define Spec', caption: 'Write clear inputs, outputs, and target constraints just like a real chip architect.' },
      { title: '2. Build & Connect', caption: 'Assemble resistors, logic gates, sensor stages, or SoC blocks step by step.' },
      { title: '3. Verify & Measure', caption: 'Check truth tables, current safety limits, and edge cases to sign off your mini-project.' },
    ],
    simulationKind: 'mini-project-builder',
    simulationTitle: 'Guided Beginner VLSI Mini-Project Workbench',
    simulationPrompt: 'Pick any of the 4 starter mini-projects, complete each engineering build step, and track your signed-off builds.',
    plainEnglishIntro:
      'Nothing locks in engineering skills faster than building something concrete. These four structured starter mini-projects bridge electronics, digital gates, sensor signal chains, and SoC block planning—with interactive build checklists saved automatically.',
    analogyTitle: 'Apprentice Bench Builds',
    analogyBody:
      'Before building a cathedral, every apprentice crafts a sturdy arch and tests its load. These starter mini-projects give you four complete spec-to-verification wins.',
    takeaways: [
      'Project 1: Safe LED Current-Limiting Circuit (Ohm’s Law sizing & power verification)',
      'Project 2: 4-Transistor CMOS NAND Logic Gate & Binary Half-Adder Truth Verification',
      'Project 3: Smart Temperature Sensor -> ADC -> Alert MCU Signal Chain Design',
      'Project 4: Custom Mini-SoC Floorplan Allocation (Budgeting CPU, SRAM, AI, and I/O area)',
    ],
    concepts: [
      {
        title: 'Spec First, Build Second',
        explanation: 'Writing down exact supply voltage, truth table, and pin list upfront prevents 90% of beginner wiring mistakes.',
        realWorldExample: 'Every commercial SoC starts with a written Microarchitecture Specification (MAS).',
      },
      {
        title: 'Incremental Verification',
        explanation: 'Test each stage (power first, then input sensing, then logic output) instead of debugging everything at once.',
        realWorldExample: 'Silicon bring-up teams verify power rails and clocks before booting operating systems.',
      },
      {
        title: 'Document Your Results',
        explanation: 'Recording calculations, truth tables, and trade-offs builds a real engineering portfolio.',
        realWorldExample: 'Clear project documentation stands out immediately in VLSI internship interviews.',
      },
    ],
    keyTerms: [
      { term: 'Specification', meaning: 'Clear statement of required behavior, inputs, outputs, and electrical limits.' },
      { term: 'Half-Adder', meaning: 'Fundamental digital circuit using an XOR gate (Sum) and AND gate (Carry) to add two bits.' },
      { term: 'Bring-Up', meaning: 'Step-by-step power-on and functional testing of a newly built circuit or chip.' },
    ],
    quiz: [
      {
        question: 'Which two logic gates combine to build a 1-bit Binary Half-Adder (producing Sum and Carry)?',
        options: ['Two NOT gates', 'One XOR gate (for Sum) and one AND gate (for Carry)', 'One Resistor and one Capacitor', 'One Diode and one LED'],
        correctIndex: 1,
        explanation: 'In binary addition, `Sum = A XOR B` and `Carry = A AND B`.',
      },
      {
        question: 'When sizing a resistor to protect an LED (2 V drop, 15 mA target) on a 5 V supply, what resistor value should you choose?',
        options: ['1 Ω', '200 Ω ((5 V - 2 V) / 0.015 A)', '10 MΩ', '0 Ω short'],
        correctIndex: 1,
        explanation: 'The resistor drops 5 V - 2 V = 3 V; by Ohm’s Law, R = 3 V / 0.015 A = 200 Ω.',
      },
    ],
  },
  {
    id: 'practical-knowledge-checks',
    code: '24',
    trackId: 'practical-learning',
    title: 'Knowledge checks',
    tagline: 'Rapid active-recall flashcards and instant concept checks across all Original and Additional foundation topics',
    estimatedMinutes: 7,
    animationKind: 'vlsi-scale',
    animationTitle: 'Animated Active-Recall Concept Mastery Loop',
    animationSteps: [
      { title: 'Recall First', caption: 'Read the engineering question and form your answer mentally before flipping the card.' },
      { title: 'Verify & Connect', caption: 'Reveal the crisp explanation and real-world chip example immediately.' },
      { title: 'Mark Mastered', caption: 'Track mastered concepts and focus review time on tricky areas before the assessment.' },
    ],
    simulationKind: 'knowledge-flashcards',
    simulationTitle: 'Interactive Active-Recall Knowledge Check Deck',
    simulationPrompt: 'Filter by Original or Additional Foundation, flip cards to test recall, and mark each core concept mastered.',
    plainEnglishIntro:
      'Active recall is scientifically proven to lock technical concepts into long-term memory far faster than passive re-reading. Drill yourself across electronics, semiconductors, transistors, signals, memory, packaging, and chip evolution before taking the final Chapter Assessment.',
    analogyTitle: 'Mental Circuit Calibration',
    analogyBody:
      'Just like a high-speed chip runs quick self-calibration before full operation, rapid knowledge checks tune up your fundamentals before graded exams.',
    takeaways: [
      'Self-test 12 high-yield foundation questions with instant flip-to-verify answers',
      'Spot any weak links between device physics, digital gates, signals, and packaging',
      'Prepare confidently for 80%+ mastery on the final Chapter Assessment',
    ],
    concepts: [
      {
        title: 'Recall Beats Recognition',
        explanation: 'Trying to explain what a MOSFET or Nyquist limit does from memory exposes gaps immediately.',
        realWorldExample: 'Technical VLSI interviews ask you to explain fundamentals cleanly on a whiteboard.',
      },
      {
        title: 'Cross-Layer Linking',
        explanation: 'Connect how silicon doping enables transistors, which build CMOS gates, which assemble into SoCs.',
        realWorldExample: 'Strong engineers move effortlessly between physics, logic, and system levels.',
      },
      {
        title: 'Spaced Review',
        explanation: 'Revisiting tricky cards a day later cements concepts permanently.',
        realWorldExample: 'Keep revisiting foundational units (`V = I·R`, `P = V·I`, `2^N`) until automatic.',
      },
    ],
    keyTerms: [
      { term: 'Active Recall', meaning: 'Retrieving answers from memory before seeing hints to strengthen retention.' },
      { term: 'Self-Test', meaning: 'Low-stakes mastery check identifying topics needing another look.' },
      { term: 'Concept Fluency', meaning: 'Ability to explain hardware concepts clearly without jargon confusion.' },
    ],
    quiz: [
      {
        question: 'Which statement accurately links transistors, logic gates, and integrated circuits?',
        options: [
          'Logic gates are made of wooden switches, not transistors',
          'MOSFET transistors combine to form CMOS logic gates, and billions of gates integrate onto a silicon IC',
          'Integrated circuits contain no transistors',
          'Transistors are larger than entire computer chips',
        ],
        correctIndex: 1,
        explanation: 'Modern chips follow a clean hierarchy: doped silicon -> MOSFET transistors -> CMOS logic gates -> functional blocks -> SoC.',
      },
      {
        question: 'Which pair correctly matches a chip memory type to its key trait?',
        options: [
          'SRAM = non-volatile slow storage',
          'NAND Flash = non-volatile storage that keeps data when power is OFF',
          'DRAM = needs zero capacitors',
          'Registers = slowest memory on Earth',
        ],
        correctIndex: 1,
        explanation: 'NAND Flash retains trapped charge without power, whereas SRAM and DRAM are volatile.',
      },
    ],
  },
  {
    id: 'practical-chapter-assessment',
    code: '25',
    trackId: 'practical-learning',
    title: 'Chapter assessment',
    tagline: 'Comprehensive 10-question graded Introduction to VLSI assessment with instant diagnostics and saved best score',
    estimatedMinutes: 10,
    animationKind: 'vlsi-scale',
    animationTitle: 'Introduction to VLSI Capstone Readiness Check',
    animationSteps: [
      { title: 'Original Foundation', caption: 'Tests circuits, components, semiconductors, transistors, CMOS gates, and chip fabrication.' },
      { title: 'Additional Foundation', caption: 'Tests Ohm’s Law, analog/digital signals, sensors, memory, MCUs, architecture, packaging, and evolution.' },
      { title: 'Instant Grade & Review', caption: 'Earn 80%+ to certify your Introduction to VLSI mastery and unlock full module completion.' },
    ],
    simulationKind: 'chapter-assessment-exam',
    simulationTitle: 'Graded 10-Question Introduction to VLSI Chapter Assessment',
    simulationPrompt: 'Answer all 10 questions spanning Original Foundation and Additional Foundation, submit for grading, and review explanations.',
    plainEnglishIntro:
      'Put your entire Introduction to VLSI foundation to the test! This 10-question comprehensive chapter assessment validates your grasp of electronics, semiconductors, transistors, logic gates, analog/digital signals, memory, chip architecture, packaging, manufacturing, and evolution.',
    analogyTitle: 'Tape-Out Sign-Off Check',
    analogyBody:
      'Before a chip leaves for the foundry, it passes final sign-off verification. Scoring 80% or higher certifies you are ready to dive deeper into Semiconductor Fundamentals and Digital Electronics.',
    takeaways: [
      'Complete 10 curated questions covering every Original and Additional foundation pillar',
      'Review step-by-step explanations for every single answer immediately upon submission',
      'Save your best assessment score automatically to your local progress tracker',
    ],
    concepts: [
      {
        title: 'Breadth Across All Pillars',
        explanation: 'Questions sample device physics, circuits, signals, logic, architecture, packaging, and manufacturing.',
        realWorldExample: 'Mirrors real foundational VLSI campus and entry-level screening assessments.',
      },
      {
        title: 'Diagnostic Feedback',
        explanation: 'Every missed question points back to the exact engineering reasoning so you close gaps immediately.',
        realWorldExample: 'Turning mistakes into clear explanations is the fastest way to level up.',
      },
      {
        title: '80% Mastery Benchmark',
        explanation: 'Aim for at least 8 out of 10 correct answers before moving to Module 02: Semiconductor Fundamentals.',
        realWorldExample: 'Retake as many times as needed to reach 100% fluency.',
      },
    ],
    keyTerms: [
      { term: 'Mastery Threshold', meaning: '80% (8/10) target score demonstrating strong foundational VLSI readiness.' },
      { term: 'Cumulative Review', meaning: 'Testing concepts from all chapters together to verify holistic understanding.' },
      { term: 'Next Module', meaning: 'Module 02: Semiconductor Fundamentals builds directly upon these concepts.' },
    ],
    quiz: [
      {
        question: 'Ready to lock in your foundation? What score certifies Mastery on the 10-question Chapter Assessment above?',
        options: ['30% (3/10)', '50% (5/10)', '80% or higher (8/10+)', '10% (1/10)'],
        correctIndex: 2,
        explanation: 'Scoring 80% or higher on the 10-question Chapter Assessment confirms strong mastery across all Introduction to VLSI topics.',
      },
    ],
  },
];

export const INTRO_CHAPTER_ASSESSMENT_BANK: IntroQuizItem[] = [
  {
    question: 'What must be true for electric current to flow continuously through an electronic circuit?',
    options: [
      'The circuit must have an open gap with no return path',
      'The circuit must form a complete closed conducting loop connected to a voltage source',
      'The circuit must contain only insulators',
      'Ground must be disconnected completely',
    ],
    correctIndex: 1,
    explanation: 'Electric charge flows continuously only around a closed conducting path from supply through load back to return/ground.',
  },
  {
    question: 'Why does doping pure silicon with Phosphorus (5 valence electrons) increase its conductivity?',
    options: [
      'It turns silicon into glass',
      'Each Phosphorus atom contributes a free mobile electron, creating N-type silicon',
      'It removes all atoms from the crystal',
      'It blocks all current permanently',
    ],
    correctIndex: 1,
    explanation: 'Four electrons bond with neighboring silicon atoms while the extra 5th electron moves freely as a negative charge carrier.',
  },
  {
    question: 'In a MOSFET transistor, which terminal uses an electric field across a thin oxide insulator to switch the channel ON or OFF?',
    options: ['Drain', 'Source', 'Gate', 'Copper lid'],
    correctIndex: 2,
    explanation: 'Voltage on the insulated Gate terminal attracts or repels carriers beneath the oxide to open or close the Source-Drain channel.',
  },
  {
    question: 'How many transistors form a standard 2-input CMOS NAND gate?',
    options: ['2 transistors', '4 transistors (2 parallel PMOS + 2 series NMOS)', '8 transistors', '1 transistor'],
    correctIndex: 1,
    explanation: 'Two parallel PMOS pull-up transistors and two series NMOS pull-down transistors implement a 4-transistor CMOS NAND gate.',
  },
  {
    question: 'Using Ohm’s Law and Power (`V = I·R`, `P = V·I`), what current and power result from applying 4 V across a 200 Ω resistor?',
    options: ['20 mA and 80 mW', '800 A and 3200 W', '50 mA and 200 mW', '2 mA and 8 mW'],
    correctIndex: 0,
    explanation: 'I = 4 V / 200 Ω = 0.02 A (20 mA); P = 4 V × 0.02 A = 0.08 W (80 mW).',
  },
  {
    question: 'What are the two steps an ADC performs to turn a continuous analog wave into a digital binary stream?',
    options: [
      'Etching and Packaging',
      'Sampling (in time) and Quantization (into discrete binary levels)',
      'Soldering and Cooling',
      'Doping and Polishing',
    ],
    correctIndex: 1,
    explanation: 'Sampling captures periodic time snapshots (>2× highest frequency), and quantization rounds each snapshot to an N-bit binary value.',
  },
  {
    question: 'Which memory type is fastest and sits right next to CPU cores as L1/L2 cache using 6-transistor bitcells?',
    options: ['NAND Flash SSD', 'SRAM (Static RAM)', 'DRAM', 'Optical Disc'],
    correctIndex: 1,
    explanation: '6T SRAM delivers sub-nanosecond access without refresh cycles, making it ideal for on-chip processor caches.',
  },
  {
    question: 'How does an FPGA differ from a custom-manufactured ASIC?',
    options: [
      'An FPGA cannot run digital logic',
      'An FPGA’s internal logic can be reprogrammed after manufacturing, whereas an ASIC is permanently fabricated for peak PPA at high volume',
      'An ASIC is reprogrammed every time you reboot',
      'FPGAs do not use silicon',
    ],
    correctIndex: 1,
    explanation: 'FPGAs provide instant hardware reconfigurability with zero mask NRE; ASICs deliver superior power, speed, and low unit cost at mass scale.',
  },
  {
    question: 'Inside a Flip-Chip BGA package, what is the role of the multi-layer organic substrate?',
    options: [
      'Generating EUV lithography light',
      'Fanning tiny microscopic silicon die micro-bumps out to wider motherboard solder balls',
      'Replacing the CPU ALU',
      'Blocking all heat from escaping',
    ],
    correctIndex: 1,
    explanation: 'The substrate routes ultra-fine die-bump pitches smoothly out to board-friendly BGA solder ball pitches.',
  },
  {
    question: 'Which fabrication step uses extreme ultraviolet (EUV) light and photomasks to print nanometer circuit patterns onto a silicon wafer?',
    options: ['Wafer Dicing', 'Photolithography', 'Wirebonding', 'Final Binning'],
    correctIndex: 1,
    explanation: 'Photolithography transfers mask patterns onto light-sensitive photoresist on the silicon wafer, repeated for dozens of layers.',
  },
];
