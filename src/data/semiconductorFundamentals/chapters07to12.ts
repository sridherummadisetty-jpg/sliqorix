import type { SemiChapter } from './types.ts';

export const SEMI_CHAPTERS_07_TO_12: SemiChapter[] = [
  {
    number: 7,
    code: '07',
    id: 'intrinsic-semiconductors',
    title: 'Intrinsic Semiconductors',
    tagline: 'Pure, undoped silicon: how temperature alone creates equal numbers of electrons and holes (n = p = n_i).',
    estimatedMinutes: 7,
    labKind: 'intrinsic-temp-lab',
    labTitle: 'Intrinsic Carrier Concentration n_i(T) Live Simulator',
    labPrompt: 'Drag the silicon wafer temperature from 200 K to 500 K and watch intrinsic carrier density surge exponentially.',
    learningObjectives: [
      'Define an intrinsic (chemically pure) semiconductor and why n = p = n_i',
      'Explain why intrinsic silicon at 300 K has very few free carriers (n_i ≈ 1.5 × 10¹⁰ cm⁻³)',
      'See why high temperature makes silicon turn intrinsic and lose transistor control',
    ],
    plainEnglishIntro:
      'An intrinsic semiconductor is ultra-pure silicon with zero intentional impurities. At absolute zero, every electron is locked in a bond and it conducts nothing. Warm it up to room temperature, and thermal vibrations break a tiny fraction of bonds—creating strictly equal numbers of free electrons and holes.',
    analogyTitle: 'Calm Water vs. Simmering Pot',
    analogyBody:
      'At freezing temperature, water molecules stay locked in solid ice. As you turn up the stove, molecules break free exponentially faster into steam. In pure silicon, temperature plays the role of the stove—shaking electrons free from their covalent bonds.',
    coreConcepts: [
      {
        title: 'Strict Carrier Equality: n = p = n_i',
        beginnerExplanation:
          'In pure silicon, the only way to create a free electron is to break a covalent bond, which simultaneously leaves one hole. Therefore, electron concentration (n) always equals hole concentration (p), written as n_i.',
        engineeringNote:
          'At 300 K, silicon contains ~5 × 10²² atoms/cm³, yet only n_i ≈ 1.5 × 10¹⁰ cm⁻³ free electrons—less than one broken bond per trillion atoms!',
        realWorldExample:
          'Pure intrinsic silicon has a high resistivity (~230,000 Ω·cm at 300 K)—far too resistive on its own to make fast digital circuits.',
      },
      {
        title: 'Exponential Temperature Sensitivity',
        beginnerExplanation:
          'Because breaking a bond requires climbing the 1.12 eV bandgap, small increases in temperature cause a huge exponential jump in n_i.',
        engineeringNote:
          'n_i(T) ∝ T^(3/2) · exp(−E_g / 2kT). In silicon near room temperature, n_i roughly doubles every ~8–10 °C!',
        realWorldExample:
          'If a silicon chip exceeds ~175–200 °C, thermally generated n_i overwhelms light doping, causing junctions to fail—why automotive under-hood chips often use SiC.',
      },
      {
        title: 'Intrinsic Fermi Level (E_i) Near Mid-Gap',
        beginnerExplanation:
          'Because electrons and holes exist in equal numbers in pure silicon, the statistical balance point—the Fermi level E_F—sits almost dead-center in the middle of the bandgap.',
        engineeringNote:
          'E_i lies right near (E_C + E_V)/2, shifted by only a few millielectron-volts due to the slight effective-mass difference between conduction and valence bands.',
        realWorldExample:
          'Device engineers use mid-gap E_i as the clean zero-reference line when plotting how doping bends energy bands.',
      },
    ],
    keyFormula: {
      equation: 'n = p = n_i(T) = B · T^(3/2) · exp( −E_g / (2kT) )',
      name: 'Intrinsic Carrier Concentration Law',
      meaning: 'Shows that pure semiconductor carrier density depends strongly on both bandgap E_g and temperature T.',
      variables: [
        { symbol: 'n_i', meaning: 'Intrinsic carrier concentration (~1.5 × 10¹⁰ cm⁻³ for Si at 300 K)' },
        { symbol: 'E_g', meaning: 'Bandgap energy (1.12 eV for Si)' },
        { symbol: 'T', meaning: 'Absolute temperature in Kelvin (300 K ≈ 27 °C)' },
      ],
    },
    visualSteps: [
      {
        title: 'Ultra-Cold Silicon (0 K): Perfect Insulator',
        narration: 'With zero thermal energy, every valence electron stays firmly locked in a covalent bond (n_i = 0).',
        takeaway: 'Pure silicon cannot conduct electricity without thermal or optical excitation.',
      },
      {
        title: 'Room Temperature (300 K): Sparse Equal Pairs',
        narration: 'Heat gently breaks about 1.5 × 10¹⁰ bonds per cm³, leaving equal numbers of electrons in E_C and holes in E_V.',
        takeaway: 'In intrinsic silicon, n = p = n_i and the Fermi level sits right at mid-gap.',
      },
      {
        title: 'High Temperature (450 K+): Thermal Runaway Risk',
        narration: 'Higher heat breaks orders of magnitude more bonds, flooding the crystal with uncontrolled leakage carriers.',
        takeaway: 'Thermal limits define the maximum operating junction temperature (T_J max) of real ICs.',
      },
    ],
    keyTerms: [
      {
        term: 'Intrinsic Semiconductor',
        simpleMeaning: 'A chemically pure semiconductor crystal containing no intentional dopant atoms.',
        whereUsed: 'Baseline physics reference and lightly doped wafer substrates.',
      },
      {
        term: 'Intrinsic Concentration (n_i)',
        simpleMeaning: 'The number of thermally generated free electrons (or holes) per cubic centimeter in a pure semiconductor.',
        whereUsed: 'Mass-action law, leakage current modeling, and junction built-in voltage.',
      },
      {
        term: 'Intrinsic Level (E_i)',
        simpleMeaning: 'The mid-bandgap reference energy where the Fermi level lies in pure, undoped silicon.',
        whereUsed: 'Calculating band bending and MOSFET surface potential (φ_F).',
      },
    ],
    quiz: [
      {
        question: 'In a pure (intrinsic) silicon crystal at 300 K, how do the free electron concentration (n) and hole concentration (p) compare?',
        options: [
          'There are far more electrons than holes',
          'They are strictly equal: n = p = n_i',
          'There are only holes and zero electrons',
        ],
        correctIndex: 1,
        explanation: 'Every broken covalent bond creates one free electron and one hole together, so n = p = n_i.',
      },
      {
        question: 'Why do silicon chips fail if their internal junction temperature gets extremely high?',
        options: [
          'Intrinsic carrier concentration n_i grows exponentially with temperature, overwhelming intentional doping and causing huge leakage',
          'Silicon turns into an insulator with zero free electrons when heated',
          'Bandgap increases to 10 eV at high heat',
        ],
        correctIndex: 0,
        explanation: 'Exponential thermal generation floods junctions with uncontrolled carriers, destroying diode blocking and transistor shutoff.',
      },
    ],
  },
  {
    number: 8,
    code: '08',
    id: 'extrinsic-semiconductors-doping',
    title: 'Extrinsic Semiconductors and Doping',
    tagline: 'Adding 1 impurity atom per million silicon atoms to boost conductivity by a million times—precisely where engineers want it.',
    estimatedMinutes: 7,
    labKind: 'doping-lattice-lab',
    labTitle: 'Silicon Crystal Doping & Impurity Ionization Lab',
    labPrompt: 'Choose a dopant (Boron Group III or Phosphorus Group V) and adjust doping concentration to see lattice bonds, impurity energy levels, and resistivity change.',
    learningObjectives: [
      'Explain what doping is and why tiny ppm impurity concentrations transform silicon conductivity',
      'Distinguish pentavalent Donor atoms (Group V) from trivalent Acceptor atoms (Group III)',
      'Understand how fabs introduce dopants using ion implantation and thermal annealing',
    ],
    plainEnglishIntro:
      'Pure silicon is too resistive and too sensitive to temperature to build reliable transistors. The breakthrough trick of semiconductor engineering is Doping: intentionally replacing a tiny fraction of silicon atoms with Group V (5 valence electrons) or Group III (3 valence electrons) atoms to lock in a precise, temperature-stable supply of charge carriers.',
    analogyTitle: 'Seasoning a Broth with Precision',
    analogyBody:
      'Pure silicon is plain water—it barely carries electrical flavor. Adding just one pinch of phosphorus or boron per million silicon atoms transforms its conductivity cleanly and permanently across a wide operating temperature range.',
    coreConcepts: [
      {
        title: 'Pentavalent Donors (Group V: P, As, Sb)',
        beginnerExplanation:
          'Phosphorus or Arsenic brings 5 valence electrons. Four electrons form covalent bonds with neighboring silicon atoms, leaving the 5th electron loosely attached—needing only ~0.045 eV to break free.',
        engineeringNote:
          'Donor states sit just below the conduction band (E_D ≈ E_C − 0.045 eV), so nearly 100% of donors ionize at room temperature (300 K).',
        realWorldExample:
          'Arsenic (As) and Phosphorus (P) create the N+ source/drain regions of NMOS transistors.',
      },
      {
        title: 'Trivalent Acceptors (Group III: B, Al, Ga)',
        beginnerExplanation:
          'Boron brings only 3 valence electrons. When it replaces a silicon atom, one covalent bond is left short an electron—creating an eager vacancy (a mobile positive hole) for only ~0.045 eV.',
        engineeringNote:
          'Acceptor states sit just above the valence band (E_A ≈ E_V + 0.045 eV). Once an electron fills it, the boron atom becomes a fixed negative ion (B⁻).',
        realWorldExample:
          'Boron (B) is the industry-standard P-type dopant for silicon substrates, P-wells, and PMOS source/drains.',
      },
      {
        title: 'Ion Implantation & Annealing in Real Fabs',
        beginnerExplanation:
          'Modern fabs do not just bake dopants in—they accelerate dopant ions like microscopic arrows into exact masked regions of the wafer, then heat the wafer briefly (annealing) to heal the crystal and activate the atoms.',
        engineeringNote:
          'Ion beam energy sets exact depth (nm to μm), while beam current × time ("dose") sets doping concentration to within ±1%.',
        realWorldExample:
          'A single advanced CMOS chip undergoes 20+ distinct ion implantation steps to tune thresholds for high-speed vs. low-leakage transistors.',
      },
    ],
    keyFormula: {
      equation: 'N_D⁺ (fixed) + e⁻ (free)   |   N_A⁻ (fixed) + h⁺ (free)',
      name: 'Complete Room-Temperature Dopant Ionization',
      meaning: 'Each ionized dopant donates one mobile carrier while remaining locked in the crystal as a fixed ion—keeping the crystal electrically neutral overall!',
      variables: [
        { symbol: 'N_D', meaning: 'Donor atom concentration (cm⁻³)' },
        { symbol: 'N_A', meaning: 'Acceptor atom concentration (cm⁻³)' },
      ],
    },
    visualSteps: [
      {
        title: 'Substitutional Atom Placement',
        narration: 'A dopant atom takes the exact lattice site of one silicon atom inside the crystal.',
        takeaway: 'Typical doping is only 1 dopant per 10⁵ to 10⁸ silicon atoms—crystal structure remains intact.',
      },
      {
        title: 'Shallow Impurity Energy Level Forms',
        narration: 'Donors create a shallow energy step just 0.045 eV below E_C; acceptors create one 0.045 eV above E_V.',
        takeaway: 'Room-temperature heat (26 meV) easily ionizes almost every dopant atom.',
      },
      {
        title: 'Conductivity Jumps by Orders of Magnitude',
        narration: 'Carrier density jumps from 10¹⁰ cm⁻³ to 10¹⁶–10²⁰ cm⁻³, making conductivity programmable and stable across normal operating temperatures.',
        takeaway: 'Doping lets engineers carve N-regions, P-regions, resistors, and wells on one wafer.',
      },
    ],
    keyTerms: [
      {
        term: 'Doping',
        simpleMeaning: 'The controlled introduction of trace Group III or Group V impurity atoms into pure silicon to set its conductivity and carrier type.',
        whereUsed: 'Every diode, BJT, MOSFET well, and source/drain junction.',
      },
      {
        term: 'Donor / Acceptor',
        simpleMeaning: 'A Group V atom (like Phosphorus) that donates a free electron, or a Group III atom (like Boron) that accepts an electron to create a hole.',
        whereUsed: 'Creating N-type and P-type semiconductor regions.',
      },
      {
        term: 'Ion Implantation',
        simpleMeaning: 'A fab process that shoots charged dopant atoms into silicon at precise energy and dose to control depth and concentration.',
        whereUsed: 'Front-End-of-Line (FEOL) CMOS wafer fabrication.',
      },
    ],
    quiz: [
      {
        question: 'Which column of the periodic table provides Donor dopants (such as Phosphorus and Arsenic) for silicon?',
        options: ['Group III (3 valence electrons)', 'Group IV (4 valence electrons)', 'Group V (5 valence electrons)'],
        correctIndex: 2,
        explanation: 'Group V atoms have 5 valence electrons—4 form covalent bonds with silicon and the 5th is donated as a free electron.',
      },
      {
        question: 'Does doping silicon with Phosphorus make the crystal net negatively charged overall?',
        options: [
          'Yes, it builds up permanent static shock',
          'No—each free electron (−q) is balanced by a fixed positive Phosphorus ion (+q), keeping the bulk electrically neutral',
          'Yes, because protons leave the wafer',
        ],
        correctIndex: 1,
        explanation: 'Adding neutral phosphorus atoms keeps total protons equal to total electrons; every free electron leaves behind a fixed +q donor ion.',
      },
    ],
  },
  {
    number: 9,
    code: '09',
    id: 'ntype-ptype-semiconductors',
    title: 'N-Type and P-Type Semiconductors',
    tagline: 'Majority vs. minority carriers, the Mass-Action Law (n · p = n_i²), and how doping shifts the Fermi level.',
    estimatedMinutes: 7,
    labKind: 'ntype-ptype-fermi',
    labTitle: 'N-Type vs. P-Type Carrier & Fermi Level Lab',
    labPrompt: 'Toggle between N-Type and P-Type silicon and sweep doping from 10¹⁴ to 10¹⁸ cm⁻³ to inspect majority/minority counts and Fermi level shift.',
    learningObjectives: [
      'Identify majority and minority carriers in N-type and P-type silicon',
      'Apply the Mass-Action Law (n · p = n_i²) to calculate minority carrier concentration',
      'Visualize how N-type doping pulls E_F up toward E_C while P-type doping pushes E_F down toward E_V',
    ],
    plainEnglishIntro:
      'Doping silicon splits the semiconductor world into two complementary flavors: N-type (rich in negative electrons) and P-type (rich in positive holes). Remarkably, boosting one carrier automatically suppresses the other through recombination—giving engineers two opposing building blocks that make junctions and CMOS logic possible.',
    analogyTitle: 'The Carrier Seesaw',
    analogyBody:
      'Think of electrons (n) and holes (p) sitting on opposite ends of a logarithmic seesaw whose pivot is n_i². Push electrons up by a factor of a million with N-type doping, and holes automatically get pushed down by a factor of a million because extra electrons quickly recombine with wandering holes.',
    coreConcepts: [
      {
        title: 'N-Type Silicon (Electrons = Majority, Holes = Minority)',
        beginnerExplanation:
          'Doped with donors (N_D), N-type silicon has roughly n ≈ N_D free electrons. Because so many electrons are roaming around, thermally generated holes recombine almost instantly, leaving p = n_i² / N_D tiny.',
        engineeringNote:
          'Example at 300 K: if N_D = 10¹⁶ cm⁻³, then n = 10¹⁶ cm⁻³ while minority holes drop to p = (1.5×10¹⁰)² / 10¹⁶ = 2.25 × 10⁴ cm⁻³!',
        realWorldExample:
          'N-wells hold PMOS transistors, and heavily doped N+ regions (10²⁰ cm⁻³) form low-resistance NMOS source/drain contacts.',
      },
      {
        title: 'P-Type Silicon (Holes = Majority, Electrons = Minority)',
        beginnerExplanation:
          'Doped with acceptors (N_A), P-type silicon has roughly p ≈ N_A mobile holes as the majority carrier, while free electrons become the scarce minority carrier (n = n_i² / N_A).',
        engineeringNote:
          'Despite being tiny in number, minority carriers play the starring role in PN diode reverse leakage and BJT collector current!',
        realWorldExample:
          'Most standard CMOS logic wafers begin as a lightly doped P-type silicon substrate (~10¹⁵ cm⁻³ Boron).',
      },
      {
        title: 'Fermi Level (E_F) as a Doping Gauge',
        beginnerExplanation:
          'In pure silicon, the Fermi level sits in the middle of the bandgap. Adding donors shifts E_F up close to the Conduction Band; adding acceptors shifts E_F down close to the Valence Band.',
        engineeringNote:
          'E_F − E_i = kT · ln(N_D / n_i) for N-type, and E_i − E_F = kT · ln(N_A / n_i) for P-type. Heavy degenerate doping (>10¹⁹ cm⁻³) pushes E_F right into the band itself.',
        realWorldExample:
          'The difference between E_F in P-silicon and E_F in N-silicon determines the exact built-in voltage (V_bi) of a PN junction.',
      },
    ],
    keyFormula: {
      equation: 'n · p = n_i²   (Mass-Action Law in Thermal Equilibrium)',
      name: 'The Semiconductor Mass-Action Law',
      meaning: 'Regardless of doping level, the product of electrons and holes at a given temperature always equals n_i².',
      variables: [
        { symbol: 'n', meaning: 'Free electron concentration (cm⁻³)' },
        { symbol: 'p', meaning: 'Mobile hole concentration (cm⁻³)' },
        { symbol: 'n_i²', meaning: '≈ 2.25 × 10²⁰ cm⁻⁶ in Silicon at 300 K' },
      ],
    },
    visualSteps: [
      {
        title: 'N-Type: Electrons Dominate, E_F Moves Up',
        narration: 'Donor atoms flood the conduction band with electrons (n ≈ N_D), pulling the Fermi level upward toward E_C.',
        takeaway: 'Electrons are majority carriers; holes become scarce minority carriers.',
      },
      {
        title: 'P-Type: Holes Dominate, E_F Moves Down',
        narration: 'Acceptor atoms flood the valence band with holes (p ≈ N_A), pulling the Fermi level downward toward E_V.',
        takeaway: 'Holes are majority carriers; electrons become scarce minority carriers.',
      },
      {
        title: 'Charge Neutrality Always Holds',
        narration: 'In every uniform region, positive charges (p + N_D⁺) exactly balance negative charges (n + N_A⁻).',
        takeaway: 'Both N-type and P-type blocks are electrically neutral until joined together.',
      },
    ],
    keyTerms: [
      {
        term: 'Majority / Minority Carriers',
        simpleMeaning: 'The dominant charge carrier introduced by doping (majority) vs. the scarce opposite carrier (minority).',
        whereUsed: 'Diode currents, BJT operation, and CMOS well isolation.',
      },
      {
        term: 'Mass-Action Law',
        simpleMeaning: 'The equilibrium rule n · p = n_i² showing that increasing one carrier type suppresses the other.',
        whereUsed: 'Calculating minority carrier densities and diode saturation current I_S.',
      },
      {
        term: 'Degenerate Doping (N+ / P+)',
        simpleMeaning: 'Very heavy doping (~10¹⁹–10²⁰ cm⁻³) that makes silicon behave almost like a metal for low-resistance contacts.',
        whereUsed: 'MOSFET source/drain contacts, BJT emitters, and tunnel diodes.',
      },
    ],
    quiz: [
      {
        question: 'In silicon doped with N_D = 10¹⁶ cm⁻³ donors at 300 K (n_i ≈ 1.5 × 10¹⁰ cm⁻³), which statement is true?',
        options: [
          'Electrons are majority (~10¹⁶ cm⁻³) and holes are tiny minority (~2.25 × 10⁴ cm⁻³)',
          'Both electrons and holes equal 10¹⁶ cm⁻³',
          'Holes are majority and electrons drop to zero',
        ],
        correctIndex: 0,
        explanation: 'By the Mass-Action Law, p = n_i² / N_D = (2.25 × 10²⁰) / 10¹⁶ = 2.25 × 10⁴ cm⁻³.',
      },
      {
        question: 'Where does the Fermi level (E_F) move when you dope pure silicon with Boron (P-type)?',
        options: [
          'Upward toward the Conduction Band edge E_C',
          'Downward toward the Valence Band edge E_V',
          'It stays frozen in the exact middle of the bandgap',
        ],
        correctIndex: 1,
        explanation: 'P-type doping creates abundant holes near E_V, lowering the Fermi level closer to the Valence Band.',
      },
    ],
  },
  {
    number: 10,
    code: '10',
    id: 'carrier-concentration-statistics',
    title: 'Carrier Concentration and Semiconductor Statistics',
    tagline: 'How Fermi-Dirac probability and Density of States predict the exact number of carriers inside any silicon region.',
    estimatedMinutes: 8,
    labKind: 'fermi-dirac-stats',
    labTitle: 'Fermi-Dirac Probability f(E) & Temperature Curve Lab',
    labPrompt: 'Adjust Temperature (T) and Fermi Level (E_F) to watch the quantum occupation probability curve shift and soften across the bandgap.',
    learningObjectives: [
      'Interpret the Fermi-Dirac distribution function f(E) visually and intuitively',
      'Understand how multiplying Density of States g(E) by probability f(E) yields carrier concentration n and p',
      'Recognize the Boltzmann exponential tail approximation used in diode and MOSFET equations',
    ],
    plainEnglishIntro:
      'With trillions of electrons bouncing randomly inside a warm silicon wafer, nobody tracks individual particles. Instead, semiconductor physics uses statistics—combining two simple questions: "How many energy seats exist at energy E?" (Density of States) and "What is the probability a seat is occupied?" (Fermi-Dirac distribution).',
    analogyTitle: 'Theater Seats × Ticket Fill Rate',
    analogyBody:
      'To know how many people are sitting in row E of a theater, multiply the number of chairs in that row (Density of States) by the chance each chair is taken (Fermi-Dirac probability). Add up every row above the Conduction Band floor, and you get the exact electron count n!',
    coreConcepts: [
      {
        title: 'Fermi-Dirac Distribution f(E)',
        beginnerExplanation:
          'At absolute zero (0 K), f(E) is a sharp cliff: 100% filled below E_F and 0% filled above E_F. As temperature warms up, the step softens into a smooth S-curve, letting a tail of electrons spill up into the Conduction Band.',
        engineeringNote:
          'At E = E_F, the probability f(E_F) is always exactly 0.5 (50%) for any temperature above 0 K.',
        realWorldExample:
          'That warm exponential tail of f(E) above the barrier is the physical reason MOSFET subthreshold leakage current rises with temperature.',
      },
      {
        title: 'Density of States (DOS) & Effective Densities (N_C, N_V)',
        beginnerExplanation:
          'Inside the forbidden bandgap, the number of available electron seats is zero. Just above E_C (and below E_V), allowed quantum states grow smoothly like a square-root curve.',
        engineeringNote:
          'Integrating g(E)·f(E) simplifies cleanly using effective densities: N_C ≈ 2.8 × 10¹⁹ cm⁻³ and N_V ≈ 1.04 × 10¹⁹ cm⁻³ for Silicon at 300 K.',
        realWorldExample:
          'Because N_C and N_V are around 10¹⁹ cm⁻³, silicon becomes heavily degenerate once doping climbs past ~10¹⁹ cm⁻³.',
      },
      {
        title: 'The Boltzmann Exponential Approximation',
        beginnerExplanation:
          'When E_F stays at least 3kT (~0.08 eV) away from the band edges (non-degenerate silicon), the Fermi-Dirac formula simplifies to a clean exponential: moving E_F closer to E_C by 60 mV multiplies electron density by 10×!',
        engineeringNote:
          '60 mV/decade at 300 K comes directly from kT·ln(10)/q = 25.9 mV × 2.303 ≈ 59.6 mV—the famous fundamental subthreshold slope limit of MOSFETs!',
        realWorldExample:
          'Every time you see the 60 mV/decade thermal limit in advanced chip scaling papers, you are seeing Boltzmann statistics in action.',
      },
    ],
    keyFormula: {
      equation: 'f(E) = 1 / [ 1 + exp( (E − E_F) / kT ) ]   →   n = N_C · exp( −(E_C − E_F) / kT )',
      name: 'Fermi-Dirac & Boltzmann Carrier Statistics',
      meaning: 'Links energy separation (E_C − E_F) and temperature directly to free electron concentration.',
      variables: [
        { symbol: 'f(E)', meaning: 'Probability (0 to 1) that an energy state at E holds an electron' },
        { symbol: 'E_F', meaning: 'Fermi energy level (50% occupancy reference)' },
        { symbol: 'N_C', meaning: 'Effective conduction band density of states (~2.8×10¹⁹ cm⁻³ in Si)' },
      ],
    },
    visualSteps: [
      {
        title: 'Step 1: Count Available States g(E)',
        narration: 'No states exist inside the bandgap; allowed states bloom above E_C and below E_V.',
        takeaway: 'Density of states depends on crystal band curvature (effective mass).',
      },
      {
        title: 'Step 2: Apply Thermal Probability f(E)',
        narration: 'Warm temperature rounds off the Fermi-Dirac curve, creating an exponential probability tail in the Conduction Band.',
        takeaway: 'Every 60 meV closer E_F gets to E_C multiplies electron density by 10× at 300 K.',
      },
      {
        title: 'Step 3: Multiply to Find Carrier Population',
        narration: 'Multiplying g(E) × f(E) creates a peaked pocket of electrons sitting right above E_C (and holes right below E_V).',
        takeaway: 'This single statistical law explains diode I-V curves and MOSFET subthreshold leakage.',
      },
    ],
    keyTerms: [
      {
        term: 'Fermi-Dirac Distribution',
        simpleMeaning: 'The quantum probability function giving the chance that an energy state E is occupied by an electron at temperature T.',
        whereUsed: 'All semiconductor equilibrium and transport equations.',
      },
      {
        term: 'Density of States (DOS)',
        simpleMeaning: 'The number of allowed electron energy seats per unit volume per unit energy in a crystal band.',
        whereUsed: 'Deriving N_C, N_V, and quantum confinement in FinFET/GAA nanosheets.',
      },
      {
        term: '60 mV/decade Limit',
        simpleMeaning: 'At room temperature, Boltzmann statistics require at least 60 mV of barrier change to alter carrier density by 10×.',
        whereUsed: 'Setting the fundamental minimum operating voltage (V_DD) of CMOS logic.',
      },
    ],
    quiz: [
      {
        question: 'At any temperature above 0 K, what is the Fermi-Dirac occupation probability f(E) exactly at the Fermi level (E = E_F)?',
        options: ['0% (0.0)', '50% (0.5)', '100% (1.0)'],
        correctIndex: 1,
        explanation: 'When E = E_F, exp(0) = 1, so f(E_F) = 1 / (1 + 1) = 0.5.',
      },
      {
        question: 'At room temperature (300 K), how much closer must E_F move toward E_C to increase electron concentration by 10×?',
        options: ['About 60 meV (0.06 eV)', 'About 1.12 eV', 'About 5.0 eV'],
        correctIndex: 0,
        explanation: 'kT · ln(10) ≈ 25.9 meV × 2.303 ≈ 59.6 meV per decade—one of the most important numbers in VLSI physics.',
      },
    ],
  },
  {
    number: 11,
    code: '11',
    id: 'carrier-transport-mechanisms',
    title: 'Carrier Transport Mechanisms',
    tagline: 'How electrons and holes actually move to create current: Electric-Field Drift, Concentration Diffusion, Mobility, and Velocity Saturation.',
    estimatedMinutes: 8,
    labKind: 'drift-diffusion-lab',
    labTitle: 'Drift vs. Diffusion Current & Mobility Simulator',
    labPrompt: 'Adjust Electric Field (E), Carrier Concentration Gradient, and Temperature to see drift current, diffusion current, and velocity saturation live.',
    learningObjectives: [
      'Contrast Drift current (pushed by an electric field) with Diffusion current (spreading from high to low density)',
      'Understand carrier mobility (μ), lattice/impurity scattering, and why electrons outrun holes in silicon',
      'Explain velocity saturation in short-channel modern transistors',
    ],
    plainEnglishIntro:
      'Knowing how many carriers exist is only half the story—next we need to know how they move to produce electric current. Inside every semiconductor device, carriers travel by exactly two physical mechanisms: Drift (pushed by voltage/electric field) and Diffusion (naturally spreading out from crowded zones to empty zones).',
    analogyTitle: 'River Current vs. Drop of Ink',
    analogyBody:
      'Drift is like a leaf carried downstream by a tilted river—the steeper the slope (electric field), the faster it moves. Diffusion is like dropping ink into still water—even with zero slope, particles naturally spread from crowded areas to sparse areas.',
    coreConcepts: [
      {
        title: 'Drift Current & Mobility (v_d = μ · E)',
        beginnerExplanation:
          'Apply a voltage across silicon and carriers accelerate, bounce off vibrating atoms, accelerate again, and achieve an average Drift Velocity proportional to the electric field. Mobility (μ) measures how easily they glide.',
        engineeringNote:
          'In lightly doped Si at 300 K, μ_n ≈ 1350 cm²/V·s and μ_p ≈ 480 cm²/V·s. Both lattice (phonon) scattering at high T and ionized-impurity scattering at high doping reduce μ.',
        realWorldExample:
          'Foundries intentionally stretch silicon crystal spacing ("strained silicon") in transistor channels to boost mobility and make chips run faster.',
      },
      {
        title: 'Diffusion Current & Einstein Relation',
        beginnerExplanation:
          'If one side of silicon has far more electrons than the other, random thermal motion naturally sends more electrons from the crowded side to the empty side—producing a real electric current even with zero applied voltage!',
        engineeringNote:
          'Diffusivity D and mobility μ are locked together by the Einstein Relation: D / μ = kT / q ≈ 0.0259 V at 300 K.',
        realWorldExample:
          'Diffusion drives forward current across PN diodes, base transport in BJTs, and subthreshold leakage in "OFF" MOSFETs.',
      },
      {
        title: 'Velocity Saturation in Nanometer Chips',
        beginnerExplanation:
          'In tiny 5 nm transistors, even a 0.7 V supply creates huge electric fields (>10⁵ V/cm). Carriers cannot speed up forever—they hit a speed limit called saturation velocity (v_sat ≈ 10⁷ cm/s in silicon).',
        engineeringNote:
          'Velocity saturation changes MOSFET current from quadratic (V_GS − V_TH)² to nearly linear (V_GS − V_TH), directly shaping nanometer timing models.',
        realWorldExample:
          'Because electrons hit v_sat in short channels, boosting supply voltage gives diminishing speed returns while sharply increasing heat.',
      },
    ],
    keyFormula: {
      equation: 'J_n = q·μ_n·n·E  +  q·D_n·(dn/dx)',
      name: 'Complete Electron Drift-Diffusion Equation',
      meaning: 'Total electron current density is simply the sum of electric-field drift plus concentration-gradient diffusion.',
      variables: [
        { symbol: 'μ_n', meaning: 'Electron mobility (cm²/V·s)' },
        { symbol: 'E', meaning: 'Electric field (V/cm)' },
        { symbol: 'D_n', meaning: 'Diffusion coefficient linked via D_n = (kT/q)·μ_n' },
      ],
    },
    visualSteps: [
      {
        title: 'Drift: Electric Field Pushes Carriers',
        narration: 'Voltage tilts the energy bands; electrons roll downhill in energy while bouncing off crystal lattice vibrations.',
        takeaway: 'Higher mobility μ means lower on-resistance and faster transistor switching.',
      },
      {
        title: 'Diffusion: Crowded Carriers Spread Out',
        narration: 'Random thermal kicks drive net carrier flow from high-concentration zones toward low-concentration zones.',
        takeaway: 'Diffusion requires zero electric field—only a concentration slope (dn/dx).',
      },
      {
        title: 'High-Field Limit: Velocity Saturation',
        narration: 'Under intense nanometer-scale electric fields, carriers shed extra energy as crystal vibrations and plateau at v_sat ≈ 10⁷ cm/s.',
        takeaway: 'Real VLSI transistors operate deep in the velocity-saturated regime.',
      },
    ],
    keyTerms: [
      {
        term: 'Carrier Mobility (μ)',
        simpleMeaning: 'How fast an electron or hole drifts per unit of applied electric field (cm²/V·s).',
        whereUsed: 'MOSFET drive strength, NMOS vs. PMOS sizing, and strained silicon.',
      },
      {
        term: 'Drift vs. Diffusion',
        simpleMeaning: 'Drift is carrier flow driven by an electric field; diffusion is carrier flow driven by a concentration gradient.',
        whereUsed: 'PN junction equilibrium, diodes, BJTs, and MOSFET channels.',
      },
      {
        term: 'Velocity Saturation (v_sat)',
        simpleMeaning: 'The upper speed ceiling (~10⁷ cm/s in silicon) carriers hit under very strong electric fields.',
        whereUsed: 'Short-channel nanometer MOSFET current and delay modeling.',
      },
    ],
    quiz: [
      {
        question: 'What physically causes Diffusion current inside a semiconductor?',
        options: [
          'A spatial difference (gradient) in carrier concentration combined with random thermal motion',
          'A magnetic compass placed next to the wafer',
          'Metal wires touching the silicon',
        ],
        correctIndex: 0,
        explanation: 'Diffusion arises whenever carriers are more concentrated in one region than another—no electric field is required.',
      },
      {
        question: 'Why are NMOS transistors faster than identically sized PMOS transistors in silicon CMOS?',
        options: [
          'Electrons have ~2.5× to 3× higher mobility than holes in silicon',
          'NMOS transistors run at 10× higher voltage',
          'PMOS transistors cannot use copper wires',
        ],
        correctIndex: 0,
        explanation: 'Free electrons in silicon’s conduction band have higher mobility (~1350 cm²/V·s) than valence-band holes (~480 cm²/V·s).',
      },
    ],
  },
  {
    number: 12,
    code: '12',
    id: 'pn-junction-formation',
    title: 'PN Junction Formation',
    tagline: 'What happens the instant P-type and N-type silicon meet: diffusion, the depletion region, and the built-in barrier V_bi.',
    estimatedMinutes: 8,
    labKind: 'pn-junction-eq',
    labTitle: 'PN Junction Equilibrium & Depletion Region Builder',
    labPrompt: 'Adjust P-side (N_A) and N-side (N_D) doping concentrations to watch built-in voltage V_bi, asymmetric depletion width, and electric field update live.',
    learningObjectives: [
      'Trace step-by-step how diffusion creates the insulating Depletion Region (Space-Charge Region)',
      'Explain why Drift and Diffusion cancel out at equilibrium, leaving zero net current and a flat Fermi level',
      'Calculate and interpret Built-In Potential (V_bi ≈ 0.6–0.8 V in Si) and asymmetric depletion penetration',
    ],
    plainEnglishIntro:
      'The PN junction—formed where P-type and N-type silicon meet inside a single crystal—is the foundational building block of all semiconductor devices. Without attaching any battery at all, nature automatically builds an internal electric barrier right at the boundary.',
    analogyTitle: 'Self-Locking Dam Between Two Reservoirs',
    analogyBody:
      'Open the gate between a tank packed with holes (P) and a tank packed with electrons (N). Carriers rush across by diffusion, uncovering charged fixed dopant ions behind them. Those exposed ions create an opposing electric hill that grows just tall enough to halt further net flow.',
    coreConcepts: [
      {
        title: 'How the Depletion Region Forms',
        beginnerExplanation:
          'At the boundary, electrons diffuse from N into P and holes diffuse from P into N, recombining near the interface. This leaves behind a narrow zone depleted of mobile carriers—containing only exposed negative acceptor ions (−) on the P side and positive donor ions (+) on the N side.',
        engineeringNote:
          'Charge balance requires N_A · x_p = N_D · x_n, meaning the depletion zone always extends deeper into the MORE LIGHTLY doped side!',
        realWorldExample:
          'A one-sided N+P junction (like a MOSFET source/drain) pushes nearly its entire depletion region into the lighter P-substrate.',
      },
      {
        title: 'Built-In Potential Barrier (V_bi)',
        beginnerExplanation:
          'The exposed (+) and (−) ions create an internal electric field pointing from N to P. This builds an energy hill of height q·V_bi (typically 0.65–0.85 V in silicon) that keeps remaining majority carriers on their home sides.',
        engineeringNote:
          'V_bi = (kT / q) · ln(N_A · N_D / n_i²). Even though V_bi ≈ 0.7 V exists internally, you cannot measure it with a voltmeter because metal-contact potentials cancel it at equilibrium.',
        realWorldExample:
          'Higher doping increases V_bi slightly and narrows the depletion width, raising junction capacitance.',
      },
      {
        title: 'Dynamic Equilibrium: Drift = Diffusion',
        beginnerExplanation:
          'At zero external voltage, the junction is not frozen—a trickle of energetic carriers still diffuses over the hill, while the internal electric field sweeps an exact equal trickle back by drift. Net current is strictly zero.',
        engineeringNote:
          'In thermal equilibrium with zero current, the Fermi level E_F MUST be completely flat across the entire junction, causing E_C and E_V to bend smoothly by q·V_bi.',
        realWorldExample:
          'Every MOSFET contains two back-to-back PN junctions (Source-Body and Drain-Body) that naturally isolate the channel until the gate turns it on.',
      },
    ],
    keyFormula: {
      equation: 'V_bi = (kT / q) · ln( N_A · N_D / n_i² )   and   N_A · x_p = N_D · x_n',
      name: 'PN Junction Built-In Potential & Charge Balance',
      meaning: 'Doping sets the barrier height (~0.7 V in Si), and the depletion zone expands farther into whichever side is more lightly doped.',
      variables: [
        { symbol: 'V_bi', meaning: 'Built-in potential barrier (V)' },
        { symbol: 'x_p, x_n', meaning: 'Depletion widths extending into the P and N sides' },
        { symbol: 'N_A, N_D', meaning: 'Acceptor and Donor doping concentrations (cm⁻³)' },
      ],
    },
    visualSteps: [
      {
        title: 'Step 1: Concentration Cliff Sparks Diffusion',
        narration: 'Electrons diffuse from N to P and holes diffuse from P to N right across the metallurgical boundary.',
        takeaway: 'Diffusion starts automatically with zero external battery.',
      },
      {
        title: 'Step 2: Exposed Fixed Ions Create Space-Charge',
        narration: 'Recombination empties mobile carriers near the junction, uncovering fixed (−) ions in P and (+) ions in N.',
        takeaway: 'This carrier-free zone is the Depletion Region, acting like a parallel-plate capacitor.',
      },
      {
        title: 'Step 3: Built-In Electric Field Halts Net Flow',
        narration: 'The exposed ions create an internal E-field and barrier V_bi until Drift exactly balances Diffusion (I = 0).',
        takeaway: 'Energy bands bend smoothly by q·V_bi while the Fermi level stays flat.',
      },
    ],
    keyTerms: [
      {
        term: 'Depletion Region',
        simpleMeaning: 'The narrow boundary zone of a PN junction swept clean of mobile carriers, leaving fixed charged dopant ions.',
        whereUsed: 'Diodes, junction capacitance, solar cells, and MOSFET body isolation.',
      },
      {
        term: 'Built-In Potential (V_bi)',
        simpleMeaning: 'The internal voltage barrier (~0.7 V in Si) formed automatically across a PN junction in equilibrium.',
        whereUsed: 'Setting diode turn-on threshold and depletion capacitance.',
      },
      {
        term: 'Junction Capacitance (C_j)',
        simpleMeaning: 'The capacitance created by the insulating depletion region sandwiched between conducting P and N sides.',
        whereUsed: 'Limits high-speed switching in VLSI drains and enables voltage-controlled varactor oscillators.',
      },
    ],
    quiz: [
      {
        question: 'In a PN junction where the N-side is 100× more heavily doped than the P-side (N+P), which side does the depletion region penetrate much farther into?',
        options: [
          'The heavily doped N+ side',
          'The lightly doped P side',
          'Both sides equally',
        ],
        correctIndex: 1,
        explanation: 'Charge neutrality requires N_A·x_p = N_D·x_n, so the depletion layer always extends much deeper into the lightly doped side.',
      },
      {
        question: 'What keeps net current strictly equal to zero across an unbiased PN junction at equilibrium?',
        options: [
          'All electrons freeze motionless at room temperature',
          'The built-in electric field creates a drift current that exactly cancels the diffusion current',
          'The silicon crystal melts at the boundary',
        ],
        correctIndex: 1,
        explanation: 'Equilibrium is dynamic: majority-carrier diffusion across the barrier is exactly balanced by minority-carrier drift swept back by the built-in field.',
      },
    ],
  },
];
