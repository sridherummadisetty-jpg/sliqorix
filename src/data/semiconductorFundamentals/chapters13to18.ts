import type { SemiChapter } from './types.ts';

export const SEMI_CHAPTERS_13_TO_18: SemiChapter[] = [
  {
    number: 13,
    code: '13',
    id: 'pn-junction-under-bias',
    title: 'PN Junction Under Bias',
    tagline: 'Forward bias lowers the wall so current surges exponentially; reverse bias widens the wall to block current—until breakdown.',
    estimatedMinutes: 8,
    labKind: 'pn-bias-lab',
    labTitle: 'Interactive PN Junction Forward & Reverse Bias Simulator',
    labPrompt: 'Sweep bias voltage V_D from −5.0 V (Reverse Bias) to +0.80 V (Forward Bias) and watch depletion width, barrier height, and exponential current respond.',
    learningObjectives: [
      'Explain how Forward Bias lowers the barrier q(V_bi − V_D), narrows depletion width, and triggers exponential diffusion current',
      'Explain how Reverse Bias raises the barrier q(V_bi + V_R), widens depletion width, and blocks current except tiny leakage I_S',
      'Distinguish Zener Breakdown (quantum tunneling) from Avalanche Breakdown (impact ionization)',
    ],
    plainEnglishIntro:
      'Connecting an external voltage across a PN junction breaks its quiet equilibrium and turns it into a one-way electronic valve. Push voltage in one direction (Forward Bias) and the internal energy hill shrinks until current surges. Push in the opposite direction (Reverse Bias) and the hill grows taller, slamming the door shut.',
    analogyTitle: 'A One-Way Swing Gate',
    analogyBody:
      'Forward bias pushes the gate open—once you overcome its ~0.7 V spring tension, a crowd of carriers pours through exponentially. Reverse bias pushes the gate harder against its doorstop, sealing it tighter unless you push so violently you snap the hinge (breakdown).',
    coreConcepts: [
      {
        title: 'Forward Bias (+ on P, − on N)',
        beginnerExplanation:
          'Applying positive voltage to P lowers the internal energy barrier from V_bi to (V_bi − V_D) and shrinks the depletion zone. Vast numbers of electrons and holes now spill across by diffusion, making current rise exponentially near ~0.6–0.7 V in silicon.',
        engineeringNote:
          'Governed by the Shockley Diode Equation: I = I_S · [exp(V_D / (n·V_T)) − 1]. Every +60 mV of forward bias increases ideal current by 10×!',
        realWorldExample:
          'Silicon signal diodes and BJT Base-Emitter junctions turn on cleanly around 0.65–0.7 V.',
      },
      {
        title: 'Reverse Bias (− on P, + on N)',
        beginnerExplanation:
          'Connecting negative voltage to P pulls mobile carriers farther away from the boundary, widening the depletion region and raising the barrier to (V_bi + V_R). Only a microscopic trickle of minority leakage current (I_S) flows.',
        engineeringNote:
          'Because depletion width W grows with √(V_bi + V_R), junction capacitance C_j = εA/W shrinks under reverse bias—used to tune RF varactors!',
        realWorldExample:
          'Every CMOS chip keeps its substrate-to-well and drain-to-body PN junctions reverse-biased to electrically isolate neighboring transistors.',
      },
      {
        title: 'Reverse Breakdown: Zener vs. Avalanche',
        beginnerExplanation:
          'If reverse voltage gets too high, current suddenly spikes. In heavily doped narrow junctions (<5 V), electrons tunnel straight through the thin barrier (Zener breakdown). In lighter junctions (>6 V), accelerated carriers smash atoms loose in a chain reaction (Avalanche breakdown).',
        engineeringNote:
          'Breakdown is NOT destructive if external circuit resistance limits current and heat—making precision voltage references possible.',
        realWorldExample:
          'ESD clamp diodes on chip I/O pads intentionally trigger controlled breakdown to shunt 2,000 V static zaps safely away from fragile MOSFET gates.',
      },
    ],
    keyFormula: {
      equation: 'I_D = I_S · [ exp( V_D / (n · V_T) ) − 1 ]   (V_T ≈ 25.9 mV at 300 K)',
      name: 'Shockley Ideal Diode Equation',
      meaning: 'Captures the dramatic asymmetry of a PN junction: exponential current in forward bias vs. tiny constant leakage −I_S in reverse bias.',
      variables: [
        { symbol: 'I_S', meaning: 'Reverse saturation leakage current (fA to nA)' },
        { symbol: 'V_T', meaning: 'Thermal voltage kT/q ≈ 25.9 mV at 300 K' },
        { symbol: 'n', meaning: 'Ideality factor (typically 1 to 2)' },
      ],
    },
    visualSteps: [
      {
        title: 'Reverse Bias (V_D < 0): Wide Insulating Wall',
        narration: 'External voltage pulls majority carriers back, widening the depletion region and raising the energy hill.',
        takeaway: 'Blocks current cleanly (only nanoamp leakage) and reduces junction capacitance.',
      },
      {
        title: 'Forward Bias (V_D > 0): Shrinking Barrier',
        narration: 'External voltage opposes V_bi, shrinking the depletion zone and lowering the hill so diffusion explodes exponentially.',
        takeaway: 'Silicon junctions exhibit a sharp knee near ~0.7 V.',
      },
      {
        title: 'Breakdown Limit (V_D ≤ −V_BR)',
        narration: 'Extreme reverse electric field unleashes quantum tunneling (Zener) or carrier multiplication (Avalanche).',
        takeaway: 'Used intentionally for voltage clamping and chip ESD protection.',
      },
    ],
    keyTerms: [
      {
        term: 'Forward / Reverse Bias',
        simpleMeaning: 'Applying voltage to shrink the PN barrier and conduct (forward) vs. widen the barrier and block current (reverse).',
        whereUsed: 'Rectifiers, isolation wells, BJTs, and ESD protection circuits.',
      },
      {
        term: 'Shockley Diode Equation',
        simpleMeaning: 'The exponential I–V formula predicting current across a biased PN junction.',
        whereUsed: 'SPICE diode models, bandgap voltage references, and analog circuits.',
      },
      {
        term: 'Avalanche / Zener Breakdown',
        simpleMeaning: 'High-reverse-voltage conduction caused either by impact-ionization cascades (Avalanche) or quantum tunneling (Zener).',
        whereUsed: 'Voltage regulators and on-chip electrostatic discharge (ESD) clamps.',
      },
    ],
    quiz: [
      {
        question: 'What happens to the depletion region width when you apply Reverse Bias across a PN junction?',
        options: [
          'It becomes wider and blocks majority carrier current',
          'It disappears completely so huge current flows',
          'It stays completely unchanged',
        ],
        correctIndex: 0,
        explanation: 'Reverse bias pulls mobile carriers away from the junction, widening the depletion zone and raising the barrier.',
      },
      {
        question: 'How do VLSI chips normally bias the PN junctions between transistor drains and the silicon substrate?',
        options: [
          'Forward biased at +2 V so all drains short together',
          'Reverse biased so each transistor remains electrically isolated from its neighbors',
          'Alternating AC breakdown every clock cycle',
        ],
        correctIndex: 1,
        explanation: 'Reverse-biased well/substrate junctions provide reliable electrical isolation across billions of transistors.',
      },
    ],
  },
  {
    number: 14,
    code: '14',
    id: 'semiconductor-diodes',
    title: 'Semiconductor Diodes',
    tagline: 'Turning PN and metal-semiconductor junctions into real circuit workhorses: Rectifiers, Schottky, Zener, LEDs, and Photodiodes.',
    estimatedMinutes: 7,
    labKind: 'diode-selector-lab',
    labTitle: 'Interactive Diode Family & I–V Curve Explorer',
    labPrompt: 'Select between Standard Silicon, Schottky, Zener, LED, and Photodiode to test their I–V curves, turn-on drops, and real engineering uses.',
    learningObjectives: [
      'Compare five essential semiconductor diode types and their unique physics twists',
      'Understand why Schottky diodes switch faster with lower forward voltage drop (~0.3 V)',
      'Connect direct-bandgap recombination to LEDs and reverse-biased optical absorption to photodiodes & solar cells',
    ],
    plainEnglishIntro:
      'By subtly tweaking doping levels, crystal materials, or replacing one semiconductor side with metal, engineers turn the humble PN junction into an entire family of specialized diodes—converting wall AC to DC, regulating voltage, emitting colorful light, and capturing camera images.',
    analogyTitle: 'Five Specialized Valves Built from One Principle',
    analogyBody:
      'Just as plumbing uses check valves, pressure-relief valves, and flow sensors built from similar mechanical seals, semiconductor engineers tune one junction physics principle into rectifiers, voltage clamps, light emitters, and light sensors.',
    coreConcepts: [
      {
        title: 'PN Rectifier & Schottky Diodes',
        beginnerExplanation:
          'Standard silicon PN diodes drop ~0.7 V and turn AC into DC. Schottky diodes replace the P-side with a metal layer—dropping only ~0.25–0.35 V and switching ultra-fast because they have zero slow minority-carrier storage.',
        engineeringNote:
          'Schottky junctions are majority-carrier devices (thermionic emission over barrier φ_B), eliminating reverse recovery time (t_rr).',
        realWorldExample:
          'Schottky diodes boost efficiency in laptop DC-DC buck converters and protect fast RF mixer circuits.',
      },
      {
        title: 'Zener Voltage Regulator & ESD Diodes',
        beginnerExplanation:
          'Zener diodes are heavily doped to break down cleanly at a precise reverse voltage (e.g., 3.3 V or 5.1 V), acting as a steady voltage clamp even when supply current fluctuates.',
        engineeringNote:
          'Low-voltage Zeners (<5 V) have negative tempco (tunneling); higher-voltage (>6 V) have positive tempco (avalanche); ~5.6 V devices have near-zero tempco!',
        realWorldExample:
          'Chip I/O pads use dual clamping diodes to V_DD and GND plus breakdown clamps to survive human-body-model ESD strikes.',
      },
      {
        title: 'Optoelectronic Diodes: LEDs & Photodiodes',
        beginnerExplanation:
          'In direct-bandgap LEDs (GaAs, InGaN), forward-biased electrons fall into holes and emit photons whose color equals the bandgap E_g. Photodiodes work in reverse: light photons create EHPs in the depletion region, generating photocurrent.',
        engineeringNote:
          'Photon wavelength λ (nm) ≈ 1240 / E_g (eV). Blue InGaN LEDs (~2.7 eV) emit ~460 nm light; infrared GaAs (~1.42 eV) emits ~870 nm.',
        realWorldExample:
          'Fiber-optic data center links use laser diodes on one end and high-speed reverse-biased PIN photodiodes on the other.',
      },
    ],
    keyFormula: {
      equation: 'λ (nm) ≈ 1240 / E_g (eV)',
      name: 'LED Color & Bandgap Wavelength Relation',
      meaning: 'Directly links a semiconductor material’s bandgap energy to the exact color of light its LED emits.',
      variables: [
        { symbol: 'λ', meaning: 'Emitted photon wavelength in nanometers (450 nm blue → 650 nm red)' },
        { symbol: 'E_g', meaning: 'Direct bandgap energy of the LED semiconductor (eV)' },
      ],
    },
    visualSteps: [
      {
        title: 'Rectification & Fast Switching (PN / Schottky)',
        narration: 'Passes forward current cleanly while blocking reverse current; Schottky metal-silicon barriers eliminate slow recovery lag.',
        takeaway: 'Essential for power conversion and high-frequency clamping.',
      },
      {
        title: 'Precision Voltage Clamping (Zener / ESD)',
        narration: 'Operates intentionally in reverse breakdown to hold voltage steady or divert static spikes safely.',
        takeaway: 'Protects sensitive nanometer CMOS gates from voltage surges.',
      },
      {
        title: 'Electricity ↔ Light (LED & Photodiode)',
        narration: 'Direct recombination turns electrical current into photons (LED), while absorbed photons turn light into current (Photodiode).',
        takeaway: 'Optoelectronic diodes bridge digital chips with displays, cameras, and optical fiber.',
      },
    ],
    keyTerms: [
      {
        term: 'Schottky Diode',
        simpleMeaning: 'A metal-to-semiconductor diode featuring low forward voltage (~0.3 V) and ultra-fast switching with no minority storage.',
        whereUsed: 'Switching power supplies, RF detectors, and clamp circuits.',
      },
      {
        term: 'Zener Diode',
        simpleMeaning: 'A specially doped diode designed to operate reliably in reverse breakdown to clamp or regulate voltage.',
        whereUsed: 'Voltage references, surge protection, and over-voltage clamps.',
      },
      {
        term: 'Photodiode / LED',
        simpleMeaning: 'Optoelectronic diodes that convert light into electrical current (photodiode) or current into light (LED).',
        whereUsed: 'CMOS image sensors, LiDAR, displays, and optical interconnects.',
      },
    ],
    quiz: [
      {
        question: 'Why do Schottky diodes switch much faster and waste less power than standard silicon PN diodes?',
        options: [
          'They use a metal-semiconductor barrier with lower forward drop (~0.3 V) and no slow minority-carrier storage',
          'They have a 5 V forward voltage drop',
          'They operate only in reverse breakdown',
        ],
        correctIndex: 0,
        explanation: 'Schottky diodes are majority-carrier devices with low turn-on drop and near-zero reverse recovery delay.',
      },
      {
        question: 'What determines the color of light emitted by a forward-biased LED?',
        options: [
          'The thickness of the plastic lens alone',
          'The semiconductor material’s bandgap energy E_g (λ ≈ 1240 / E_g)',
          'The diameter of the copper wire',
        ],
        correctIndex: 1,
        explanation: 'When an electron recombines across a direct bandgap E_g, it emits a photon with energy hv ≈ E_g, setting its exact color.',
      },
    ],
  },
  {
    number: 15,
    code: '15',
    id: 'bipolar-junction-transistors',
    title: 'Bipolar Junction Transistors (BJT)',
    tagline: 'Two back-to-back PN junctions forming a current-controlled amplifier and switch (Emitter, Base, Collector).',
    estimatedMinutes: 8,
    labKind: 'bjt-amplifier-lab',
    labTitle: 'Interactive NPN BJT Operating Region & Gain Simulator',
    labPrompt: 'Adjust Base current (I_B) and Collector-Emitter voltage (V_CE) to explore Cutoff, Active Amplification (I_C = β·I_B), and Saturation.',
    learningObjectives: [
      'Explain the three doped layers of an NPN (and PNP) BJT: heavily doped Emitter, ultra-thin Base, and Collector',
      'Understand how a tiny Base current controls a ~100× larger Collector current via minority-carrier diffusion',
      'Distinguish Cutoff, Forward-Active, and Saturation operating regions and where BJTs are still used inside modern ICs',
    ],
    plainEnglishIntro:
      'Before MOSFETs took over digital chips, the Bipolar Junction Transistor (BJT) launched the transistor revolution. By sandwiching an ultra-thin P-type Base between an N+ Emitter and an N-type Collector, a tiny trickle of Base current controls a 100× larger Collector current—making BJTs superb analog amplifiers and ultra-accurate temperature/voltage references.',
    analogyTitle: 'Power-Assisted Hydraulic Valve',
    analogyBody:
      'Pressing gently with one finger on a hydraulic pilot lever (Base current I_B) opens a massive main water pipe (Collector current I_C). Because the Base layer is razor-thin, 99% of injected electrons shoot right through to the Collector instead of exiting the Base.',
    coreConcepts: [
      {
        title: 'NPN Structure: Why the Base Must Be Ultra-Thin',
        beginnerExplanation:
          'An NPN BJT is NOT two separate diodes wired together. Its middle P-type Base is made paper-thin (sub-micron) and lightly doped so electrons injected from the heavily doped N+ Emitter diffuse straight across into the reverse-biased Collector before they can recombine!',
        engineeringNote:
          'Current gain β = I_C / I_B (typically 50–300) depends on high emitter injection efficiency and a base width much shorter than the electron diffusion length (W_B << L_n).',
        realWorldExample:
          'If only 1% of electrons recombine in the base while 99% reach the collector, the transistor achieves a clean current gain of β = 99.',
      },
      {
        title: 'Three Operating Modes: Cutoff, Active, Saturation',
        beginnerExplanation:
          'Cutoff (both junctions reverse-biased): switch is OFF. Forward-Active (B-E forward, B-C reverse): linear amplifier where I_C = β·I_B. Saturation (both forward): switch is fully ON with tiny V_CE(sat) ≈ 0.2 V.',
        engineeringNote:
          'Because I_C depends exponentially on V_BE (I_C ≈ I_S·exp(V_BE/V_T)), BJTs offer much higher transconductance (g_m = I_C / V_T) per unit current than MOSFETs.',
        realWorldExample:
          'Analog designers love BJTs for ultra-low-noise RF amplifiers and precision differential pairs.',
      },
      {
        title: 'Why BJTs Still Live Inside Every Modern CMOS Chip',
        beginnerExplanation:
          'Even though digital logic uses MOSFETs (zero steady gate current), nearly every SoC still builds parasitic BJTs directly in silicon to generate rock-solid voltage references and accurate on-die temperature sensors!',
        engineeringNote:
          'Bandgap voltage references combine a negative-tempco V_BE with a positive-tempco ΔV_BE (proportional to kT/q) to produce a rock-steady ~1.2 V reference across −40 °C to +125 °C.',
        realWorldExample:
          'The thermal sensor reporting your CPU core temperature in °C relies on a tiny on-chip BJT’s predictable V_BE voltage shift.',
      },
    ],
    keyFormula: {
      equation: 'I_E = I_B + I_C   and   I_C = β · I_B   (Active Mode)',
      name: 'BJT Current Gain & Kirchhoff Balance',
      meaning: 'A tiny Base current controls a β-times larger Collector current; both electrons and holes participate ("Bipolar").',
      variables: [
        { symbol: 'I_B', meaning: 'Small control current entering the Base (μA)' },
        { symbol: 'I_C', meaning: 'Amplified output current entering the Collector (mA)' },
        { symbol: 'β (h_FE)', meaning: 'DC current gain (typically 50–250)' },
      ],
    },
    visualSteps: [
      {
        title: 'Emitter Injects Flood of Electrons',
        narration: 'Forward-biasing the Base-Emitter junction (~0.7 V) injects abundant electrons from the heavily doped N+ Emitter into the P-Base.',
        takeaway: 'Heavy Emitter doping ensures mostly electrons enter the Base, not holes backwards.',
      },
      {
        title: 'Electrons Race Across the Ultra-Thin Base',
        narration: 'Because the P-Base is razor-thin, ~99% of injected electrons diffuse right across without recombining; only ~1% need replenishment via I_B.',
        takeaway: 'Small recombination loss is what creates high current gain β.',
      },
      {
        title: 'Reverse-Biased Collector Sweeps Them Out',
        narration: 'The Collector-Base electric field eagerly sweeps arriving electrons out as amplified Collector current I_C = β·I_B.',
        takeaway: 'BJTs excel at analog gain, RF BiCMOS, bandgap references, and on-chip thermal sensing.',
      },
    ],
    keyTerms: [
      {
        term: 'Bipolar Transistor (BJT)',
        simpleMeaning: 'A 3-terminal current-controlled semiconductor device (Emitter, Base, Collector) using both electrons and holes.',
        whereUsed: 'Analog amplifiers, RF BiCMOS chips, power drivers, and on-chip bandgap references.',
      },
      {
        term: 'Current Gain (β)',
        simpleMeaning: 'The ratio of Collector output current to Base control current (I_C / I_B) in Active mode.',
        whereUsed: 'Amplifier design and BJT switching saturation calculations.',
      },
      {
        term: 'Bandgap Reference',
        simpleMeaning: 'An ultra-stable on-chip voltage reference (~1.2 V) built with BJTs whose output barely drifts with temperature.',
        whereUsed: 'Inside almost every ADC, PLL, power manager, and SoC.',
      },
    ],
    quiz: [
      {
        question: 'Why must the Base region of a Bipolar Junction Transistor (BJT) be extremely thin?',
        options: [
          'So almost all carriers injected by the Emitter reach the Collector before recombining, yielding high current gain β',
          'So the transistor has zero voltage rating',
          'So no electrons can ever enter the Collector',
        ],
        correctIndex: 0,
        explanation: 'A razor-thin Base minimizes recombination loss, letting ~99% of Emitter current flow straight into the Collector.',
      },
      {
        question: 'Even in modern all-CMOS processors, where are parasitic BJT structures still widely used?',
        options: [
          'To replace all 10 billion digital logic gates',
          'In precision Bandgap Voltage References and on-die CPU temperature sensors',
          'As copper routing wires',
        ],
        correctIndex: 1,
        explanation: 'BJT V_BE physics provides unmatched precision for temperature-independent bandgap voltage references and die thermal sensing.',
      },
    ],
  },
  {
    number: 16,
    code: '16',
    id: 'mosfet-fundamentals',
    title: 'MOSFET Fundamentals',
    tagline: 'The Voltage-Controlled Switch powering every modern computer: Gate Oxide, Threshold Voltage V_TH, Inversion Channel, and Linear vs. Saturation.',
    estimatedMinutes: 9,
    labKind: 'mosfet-iv-lab',
    labTitle: 'Interactive NMOS Channel Formation & I_D–V_DS Simulator',
    labPrompt: 'Adjust Gate voltage (V_GS) and Drain voltage (V_DS) to watch the electron inversion channel form, pinch off, and trace live I_D–V_DS operating regions.',
    learningObjectives: [
      'Identify the four terminals of a MOSFET (Gate, Source, Drain, Body) and the insulating Gate Oxide',
      'Explain how applying V_GS ≥ V_TH attracts an Inversion Channel under the oxide with virtually zero DC gate current',
      'Distinguish Cutoff, Linear (Triode), and Saturation modes on the MOSFET I_D–V_DS curve',
    ],
    plainEnglishIntro:
      'The Metal-Oxide-Semiconductor Field-Effect Transistor (MOSFET) is the most manufactured object in human history—more than 10²² have been fabricated! Unlike a BJT that requires continuous Base current, a MOSFET is voltage-controlled: an insulated metal Gate uses a pure electric field to pull a conducting channel into existence beneath it.',
    analogyTitle: 'Magnetic Drawbridge Over a Silicon Moat',
    analogyBody:
      'In an NMOS transistor, the N+ Source and N+ Drain sit separated by a P-type silicon moat—blocking current. Raising positive voltage on the insulated Gate above Threshold (V_TH) acts like a magnet that pulls free electrons up to the surface, creating a temporary conductive bridge between Source and Drain.',
    coreConcepts: [
      {
        title: 'Insulated Gate & Inversion Channel (V_GS ≥ V_TH)',
        beginnerExplanation:
          'Because a thin oxide insulator sits beneath the Gate, almost zero steady current enters the Gate. When V_GS exceeds Threshold Voltage V_TH (~0.3–0.5 V), the positive Gate field repels holes and attracts a dense thin layer of electrons ("inversion layer") linking Source to Drain.',
        engineeringNote:
          'Threshold voltage V_TH is tuned precisely by channel doping, gate metal workfunction, and high-k oxide thickness (C_ox = ε_ox / t_ox).',
        realWorldExample:
          'Foundries offer Multi-V_T libraries: Low-V_T (LVT) cells switch fast on critical timing paths; High-V_T (HVT) cells save battery power elsewhere.',
      },
      {
        title: 'Cutoff, Linear (Triode), and Saturation Regions',
        beginnerExplanation:
          'When V_GS < V_TH: Cutoff (OFF). When V_GS > V_TH and V_DS is small: Linear/Triode mode (channel behaves like a voltage-controlled resistor). When V_DS ≥ V_GS − V_TH: channel pinches off near the Drain and enters Saturation (acts like a steady current source).',
        engineeringNote:
          'Long-channel Saturation current: I_D = ½ · μ_n · C_ox · (W/L) · (V_GS − V_TH)². Sizing width W directly multiplies drive strength!',
        realWorldExample:
          'Digital gates sweep smoothly through Cutoff → Saturation → Linear every time a 0 flips to 1; analog amplifiers park steadily in Saturation.',
      },
      {
        title: 'NMOS vs. PMOS Complementary Partners',
        beginnerExplanation:
          'NMOS turns ON when Gate is HIGH (1) and pulls outputs strongly to Ground (0) using electrons. PMOS sits inside an N-well, turns ON when Gate is LOW (0), and pulls outputs strongly to V_DD (1) using holes.',
        engineeringNote:
          'Combining an NMOS pull-down network with a PMOS pull-up network eliminates static short-circuit current—the birth of CMOS.',
        realWorldExample:
          'Every SRAM bit cell, CPU ALU gate, and smartphone GPU shader is constructed entirely from matched NMOS and PMOS transistors.',
      },
    ],
    keyFormula: {
      equation: 'I_D(sat) = ½ · μ · C_ox · (W / L) · (V_GS − V_TH)²',
      name: 'Square-Law MOSFET Saturation Current',
      meaning: 'Shows the four levers of transistor speed: mobility (μ), oxide capacitance (C_ox), aspect ratio (W/L), and gate overdrive (V_GS − V_TH).',
      variables: [
        { symbol: 'W / L', meaning: 'Channel Width divided by Length (designer’s primary sizing knob)' },
        { symbol: 'V_TH', meaning: 'Threshold Voltage needed to invert the channel' },
        { symbol: 'V_GS − V_TH', meaning: 'Gate Overdrive voltage controlling channel charge density' },
      ],
    },
    visualSteps: [
      {
        title: 'Cutoff (V_GS < V_TH): Switch OFF',
        narration: 'No inversion layer forms beneath the gate; the back-to-back PN junctions block Source-to-Drain current.',
        takeaway: 'Insulated gate draws virtually zero steady DC input current.',
      },
      {
        title: 'Linear Mode (V_GS > V_TH, low V_DS): Uniform Channel',
        narration: 'Positive Gate voltage attracts a smooth sheet of electrons bridging Source to Drain; current rises linearly with V_DS.',
        takeaway: 'Behaves like a low-resistance closed switch pulling the node cleanly to 0 V.',
      },
      {
        title: 'Saturation (V_DS ≥ V_GS − V_TH): Channel Pinch-Off',
        narration: 'High Drain voltage narrows the channel to a pinch-off point at the Drain end; electrons sweep across at steady current I_D.',
        takeaway: 'Maximizes drive current during fast digital transitions and provides gain for analog circuits.',
      },
    ],
    keyTerms: [
      {
        term: 'Threshold Voltage (V_TH)',
        simpleMeaning: 'The minimum gate-to-source voltage needed to form a conducting inversion channel in a MOSFET.',
        whereUsed: 'Setting transistor switching speed vs. subthreshold leakage.',
      },
      {
        term: 'Inversion Channel',
        simpleMeaning: 'The ultra-thin conductive layer of electrons (in NMOS) or holes (in PMOS) induced right below the gate oxide.',
        whereUsed: 'MOSFET conduction path between Source and Drain.',
      },
      {
        term: 'Pinch-Off / Saturation',
        simpleMeaning: 'The state where high V_DS narrows the Drain end of the channel so Drain current levels off instead of rising steeply.',
        whereUsed: 'Analog amplifiers and peak current drive of digital logic.',
      },
    ],
    quiz: [
      {
        question: 'Why does a MOSFET require almost zero steady DC input current into its Gate terminal?',
        options: [
          'An insulating dielectric (Gate Oxide) physically separates the Gate electrode from the silicon channel',
          'MOSFET gates are disconnected from the circuit',
          'Electrons only flow through the Gate when the chip is powered off',
        ],
        correctIndex: 0,
        explanation: 'The thin gate insulator blocks DC current while transmitting the Gate’s electric field to invert the channel below.',
      },
      {
        question: 'What happens if a designer doubles a MOSFET’s channel width (W) while keeping length (L) and voltages fixed?',
        options: [
          'Drive current doubles (2× stronger switch), though gate capacitance also doubles',
          'Drive current drops to zero',
          'Threshold voltage doubles',
        ],
        correctIndex: 0,
        explanation: 'Drain current scales directly with W/L, making transistor width the main lever to speed up heavily loaded logic gates.',
      },
    ],
  },
  {
    number: 17,
    code: '17',
    id: 'cmos-technology-device-scaling',
    title: 'CMOS Technology and Device Scaling',
    tagline: 'How Complementary MOS slashes idle power, and why transistors evolved from Planar → FinFET → 3D Gate-All-Around Nanosheets.',
    estimatedMinutes: 8,
    labKind: 'cmos-scaling-lab',
    labTitle: 'CMOS Inverter & Planar → FinFET → GAA Scaling Lab',
    labPrompt: 'Toggle a live CMOS inverter to see zero-static-power operation, then compare Planar, FinFET, and GAA Nanosheet electrostatic gate control.',
    learningObjectives: [
      'Explain why a CMOS inverter burns almost zero static power in both logic 0 and logic 1 states',
      'Identify short-channel effects (DIBL, subthreshold leakage, gate tunneling) that ended simple planar scaling',
      'Compare Planar MOSFET, 3D FinFET, and Gate-All-Around (GAA) Nanosheet transistor architectures',
    ],
    plainEnglishIntro:
      'Early chips burned massive heat even while sitting idle. Complementary MOS (CMOS) solved that forever by pairing a PMOS pull-up transistor with an NMOS pull-down transistor so one is ALWAYS off in steady state. Then, as engineers shrank transistors down to nanometer sizes, flat planar gates lost control of the channel—sparking the 3D FinFET and Gate-All-Around (GAA) revolutions.',
    analogyTitle: 'Pinching a Garden Hose from 1 Side vs. Wrapping Your Whole Hand Around It',
    analogyBody:
      'A planar gate pushes down on the silicon channel from only the top—when the channel gets ultra-short, water (leakage) sneaks underneath! A FinFET squeezes from 3 sides, and a Gate-All-Around Nanosheet wraps all 4 sides completely to shut leakage off tight.',
    coreConcepts: [
      {
        title: 'CMOS Complementary Magic: Zero Steady Path to Ground',
        beginnerExplanation:
          'When Input = 0, PMOS is ON and NMOS is OFF (Output = V_DD). When Input = 1, PMOS is OFF and NMOS is ON (Output = 0 V). Because no direct path connects V_DD to Ground at rest, CMOS uses real energy almost only while switching!',
        engineeringNote:
          'Noise margins are wide and rail-to-rail (full 0 V to V_DD swing), enabling billions of gates to cascade reliably without signal decay.',
        realWorldExample:
          'Your smartwatch can sit in standby for days on a tiny battery because idle CMOS logic draws microamps instead of amps.',
      },
      {
        title: 'Dennard Scaling & Short-Channel Physics Walls',
        beginnerExplanation:
          'For 30 years (Dennard Scaling), shrinking transistor length by 0.7× cut voltage, doubled density, and boosted speed at constant power density. Around 90 nm–45 nm, gate oxides became just 5 atoms thick and began leaking via quantum tunneling, while short channels suffered Drain-Induced Barrier Lowering (DIBL).',
        engineeringNote:
          'High-k / Metal Gate (HKMG) replaced SiO₂ with HfO₂ at 45 nm, cutting gate tunneling leakage by >100× while maintaining strong capacitive coupling.',
        realWorldExample:
          'When Dennard voltage scaling stalled near ~0.7–1.0 V, CPU clock speeds plateaued near 3–5 GHz and the industry pivoted to multi-core and AI accelerators.',
      },
      {
        title: '3D Evolution: Planar → FinFET → GAA Nanosheets',
        beginnerExplanation:
          'To regain grip over ultra-short channels (<22 nm), foundries stood the silicon channel up into a 3D vertical Fin wrapped on 3 sides by the gate (FinFET). At 3 nm and 2 nm, stacked horizontal silicon ribbons wrapped on all 4 sides (Gate-All-Around / GAA) push control even further.',
        engineeringNote:
          'GAA nanosheets also let designers tune sheet width continuously (unlike quantized Fin counts), optimizing speed vs. power per cell.',
        realWorldExample:
          'Modern flagship 3 nm / 2 nm smartphone SoCs and AI GPUs rely on FinFET and GAA Nanosheet transistors paired with Backside Power Delivery.',
      },
    ],
    keyFormula: {
      equation: 'Planar (1-side gate)  →  FinFET (3-side gate)  →  GAA Nanosheet (4-side gate)',
      name: 'Electrostatic Control Scaling Progression',
      meaning: 'Surrounding more sides of the silicon channel suppresses short-channel leakage (DIBL) and sharpens switching slope.',
      variables: [
        { symbol: 'DIBL', meaning: 'Drain-Induced Barrier Lowering—drain field prematurely lowering V_TH' },
        { symbol: 'HKMG', meaning: 'High-k Metal Gate dielectric preventing quantum tunneling' },
        { symbol: 'GAA', meaning: 'Gate-All-Around stacked nanosheet architecture (3 nm / 2 nm+)' },
      ],
    },
    visualSteps: [
      {
        title: 'CMOS Inverter: One Always ON, One Always OFF',
        narration: 'PMOS pulls high cleanly when IN = 0; NMOS pulls low cleanly when IN = 1—blocking direct V_DD-to-GND short circuits at rest.',
        takeaway: 'Complementary switching enabled billion-transistor integration without melting chips.',
      },
      {
        title: 'Short-Channel Crisis in Tiny Planar FETs',
        narration: 'Below ~22 nm, Drain electric fields reach under the flat top gate and pull leakage current straight through an "OFF" transistor.',
        takeaway: 'Flat 2D gates lose electrostatic control at nanometer channel lengths.',
      },
      {
        title: '3D FinFET & 4-Sided GAA Nanosheets',
        narration: 'Wrapping the gate around 3 sides (FinFET) and finally all 4 sides (GAA stacked sheets) restores crisp shutoff and high drive current.',
        takeaway: '3D device geometry keeps Moore’s Law advancing into the 2 nm era and beyond.',
      },
    ],
    keyTerms: [
      {
        term: 'CMOS',
        simpleMeaning: 'Complementary Metal-Oxide-Semiconductor—logic built from paired PMOS and NMOS switches for ultra-low idle power.',
        whereUsed: 'Virtually every CPU, GPU, SoC, microcontroller, and SRAM today.',
      },
      {
        term: 'FinFET',
        simpleMeaning: 'A 3D transistor where the silicon channel rises like a vertical fin wrapped on 3 sides by the gate electrode.',
        whereUsed: '22 nm down through 3 nm production chips.',
      },
      {
        term: 'GAA Nanosheet',
        simpleMeaning: 'Gate-All-Around transistor using stacked horizontal silicon ribbons completely surrounded on all 4 sides by the gate.',
        whereUsed: 'Leading-edge 3 nm, 2 nm, and 1.4 nm semiconductor nodes.',
      },
    ],
    quiz: [
      {
        question: 'Why does a CMOS logic gate consume almost zero static power when holding a steady 0 or 1?',
        options: [
          'In either steady logic state, one network (PMOS or NMOS) is OFF, breaking any direct current path from V_DD to Ground',
          'CMOS logic operates without any supply voltage',
          'CMOS transistors have infinite resistance when turned ON',
        ],
        correctIndex: 0,
        explanation: 'Complementary PMOS and NMOS networks are mutually exclusive at rest, leaving only tiny subthreshold leakage.',
      },
      {
        question: 'What is the main physical advantage of moving from Planar MOSFET → FinFET → Gate-All-Around (GAA) Nanosheets?',
        options: [
          'Wrapping the gate around 3 and then all 4 sides dramatically improves electrostatic channel control and suppresses leakage',
          'It removes the need for photolithography',
          'It raises supply voltage back up to 12 V',
        ],
        correctIndex: 0,
        explanation: 'Surrounding the channel on all sides prevents the Drain electric field from causing leakage in nanometer channels.',
      },
    ],
  },
  {
    number: 18,
    code: '18',
    id: 'semiconductor-physics-real-vlsi',
    title: 'Semiconductor Physics in Real VLSI Engineering',
    tagline: 'How atomic physics shows up daily in real tapeouts: PVT Corners, Multi-V_T Optimization, Parasitics, IR Drop, and Reliability.',
    estimatedMinutes: 8,
    labKind: 'vlsi-pvt-lab',
    labTitle: 'Real VLSI Signoff Simulator: PVT Corners, V_TH & Power',
    labPrompt: 'Configure Process Corner (SS / TT / FF), Supply Voltage (V_DD), Temperature, and V_T Cell Flavor to inspect real timing delay, dynamic power, and leakage trade-offs.',
    learningObjectives: [
      'Connect Process, Voltage, and Temperature (PVT) timing corners directly back to carrier mobility, V_TH, and doping variation',
      'Understand how VLSI engineers balance speed vs. leakage using Multi-V_T cells, DVFS, and power gating',
      'Recognize real-world silicon reliability physics: Electromigration, Aging (BTI/HCI), and Latch-Up',
    ],
    plainEnglishIntro:
      'Every concept you learned in Chapters 01–17 is not abstract textbook theory—it sits right inside daily VLSI signoff tools. When a chip team closes timing at 3 GHz, cuts smartphone battery drain, or guarantees a car chip lasts 15 years at 125 °C, they are directly engineering around semiconductor physics.',
    analogyTitle: 'Flying an Aircraft Across Every Weather Extreme',
    analogyBody:
      'An airplane isn’t tested only on a sunny 22 °C day—it must fly safely in Arctic ice and desert heat. Likewise, a chip isn’t signed off only at "Typical" silicon: engineers prove it works across Slow-Cold, Slow-Hot, and Fast-Hot PVT extremes before sending GDSII to the foundry.',
    coreConcepts: [
      {
        title: 'PVT Corners: Process, Voltage, Temperature',
        beginnerExplanation:
          'No two fabricated wafers are 100% atom-identical. Some chips turn out slightly faster & leakier (Fast-Fast / FF), others slightly slower (Slow-Slow / SS). Add battery voltage sag and chip heating, and gate delay can vary by >2×!',
        engineeringNote:
          'Setup timing is typically worst at Slow process + Low voltage (SSG, min V_DD); Hold timing & max leakage are checked at Fast process + High voltage (FFG, max V_DD, high T). Note temperature inversion at ultra-low V_DD!',
        realWorldExample:
          'A single modern SoC tapeout runs Static Timing Analysis (PrimeTime / Tempus) across 30 to 100+ PVT corners simultaneously.',
      },
      {
        title: 'Power-Performance Engineering: Multi-V_T & DVFS',
        beginnerExplanation:
          'Because lowering V_TH speeds up transistors but increases leakage exponentially (60 mV/decade!), physical design tools selectively place fast Low-V_T cells ONLY on critical timing paths and fill 80%+ of the chip with low-leakage High-V_T cells.',
        engineeringNote:
          'Dynamic Voltage and Frequency Scaling (DVFS) lowers V_DD when workloads are light, cutting dynamic power quadratically (∝ V_DD²) and leakage sharply.',
        realWorldExample:
          'Your laptop CPU drops from 1.1 V / 4.8 GHz during video export down to 0.65 V / 1.2 GHz while reading email to triple battery life.',
      },
      {
        title: 'Silicon Reliability: Aging, IR Drop & Electromigration',
        beginnerExplanation:
          'Over years of use, electric fields trap tiny charges in gate oxides (gradually raising V_TH via BTI aging), intense current pushes copper wire atoms out of place (Electromigration), and parasitic PNPN structures can short V_DD to GND (Latch-Up) if not guarded.',
        engineeringNote:
          'Foundry PDKs include aging margin models (NBTI/PBTI/HCI), EM current-density rules, and mandatory well-tap spacing to prevent CMOS latch-up.',
        realWorldExample:
          'Automotive ADAS chips include extra timing guardband so that even after 10 years of V_TH drift from BTI aging, zero setup violations ever occur.',
      },
    ],
    keyFormula: {
      equation: 'Delay ∝ (C_L · V_DD) / (V_DD − V_TH)^α   |   I_leak ∝ exp( −V_TH / (n · V_T) )',
      name: 'The Core VLSI Speed-vs-Leakage Trade-Off',
      meaning: 'Lowering V_TH accelerates circuit timing, but exponentially multiplies standby leakage current—the defining optimization of modern chip design.',
      variables: [
        { symbol: 'C_L', meaning: 'Load capacitance (fanout gates + wire parasitics)' },
        { symbol: 'V_TH', meaning: 'Threshold voltage (LVT = fast/leaky, HVT = slower/quiet)' },
        { symbol: 'PVT', meaning: 'Process, Voltage, and Temperature signoff envelope' },
      ],
    },
    visualSteps: [
      {
        title: 'Process Variation Across the Wafer',
        narration: 'Atomic-scale dopant and gate-length fluctuations produce Slow (SS), Typical (TT), and Fast (FF) silicon dice.',
        takeaway: 'Chips must pass Setup timing on the slowest corner and Hold timing on the fastest corner.',
      },
      {
        title: 'Smart V_TH & Voltage Tuning on the Die',
        narration: 'Engineers combine HVT/SVT/LVT cells with DVFS voltage islands to hit GHz targets inside a strict watt thermal budget.',
        takeaway: 'Every timing closure & power-reduction tool directly manipulates MOSFET equations.',
      },
      {
        title: 'Long-Term Reliability Signoff',
        narration: 'Well taps block latch-up, wide power grids prevent IR-drop and electromigration, and aging guardbands handle 10-year BTI drift.',
        takeaway: 'Mastering semiconductor physics turns you from a tool operator into a true silicon engineer.',
      },
    ],
    keyTerms: [
      {
        term: 'PVT Corners',
        simpleMeaning: 'Extreme combinations of Process variation, supply Voltage, and Temperature used to verify a chip works reliably everywhere.',
        whereUsed: 'Static Timing Analysis (STA), power signoff, and analog simulation.',
      },
      {
        term: 'Multi-V_T Optimization',
        simpleMeaning: 'Mixing fast Low-V_T cells on critical paths with quiet High-V_T cells everywhere else to meet both speed and battery targets.',
        whereUsed: 'RTL Synthesis and Place-and-Route timing/power closure.',
      },
      {
        term: 'Electromigration & BTI Aging',
        simpleMeaning: 'Long-term wear-out mechanisms where high current erodes metal wires (EM) and electric fields slowly shift transistor V_TH (BTI).',
        whereUsed: 'Physical signoff, automotive/aerospace qualification, and reliability testing.',
      },
    ],
    quiz: [
      {
        question: 'Why do VLSI designers avoid building an entire chip out of the fastest Low-V_T (LVT) transistors?',
        options: [
          'Lowering V_TH exponentially increases subthreshold leakage power, causing excessive standby heat and battery drain',
          'LVT transistors cannot switch faster than HVT transistors',
          'LVT cells cannot connect to copper wires',
        ],
        correctIndex: 0,
        explanation: 'Every 60–80 mV drop in V_TH raises idle leakage by ~10×, so LVT cells are reserved strictly for timing-critical paths.',
      },
      {
        question: 'Which PVT condition is typically checked to guarantee a chip never suffers Hold-time violations or excessive peak leakage?',
        options: [
          'Fast Process (FF) + High Supply Voltage',
          'Slow Process (SS) + Zero Voltage',
          'Unpowered room temperature only',
        ],
        correctIndex: 0,
        explanation: 'Fast silicon at maximum supply voltage switches fastest (risking Hold violations) and leaks the most static current.',
      },
    ],
  },
];
