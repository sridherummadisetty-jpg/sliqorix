import type { IntroVlsiChapter } from './types.ts';

export const INTRO_VLSI_CHAPTERS_01_05: IntroVlsiChapter[] = [
  {
    number: 1,
    code: '01',
    id: 'ch-01-electronics-and-chips',
    title: 'Introduction to Electronics and Chips',
    tagline: 'Discover how tiny black microchips power smartphones, cars, satellites, and medical devices.',
    estimatedMinutes: 8,
    labKind: 'chip-teardown',
    labTitle: 'Interactive Smartphone Circuit Board Explorer',
    labPrompt: 'Click any microchip on the board to see its exact job and watch live signals travel across the system.',
    learningObjectives: [
      'Understand what an electronic system and a microchip (integrated circuit) are in plain language.',
      'Distinguish between discrete electronic parts and a single integrated silicon chip.',
      'Identify the major types of chips working together inside everyday electronics.',
    ],
    plainEnglishIntro:
      'Every smartphone, laptop, electric car, and smart watch runs on electricity controlled at blinding speeds. Early electronics used bulky glass vacuum tubes and separate hand-wired components. Today, engineers shrink millions or billions of microscopic electronic switches onto a single fingernail-sized sliver of silicon called a microchip—or Integrated Circuit (IC).',
    analogyTitle: 'A City Shrunk Onto a Fingernail',
    analogyBody:
      'Think of an old circuit board as a country with separate towns connected by long highways. A microchip shrinks that entire country—power plants, factories, libraries, and expressways—onto a single square centimeter of pure silicon so messages travel in billionths of a second.',
    coreConcepts: [
      {
        title: 'From Discrete Components to Integrated Circuits',
        beginnerExplanation:
          'Before microchips, resistors, capacitors, and switches were separate pieces soldered onto a board. An Integrated Circuit builds all of them together inside one solid crystal of silicon.',
        engineeringNote:
          'Monolithic integration eliminates bulky solder parasitics, slashing delay, power consumption, and per-unit manufacturing cost.',
        realWorldExample:
          'A 1950s room-sized computer had less computing power than the tiny chip inside a modern USB-C charging cable.',
      },
      {
        title: 'Inside the Black Package: The Silicon Die',
        beginnerExplanation:
          'The dark plastic square you see on a circuit board is just protective armor. Inside sits a shiny metallic-looking silicon square—the die—wired to external metal pins.',
        engineeringNote:
          'Leadframes, wire bonds, or flip-chip solder bumps bridge micrometer-scale die pads to millimeter-scale PCB traces.',
        realWorldExample:
          'Opening a desktop processor reveals a mirror-like silicon die under a metal heat spreader.',
      },
      {
        title: 'Chips Work as a Team on a PCB',
        beginnerExplanation:
          'A single product rarely uses just one chip. A processor thinks, memory remembers, power chips regulate voltage, and radio chips talk wirelessly.',
        engineeringNote:
          'System partitioning balances high-speed digital compute with high-voltage power management and low-noise RF front-ends.',
        realWorldExample:
          'Inside your phone, the Application Processor, DRAM, Flash storage, PMIC, and 5G modem coordinate millions of times per second.',
      },
    ],
    visualSteps: [
      {
        title: '1. Real-World Input Enters the System',
        narration: 'A finger tap, microphone voice wave, or camera light hits a sensor and turns into tiny electrical voltages.',
        takeaway: 'Electronics begin by turning physical events into electrical signals.',
      },
      {
        title: '2. Signals Flow Across PCB Traces Into Chips',
        narration: 'Copper tracks on the green circuit board carry power from the PMIC and data into the main silicon processor.',
        takeaway: 'Every chip on a board plays a specialized role—compute, memory, power, or communication.',
      },
      {
        title: '3. Microchips Process & Respond in Nanoseconds',
        narration: 'Inside the silicon die, billions of microscopic switches compute the answer and drive your screen or speaker.',
        takeaway: 'Integration makes modern technology fast, portable, and affordable.',
      },
    ],
    keyTerms: [
      {
        term: 'Microchip / IC',
        simpleMeaning: 'An Integrated Circuit—an entire electronic circuit built onto one tiny piece of semiconductor silicon.',
        whereUsed: 'Smartphones, laptops, appliances, automotive controllers, and satellites.',
      },
      {
        term: 'Silicon Die',
        simpleMeaning: 'The bare rectangular piece of patterned silicon cut from a circular wafer before packaging.',
        whereUsed: 'Inside every packaged processor, memory chip, and sensor.',
      },
      {
        term: 'PCB (Printed Circuit Board)',
        simpleMeaning: 'The rigid board with copper traces that mechanically holds and electrically connects multiple chips.',
        whereUsed: 'Motherboards, phone logic boards, and Arduino/Raspberry Pi boards.',
      },
    ],
    quiz: [
      {
        question: 'What sits inside the protective black plastic package of a microchip?',
        options: [
          'A tiny patterned piece of silicon called a die',
          'Miniaturized glass vacuum tubes',
          'A liquid battery cell',
          'Loose copper coils wrapped by hand',
        ],
        correctIndex: 0,
        explanation: 'The black epoxy package shields the delicate silicon die and connects its tiny pads to external pins.',
      },
      {
        question: 'Why did engineers move from separate discrete parts to Integrated Circuits?',
        options: [
          'To make devices heavier and slower',
          'To dramatically reduce size, power consumption, delay, and cost',
          'Because copper wires stopped conducting electricity',
          'To remove the need for electricity completely',
        ],
        correctIndex: 1,
        explanation: 'Integrating millions of switches onto one silicon crystal shrinks wire lengths, boosts speed, saves power, and lowers unit cost.',
      },
    ],
  },
  {
    number: 2,
    code: '02',
    id: 'ch-02-what-is-vlsi',
    title: 'What Is VLSI?',
    tagline: 'Learn what Very-Large-Scale Integration means and how chips grew from 10 transistors to over 100 billion.',
    estimatedMinutes: 9,
    labKind: 'moore-scale',
    labTitle: 'Interactive Integration Scale & Moore’s Law Explorer',
    labPrompt: 'Drag the timeline slider from 1960 to today to see transistor counts explode while transistor size shrinks to nanometers.',
    learningObjectives: [
      'Define VLSI (Very-Large-Scale Integration) clearly.',
      'Compare SSI, MSI, LSI, VLSI, and modern ultra-large integration eras.',
      'Understand Moore’s Law and why shrinking transistors improves performance, power, and cost.',
    ],
    plainEnglishIntro:
      'VLSI stands for Very-Large-Scale Integration—the engineering art and science of packing millions or billions of microscopic electronic switches (transistors) onto a single tiny silicon chip. What started in the 1960s with a handful of gates per chip evolved into today’s processors containing more transistors than stars visible to the naked eye.',
    analogyTitle: 'From a Single-Room Cabin to a Mega-Skyscraper',
    analogyBody:
      'Small-Scale Integration (SSI) was like building a 4-room house. VLSI is like designing an entire automated metropolis with billions of rooms, power grids, elevators, and traffic lights—where every single room is thousands of times smaller than a human red blood cell.',
    coreConcepts: [
      {
        title: 'The Integration Ladder (SSI → VLSI)',
        beginnerExplanation:
          'As chip factories got better at printing smaller shapes, engineers named each jump: SSI (tens of transistors), MSI (hundreds), LSI (thousands), and VLSI (hundreds of thousands to billions).',
        engineeringNote:
          'Modern SoCs easily exceed 10 billion to 100+ billion transistors, yet the entire field of IC design is still universally called VLSI Engineering.',
        realWorldExample:
          'The 1971 Intel 4004 had 2,300 transistors; modern AI & smartphone chips pack 20 billion to 200 billion transistors.',
      },
      {
        title: 'Moore’s Law & Technology Scaling',
        beginnerExplanation:
          'In 1965, Gordon Moore observed that the number of transistors engineers could fit affordably on a chip roughly doubled every two years.',
        engineeringNote:
          'Smaller transistor gate lengths reduce switching capacitance (C), raising clock frequency and lowering energy per operation—though leakage and thermal density now require architectural innovation.',
        realWorldExample:
          'Feature sizes shrank from 10,000 nm (10 µm) in 1971 down to 3 nm and 2 nm class nodes today.',
      },
      {
        title: 'The Core VLSI Triangle: PPA',
        beginnerExplanation:
          'Every VLSI engineer balances three competing goals: Power (battery/heat), Performance (speed), and Area (silicon size and cost).',
        engineeringNote:
          'Optimizing one corner of PPA usually pressures another—faster transistors often leak more power or require larger area.',
        realWorldExample:
          'A smartwatch chip prioritizes ultra-low Power, while a data-center GPU prioritizes peak Performance.',
      },
    ],
    visualSteps: [
      {
        title: '1. SSI & MSI Era (1960s)',
        narration: 'Early chips held just a few logic gates or a single 4-bit counter—you needed dozens of chips to build a simple calculator.',
        takeaway: 'Early integration proved multiple transistors could share one silicon crystal.',
      },
      {
        title: '2. LSI & Early VLSI (1970s–1980s)',
        narration: 'Entire microprocessors and memory controllers finally fit onto one single silicon die, birthing personal computers.',
        takeaway: 'VLSI unlocked the microprocessor revolution.',
      },
      {
        title: '3. Modern Billion-Transistor VLSI (Today)',
        narration: 'Multiple CPU cores, GPUs, AI accelerators, caches, and radios live together on a fingernail-sized System-on-Chip.',
        takeaway: 'VLSI engineering manages extreme complexity through hierarchy, automation, and verification.',
      },
    ],
    keyTerms: [
      {
        term: 'VLSI',
        simpleMeaning: 'Very-Large-Scale Integration—combining millions to billions of transistors on one silicon chip.',
        whereUsed: 'The umbrella term for modern semiconductor chip design and engineering.',
      },
      {
        term: 'PPA',
        simpleMeaning: 'Power, Performance, and Area—the three fundamental trade-offs in every chip design.',
        whereUsed: 'Every engineering review from architecture through final sign-off.',
      },
      {
        term: 'Process Node (e.g., 28nm, 5nm, 3nm)',
        simpleMeaning: 'A foundry generation label indicating how densely transistors can be packed on silicon.',
        whereUsed: 'Foundry technology selection and chip manufacturing.',
      },
    ],
    quiz: [
      {
        question: 'What does the acronym VLSI stand for?',
        options: [
          'Virtual Logic Software Interface',
          'Very-Large-Scale Integration',
          'Voltage-Limited Silicon Inductor',
          'Variable Layer Signal Interconnect',
        ],
        correctIndex: 1,
        explanation: 'VLSI stands for Very-Large-Scale Integration—integrating huge numbers of transistors onto a single chip.',
      },
      {
        question: 'In VLSI engineering, what are the three pillars of PPA?',
        options: [
          'Packaging, Pins, and Assembly',
          'Power, Performance, and Area',
          'Physics, Photonics, and Acoustics',
          'Programming, Parsing, and Analysis',
        ],
        correctIndex: 1,
        explanation: 'Chip engineers constantly balance Power consumption, Performance (speed), and silicon Area (cost).',
      },
    ],
  },
  {
    number: 3,
    code: '03',
    id: 'ch-03-industry-overview',
    title: 'Semiconductor Industry Overview',
    tagline: 'Explore how fabless designers, foundries, IP providers, EDA companies, and OSATs collaborate globally.',
    estimatedMinutes: 8,
    labKind: 'industry-ecosystem',
    labTitle: 'Interactive Global Semiconductor Supply Chain Explorer',
    labPrompt: 'Switch between Fabless, Foundry, IDM, and EDA/IP models to see who handles each stage of bringing a chip to market.',
    learningObjectives: [
      'Understand why almost no single company builds every piece of a modern chip alone.',
      'Differentiate Fabless, Pure-Play Foundry, IDM, IP, EDA, and OSAT companies.',
      'See how global specialization lowers risk and accelerates innovation.',
    ],
    plainEnglishIntro:
      'Designing a cutting-edge processor takes thousands of specialized engineers, while building a single advanced chip factory ("fab") costs over $15–20 billion! Because both design and manufacturing are enormously complex, the semiconductor industry evolved into a tightly connected global ecosystem of specialists.',
    analogyTitle: 'Publishing a Bestselling Book',
    analogyBody:
      'A Fabless company is like the author who writes and illustrates the book. EDA companies make the writing software. IP vendors supply ready-made maps and chapters. The Foundry is the high-precision printing press, and the OSAT binds the cover and tests the finished book.',
    coreConcepts: [
      {
        title: 'Fabless Designers vs. Pure-Play Foundries',
        beginnerExplanation:
          'Fabless companies design chips on computers and send final blueprints to Pure-Play Foundries—giant specialized factories that manufacture chips for many customers.',
        engineeringNote:
          'Foundries provide Process Design Kits (PDKs), standard cell libraries, and manufacturing capacity while Fabless teams focus capital on architecture and software.',
        realWorldExample:
          'Apple, NVIDIA, Qualcomm, and AMD design chips (Fabless); TSMC and GlobalFoundries manufacture wafers (Foundries).',
      },
      {
        title: 'IDMs (Integrated Device Manufacturers)',
        beginnerExplanation:
          'IDMs do both—they design their own chips AND own factories to manufacture them in-house.',
        engineeringNote:
          'Vertical integration allows tight co-optimization between device physics, memory cells, and circuit design.',
        realWorldExample:
          'Intel, Samsung Semiconductor, Texas Instruments, and Micron operate as IDMs.',
      },
      {
        title: 'EDA, IP Vendors, Equipment & OSATs',
        beginnerExplanation:
          'Behind the scenes, EDA companies build chip-design software, IP companies license ready-made CPU/USB blocks, equipment makers build lithography lasers, and OSATs package and test dies.',
        engineeringNote:
          'Synopsys, Cadence, Siemens EDA, Arm, ASML, Applied Materials, and ASE form the indispensable backbone of modern silicon.',
        realWorldExample:
          'One EUV lithography machine from ASML contains over 100,000 precision parts sourced from across the world.',
      },
    ],
    visualSteps: [
      {
        title: '1. Architecture & Design (Fabless + IP + EDA)',
        narration: 'Designers combine custom logic with licensed IP blocks using specialized EDA software to produce verified chip blueprints.',
        takeaway: 'Design teams focus on innovation without owning a $20B cleanroom factory.',
      },
      {
        title: '2. Wafer Manufacturing (Foundry + Equipment)',
        narration: 'Cleanroom foundries use extreme-ultraviolet lithography and precision equipment to print hundreds of dies per wafer.',
        takeaway: 'Shared mega-fabs keep cutting-edge manufacturing economically viable.',
      },
      {
        title: '3. Packaging, Test & Delivery (OSAT)',
        narration: 'OSAT specialists cut good dies from wafers, seal them in protective packages, run final electrical tests, and ship to product makers.',
        takeaway: 'Every chip in your pocket is a triumph of global engineering collaboration.',
      },
    ],
    keyTerms: [
      {
        term: 'Fabless',
        simpleMeaning: 'A semiconductor company that designs and sells chips without owning a wafer factory.',
        whereUsed: 'NVIDIA, Qualcomm, Apple Silicon, AMD, Broadcom.',
      },
      {
        term: 'Foundry (Fab)',
        simpleMeaning: 'An ultra-clean semiconductor manufacturing plant that fabricates silicon wafers from customer designs.',
        whereUsed: 'TSMC, Samsung Foundry, GlobalFoundries, UMC.',
      },
      {
        term: 'OSAT',
        simpleMeaning: 'Outsourced Semiconductor Assembly and Test—specialists who package dies and run final tests.',
        whereUsed: 'Post-wafer assembly before chips ship to OEMs.',
      },
    ],
    quiz: [
      {
        question: 'Which type of semiconductor company designs chips but relies on external factories to manufacture them?',
        options: ['Pure-Play Foundry', 'Fabless company', 'OSAT provider', 'Raw silicon miner'],
        correctIndex: 1,
        explanation: 'Fabless companies focus on chip architecture, design, and software while partnering with foundries for wafer fabrication.',
      },
      {
        question: 'What is the primary role of an OSAT company?',
        options: [
          'Writing mobile operating systems',
          'Packaging bare silicon dies and running final electrical tests',
          'Creating chip-design CAD software',
          'Designing CPU instruction sets',
        ],
        correctIndex: 1,
        explanation: 'OSAT stands for Outsourced Semiconductor Assembly and Test—turning bare wafer dies into tested, packaged chips.',
      },
    ],
  },
  {
    number: 4,
    code: '04',
    id: 'ch-04-basic-semiconductor',
    title: 'Basic Semiconductor Concepts',
    tagline: 'See why silicon is the magic material between conductors and insulators, and how doping controls electricity.',
    estimatedMinutes: 9,
    labKind: 'doping-conductivity',
    labTitle: 'Interactive Silicon Crystal & Doping Simulator',
    labPrompt: 'Switch between Pure Silicon, N-Type, and P-Type doping, then apply electric voltage to watch charge carriers flow.',
    learningObjectives: [
      'Compare conductors, insulators, and semiconductors.',
      'Understand why ultra-pure crystalline silicon is the foundation of modern chips.',
      'Explain N-type (electron-rich) and P-type (hole-rich) doping and P-N junctions.',
    ],
    plainEnglishIntro:
      'Copper wires always let electricity flow (conductors). Glass and rubber always block electricity (insulators). Semiconductors like silicon sit right in the middle—and that is their superpower! By adding tiny, exact amounts of other atoms (doping) or applying a small voltage, we can turn silicon from a blocker into a conductor on command.',
    analogyTitle: 'A Programmable Traffic Valve',
    analogyBody:
      'A conductor is an open pipe that never turns off. An insulator is a solid brick wall. A semiconductor is a precision water valve—you can open or close it billions of times per second using a tiny control signal.',
    coreConcepts: [
      {
        title: 'Why Silicon Rules Electronics',
        beginnerExplanation:
          'Silicon comes from ordinary quartz sand, is abundant, forms ultra-regular crystals, and naturally grows silicon dioxide—a superb microscopic glass insulator.',
        engineeringNote:
          'Silicon’s 1.12 eV bandgap enables low room-temperature leakage while native SiO2 historically enabled pristine MOS gate interfaces.',
        realWorldExample:
          'Electronic-grade silicon wafers are purified to 99.9999999% ("nine nines") purity before a single transistor is built.',
      },
      {
        title: 'N-Type & P-Type Doping',
        beginnerExplanation:
          'Pure silicon has 4 outer electrons shared neatly with neighbors. Adding Phosphorus (5 outer electrons) creates extra free negative electrons (N-type). Adding Boron (3 outer electrons) leaves positively charged vacancies called "holes" (P-type).',
        engineeringNote:
          'Ion implantation precisely controls dopant concentration from 10^15 to 10^20 atoms/cm³ to set conductivity and transistor threshold voltage.',
        realWorldExample:
          'Every CMOS chip contains millions of alternating N-type and P-type doped wells inside the same silicon substrate.',
      },
      {
        title: 'The P-N Junction (One-Way Valve)',
        beginnerExplanation:
          'When P-type and N-type silicon meet, charges neutralize right at the border, forming a barrier (depletion region). Applying forward voltage lowers the barrier so current flows; reversing voltage widens it to block current.',
        engineeringNote:
          'P-N junctions form diodes, LEDs, solar cells, and the critical source/drain isolation junctions inside every MOSFET.',
        realWorldExample:
          'LED indicator lights and power rectifiers are direct applications of P-N junctions.',
      },
    ],
    visualSteps: [
      {
        title: '1. Pure Intrinsic Silicon Crystal',
        narration: 'Every silicon atom shares 4 valence electrons with its neighbors in a locked grid—very few electrons are free to move.',
        takeaway: 'Pure silicon conducts poorly at room temperature.',
      },
      {
        title: '2. Doping Adds Mobile Carriers',
        narration: 'Implanting Phosphorus introduces free electrons (N-type), while Boron introduces mobile positive holes (P-type).',
        takeaway: 'Doping tunes silicon’s electrical conductivity by orders of magnitude.',
      },
      {
        title: '3. Electric Field Drives Controlled Current',
        narration: 'Applying a voltage pushes electrons toward the positive terminal and holes toward the negative terminal cleanly.',
        takeaway: 'Controlled carrier flow in doped silicon is what makes transistors possible.',
      },
    ],
    keyTerms: [
      {
        term: 'Semiconductor',
        simpleMeaning: 'A material whose electrical conductivity can be precisely controlled between insulator and conductor.',
        whereUsed: 'Silicon, Silicon Carbide (SiC), and Gallium Nitride (GaN) chips.',
      },
      {
        term: 'Doping',
        simpleMeaning: 'Intentionally adding tiny amounts of impurity atoms (like Boron or Phosphorus) to silicon to control charge carriers.',
        whereUsed: 'Ion implantation steps during wafer fabrication.',
      },
      {
        term: 'Hole',
        simpleMeaning: 'The absence of an electron in the silicon crystal bond that behaves like a moving positive charge.',
        whereUsed: 'P-type semiconductor regions and PMOS transistors.',
      },
    ],
    quiz: [
      {
        question: 'What makes a semiconductor like silicon more useful for logic chips than plain copper?',
        options: [
          'Silicon is always a better conductor than copper',
          'Silicon can be switched cleanly between blocking and conducting electricity',
          'Silicon never heats up when current flows',
          'Copper cannot carry electrical current',
        ],
        correctIndex: 1,
        explanation: 'A switch needs both ON and OFF states—semiconductors let engineers precisely control when current flows.',
      },
      {
        question: 'Adding Phosphorus (5 valence electrons) to Silicon creates which type of semiconductor?',
        options: ['P-type (extra holes)', 'N-type (extra free electrons)', 'An insulator', 'A superconductor'],
        correctIndex: 1,
        explanation: 'The 5th electron from Phosphorus is loosely bound and becomes a free negative charge carrier (N-type).',
      },
    ],
  },
  {
    number: 5,
    code: '05',
    id: 'ch-05-transistors',
    title: 'Introduction to Transistors',
    tagline: 'Meet the MOSFET—the microscopic voltage-controlled switch that acts as the building block of every chip.',
    estimatedMinutes: 10,
    labKind: 'mosfet-switch',
    labTitle: 'Interactive NMOS Transistor Switch Lab',
    labPrompt: 'Slide the Gate Voltage (Vgs) from 0.0V to 1.2V to watch the silicon channel form and turn the transistor ON.',
    learningObjectives: [
      'Explain how a MOSFET transistor works as a microscopic voltage-controlled switch.',
      'Identify the four terminals: Gate, Source, Drain, and Body (Substrate).',
      'Compare NMOS and PMOS transistors and understand FinFET / GAA evolution.',
    ],
    plainEnglishIntro:
      'If a microchip is a giant Lego castle, the transistor is the single Lego brick. Modern digital chips use a transistor called a MOSFET (Metal-Oxide-Semiconductor Field-Effect Transistor). It has no moving mechanical parts—instead, a tiny voltage on its Gate terminal creates an invisible electrical bridge that lets current flow between Source and Drain.',
    analogyTitle: 'A Footbridge Controlled by a Magnet',
    analogyBody:
      'Imagine two riverbanks (Source and Drain) separated by water (P-type silicon). When the Gate voltage is OFF, no electrons can cross. When you raise the Gate voltage above the threshold, electrons are pulled up to the surface to form a bridge (channel), letting current rush smoothly across!',
    coreConcepts: [
      {
        title: 'How an NMOS Switch Turns ON and OFF',
        beginnerExplanation:
          'When Gate voltage is 0V (below threshold Vth), the NMOS transistor is OFF—blocking current. When Gate voltage rises above Vth (logic 1), an N-channel forms and connects Source to Drain (ON).',
        engineeringNote:
          'The Gate sits over an ultra-thin insulating oxide, so virtually zero steady-state DC current enters the gate—only capacitive charging energy during transitions.',
        realWorldExample:
          'NMOS transistors are champions at pulling a circuit node strongly down to Ground (Logic 0).',
      },
      {
        title: 'Its Partner: The PMOS Transistor',
        beginnerExplanation:
          'PMOS works as the exact mirror image of NMOS: it turns ON when the Gate is LOW (0V) and turns OFF when the Gate is HIGH (VDD).',
        engineeringNote:
          'Pairing Complementary PMOS (pull-up) and NMOS (pull-down) devices creates CMOS logic with near-zero static power dissipation.',
        realWorldExample:
          'PMOS transistors pull outputs cleanly up to the supply rail (Logic 1).',
      },
      {
        title: 'Planar → FinFET → Gate-All-Around (GAA)',
        beginnerExplanation:
          'When transistors shrank below 20 nanometers, flat gates struggled to shut off leaky current. Engineers raised the silicon channel into a 3D vertical "Fin" (FinFET) and now wrap the gate completely around tiny horizontal nanosheets (GAA).',
        engineeringNote:
          '3D electrostatic gate control suppresses short-channel effects and subthreshold leakage at 16nm down to 2nm nodes.',
        realWorldExample:
          'Modern 5nm/3nm smartphone processors rely on billions of FinFET and GAA nanosheet transistors.',
      },
    ],
    visualSteps: [
      {
        title: '1. Gate Voltage = 0V (Switch OFF)',
        narration: 'No electric field attracts electrons under the gate. The path between Source and Drain stays blocked—current is zero.',
        takeaway: 'Below threshold voltage (Vth), the MOSFET acts like an open switch.',
      },
      {
        title: '2. Gate Voltage Crosses Threshold (Vgs > Vth)',
        narration: 'Positive charge on the Gate attracts free electrons beneath the thin oxide insulator, forming a conductive channel.',
        takeaway: 'The Gate controls conductivity purely via an electric field—no mechanical wear.',
      },
      {
        title: '3. Current Flows Source → Drain (Switch ON)',
        narration: 'Electrons stream smoothly through the channel, switching the next transistor in picoseconds.',
        takeaway: 'Billions of these fast switches working together compute everything inside a chip.',
      },
    ],
    keyTerms: [
      {
        term: 'MOSFET',
        simpleMeaning: 'Metal-Oxide-Semiconductor Field-Effect Transistor—the fundamental microscopic switch of digital chips.',
        whereUsed: 'Virtually 100% of modern digital processors, SRAM, and SoCs.',
      },
      {
        term: 'Threshold Voltage (Vth)',
        simpleMeaning: 'The minimum Gate voltage needed to form a conducting channel and turn the transistor ON.',
        whereUsed: 'Transistor sizing, speed vs. leakage trade-offs (LVT/SVT/HVT cells).',
      },
      {
        term: 'CMOS',
        simpleMeaning: 'Complementary MOS—pairing PMOS and NMOS transistors so almost no power is wasted when idle.',
        whereUsed: 'Standard digital logic gates in every VLSI chip.',
      },
    ],
    quiz: [
      {
        question: 'Which terminal of a MOSFET acts as the control input that turns the switch ON or OFF?',
        options: ['Drain', 'Source', 'Gate', 'Heat sink'],
        correctIndex: 2,
        explanation: 'Applying voltage to the Gate creates the electric field that forms or removes the conducting channel.',
      },
      {
        question: 'Why did the chip industry evolve from flat planar transistors to 3D FinFET and GAA nanosheets?',
        options: [
          'To make transistors visible without a microscope',
          'To wrap the gate around more sides of the channel and stop leakage at tiny sizes',
          'To eliminate the need for silicon',
          'To slow down chip clock speeds',
        ],
        correctIndex: 1,
        explanation: 'Wrapping the gate around 3 sides (FinFET) or 4 sides (GAA) gives much tighter control to shut off current cleanly.',
      },
    ],
  },
];
