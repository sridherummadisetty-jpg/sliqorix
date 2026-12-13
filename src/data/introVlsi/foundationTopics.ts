import type { IntroTopic, IntroTrack } from './curriculumTypes.ts';

export const INTRO_TRACKS: IntroTrack[] = [
  {
    id: 'original-foundation',
    title: 'Original foundation',
    shortTitle: 'Original Foundation',
    summary:
      'Start from zero with animated visual lessons covering electronics, components, semiconductors, transistors, integrated circuits, logic gates, chip applications, manufacturing, and VLSI.',
    keyFocus: 'Circuits · Semiconductors · Transistors · Logic Gates · Fab · VLSI',
    accentText: 'text-amber-400',
    accentBg: 'bg-amber-500/15',
    accentBorder: 'border-amber-500/40',
  },
  {
    id: 'additional-foundation',
    title: 'Additional foundation',
    shortTitle: 'Additional Foundation',
    summary:
      'Deepen your hardware intuition across analog and digital signals, voltage/current/power, sensors, memory, microprocessors, IC types, chip architecture, packaging, and chip evolution.',
    keyFocus: 'Signals · Power · Sensors · Memory · Architecture · Packaging · Evolution',
    accentText: 'text-sky-400',
    accentBg: 'bg-sky-500/15',
    accentBorder: 'border-sky-500/40',
  },
  {
    id: 'practical-learning',
    title: 'Practical learning',
    shortTitle: 'Practical Learning',
    summary:
      'Reinforce everything hands-on through interactive visual demonstrations, live circuit and signal simulations, guided beginner mini-projects, rapid knowledge checks, and a graded chapter assessment.',
    keyFocus: 'Visual Demos · Simulations · Mini-Projects · Checks · Assessment',
    accentText: 'text-emerald-400',
    accentBg: 'bg-emerald-500/15',
    accentBorder: 'border-emerald-500/40',
  },
];

