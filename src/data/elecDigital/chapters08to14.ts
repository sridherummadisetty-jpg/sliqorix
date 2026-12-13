import type { ElecDigitalChapter } from './types.ts';

export const ELEC_DIGITAL_CHAPTERS_08_TO_14: ElecDigitalChapter[] = [
  {
    number: 8,
    code: '08',
    id: 'inductors-rl-circuits',
    title: 'Inductors and RL Circuits',
    tagline: 'Storing energy in magnetic fields, resisting sudden current changes (V = L·dI/dt), inductive kickback, and IC package L·dI/dt noise.',
    estimatedMinutes: 7,
    labKind: 'rl-inductor-lab',
    labTitle: 'Live RL Current Ramp & L·dI/dt Noise Simulator',
    labPrompt: 'Adjust Inductance (L), Resistance (R), and switching speed to see the RL time constant τ = L/R and inductive voltage spike V = L·dI/dt.',
    learningObjectives: [
      'Explain how an inductor stores magnetic energy (E = ½ L I²) and obeys V = L · dI/dt',
      'Compare Capacitor duality (opposes ΔV) vs. Inductor behavior (opposes ΔI)',
      'Understand RL transients (τ = L/R), inductive flyback spikes, and bond-wire L·dI/dt noise in chips',
    ],
    plainEnglishIntro:
      'An Inductor—at its simplest, a coiled wire—is the exact dual of a capacitor. While a capacitor stores energy in an electric field and resists sudden changes in VOLTAGE, an inductor stores energy in a magnetic field and resists sudden changes in CURRENT.',
    analogyTitle: 'A Heavy Spinning Flywheel',
    analogyBody:
      'It takes sustained push to spin a heavy flywheel up from rest, and once spinning, trying to slam it to an instant stop creates a massive jolt. Similarly, current through an inductor cannot jump or halt instantaneously without creating a huge voltage kick.',
    coreConcepts: [
      {
        title: 'Inductor Law: V = L · (dI / dt)',
        beginnerExplanation:
          'Inductance L (in Henries, H) measures how strongly a coil opposes rapid current changes. At steady unchanging DC (dI/dt = 0), an ideal inductor has zero voltage drop—acting like a plain wire (short circuit)!',
        engineeringNote:
          'At high frequencies, inductive impedance X_L = 2πfL grows large—blocking fast noise while letting steady DC power pass straight through.',
        realWorldExample:
          'Power inductors inside buck voltage regulators smooth pulsed switching current into steady DC for your laptop CPU.',
      },
      {
        title: 'RL Time Constant (τ = L / R) & Flyback Spikes',
        beginnerExplanation:
          'When you connect a voltage across R and L in series, current ramps up smoothly over τ = L / R. Warning: if you abruptly open a switch carrying inductor current, dI/dt becomes huge and V = L·dI/dt creates a high-voltage "inductive kickback" spark!',
        engineeringNote:
          'Always place a reverse-biased "flyback" (freewheeling) diode across relays, motors, and coils to give collapsing inductor current a safe loop.',
        realWorldExample:
          'Without a flyback diode, turning off a tiny 12 V relay coil can generate a >100 V spike that destroys the driving microcontroller transistor.',
      },
      {
        title: 'Inductance Inside RF Chips & IC Packages',
        beginnerExplanation:
          'Every chip package pin and bond wire has tiny parasitic inductance (~1–5 nH). When millions of digital outputs switch simultaneously in picoseconds, V_noise = L · (dI/dt) shakes the chip’s ground plane ("Simultaneous Switching Noise" or Ground Bounce)!',
        engineeringNote:
          'On-chip spiral inductors (nH) paired with varactor capacitors form LC Tank oscillators powering 5G Wi-Fi and Bluetooth transceivers.',
        realWorldExample:
          'Flip-chip solder bumps replaced long gold bond wires in high-performance GPUs specifically to slash package inductance L.',
      },
    ],
    keyFormula: {
      equation: 'V = L · (dI / dt)    |    τ = L / R    |    E_mag = ½ · L · I²',
      name: 'Inductor Voltage & RL Time Constant',
      meaning: 'Rapid current changes (high dI/dt) across inductance create large voltage spikes—crucial for power converters and IC packages.',
      variables: [
        { symbol: 'L (H)', meaning: 'Inductance in Henries (nH in RF/packages, μH–mH in power supplies)' },
        { symbol: 'dI / dt', meaning: 'Speed of current change (Amps per second)' },
        { symbol: 'τ = L / R', meaning: 'RL time constant; notice R is in the denominator!' },
      ],
    },
    visualSteps: [
      {
        title: 't = 0: Inductor Opposes Sudden Current Jump',
        narration: 'The moment voltage turns on, the inductor fights the sudden change so current starts at 0 A and builds smoothly.',
        takeaway: 'Inductor current cannot jump instantaneously.',
      },
      {
        title: 'Steady DC (t ≥ 5τ): Acts Like a Wire',
        narration: 'Once current settles at V_S / R, dI/dt = 0 and magnetic energy ½ L I² circulates steadily inside the coil.',
        takeaway: 'Inductors pass DC easily while opposing fast AC changes.',
      },
      {
        title: 'Sudden Switching Creates L·dI/dt Spike',
        narration: 'Interrupting current abruptly produces a sharp voltage spike—requiring flyback diodes on coils and low-L flip-chip packages on CPUs.',
        takeaway: 'Decoupling capacitors next to IC pins supply fast dI/dt locally so package inductance stays quiet.',
      },
    ],
    keyTerms: [
      {
        term: 'Inductance (L)',
        simpleMeaning: 'The property of a conductor or coil to store magnetic energy and oppose sudden changes in current, measured in Henries (H).',
        whereUsed: 'Switching power supplies, RF LC oscillators, and IC package parasitics.',
      },
      {
        term: 'Ground Bounce (L·dI/dt)',
        simpleMeaning: 'Temporary voltage glitch on a chip’s power/ground rails caused by fast current bursts through package pin inductance.',
        whereUsed: 'High-speed I/O design, PCB layout, and package engineering.',
      },
      {
        term: 'Flyback Diode',
        simpleMeaning: 'A diode wired across an inductive load to safely circulate current when power switches off, preventing destructive voltage spikes.',
        whereUsed: 'Motor drivers, relays, and DC-DC buck/boost converters.',
      },
    ],
    quiz: [
      {
        question: 'How does an ideal inductor behave under a completely steady, unchanging DC current?',
        options: [
          'Like a short circuit (0 V drop across it)',
          'Like an open circuit blocking all DC current',
          'It dissipates 100 W of heat constantly',
        ],
        correctIndex: 0,
        explanation: 'At steady DC, dI/dt = 0, so V = L · (0) = 0 V—an ideal inductor passes steady DC cleanly.',
      },
      {
        question: 'Why do high-speed CPUs use hundreds of tiny solder bumps (flip-chip) instead of long thin bond wires?',
        options: [
          'To drastically reduce package inductance L and suppress L·dI/dt supply voltage bounce',
          'To increase wire resistance as much as possible',
          'Because solder bumps have zero capacitance',
        ],
        correctIndex: 0,
        explanation: 'Shorter, wider flip-chip bumps minimize parasitic inductance L, keeping V_DD quiet during rapid multi-amp current bursts.',
      },
    ],
  },
  {
    number: 9,
    code: '09',
    id: 'ac-dc-circuit-fundamentals',
    title: 'AC and DC Circuit Fundamentals',
    tagline: 'Direct vs. Alternating Current, frequency, period, RMS voltage, phase shift, and reactive impedance (X_C and X_L).',
    estimatedMinutes: 7,
    labKind: 'ac-dc-wave-lab',
    labTitle: 'Interactive AC Sinewave, RMS & Reactance Explorer',
    labPrompt: 'Adjust Peak Voltage (V_peak) and Frequency (f) to view live waveform cycles, Period (T), V_RMS, and how C and L react to frequency.',
    learningObjectives: [
      'Contrast Direct Current (DC) with Alternating Current (AC) waveforms and define Frequency, Period, Amplitude, and Phase',
      'Compute Root-Mean-Square voltage (V_RMS = V_peak / √2) and understand why AC ratings use RMS',
      'Calculate capacitive reactance X_C = 1/(2πfC) and inductive reactance X_L = 2πfL',
    ],
    plainEnglishIntro:
      'Batteries and chip power rails deliver Direct Current (DC)—a steady, constant voltage. Wall sockets, radio antennas, audio music, and clock signals are Alternating (AC)—oscillating smoothly back and forth in time. Understanding frequency, RMS power, and frequency-dependent reactance connects power electronics with RF and high-speed digital signaling.',
    analogyTitle: 'Conveyor Belt vs. Saw Blade',
    analogyBody:
      'DC is a conveyor belt gliding steadily in one direction. AC is a saw blade oscillating rhythmically back and forth—even though its average position never moves forward, its rapid motion delivers massive cutting power every cycle!',
    coreConcepts: [
      {
        title: 'Frequency (f), Period (T) & Peak vs. RMS',
        beginnerExplanation:
          'Frequency (Hz) counts complete cycles per second; Period T = 1/f is the duration of one cycle. Because a sinewave spends time below its peak, its equivalent DC heating power is measured by RMS: V_RMS = V_peak / √2 ≈ 0.707 · V_peak.',
        engineeringNote:
          'A "120 V RMS" household wall outlet actually swings all the way up to ±170 V peak; a "230 V RMS" outlet swings to ±325 V peak!',
        realWorldExample:
          'Multimeters in AC mode display RMS volts so you can directly compute heater/motor power using P = V_RMS² / R.',
      },
      {
        title: 'Reactance (X_C & X_L) & Complex Impedance (Z)',
        beginnerExplanation:
          'Unlike resistors whose ohms never change with frequency, Capacitors get EASIER to cross at high frequency (X_C = 1 / 2πfC drops), while Inductors get HARDER to cross at high frequency (X_L = 2πfL rises).',
        engineeringNote:
          'Impedance Z = R + jX combines resistance R with phase-shifting reactance X. In capacitors, current LEADS voltage by 90°; in inductors, voltage LEADS current by 90°.',
        realWorldExample:
          'Every sharp digital clock edge is actually a sum of high-frequency AC harmonics (Fourier Theorem)—which is why high-speed digital designers must think in AC impedance (50 Ω transmission lines)!',
      },
      {
        title: 'Resonance (f_0 = 1 / 2π√(LC))',
        beginnerExplanation:
          'At one magical frequency where X_L equals X_C, an inductor and capacitor trade energy back and forth effortlessly like a playground swing—called Resonance.',
        engineeringNote:
          'Tuning an LC tank sets the exact carrier frequency of Wi-Fi, 5G, GPS, and on-chip VCO clock synthesizers.',
        realWorldExample:
          'Your phone’s 2.4 GHz radio front-end uses resonant LC filters to lock onto Wi-Fi while rejecting every neighboring radio station.',
      },
    ],
    keyFormula: {
      equation: 'T = 1 / f   |   V_RMS = V_peak / √2   |   X_C = 1 / (2πfC)   |   X_L = 2πfL',
      name: 'Core AC Waveform & Reactance Equations',
      meaning: 'Describes AC timing, equivalent heating value, and frequency-dependent opposition of capacitors and inductors.',
      variables: [
        { symbol: 'f (Hz)', meaning: 'Oscillation frequency in cycles per second' },
        { symbol: 'V_RMS', meaning: 'Effective DC-equivalent voltage (~0.707 × V_peak for a sinewave)' },
        { symbol: 'X_C, X_L', meaning: 'Capacitive and Inductive reactance measured in Ohms (Ω)' },
      ],
    },
    visualSteps: [
      {
        title: 'DC Steady Line vs. AC Sinewave',
        narration: 'DC holds constant polarity; AC alternates sinusoidally between +V_peak and −V_peak every period T = 1/f.',
        takeaway: 'Electronics typically runs internally on clean DC derived from AC or batteries.',
      },
      {
        title: 'RMS Captures True Effective Power',
        narration: 'V_RMS = 0.707 · V_peak gives the exact DC voltage that would deliver identical heat into a resistor.',
        takeaway: 'Always size insulation and diodes for V_peak (1.414× V_RMS), not just V_RMS!',
      },
      {
        title: 'Frequency Selects Paths via X_C & X_L',
        narration: 'Higher frequency shrinks capacitor reactance X_C while raising inductor reactance X_L—powering all filters and RF tuners.',
        takeaway: 'Digital square waves contain high-frequency AC harmonics that demand controlled-impedance routing.',
      },
    ],
    keyTerms: [
      {
        term: 'RMS Voltage (V_RMS)',
        simpleMeaning: 'Root-Mean-Square voltage—the effective DC voltage that delivers the same average heating power as an AC waveform.',
        whereUsed: 'Power grids, audio amplifiers, and AC multimeter readings.',
      },
      {
        term: 'Impedance (Z)',
        simpleMeaning: 'Total AC opposition to current combining resistance R and frequency-dependent reactance X (measured in Ohms).',
        whereUsed: 'RF antennas, 50 Ω coax cables, DDR memory traces, and filters.',
      },
      {
        term: 'Resonant Frequency (f_0)',
        simpleMeaning: 'The frequency 1 / (2π√LC) where inductive and capacitive reactances cancel out.',
        whereUsed: 'Radio tuners, crystal oscillators, and on-chip PLL clock generators.',
      },
    ],
    quiz: [
      {
        question: 'If an AC sinewave has a Peak Voltage of 10 V, what is its approximate RMS Voltage?',
        options: ['7.07 V', '14.14 V', '5.00 V'],
        correctIndex: 0,
        explanation: 'V_RMS = V_peak / √2 = 10 / 1.414 ≈ 7.07 V.',
      },
      {
        question: 'What happens to a capacitor’s opposition to AC current (X_C = 1 / 2πfC) as signal frequency increases?',
        options: [
          'It decreases—high-frequency signals pass through a capacitor much more easily',
          'It increases toward infinity',
          'It stays fixed regardless of frequency',
        ],
        correctIndex: 0,
        explanation: 'Because f is in the denominator of X_C = 1/(2πfC), higher frequency lowers capacitive reactance.',
      },
    ],
  },
  {
    number: 10,
    code: '10',
    id: 'intro-analog-electronics',
    title: 'Introduction to Analog Electronics',
    tagline: 'Continuous real-world signals, amplification, negative feedback, Operational Amplifiers (Op-Amps), SNR, and mixed-signal interfaces.',
    estimatedMinutes: 7,
    labKind: 'analog-opamp-lab',
    labTitle: 'Interactive Op-Amp Gain & Clipping Simulator',
    labPrompt: 'Tune input amplitude V_in and feedback resistors (R_f, R_in) to calculate voltage gain A_v, gain in dB, and observe supply-rail clipping.',
    learningObjectives: [
      'Contrast continuous analog signals with discrete digital levels and explain why analog circuits remain indispensable',
      'Analyze ideal Operational Amplifier (Op-Amp) circuits using Negative Feedback ("Virtual Short" rule)',
      'Understand Voltage Gain (A_v & dB), Bandwidth, Rail Clipping, and Signal-to-Noise Ratio (SNR)',
    ],
    plainEnglishIntro:
      'Nature is fundamentally analog: sound waves, light intensity, temperature, heartbeats, and radio signals vary smoothly and continuously rather than jumping cleanly between 0 and 1. Analog electronics senses, amplifies, filters, and stabilizes these delicate signals before (and after) digital processors ever touch them.',
    analogyTitle: 'A Precision Magnifying Glass With Auto-Focus',
    analogyBody:
      'A tiny microphone outputs only a few millivolts. An amplifier magnifies that fragile whisper cleanly by 100× without adding static—and Negative Feedback acts like steady hands keeping the magnification rock-solid even as temperature shifts.',
    coreConcepts: [
      {
        title: 'Amplification, Gain (dB) & Clipping',
        beginnerExplanation:
          'Voltage gain is simply A_v = V_out / V_in (or 20·log₁₀(|A_v|) in decibels, dB). An amplifier cannot output a voltage higher than its power supply rails—push it too hard and the waveform flattens ("clipping distortion").',
        engineeringNote:
          'Gain-Bandwidth Product (GBW) forces a fundamental trade-off: asking an op-amp for 10× higher gain shrinks its usable bandwidth by 10×.',
        realWorldExample:
          'A 20× voltage gain equals +26 dB; if V_in = 0.5 V on a ±5 V supply, the desired 10 V output clips flat at ±5 V!',
      },
      {
        title: 'Operational Amplifiers & Negative Feedback',
        beginnerExplanation:
          'An Op-Amp has enormous raw gain (>100,000×). By wiring a resistor from Output back to the Inverting (−) input ("Negative Feedback"), the op-amp automatically drives its two inputs to nearly equal voltage (Virtual Short), letting just TWO resistor values set exact, rock-solid gain!',
        engineeringNote:
          'Non-Inverting Gain: A_v = 1 + (R_f / R_in). Inverting Gain: A_v = −(R_f / R_in). Unity-gain buffer (A_v = 1) eliminates loading effects.',
        realWorldExample:
          'Op-amps amplify microvolt ECG heartbeat signals in smartwatches and drive studio headphones cleanly.',
      },
      {
        title: 'Analog / Mixed-Signal Inside Every Modern SoC',
        beginnerExplanation:
          'Even a "digital" smartphone processor dedicates ~20–30% of its silicon area to critical analog blocks: Phase-Locked Loops (PLLs) that generate GHz clocks, Voltage Regulators (LDOs), ADCs/DACs, and high-speed SerDes receivers.',
        engineeringNote:
          'Analog layout engineers use common-centroid matching and guard rings to shield sensitive microvolt circuits from noisy switching digital logic.',
        realWorldExample:
          'Without an on-chip analog PLL multiplying a 24 MHz quartz crystal up to 3.6 GHz, no modern CPU could run.',
      },
    ],
    keyFormula: {
      equation: 'A_v (Non-Inv) = 1 + R_f / R_in   |   Gain (dB) = 20 · log₁₀(|A_v|)',
      name: 'Negative-Feedback Op-Amp Gain',
      meaning: 'Precision feedback resistors lock amplifier gain cleanly independent of transistor temperature drift.',
      variables: [
        { symbol: 'R_f, R_in', meaning: 'Feedback and input resistors setting closed-loop gain' },
        { symbol: 'A_v', meaning: 'Voltage gain ratio (V_out / V_in)' },
        { symbol: 'dB', meaning: 'Logarithmic decibel scale (20 dB = 10× voltage gain)' },
      ],
    },
    visualSteps: [
      {
        title: 'Weak Continuous Real-World Signal',
        narration: 'Sensors produce tiny continuous analog voltages (μV to mV) easily drowned out by electrical noise.',
        takeaway: 'Low-noise amplification preserves fragile signal fidelity.',
      },
      {
        title: 'Negative Feedback Locks Exact Gain',
        narration: 'Connecting R_f from output to the (−) input forces V_− ≈ V_+ so resistor ratios set clean, linear amplification.',
        takeaway: 'Negative feedback trades raw excess gain for precision, linearity, and bandwidth.',
      },
      {
        title: 'Clean Mixed-Signal Hand-Off',
        narration: 'Filtered, properly scaled analog signals feed cleanly into ADCs without clipping or noise corruption.',
        takeaway: 'Every real-world VLSI chip bridges analog physics and digital computation.',
      },
    ],
    keyTerms: [
      {
        term: 'Operational Amplifier (Op-Amp)',
        simpleMeaning: 'A high-gain differential analog building block used with feedback resistors to amplify, buffer, or filter signals.',
        whereUsed: 'Audio, sensor front-ends, active filters, and analog IC blocks.',
      },
      {
        term: 'Negative Feedback',
        simpleMeaning: 'Feeding a fraction of an amplifier’s output back to subtract from its input to achieve accurate, stable gain.',
        whereUsed: 'Op-amps, voltage regulators (LDOs), and PLL control loops.',
      },
      {
        term: 'Signal-to-Noise Ratio (SNR)',
        simpleMeaning: 'The ratio of desired signal power to background noise power (usually in dB)—higher SNR means cleaner data.',
        whereUsed: 'ADCs, wireless receivers, microphones, and SerDes links.',
      },
    ],
    quiz: [
      {
        question: 'A non-inverting op-amp uses R_f = 9 kΩ and R_in = 1 kΩ. What is its closed-loop voltage gain A_v?',
        options: ['10× (20 dB)', '9×', '0.1×'],
        correctIndex: 0,
        explanation: 'For a non-inverting op-amp, A_v = 1 + (R_f / R_in) = 1 + (9 / 1) = 10×, which is 20·log₁₀(10) = 20 dB.',
      },
      {
        question: 'What happens if an amplifier tries to output +8 V while powered from a ±5 V supply?',
        options: [
          'The output waveform clips flat near the +5 V supply rail, causing distortion',
          'The op-amp automatically invents an extra 3 V out of thin air',
          'The gain changes to zero forever',
        ],
        correctIndex: 0,
        explanation: 'An amplifier’s output voltage is strictly bounded by its DC power rails; exceeding them causes saturation clipping.',
      },
    ],
  },
  {
    number: 11,
    code: '11',
    id: 'diodes-diode-applications',
    title: 'Diodes and Diode Applications',
    tagline: 'Turning one-way conduction into real circuits: AC-to-DC Rectifiers, Smoothing Capacitors, Clippers, Clampers, Voltage Regulators, and ESD Protection.',
    estimatedMinutes: 7,
    labKind: 'diode-rectifier-lab',
    labTitle: 'AC-to-DC Rectifier & Capacitor Ripple Simulator',
    labPrompt: 'Switch between Half-Wave and Full-Wave Bridge Rectifiers and tune filter capacitance to shrink DC output voltage ripple.',
    learningObjectives: [
      'Analyze diode circuits cleanly using the practical 0.7 V constant-drop model',
      'Compare Half-Wave vs. Full-Wave Bridge Rectifiers with capacitor smoothing for AC-to-DC power supplies',
      'Design diode Clippers, Clampers, Reverse-Polarity guards, and chip I/O ESD clamp circuits',
    ],
    plainEnglishIntro:
      'In Semiconductor Fundamentals you learned the physics of the PN junction; now let’s put diodes to work inside real circuits! Because a diode conducts effortlessly in one direction (dropping ~0.7 V) and blocks the reverse direction, it becomes the universal tool for turning wall AC into smooth DC, shaping waveforms, and protecting fragile chips from static shock.',
    analogyTitle: 'Turnstile + Water Cistern',
    analogyBody:
      'A rectifier diode is a one-way stadium turnstile letting only positive pulses enter. Adding a smoothing capacitor right behind it acts like a cistern that fills on every peak and releases steady water between pulses—turning bumpy AC into calm DC.',
    coreConcepts: [
      {
        title: 'Half-Wave vs. Full-Wave Bridge Rectification',
        beginnerExplanation:
          'A single diode (Half-Wave) simply chops off the negative half of an AC sinewave, wasting half the cycle. A 4-diode Bridge Rectifier flips the negative half upside-down too—delivering twice as many pulses per second and much smoother DC!',
        engineeringNote:
          'Full-wave bridge output peak equals V_peak − 2·V_F (about 1.4 V lost across two conducting silicon diodes, or only ~0.6 V with Schottky diodes).',
        realWorldExample:
          'Every wall adapter and desktop ATX power supply begins with a bridge rectifier + bulk capacitor stage.',
      },
      {
        title: 'Capacitor Filtering & Ripple Voltage',
        beginnerExplanation:
          'Placing a large capacitor across the rectifier output catches the voltage peaks and holds the output high between pulses, leaving only a small sawtooth wobble called Ripple Voltage (V_ripple ≈ I_load / (f_ripple · C)).',
        engineeringNote:
          'Full-wave rectification doubles ripple frequency (100 Hz or 120 Hz), cutting required filter capacitance in HALF for the same ripple!',
        realWorldExample:
          'Following the bulk capacitor with a Zener or Linear/Buck regulator scrubs away remaining ripple to give microchips ±1% flat V_DD.',
      },
      {
        title: 'Clippers, Reverse-Polarity & On-Chip ESD Protection',
        beginnerExplanation:
          'Diode clippers shave off voltage spikes above a safe ceiling. Reverse-polarity diodes save boards when someone inserts a battery backwards. And every chip input pin wires two tiny clamp diodes to V_DD and GND to steer static sparks away from the gate oxide!',
        engineeringNote:
          'Dual-diode I/O clamps divert positive ESD spikes (> V_DD + 0.7 V) into the V_DD rail and negative spikes (< −0.7 V) into GND.',
        realWorldExample:
          'Touching a USB cable in dry winter air can deliver a 4,000 V static pulse—on-chip ESD diodes absorb it in nanoseconds without harming the CPU.',
      },
    ],
    keyFormula: {
      equation: 'V_ripple ≈ I_load / (f_ripple · C)     |     V_DC(bridge) ≈ V_peak − 1.4 V',
      name: 'Rectifier Filter Ripple Approximation',
      meaning: 'Larger filter capacitance C or higher ripple frequency (full-wave) yields smoother, cleaner DC voltage.',
      variables: [
        { symbol: 'I_load', meaning: 'Current drawn by the circuit load (Amperes)' },
        { symbol: 'f_ripple', meaning: 'Pulse rate (f_AC for half-wave, 2·f_AC for full-wave)' },
        { symbol: 'C', meaning: 'Smoothing filter capacitance (Farads)' },
      ],
    },
    visualSteps: [
      {
        title: 'Half-Wave: Blocks Negative Cycles',
        narration: 'One diode passes positive half-cycles and blocks negative ones, leaving wide empty gaps between pulses.',
        takeaway: 'Simple (1 diode), but high ripple and low transformer efficiency.',
      },
      {
        title: 'Full-Wave Bridge: Flips Both Halves Positive',
        narration: 'Four diodes route both positive and negative AC swings through the load in the exact same direction.',
        takeaway: 'Doubles pulse frequency to 100/120 Hz, slashing filter ripple in half.',
      },
      {
        title: 'Filter Capacitor & Protection Clamps',
        narration: 'A parallel capacitor smooths peaks into steady DC, while clamping diodes shield sensitive IC inputs from over-voltage.',
        takeaway: 'Diodes are essential in every power supply and every VLSI I/O pad ring.',
      },
    ],
    keyTerms: [
      {
        term: 'Bridge Rectifier',
        simpleMeaning: 'A 4-diode network that converts both halves of an AC waveform into pulsing DC of one polarity.',
        whereUsed: 'AC-DC power adapters, battery chargers, and power supplies.',
      },
      {
        term: 'Ripple Voltage',
        simpleMeaning: 'The small residual AC voltage wobble remaining on top of a filtered DC power supply.',
        whereUsed: 'Power supply sizing and analog power-supply rejection (PSRR).',
      },
      {
        term: 'ESD Clamp Diode',
        simpleMeaning: 'Protective diodes wired at IC pins to divert electrostatic discharge surges safely into V_DD or Ground.',
        whereUsed: 'Every I/O pad around the perimeter of a VLSI microchip.',
      },
    ],
    quiz: [
      {
        question: 'Why does a Full-Wave Bridge Rectifier need half the filter capacitance of a Half-Wave Rectifier for the same ripple?',
        options: [
          'It recharges the capacitor twice as often (2× ripple frequency), leaving half as much time for voltage to droop',
          'It removes the need for any diodes',
          'It triples the AC wall voltage',
        ],
        correctIndex: 0,
        explanation: 'Full-wave rectification fills in the negative half-cycles, doubling ripple frequency from 60 Hz to 120 Hz (or 50 to 100 Hz).',
      },
      {
        question: 'How do dual ESD diodes on a microchip I/O pin protect delicate MOSFET gates from a positive voltage spike?',
        options: [
          'The upper diode forward-biases once the pin exceeds V_DD + 0.7 V, shunting surge current safely into the V_DD clamp rail',
          'They physically melt the copper PCB trace',
          'They invert the chip clock frequency',
        ],
        correctIndex: 0,
        explanation: 'Forward-biasing the I/O-to-V_DD clamp diode caps pin voltage near V_DD + 0.7 V and diverts ESD current away from the gate oxide.',
      },
    ],
  },
  {
    number: 12,
    code: '12',
    id: 'transistors-basic-electronic-circuits',
    title: 'Transistors and Basic Electronic Circuits',
    tagline: 'Using transistors in real circuits: Electronic Switches, Inverters, Common-Emitter / Common-Source Amplifiers, and Pull-Up/Pull-Down loads.',
    estimatedMinutes: 8,
    labKind: 'transistor-switch-amp-lab',
    labTitle: 'Interactive Transistor Switch & Inverter Workbench',
    labPrompt: 'Sweep input control voltage V_IN across Cutoff, Linear Amplifier, and Saturation Switch regions to observe inverted output voltage V_OUT and load current.',
    learningObjectives: [
      'Use a transistor cleanly as an electronic low-side switch driving LEDs, relays, or logic loads',
      'Trace the Voltage Transfer Characteristic (VTC) of a basic transistor Inverter (Common-Source / Common-Emitter)',
      'Understand the role of biasing resistors, pull-up resistors, and small-signal amplification',
    ],
    plainEnglishIntro:
      'A standalone transistor does nothing until you surround it with a circuit! By adding just a single load resistor (or complementary transistor) to a MOSFET or BJT, you unlock the two foundational circuits of all electronics: the Electronic Switch (basis of every digital computer) and the Voltage Amplifier (basis of every radio and sensor).',
    analogyTitle: 'Dimmer Knob vs. Light Switch',
    analogyBody:
      'Push a transistor all the way OFF (Cutoff) or all the way ON (Saturation/Linear), and it acts like a crisp wall light switch wasting almost zero heat. Park it gently right in the steep middle zone, and tiny wiggles on the input create huge amplified swings on the output—like a precision amplifier.',
    coreConcepts: [
      {
        title: 'Transistor as a Low-Side Electronic Switch',
        beginnerExplanation:
          'Wire a load (like an LED + resistor) from V_DD down to the Collector/Drain, with Emitter/Source grounded. Input = 0 V → transistor OFF → load OFF (V_OUT = V_DD). Input = HIGH → transistor ON → pulls V_OUT near 0 V and lights the load!',
        engineeringNote:
          'When fully ON (V_DS ≈ 0 V) or fully OFF (I_D ≈ 0 A), power dissipated inside the switch (P = V·I) is tiny—achieving >95% switching efficiency.',
        realWorldExample:
          'A microcontroller pin outputting just 1 mA can drive an NMOS power MOSFET switching 20 Amps into a drone motor.',
      },
      {
        title: 'The Basic Inverter & Voltage Transfer Curve (VTC)',
        beginnerExplanation:
          'Because turning the bottom transistor ON pulls the output DOWN to 0 V, a single transistor with a top pull-up resistor naturally INVERTS the signal: LOW in gives HIGH out; HIGH in gives LOW out.',
        engineeringNote:
          'Replacing the wasteful pull-up resistor with a PMOS transistor turns this basic resistive-load inverter into the zero-static-power CMOS Inverter!',
        realWorldExample:
          'The steep vertical slope in the middle of an inverter’s VTC provides both digital noise rejection AND high analog voltage gain.',
      },
      {
        title: 'Small-Signal Amplification (Common-Source / Common-Emitter)',
        beginnerExplanation:
          'Bias the input right in the steep middle of the transfer curve using a DC bias network, then add a tiny AC audio/radio wiggle through a coupling capacitor. That tiny input wiggle swings V_OUT dramatically—amplifying the signal by −g_m · R_D!',
        engineeringNote:
          'Common-Source (MOSFET) and Common-Emitter (BJT) provide high voltage gain; Source-Follower / Emitter-Follower provide current buffering (gain ≈ 1, low output impedance).',
        realWorldExample:
          'Every analog IC amplifier (LNA, op-amp input stage, differential pair) is built from biased Common-Source/Emitter stages.',
      },
    ],
    keyFormula: {
      equation: 'V_OUT = V_DD − I_D · R_D    |    Small-Signal Gain:  A_v = −g_m · R_D',
      name: 'Basic Inverter & Amplifier Output Equation',
      meaning: 'As input voltage turns the transistor on harder, I_D rises and pulls V_OUT downward—creating both logic inversion and analog gain.',
      variables: [
        { symbol: 'R_D', meaning: 'Pull-up / Drain load resistance (Ohms)' },
        { symbol: 'g_m', meaning: 'Transconductance (ΔI_D / ΔV_GS)—how strongly input voltage controls current' },
        { symbol: 'A_v', meaning: 'Inverted small-signal voltage gain' },
      ],
    },
    visualSteps: [
      {
        title: 'Input LOW (Cutoff): Output Pulled HIGH',
        narration: 'Transistor acts like an open switch (I_D = 0); pull-up resistor holds V_OUT cleanly at V_DD.',
        takeaway: 'Logic 0 in produces Logic 1 out with zero load current.',
      },
      {
        title: 'Input Mid-Range (Active Transition): High Gain',
        narration: 'Tiny input changes produce large opposite swings in V_OUT—the exact sweet spot for analog amplification.',
        takeaway: 'Analog amplifiers bias right here; digital gates rush through here as fast as possible.',
      },
      {
        title: 'Input HIGH (Switch ON): Output Pulled LOW',
        narration: 'Transistor acts like a closed switch pulling V_OUT down near 0 V, turning on any load wired to V_DD.',
        takeaway: 'Logic 1 in produces Logic 0 out—the birth of digital inversion.',
      },
    ],
    keyTerms: [
      {
        term: 'Pull-Up Resistor',
        simpleMeaning: 'A resistor tied to V_DD that holds an output node cleanly HIGH whenever the pull-down switch is OFF.',
        whereUsed: 'Open-drain I²C buses, button inputs, and basic inverters.',
      },
      {
        term: 'Transconductance (g_m)',
        simpleMeaning: 'How many amps of output current change per volt of input voltage change (ΔI_out / ΔV_in).',
        whereUsed: 'Sizing analog MOSFET/BJT amplifiers for gain and low noise.',
      },
      {
        term: 'Voltage Transfer Curve (VTC)',
        simpleMeaning: 'A graph plotting V_OUT versus V_IN showing Cutoff, high-gain transition, and ON saturation states.',
        whereUsed: 'Measuring CMOS noise margins and amplifier linearity.',
      },
    ],
    quiz: [
      {
        question: 'In a basic low-side NMOS inverter (resistor from V_DD to Drain, Source to GND), what happens to V_OUT when V_IN switches HIGH?',
        options: [
          'The NMOS turns ON and pulls V_OUT down near 0 V (Logic LOW)',
          'V_OUT jumps to 2 × V_DD',
          'V_OUT stays frozen at V_DD',
        ],
        correctIndex: 0,
        explanation: 'Turning the NMOS switch ON connects the output node to Ground through a low resistance, pulling V_OUT LOW.',
      },
      {
        question: 'Why does a transistor dissipate very little heat when operated purely as a digital switch (fully OFF or fully ON)?',
        options: [
          'Power = V × I; when OFF, I ≈ 0, and when fully ON, V ≈ 0—so V × I stays tiny in both states',
          'Digital switches ignore Ohm’s Law',
          'Transistors cool down when current increases',
        ],
        correctIndex: 0,
        explanation: 'Heat peaks only in the middle transition region where both voltage across the transistor and current through it are simultaneously large.',
      },
    ],
  },
  {
    number: 13,
    code: '13',
    id: 'intro-digital-electronics',
    title: 'Introduction to Digital Electronics',
    tagline: 'Why the world went digital: binary voltage thresholds, Noise Margins, signal regeneration, and Analog-to-Digital Conversion.',
    estimatedMinutes: 6,
    labKind: 'analog-to-digital-lab',
    labTitle: 'Digital Noise Margin & Signal Restoration Simulator',
    labPrompt: 'Inject electrical noise onto a digital signal line and see how CMOS voltage thresholds (V_IL / V_IH) regenerate a crisp, noise-free 0 or 1.',
    learningObjectives: [
      'Explain why representing data with just two states (0 and 1) grants extraordinary immunity to real-world noise',
      'Define Logic Thresholds (V_OL, V_OH, V_IL, V_IH) and compute High/Low Noise Margins (NM_H, NM_L)',
      'Trace the complete Analog → ADC → Digital Processing → DAC → Analog real-world chain',
    ],
    plainEnglishIntro:
      'If nature is analog, why do computers, phones, Wi-Fi, and satellites convert everything into streams of 1s and 0s? Because analog signals accumulate tiny scratches and noise every time they are copied or transmitted—whereas digital logic gates actively erase noise at every single step, letting billions of circuits compute with zero error!',
    analogyTitle: 'Photocopying a Painting vs. Retyping Text',
    analogyBody:
      'Photocopy a photograph 100 times and it turns into blurry mud (analog noise accumulation). Retype a clear text message 100 times—even if a page has coffee smudges, you still read every letter cleanly and type a crisp fresh copy (digital regeneration)!',
    coreConcepts: [
      {
        title: 'Binary Logic Levels & Forbidden Zone',
        beginnerExplanation:
          'In a 1.0 V digital chip, any input below ~0.3 V (V_IL) is guaranteed to read as Logic 0, and any input above ~0.7 V (V_IH) reads as Logic 1. Voltages stuck in the middle forbidden band are avoided except during fast switching edges.',
        engineeringNote:
          'Noise Margins quantify safety buffer: NM_H = V_OH − V_IH and NM_L = V_IL − V_OL. CMOS gates deliver near-ideal rail-to-rail outputs (V_OH ≈ V_DD, V_OL ≈ 0 V).',
        realWorldExample:
          'Even if crosstalk adds 180 mV of noise onto a 1.0 V wire carrying a Logic 1, the receiving CMOS inverter still restores a spotless 1.00 V output!',
      },
      {
        title: 'Digital Signal Regeneration Across Billions of Gates',
        beginnerExplanation:
          'Every CMOS logic gate acts as a fresh repeater powered by clean V_DD and GND. Small timing or voltage blemishes are wiped away rather than magnified down a chain of 50 logic gates.',
        engineeringNote:
          'Regenerative transfer curves require maximum slope |dV_out / dV_in| > 1 in the transition region.',
        realWorldExample:
          'Data can travel across 10,000 km of submarine fiber and through 50 network switches without a single bit error.',
      },
      {
        title: 'Sampling & Quantization (ADC / DAC)',
        beginnerExplanation:
          'To bring real-world audio or video into a digital chip, an ADC slices time into snapshots (Sampling, obeying Nyquist f_s ≥ 2·f_max) and rounds each height to the nearest binary number (Quantization, e.g., 16-bit audio = 65,536 levels).',
        engineeringNote:
          'Every extra bit of ADC resolution adds ~6.02 dB of dynamic range (SNR ≈ 6.02·N + 1.76 dB).',
        realWorldExample:
          'CD audio samples at 44.1 kHz (>2 × 20 kHz human hearing limit) with 16-bit resolution.',
      },
    ],
    keyFormula: {
      equation: 'NM_H = V_OH − V_IH    |    NM_L = V_IL − V_OL    |    f_sample ≥ 2 · f_max',
      name: 'Digital Noise Margin & Nyquist Sampling Law',
      meaning: 'Noise margins guarantee error-free logic transfer; Nyquist guarantees lossless time sampling of analog waveforms.',
      variables: [
        { symbol: 'NM_H, NM_L', meaning: 'Maximum noise voltage a wire can tolerate without flipping a 1 or 0' },
        { symbol: 'V_IH, V_IL', meaning: 'Input threshold voltages recognized as valid HIGH or LOW' },
        { symbol: 'f_sample', meaning: 'ADC sampling frequency (must exceed twice the highest signal frequency)' },
      ],
    },
    visualSteps: [
      {
        title: 'Noisy Wire Enters Digital Receiver',
        narration: 'Crosstalk and power ripple disturb a clean digital 1 (1.0 V) down to 0.82 V along a long wire.',
        takeaway: 'Real wires are never perfectly noise-free.',
      },
      {
        title: 'Threshold Comparison Inside Noise Margin',
        narration: 'Because 0.82 V still sits safely above V_IH (0.70 V), the receiver recognizes it unambiguously as Logic 1.',
        takeaway: 'Wide noise margins make nanometer chips reliable despite millions of neighboring wires.',
      },
      {
        title: 'Crisp Rail-to-Rail Regeneration',
        narration: 'The CMOS gate outputs a brand-new spotless 1.00 V (or 0.00 V) signal—completely erasing upstream noise.',
        takeaway: 'Noise immunity + programmability is why digital logic powers the modern world.',
      },
    ],
    keyTerms: [
      {
        term: 'Noise Margin (NM)',
        simpleMeaning: 'The maximum unwanted voltage disturbance a digital signal can suffer without causing a logic error.',
        whereUsed: 'CMOS gate characterization, I/O standards (LVCMOS, LVDS), and signal integrity.',
      },
      {
        term: 'ADC / DAC',
        simpleMeaning: 'Analog-to-Digital Converter (turns continuous voltage into binary numbers) and Digital-to-Analog Converter (reverse).',
        whereUsed: 'Smartphones, cameras, audio codecs, radar, and 5G transceivers.',
      },
      {
        term: 'Nyquist Theorem',
        simpleMeaning: 'Sampling an analog signal at least twice as fast as its highest frequency preserves all information without aliasing.',
        whereUsed: 'Digital signal processing (DSP), audio recording, and oscilloscopes.',
      },
    ],
    quiz: [
      {
        question: 'If a 1.0 V logic family has V_OH = 0.95 V and V_IH = 0.65 V, what is its High Noise Margin (NM_H)?',
        options: ['0.30 V (300 mV)', '1.60 V', '0.05 V'],
        correctIndex: 0,
        explanation: 'NM_H = V_OH − V_IH = 0.95 V − 0.65 V = 0.30 V of safe noise tolerance.',
      },
      {
        question: 'According to the Nyquist sampling theorem, what minimum sampling rate is required to digitize an analog signal containing frequencies up to 20 kHz?',
        options: ['At least 40 kHz', '10 kHz', 'Exactly 20 kHz minus 5 kHz'],
        correctIndex: 0,
        explanation: 'Sampling rate must be at least 2 × f_max = 40 kHz to prevent aliasing distortion.',
      },
    ],
  },
  {
    number: 14,
    code: '14',
    id: 'number-systems-binary-arithmetic',
    title: 'Number Systems and Binary Arithmetic',
    tagline: 'Counting in Binary (base 2) and Hexadecimal (base 16), binary addition, Two’s Complement negative numbers, and overflow detection.',
    estimatedMinutes: 7,
    labKind: 'number-systems-lab',
    labTitle: 'Interactive 8-Bit Binary, Hex & Two’s Complement Converter',
    labPrompt: 'Click individual bits (b7 down to b0) to toggle 0/1 and watch Unsigned Decimal, Signed Two’s Complement, and Hexadecimal update instantaneously.',
    learningObjectives: [
      'Convert fluently between Decimal (base 10), Binary (base 2), and Hexadecimal (base 16)',
      'Perform binary addition with carries and represent negative numbers using Two’s Complement',
      'Spot signed vs. unsigned arithmetic overflow—a classic hardware verification bug',
    ],
    plainEnglishIntro:
      'Because digital circuits only recognize ON (1) and OFF (0), every number, letter, pixel color, and AI weight inside a chip is stored in Binary (Base 2). And because writing 64 ones and zeros by hand is painful, engineers group every 4 bits into a single Hexadecimal digit (0–9, A–F) that you will see everywhere in Verilog, memory maps, and debuggers.',
    analogyTitle: 'Power-of-Two Coins',
    analogyBody:
      'Think of an 8-bit binary number as holding eight coins worth 128, 64, 32, 16, 8, 4, 2, and 1. Flip any coin face-up (1) to include it, or face-down (0) to skip it—every integer from 0 to 255 has one unique combination!',
    coreConcepts: [
      {
        title: 'Binary (Base 2) & Hexadecimal (Base 16) Shorthand',
        beginnerExplanation:
          'Each binary bit represents a power of 2 (1, 2, 4, 8, 16…). Since 2⁴ = 16, every 4-bit chunk ("nibble") maps cleanly onto one Hex digit (0–9, A=10 … F=15). For example, 1010_1111₂ = 0xAF instantly!',
        engineeringNote:
          'In Verilog/SystemVerilog, engineers write sized literals explicitly: 8\'b1010_1111, 8\'hAF, or 8\'d175 so hardware bit-width is never ambiguous.',
        realWorldExample:
          'Memory addresses (0xFFFF_0000), RGB web colors (#F59E0B), and CPU machine instructions are universally read in Hex.',
      },
      {
        title: 'Two’s Complement: Negative Numbers Without Separate Subtractors',
        beginnerExplanation:
          'To store negative numbers cleanly in N bits, hardware uses Two’s Complement: invert every bit and add 1! The leftmost bit (MSB) carries negative weight (−2^(N−1)), giving 8-bit signed range −128 to +127.',
        engineeringNote:
          'The genius of Two’s Complement: A − B is computed as A + (~B + 1) using the EXACT SAME adder hardware with zero special cases for negative zero!',
        realWorldExample:
          'Every CPU ALU and DSP multiply-accumulate (MAC) unit executes signed subtraction via Two’s Complement addition.',
      },
      {
        title: 'Unsigned Carry vs. Signed Overflow',
        beginnerExplanation:
          'With fixed bit-widths (like 8 bits), adding two large numbers can exceed the container. For unsigned numbers (0..255), a carry-out from bit 7 signals overflow. For signed Two’s Complement (−128..+127), overflow happens when two positives sum to a negative (or two negatives sum to a positive)!',
        engineeringNote:
          'Hardware detects Two’s Complement overflow in a single XOR gate: Overflow = Carry_in(MSB) XOR Carry_out(MSB).',
        realWorldExample:
          'Unchecked arithmetic overflow famously caused the Ariane 5 rocket failure—making overflow flags essential in CPU status registers.',
      },
    ],
    keyFormula: {
      equation: '−X = (~X) + 1   (Two\'s Complement)   |   8-bit Signed: −128 to +127',
      name: "Two's Complement Negation Rule",
      meaning: 'Flip all bits and add 1 to negate any binary integer—allowing one adder circuit to perform both addition and subtraction.',
      variables: [
        { symbol: 'MSB', meaning: 'Most Significant Bit (leftmost bit; sign bit = 1 for negative in 2’s complement)' },
        { symbol: 'LSB', meaning: 'Least Significant Bit (rightmost bit, weight = 2⁰ = 1)' },
        { symbol: 'Nibble', meaning: '4 bits = exactly 1 Hexadecimal character (0 to F)' },
      ],
    },
    visualSteps: [
      {
        title: 'Positional Powers of Two',
        narration: 'Each bit position doubles in weight from right to left (1, 2, 4, 8, 16, 32, 64, 128).',
        takeaway: 'N bits represent 2^N unique binary patterns.',
      },
      {
        title: '4-Bit Nibble Grouping into Hex',
        narration: 'Split any long binary bus into 4-bit groups and read each group directly as 0–F hexadecimal.',
        takeaway: 'Hex makes 32-bit and 64-bit hardware buses effortless to inspect.',
      },
      {
        title: 'Two’s Complement Unified Add/Subtract',
        narration: 'Giving the MSB negative weight (−128 in 8-bit) lets the exact same binary adder handle positive and negative arithmetic seamlessly.',
        takeaway: 'Every digital ALU relies on Two’s Complement.',
      },
    ],
    keyTerms: [
      {
        term: 'Hexadecimal (Base 16)',
        simpleMeaning: 'Compact base-16 notation (0–9, A–F) where every single digit represents exactly 4 binary bits.',
        whereUsed: 'Verilog code, CPU registers, memory maps, and waveform viewers.',
      },
      {
        term: "Two's Complement",
        simpleMeaning: 'The universal binary encoding for signed integers where negation is bitwise NOT plus 1.',
        whereUsed: 'All CPU ALUs, DSPs, GPUs, and fixed-point AI hardware.',
      },
      {
        term: 'Arithmetic Overflow',
        simpleMeaning: 'An error occurring when an arithmetic result exceeds the representable range of its fixed hardware bit-width.',
        whereUsed: 'CPU condition flags, saturation arithmetic in audio/AI, and RTL verification.',
      },
    ],
    quiz: [
      {
        question: 'What is the Hexadecimal representation of the 8-bit binary number 1101_0110₂?',
        options: ['0xD6', '0xC5', '0xB6'],
        correctIndex: 0,
        explanation: '1101₂ = 8+4+1 = 13 (D in hex), and 0110₂ = 4+2 = 6 → 0xD6.',
      },
      {
        question: 'In 8-bit Two’s Complement, what is the binary representation of −5?',
        options: ['1111_1011₂', '1000_0101₂', '0000_0101₂'],
        correctIndex: 0,
        explanation: '+5 = 0000_0101 → invert bits = 1111_1010 → add 1 = 1111_1011₂ (check: −128+64+32+16+8+2+1 = −5).',
      },
    ],
  },
];
