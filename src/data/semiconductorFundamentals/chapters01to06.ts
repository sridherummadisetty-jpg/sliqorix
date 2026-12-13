import type { SemiChapter } from './types.ts';

export const SEMI_CHAPTERS_01_TO_06: SemiChapter[] = [
  {
    number: 1,
    code: '01',
    id: 'intro-semiconductor-physics',
    title: 'Introduction to Semiconductor Physics',
    tagline: 'Why understanding the physics of silicon atoms unlocks every modern microchip, sensor, and processor.',
    estimatedMinutes: 6,
    labKind: 'physics-to-chip',
    labTitle: 'Zoom Ladder: From Silicon Atom to 100B-Transistor Chip',
    labPrompt: 'Step through five physical length scales to see how quantum behavior at 0.2 nanometers controls a full processor.',
    learningObjectives: [
      'Explain why semiconductor physics sits underneath all digital and analog VLSI circuits',
      'Trace the hierarchy from atoms and crystals up to transistors, gates, and full SoCs',
      'Recognize the key trade-offs (speed, power, leakage, heat) governed by device physics',
    ],
    plainEnglishIntro:
      'Every smartphone, laptop, and AI accelerator runs on billions of microscopic switches etched into silicon. Semiconductor physics is the rulebook that explains why silicon can behave like an insulator one nanosecond and a fast conductor the next—allowing engineers to sculpt electricity with atomic precision.',
    analogyTitle: 'Architecture vs. Material Science',
    analogyBody:
      'Designing a skyscraper requires knowing how steel bends under wind and heat. Designing a microchip is the same: RTL code is the architectural blueprint, while semiconductor physics tells you how strongly the silicon switches conduct, how fast they flip, and how much heat they produce.',
    coreConcepts: [
      {
        title: 'Why Semiconductors Are Special',
        beginnerExplanation:
          'Metals always conduct electricity and glass almost never conducts. Semiconductors sit cleanly in the middle—their conductivity can be tuned by a factor of a billion using tiny electric fields, light, heat, or trace impurity atoms.',
        engineeringNote:
          'Controlling carrier density across 10¹⁰ to 10²⁰ cm⁻³ lets engineers build switches, diodes, memories, and photodetectors on a single substrate.',
        realWorldExample:
          'A single transistor gate voltage swing of 0.7 V changes drain current by over six orders of magnitude.',
      },
      {
        title: 'The Five-Layer Physics-to-Chip Hierarchy',
        beginnerExplanation:
          'Atoms bond into crystals, crystals form energy bands, doped crystals create PN junctions and MOSFETs, MOSFETs form logic gates, and billions of gates form complete systems-on-chip.',
        engineeringNote:
          'Compact device models like BSIM-CMG translate quantum and electrostatic physics into fast equations used by SPICE circuit simulators.',
        realWorldExample:
          'When a foundry shrinks a node from 5 nm to 3 nm, device physicists update transistor models before chip designers synthesize a single gate.',
      },
      {
        title: 'Why VLSI Engineers Still Need Device Physics',
        beginnerExplanation:
          'Even digital designers writing Verilog run into physics daily: chips slow down when hot, leak battery power when idle, and vary slightly from die to die across a wafer.',
        engineeringNote:
          'Static timing analysis (PVT corners), IR-drop signoff, and ESD protection all come directly from semiconductor device behavior.',
        realWorldExample:
          'Smartphone CPUs throttle clock speed during gaming because higher temperature reduces silicon carrier mobility and raises leakage.',
      },
    ],
    keyFormula: {
      equation: 'P_total = α · C · V_DD² · f  +  V_DD · I_leak',
      name: 'Chip Power Meets Device Physics',
      meaning: 'Switching power depends on voltage and capacitance, while idle leakage current comes directly from transistor physics.',
      variables: [
        { symbol: 'C', meaning: 'Gate & wire capacitance (set by oxide & geometry)' },
        { symbol: 'V_DD', meaning: 'Supply voltage (limited by transistor threshold V_TH)' },
        { symbol: 'I_leak', meaning: 'Subthreshold leakage current through an "off" transistor' },
      ],
    },
    visualSteps: [
      {
        title: 'Atomic & Crystal Foundation (~0.5 nm)',
        narration: 'Silicon atoms lock into a repeating crystal lattice, sharing outer electrons in orderly covalent bonds.',
        takeaway: 'Crystal perfection sets the baseline for clean, predictable electron motion.',
      },
      {
        title: 'Controlled Device Switch (~10–20 nm)',
        narration: 'Adding tiny impurities and an insulated metal gate turns a tiny slice of crystal into a controllable MOSFET switch.',
        takeaway: 'Voltage on the gate switches current ON or OFF without any moving mechanical parts.',
      },
      {
        title: 'System-Scale Silicon (~1 cm²)',
        narration: 'Billions of these physical switches wire together through microscopic copper layers to compute, store memory, and run AI.',
        takeaway: 'Every macro-level chip metric—GHz speed, battery life, and thermal limit—starts at the physics level.',
      },
    ],
    keyTerms: [
      {
        term: 'Semiconductor',
        simpleMeaning: 'A solid material whose ability to conduct electricity can be precisely controlled by doping, voltage, light, or temperature.',
        whereUsed: 'All diodes, transistors, sensors, and integrated circuits.',
      },
      {
        term: 'Device Physics',
        simpleMeaning: 'The study of how charge carriers move inside semiconductor structures like PN junctions and MOSFETs.',
        whereUsed: 'Foundry PDKs, SPICE modeling, analog design, and advanced node R&D.',
      },
      {
        term: 'Compact Model (BSIM)',
        simpleMeaning: 'Mathematical equations that summarize transistor physics so circuit simulators can analyze millions of devices quickly.',
        whereUsed: 'HSPICE, Spectre, and standard-cell timing characterization.',
      },
    ],
    quiz: [
      {
        question: 'What makes semiconductors uniquely valuable for building microchips compared to metals or insulators?',
        options: [
          'They have lower electrical resistance than copper at room temperature',
          'Their electrical conductivity can be precisely switched and tuned across orders of magnitude',
          'They never generate heat when current passes through them',
        ],
        correctIndex: 1,
        explanation: 'Semiconductors can act like insulators when OFF and strong conductors when ON, enabling electronic switches.',
      },
      {
        question: 'How does semiconductor physics directly affect everyday digital VLSI design?',
        options: [
          'It determines switching delay, power consumption, leakage, and temperature sensitivity',
          'It only matters when writing Python scripts',
          'It only applies to mechanical relays outside the chip',
        ],
        correctIndex: 0,
        explanation: 'Timing corners, supply voltage scaling, and standby leakage are all physical consequences of transistor behavior.',
      },
    ],
  },
  {
    number: 2,
    code: '02',
    id: 'atomic-structure-basic-physics',
    title: 'Atomic Structure and Basic Physics',
    tagline: 'Inside the silicon atom: protons, electron shells, valence electrons, and why Group IV atoms bond so cleanly.',
    estimatedMinutes: 7,
    labKind: 'bohr-silicon-atom',
    labTitle: 'Interactive Atomic Shell & Valence Explorer',
    labPrompt: 'Switch between Silicon, Boron, Phosphorus, and Germanium to inspect electron shells and valence bonding behavior.',
    learningObjectives: [
      'Identify the nucleus, core electrons, and valence electrons of a silicon atom (Z = 14)',
      'Explain why silicon’s 4 valence electrons create strong covalent crystal bonds',
      'Connect shell ionization energy and electric charge (q = 1.6 × 10⁻¹⁹ C) to electronic devices',
    ],
    plainEnglishIntro:
      'To understand how silicon conducts electricity, zoom all the way into a single atom. An atom has a positively charged nucleus surrounded by negatively charged electrons arranged in layered energy shells. Only the outermost shell—the valence shell—interacts with neighboring atoms and drives all semiconductor electronics.',
    analogyTitle: 'Concentric Stadium Seating',
    analogyBody:
      'Think of electron shells like rows in a stadium around the center field (the nucleus). Inner rows fill up first and hold spectators tightly. Only people in the outermost open row—the valence shell—can easily trade seats or walk into the aisle to carry current.',
    coreConcepts: [
      {
        title: 'Silicon’s 2 – 8 – 4 Shell Structure',
        beginnerExplanation:
          'Silicon has atomic number 14: 14 protons in its nucleus and 14 electrons orbiting in shells holding 2, 8, and 4 electrons.',
        engineeringNote:
          'Electron configuration is 1s² 2s² 2p⁶ 3s² 3p²; the 3s and 3p orbitals hybridize into four symmetric sp³ tetrahedral bonds.',
        realWorldExample:
          'Because silicon sits halfway between an empty shell (0) and a full shell (8), it happily shares electrons with four neighbors.',
      },
      {
        title: 'Valence Electrons & Covalent Bonding',
        beginnerExplanation:
          'Atoms are most stable with 8 electrons in their outer shell (the octet rule). Each silicon atom shares its 4 valence electrons with 4 adjacent silicon atoms, giving every atom a stable set of 8 shared electrons.',
        engineeringNote:
          'Breaking one covalent bond in silicon requires roughly 1.12 eV of energy—the exact origin of silicon’s bandgap.',
        realWorldExample:
          'Pure silicon at absolute zero (0 K) has all covalent bonds locked intact, making it an insulator.',
      },
      {
        title: 'Fundamental Charge & Electron-Volt (eV)',
        beginnerExplanation:
          'A single electron carries an incredibly tiny charge (q = 1.6 × 10⁻¹⁹ coulombs). Because joules are huge at the atomic scale, physicists measure atomic energies in electron-volts (eV).',
        engineeringNote:
          '1 eV = 1.602 × 10⁻¹⁹ J is the kinetic energy gained by one electron moving through a 1-volt potential difference.',
        realWorldExample:
          'Thermal energy at room temperature (300 K) is kT ≈ 0.0259 eV (25.9 meV), a number used constantly in diode and MOSFET formulas.',
      },
    ],
    keyFormula: {
      equation: 'E (J) = q · V   where   1 eV = 1.602 × 10⁻¹⁹ J',
      name: 'The Electron-Volt Energy Unit',
      meaning: 'Converts conveniently between circuit voltage (V) and atomic energy levels (eV).',
      variables: [
        { symbol: 'q', meaning: 'Elementary charge = 1.602 × 10⁻¹⁹ C' },
        { symbol: 'V', meaning: 'Electric potential difference in volts' },
        { symbol: 'kT', meaning: 'Thermal energy ≈ 0.0259 eV at room temperature (300 K)' },
      ],
    },
    visualSteps: [
      {
        title: 'Positively Charged Nucleus',
        narration: 'At the center sits a dense core of 14 protons (+14q) and 14 neutrons holding the atom together.',
        takeaway: 'The nucleus stays fixed in place inside a solid crystal; only electrons move.',
      },
      {
        title: 'Tightly Bound Inner Shells (2 + 8)',
        narration: 'The first two shells hold 10 core electrons tightly locked close to the nucleus. They never participate in electrical conduction.',
        takeaway: 'Core electrons shield the nucleus so the outer electrons feel an effective +4 charge.',
      },
      {
        title: 'Four Active Valence Electrons',
        narration: 'The outer 3rd shell holds 4 valence electrons ready to form covalent bonds—or break free when given enough energy.',
        takeaway: 'Valence count (3, 4, or 5) determines whether an atom is a P-dopant, semiconductor host, or N-dopant.',
      },
    ],
    keyTerms: [
      {
        term: 'Valence Electron',
        simpleMeaning: 'An electron in the outermost shell of an atom that participates in chemical bonding and electrical conduction.',
        whereUsed: 'Explaining silicon bonding, doping (Group III / V), and energy bands.',
      },
      {
        term: 'Covalent Bond',
        simpleMeaning: 'A strong atomic link formed when two neighboring atoms share a pair of valence electrons.',
        whereUsed: 'Silicon and germanium diamond crystal structures.',
      },
      {
        term: 'Electron-Volt (eV)',
        simpleMeaning: 'The standard unit of energy in semiconductor physics—the energy an electron gains across 1 volt.',
        whereUsed: 'Bandgaps, barrier heights, ionization energies, and photon energies.',
      },
    ],
    quiz: [
      {
        question: 'How many valence electrons sit in the outermost shell of a neutral Silicon (Z = 14) atom?',
        options: ['2 valence electrons', '4 valence electrons', '6 valence electrons'],
        correctIndex: 1,
        explanation: 'Silicon’s 14 electrons fill shells as 2, 8, and 4—giving 4 valence electrons in the outer shell.',
      },
      {
        question: 'Why do semiconductor engineers measure atomic energies in electron-volts (eV) instead of joules?',
        options: [
          'Because 1 eV directly links atomic energies to circuit voltages (1 V × 1 electron charge)',
          'Because joules cannot be used for electrical energy',
          'Because silicon only operates at exactly 1 volt',
        ],
        correctIndex: 0,
        explanation: '1 eV equals 1.602 × 10⁻¹⁹ J, matching the natural scale of atomic bandgaps and circuit voltages.',
      },
    ],
  },
  {
    number: 3,
    code: '03',
    id: 'electrons-holes-charge',
    title: 'Electrons, Holes and Charge',
    tagline: 'How semiconductors carry electric current with two distinct partners: free negative electrons and positive holes.',
    estimatedMinutes: 7,
    labKind: 'electron-hole-pair',
    labTitle: 'Electron-Hole Pair Generation & Drift Simulator',
    labPrompt: 'Add heat or light photons to break silicon covalent bonds, then apply an electric field to watch electrons and holes move in opposite directions.',
    learningObjectives: [
      'Define what a "hole" physically represents inside a silicon covalent lattice',
      'Explain electron-hole pair (EHP) generation and recombination',
      'Predict the opposite motion directions of electrons and holes—and why both add to total electric current',
    ],
    plainEnglishIntro:
      'In a copper wire, only free electrons carry electricity. In a semiconductor, something remarkable happens: when heat or light kicks an electron out of a covalent bond, it leaves behind an empty seat called a hole. Neighboring bound electrons can hop into that empty seat, making the empty seat move like a positively charged particle!',
    analogyTitle: 'The Bubble in a Tilted Water Tube (or Parking Lot)',
    analogyBody:
      'Imagine a row of cars bumper-to-bumper with one empty parking space at the front. As each car moves forward one slot, the empty space travels backward down the lane. The cars are valence electrons; the moving empty space is a positive hole.',
    coreConcepts: [
      {
        title: 'Free Electrons (Negative Charge −q)',
        beginnerExplanation:
          'Once an electron absorbs enough thermal or light energy to escape its covalent bond, it roams freely through the crystal and accelerates opposite to an applied electric field.',
        engineeringNote:
          'Free electrons occupy conduction band states and have a smaller effective mass in silicon than holes, giving them higher mobility (μ_n ≈ 1350 cm²/V·s).',
        realWorldExample:
          'NMOS transistors rely on free electrons in the channel and are naturally faster than same-sized PMOS transistors.',
      },
      {
        title: 'Holes (Effective Positive Charge +q)',
        beginnerExplanation:
          'A hole is not a new subatomic particle—it is a missing valence electron in a covalent bond. Because tracking one missing seat is far easier than tracking billions of shifting bond electrons, physics treats a hole as a +q carrier.',
        engineeringNote:
          'Holes move via valence-band electron hopping, yielding lower mobility in silicon (μ_p ≈ 480 cm²/V·s) than electrons.',
        realWorldExample:
          'PMOS transistors conduct using holes, so digital standard cells often size PMOS slightly wider than NMOS to balance rise and fall times.',
      },
      {
        title: 'Generation & Recombination Balance',
        beginnerExplanation:
          'Heat and light continuously break bonds to generate Electron-Hole Pairs (EHPs). At the same time, wandering free electrons occasionally fall back into holes—releasing heat or light—in a process called recombination.',
        engineeringNote:
          'In thermal equilibrium, the generation rate G equals the recombination rate R, keeping carrier concentrations steady.',
        realWorldExample:
          'Camera image sensors absorb incoming light photons to generate EHPs; LEDs do the exact reverse, recombining electrons and holes to emit light.',
      },
    ],
    keyFormula: {
      equation: 'I_total = I_electron + I_hole',
      name: 'Two-Carrier Semiconductor Current',
      meaning: 'Even though electrons and holes move in opposite physical directions, their opposite charges make both conventional currents add together!',
      variables: [
        { symbol: 'I_electron', meaning: 'Current carried by negative electrons moving opposite to E-field' },
        { symbol: 'I_hole', meaning: 'Current carried by positive holes moving along the E-field' },
      ],
    },
    visualSteps: [
      {
        title: 'Energy Breaks a Covalent Bond',
        narration: 'Thermal vibration or an incoming photon supplies ≥ 1.12 eV, freeing one valence electron and creating a vacancy (hole).',
        takeaway: 'Every broken bond creates one Electron-Hole Pair (1 free electron + 1 hole).',
      },
      {
        title: 'Electric Field Separates Carriers',
        narration: 'Apply voltage across the crystal: negative electrons drift toward the (+) terminal, while positive holes drift toward the (−) terminal.',
        takeaway: 'Opposite charge × opposite velocity = conventional current flowing in the SAME direction.',
      },
      {
        title: 'Recombination Restores a Bond',
        narration: 'When a free electron meets a hole, it drops back into the bond and both mobile carriers vanish, releasing energy.',
        takeaway: 'Carrier lifetime (τ) measures how long an electron-hole pair survives before recombining.',
      },
    ],
    keyTerms: [
      {
        term: 'Hole',
        simpleMeaning: 'A missing electron in a covalent bond that behaves like a mobile positive charge (+q).',
        whereUsed: 'P-type silicon, PN junctions, BJTs, and PMOS transistors.',
      },
      {
        term: 'Electron-Hole Pair (EHP)',
        simpleMeaning: 'A free electron and its matching hole created simultaneously when a covalent bond breaks.',
        whereUsed: 'Thermal leakage, solar cells, and CMOS image sensors.',
      },
      {
        term: 'Recombination',
        simpleMeaning: 'The process where a free electron fills a hole, restoring a covalent bond and releasing energy as heat or light.',
        whereUsed: 'LED light emission, diode switching speed, and BJT base current.',
      },
    ],
    quiz: [
      {
        question: 'When an electric field points to the right, which way do electrons and holes drift, and how do their currents combine?',
        options: [
          'Electrons move left, holes move right, and their conventional currents cancel out to zero',
          'Electrons move left, holes move right, and both produce conventional current to the right',
          'Both electrons and holes move to the right together',
        ],
        correctIndex: 1,
        explanation: 'Negative charge moving left equals positive conventional current to the right, adding directly to hole current moving right.',
      },
      {
        question: 'What happens physically during electron-hole recombination?',
        options: [
          'A free electron drops into an empty covalent bond (hole), eliminating both mobile carriers',
          'Two protons fuse inside the silicon nucleus',
          'A silicon atom turns into copper',
        ],
        correctIndex: 0,
        explanation: 'Recombination refills the broken bond and releases the bandgap energy as heat (phonons) or light (photons).',
      },
    ],
  },
  {
    number: 4,
    code: '04',
    id: 'energy-levels-energy-bands',
    title: 'Energy Levels and Energy Bands',
    tagline: 'How isolated atomic energy lines merge into the Valence Band, Bandgap, and Conduction Band inside a crystal.',
    estimatedMinutes: 8,
    labKind: 'band-splitting',
    labTitle: 'Atomic Spacing to Energy Band Splitting Simulator',
    labPrompt: 'Slide silicon atoms closer together toward the crystal lattice spacing (0.543 nm) and watch discrete levels split into bands.',
    learningObjectives: [
      'Understand why electrons in a single atom occupy quantized (discrete) energy levels',
      'Explain how bringing billions of atoms together creates continuous energy bands separated by a forbidden bandgap',
      'Read a basic semiconductor energy band diagram (E_C, E_V, E_g, and E_F)',
    ],
    plainEnglishIntro:
      'In a single isolated atom, electrons can only sit on exact, narrow energy rungs—like steps on a ladder. When billions of silicon atoms pack closely into a solid crystal, quantum rules prevent overlapping electrons from sharing identical states. The single rungs split into billions of ultra-tightly packed levels that blur into wide highways called Energy Bands.',
    analogyTitle: 'Two-Story Parking Garage',
    analogyBody:
      'Picture the Valence Band as a completely packed lower deck where cars cannot easily move, and the Conduction Band as an empty upper deck where cars can zip freely. The forbidden Bandgap (E_g) is the concrete ramp height between floors—cars need enough energy to climb it.',
    coreConcepts: [
      {
        title: 'Pauli Exclusion & Band Splitting',
        beginnerExplanation:
          'When two atoms get close, each shared energy level splits in two. Bring 10²² atoms together in a silicon wafer, and each level splits into 10²² sub-levels spaced so finely they form a continuous band.',
        engineeringNote:
          'The Pauli Exclusion Principle forbids two electrons in the same interacting quantum system from sharing identical quantum numbers.',
        realWorldExample:
          'Silicon’s 3s and 3p orbitals merge and then separate into two bands at the equilibrium spacing a = 0.543 nm.',
      },
      {
        title: 'Valence Band (E_V) & Conduction Band (E_C)',
        beginnerExplanation:
          'The Valence Band holds electrons locked in covalent bonds. The Conduction Band above it holds free electrons that can carry electric current effortlessly across the crystal.',
        engineeringNote:
          'Energy increases upward for electrons (kinetic energy goes up above E_C), while hole energy increases downward below E_V.',
        realWorldExample:
          'An electron promoted from E_V to E_C leaves a mobile hole behind at the top of the Valence Band.',
      },
      {
        title: 'The Forbidden Bandgap (E_g = E_C − E_V)',
        beginnerExplanation:
          'Between the Valence and Conduction bands lies a forbidden energy zone where pure silicon has zero allowed electron states. An electron must absorb at least E_g in one jump to cross it.',
        engineeringNote:
          'For silicon at 300 K, E_g = 1.12 eV. Bandgap shrinks slightly with temperature (Varshni relation), increasing leakage in hot chips.',
        realWorldExample:
          'A visible red photon (~1.8 eV) exceeds silicon’s 1.12 eV bandgap and is absorbed, which is why silicon looks dark opaque gray and works as a solar cell.',
      },
    ],
    keyFormula: {
      equation: 'E_g = E_C − E_V   (Silicon: 1.12 eV at 300 K)',
      name: 'Semiconductor Bandgap Energy',
      meaning: 'The minimum energy required to liberate a bound valence electron into a free conduction electron.',
      variables: [
        { symbol: 'E_C', meaning: 'Bottom edge of the Conduction Band' },
        { symbol: 'E_V', meaning: 'Top edge of the Valence Band' },
        { symbol: 'E_g', meaning: 'Forbidden Bandgap energy in electron-volts (eV)' },
      ],
    },
    visualSteps: [
      {
        title: 'Isolated Atoms: Sharp Discrete Lines',
        narration: 'Far apart, every silicon atom has identical sharp 3s and 3p energy lines that do not interact.',
        takeaway: 'Single atoms have discrete spectra; solids have bands.',
      },
      {
        title: 'Atoms Pack Closer: Orbitals Overlap & Split',
        narration: 'As interatomic spacing shrinks, electron clouds overlap and Pauli Exclusion forces energy levels to split into broad bands.',
        takeaway: '10²² overlapping atoms create continuous allowed bands.',
      },
      {
        title: 'Equilibrium Crystal: Clear 1.12 eV Bandgap',
        narration: 'At silicon’s natural crystal spacing (0.543 nm), a clean 1.12 eV forbidden gap opens between the filled Valence Band and empty Conduction Band.',
        takeaway: 'Energy band diagrams are the universal language used to analyze diodes, MOSFETs, and CMOS.',
      },
    ],
    keyTerms: [
      {
        term: 'Conduction Band (E_C)',
        simpleMeaning: 'The upper energy band where electrons are free from atomic bonds and can conduct electricity.',
        whereUsed: 'Band diagrams of semiconductors, junctions, and MOSFET channels.',
      },
      {
        term: 'Valence Band (E_V)',
        simpleMeaning: 'The lower energy band occupied by bonding electrons; empty states here act as positive holes.',
        whereUsed: 'Explaining covalent bonds, holes, and optical absorption.',
      },
      {
        term: 'Bandgap (E_g)',
        simpleMeaning: 'The forbidden energy gap between E_V and E_C that determines whether a material is a metal, semiconductor, or insulator.',
        whereUsed: 'Material selection for silicon VLSI, GaN power chips, and LEDs.',
      },
    ],
    quiz: [
      {
        question: 'Why do isolated atomic energy levels turn into wide energy bands inside a solid silicon crystal?',
        options: [
          'Gravity compresses the atoms into a flat plane',
          'Overlapping electron orbitals split into billions of closely spaced states due to the Pauli Exclusion Principle',
          'Copper wires pull the energy levels downward',
        ],
        correctIndex: 1,
        explanation: 'When atoms pack closely, Pauli Exclusion forces overlapping electron states to split into continuous energy bands.',
      },
      {
        question: 'What is the approximate bandgap energy (E_g) of silicon at room temperature (300 K)?',
        options: ['0.00 eV', '1.12 eV', '9.00 eV'],
        correctIndex: 1,
        explanation: 'Silicon has an indirect bandgap of 1.12 eV at 300 K—large enough to block leakage, small enough to control easily.',
      },
    ],
  },
  {
    number: 5,
    code: '05',
    id: 'conductors-insulators-semiconductors',
    title: 'Conductors, Insulators and Semiconductors',
    tagline: 'How a single number—the bandgap—separates copper interconnects, silicon oxide insulators, and silicon transistors.',
    estimatedMinutes: 6,
    labKind: 'bandgap-classifier',
    labTitle: 'Interactive Bandgap & Conductivity Classifier',
    labPrompt: 'Sweep the bandgap energy (E_g) from 0 eV to 9 eV or pick real chip materials to inspect electron flow and resistivity.',
    learningObjectives: [
      'Compare the energy band diagrams of metals, semiconductors, and insulators',
      'Understand why all three material classes are built side-by-side inside every microchip',
      'Contrast how temperature affects conductivity in metals versus semiconductors',
    ],
    plainEnglishIntro:
      'Every microchip is a layered sandwich of three material families: metals to wire signals around, insulators to block unwanted electrical shorts, and semiconductors to act as controllable switches. What separates all three is simply how wide their energy bandgap is.',
    analogyTitle: 'Bridges, Drawbridges, and Canyons',
    analogyBody:
      'A conductor (copper) is a wide-open flat bridge—traffic crosses effortlessly anytime. An insulator (silicon dioxide) is a mile-wide canyon nobody can jump. A semiconductor (silicon) is a controllable drawbridge that opens or closes on command.',
    coreConcepts: [
      {
        title: 'Conductors / Metals (E_g = 0 eV)',
        beginnerExplanation:
          'In metals like copper, aluminum, and tungsten, the valence and conduction bands overlap with zero gap. A huge sea of free electrons (~10²² cm⁻³) is always ready to flow at the slightest voltage.',
        engineeringNote:
          'In metals, higher temperature increases atomic lattice vibrations (phonons), which scatter electrons and INCREASE resistance.',
        realWorldExample:
          'Back-End-of-Line (BEOL) metal layers (M1–M15) use copper and cobalt interconnects to route clocks and data across a chip.',
      },
      {
        title: 'Insulators / Dielectrics (E_g > 4 eV)',
        beginnerExplanation:
          'In insulators like silicon dioxide (SiO₂, E_g ≈ 9 eV) or HfO₂, the forbidden gap is huge. Room-temperature heat cannot push electrons across, so virtually no current flows.',
        engineeringNote:
          'High-k gate dielectrics like HfO₂ allow strong capacitive gate control over the transistor channel while preventing quantum tunneling leakage.',
        realWorldExample:
          'A thin insulating oxide layer separates a MOSFET’s metal gate from its silicon channel so the gate controls current by electric field alone.',
      },
      {
        title: 'Semiconductors (E_g ≈ 0.5 – 3.5 eV)',
        beginnerExplanation:
          'Semiconductors have a modest bandgap. Pure silicon sits near an insulator when cold, conducts moderately when warmed, and turns into a precision conductor when doped or gated.',
        engineeringNote:
          'Unlike metals, intrinsic semiconductors have a negative temperature coefficient of resistance because thermal carrier generation grows exponentially with T.',
        realWorldExample:
          'Silicon (1.12 eV) dominates logic/memory chips, while wide-bandgap GaN (3.4 eV) and SiC (3.26 eV) power EV inverters and fast chargers.',
      },
    ],
    keyFormula: {
      equation: 'ρ = 1 / σ   (Ω·cm)',
      name: 'Resistivity vs. Conductivity',
      meaning: 'Resistivity spans over 20 orders of magnitude from copper (~1.7×10⁻⁶ Ω·cm) to silicon (~10⁻³ to 10⁵ Ω·cm) to SiO₂ (~10¹⁶ Ω·cm).',
      variables: [
        { symbol: 'ρ', meaning: 'Electrical resistivity (opposition to current flow)' },
        { symbol: 'σ', meaning: 'Electrical conductivity (ease of current flow)' },
      ],
    },
    visualSteps: [
      {
        title: 'Metal: Overlapping Bands (Zero Gap)',
        narration: 'Valence and conduction bands overlap so electrons move freely with almost zero activation energy.',
        takeaway: 'Great for chip wiring (Copper / Tungsten), impossible to turn "OFF" as a switch.',
      },
      {
        title: 'Semiconductor: Modest Gap (1.12 eV)',
        narration: 'A moderate gap allows selective control via doping and gate electric fields.',
        takeaway: 'The active heart of every transistor, diode, and memory cell.',
      },
      {
        title: 'Insulator: Massive Gap (~9 eV)',
        narration: 'The huge forbidden barrier blocks electron flow even under strong electric fields.',
        takeaway: 'Essential for gate dielectrics (SiO₂ / HfO₂) and isolating neighboring copper wires.',
      },
    ],
    keyTerms: [
      {
        term: 'Dielectric (Insulator)',
        simpleMeaning: 'An electrical insulator that supports electric fields without conducting DC current.',
        whereUsed: 'MOSFET gate oxide and inter-layer wire isolation inside chips.',
      },
      {
        term: 'Resistivity (ρ)',
        simpleMeaning: 'An intrinsic material property measuring how strongly a material opposes electric current.',
        whereUsed: 'Comparing copper interconnects, doped silicon wells, and oxide barriers.',
      },
      {
        term: 'Wide-Bandgap Semiconductor',
        simpleMeaning: 'Materials like SiC or GaN with E_g > 3 eV that withstand much higher voltages and temperatures than silicon.',
        whereUsed: 'Electric vehicle traction inverters, 5G RF amplifiers, and compact USB-C GaN chargers.',
      },
    ],
    quiz: [
      {
        question: 'Which material serves as the electrical insulator separating a MOSFET gate from the silicon channel?',
        options: [
          'Copper (E_g = 0 eV)',
          'Silicon Dioxide / High-k Dielectric (E_g ≈ 5–9 eV)',
          'Germanium (E_g = 0.67 eV)',
        ],
        correctIndex: 1,
        explanation: 'A high-bandgap dielectric blocks DC gate current while allowing the gate electric field to control the channel below.',
      },
      {
        question: 'What happens to the resistance of a pure (intrinsic) semiconductor vs. a metal when temperature rises moderately?',
        options: [
          'Semiconductor resistance drops (more carriers generated), while metal resistance rises (more scattering)',
          'Both drop to zero resistance',
          'Neither changes with temperature',
        ],
        correctIndex: 0,
        explanation: 'Metals already have fixed massive carrier density so extra heat only adds scattering; pure semiconductors generate exponentially more carriers.',
      },
    ],
  },
  {
    number: 6,
    code: '06',
    id: 'semiconductor-materials-crystal',
    title: 'Semiconductor Materials and Crystal Structure',
    tagline: 'Elemental vs. compound semiconductors, the diamond cubic lattice, single-crystal wafers, and why silicon won VLSI.',
    estimatedMinutes: 8,
    labKind: 'crystal-material-lab',
    labTitle: 'Semiconductor Material & Crystal Lattice Explorer',
    labPrompt: 'Compare Silicon, Germanium, Gallium Arsenide, Silicon Carbide, and Gallium Nitride across crystal structure, bandgap, mobility, and industry role.',
    learningObjectives: [
      'Differentiate elemental semiconductors (Si, Ge) from III-V and IV-IV compound semiconductors (GaAs, GaN, SiC)',
      'Visualize the diamond cubic crystal structure and explain why wafers must be single-crystal (monocrystalline)',
      'Understand direct vs. indirect bandgaps and why silicon dominates digital VLSI while GaAs/GaN shine in optoelectronics and power',
    ],
    plainEnglishIntro:
      'Not all semiconductors are built the same. Silicon is an elemental Group IV crystal, while Gallium Arsenide (GaAs) and Gallium Nitride (GaN) combine two different elements. Even more importantly, how neatly the atoms line up—single crystal vs. polycrystalline vs. amorphous—dramatically changes how cleanly electrons travel.',
    analogyTitle: 'Freshly Paved Autobahn vs. Cobblestone Alley',
    analogyBody:
      'A single-crystal silicon wafer is a perfectly aligned multi-lane highway where electrons cruise smoothly. A polycrystalline solid has grain boundaries like jarring speed bumps that scatter electrons and ruin transistor uniformity.',
    coreConcepts: [
      {
        title: 'Diamond & Zincblende Lattices',
        beginnerExplanation:
          'In silicon, every atom bonds symmetrically to 4 neighbors in a 3D pyramid (tetrahedron), repeating forever in a Diamond Cubic lattice. Compound semiconductors like GaAs use the same geometry (called Zincblende) with alternating Ga and As atoms.',
        engineeringNote:
          'Silicon wafers are sliced along specific Miller-index crystal planes—most CMOS logic uses (100) wafers for minimal Si/SiO₂ interface traps.',
        realWorldExample:
          'The tiny notch on the edge of a 300 mm silicon wafer marks the exact crystal orientation so lithography tools align transistors identically.',
      },
      {
        title: 'Single-Crystal vs. Poly vs. Amorphous',
        beginnerExplanation:
          'Single-crystal (monocrystalline) silicon has one unbroken atomic grid across an entire 300 mm wafer. Polycrystalline silicon has tiny crystal grains; amorphous silicon has random atomic disorder.',
        engineeringNote:
          'Czochralski (CZ) ingot pulling grows 99.9999999% (9N) pure monocrystalline silicon boules before diamond-wire sawing into wafers.',
        realWorldExample:
          'Transistor channels require single-crystal silicon, whereas polycrystalline silicon ("polysilicon") is used for older transistor gates and precision on-chip resistors.',
      },
      {
        title: 'Why Silicon Dominates VLSI (and Where Compounds Win)',
        beginnerExplanation:
          'Silicon is abundant (sand!), mechanically strong, handles heat well, and naturally grows a nearly flawless native oxide (SiO₂) when heated in oxygen. Compound materials cost more but emit light efficiently (direct bandgap) or survive extreme voltages.',
        engineeringNote:
          'Silicon has an indirect bandgap (poor light emitter), whereas GaAs and GaN have direct bandgaps ideal for lasers, LEDs, and ultra-fast RF/millimeter-wave circuits.',
        realWorldExample:
          'Your phone uses Silicon for its CPU/memory, GaAs for its 5G RF power amplifier, and InGaN for its screen/flash LEDs.',
      },
    ],
    keyFormula: {
      equation: 'a_Si = 0.543 nm   (8 atoms per cubic unit cell)',
      name: 'Silicon Lattice Constant',
      meaning: 'The exact repeating cube dimension of a silicon crystal—meaning a 3 nm transistor channel is only ~5 to 6 crystal cubes long!',
      variables: [
        { symbol: 'a_Si', meaning: 'Length of one cubic crystal unit cell (5.43 Å)' },
        { symbol: '(100)', meaning: 'Standard CMOS wafer crystal plane orientation' },
      ],
    },
    visualSteps: [
      {
        title: 'Tetrahedral 4-Neighbor Bonding',
        narration: 'Each silicon atom sits at the center of four neighbors at 109.5° angles, forming the sturdy diamond lattice.',
        takeaway: 'Symmetrical covalent geometry gives silicon exceptional strength and thermal conductivity.',
      },
      {
        title: 'From Pure Ingot to 300 mm Wafer',
        narration: 'Molten 9N-pure silicon is pulled slowly around a seed crystal (Czochralski process) into one flawless cylinder and sliced into mirror-flat wafers.',
        takeaway: 'Zero grain boundaries ensure billions of transistors behave identically across the die.',
      },
      {
        title: 'Choosing the Right Material for the Job',
        narration: 'Silicon rules digital/analog VLSI (native SiO₂ + low cost), GaAs/InP excel in RF & lasers, and SiC/GaN lead high-voltage power electronics.',
        takeaway: 'Modern electronic systems combine silicon logic with specialized compound chips.',
      },
    ],
    keyTerms: [
      {
        term: 'Diamond Cubic Lattice',
        simpleMeaning: 'The repeating 3D crystal structure of silicon and germanium where each atom bonds to 4 neighbors.',
        whereUsed: 'Silicon wafer manufacturing and strain engineering.',
      },
      {
        term: 'Compound Semiconductor',
        simpleMeaning: 'A semiconductor made from two or more elements (like GaAs, GaN, or SiC) engineered for light emission, RF speed, or high power.',
        whereUsed: 'LEDs, laser diodes, 5G front-ends, and EV power modules.',
      },
      {
        term: 'Czochralski (CZ) Process',
        simpleMeaning: 'The industrial crystal-pulling method used to grow massive single-crystal silicon ingots from molten silicon.',
        whereUsed: 'Starting raw material for nearly all CMOS logic and memory fabs.',
      },
    ],
    quiz: [
      {
        question: 'Which decisive manufacturing advantage helped Silicon become the universal foundation of CMOS VLSI?',
        options: [
          'Silicon grows a stable, ultra-clean native insulator (SiO₂) directly on its surface',
          'Silicon has a direct bandgap that emits bright blue laser light',
          'Silicon has zero bandgap like copper',
        ],
        correctIndex: 0,
        explanation: 'Silicon’s ability to form high-quality native SiO₂ enabled planar MOSFETs, photolithography masking, and billions-of-transistor integration.',
      },
      {
        question: 'Why must modern CPU wafers be single-crystal (monocrystalline) rather than amorphous silicon?',
        options: [
          'Single-crystal silicon eliminates grain boundaries that scatter electrons and cause unpredictable transistor mismatch',
          'Amorphous silicon is heavier than gold',
          'Single-crystal silicon requires no doping',
        ],
        correctIndex: 0,
        explanation: 'A uniform crystal lattice delivers high carrier mobility and tight device-to-device uniformity across billions of transistors.',
      },
    ],
  },
];
