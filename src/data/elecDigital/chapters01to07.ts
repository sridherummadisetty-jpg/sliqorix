import type { ElecDigitalChapter } from './types.ts';

export const ELEC_DIGITAL_CHAPTERS_01_TO_07: ElecDigitalChapter[] = [
  {
    number: 1,
    code: '01',
    id: 'intro-electrical-electronic-eng',
    title: 'Introduction to Electrical and Electronic Engineering',
    tagline: 'How electrical energy and electronic information signals come together to power everything from grids to gigahertz processors.',
    estimatedMinutes: 6,
    labKind: 'ee-domain-map',
    labTitle: 'Electrical vs. Electronics vs. VLSI Scope Explorer',
    labPrompt: 'Select each engineering layer to compare its voltage/power scale, core components, and link to chip design.',
    learningObjectives: [
      'Distinguish Electrical Engineering (power delivery) from Electronic Engineering (information processing)',
      'Trace how analog signals, power supplies, and digital logic collaborate inside real hardware',
      'Explain why circuit fundamentals remain essential for every VLSI, RTL, and physical design engineer',
    ],
    plainEnglishIntro:
      'Electrical engineering focuses on generating, delivering, and converting electrical energy, while electronic engineering uses tiny, precisely shaped currents and voltages to sense, amplify, compute, and communicate information. Modern microchips unite both worlds—delivering clean power to billions of digital and analog electronic circuits on a fingernail-sized silicon die.',
    analogyTitle: 'Plumbing Power vs. Musical Information',
    analogyBody:
      'Think of electrical power like the high-pressure city water main entering a concert hall, and electronics like the delicate acoustic vibrations of a violin. One supplies reliable energy; the other carries rich information—and a modern chip needs both working flawlessly.',
    coreConcepts: [
      {
        title: 'Electrical vs. Electronic Systems',
        beginnerExplanation:
          'Electrical systems move substantial energy to do work (motors, power grids, chargers). Electronic systems manipulate small voltages and currents using semiconductors to process audio, radio waves, and binary data.',
        engineeringNote:
          'Power integrity (PDN) in a 700 W AI GPU is a massive electrical engineering challenge sitting right next to 0.75 V nanometer CMOS electronics.',
        realWorldExample:
          'A smartphone charger converts 120–240 V AC wall power (electrical) into regulated 5–20 V DC to run a 0.8 V mobile processor (electronic).',
      },
      {
        title: 'Closed Loops, Ground & Signal Paths',
        beginnerExplanation:
          'Electricity only flows when it has a complete closed path from source, through a circuit, and back to a common reference called Ground (0 V).',
        engineeringNote:
          'Every high-speed signal also requires a nearby return current path—poor return paths create ground bounce and electromagnetic interference (EMI).',
        realWorldExample:
          'Printed circuit boards (PCBs) and IC packages dedicate entire copper planes to Ground and V_DD to keep return loops ultra-short.',
      },
      {
        title: 'The Bridge to VLSI Design',
        beginnerExplanation:
          'Digital 1s and 0s are not abstract math—they are physical voltages charging and discharging tiny wire capacitances through resistive transistor switches.',
        engineeringNote:
          'Timing closure, signal integrity (crosstalk), clock tree synthesis, and IR drop are all direct applications of basic circuit theory.',
        realWorldExample:
          'Every standard logic cell in a 3 nm library is characterized using SPICE circuit equations (R, C, V, I) before digital synthesis ever runs.',
      },
    ],
    visualSteps: [
      {
        title: 'Energy Generation & Power Delivery',
        narration: 'High-efficiency electrical systems step voltage down cleanly to supply steady energy with minimal heat loss.',
        takeaway: 'Clean power rails are the foundation of reliable electronics.',
      },
      {
        title: 'Analog Sensing & Signal Processing',
        narration: 'Electronic circuits amplify weak real-world signals (voice, light, radio) and convert them into digital numbers.',
        takeaway: 'Electronics shapes tiny voltages to carry precise information.',
      },
      {
        title: 'Integrated Digital & VLSI Systems',
        narration: 'Billions of tiny electronic switches execute software, AI models, and wireless protocols on a single chip.',
        takeaway: 'Every VLSI chip is a symphony of electrical power + analog interfaces + digital computation.',
      },
    ],
    keyTerms: [
      {
        term: 'Closed Circuit',
        simpleMeaning: 'An unbroken conductive loop allowing electric current to leave a source, perform work, and return.',
        whereUsed: 'All electrical wiring, PCBs, and on-chip power/signal paths.',
      },
      {
        term: 'Ground (GND / 0 V)',
        simpleMeaning: 'The shared zero-volt reference node against which all circuit voltages are measured.',
        whereUsed: 'Every schematic, oscilloscope probe, PCB plane, and IC pinout.',
      },
      {
        term: 'Signal Integrity',
        simpleMeaning: 'Maintaining clean, distortion-free voltage waveforms as fast electronic signals travel across wires.',
        whereUsed: 'High-speed PCB routing, DDR memory interfaces, and VLSI clock networks.',
      },
    ],
    quiz: [
      {
        question: 'What is the primary distinction between Electrical systems and Electronic systems?',
        options: [
          'Electrical systems focus on delivering/converting energy, while electronic systems use semiconductors to process information signals',
          'Electronic systems never use voltage or current',
          'Electrical systems only operate using binary 1s and 0s',
        ],
        correctIndex: 0,
        explanation: 'Power delivery is electrical engineering; amplifying, sensing, and computing with semiconductors is electronic engineering.',
      },
      {
        question: 'Why must digital VLSI engineers still understand fundamental electrical circuits?',
        options: [
          'Because logic 1s and 0s are physical voltages charging wire capacitances through transistor resistances',
          'Because Verilog syntax requires hand-soldering resistors',
          'They do not—digital chips have zero resistance or capacitance',
        ],
        correctIndex: 0,
        explanation: 'Chip speed (RC delay), power dissipation, and IR drop are governed directly by basic electrical circuit laws.',
      },
    ],
  },
  {
    number: 2,
    code: '02',
    id: 'basic-electrical-quantities-units',
    title: 'Basic Electrical Quantities and Units',
    tagline: 'Mastering Charge (C), Voltage (V), Current (A), Resistance (Ω), Energy (J), Power (W), and engineering prefixes from femto to giga.',
    estimatedMinutes: 7,
    labKind: 'units-prefix-lab',
    labTitle: 'Engineering Units, Prefixes & Charge-Current Calculator',
    labPrompt: 'Convert between VLSI-scale prefixes (p, n, μ, m, k, M, G) and compute charge transferred by a current pulse.',
    learningObjectives: [
      'Define Charge (Q), Voltage (V), Current (I), Resistance (R), Power (P), and Energy (E) with exact SI units',
      'Distinguish conventional current flow (+ to −) from physical electron flow (− to +)',
      'Fluently convert micro, nano, pico, and femto quantities used daily in chip datasheets',
    ],
    plainEnglishIntro:
      'Before analyzing any circuit, you need the exact vocabulary of electricity. Just five core quantities—Charge, Voltage, Current, Resistance, and Power—describe virtually every electrical phenomenon in the universe, from a lightning bolt to a 10-femtofarad transistor gate inside a CPU.',
    analogyTitle: 'The Mountain Waterfall',
    analogyBody:
      'Charge (Coulombs) is the volume of water. Voltage (Volts) is the height of the waterfall pushing water downward. Current (Amperes) is how many liters pour past each second. Resistance (Ohms) is the rocks narrowing the channel.',
    coreConcepts: [
      {
        title: 'Charge (Q), Current (I) & Voltage (V)',
        beginnerExplanation:
          'Charge is measured in Coulombs (C). Current is the rate of charge flow: 1 Ampere (A) = 1 Coulomb passing per second (I = dQ/dt). Voltage is the electrical pressure (energy per unit charge): 1 Volt = 1 Joule/Coulomb.',
        engineeringNote:
          'Voltage is ALWAYS measured *between two points* (potential difference), whereas current flows *through* a branch.',
        realWorldExample:
          'A USB-C fast charger pushing 3 A at 20 V delivers 60 Joules every second (60 W) into a laptop battery.',
      },
      {
        title: 'Conventional Current vs. Electron Flow',
        beginnerExplanation:
          'Historically, Benjamin Franklin defined current as flowing from (+) to (−) before electrons were discovered. Today, all circuit diagrams, KCL equations, and diode arrows still use Conventional Current (+ → −), even though physical electrons drift (− → +) in wires.',
        engineeringNote:
          'Sticking strictly to passive sign convention (current enters the + voltage terminal of a load) prevents sign mistakes in power calculations.',
        realWorldExample:
          'The triangle arrow on a diode or BJT symbol always points in the direction of conventional current flow.',
      },
      {
        title: 'Engineering Prefixes in VLSI (f, p, n, μ, m, k, M, G)',
        beginnerExplanation:
          'Microchips deal with extreme scales: picoseconds (10⁻¹² s), femtofarads (10⁻¹⁵ F), microamps (10⁻⁶ A), and gigahertz (10⁹ Hz). Being fluent in powers of 10³ makes circuit math effortless.',
        engineeringNote:
          'Quick VLSI sanity rule: 1 kΩ × 1 pF = 1 ns; 1 MΩ × 1 fF = 1 ns; 1 V / 1 kΩ = 1 mA.',
        realWorldExample:
          'A 3 GHz CPU has a clock period of 1 / (3 × 10⁹ Hz) = 333 picoseconds (ps)!',
      },
    ],
    keyFormula: {
      equation: 'I = Q / t  (A)   |   V = E / Q  (V)   |   P = E / t = V · I  (W)',
      name: 'Fundamental Electrical Definitions',
      meaning: 'Connects charge, time, energy, voltage, current, and power into one unified SI system.',
      variables: [
        { symbol: 'Q (C)', meaning: 'Electric charge in Coulombs (1 C ≈ 6.24 × 10¹⁸ electrons)' },
        { symbol: 'I (A)', meaning: 'Current in Amperes (Coulombs per second)' },
        { symbol: 'V (V)', meaning: 'Voltage in Volts (Joules per Coulomb)' },
      ],
    },
    visualSteps: [
      {
        title: 'Voltage Creates Electrical Pressure',
        narration: 'A voltage difference between two terminals pushes charges to move around a closed path.',
        takeaway: 'No voltage difference means zero net push (and zero current in a resistor).',
      },
      {
        title: 'Current Measures Rate of Charge Flow',
        narration: 'Counting how many coulombs pass a wire cross-section per second gives current in Amperes (I = ΔQ / Δt).',
        takeaway: 'Use an ammeter in series to measure current, and a voltmeter in parallel to measure voltage.',
      },
      {
        title: 'Power = Pressure × Flow Rate',
        narration: 'Multiplying Volts (J/C) by Amperes (C/s) cancels Coulombs and yields Watts (Joules/second).',
        takeaway: 'Energy (Joules or Watt-hours) is Power integrated over time—what drains your battery.',
      },
    ],
    keyTerms: [
      {
        term: 'Voltage (V)',
        simpleMeaning: 'Electrical potential energy difference per unit charge between two points, measured in Volts (V).',
        whereUsed: 'Power rails (V_DD), logic levels, and signal amplitudes.',
      },
      {
        term: 'Current (I)',
        simpleMeaning: 'The rate of flow of electric charge through a conductor, measured in Amperes (A).',
        whereUsed: 'Wire sizing, power budgets, and transistor drive strength.',
      },
      {
        term: 'Power vs. Energy',
        simpleMeaning: 'Power (Watts) is how fast energy is used right now; Energy (Joules / Wh) is total power spent over time.',
        whereUsed: 'CPU thermal design power (TDP in W) vs. smartphone battery capacity (Wh).',
      },
    ],
    quiz: [
      {
        question: 'If a steady current of 2 mA flows into a capacitor for 5 ms, how much electric charge Q is transferred?',
        options: ['10 microcoulombs (10 μC)', '10 coulombs (10 C)', '0.4 coulombs'],
        correctIndex: 0,
        explanation: 'Q = I × t = (2 × 10⁻³ A) × (5 × 10⁻³ s) = 10 × 10⁻⁶ C = 10 μC.',
      },
      {
        question: 'What is the clock period (T = 1/f) of a 2.5 GHz microprocessor?',
        options: ['400 picoseconds (0.4 ns)', '2.5 milliseconds', '40 microseconds'],
        correctIndex: 0,
        explanation: 'T = 1 / (2.5 × 10⁹ Hz) = 0.4 × 10⁻⁹ s = 400 ps.',
      },
    ],
  },
  {
    number: 3,
    code: '03',
    id: 'basic-circuit-elements',
    title: 'Basic Circuit Elements',
    tagline: 'Meet the core building blocks of every schematic: Voltage/Current Sources, Resistors, Capacitors, Inductors, Diodes, and Transistors.',
    estimatedMinutes: 7,
    labKind: 'circuit-elements-lab',
    labTitle: 'Active & Passive Circuit Element Inspector',
    labPrompt: 'Click any circuit element to inspect its schematic symbol, V–I behavior, passive/active class, and how it appears inside an IC.',
    learningObjectives: [
      'Classify circuit elements into Active (power/gain) vs. Passive (consume or store energy)',
      'Recognize standard schematic symbols and V–I laws for R, C, L, sources, diodes, and transistors',
      'Identify ideal vs. real-world non-ideal behaviors (internal source resistance, parasitic capacitance)',
    ],
    plainEnglishIntro:
      'Every electronic circuit—from a flashlight to a supercomputer motherboard—is assembled from a small alphabet of standard circuit elements. Knowing what each element does to voltage and current lets you read any schematic like a fluent language.',
    analogyTitle: 'Mechanical Counterparts',
    analogyBody:
      'A Resistor acts like friction (turns motion into heat), a Capacitor acts like a spring or water tank (stores potential energy), an Inductor acts like a heavy flywheel (resists sudden speed changes), and a Transistor acts like a power-steering valve.',
    coreConcepts: [
      {
        title: 'Passive Elements: R, C, and L',
        beginnerExplanation:
          'Passive components cannot amplify power—they either dissipate energy as heat (Resistors) or temporarily store and release energy in electric fields (Capacitors) or magnetic fields (Inductors).',
        engineeringNote:
          'Even when not explicitly drawn, every nanometer metal wire on a chip has parasitic resistance (R) and capacitance (C) that slow down signals.',
        realWorldExample:
          'Decoupling capacitors placed right next to CPU power pins act as local energy reservoirs during sudden current spikes.',
      },
      {
        title: 'Active Elements: Sources, Transistors & Op-Amps',
        beginnerExplanation:
          'Active components supply energy (batteries, voltage regulators) or use an external power supply to amplify weak signals and switch currents electronically (BJTs, MOSFETs, Op-Amps).',
        engineeringNote:
          'Independent sources provide fixed V or I; dependent (controlled) sources model transistor gain (like g_m · v_gs) during small-signal analysis.',
        realWorldExample:
          'A MOSFET acts as an active switch in digital logic and an active voltage-controlled current source in analog amplifiers.',
      },
      {
        title: 'Ideal Models vs. Real Physical Parts',
        beginnerExplanation:
          'Textbooks start with ideal batteries (zero internal resistance) and ideal wires (zero ohms). Real batteries sag slightly under heavy load because of internal resistance, and real capacitors have tiny leakage and series inductance.',
        engineeringNote:
          'Modeling a real power supply as an ideal V_S in series with R_internal instantly explains voltage droop (IR drop) under heavy CPU load.',
        realWorldExample:
          'When a smartphone battery ages, its internal resistance rises—causing sudden voltage drops and shutdowns during peak camera flash.',
      },
    ],
    visualSteps: [
      {
        title: 'Energy Suppliers (Sources)',
        narration: 'Independent Voltage and Current sources inject electrical energy into the network to power every load.',
        takeaway: 'Real sources always include small internal series resistance.',
      },
      {
        title: 'Passive Energy Handlers (R, C, L)',
        narration: 'Resistors limit current and drop voltage; Capacitors buffer voltage; Inductors smooth current.',
        takeaway: 'R, C, and L shape filtering, timing delays, and power stability.',
      },
      {
        title: 'Active Semiconductor Controllers',
        narration: 'Diodes steer current one way; Transistors switch and amplify signals to build logic and analog ICs.',
        takeaway: 'Combining active transistors with passive networks builds all modern electronics.',
      },
    ],
    keyTerms: [
      {
        term: 'Passive Component',
        simpleMeaning: 'A component (R, C, L) that only dissipates or temporarily stores energy without providing net power gain.',
        whereUsed: 'Filters, dividers, timing networks, and chip parasitics.',
      },
      {
        term: 'Active Component',
        simpleMeaning: 'A component (source, transistor, op-amp) capable of supplying energy or amplifying a signal.',
        whereUsed: 'Amplifiers, voltage regulators, and digital CMOS logic.',
      },
      {
        term: 'Parasitic Element',
        simpleMeaning: 'Unintentional resistance, capacitance, or inductance physically present in real wires and packages.',
        whereUsed: 'VLSI parasitic extraction (SPEF) and high-speed timing analysis.',
      },
    ],
    quiz: [
      {
        question: 'Which three components make up the classic Passive linear circuit elements?',
        options: [
          'Resistor (R), Capacitor (C), and Inductor (L)',
          'Battery, MOSFET, and Op-Amp',
          'LED, CPU, and FPGA',
        ],
        correctIndex: 0,
        explanation: 'Resistors dissipate energy while Capacitors and Inductors store energy in electric and magnetic fields—none provide power gain.',
      },
      {
        question: 'Why does a real battery’s terminal voltage dip slightly when a heavy load turns on?',
        options: [
          'Current flowing through the battery’s internal series resistance causes an internal voltage drop (I · R_int)',
          'The battery loses its schematic symbol',
          'Resistors generate extra voltage when heated',
        ],
        correctIndex: 0,
        explanation: 'V_terminal = V_open − I · R_internal; higher load current creates a larger internal drop.',
      },
    ],
  },
  {
    number: 4,
    code: '04',
    id: 'ohms-law-electrical-power',
    title: "Ohm's Law and Electrical Power",
    tagline: 'The single most-used equation in electronics (V = I·R) plus power dissipation (P = V·I = I²R = V²/R) and chip IR drop.',
    estimatedMinutes: 7,
    labKind: 'ohms-power-lab',
    labTitle: "Interactive Ohm's Law & Thermal Power Workbench",
    labPrompt: 'Adjust Supply Voltage (V) and Load Resistance (R) to calculate Current (I), Power Dissipation (P), and resistor thermal stress live.',
    learningObjectives: [
      "Apply Ohm's Law (V = I·R) cleanly in all three algebraic forms",
      'Compute electrical power using P = V·I, P = I²R, and P = V²/R and check component wattage ratings',
      'Connect Ohm’s Law directly to IR drop across chip power grids and LED current-limiting resistors',
    ],
    plainEnglishIntro:
      'Ohm’s Law is the heartbeat of circuit analysis: for a linear resistor, doubling the voltage doubles the current, while doubling the resistance cuts the current in half. Combine it with electrical power (P = V·I), and you can size every resistor, wire, and heat sink safely.',
    analogyTitle: 'Squeezing a Hose Nozzle',
    analogyBody:
      'Water pressure (V) pushes water flow (I) through a nozzle restriction (R). Crank up the pressure and flow rises proportionally; tighten the nozzle and flow drops—while friction at the nozzle turns wasted pressure into heat (Power = I²R).',
    coreConcepts: [
      {
        title: "Ohm's Law (V = I · R)",
        beginnerExplanation:
          'Voltage across a resistor equals Current multiplied by Resistance. Knowing any two values immediately unlocks the third: I = V/R and R = V/I.',
        engineeringNote:
          'Ohmic devices have a straight-line I–V plot through the origin; non-linear semiconductor devices (diodes, MOSFETs) do NOT obey constant-R Ohm’s Law across all voltages.',
        realWorldExample:
          'To drive a 2 V red LED at 10 mA from a 5 V supply, the resistor must drop 3 V → R = 3 V / 0.01 A = 300 Ω.',
      },
      {
        title: 'Three Equivalent Power Formulas',
        beginnerExplanation:
          'Power dissipated as heat in a resistor is P = V·I. Substituting Ohm’s Law gives P = I²·R (great when you know current) and P = V²/R (great when you know voltage).',
        engineeringNote:
          'Notice the squared terms! Doubling current through a wire quadruples heat loss (I²R)—which is why high-power lines and servers transmit power at high voltage (48 V / kV) to keep current low.',
        realWorldExample:
          'A standard ¼-watt (0.25 W) resistor dissipating 0.8 W will quickly overheat and burn unless upgraded to a 1 W or 2 W part.',
      },
      {
        title: 'IR Drop Inside Nanometer Microchips',
        beginnerExplanation:
          'On-chip power wires have small resistance (mΩ to Ω), yet a processor can draw 100+ Amps! By Ohm’s Law, V_drop = I · R steals supply voltage before it reaches the transistors.',
        engineeringNote:
          'Excessive IR drop lowers effective V_DD at standard cells, slowing gate switching and causing mysterious timing failures on silicon.',
        realWorldExample:
          'Physical design engineers run IR-drop signoff (RedHawk / Voltus) to ensure voltage sag stays under ~3–5% of V_DD across the entire die.',
      },
    ],
    keyFormula: {
      equation: 'V = I · R    |    P = V · I = I² · R = V² / R',
      name: "Ohm's Law & Joule Heating Power",
      meaning: 'Relates voltage, current, resistance, and power dissipation as heat in any linear resistive path.',
      variables: [
        { symbol: 'V', meaning: 'Voltage drop across the resistor (Volts)' },
        { symbol: 'I', meaning: 'Current flowing through the resistor (Amperes)' },
        { symbol: 'P', meaning: 'Power converted into heat (Watts)' },
      ],
    },
    visualSteps: [
      {
        title: 'Linear V–I Slope Equals Conductance',
        narration: 'Sweep voltage across a resistor and current climbs in a straight proportional line (I = V/R).',
        takeaway: 'Higher resistance means a flatter slope (less current per volt).',
      },
      {
        title: 'Power Scales Quadratically with V or I',
        narration: 'Doubling voltage across a fixed resistor doubles current AND doubles voltage—multiplying heat by 4×!',
        takeaway: 'Always check P against the resistor’s wattage rating (e.g. 0.25 W).',
      },
      {
        title: 'Wire Resistance Causes IR Voltage Drop',
        narration: 'Even tiny trace resistance subtracts V_drop = I·R_wire from the voltage reaching your chip.',
        takeaway: 'Wide metal power rails and low-current high-voltage buses minimize wasted I²R heat.',
      },
    ],
    keyTerms: [
      {
        term: "Ohm's Law",
        simpleMeaning: 'The linear proportionality V = I · R linking voltage, current, and resistance in ohmic conductors.',
        whereUsed: 'Every circuit sizing, biasing, and power integrity calculation.',
      },
      {
        term: 'Joule Heating (I²R Loss)',
        simpleMeaning: 'Electrical energy converted directly into heat as current flows through resistance.',
        whereUsed: 'Wire heating, power efficiency, and chip thermal management.',
      },
      {
        term: 'IR Drop',
        simpleMeaning: 'Unwanted supply voltage sag caused by load current passing through power-grid resistance.',
        whereUsed: 'VLSI power delivery network (PDN) signoff and PCB trace design.',
      },
    ],
    quiz: [
      {
        question: 'If a 10 V supply connects across a 100 Ω resistor, how much current flows and how much power is dissipated as heat?',
        options: [
          '0.1 A (100 mA) and 1.0 W',
          '10 A and 100 W',
          '0.01 A and 0.1 W',
        ],
        correctIndex: 0,
        explanation: 'I = V/R = 10/100 = 0.1 A, and P = V·I = 10 × 0.1 = 1.0 W.',
      },
      {
        question: 'If current flowing through a wire doubles, how much does its wasted resistive heat (P = I²R) increase?',
        options: ['It stays the same', 'It doubles (2×)', 'It quadruples (4×)'],
        correctIndex: 2,
        explanation: 'Because resistive heat scales with I², doubling current multiplies power loss by 2² = 4×.',
      },
    ],
  },
  {
    number: 5,
    code: '05',
    id: 'series-parallel-circuits',
    title: 'Series and Parallel Circuits',
    tagline: 'How resistors combine in chains and branches—unlocking Voltage Dividers, Current Dividers, and CMOS pull-up/down networks.',
    estimatedMinutes: 7,
    labKind: 'series-parallel-lab',
    labTitle: 'Series, Parallel & Voltage Divider Workbench',
    labPrompt: 'Adjust V_IN, R1, and R2 to compare Series (Voltage Divider) vs. Parallel (Current Divider) equivalents and branch currents live.',
    learningObjectives: [
      'Compute equivalent resistance for Series (R_eq = R1 + R2) and Parallel (1/R_eq = 1/R1 + 1/R2) networks',
      'Design and use Voltage Dividers and Current Dividers fluently',
      'Apply series/parallel intuition to CMOS NAND/NOR transistor stacking and parallel wire routing',
    ],
    plainEnglishIntro:
      'Complex schematics are almost always combinations of two basic wiring patterns: Series (end-to-end along one path) and Parallel (side-by-side sharing the same two nodes). Mastering both patterns instantly unlocks voltage dividers, current sharing, and how stacked transistors behave inside logic gates.',
    analogyTitle: 'Single-Lane Tollbooths vs. Multi-Lane Highway',
    analogyBody:
      'Series resistors are tollbooths placed one after another on a single lane—every car must pass all of them, so total delay adds up. Parallel resistors are extra open lanes side-by-side—adding another lane always makes total traffic flow easier (lower total resistance).',
    coreConcepts: [
      {
        title: 'Series Circuits & Voltage Divider Rule',
        beginnerExplanation:
          'In series, the EXACT SAME current flows through every component, while total voltage splits proportionally across them. Total resistance simply adds: R_total = R1 + R2 + …',
        engineeringNote:
          'Voltage Divider: V_out = V_in · R2 / (R1 + R2). Remember that connecting a heavy load in parallel with R2 lowers effective R2 ("loading effect")!',
        realWorldExample:
          'Resistive sensor bridges, reference ladders, and series-stacked NMOS transistors inside a CMOS NAND gate.',
      },
      {
        title: 'Parallel Circuits & Current Divider Rule',
        beginnerExplanation:
          'In parallel, every branch sees the EXACT SAME voltage, while total current splits—more current chooses the lower-resistance branch. Total resistance is ALWAYS smaller than the smallest individual branch!',
        engineeringNote:
          'For two parallel resistors: R_eq = (R1 · R2) / (R1 + R2). Two equal R resistors in parallel simply equal R / 2.',
        realWorldExample:
          'Every outlet in your home—and every logic block tapping V_DD on a microchip—is wired in parallel so each receives full supply voltage.',
      },
      {
        title: 'Series & Parallel Intuition in CMOS Logic',
        beginnerExplanation:
          'When two NMOS transistors stack in series (like a 2-input NAND gate), their ON-resistances add (2R), slowing fall time unless widened. When two PMOS transistors sit in parallel, either one conducts—or both conduct together for R/2!',
        engineeringNote:
          'Standard-cell designers size stacked series transistors 2× wider to match the drive resistance of single parallel transistors.',
        realWorldExample:
          'Multiple parallel vias ("via arrays") are dropped between chip metal layers specifically to cut vertical via resistance.',
      },
    ],
    keyFormula: {
      equation: 'R_series = R1 + R2   |   R_parallel = (R1·R2) / (R1+R2)   |   V_out = V_in · R2 / (R1+R2)',
      name: 'Series, Parallel & Voltage Divider Laws',
      meaning: 'Series shares current and divides voltage; Parallel shares voltage and divides current.',
      variables: [
        { symbol: 'R_series', meaning: 'Always larger than the largest single resistor' },
        { symbol: 'R_parallel', meaning: 'Always smaller than the smallest single resistor' },
        { symbol: 'V_out', meaning: 'Voltage across bottom resistor R2 in a divider' },
      ],
    },
    visualSteps: [
      {
        title: 'Series: One Path, Shared Current',
        narration: 'Resistances add directly (R1 + R2); voltage drops proportionally to each resistor’s share.',
        takeaway: 'Opening any single break in a series loop stops current everywhere.',
      },
      {
        title: 'Parallel: Shared Voltage, Split Current',
        narration: 'Adding another parallel branch opens an extra path for current, reducing overall equivalent resistance.',
        takeaway: 'Parallel loads operate independently off the same V_DD rail.',
      },
      {
        title: 'Series-Parallel Reduction',
        narration: 'Any ladder network simplifies step-by-step by collapsing inner parallel and series pairs into one R_eq.',
        takeaway: 'Used constantly in both PCB circuits and VLSI standard-cell sizing.',
      },
    ],
    keyTerms: [
      {
        term: 'Voltage Divider',
        simpleMeaning: 'Two series resistors that produce an output voltage equal to a chosen fraction of the input voltage.',
        whereUsed: 'Sensor scaling, feedback loops, and transistor biasing.',
      },
      {
        term: 'Current Divider',
        simpleMeaning: 'Parallel branches that split incoming current inversely proportional to each branch’s resistance.',
        whereUsed: 'Power distribution, current-mirror matching, and shunt sensing.',
      },
      {
        term: 'Loading Effect',
        simpleMeaning: 'When connecting a low-resistance load across a voltage divider pulls its output voltage lower than expected.',
        whereUsed: 'Analog interfacing and op-amp buffer design.',
      },
    ],
    quiz: [
      {
        question: 'If you wire a 100 Ω resistor in parallel with a 100 Ω resistor, what is the equivalent resistance?',
        options: ['200 Ω', '100 Ω', '50 Ω'],
        correctIndex: 2,
        explanation: 'Two equal parallel resistors halve the resistance: (100 × 100) / (100 + 100) = 50 Ω.',
      },
      {
        question: 'A 10 V supply drives a series voltage divider with R1 = 3 kΩ (top) and R2 = 1 kΩ (bottom). What is V_out across R2?',
        options: ['2.5 V', '7.5 V', '5.0 V'],
        correctIndex: 0,
        explanation: 'V_out = 10 V × 1 kΩ / (3 kΩ + 1 kΩ) = 10 × 0.25 = 2.5 V.',
      },
    ],
  },
  {
    number: 6,
    code: '06',
    id: 'kirchhoffs-laws-circuit-analysis',
    title: "Kirchhoff's Laws and Circuit Analysis",
    tagline: 'The two conservation laws (KCL and KVL) plus Nodal Analysis and Thevenin Equivalents that solve any circuit—and power SPICE.',
    estimatedMinutes: 8,
    labKind: 'kirchhoff-lab',
    labTitle: 'Interactive KCL Node & KVL Loop Balance Verifier',
    labPrompt: 'Tune source voltage V_S and three resistors (R1, R2, R3) to watch KVL loop voltages sum to 0 V and KCL branch currents balance at Node A.',
    learningObjectives: [
      "Apply Kirchhoff's Current Law (KCL: sum of currents at a node = 0) based on charge conservation",
      "Apply Kirchhoff's Voltage Law (KVL: sum of voltages around a closed loop = 0) based on energy conservation",
      'Understand Nodal Analysis and Thevenin Equivalent circuits used by SPICE simulators',
    ],
    plainEnglishIntro:
      'What happens when a circuit has multiple power sources or bridged networks that are neither simple series nor simple parallel? Gustav Kirchhoff’s two simple conservation laws—KCL and KVL—can solve literally any electrical circuit on Earth, and form the exact mathematical engine inside SPICE simulators.',
    analogyTitle: 'Round-Trip Hike & River Junction',
    analogyBody:
      'KCL is a river fork: every liter per second entering a junction MUST leave through the outgoing branches (water cannot vanish). KVL is a mountain loop hike: climb up 500 m and hike back down two trails to your car—your net elevation change around any closed loop is ALWAYS zero.',
    coreConcepts: [
      {
        title: "Kirchhoff's Current Law (KCL)",
        beginnerExplanation:
          'At any wire junction (node), total current flowing IN equals total current flowing OUT: ΣI_in = ΣI_out. Electric charge cannot pile up or disappear at a wire node.',
        engineeringNote:
          'Modified Nodal Analysis (MNA)—writing one KCL equation per node—is the exact matrix algorithm used by HSPICE, Spectre, and LTspice.',
        realWorldExample:
          'In a BJT, KCL immediately guarantees I_E = I_B + I_C regardless of operating mode.',
      },
      {
        title: "Kirchhoff's Voltage Law (KVL)",
        beginnerExplanation:
          'Walk around any closed circuit loop adding voltage rises (+) and subtracting voltage drops (−): you always return to 0 V (ΣV_loop = 0).',
        engineeringNote:
          'KVL expresses conservation of electrostatic energy per unit charge in lumped circuits.',
        realWorldExample:
          'In a 5 V loop containing a 0.7 V diode and a resistor, KVL guarantees the resistor MUST drop 5.0 − 0.7 = 4.3 V.',
      },
      {
        title: 'Thevenin Equivalent & Superposition',
        beginnerExplanation:
          'Thevenin’s Theorem says ANY messy network of linear resistors and sources behind two terminals can be replaced by a single voltage source V_TH in series with a single resistor R_TH!',
        engineeringNote:
          'VLSI static timing tools model complex logic-gate drivers as simplified Thevenin drivers (V_DD + R_driver) pushing an RC interconnect tree.',
        realWorldExample:
          'Replacing a sensor bridge with its Thevenin (V_TH, R_TH) lets you calculate amplifier loading in one line of arithmetic.',
      },
    ],
    keyFormula: {
      equation: 'KCL:  Σ I_in = Σ I_out     |     KVL:  Σ V_loop = 0',
      name: "Kirchhoff's Two Conservation Laws",
      meaning: 'Charge is conserved at every node (KCL), and energy is conserved around every closed loop (KVL).',
      variables: [
        { symbol: 'Node', meaning: 'Any electrically connected point joining two or more component leads' },
        { symbol: 'Loop', meaning: 'Any closed path starting and ending at the same node' },
        { symbol: 'V_TH, R_TH', meaning: 'Thevenin open-circuit voltage and equivalent output resistance' },
      ],
    },
    visualSteps: [
      {
        title: 'KCL: Charge Conserved at Every Node',
        narration: 'Incoming branch current I1 splits cleanly into I2 + I3 with zero missing current (I1 − I2 − I3 = 0).',
        takeaway: 'Forms the foundation of Nodal Analysis in every SPICE simulator.',
      },
      {
        title: 'KVL: Energy Conserved Around Every Loop',
        narration: 'The battery’s +V_S boost is completely accounted for by the sum of voltage drops around the loop (+V_S − V1 − V2 = 0).',
        takeaway: 'Lets you find unknown component voltages instantly.',
      },
      {
        title: 'Thevenin Simplification',
        narration: 'Collapse an entire multi-resistor network into one equivalent V_TH and R_TH for fast load analysis.',
        takeaway: 'Simplifies complex drivers, sensor interfaces, and VLSI timing models.',
      },
    ],
    keyTerms: [
      {
        term: 'KCL (Current Law)',
        simpleMeaning: 'Total current entering any electrical node equals total current leaving that node.',
        whereUsed: 'Nodal analysis, SPICE matrix solvers, and current budgeting.',
      },
      {
        term: 'KVL (Voltage Law)',
        simpleMeaning: 'The algebraic sum of all voltages around any closed loop equals zero.',
        whereUsed: 'Mesh analysis, biasing loops, and diode/transistor load lines.',
      },
      {
        term: 'Thevenin Equivalent',
        simpleMeaning: 'A simplified model replacing a complex linear two-terminal network with one voltage source V_TH and series resistor R_TH.',
        whereUsed: 'Circuit simplification, impedance matching, and gate-driver modeling.',
      },
    ],
    quiz: [
      {
        question: 'At a wire junction where 12 mA enters from the left and 5 mA exits downward, how much current must exit to the right by KCL?',
        options: ['7 mA', '17 mA', '60 mA'],
        correctIndex: 0,
        explanation: 'By KCL, ΣI_in = ΣI_out → 12 mA = 5 mA + I_right → I_right = 7 mA.',
      },
      {
        question: 'Which physical conservation law underlies Kirchhoff’s Voltage Law (KVL)?',
        options: [
          'Conservation of Energy',
          'Conservation of Mass',
          'Conservation of Angular Momentum',
        ],
        correctIndex: 0,
        explanation: 'Voltage is energy per unit charge; returning to the starting point of a closed loop yields zero net potential energy change.',
      },
    ],
  },
  {
    number: 7,
    code: '07',
    id: 'capacitors-rc-circuits',
    title: 'Capacitors and RC Circuits',
    tagline: 'Storing charge in an electric field, the exponential RC time constant (τ = R·C), low-pass filtering, and why RC delay rules chip speed.',
    estimatedMinutes: 8,
    labKind: 'rc-time-constant-lab',
    labTitle: 'Live RC Charging Curve & Delay Time Constant (τ = R·C) Lab',
    labPrompt: 'Adjust Resistance (R) and Capacitance (C) to watch τ = R·C, 50% digital propagation delay (0.69·RC), and the exponential charging curve update live.',
    learningObjectives: [
      'Explain how a capacitor stores energy in an electric field (Q = C·V and I = C·dV/dt)',
      'Calculate and interpret the RC time constant τ = R·C (63.2% at 1τ, 99.3% at 5τ)',
      'Connect RC delay directly to VLSI logic gate propagation delay (t_pd ≈ 0.69 · R · C) and low-pass filtering',
    ],
    plainEnglishIntro:
      'Resistors respond instantaneously to voltage changes, but Capacitors introduce TIME into electronics. A capacitor stores electric charge between two plates separated by an insulator—meaning its voltage CANNOT jump instantaneously. That single rule explains power-supply smoothing, audio filters, DRAM memory cells, and why every wire on a microchip has a speed limit.',
    analogyTitle: 'Filling a Water Tank Through a Narrow Pipe',
    analogyBody:
      'Think of a Capacitor as a wide storage tank (C) fed by a narrow pipe (R). A wider tank or narrower pipe takes longer to fill—filling quickly at first when empty, then slowing smoothly as back-pressure builds toward full height (V_DD).',
    coreConcepts: [
      {
        title: 'Capacitor Physics: Q = C·V and I = C · dV/dt',
        beginnerExplanation:
          'Capacitance (in Farads, F) measures how much charge a structure holds per volt. When voltage is steady (DC), dV/dt = 0 so an ideal capacitor blocks DC completely (acts like an open circuit). When voltage changes fast, current surges!',
        engineeringNote:
          'Parallel-plate capacitance C = ε · A / d. In MOSFETs, shrinking oxide thickness d increases C_ox, boosting transistor control.',
        realWorldExample:
          'Every single bit of RAM (DRAM) in your computer is literally one tiny microscopic capacitor holding either 0 V (bit 0) or V_DD (bit 1)!',
      },
      {
        title: 'The RC Time Constant (τ = R · C)',
        beginnerExplanation:
          'Charging a capacitor through resistor R follows a smooth exponential curve: V(t) = V_DD · (1 − e^(−t/τ)). After 1τ it reaches 63.2%; after 5τ (>99%) it is considered fully charged.',
        engineeringNote:
          'For digital logic switching, the 50% threshold crossing occurs at t_pd = ln(2)·R·C ≈ 0.69 · R · C!',
        realWorldExample:
          'Long copper routing wires on a 5 nm chip have high resistance and capacitance—engineers insert repeaters (buffers) along long wires to break up quadratic RC wire delay.',
      },
      {
        title: 'RC Low-Pass & High-Pass Filters',
        beginnerExplanation:
          'Because capacitors block slow DC changes and easily pass fast high-frequency changes, pairing R and C creates filters with cutoff frequency f_c = 1 / (2πRC).',
        engineeringNote:
          'Series R + Shunt C forms a Low-Pass Filter (blocks high-frequency noise); Series C + Shunt R forms a High-Pass Filter (blocks DC offset).',
        realWorldExample:
          'Audio equalizers, anti-aliasing filters before ADCs, and reset debouncers on microcontrollers all rely on RC networks.',
      },
    ],
    keyFormula: {
      equation: 'I = C · (dV / dt)   |   τ = R · C   |   V_charge(t) = V_DD · (1 − e^(−t / τ))',
      name: 'Capacitor Law & RC Exponential Transient',
      meaning: 'Capacitor voltage changes smoothly over time scale τ = R·C; faster chips demand lower R and lower C.',
      variables: [
        { symbol: 'C (F)', meaning: 'Capacitance in Farads (typically fF–pF on chip, nF–μF on PCB)' },
        { symbol: 'τ = R·C', meaning: 'RC Time Constant (seconds); reaches 63.2% of target in 1τ' },
        { symbol: '0.69·RC', meaning: '50% digital propagation delay of an RC stage' },
      ],
    },
    visualSteps: [
      {
        title: 't = 0: Empty Capacitor Draws Peak Surge',
        narration: 'At the instant the switch closes, V_C = 0 V so full supply voltage drops across R, driving peak charging current I = V_DD / R.',
        takeaway: 'Capacitor voltage cannot jump instantaneously.',
      },
      {
        title: 't = 1τ: 63.2% Charged (50% Passed at 0.69τ)',
        narration: 'As charge builds on the plates, back-voltage rises and charging current tapers smoothly along an exponential curve.',
        takeaway: 'Cutting R or C in half makes a circuit switch twice as fast.',
      },
      {
        title: 't ≥ 5τ: Steady State (Acts as DC Open)',
        narration: 'Once V_C reaches V_DD, current drops to zero and energy E = ½ C V² stays stored cleanly in the electric field.',
        takeaway: 'Every digital transition spends E = ½ C V_DD² charging and ½ C V_DD² discharging—total C·V_DD² per cycle!',
      },
    ],
    keyTerms: [
      {
        term: 'Capacitance (C)',
        simpleMeaning: 'The ability of two separated conductors to store electric charge per volt (C = Q/V), measured in Farads (F).',
        whereUsed: 'DRAM cells, MOSFET gates, decoupling networks, and interconnect delay.',
      },
      {
        term: 'RC Time Constant (τ)',
        simpleMeaning: 'The product τ = R · C setting how fast an RC circuit charges, discharges, or switches a digital signal.',
        whereUsed: 'VLSI timing delay, filter design, and power-on reset circuits.',
      },
      {
        term: 'Decoupling Capacitor',
        simpleMeaning: 'A local capacitor placed between V_DD and GND to supply instant bursts of current and keep supply voltage quiet.',
        whereUsed: 'On-die MIM caps, IC packages, and underneath every CPU socket.',
      },
    ],
    quiz: [
      {
        question: 'A chip wire has resistance R = 2 kΩ and load capacitance C = 50 fF. What is its RC time constant τ = R · C?',
        options: ['100 picoseconds (0.1 ns)', '100 milliseconds', '25 nanoseconds'],
        correctIndex: 0,
        explanation: 'τ = (2 × 10³ Ω) × (50 × 10⁻¹⁵ F) = 100 × 10⁻¹² s = 100 ps.',
      },
      {
        question: 'How does an ideal capacitor behave after a long time under a steady, unchanging DC voltage?',
        options: [
          'Like an open circuit (blocks steady DC current, I = 0)',
          'Like a dead short circuit to ground',
          'It oscillates randomly forever',
        ],
        correctIndex: 0,
        explanation: 'Since I = C · dV/dt and dV/dt = 0 at steady DC, steady-state DC current through an ideal capacitor is zero.',
      },
    ],
  },
];