export const ORIGINAL_FOUNDATION_TOPICS: IntroTopic[] = [
  {
    id: 'electronics-and-circuits',
    code: '01',
    trackId: 'original-foundation',
    title: 'Electronics and electronic circuits',
    questionLabel: 'What is electronics?',
    featuredQuestion: true,
    tagline: 'How controlled streams of tiny electrons power light, sound, sensing, and computation',
    estimatedMinutes: 6,
    animationKind: 'electronics-flow',
    animationTitle: 'Animated Closed Circuit & Electron Flow',
    animationSteps: [
      { title: 'Voltage Source', caption: 'A battery or power supply creates electrical pressure pushing electrons.' },
      { title: 'Switch Control', caption: 'Closing the switch completes the conducting loop so current can flow.' },
      { title: 'Load Energy', caption: 'Electrons deliver energy through an LED or microchip and return to ground.' },
    ],
    simulationKind: 'circuit-ohm-sim',
    simulationTitle: 'Live Circuit Voltage, Resistance & Current Lab',
    simulationPrompt: 'Slide voltage and resistance to watch electron speed, current (mA), power (mW), and LED brightness respond live.',
    plainEnglishIntro:
      'Electronics is the science and engineering of controlling the flow of electrons through circuits to perform useful tasks—lighting an LED, playing music, amplifying radio waves, or running artificial intelligence on a silicon chip.',
    analogyTitle: 'A Water Loop with a Pump and Valve',
    analogyBody:
      'Think of a battery as a water pump (Voltage), copper wires as pipes, a switch as a valve, and a light bulb as a spinning water wheel that lights up whenever the loop is closed.',
    takeaways: [
      'Current only flows when a circuit forms a complete closed path from source to ground',
      'Electronic circuits steer tiny currents to carry information, not just raw power',
      'Every smartphone or supercomputer is built from billions of microscopic controlled circuits',
    ],
    concepts: [
      {
        title: 'Closed vs. Open Circuit',
        explanation: 'An open switch breaks the conducting loop so current drops to zero; closing the loop lets electrons flow smoothly.',
        realWorldExample: 'Pressing the power button on a laptop closes a sensing circuit to wake the motherboard.',
      },
      {
        title: 'Electrical vs. Electronic',
        explanation: 'Electrical devices focus on power (heaters, motors); electronic devices actively control electron flow to process information.',
        realWorldExample: 'A toaster is electrical; a digital thermostat controlling its exact heat is electronic.',
      },
      {
        title: 'Ground Reference (0 V)',
        explanation: 'Every circuit defines a common 0-volt reference node called Ground (GND/VSS) so voltages have an exact baseline.',
        realWorldExample: 'All microchips on a phone motherboard share a copper ground plane.',
      },
    ],
    keyTerms: [
      { term: 'Circuit', meaning: 'A closed conducting path allowing electric charge to travel from supply to ground.' },
      { term: 'Electron Flow', meaning: 'Directed drift of negatively charged electrons carrying electrical energy and signals.' },
      { term: 'Ground (GND)', meaning: 'The shared 0-volt reference point from which all circuit voltages are measured.' },
    ],
    quiz: [
      {
        question: 'What is required for electric current to flow continuously through a simple LED circuit?',
        options: [
          'An open wire with no return path',
          'A complete closed conducting loop connected to a voltage source',
          'Only a resistor with no battery',
          'Disconnecting the ground terminal',
        ],
        correctIndex: 1,
        explanation: 'Electrons need a continuous closed loop from the voltage source, through the load, and back to the return terminal.',
      },
      {
        question: 'What distinguishes an electronic system from a purely electrical appliance?',
        options: [
          'Electronics never use electricity',
          'Electronics actively control electron flow to process signals and information',
          'Electronics can only run on AC wall outlets',
          'Electronics do not need a ground reference',
        ],
        correctIndex: 1,
        explanation: 'Electronic systems use semiconductors and active components to shape, amplify, switch, and compute information.',
      },
    ],
  },
  {
    id: 'electronic-components',
    code: '02',
    trackId: 'original-foundation',
    title: 'Electronic components',
    questionLabel: 'What are electronic components?',
    featuredQuestion: true,
    tagline: 'Meet resistors, capacitors, inductors, diodes, and transistors—the building blocks of every circuit',
    estimatedMinutes: 7,
    animationKind: 'components-behavior',
    animationTitle: 'Animated Component Signal Behavior',
    animationSteps: [
      { title: 'Resistor (R)', caption: 'Limits current flow and divides voltage smoothly like a narrow pipe.' },
      { title: 'Capacitor (C)', caption: 'Stores electric charge momentarily and smooths sudden supply ripples.' },
      { title: 'Diode & Transistor', caption: 'Diodes allow one-way flow; transistors switch and amplify signals actively.' },
    ],
    simulationKind: 'component-explorer',
    simulationTitle: 'Interactive Component Workbench',
    simulationPrompt: 'Select each electronic component and toggle input voltage to observe how it limits, stores, blocks, or switches current.',
    plainEnglishIntro:
      'Electronic circuits combine passive components (resistors, capacitors, inductors) that shape energy without external gain, and active components (diodes, transistors, ICs) that steer, rectify, switch, and amplify electronic signals.',
    analogyTitle: 'Plumbing & Traffic Toolkit',
    analogyBody:
      'A resistor is a speed bump, a capacitor is a tiny local water tank that smooths pressure drops, an inductor resists sudden flow changes like a heavy flywheel, and a diode is a one-way check valve.',
    takeaways: [
      'Separate passive components (R, C, L) from active semiconductor devices (transistors, ICs)',
      'Understand how capacitors stabilize power rails inside every computer chip',
      'Recognize standard circuit schematic symbols at a glance',
    ],
    concepts: [
      {
        title: 'Resistors Limit Current',
        explanation: 'Measured in Ohms (Ω), resistors protect sensitive LEDs and set exact bias currents and voltages.',
        realWorldExample: 'A 330 Ω resistor in series prevents a 5 V battery from burning out an indicator LED.',
      },
      {
        title: 'Capacitors Store Charge',
        explanation: 'Two conducting plates separated by an insulator store charge (Farads) to filter noise and hold DRAM memory bits.',
        realWorldExample: 'Decoupling capacitors sit beside every CPU to supply instant bursts of switching current.',
      },
      {
        title: 'Diodes & Active Transistors',
        explanation: 'Diodes conduct current in one direction only; transistors use a tiny control signal to switch a much larger current.',
        realWorldExample: 'LEDs are light-emitting diodes, while billions of MOSFET transistors form a smartphone processor.',
      },
    ],
    keyTerms: [
      { term: 'Passive Component', meaning: 'Component like R, C, or L that dissipates or stores energy without amplifying power.' },
      { term: 'Active Component', meaning: 'Semiconductor device like a transistor that controls current flow using another electrical signal.' },
      { term: 'Capacitance (F)', meaning: 'Ability to store electric charge per volt; inside chips measured in femtofarads (fF).' },
    ],
    quiz: [
      {
        question: 'Which electronic component acts like a tiny local charge reservoir that smooths sudden voltage drops on a chip power rail?',
        options: ['Resistor', 'Capacitor', 'Mechanical switch', 'Fuse'],
        correctIndex: 1,
        explanation: 'Capacitors store electric charge and instantly release it when nearby transistors switch simultaneously.',
      },
      {
        question: 'Which component allows electric current to flow primarily in only one direction?',
        options: ['Resistor', 'Inductor', 'Diode', 'Copper trace'],
        correctIndex: 2,
        explanation: 'A PN-junction diode conducts under forward bias and blocks current under reverse bias.',
      },
    ],
  },
  {
    id: 'semiconductors-intro',
    code: '03',
    trackId: 'original-foundation',
    title: 'Semiconductors',
    questionLabel: 'What is a semiconductor?',
    featuredQuestion: true,
    tagline: 'Why silicon—neither a pure conductor nor a pure insulator—became the magic material of modern computing',
    estimatedMinutes: 7,
    animationKind: 'semiconductor-lattice',
    animationTitle: 'Animated Silicon Crystal & Doping',
    animationSteps: [
      { title: 'Pure Silicon Crystal', caption: 'Each silicon atom shares 4 valence electrons in a tight diamond lattice.' },
      { title: 'N-Type Doping', caption: 'Adding Phosphorus (5 electrons) frees an extra mobile negative electron.' },
      { title: 'P-Type Doping', caption: 'Adding Boron (3 electrons) leaves a mobile positive electron vacancy (hole).' },
    ],
    simulationKind: 'semiconductor-doping-sim',
    simulationTitle: 'Silicon Doping & Conductivity Explorer',
    simulationPrompt: 'Switch between Intrinsic Silicon, N-Type (Phosphorus), and P-Type (Boron) and raise temperature to see carrier conductivity change.',
    plainEnglishIntro:
      'Conductors like copper always let electricity flow, while insulators like glass block it completely. A semiconductor like silicon sits right in the middle—its conductivity can be tuned by millions of times using tiny impurity atoms (doping) and electric fields.',
    analogyTitle: 'A Smart Tollgate Highway',
    analogyBody:
      'Copper is an always-open freeway, glass is a solid brick wall, and silicon is a programmable electronic tollgate that can instantly switch from completely blocked to wide open.',
    takeaways: [
      'Compare conductors, insulators, and semiconductors by how easily electrons move',
      'See how adding 1 dopant atom per million silicon atoms creates N-type or P-type silicon',
      'Understand why silicon’s abundant sand source and natural oxide (SiO2) made it unbeatable',
    ],
    concepts: [
      {
        title: 'Pure Silicon Lattice',
        explanation: 'Silicon has 4 outer electrons forming covalent bonds with 4 neighbors, leaving very few free carriers at room temperature.',
        realWorldExample: 'Ultra-pure 99.9999999% (9N) single-crystal silicon wafers start from refined quartz sand.',
      },
      {
        title: 'N-Type vs. P-Type Doping',
        explanation: 'Phosphorus/Arsenic donors add free negative electrons (N-type); Boron acceptors create positive mobile holes (P-type).',
        realWorldExample: 'Placing P-type and N-type silicon side-by-side creates the PN junction found in diodes and solar cells.',
      },
      {
        title: 'Why Silicon Rules VLSI',
        explanation: 'Silicon grows a ultra-clean, rock-solid glass insulator (SiO2) right on its surface—essential for making microscopic transistors.',
        realWorldExample: 'Over 95% of all integrated circuits worldwide are fabricated on 300 mm silicon wafers.',
      },
    ],
    keyTerms: [
      { term: 'Semiconductor', meaning: 'Material whose electrical conductivity can be precisely switched between insulating and conducting.' },
      { term: 'Doping', meaning: 'Adding controlled trace amounts of donor or acceptor atoms into pure silicon.' },
      { term: 'Hole', meaning: 'A missing electron bond in P-type silicon that behaves like a moving positive charge.' },
    ],
    quiz: [
      {
        question: 'What happens when pure silicon is doped with Phosphorus atoms (which have 5 valence electrons)?',
        options: [
          'It becomes an insulator like glass',
          'It becomes N-type silicon with extra free mobile electrons',
          'It turns into copper',
          'It loses all ability to conduct electricity',
        ],
        correctIndex: 1,
        explanation: 'Four electrons bond with neighboring silicon atoms while the 5th electron breaks free easily, creating N-type silicon.',
      },
      {
        question: 'Why are semiconductors essential for building computer chips instead of using pure copper?',
        options: [
          'Copper cannot conduct electricity',
          'Semiconductors can dynamically switch between conducting (ON) and blocking (OFF)',
          'Semiconductors are heavier than copper',
          'Semiconductors never heat up',
        ],
        correctIndex: 1,
        explanation: 'Computing requires electronic switches that turn ON and OFF billions of times per second—something only semiconductors can do.',
      },
    ],
  },
  {
    id: 'transistors-intro',
    code: '04',
    trackId: 'original-foundation',
    title: 'Transistors',
    questionLabel: 'What is a transistor?',
    featuredQuestion: true,
    tagline: 'The nanometer-scale electronic switch with no moving parts that powers every 1 and 0 on Earth',
    estimatedMinutes: 7,
    animationKind: 'transistor-channel',
    animationTitle: 'Animated MOSFET Electronic Switch',
    animationSteps: [
      { title: 'Gate OFF (0 V)', caption: 'No electric field beneath the gate; the channel stays closed and no current flows.' },
      { title: 'Gate Voltage Rises', caption: 'Applying positive Gate voltage attracts electrons under the thin oxide insulator.' },
      { title: 'Channel ON (VDD)', caption: 'A conducting bridge forms from Source to Drain—switching ON in picoseconds!' },
    ],
    simulationKind: 'transistor-switch-sim',
    simulationTitle: 'Interactive MOSFET Gate Switch Simulator',
    simulationPrompt: 'Drag the Gate Voltage (Vgs) slider past threshold (Vth = 0.45 V) to watch the silicon channel form and current surge.',
    plainEnglishIntro:
      'A transistor is an ultra-tiny electronic switch with zero mechanical moving parts. In a MOSFET (Metal-Oxide-Semiconductor Field-Effect Transistor), a tiny voltage on the Gate terminal creates an electric field that opens or closes a microscopic silicon path between the Source and Drain.',
    analogyTitle: 'A Touchless Magnetic Bridge',
    analogyBody:
      'Imagine cars (electrons) waiting at a river bank (Source). Turning on a tiny control signal (Gate) lowers an invisible drawbridge (Channel) in a trillionth of a second so traffic zooms across to the other side (Drain).',
    takeaways: [
      'Identify the 3 main terminals of a MOSFET: Gate (control), Source (origin), and Drain (destination)',
      'Understand Threshold Voltage (Vth)—the exact voltage where the transistor flips from OFF to ON',
      'Compare complementary NMOS (ON when Gate = 1) and PMOS (ON when Gate = 0) switches',
    ],
    concepts: [
      {
        title: 'Gate, Source & Drain',
        explanation: 'The Gate is insulated from the silicon by a razor-thin dielectric, so it controls Drain-Source current with almost zero Gate current.',
        realWorldExample: 'Modern chips pack over 100 billion MOSFET switches inside a fingernail-sized die.',
      },
      {
        title: 'Complementary CMOS Pair',
        explanation: 'NMOS pulls outputs cleanly down to 0 (GND), while PMOS pulls outputs cleanly up to 1 (VDD). Together they form low-power CMOS.',
        realWorldExample: 'Because one transistor is always OFF in steady state, CMOS wastes almost zero static power.',
      },
      {
        title: 'Picosecond Switching Speed',
        explanation: 'With no physical springs or contacts to wear out, a modern transistor can flip ON and OFF over 5 billion times every second.',
        realWorldExample: 'A 4 GHz processor completes 4 billion synchronized switching ticks every single second.',
      },
    ],
    keyTerms: [
      { term: 'MOSFET', meaning: 'Metal-Oxide-Semiconductor Field-Effect Transistor—the standard switch in digital chips.' },
      { term: 'Threshold Voltage (Vth)', meaning: 'Minimum Gate voltage needed to turn a transistor channel ON.' },
      { term: 'NMOS / PMOS', meaning: 'Electron-channel (active-high) and hole-channel (active-low) transistor pair.' },
    ],
    quiz: [
      {
        question: 'Which terminal of a MOSFET acts as the control input that turns the conducting channel ON or OFF?',
        options: ['Drain', 'Gate', 'Substrate only', 'Heat spreader'],
        correctIndex: 1,
        explanation: 'Voltage applied to the Gate generates an electric field across the thin oxide to create or shut off the channel between Source and Drain.',
      },
      {
        question: 'Why does pairing NMOS and PMOS (CMOS) save huge amounts of battery energy?',
        options: [
          'Both transistors stay permanently ON together',
          'In steady logic 0 or 1, one transistor is OFF so almost no direct path exists from VDD to GND',
          'CMOS transistors do not use silicon',
          'CMOS runs without any voltage supply',
        ],
        correctIndex: 1,
        explanation: 'Complementary switching ensures either the pull-up (PMOS) or pull-down (NMOS) network is open in steady state, avoiding constant DC power drain.',
      },
    ],
  },
  {
    id: 'integrated-circuits-intro',
    code: '05',
    trackId: 'original-foundation',
    title: 'Integrated circuits',
    questionLabel: 'What is a chip?',
    featuredQuestion: true,
    tagline: 'How millions to billions of transistors, wires, and memories are sculpted onto one tiny sliver of silicon',
    estimatedMinutes: 6,
    animationKind: 'chip-zoom',
    animationTitle: 'Zooming Inside a Silicon Microchip',
    animationSteps: [
      { title: 'Board to Package', caption: 'The dark protective chip package connects to the motherboard via solder balls.' },
      { title: 'Bare Silicon Die', caption: 'Inside sits a shiny fingernail-sized silicon die divided into CPU, GPU, and SRAM blocks.' },
      { title: 'Nanometer City', caption: 'Zooming 1,000,000× reveals 15+ floors of microscopic copper highways above transistors.' },
    ],
    simulationKind: 'inside-chip-explorer',
    simulationTitle: 'Interactive Silicon Chip Die Explorer',
    simulationPrompt: 'Click each functional block on the silicon die to inspect its role, transistor share, and live data flow.',
    plainEnglishIntro:
      'Before 1958, circuits were hand-soldered from separate bulky parts. An Integrated Circuit (IC)—popularly called a microchip—sculpts millions or billions of transistors and multi-layer microscopic wires directly onto one monolithic piece of silicon.',
    analogyTitle: 'A Skyscraper Metropolis Shrunk Onto a Fingernail',
    analogyBody:
      'Think of a chip as a 3D city where transistors are tiny offices on the ground floor and 12 to 18 stacked layers of microscopic copper expressways connect them overhead.',
    takeaways: [
      'Understand why integrating circuits onto one die slashes size, cost, delay, and power',
      'Recognize how a System-on-Chip (SoC) combines CPU, GPU, memory, and wireless radios together',
      'Distinguish the bare silicon die from its protective outer package',
    ],
    concepts: [
      {
        title: 'Monolithic Integration',
        explanation: 'All transistors are fabricated simultaneously by light patterns on one silicon wafer—no hand wiring required.',
        realWorldExample: 'One 300 mm silicon wafer can yield hundreds of complete smartphone processor dies at once.',
      },
      {
        title: 'Multi-Layer Copper Interconnects',
        explanation: 'Vertical vias connect 10–18 stacked metal wiring layers above the silicon to route billions of signals cleanly.',
        realWorldExample: 'A modern desktop CPU contains tens of kilometers of microscopic copper wiring inside 2 cm².',
      },
      {
        title: 'System-on-Chip (SoC)',
        explanation: 'Instead of separate chips for CPU, graphics, AI, camera ISP, and audio, an SoC integrates the entire system on one die.',
        realWorldExample: 'Apple M-series and Qualcomm Snapdragon SoCs power entire laptops and phones.',
      },
    ],
    keyTerms: [
      { term: 'Integrated Circuit (IC)', meaning: 'Complete electronic circuit fabricated together on a single semiconductor die.' },
      { term: 'Silicon Die', meaning: 'The individual cut rectangle of patterned silicon containing the actual chip circuits.' },
      { term: 'SoC', meaning: 'System-on-Chip combining processors, memory, accelerators, and I/O on one silicon piece.' },
    ],
    quiz: [
      {
        question: 'What is the main advantage of integrating billions of transistors onto a single silicon die?',
        options: [
          'It makes circuits slower and larger',
          'Dramatically shorter wire paths, higher speed, lower power, and mass manufacturability',
          'It removes the need for silicon wafers',
          'Each transistor is soldered individually by hand',
        ],
        correctIndex: 1,
        explanation: 'Tiny on-chip distances reduce capacitance and delay while batch wafer lithography slashes per-transistor cost to fractions of a nanocent.',
      },
      {
        question: 'What is a System-on-Chip (SoC)?',
        options: [
          'A single standalone resistor',
          'A complete computing system integrating CPU, GPU, memory controllers, and peripherals on one chip',
          'A mechanical hard drive',
          'An external power cable',
        ],
        correctIndex: 1,
        explanation: 'An SoC combines multiple major electronic subsystems onto a single integrated silicon platform.',
      },
    ],
  },
  {
    id: 'transistors-to-logic-gates',
    code: '06',
    trackId: 'original-foundation',
    title: 'Transistors to logic gates',
    questionLabel: 'How do transistors become logic gates?',
    featuredQuestion: true,
    tagline: 'Watch 2 to 4 simple MOSFET switches snap together to invent NOT, NAND, NOR, and full digital math',
    estimatedMinutes: 8,
    animationKind: 'transistors-to-gates',
    animationTitle: 'Animated CMOS Inverter & NAND Gate Switching',
    animationSteps: [
      { title: 'Input Switches', caption: 'Binary voltages (0 V = Logic 0, VDD = Logic 1) drive both PMOS and NMOS gates.' },
      { title: 'Pull-Up vs. Pull-Down', caption: 'PMOS connects output to VDD (1); NMOS connects output to GND (0).' },
      { title: 'Boolean Output', caption: 'Connecting gates in series or parallel builds NAND, NOR, AND, OR, and Adders!' },
    ],
    simulationKind: 'cmos-gate-sim',
    simulationTitle: 'Interactive CMOS Logic Gate Builder (NOT / NAND / NOR)',
    simulationPrompt: 'Toggle inputs A and B and switch gate topologies to watch each PMOS and NMOS transistor turn ON/OFF and compute Y.',
    plainEnglishIntro:
      'How can simple ON/OFF switches add numbers or play video? By arranging PMOS transistors at the top (connected to VDD) and NMOS transistors at the bottom (connected to GND), just 2 transistors make a NOT gate and 4 transistors make a universal NAND gate—from which every computer on Earth can be built!',
    analogyTitle: 'Two Switches in Series vs. Parallel',
    analogyBody:
      'Put two switches in a single line (series): BOTH must close for current to flow (AND behavior). Put two switches side-by-side (parallel): EITHER one closing completes the path (OR behavior).',
    takeaways: [
      'Build a CMOS NOT inverter using 1 PMOS on top and 1 NMOS on the bottom',
      'See how 2 parallel PMOS + 2 series NMOS form a 4-transistor universal CMOS NAND gate',
      'Trace how logic gates combine into Adders, Multiplexers, Flip-Flops, and entire CPUs',
    ],
    concepts: [
      {
        title: '2-Transistor CMOS Inverter (NOT)',
        explanation: 'When input A = 0, top PMOS turns ON (Y = 1); when A = 1, bottom NMOS turns ON (Y = 0).',
        realWorldExample: 'Inverters restore weak logic levels and serve as buffers across chip clock trees.',
      },
      {
        title: '4-Transistor Universal NAND',
        explanation: 'Output Y drops to 0 only when BOTH series NMOS transistors are ON (A = 1 and B = 1); otherwise parallel PMOS pulls Y to 1.',
        realWorldExample: 'Any Boolean function—from an ALU to a memory decoder—can be built purely from NAND gates.',
      },
      {
        title: 'From Gates to Arithmetic',
        explanation: 'Combining XOR and AND gates creates a Half Adder and Full Adder; chaining 64 Full Adders builds a 64-bit CPU adder.',
        realWorldExample: 'Every addition your phone performs happens across cascading CMOS logic gates in under 1 nanosecond.',
      },
    ],
    keyTerms: [
      { term: 'Logic Gate', meaning: 'Basic transistor circuit implementing a Boolean operation like NOT, NAND, NOR, or XOR.' },
      { term: 'Truth Table', meaning: 'Complete table listing the logic output for every possible combination of 0/1 inputs.' },
      { term: 'Universal Gate', meaning: 'A gate (NAND or NOR) capable of constructing every other digital logic function.' },
    ],
    quiz: [
      {
        question: 'How many MOSFET transistors are needed to build a standard 2-input CMOS NAND gate?',
        options: ['1 transistor', '2 transistors', '4 transistors (2 PMOS + 2 NMOS)', '16 transistors'],
        correctIndex: 2,
        explanation: 'A 2-input CMOS NAND gate uses 2 PMOS transistors in parallel for the pull-up network and 2 NMOS transistors in series for the pull-down network.',
      },
      {
        question: 'In a CMOS Inverter (NOT gate), what is the output when the input voltage is Logic 1 (VDD)?',
        options: ['Logic 1 (VDD)', 'Logic 0 (GND) because the bottom NMOS pulls the output down', 'Floating unknown', 'Double VDD'],
        correctIndex: 1,
        explanation: 'Logic 1 turns the bottom NMOS ON and the top PMOS OFF, connecting the output cleanly to 0 V (Logic 0).',
      },
    ],
  },
  {
    id: 'chip-applications',
    code: '07',
    trackId: 'original-foundation',
    title: 'Chip applications',
    questionLabel: 'What are chips used for?',
    featuredQuestion: true,
    tagline: 'From smartphones and AI data centers to electric vehicles, satellites, and medical wearables',
    estimatedMinutes: 6,
    animationKind: 'chip-applications',
    animationTitle: 'Animated Global Chip Ecosystem',
    animationSteps: [
      { title: 'Mobile & Edge', caption: 'Ultra-low-power SoCs drive cameras, 5G modems, and all-day smartphone batteries.' },
      { title: 'AI & Cloud Servers', caption: 'Massive multi-chiplet GPUs and TPUs train and serve neural networks at teraflop speed.' },
      { title: 'Auto, Medical & Space', caption: 'Safety-certified chips guide EVs, pacemakers, radar sensors, and orbital satellites.' },
    ],
    simulationKind: 'inside-chip-explorer',
    simulationTitle: 'Explore Specialized Blocks Inside Modern Chips',
    simulationPrompt: 'Inspect how mobile, AI, and automotive chips allocate silicon die area across CPU, GPU/NPU, SRAM, and I/O.',
    plainEnglishIntro:
      'Every modern industry runs on silicon. A single electric car contains over 1,500 specialized chips—from high-voltage power controllers and radar ADAS processors to cabin infotainment SoCs—while cloud data centers stitch thousands of AI accelerator chips together.',
    analogyTitle: 'Specialized Tools in a Workshop',
    analogyBody:
      'You wouldn’t use a sledgehammer for watch repair: similarly, tiny 1-milliwatt microcontrollers run smartwatches while 700-watt liquid-cooled AI GPUs power cloud data centers.',
    takeaways: [
      'Match application domains (mobile, AI, automotive, IoT, medical) to their primary PPA priority',
      'See why automotive chips prioritize functional safety (ISO 26262) and wide -40°C to 150°C temperatures',
      'Recognize how analog sensors, RF radios, memories, and digital CPUs team up in real products',
    ],
    concepts: [
      {
        title: 'Smartphones & Wearables',
        explanation: 'Battery life rules supreme: chips use aggressive clock gating, sleep power domains, and 3nm/4nm nodes.',
        realWorldExample: 'Smartwatch SoCs run fitness sensors on microwatts while keeping main CPU cores asleep.',
      },
      {
        title: 'AI Accelerators & Cloud',
        explanation: 'Matrix-multiply engines paired with stacked HBM memory deliver massive parallel throughput.',
        realWorldExample: 'Modern AI GPUs pack 100–200 billion transistors across multi-die 2.5D packages.',
      },
      {
        title: 'Automotive & Industrial Safety',
        explanation: 'Dual-core lockstep CPUs and ECC memory verify computations in real time for zero-defect safety.',
        realWorldExample: 'ADAS vision chips fuse camera, radar, and LiDAR streams to trigger emergency braking in milliseconds.',
      },
    ],
    keyTerms: [
      { term: 'Edge Computing', meaning: 'Running sensing and AI inference locally on battery-powered devices rather than the cloud.' },
      { term: 'ADAS', meaning: 'Advanced Driver-Assistance Systems powered by automotive safety-certified silicon.' },
      { term: 'HBM', meaning: 'High Bandwidth Memory—vertically stacked DRAM sitting right beside AI accelerator dies.' },
    ],
    quiz: [
      {
        question: 'Which design constraint is the #1 top priority for a wearable smartwatch microcontroller?',
        options: [
          'Drawing 500 Watts of power',
          'Ultra-low active and standby power consumption for long battery life',
          'Requiring liquid nitrogen cooling',
          'Supporting 128 PCIe server lanes',
        ],
        correctIndex: 1,
        explanation: 'Battery-powered edge devices maximize sleep efficiency and low leakage so tiny batteries last days or weeks.',
      },
      {
        question: 'Why do automotive ADAS chips include features like Dual-Core Lockstep and ECC memory?',
        options: [
          'To make the chip more colorful',
          'To detect hardware faults immediately and ensure life-critical functional safety',
          'To increase manufacturing cost without benefit',
          'To avoid using silicon wafers',
        ],
        correctIndex: 1,
        explanation: 'Safety-critical automotive electronics must detect bit flips or logic faults in milliseconds to prevent hazardous failures.',
      },
    ],
  },
  {
    id: 'basic-chip-manufacturing',
    code: '08',
    trackId: 'original-foundation',
    title: 'Basic chip manufacturing',
    questionLabel: 'How are chips manufactured?',
    featuredQuestion: true,
    tagline: 'Journey from pure quartz sand to 300 mm silicon wafers, EUV light printing, etching, and packaged dies',
    estimatedMinutes: 8,
    animationKind: 'chip-manufacturing',
    animationTitle: 'Animated Cleanroom Wafer-to-Chip Fabrication',
    animationSteps: [
      { title: 'Sand to Wafer', caption: 'Quartz sand is purified to 99.9999999% silicon, pulled into a crystal ingot, and sliced into mirror wafers.' },
      { title: 'EUV Photolithography', caption: '13.5 nm ultraviolet light shines through photomasks to print nanometer circuit patterns onto photoresist.' },
      { title: 'Etch, Dope & Metal', caption: 'Plasma etches trenches, ions dope silicon, copper fills wiring layers, and finished wafers are diced and packaged.' },
    ],
    simulationKind: 'fab-steps-explorer',
    simulationTitle: 'Interactive 6-Stage Silicon Fab Cleanroom Walkthrough',
    simulationPrompt: 'Step through all 6 fabrication stages and inspect cleanroom tolerances, mask layers, and wafer yield.',
    plainEnglishIntro:
      'Chip manufacturing is the most precise mass-production process ever invented. Inside ultra-clean factories (fabs) thousands of times cleaner than a hospital operating room, light prints over 80–100 microscopic layers onto 300 mm silicon wafers over 2 to 3 months.',
    analogyTitle: 'Atomic-Scale Photographic Screen Printing',
    analogyBody:
      'Photolithography works like making a detailed photographic stencil: ultraviolet light projects a giant mask pattern shrunk down 4× onto light-sensitive wafer coating, repeated layer after layer like a microscopic 3D cake.',
    takeaways: [
      'Trace the complete journey: Quartz Sand -> Ingot -> Mirror Wafer -> Lithography -> Etch/Implant -> Copper -> Dice & Package',
      'Understand why cleanrooms filter out dust particles 100× smaller than a human hair',
      'See how batch wafer fabrication prints hundreds of identical chips simultaneously',
    ],
    concepts: [
      {
        title: 'Czochralski Crystal Growth',
        explanation: 'A seed crystal dipped into molten 1,425°C silicon slowly pulls a flawless cylindrical single-crystal ingot.',
        realWorldExample: 'Diamond saws slice each ingot into ~0.75 mm thin 300 mm diameter wafers polished flat to atomic smoothness.',
      },
      {
        title: 'Photolithography & Etching',
        explanation: 'Light exposes pattern areas in photoresist; chemical or plasma etching carves exact nanometer features into silicon and oxide.',
        realWorldExample: 'ASML EUV scanners use 13.5 nm light generated by vaporizing tiny falling tin droplets with a laser 50,000 times per second.',
      },
      {
        title: 'Wafer Testing & Dicing',
        explanation: 'Microscopic probe needles test every die on the uncut wafer before a diamond or laser saw cuts good dies for packaging.',
        realWorldExample: 'Defective dies are logged in a digital wafer map so only Known-Good Dies get packaged.',
      },
    ],
    keyTerms: [
      { term: 'Wafer', meaning: 'Thin circular slice of ultra-pure single-crystal silicon (typically 300 mm wide).' },
      { term: 'Photolithography', meaning: 'Process using ultraviolet light and photomasks to transfer circuit patterns onto a wafer.' },
      { term: 'Cleanroom', meaning: 'Hyper-filtered fab environment controlling microscopic dust, humidity, and vibration.' },
    ],
    quiz: [
      {
        question: 'Which manufacturing step uses ultraviolet light and photomasks to transfer microscopic circuit patterns onto a silicon wafer?',
        options: ['Dicing', 'Photolithography', 'Soldering', 'Packaging'],
        correctIndex: 1,
        explanation: 'Photolithography shines DUV or EUV light through a precision reticle mask onto photoresist coated on the wafer.',
      },
      {
        question: 'Why must semiconductor wafer fabs operate inside ultra-clean air-filtered cleanrooms?',
        options: [
          'To keep the factory quiet',
          'A single microscopic dust speck is larger than hundreds of transistors and can short-circuit a chip',
          'Silicon melts in regular air',
          'Light cannot travel outside cleanrooms',
        ],
        correctIndex: 1,
        explanation: 'At nanometer dimensions, even a 100 nm airborne particle acts like a boulder crushing transistor gates and metal wires.',
      },
    ],
  },
  {
    id: 'introduction-to-vlsi',
    code: '09',
    trackId: 'original-foundation',
    title: 'Introduction to VLSI',
    tagline: 'Very-Large-Scale Integration: how teams design, verify, and turn billion-transistor specs into working silicon',
    estimatedMinutes: 7,
    animationKind: 'vlsi-scale',
    animationTitle: 'Animated VLSI RTL-to-GDSII Creation Pipeline',
    animationSteps: [
      { title: 'Architecture & RTL', caption: 'Engineers define chip specs and code hardware behavior in Verilog / SystemVerilog.' },
      { title: 'Verification & Synthesis', caption: 'Testbenches prove correctness before synthesis compiles RTL into standard logic gates.' },
      { title: 'Physical Layout & Tape-Out', caption: 'Place-and-route lays out millions of gates and wires, checks DRC/STA, and releases GDSII masks.' },
    ],
    simulationKind: 'cmos-gate-sim',
    simulationTitle: 'From Code to Gates: Interactive Logic Lab',
    simulationPrompt: 'Experiment with basic CMOS gates—the exact standard cells that VLSI synthesis tools map from Verilog RTL.',
    plainEnglishIntro:
      'VLSI stands for Very-Large-Scale Integration—the engineering discipline of designing and verifying integrated circuits containing millions to hundreds of billions of transistors on a single silicon chip. Rather than drawing transistors one by one, VLSI engineers use Hardware Description Languages (HDLs) and automated Electronic Design Automation (EDA) software.',
    analogyTitle: 'Modern CAD Skyscraper Engineering',
    analogyBody:
      'No architect hand-draws 10 million bricks for a skyscraper. Instead, they create digital structural blueprints, run automated stress simulations, and let precision manufacturing build every floor—that is exactly what VLSI EDA flows do for chips.',
    takeaways: [
      'Define SSI -> MSI -> LSI -> VLSI integration scales and why VLSI transformed civilization',
      'Understand the two halves of VLSI: Front-End (Architecture, RTL, Verification) and Back-End (Synthesis, PnR, STA, Sign-off)',
      'Balance the golden triangle of VLSI engineering: Power, Performance, and Area (PPA)',
    ],
    concepts: [
      {
        title: 'Abstraction Levels Make Billions Possible',
        explanation: 'Engineers move systematically from System Spec -> RTL Code -> Gate Netlist -> Physical Layout Polygons.',
        realWorldExample: 'Ten lines of SystemVerilog can synthesize automatically into a 10,000-transistor multiplier block.',
      },
      {
        title: 'Front-End vs. Back-End VLSI',
        explanation: 'Front-End defines WHAT the chip computes (RTL + Verification); Back-End defines HOW it fits physically and meets clock speed.',
        realWorldExample: 'Both halves meet at Logic Synthesis and work together until Tape-Out sign-off.',
      },
      {
        title: 'Power, Performance & Area (PPA)',
        explanation: 'Every VLSI engineering choice trades clock speed (Performance), battery/heat (Power), and silicon cost (Area).',
        realWorldExample: 'Adding pipeline stages boosts Performance (Fmax) while adding slight Area and Power.',
      },
    ],
    keyTerms: [
      { term: 'VLSI', meaning: 'Very-Large-Scale Integration—designing chips with millions to billions of transistors.' },
      { term: 'EDA', meaning: 'Electronic Design Automation software used to simulate, synthesize, place, route, and verify chips.' },
      { term: 'PPA', meaning: 'Power, Performance, and Area—the three core optimization metrics of every chip.' },
    ],
    quiz: [
      {
        question: 'What does the acronym VLSI stand for?',
        options: [
          'Variable Logic Signal Interface',
          'Very-Large-Scale Integration',
          'Voltage Level Standard Index',
          'Virtual Layer Silicon Imaging',
        ],
        correctIndex: 1,
        explanation: 'VLSI stands for Very-Large-Scale Integration—integrating millions to billions of transistors onto a single chip.',
      },
      {
        question: 'Which three metrics form the fundamental engineering trade-off triangle (PPA) in VLSI design?',
        options: [
          'Pins, Packages, and Adhesives',
          'Power, Performance, and Area',
          'Pixels, Audio, and Storage',
          'Plastic, Copper, and Gold',
        ],
        correctIndex: 1,
        explanation: 'Every VLSI architectural, RTL, and physical choice optimizes Power, Performance (speed), and Area (silicon cost).',
      },
    ],
  },
];
