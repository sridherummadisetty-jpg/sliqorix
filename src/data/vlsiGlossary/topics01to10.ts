import type { VlsiGlossaryTopic } from './types.ts';

export const GLOSSARY_TOPICS_01_TO_10: VlsiGlossaryTopic[] = [
  {
    id: 'intro-vlsi-glossary-standards',
    code: '01',
    number: 1,
    sectionId: 'intro-technical-references',
    title: 'Introduction to VLSI Glossary, Standards and Technical Resources',
    tagline: 'Why shared engineering terminology and formal standards make billion-transistor tape-outs possible',
    estimatedMinutes: 8,
    plainEnglishIntro:
      'Modern SoCs are engineered by hundreds of specialists across architecture, RTL, verification, synthesis, physical design, foundry process engineering, and packaging. A shared glossary and strict industry standards ensure that when an RTL engineer writes an SDC timing constraint or a foundry delivers a PDK design rule manual, every tool and team interprets every symbol identically.',
    analogyTitle: 'Air Traffic Control Phraseology',
    analogyBody:
      'Pilots and controllers worldwide rely on standardized ICAO phraseology so critical commands are never misread under pressure. VLSI standards and glossaries play the exact same role across global fabless teams, EDA tools, and foundries.',
    keyTakeaways: [
      'Recognize how IEEE, Accellera, JEDEC, and Arm standards prevent vendor lock-in across EDA flows',
      'Distinguish normative specification language ("shall") from informative engineering guidance ("may")',
      'Use glossaries and reference manuals as active debugging tools rather than passive reading lists',
    ],
    toolKind: 'glossary-explorer',
    toolTitle: 'Reference Glossary & Recall Explorer',
    toolDescription:
      'Filter, bookmark, and self-test foundational VLSI reference terms using instant flashcard recall mode.',
    primaryStandards: [
      'IEEE 1800 SystemVerilog LRM',
      'IEEE 1801 Unified Power Format (UPF)',
      'JEDEC JESD Semiconductor Standards',
    ],
    referencedArtifacts: [
      'Language Reference Manuals (LRMs)',
      'Foundry Process Design Kits (PDKs)',
      'EDA Tool User & Reference Guides',
    ],
    commonConfusions: [
      'Confusing vendor-specific tool flags with portable IEEE standard syntax',
      'Treating informal blog summaries as authoritative over official LRMs or foundry DRMs',
      'Ignoring version revisions (e.g., IEEE 1800-2017 vs IEEE 1800-2023)',
    ],
    cheatSheetLabel: 'Reference Hierarchy',
    cheatSheetTitle: 'Authoritative Hierarchy of VLSI Technical Documentation',
    cheatSheetContent: `# Authoritative Lookup Order During Silicon Debugging
1. Foundry DRM / PDK Release Notes  -> Ground truth for DRC, LVS, SPICE models, EM limits
2. Official IEEE / Accellera LRM    -> Ground truth for SV, UVM, UPF, SDC, Liberty syntax
3. IP Vendor Datasheet & TRM        -> Ground truth for register maps, reset values, timing
4. EDA Tool Man Pages / SolvNet     -> Ground truth for command switches & solver behavior
5. Application Notes & IEEE Papers  -> Methodologies, tradeoffs, and architecture insights`,
    flowStages: [
      { label: 'Standards Body', sub: 'IEEE / Accellera / JEDEC' },
      { label: 'Foundry PDK', sub: 'DRM · Models · Tech LEF' },
      { label: 'EDA Tooling', sub: 'Parsers · Engines · Reports' },
      { label: 'Chip Team', sub: 'Shared Spec & Sign-Off' },
    ],
    glossaryEntries: [
      {
        term: 'LRM',
        fullName: 'Language Reference Manual',
        definition: 'The authoritative formal specification defining syntax, semantics, and scheduling rules of an HDL or standard.',
        context: 'IEEE 1800 LRM resolves simulator ambiguities between VCS, Xcelium, and Questa.',
      },
      {
        term: 'PDK',
        fullName: 'Process Design Kit',
        definition: 'Foundry-delivered bundle of SPICE models, DRC/LVS decks, tech files, and standard-cell views for a specific process node.',
        context: 'Matched strictly to a target foundry node such as TSMC N3E or Samsung SF4.',
      },
      {
        term: 'DRM',
        fullName: 'Design Rule Manual',
        definition: 'Foundry document specifying minimum widths, spacings, enclosures, and density limits required for manufacturable layouts.',
        context: 'Encoded into Calibre or ICV sign-off rule decks.',
      },
      {
        term: 'Normative',
        fullName: 'Normative Standard Clause',
        definition: 'Binding requirements in a technical standard that an implementation must satisfy to claim compliance.',
        context: 'Contrasted with informative annexes that provide examples only.',
      },
      {
        term: 'TRM',
        fullName: 'Technical Reference Manual',
        definition: 'Comprehensive hardware document detailing programmer models, CSR bitfields, timing diagrams, and block interfaces.',
        context: 'Used by firmware, DV, and SoC integration engineers.',
      },
      {
        term: 'Errata',
        fullName: 'Silicon Errata Document',
        definition: 'Published catalog of confirmed post-silicon hardware bugs, root causes, and software or board-level workarounds.',
        context: 'Updated across A0, B0, and C0 silicon steppings.',
      },
      {
        term: 'ECO',
        fullName: 'Engineering Change Order',
        definition: 'Targeted late-stage netlist or metal-mask modification applied after synthesis or place-and-route without full re-spin.',
        context: 'Includes functional ECOs (bug fixes) and timing ECOs (buffer/sizing tweaks).',
      },
      {
        term: 'Sign-Off',
        fullName: 'Tape-Out Sign-Off',
        definition: 'Final verification milestone certifying that STA, DRC, LVS, IR drop, EM, and formal checks meet foundry waiver-free criteria.',
        context: 'Required before releasing GDSII/OASIS masks to the wafer fab.',
      },
    ],
    highlights: [
      {
        title: 'Normative vs. Informative Specs',
        explanation: 'Standards distinguish mandatory clauses ("shall") from recommendations ("should") and examples ("note").',
        practicalUse: 'Check normative clauses when filing an EDA simulator bug or verifying protocol compliance.',
        pitfallToAvoid: 'Assuming example snippets in an annex cover every legal edge case.',
      },
      {
        title: 'Single Source of Truth',
        explanation: 'Machine-readable references like IP-XACT XML or SystemRDL generate RTL, UVM register models, and PDF manuals simultaneously.',
        practicalUse: 'Eliminates manual drift between register specifications and verification environments.',
        pitfallToAvoid: 'Editing generated headers or documentation manually instead of updating the source spec.',
      },
      {
        title: 'Version & Stepping Traceability',
        explanation: 'Every PDK, library characterization corner, and IP release carries an exact semantic version and checksum.',
        practicalUse: 'Record exact tool and PDK versions in sign-off checklists for reproducible tape-outs.',
        pitfallToAvoid: 'Mixing Liberty `.lib` files from one PDK drop with RC extraction tech files from another.',
      },
    ],
    quickCheck: {
      question: 'Which document serves as the authoritative ground truth for minimum metal spacing and via enclosure limits at a wafer foundry?',
      options: [
        'IEEE 1800 Language Reference Manual',
        'Foundry Design Rule Manual (DRM)',
        'Universal Verification Methodology User Guide',
        'AMBA AXI4 Protocol Specification',
      ],
      correctIndex: 1,
      explanation: 'The Foundry Design Rule Manual (DRM) defines the exact geometric, electrical, and density rules required for manufacturability on a given process node.',
    },
  },
  {
    id: 'semiconductor-industry-terminology',
    code: '02',
    number: 2,
    sectionId: 'intro-technical-references',
    title: 'Understanding Semiconductor Industry Terminology and Engineering Vocabulary',
    tagline: 'Business models, silicon milestones, and wafer-to-system vocabulary used across chip companies',
    estimatedMinutes: 8,
    plainEnglishIntro:
      'Semiconductor organizations communicate using specialized lifecycle and supply-chain terms such as fabless, pure-play foundry, OSAT, tape-out, bring-up, stepping, and PPA. Knowing this vocabulary bridges the gap between design desks, wafer fabs, packaging houses, and product engineering teams.',
    analogyTitle: 'Publishing a Book vs. Printing Press',
    analogyBody:
      'A fabless chip company is like a publisher writing and verifying the manuscript (RTL-to-GDSII), a pure-play foundry is the ultra-precision printing press (wafer fab), and an OSAT is the bindery that cuts, packages, and tests every finished copy.',
    keyTakeaways: [
      'Differentiate IDM, Fabless, Pure-Play Foundry, IP Vendor, EDA Vendor, and OSAT roles',
      'Track silicon milestones from Architecture Freeze and RTL Freeze to Tape-Out, First Silicon, and PRQ',
      'Interpret PPA (Power, Performance, Area) and NRE (Non-Recurring Engineering) tradeoffs accurately',
    ],
    toolKind: 'glossary-explorer',
    toolTitle: 'Industry Vocabulary & Milestone Explorer',
    toolDescription:
      'Search and self-test core business, lifecycle, and supply-chain terms used in semiconductor engineering reviews.',
    primaryStandards: [
      'SEMI Manufacturing & Wafer Standards',
      'AEC-Q100 Automotive Qualification',
      'ISO 26262 Functional Safety',
    ],
    referencedArtifacts: [
      'Product Requirements Document (PRD)',
      'Tape-Out Readiness Review (TORR)',
      'Production Release Qualification (PRQ) Report',
    ],
    commonConfusions: [
      'Equating process node marketing names (e.g., 3nm) directly with physical gate length',
      'Confusing wafer yield (good dies per wafer) with final test yield after packaging',
      'Mixing up A0 engineering samples with production-qualified silicon',
    ],
    cheatSheetLabel: 'Silicon Milestones',
    cheatSheetTitle: 'Standard SoC Program Lifecycle Milestones',
    cheatSheetContent: `# Typical Semiconductor Program Milestones
M0  Concept & Architecture Spec  -> PPA targets, die size estimate, BOM & NRE approval
M1  RTL Freeze (Feature Freeze)  -> All functional features coded; DV coverage ramp begins
M2  Netlist Freeze               -> Synthesized, DFT-inserted, formal-equivalent netlist
M3  Tape-Out (GDSII / OASIS)     -> Sign-off complete; mask data released to foundry
M4  First Silicon / Bring-Up     -> Packaged A0 samples powered on lab evaluation boards
M5  ES / CS / PRQ                -> Engineering Sample -> Customer Sample -> Mass Production`,
    flowStages: [
      { label: 'Fabless / IDM', sub: 'Arch · RTL · Physical' },
      { label: 'Mask Shop', sub: 'EUV / DUV Reticles' },
      { label: 'Wafer Foundry', sub: 'FEOL · BEOL Fabrication' },
      { label: 'OSAT & ATE', sub: 'Package · Test · PRQ' },
    ],
    glossaryEntries: [
      {
        term: 'Fabless',
        fullName: 'Fabless Semiconductor Company',
        definition: 'Company that designs and markets chips while outsourcing wafer fabrication and packaging to external foundries and OSATs.',
        context: 'Examples include NVIDIA, AMD, Qualcomm, Apple Silicon, and Broadcom.',
      },
      {
        term: 'IDM',
        fullName: 'Integrated Device Manufacturer',
        definition: 'Company that both designs semiconductor products and owns/operates its own wafer fabrication facilities.',
        context: 'Examples include Intel, Samsung Electronics, Texas Instruments, and Micron.',
      },
      {
        term: 'OSAT',
        fullName: 'Outsourced Semiconductor Assembly and Test',
        definition: 'Specialized vendor handling wafer dicing, die attach, wirebonding or flip-chip bumping, molding, and final ATE test.',
        context: 'Examples include ASE, Amkor, and JCET.',
      },
      {
        term: 'Tape-Out',
        fullName: 'Final Mask Data Release',
        definition: 'Historical term (from magnetic tapes) marking the delivery of signed-off GDSII/OASIS layout files to the foundry mask shop.',
        context: 'Triggers multimillion-dollar reticle manufacturing and wafer lot starts.',
      },
      {
        term: 'Stepping',
        fullName: 'Silicon Revision (A0, A1, B0)',
        definition: 'Revision identifier for silicon masks; letter changes (A->B) indicate all-layer re-spin, number changes (A0->A1) indicate metal-only ECO.',
        context: 'Metal-only steppings save mask cost and cycle time compared to base-layer spins.',
      },
      {
        term: 'PPA',
        fullName: 'Power, Performance, and Area',
        definition: 'The three interdependent optimization axes governing every architectural, RTL, synthesis, and physical design decision.',
        context: 'Improving Fmax often increases dynamic power and standard-cell area.',
      },
      {
        term: 'NRE',
        fullName: 'Non-Recurring Engineering Cost',
        definition: 'One-time upfront R&D, IP licensing, EDA tooling, and photomask expenses required to bring a chip to first silicon.',
        context: 'Amortized across total production volume alongside per-unit wafer and package COGS.',
      },
      {
        term: 'MPW',
        fullName: 'Multi-Project Wafer (Shuttle)',
        definition: 'Cost-sharing foundry service that packs designs from multiple teams onto a single reticle set for prototyping.',
        context: 'Ideal for startups, universities, and test-chip validation before full-mask tape-out.',
      },
    ],
    highlights: [
      {
        title: 'Base-Layer vs. Metal-Only Stepping',
        explanation: 'A base-layer spin (A0 to B0) remakes transistor masks and takes months; a metal-only spin (A0 to A1) rewires spare cells using upper metal layers only.',
        practicalUse: 'Designers sprinkle spare logic cells during PnR specifically to enable cheap metal-only ECOs.',
        pitfallToAvoid: 'Forgetting spare flops or muxes during floorplanning, forcing an expensive all-layer re-spin.',
      },
      {
        title: 'Foundry Node Naming Reality',
        explanation: 'Modern names like 5nm or 2nm represent generational density, power, and speed scaling metrics rather than a literal physical gate length.',
        practicalUse: 'Compare nodes using contacted poly pitch (CPP), minimum metal pitch (MMP), and SRAM bitcell area.',
        pitfallToAvoid: 'Assuming a "3nm" transistor literally has a 3-nanometer channel length.',
      },
      {
        title: 'Bring-Up to Qualification',
        explanation: 'First silicon bring-up verifies power rails, clocks, JTAG scan, and firmware boot before high-temperature operating life (HTOL) reliability tests.',
        practicalUse: 'Prepare bring-up checklists and JTAG debug scripts months before silicon returns from the fab.',
        pitfallToAvoid: 'Treating functional simulation pass as sufficient without voltage/temperature shmoo margin testing.',
      },
    ],
    quickCheck: {
      question: 'In semiconductor silicon stepping nomenclature, what does moving from revision A0 to A1 typically signify?',
      options: [
        'A completely new process technology node',
        'A metal-only ECO mask revision reusing existing base transistor wafers',
        'Moving from RTL simulation to formal verification',
        'Switching from a foundry to an OSAT',
      ],
      correctIndex: 1,
      explanation: 'Numeric increments (A0 to A1) denote metal-layer-only revisions using pre-fabricated base wafers and spare cells, whereas letter increments (A0 to B0) indicate an all-layer base mask re-spin.',
    },
  },
  {
    id: 'vlsi-acronyms-abbreviations-symbols',
    code: '03',
    number: 3,
    sectionId: 'intro-technical-references',
    title: 'Understanding VLSI Acronyms, Abbreviations and Technical Symbols',
    tagline: 'Decode dense chip acronyms, SI engineering prefixes, and Greek electrical symbols without hesitation',
    estimatedMinutes: 9,
    plainEnglishIntro:
      'A single timing or power report can pack dozens of acronyms and Greek symbols into ten lines: WNS, TNS, OCV, POCV, PVT, Vth, Cox, μn, λ, fF, ps, and mW/MHz. Mastering prefix magnitudes (10^-15 to 10^12) and standard symbol conventions eliminates unit-conversion errors in timing, capacitance, and power calculations.',
    analogyTitle: 'Musical Notation for Silicon',
    analogyBody:
      'Just as musicians instantly translate clefs, tempo markings, and dynamics into sound, VLSI engineers read ps, fF, Vth, and WNS directly as physical timing slack and switching energy.',
    keyTakeaways: [
      'Convert rapidly between femto (10^-15), pico (10^-12), nano (10^-9), micro (10^-6), mega (10^6), and giga (10^9)',
      'Decode critical acronyms across Front-End (RTL, UVM, SVA, CDC), Back-End (STA, CTS, DRC, LVS), and Fab (EUV, CMP)',
      'Recognize electrical and device symbols (VDD, VSS, Vth, Ids, gm, μ, εox, τ, ΔV) in equations and datasheets',
    ],
    toolKind: 'acronym-decoder',
    toolTitle: 'Interactive SI Unit Converter & Acronym Decoder',
    toolDescription:
      'Convert real VLSI capacitance, timing, frequency, and geometry units live while decoding key industry acronyms and symbols.',
    primaryStandards: [
      'IEEE/ASTM SI 10 Metric Practice Standard',
      'IEC 60027 Letter Symbols for Electrical Technology',
      'JEDEC JESD88 Dictionary of Terms for Solid-State Technology',
    ],
    referencedArtifacts: [
      'STA Timing Summary Reports (WNS / TNS)',
      'Liberty `.lib` Unit Header Declarations',
      'SPICE Netlist Scaling Suffixes (f, p, n, u, m, k, meg)',
    ],
    commonConfusions: [
      'SPICE syntax treats "m" or "M" as milli (10^-3), NOT mega — mega must be written as "meg"!',
      'Confusing uppercase MHz (10^6 Hz) with lowercase mHz (10^-3 Hz) or Mb (megabits) with MB (megabytes)',
      'Mixing up Vdd (drain supply voltage) with Vds (drain-to-source voltage drop)',
    ],
    cheatSheetLabel: 'Units & Symbols',
    cheatSheetTitle: 'Essential VLSI SI Prefixes & Greek Physics Symbols',
    cheatSheetContent: `# Critical SI Prefixes in VLSI Calculations
f (femto) = 10^-15  -> Gate/wire capacitance (fF), switching energy (fJ)
p (pico)  = 10^-12  -> Gate delay & clock skew (ps), load capacitance (pF)
n (nano)  = 10^-9   -> Clock period (ns), transistor geometry (nm), leakage (nA)
u (micro) = 10^-6   -> Cell/block dimensions (um), quiescent current (uA)
m (milli) = 10^-3   -> Supply voltage drop (mV), block power (mW)
M (mega)  = 10^6    -> Clock frequency (MHz)  [SPICE uses "meg", NOT "M"!]
G (giga)  = 10^9    -> High-speed CPU/SerDes frequency (GHz)

# Common Greek Symbols
mu (μ)  : Carrier mobility (cm^2/V·s)      |  eps (ε) : Permittivity (F/cm)
tau (τ) : RC time constant (R·C, seconds)  |  Phi (Φ) : Work function / potential (V)
lam (λ) : Channel-length modulation (1/V)  |  sig (σ) : Statistical std deviation (3σ)`,
    flowStages: [
      { label: 'SI Prefixes', sub: 'fF · ps · nm · GHz' },
      { label: 'Device Symbols', sub: 'Vth · Cox · gm · τ' },
      { label: 'EDA Acronyms', sub: 'WNS · TNS · UPF · SVA' },
      { label: 'Sign-Off Metrics', sub: 'mW/GHz · ps · % Yield' },
    ],
    glossaryEntries: [
      {
        term: 'WNS / TNS',
        fullName: 'Worst Negative Slack / Total Negative Slack',
        definition: 'WNS is the single worst timing violation across all paths; TNS is the sum of all negative slacks across failing endpoints.',
        context: 'Both WNS and TNS must reach 0.000 ns at sign-off corners.',
      },
      {
        term: 'PVT',
        fullName: 'Process, Voltage, and Temperature',
        definition: 'The three environmental and manufacturing variables defining timing corners (e.g., SS_0p72V_125C vs FF_0p88V_m40C).',
        context: 'Setup is usually worst at slow/low-V, while hold is worst at fast/high-V.',
      },
      {
        term: 'OCV / POCV',
        fullName: 'On-Chip Variation / Parametric OCV',
        definition: 'Methods modeling random transistor delay variations across a single die using either flat derates (OCV) or statistical sigma tables (POCV).',
        context: 'POCV reduces unnecessary pessimism on deep-submicron timing paths.',
      },
      {
        term: 'Vth',
        fullName: 'Threshold Voltage',
        definition: 'Minimum gate-to-source voltage needed to create a conducting inversion channel between source and drain.',
        context: 'Libraries offer ULVT, LVT, SVT, and HVT flavors trading speed against leakage.',
      },
      {
        term: 'τ (Tau)',
        fullName: 'RC Time Constant (R × C)',
        definition: 'Time required for a first-order RC network to charge to 63.2% of its final voltage step; 50% propagation delay ≈ 0.69·RC.',
        context: 'Fundamental metric for interconnect Elmore delay estimation.',
      },
      {
        term: 'MTBF',
        fullName: 'Mean Time Between Failures',
        definition: 'Statistical average operating duration between unresolved metastability failures in clock-domain synchronizers.',
        context: 'Must span thousands of years per chip across high-volume shipments.',
      },
      {
        term: 'Fmax',
        fullName: 'Maximum Operating Frequency',
        definition: 'Highest clock frequency at which all setup-constrained paths meet timing at a specified voltage and temperature.',
        context: 'Fmax = 1 / (T_clk_to_q + T_comb + T_setup - T_skew + T_jitter).',
      },
      {
        term: 'IDDQ',
        fullName: 'Quiescent Supply Current',
        definition: 'Steady-state static leakage current drawn from VDD when all CMOS switching activity has settled.',
        context: 'Elevated IDDQ on ATE testers catches subtle bridging and gate-oxide shorts.',
      },
    ],
    highlights: [
      {
        title: 'The SPICE "M" Unit Trap',
        explanation: 'Classic SPICE netlists are case-insensitive, so `1M` means 1 milli (0.001), whereas 1 megaohm must be written `1meg`.',
        practicalUse: 'Always inspect capacitor and resistor suffixes in extracted DSPF/SPEF and SPICE decks.',
        pitfallToAvoid: 'Writing `R1 in out 1M` expecting 1 megaohm and accidentally simulating a 1-milliohm short.',
      },
      {
        title: 'Consistent Units Across EDA Files',
        explanation: 'One Liberty library may specify time in `1ns` and capacitance in `1pF`, while another uses `1ps` and `1fF`.',
        practicalUse: 'Check `time_unit` and `capacitive_load_unit` headers before comparing raw numbers across scripts.',
        pitfallToAvoid: 'Hardcoding `0.5` in an SDC constraint without verifying whether the library time unit is ns or ps.',
      },
      {
        title: 'Dimensional Sanity Checks',
        explanation: 'Verify equations by units: `1 kΩ × 1 fF = 1 ps`, and `1 pF × (1 V)^2 × 1 GHz = 1 mW`.',
        practicalUse: 'Instant back-of-the-envelope verification of simulator power and RC delay outputs.',
        pitfallToAvoid: 'Accepting a 1000× off power report caused by a mismatched capacitance unit scale.',
      },
    ],
    quickCheck: {
      question: 'Using standard VLSI dimensional analysis, what is the RC time constant τ of a 2 kΩ interconnect wire driving a 5 fF gate capacitance?',
      options: ['10 ns', '10 ps', '10 fs', '2.5 ps'],
      correctIndex: 1,
      explanation: 'τ = R × C = (2 × 10^3 Ω) × (5 × 10^-15 F) = 10 × 10^-12 s = 10 ps. Remembering 1 kΩ × 1 fF = 1 ps speeds up mental timing checks.',
    },
  },
  {
    id: 'technical-docs-specs-datasheets',
    code: '04',
    number: 4,
    sectionId: 'intro-technical-references',
    title: 'Understanding Technical Documentation, Specifications and Datasheets',
    tagline: 'How to read Absolute Maximum Ratings, DC/AC timing tables, pinouts, and thermal specs like a pro',
    estimatedMinutes: 10,
    plainEnglishIntro:
      'Every IC ships with a structured hierarchy of technical documentation: an Architecture Spec for designers, a Datasheet for electrical integration, a Technical Reference Manual (TRM) for software/register programming, Application Notes for design recipes, and Errata for known silicon caveats. Knowing how to extract Min/Typ/Max timing and voltage margins prevents board bring-up failures.',
    analogyTitle: 'Aircraft Flight Manual Operating Envelope',
    analogyBody:
      'A datasheet separates Recommended Operating Conditions (safe cruising altitude and speed) from Absolute Maximum Ratings (structural stress limits where permanent silicon damage occurs).',
    keyTakeaways: [
      'Distinguish Absolute Maximum Ratings from Recommended Operating Conditions',
      'Read DC characteristics (VIH, VIL, VOH, VOL, IOH, IOL) and AC switching waveforms (tsu, th, tpd, tr/tf)',
      'Calculate junction temperature Tj = Ta + (Pd × ΘJA) from package thermal resistance tables',
    ],
    toolKind: 'datasheet-inspector',
    toolTitle: 'Interactive Silicon Datasheet & Corner Margin Inspector',
    toolDescription:
      'Adjust supply voltage, ambient temperature, and switching load to verify DC noise margins, AC timing, and thermal junction limits against a realistic SoC datasheet.',
    primaryStandards: [
      'JEDEC JESD51 Thermal Measurement Standards',
      'IEEE 1685 IP-XACT Metadata Standard',
      'Accellera SystemRDL Register Description Language',
    ],
    referencedArtifacts: [
      'IC Electrical Datasheet (PDF)',
      'IBIS I/O Buffer Signal Integrity Model',
      'BSDL Boundary Scan Description File',
    ],
    commonConfusions: [
      'Designing continuously at Absolute Maximum Ratings instead of Recommended Operating Conditions',
      'Confusing Typical (25°C, nominal VDD) numbers with guaranteed Min/Max production limits',
      'Overlooking capacitive test-load footnotes (e.g., CL = 15 pF) beneath AC timing tables',
    ],
    cheatSheetLabel: 'Datasheet Reading Guide',
    cheatSheetTitle: 'Six Critical Sections Every Engineer Audits in a Silicon Datasheet',
    cheatSheetContent: `# 6-Point Silicon Datasheet Audit Checklist
1. Absolute Maximum Ratings    -> Never exceed even transiently (ESD, latch-up, oxide breakdown)
2. Recommended Operating Cond. -> Guaranteed VDD range (e.g., 0.75V-0.85V) & Tj (-40C to 125C)
3. DC Electrical Specs         -> Noise margins: NMH = VOH(min) - VIH(min), NML = VIL(max) - VOL(max)
4. AC Timing & Waveforms       -> Setup (tsu), Hold (th), Clock-to-Out (tco) at stated CL & slew
5. Power & Thermal Specs       -> Active mW/MHz, sleep uA, ΘJA & ΘJC for heatsink/PCB design
6. Ordering, Package & Pinout  -> Ball map, power/ground ratio, moisture sensitivity level (MSL)`,
    flowStages: [
      { label: 'Arch & MAS', sub: 'Microarch Spec' },
      { label: 'CSR / IP-XACT', sub: 'Register Map' },
      { label: 'Datasheet', sub: 'DC · AC · Thermal' },
      { label: 'App Notes & Errata', sub: 'Bring-Up & Fixes' },
    ],
    glossaryEntries: [
      {
        term: 'Abs Max',
        fullName: 'Absolute Maximum Ratings',
        definition: 'Stress limits beyond which permanent reliability degradation or catastrophic silicon failure may occur; functional operation is not implied.',
        context: 'Includes max VDD, pin overshoot voltage, ESD HBM/CDM ratings, and storage temperature.',
      },
      {
        term: 'VIH / VIL',
        fullName: 'Input High / Input Low Voltage Thresholds',
        definition: 'Minimum voltage guaranteed to be recognized as logic 1 (VIH) and maximum voltage guaranteed as logic 0 (VIL).',
        context: 'Signals resting between VIL and VIH sit in an undefined crowbar region.',
      },
      {
        term: 'VOH / VOL',
        fullName: 'Output High / Output Low Voltage Levels',
        definition: 'Minimum output voltage driven for logic 1 (VOH) and maximum output voltage driven for logic 0 (VOL) under rated load current.',
        context: 'Compared against receiver VIH/VIL to verify static DC noise margin.',
      },
      {
        term: 'ΘJA (Theta-JA)',
        fullName: 'Junction-to-Ambient Thermal Resistance (°C/W)',
        definition: 'Temperature rise of the silicon die junction above ambient air per watt of dissipated power on a standard JEDEC PCB.',
        context: 'Used in Tj = Ta + P × ΘJA to guarantee die temperature stays below Tj(max).',
      },
      {
        term: 'IBIS',
        fullName: 'I/O Buffer Information Specification',
        definition: 'Behavioral table-based model of IC I/O pad I-V and V-t curves used for PCB signal integrity simulation without exposing transistor schematics.',
        context: 'Standard deliverable alongside every high-speed IC datasheet.',
      },
      {
        term: 'MSL',
        fullName: 'Moisture Sensitivity Level',
        definition: 'IPC/JEDEC rating (MSL 1–6) indicating how long a packaged IC can sit exposed to factory air before reflow soldering risks popcorn cracking.',
        context: 'Printed on dry-pack shipping bags and datasheet packaging sections.',
      },
      {
        term: 'MAS',
        fullName: 'Microarchitecture Specification',
        definition: 'Internal engineering blueprint detailing pipeline stages, queues, arbitration policies, clock/reset domains, and latency targets.',
        context: 'Reviewed before RTL coding starts.',
      },
      {
        term: 'SystemRDL',
        fullName: 'System Register Description Language',
        definition: 'Accellera standard language describing control/status registers (CSRs) to auto-generate RTL, UVM RAL, C headers, and HTML docs.',
        context: 'Ensures hardware, verification, and firmware share identical register bitfields.',
      },
    ],
    highlights: [
      {
        title: 'DC Noise Margin Verification',
        explanation: 'High noise margin is `VOH(min) - VIH(min)` and low noise margin is `VIL(max) - VOL(max)`.',
        practicalUse: 'Check both margins whenever interfacing a 1.8V SoC I/O bank to a legacy peripheral.',
        pitfallToAvoid: 'Checking typical VOH instead of worst-case VOH(min) at maximum load current.',
      },
      {
        title: 'Reading Timing Footnotes Carefully',
        explanation: 'An AC propagation delay like `tco = 3.2 ns` only holds for the exact capacitive load (e.g., 10 pF) and input slew specified in the footnote.',
        practicalUse: 'Derate board-level timing using IBIS simulations when real PCB trace capacitance differs.',
        pitfallToAvoid: 'Ignoring `Note 3: Guaranteed by design and characterization, not 100% production tested`.',
      },
      {
        title: 'Thermal Derating Under Load',
        explanation: 'Higher ambient temperature leaves less headroom for die self-heating before hitting `Tj(max)` (typically 105°C or 125°C).',
        practicalUse: 'Use `ΘJC` (junction-to-case) when designing with an attached heatsink and thermal interface material.',
        pitfallToAvoid: 'Using `ΘJA` from a 4-layer JEDEC test board to predict temperatures inside a sealed fanless enclosure.',
      },
    ],
    quickCheck: {
      question: 'A chip dissipates 2.5 W in a 50°C ambient environment and its package datasheet lists ΘJA = 24 °C/W. What is the estimated silicon junction temperature Tj?',
      options: ['74°C', '95°C', '110°C', '125°C'],
      correctIndex: 2,
      explanation: 'Using Tj = Ta + (P × ΘJA): Tj = 50°C + (2.5 W × 24 °C/W) = 50°C + 60°C = 110°C.',
    },
  },
  {
    id: 'semiconductor-physics-terminology',
    code: '05',
    number: 5,
    sectionId: 'semiconductor-electronics-glossary',
    title: 'Semiconductor Physics and Device Terminology',
    tagline: 'Energy bands, doping, carrier transport, PN junctions, and breakdown physics explained clearly',
    estimatedMinutes: 9,
    plainEnglishIntro:
      'Every transistor behavior—from subthreshold leakage to hot-carrier aging—originates in solid-state semiconductor physics. Understanding bandgaps, Fermi levels, drift versus diffusion currents, depletion widths, and tunneling prepares you to interpret SPICE device parameters and reliability reports accurately.',
    analogyTitle: 'Two-Story Stadium Seating',
    analogyBody:
      'Think of the valence band as a packed lower deck and the conduction band as an open upper deck separated by the bandgap energy (Eg = 1.12 eV in silicon). Thermal energy or doping donors lift electrons onto the upper deck where they can move freely as current.',
    keyTakeaways: [
      'Differentiate intrinsic silicon from N-type (donor-doped) and P-type (acceptor-doped) semiconductors',
      'Distinguish electric-field-driven drift current from concentration-gradient diffusion current',
      'Understand depletion regions, built-in potential, tunneling leakage, and avalanche breakdown',
    ],
    toolKind: 'glossary-explorer',
    toolTitle: 'Solid-State Physics Glossary Explorer',
    toolDescription:
      'Browse, bookmark, and self-test foundational semiconductor physics and PN-junction terms.',
    primaryStandards: [
      'BSIM4 / BSIM-CMG Compact Device Models',
      'IEEE Standard Definitions for Semiconductor Devices',
      'JEDEC JEP122 Failure Mechanisms & Models',
    ],
    referencedArtifacts: [
      'Foundry SPICE Model Card (`.scs` / `.sp`)',
      'TCAD Process & Device Simulation Decks',
      'Silicon Reliability Qualification Reports',
    ],
    commonConfusions: [
      'Confusing majority carriers (electrons in N-type) with minority carriers (holes in N-type)',
      'Thinking depletion regions have abundant free carriers — they are depleted of mobile charge and hold fixed ionized dopants',
      'Confusing Zener tunneling breakdown (<5 V) with high-voltage avalanche multiplication',
    ],
    cheatSheetLabel: 'Physics Reference',
    cheatSheetTitle: 'Key Silicon Constants & Carrier Transport Equations (300 K)',
    cheatSheetContent: `# Silicon Physical Constants at T = 300 K
Bandgap Energy (Eg)          = 1.12 eV
Intrinsic Concentration (ni) = 1.0 x 10^10 cm^-3
Thermal Voltage (VT = kT/q)  = 25.85 mV (~26 mV)
Electron Mobility (μn)       ~ 1350 cm^2/(V·s)  [lightly doped]
Hole Mobility (μp)           ~ 480  cm^2/(V·s)  [lightly doped]

# Core Equations
Mass-Action Law    : n · p = ni^2  (thermal equilibrium)
Drift Velocity     : vd = μ · E    (saturates at vsat ~ 10^7 cm/s)
Diode Ideal Shockley: I = Is · (exp(V / (n·VT)) - 1)`,
    flowStages: [
      { label: 'Crystal & Bands', sub: 'Si Lattice · Eg 1.12eV' },
      { label: 'Doping', sub: 'N-Type (P/As) · P-Type (B)' },
      { label: 'PN Junction', sub: 'Depletion · Vbi · Bias' },
      { label: 'Transport & Aging', sub: 'Drift · Diffusion · BTI' },
    ],
    glossaryEntries: [
      {
        term: 'Bandgap (Eg)',
        fullName: 'Energy Bandgap',
        definition: 'Forbidden energy range between the top of the valence band and bottom of the conduction band; 1.12 eV for crystalline silicon at 300 K.',
        context: 'Determines intrinsic carrier concentration and high-temperature leakage behavior.',
      },
      {
        term: 'Fermi Level (EF)',
        fullName: 'Fermi Energy Level',
        definition: 'Energy level at which the probability of an electronic state being occupied by an electron is exactly 50% at thermal equilibrium.',
        context: 'Shifts toward the conduction band in N-type silicon and valence band in P-type silicon.',
      },
      {
        term: 'Doping',
        fullName: 'Impurity Doping (Ion Implantation)',
        definition: 'Controlled introduction of pentavalent donors (Phosphorus, Arsenic) or trivalent acceptors (Boron) to tailor silicon conductivity.',
        context: 'Concentrations span 10^15 cm^-3 (substrates) to >10^20 cm^-3 (source/drain contacts).',
      },
      {
        term: 'Depletion Region',
        fullName: 'Space-Charge Region',
        definition: 'Insulating zone around a PN junction swept free of mobile carriers, leaving uncovered fixed positive and negative dopant ions.',
        context: 'Widens under reverse bias, forming a voltage-dependent junction capacitance.',
      },
      {
        term: 'Drift Current',
        fullName: 'Electric-Field Carrier Drift',
        definition: 'Net motion of electrons and holes driven by an applied electric field, proportional to carrier mobility μ and field strength E.',
        context: 'Dominant conduction mechanism inside an inverted MOSFET channel.',
      },
      {
        term: 'Diffusion Current',
        fullName: 'Concentration-Gradient Diffusion',
        definition: 'Net flow of carriers from regions of high concentration to low concentration due to random thermal motion.',
        context: 'Governs subthreshold MOSFET leakage and forward-biased PN diode current.',
      },
      {
        term: 'Mobility (μ)',
        fullName: 'Carrier Mobility',
        definition: 'Ease with which electrons or holes accelerate through a crystal lattice under an electric field; electron mobility in Si is ~2.5–3× higher than hole mobility.',
        context: 'Explains why PMOS transistors are sized wider than NMOS for equal drive strength.',
      },
      {
        term: 'Velocity Saturation',
        fullName: 'High-Field Drift Velocity Saturation',
        definition: 'Phenomenon in short-channel devices where high lateral electric fields cause carrier scattering to cap drift velocity at vsat (~10^7 cm/s).',
        context: 'Changes MOSFET saturation current dependence from quadratic to nearly linear in (Vgs - Vth).',
      },
    ],
    highlights: [
      {
        title: 'Why Thermal Voltage Matters Everywhere',
        explanation: 'At room temperature `kT/q ≈ 26 mV`, which sets the fundamental physical floor for MOSFET subthreshold slope (`~60 mV/decade`).',
        practicalUse: 'Explains why supply voltage VDD cannot scale below ~0.6 V without excessive standby leakage.',
        pitfallToAvoid: 'Expecting planar or FinFET CMOS transistors to turn off sharper than 60 mV/decade at 300 K.',
      },
      {
        title: 'Mass-Action Law in Equilibrium',
        explanation: 'Adding donor atoms increases electron concentration `n` by orders of magnitude while simultaneously suppressing minority holes `p = ni^2 / n`.',
        practicalUse: 'Helps estimate minority-carrier injection and reverse leakage currents in PN junctions.',
        pitfallToAvoid: 'Applying `n·p = ni^2` under strong optical illumination or forward bias where quasi-Fermi levels split.',
      },
      {
        title: 'Junction Capacitance & Speed',
        explanation: 'Every reverse-biased source/drain-to-substrate PN junction adds parasitic capacitance `Cj` that slows switching and burns dynamic power.',
        practicalUse: 'Minimize source/drain diffusion area via shared fingers in multi-finger transistor layouts.',
        pitfallToAvoid: 'Ignoring diffusion capacitance when sizing wide clock buffers.',
      },
    ],
    quickCheck: {
      question: 'Why are PMOS transistors in standard CMOS inverters typically drawn wider than NMOS transistors for balanced rise and fall delays?',
      options: [
        'PMOS has a higher bandgap energy than NMOS',
        'Hole mobility in silicon is lower than electron mobility',
        'PMOS requires a thicker gate oxide than NMOS',
        'PMOS conducts via diffusion only while NMOS uses drift',
      ],
      correctIndex: 1,
      explanation: 'Holes have roughly 2–2.5× lower mobility than electrons in silicon (partially improved by SiGe strain engineering), so PMOS width is increased to match NMOS pull-down current.',
    },
  },
  {
    id: 'electrical-analog-terminology',
    code: '06',
    number: 6,
    sectionId: 'semiconductor-electronics-glossary',
    title: 'Electrical and Analog Electronics Terminology',
    tagline: 'Small-signal gain, impedance, bandwidth, noise, stability, and data-converter terms for mixed-signal ICs',
    estimatedMinutes: 9,
    plainEnglishIntro:
      'Even the most digital SoC relies on precision analog blocks: PLLs for clocks, Bandgap References for stable voltages, LDOs for power regulation, SerDes PHYs for multi-gigabit I/O, and ADCs/DACs for sensors. Mastering analog vocabulary like gm, ro, phase margin, CMRR, SNR, and ENOB lets you read mixed-signal specs and communicate effortlessly with AMS teams.',
    analogyTitle: 'Precision Acoustic Amplifier',
    analogyBody:
      'An analog IC designer balances loudness (Gain), tonal range (Bandwidth), background hiss (Thermal/Flicker Noise), distortion (THD/SFDR), and microphone feedback prevention (Phase Margin).',
    keyTakeaways: [
      'Interpret core small-signal transistor metrics: transconductance (gm), output resistance (ro), and intrinsic gain (gm·ro)',
      'Evaluate feedback amplifier stability via Unity-Gain Bandwidth (GBW) and Phase Margin (PM)',
      'Read mixed-signal metrics including CMRR, PSRR, Thermal/1/f Noise, Jitter, SNR, and ENOB',
    ],
    toolKind: 'glossary-explorer',
    toolTitle: 'Analog & Mixed-Signal Glossary Explorer',
    toolDescription:
      'Filter, bookmark, and quiz yourself on essential small-signal, stability, noise, and converter definitions.',
    primaryStandards: [
      'IEEE 1241 Standard for Terminology and Test Methods for ADCs',
      'IEEE 1658 Standard for Terminology and Test Methods for DACs',
      'Verilog-A / Verilog-AMS Analog Modeling LRM',
    ],
    referencedArtifacts: [
      'Spectre / HSPICE AC, DC, Tran, and PSS Testbenches',
      'Bode Plot (Gain & Phase) Stability Reports',
      'Monte Carlo Mismatch Histograms',
    ],
    commonConfusions: [
      'Confusing voltage gain in V/V with decibels: 20·log10(Av) for voltage vs 10·log10(Ap) for power',
      'Mistaking phase margin (distance from -180° at 0 dB gain) for gain margin',
      'Assuming larger transistor area always hurts — larger W·L reduces Pelgrom mismatch and 1/f flicker noise!',
    ],
    cheatSheetLabel: 'Analog Equations',
    cheatSheetTitle: 'High-Frequency Analog & Data Converter Formula Reference',
    cheatSheetContent: `# Core Analog & Mixed-Signal Equations
Decibel Voltage Gain : Av(dB) = 20 · log10(Vout / Vin)
Transconductance     : gm = ∂Id / ∂Vgs ≈ 2·Id / Vov  (square-law)
Intrinsic Gain       : A0 = gm · ro
Unity-Gain Freq (fT) : fT = gm / (2·π·(Cgs + Cgd))
Thermal Noise (R)    : Vn^2 / Δf = 4 · k · T · R
Ideal ADC SNR        : SNR(dB) = 6.02 · N + 1.76
Effective Bits (ENOB): ENOB = (SINAD - 1.76) / 6.02`,
    flowStages: [
      { label: 'Bias & Small-Signal', sub: 'Vov · gm · ro · fT' },
      { label: 'Amplifier & Feedback', sub: 'GBW · PM · CMRR' },
      { label: 'Noise & Mismatch', sub: '4kTR · 1/f · Pelgrom' },
      { label: 'AMS Blocks', sub: 'PLL · LDO · ADC/DAC' },
    ],
    glossaryEntries: [
      {
        term: 'gm',
        fullName: 'Transconductance (S or A/V)',
        definition: 'Ratio of small-signal drain current change to gate-to-source voltage change; measures how strongly a transistor converts voltage to current.',
        context: 'Key efficiency metric is gm/Id, guiding low-power analog sizing.',
      },
      {
        term: 'Phase Margin',
        fullName: 'Feedback Loop Phase Margin (PM)',
        definition: 'Amount by which open-loop phase exceeds -180° at the unity-gain frequency; ≥60° ensures fast settling without ringing or oscillation.',
        context: 'Simulated across PVT corners using AC stability (`stb`) analysis.',
      },
      {
        term: 'CMRR',
        fullName: 'Common-Mode Rejection Ratio (dB)',
        definition: 'Ratio of differential-mode gain to common-mode gain in a differential amplifier; measures immunity to shared supply or input noise.',
        context: 'Degraded by tail-current finite impedance and transistor mismatch.',
      },
      {
        term: 'PSRR',
        fullName: 'Power Supply Rejection Ratio (dB)',
        definition: 'Measure of how strongly an analog circuit suppresses ripple injected on VDD from appearing at its output.',
        context: 'Critical spec for LDO voltage regulators and RF/PLL blocks.',
      },
      {
        term: 'Flicker Noise (1/f)',
        fullName: 'Low-Frequency 1/f Noise',
        definition: 'Noise caused by carrier trapping/detrapping at the Si-SiO2 gate interface, inversely proportional to frequency and gate area (W·L).',
        context: 'Reduced by increasing gate area or using chopper stabilization.',
      },
      {
        term: 'Bandgap Reference',
        fullName: 'Temperature-Independent Voltage Reference',
        definition: 'Circuit summing a negative-TC Vbe (CTAT) with a scaled positive-TC ΔVbe (PTAT) to produce a flat ~1.2 V reference across temperature.',
        context: 'Provides the precision reference for ADCs, LDOs, and thermal sensors.',
      },
      {
        term: 'ENOB',
        fullName: 'Effective Number of Bits',
        definition: 'Real-world resolution of an ADC/DAC accounting for quantization noise, thermal noise, jitter, and harmonic distortion (SINAD).',
        context: 'A 12-bit ADC with 68 dB SINAD delivers ~11.0 ENOB.',
      },
      {
        term: 'Slew Rate',
        fullName: 'Maximum Output Voltage Rate of Change (V/μs)',
        definition: 'Large-signal speed limit determined by maximum tail current charging the compensation or load capacitor (SR = I / C).',
        context: 'Limits full-swing step response even when small-signal bandwidth is high.',
      },
    ],
    highlights: [
      {
        title: 'gm/Id Design Methodology',
        explanation: 'In modern short-channel FinFETs, classic square-law formulas lose accuracy, so designers plot lookup curves of `gm/Id` vs `fT` and `gm·ro`.',
        practicalUse: 'Balances power efficiency (high gm/Id in weak inversion) against speed (low gm/Id in strong inversion).',
        pitfallToAvoid: 'Using textbook long-channel `Id = 0.5·μ·Cox·(W/L)·Vov^2` directly on 5nm FinFET devices.',
      },
      {
        title: 'Phase Margin Across Load Corners',
        explanation: 'An LDO or op-amp that has 65° phase margin at nominal load can drop below 25° and oscillate at light load or high load capacitance.',
        practicalUse: 'Always run stability analysis across min/max load current, capacitor ESR, and PVT corners.',
        pitfallToAvoid: 'Checking Bode stability only at typical 25°C room-temperature conditions.',
      },
      {
        title: 'Common-Centroid Layout for Matching',
        explanation: 'Process gradients across silicon cause identical transistors to drift in Vth; interdigitated common-centroid layouts cancel linear gradients.',
        practicalUse: 'Mandatory for differential pairs, current mirrors, and resistor/capacitor DAC arrays.',
        pitfallToAvoid: 'Placing matched differential pair devices side-by-side without dummy fingers on the outer edges.',
      },
    ],
    quickCheck: {
      question: 'What minimum phase margin is standard engineering practice for a feedback amplifier or LDO to achieve well-damped settling without excessive ringing?',
      options: ['At least 10°', 'At least 30°', 'At least 60°', 'Exactly 180°'],
      correctIndex: 2,
      explanation: 'A phase margin of ≥60° across all PVT and load corners ensures critical-to-slight underdamped step response without oscillation risk.',
    },
  },
  {
    id: 'digital-logic-terminology',
    code: '07',
    number: 7,
    sectionId: 'semiconductor-electronics-glossary',
    title: 'Digital Electronics and Logic Design Terminology',
    tagline: 'Boolean algebra, combinational hazards, sequential state machines, and synchronous timing foundations',
    estimatedMinutes: 8,
    plainEnglishIntro:
      'Digital VLSI translates mathematical algorithms into networks of logic gates, multiplexers, adders, and edge-triggered flip-flops. Clear command of combinational versus sequential logic, Mealy versus Moore FSMs, one-hot encoding, Gray codes, and glitches prevents subtle RTL bugs long before synthesis.',
    analogyTitle: 'Clocked Assembly Line Conveyor',
    analogyBody:
      'Combinational logic gates are the workstations transforming parts between stations, while edge-triggered flip-flops are the synchronized gates that advance every finished part together on each clock beat.',
    keyTakeaways: [
      'Distinguish combinational logic (output depends solely on current inputs) from sequential storage elements',
      'Compare level-sensitive latches against edge-triggered flip-flops and Mealy vs. Moore FSM architectures',
      'Use Gray codes, one-hot encoding, and binary two’s-complement arithmetic cleanly in hardware specs',
    ],
    toolKind: 'glossary-explorer',
    toolTitle: 'Digital Logic & FSM Glossary Explorer',
    toolDescription:
      'Search, bookmark, and review essential Boolean, arithmetic, sequential, and state-machine terminology.',
    primaryStandards: [
      'IEEE 91 Graphic Symbols for Logic Functions',
      'IEEE 754 Floating-Point Arithmetic Standard',
      'Boolean Algebra & Karnaugh Minimization Principles',
    ],
    referencedArtifacts: [
      'Truth Tables & Karnaugh Maps',
      'State Transition Diagrams (Moore / Mealy)',
      'Synchronous Waveforms & Timing Diagrams',
    ],
    commonConfusions: [
      'Confusing edge-triggered flip-flops with level-sensitive latches (often inferred accidentally by incomplete `if` branches)',
      'Assuming a Mealy output is always glitch-free — because it depends directly on combinational inputs, it can glitch mid-cycle',
      'Forgetting that two’s-complement N-bit signed range is asymmetric: `-2^(N-1)` to `+2^(N-1) - 1`',
    ],
    cheatSheetLabel: 'Logic Reference',
    cheatSheetTitle: 'Essential Boolean Identities & Binary Encoding Patterns',
    cheatSheetContent: `# De Morgan's Laws (Foundation of CMOS NAND/NOR Mapping)
!(A & B) = !A | !B     |     !(A | B) = !A & !B

# Gray Code Conversion (Only 1 bit toggles per step -> ideal for async FIFO pointers)
gray   = bin ^ (bin >> 1)
bin[i] = ^(gray >> i)  // XOR reduction from MSB down to bit i

# FSM Encoding Comparison
Binary   : ceil(log2(N)) flops | compact area, slower next-state decode
One-Hot  : N flops             | fast decode, easy timing, popular in FPGAs & high-Fmax blocks
Gray     : ceil(log2(N)) flops | single-bit transitions, minimal switching power`,
    flowStages: [
      { label: 'Boolean & Gates', sub: 'NAND · NOR · XOR · MUX' },
      { label: 'Combinational', sub: 'Adders · ALU · Decoders' },
      { label: 'Sequential', sub: 'Flip-Flops · Registers' },
      { label: 'FSM & Pipelines', sub: 'Moore · Mealy · Throughput' },
    ],
    glossaryEntries: [
      {
        term: 'Flip-Flop (DFF)',
        fullName: 'Edge-Triggered D Flip-Flop',
        definition: 'Bistable storage element that samples its D input only at an active clock edge (rising or falling) and holds Q steady for the rest of the cycle.',
        context: 'Primary state element in synchronous ASIC and FPGA pipelines.',
      },
      {
        term: 'Latch',
        fullName: 'Level-Sensitive Transparent Latch',
        definition: 'Storage element that passes input D directly to Q while its enable is high and holds the value when enable is low.',
        context: 'Used deliberately in time-borrowing or ICG cells; accidental latches in RTL are a major lint error.',
      },
      {
        term: 'Moore FSM',
        fullName: 'Moore Finite State Machine',
        definition: 'State machine whose outputs depend strictly on the current registered state, making outputs synchronous and glitch-free.',
        context: 'Preferred for clean module interfaces, though it may add one cycle of latency.',
      },
      {
        term: 'Mealy FSM',
        fullName: 'Mealy Finite State Machine',
        definition: 'State machine whose outputs depend on both current state and current combinational inputs, allowing same-cycle response.',
        context: 'Requires care to prevent combinational loops and output glitches.',
      },
      {
        term: 'Gray Code',
        fullName: 'Reflected Binary Gray Code',
        definition: 'Binary numeral sequence where consecutive values differ in exactly one bit position.',
        context: 'Mandatory for safely passing multi-bit read/write pointers across asynchronous FIFO clock domains.',
      },
      {
        term: 'Fan-In / Fan-Out',
        fullName: 'Gate Input Count / Driven Load Count',
        definition: 'Fan-in is the number of inputs to a logic gate; fan-out is the number of downstream gate inputs driven by its output.',
        context: 'Excessive fan-out degrades transition slew and requires buffer-tree insertion.',
      },
      {
        term: 'Glitch (Hazard)',
        fullName: 'Combinational Transient Pulse',
        definition: 'Unintended momentary 0->1->0 or 1->0->1 pulse caused by unequal path delays converging at a combinational gate.',
        context: 'Harmless at registered D inputs if settled before setup time, but fatal on clocks or async resets.',
      },
      {
        term: 'Pipelining',
        fullName: 'Register Stage Partitioning',
        definition: 'Inserting flip-flop stages inside long combinational paths to raise clock frequency (Fmax) and throughput at the cost of latency and area.',
        context: 'Core microarchitectural technique in CPUs, GPUs, and DSP datapaths.',
      },
    ],
    highlights: [
      {
        title: 'Why NAND & NOR Are Universal',
        explanation: 'Any Boolean function can be constructed solely from NAND or NOR gates, and CMOS naturally implements inverting gates with minimal transistor count.',
        practicalUse: 'Synthesis maps AND/OR logic into inverted NAND/NOR/AOI/OAI standard cells for speed and area efficiency.',
        pitfallToAvoid: 'Assuming a non-inverting AND gate is smaller or faster than a NAND gate in CMOS.',
      },
      {
        title: 'Combinational Glitches on Async Pins',
        explanation: 'A combinational decoder driving a clock or asynchronous reset pin can emit a brief glitch that spuriously clocks or resets downstream registers.',
        practicalUse: 'Always register control outputs before feeding them to clock enables or reset synchronizers.',
        pitfallToAvoid: 'Gating clocks with raw `assign gated_clk = clk & en;` instead of an Integrated Clock Gating (ICG) cell.',
      },
      {
        title: 'Latency vs. Throughput',
        explanation: 'Latency is the total cycles for one transaction from input to output; throughput is transactions completed per cycle.',
        practicalUse: 'A 4-stage pipeline has 4-cycle latency but sustains 1 result per cycle at up to ~4× higher clock frequency.',
        pitfallToAvoid: 'Over-pipelining tiny feedback loops where register setup/clk-to-q overhead eats all timing gain.',
      },
    ],
    quickCheck: {
      question: 'Why is Gray code specifically used for read and write pointers in asynchronous clock-domain-crossing FIFOs?',
      options: [
        'It uses half as many flip-flops as binary encoding',
        'Only a single bit changes between consecutive counts, preventing multi-bit skew corruption',
        'It eliminates the need for 2-flop synchronizers',
        'It doubles the FIFO storage depth automatically',
      ],
      correctIndex: 1,
      explanation: 'Because adjacent Gray-coded values differ by only 1 bit, a metastability event at the clock edge can only resolve to either the old count or the new count—never a corrupted intermediate value.',
    },
  },
  {
    id: 'cmos-transistor-fab-terminology',
    code: '08',
    number: 8,
    sectionId: 'semiconductor-electronics-glossary',
    title: 'CMOS Technology, Transistor and Fabrication Terminology',
    tagline: 'Planar MOSFETs to FinFETs and GAA nanosheets, standard cells, leakage, and interconnect stack terms',
    estimatedMinutes: 9,
    plainEnglishIntro:
      'Complementary Metal-Oxide-Semiconductor (CMOS) technology powers virtually every modern digital IC thanks to near-zero static rail-to-rail current and high noise immunity. As channel lengths shrank below 22nm, planar transistors evolved into 3D FinFETs and Gate-All-Around (GAA) nanosheets—introducing vital terms like fin pitch, HKMG, DIBL, latch-up, and multi-Vt libraries.',
    analogyTitle: 'Squeezing a Garden Hose From All Sides',
    analogyBody:
      'A planar gate only presses the top of the hose (channel) to stop water flow; a FinFET squeezes three sides; a Gate-All-Around (GAA) nanosheet wraps completely around the channel for airtight leakage control.',
    keyTakeaways: [
      'Trace transistor evolution from Planar CMOS to FinFET (tri-gate) and GAA Nanosheet (MBCFET/RibbonFET)',
      'Understand short-channel effects (DIBL, GIDL, subthreshold leakage) and High-K Metal Gate (HKMG) mitigation',
      'Learn standard-cell geometry terms: track height, contacted poly pitch (CPP), tap cells, and latch-up protection',
    ],
    toolKind: 'glossary-explorer',
    toolTitle: 'CMOS & Transistor Glossary Explorer',
    toolDescription:
      'Explore, bookmark, and self-test modern CMOS architecture, leakage, and cell-library terms.',
    primaryStandards: [
      'IRDS (International Roadmap for Devices and Systems)',
      'BSIM-CMG Multi-Gate Transistor Model Standard',
      'JEDEC JESD78 IC Latch-Up Test Standard',
    ],
    referencedArtifacts: [
      'Standard-Cell Library Databook (LVT/SVT/HVT)',
      'Foundry Cross-Section & BEOL Metal Stack Guide',
      'Tech LEF & Design Rule Manual (DRM)',
    ],
    commonConfusions: [
      'Thinking FinFET width can be sized continuously — fin count is quantized to integer numbers of fins',
      'Confusing FEOL (transistor fabrication) with MEOL (local contacts) and BEOL (upper metal routing layers)',
      'Forgetting that tap cells must be placed periodically to prevent parasitic SCR latch-up',
    ],
    cheatSheetLabel: 'CMOS Scaling',
    cheatSheetTitle: 'CMOS Power Breakdown & Multi-Vt Library Tradeoffs',
    cheatSheetContent: `# Total CMOS Power Equation
P_total = P_dynamic + P_short_circuit + P_leakage
        = α · C_load · V_DD^2 · f_clk  +  I_sc · V_DD  +  I_leak · V_DD

# Multi-Vt Standard Cell Flavors (Same footprint -> drop-in swap during timing/power opt)
ULVT (Ultra-Low Vt) : Fastest speed   | Highest leakage -> critical timing paths only (<5-10%)
LVT  (Low Vt)       : Fast speed      | High leakage    -> moderate timing-critical cones
SVT  (Standard Vt)  : Balanced        | Medium leakage  -> general datapath default
HVT  (High Vt)      : Slowest speed   | Lowest leakage  -> non-critical paths & standby blocks`,
    flowStages: [
      { label: 'Planar -> FinFET', sub: 'HKMG · Tri-Gate' },
      { label: 'GAA Nanosheet', sub: '360° Channel Wrap' },
      { label: 'Standard Cells', sub: 'Tracks · Multi-Vt' },
      { label: 'FEOL / BEOL', sub: 'Transistors to Metal' },
    ],
    glossaryEntries: [
      {
        term: 'FinFET',
        fullName: 'Fin Field-Effect Transistor',
        definition: '3D multi-gate MOSFET where a vertical silicon fin forms the channel wrapped on three sides by the gate for superior electrostatic control.',
        context: 'Mainstream device architecture from 22nm/16nm down to 3nm nodes.',
      },
      {
        term: 'GAA Nanosheet',
        fullName: 'Gate-All-Around Nanosheet Transistor',
        definition: 'Stacked horizontal silicon ribbons completely surrounded on all four sides by gate oxide and metal, enabling tunable channel width and low leakage.',
        context: 'Successor to FinFET at 3nm/2nm and sub-2nm nodes (also called RibbonFET or MBCFET).',
      },
      {
        term: 'HKMG',
        fullName: 'High-K Metal Gate',
        definition: 'Replacement of SiO2/polysilicon gates with high-permittivity hafnium-based dielectrics and metal gates to slash gate-tunneling leakage.',
        context: 'Standard in every CMOS node from 45nm onward.',
      },
      {
        term: 'DIBL',
        fullName: 'Drain-Induced Barrier Lowering',
        definition: 'Short-channel effect where high drain voltage lowers the source-channel potential barrier, reducing effective Vth and spiking leakage.',
        context: 'Strongly suppressed by FinFET and GAA multi-gate geometries.',
      },
      {
        term: 'Latch-Up',
        fullName: 'Parasitic CMOS Thyristor (SCR) Latch-Up',
        definition: 'Triggering of unintended parasitic PNP/NPN bipolar transistors across N-well and P-substrate, creating a destructive low-impedance VDD-to-VSS short.',
        context: 'Prevented by well-tap cells, guard rings, and deep trench isolation.',
      },
      {
        term: 'FEOL / BEOL',
        fullName: 'Front-End-of-Line / Back-End-of-Line',
        definition: 'FEOL covers silicon wafer fabrication up to transistor formation; BEOL covers copper/ruthenium interconnect metal layers and vias above transistors.',
        context: 'Connected by Middle-End-of-Line (MEOL) local tungsten/cobalt contacts.',
      },
      {
        term: 'CPP / MMP',
        fullName: 'Contacted Poly Pitch / Minimum Metal Pitch',
        definition: 'Fundamental horizontal and vertical foundry lithography pitches that determine true transistor density per square millimeter.',
        context: 'True area scaling benchmark across competing foundries.',
      },
      {
        term: 'BSPDN',
        fullName: 'Backside Power Delivery Network',
        definition: 'Advanced process routing VDD/VSS power rails on the underside of the silicon wafer (via nano-TSVs), freeing top BEOL layers solely for signal routing.',
        context: 'Reduces IR drop and routing congestion at 2nm-class nodes.',
      },
    ],
    highlights: [
      {
        title: 'Quadratic Impact of Supply Voltage',
        explanation: 'Dynamic switching power scales with `VDD^2`, so lowering voltage by just 15% cuts switching energy by nearly 28%.',
        practicalUse: 'Drives Dynamic Voltage and Frequency Scaling (DVFS) in every smartphone and server SoC.',
        pitfallToAvoid: 'Lowering VDD without checking SRAM read/write stability (`Vmin`) across corners.',
      },
      {
        title: 'Fin Quantization vs. Nanosheet Width',
        explanation: 'FinFET drive strength steps in discrete fin counts (1, 2, 3 fins), whereas GAA nanosheets allow continuous horizontal sheet width tuning.',
        practicalUse: 'Gives standard-cell and SRAM designers finer control over beta ratio and leakage.',
        pitfallToAvoid: 'Assuming FinFET width can be tweaked by 5% like a planar transistor.',
      },
      {
        title: 'Why Well-Tap Spacing Matters',
        explanation: 'Foundry DRMs mandate a maximum distance (e.g., 30 μm) from any transistor to its nearest N-well or substrate tie-off.',
        practicalUse: 'Physical design scripts insert checkerboard tap cells automatically during floorplanning.',
        pitfallToAvoid: 'Omitting tap cells around hard macro halos, triggering DRC latch-up violations.',
      },
    ],
    quickCheck: {
      question: 'Which transistor architecture wraps the gate dielectric and metal around all four sides of stacked horizontal silicon channels to maximize electrostatic control at 2nm-class nodes?',
      options: ['Planar bulk MOSFET', 'Gate-All-Around (GAA) Nanosheet', 'Bipolar Junction Transistor', 'Depletion-mode JFET'],
      correctIndex: 1,
      explanation: 'Gate-All-Around (GAA) nanosheets surround each horizontal silicon ribbon on all four sides, minimizing short-channel DIBL and leakage while allowing tunable effective channel width.',
    },
  },
  {
    id: 'rtl-verilog-sv-terminology',
    code: '09',
    number: 9,
    sectionId: 'vlsi-design-verification-glossary',
    title: 'RTL Design, Verilog and SystemVerilog Terminology',
    tagline: 'Synthesizable constructs, scheduling regions, interfaces, blocking vs. non-blocking assignments, and lint hygiene',
    estimatedMinutes: 10,
    plainEnglishIntro:
      'Register Transfer Level (RTL) code describes hardware concurrency using SystemVerilog (IEEE 1800) and Verilog (IEEE 1364). Mastering exact language terms—such as blocking vs. non-blocking assignments, `always_ff`/`always_comb`, packed arrays, interfaces, parameterized modules, and simulation scheduling regions—prevents simulation-to-synthesis mismatches.',
    analogyTitle: 'Architectural Blueprints vs. Construction Instructions',
    analogyBody:
      'Software code executes line-by-line like a recipe, whereas synthesizable RTL describes simultaneous physical hardware blocks all active on every clock tick.',
    keyTakeaways: [
      'Apply `always_ff` with non-blocking (`<=`) for sequential registers and `always_comb` with blocking (`=`) for combinational logic',
      'Distinguish 4-state (`logic`: 0, 1, X, Z) from 2-state (`bit`, `int`) data types and understand X-optimism pitfalls',
      'Use `typedef struct packed`, `enum`, `interface`/`modport`, and `generate` blocks for clean reusable IP',
    ],
    toolKind: 'glossary-explorer',
    toolTitle: 'RTL & SystemVerilog Glossary Explorer',
    toolDescription:
      'Search, bookmark, and review essential IEEE 1800 SystemVerilog synthesizable design terms.',
    primaryStandards: [
      'IEEE 1800-2023 SystemVerilog LRM',
      'IEEE 1364-2005 Verilog HDL LRM',
      'SpyGlass / Jasper / Ascent RTL Lint Guidelines',
    ],
    referencedArtifacts: [
      'Synthesizable RTL Source (`.sv` / `.svh`)',
      'Package & Interface Headers (`*_pkg.sv`)',
      'RTL Lint & X-Propagation Waiver Reports',
    ],
    commonConfusions: [
      'Using blocking (`=`) inside `always_ff` across interacting registers, causing simulation race conditions',
      'Confusing `==` (returns X if any bit is X) with `===` (non-synthesizable case equality matching literal X/Z)',
      'Assuming `unique case` is always safe — if a simulator sees an unhandled state, synthesis may optimize it aggressively',
    ],
    cheatSheetLabel: 'SystemVerilog RTL Rules',
    cheatSheetTitle: 'Golden Synthesizable SystemVerilog Coding Reference',
    cheatSheetContent: `// 1. Sequential Register (Async Active-Low Reset, Non-Blocking <=)
always_ff @(posedge clk or negedge rst_n) begin
  if (!rst_n) q <= '0;
  else if (en) q <= d;
end

// 2. Combinational Block (Auto-Sensitivity, Default Assignment Prevents Latches)
always_comb begin
  next_state = state;          // Safe default prevents latch inference
  valid_out  = 1'b0;
  case (state)
    IDLE: if (start) next_state = RUN;
    RUN : begin valid_out = 1'b1; if (done) next_state = IDLE; end
    default: next_state = IDLE;
  endcase
end`,
    flowStages: [
      { label: 'Microarch', sub: 'FSM · Datapath · Pipe' },
      { label: 'SV RTL Code', sub: 'always_ff · always_comb' },
      { label: 'RTL Lint', sub: 'Latch · Width · Race' },
      { label: 'Sim & Synth', sub: '4-State · Gate Equivalence' },
    ],
    glossaryEntries: [
      {
        term: 'RTL',
        fullName: 'Register Transfer Level',
        definition: 'Hardware abstraction modeling synchronous circuits as data transfers between registers through combinational logic evaluated each clock cycle.',
        context: 'Primary handoff between architecture, verification, and synthesis teams.',
      },
      {
        term: 'Non-Blocking (<=)',
        fullName: 'Non-Blocking Procedural Assignment',
        definition: 'Assignment evaluating RHS in the Active region and scheduling LHS update in the NBA region, modeling parallel flip-flop updates without race conditions.',
        context: 'Mandatory inside `always_ff` sequential blocks.',
      },
      {
        term: 'always_comb',
        fullName: 'SystemVerilog Combinational Block',
        definition: 'Synthesizable block that automatically infers its full sensitivity list, executes at time 0, and flags unintended latch inference in lint/synthesis tools.',
        context: 'Replaces error-prone Verilog `always @(*)` blocks.',
      },
      {
        term: 'logic (4-State)',
        fullName: 'SystemVerilog 4-State Data Type',
        definition: 'Single-driver signal type holding values `0`, `1`, `X` (unknown), or `Z` (high-impedance), unifying legacy Verilog `reg` and `wire`.',
        context: 'Preferred for RTL signals because it preserves uninitialized `X` propagation.',
      },
      {
        term: 'X-Optimism',
        fullName: 'Unknown-State Simulation Optimism',
        definition: 'Hazard where `if (sel)` treats an unknown `X` condition as false and takes the `else` branch, masking uninitialized hardware bugs that fail in gates.',
        context: 'Caught via X-propagation simulator modes (`xprop`) and formal verification.',
      },
      {
        term: 'Packed Struct',
        fullName: 'Contiguous Bit-Vector Structure',
        definition: 'SystemVerilog `typedef struct packed` grouping named fields into a contiguous synthesizable bit vector usable on module ports and FIFOs.',
        context: 'Eliminates manual bit-slicing errors across protocol buses.',
      },
      {
        term: 'Interface & Modport',
        fullName: 'Bundled Signal Channel & Directional View',
        definition: 'Construct bundling related bus signals (e.g., AXI channels) into one object, with `modport` specifying master/slave input/output directions.',
        context: 'Simplifies top-level SoC wiring and testbench virtual interface hooks.',
      },
      {
        term: 'Elaboration',
        fullName: 'Design Hierarchy Elaboration',
        definition: 'Compile stage resolving parameters, `generate` loops, and module instantiations into a flat or hierarchical static hardware structure.',
        context: 'Occurs before simulation time 0 or logic synthesis optimization.',
      },
    ],
    highlights: [
      {
        title: 'Preventing Simulation-Synthesis Mismatch',
        explanation: 'Missing sensitivity signals, `full_case`/`parallel_case` pragmas, or `#delay` statements inside RTL can simulate differently from synthesized gates.',
        practicalUse: 'Enforce clean `always_comb`/`always_ff`, avoid synthesis pragmas, and verify netlists with formal equivalence (LEC).',
        pitfallToAvoid: 'Relying on `// synopsys full_case` pragmas that hide missing branches from synthesis.',
      },
      {
        title: 'Width Matching & Signed Arithmetic',
        explanation: 'Mixing signed and unsigned operands in one SystemVerilog expression silently forces the entire expression to unsigned!',
        practicalUse: 'Keep signed datapaths explicitly `logic signed` and run lint rules checking bit-width truncation.',
        pitfallToAvoid: 'Writing `signed_a + 4\'d1` where the unsigned literal `4\'d1` converts `signed_a` to unsigned.',
      },
      {
        title: 'Parameterization Over Hardcoded Magic Numbers',
        explanation: 'Using `localparam int PTR_W = $clog2(DEPTH);` lets one verified FIFO or arbiter serve dozens of SoC instances safely.',
        practicalUse: 'Validate parameter legality at elaboration time with `initial if (DEPTH < 2) $error(...)` or static assertions.',
        pitfallToAvoid: 'Hardcoding `[7:0]` slices when bus widths are parameterized.',
      },
    ],
    quickCheck: {
      question: 'Which SystemVerilog procedural block and assignment operator pair is the industry standard for modeling synchronous edge-triggered flip-flops without simulation race conditions?',
      options: [
        'always_comb with non-blocking (<=)',
        'always_ff with non-blocking (<=)',
        'always_ff with blocking (=)',
        'always_latch with blocking (=)',
      ],
      correctIndex: 1,
      explanation: '`always_ff` explicitly conveys flip-flop intent to lint and synthesis tools, while non-blocking assignments (`<=`) update in the NBA scheduling region so simultaneous registers sample pre-edge values cleanly.',
    },
  },
  {
    id: 'uvm-functional-verif-terminology',
    code: '10',
    number: 10,
    sectionId: 'vlsi-design-verification-glossary',
    title: 'Functional Verification, UVM and Testbench Terminology',
    tagline: 'Constrained-random stimulus, UVM component hierarchy, TLM ports, scoreboards, and RAL vocabulary',
    estimatedMinutes: 10,
    plainEnglishIntro:
      'Functional verification consumes 50–70% of modern chip development effort. The Universal Verification Methodology (UVM, IEEE 1800.2) establishes a modular object-oriented testbench architecture built on agents, drivers, monitors, sequencers, scoreboards, config DBs, and Register Abstraction Layers (RAL) so verification IP can be reused from block level to full-chip SoC.',
    analogyTitle: 'Automated Flight Simulator Fleet',
    analogyBody:
      'A UVM sequence is the mission script, the driver is the pilot moving joystick controls (pins), the monitor is the black-box flight recorder, and the scoreboard is the automated grading computer checking every outcome against the physics model.',
    keyTakeaways: [
      'Map every UVM component role: Test, Env, Agent (Active/Passive), Sequencer, Driver, Monitor, and Scoreboard',
      'Understand UVM execution phases (`build`, `connect`, `run`, `check`, `report`) and Objection mechanisms',
      'Distinguish `uvm_component` (static hierarchy) from `uvm_object` (transient sequence items and sequences)',
    ],
    toolKind: 'glossary-explorer',
    toolTitle: 'UVM & Verification Glossary Explorer',
    toolDescription:
      'Filter, bookmark, and review essential IEEE 1800.2 UVM testbench architecture and coverage terms.',
    primaryStandards: [
      'IEEE 1800.2-2020 Universal Verification Methodology (UVM)',
      'Accellera Portable Stimulus Standard (PSS)',
      'SystemVerilog Constrained-Random & Covergroup LRM',
    ],
    referencedArtifacts: [
      'Verification Plan (vPlan) & Feature Matrix',
      'UVM Testbench & VIP (Verification IP)',
      'Regression Dashboard & Coverage Merge Database',
    ],
    commonConfusions: [
      'Confusing `build_phase` (executes top-down) with `connect_phase` (executes bottom-up)',
      'Letting a passive monitor drive DUT pins — monitors must only observe passively so they work identically in active and passive agents',
      'Forgetting to raise/drop objections in the test, causing `run_phase` to terminate immediately at time 0',
    ],
    cheatSheetLabel: 'UVM Architecture',
    cheatSheetTitle: 'UVM Phase Order & Transaction Dataflow Map',
    cheatSheetContent: `# UVM Standard Phase Execution Order
1. build_phase      (top-down)   -> Create child components via factory ::type_id::create()
2. connect_phase    (bottom-up)  -> Bind TLM ports/exports & analysis_port -> scoreboard FIFO
3. end_of_elaboration            -> Print topology, verify factory overrides
4. run_phase        (parallel)   -> Time-consuming tasks; controlled by raise/drop_objection
5. extract / check / report      -> Verify empty scoreboard queues & print PASS/FAIL summary

# Transaction Flow
uvm_sequence -> uvm_sequencer -> uvm_driver -> virtual interface -> DUT pins
DUT pins -> virtual interface -> uvm_monitor -> analysis_port -> Scoreboard + Coverage`,
    flowStages: [
      { label: 'vPlan & Random', sub: 'Constraints · Sequences' },
      { label: 'UVM Agent', sub: 'Seqr · Driver · Monitor' },
      { label: 'Scoreboard & RAL', sub: 'Ref Model · Registers' },
      { label: 'Coverage Closure', sub: 'Code · Functional · Sign-Off' },
    ],
    glossaryEntries: [
      {
        term: 'UVM Agent',
        fullName: 'Reusable Protocol Verification Unit',
        definition: 'Encapsulated UVM container bundling a monitor (always present) plus a sequencer and driver when configured as `UVM_ACTIVE`.',
        context: 'Switched to `UVM_PASSIVE` when reused inside an SoC where another RTL block drives the bus.',
      },
      {
        term: 'TLM',
        fullName: 'Transaction-Level Modeling',
        definition: 'Communication mechanism passing high-level packet/burst objects between verification components via standardized ports, exports, and analysis FIFOs.',
        context: 'Decouples protocol pin wiggling from scoreboard checking logic.',
      },
      {
        term: 'UVM Factory',
        fullName: 'Object & Component Factory Registry',
        definition: 'Central registry enabling tests to swap derived classes (by type or instance) without modifying base environment code.',
        context: 'Used to inject error-producing drivers or constrained transaction subclasses per test.',
      },
      {
        term: 'uvm_config_db',
        fullName: 'Hierarchical Configuration Database',
        definition: 'Key-value store passing virtual interface handles, agent modes, and configuration objects from top-level testbench into UVM hierarchy.',
        context: 'Excessive wildcard string lookups inside `run_phase` can slow simulations.',
      },
      {
        term: 'RAL',
        fullName: 'Register Abstraction Layer (`uvm_reg`)',
        definition: 'Object-oriented mirror of all DUT control/status registers supporting frontdoor bus accesses, backdoor HDL peeks/pokes, and built-in bit-bash tests.',
        context: 'Usually auto-generated directly from SystemRDL or IP-XACT specs.',
      },
      {
        term: 'Scoreboard',
        fullName: 'Self-Checking Reference Predictor & Comparator',
        definition: 'Component receiving input/output transactions from monitors, computing golden expected outputs via a reference model, and flagging mismatches.',
        context: 'Eliminates brittle manual waveform inspection across thousands of random seeds.',
      },
      {
        term: 'Virtual Sequence',
        fullName: 'Multi-Interface Coordinating Sequence',
        definition: 'Top-level sequence orchestrating stimulus concurrently across multiple agents (e.g., AXI, APB, Interrupts) via a virtual sequencer.',
        context: 'Models realistic system-level concurrent traffic scenarios.',
      },
      {
        term: 'Objection',
        fullName: 'UVM Phase Objection Mechanism',
        definition: 'Handshake (`raise_objection` / `drop_objection`) signaling that a test or sequence still has active work before `run_phase` may finish.',
        context: 'Usually raised in `uvm_test` and paired with a drain time to let pipelines flush.',
      },
    ],
    highlights: [
      {
        title: 'Constrained-Random vs. Directed Tests',
        explanation: 'Directed tests verify known corner cases quickly, while constrained-random tests uncover unexpected cross-feature interactions you never thought to write.',
        practicalUse: 'Combine short directed bring-up tests with nightly constrained-random regressions guided by functional coverage.',
        pitfallToAvoid: 'Over-constraining random variables so tightly that interesting boundary values (0, max, back-to-back) never occur.',
      },
      {
        title: 'Frontdoor vs. Backdoor Register Access',
        explanation: 'Frontdoor RAL reads/writes traverse real bus protocols (APB/AXI) consuming simulation cycles; backdoor uses HDL paths in zero time.',
        practicalUse: 'Use frontdoor to test bus decoding/access permissions and backdoor to initialize giant memories rapidly.',
        pitfallToAvoid: 'Testing reset values only via backdoor and missing a broken bus address decoder.',
      },
      {
        title: 'End-of-Test Scoreboard Drain Check',
        explanation: 'A scoreboard that never received any output transactions will report zero errors unless `check_phase` verifies that expected queues are empty and traffic actually occurred.',
        practicalUse: 'Always fail `check_phase` if pending transactions remain unconsumed or transaction count is zero.',
        pitfallToAvoid: 'Celebrating a "0 UVM_ERROR" test that hung silently and never sent packets through the DUT.',
      },
    ],
    quickCheck: {
      question: 'In a UVM testbench, which execution order correctly describes `build_phase` and `connect_phase` across the component hierarchy?',
      options: [
        'Both execute bottom-up',
        'build_phase executes top-down; connect_phase executes bottom-up',
        'build_phase executes bottom-up; connect_phase executes top-down',
        'Both run in parallel threads like run_phase',
      ],
      correctIndex: 1,
      explanation: '`build_phase` runs top-down so parent components can configure and instantiate their children; `connect_phase` runs bottom-up so child TLM ports exist before parents wire them together.',
    },
  },
];
