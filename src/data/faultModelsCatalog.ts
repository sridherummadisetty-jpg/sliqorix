import type {
  EducationalCircuitSpec,
  FaultModelDocumentation,
} from '../types/faultAnalysis.ts';

export const SILICON_DEFECT_DISCLAIMER =
  'Modeled Fault vs Silicon Defect Boundary: Fault simulation results evaluate abstract logical/timing fault models (such as stuck-at, transition, or March memory models). Reaching high fault coverage on a defined model NEVER mathematically proves that fabricated physical silicon is defect-free.';

export const FAULT_MODELS_CATALOG: FaultModelDocumentation[] = [
  {
    id: 'stuck-at',
    name: 'Stuck-At Faults (SA0 / SA1)',
    subtypes: [
      {
        code: 'sa0',
        label: 'Stuck-At-0 (SA0)',
        behaviorSummary:
          'The modeled signal/pin is permanently forced to logic 0 regardless of its driving gate or primary input value.',
        educationalSupport: true,
        edaHostSupport: false,
      },
      {
        code: 'sa1',
        label: 'Stuck-At-1 (SA1)',
        behaviorSummary:
          'The modeled signal/pin is permanently forced to logic 1 regardless of its driving gate or primary input value.',
        educationalSupport: true,
        edaHostSupport: false,
      },
    ],
    overview:
      'The single stuck-at fault model is the foundational structural fault abstraction in digital DFT. Every gate pin or net is tested for permanent fixation at logic 0 (SA0) or logic 1 (SA1).',
    evaluationExplanation:
      'Detection requires two conditions simultaneously: (1) Excitation — driving the fault site to the opposite value (1 for SA0, 0 for SA1) in the fault-free circuit; and (2) Propagation — sensitizing a path so the discrepancy reaches an observable output or scan flip-flop.',
    assumptions: [
      'Single fault assumption: one stuck-at fault is active at a time during fault simulation.',
      'Static logical behavior: does not depend on propagation delay or clock period.',
      'Collapsed equivalence: equivalent pin faults (e.g., input SA0 and output SA0 of an AND gate) are often grouped by ATPG tools.',
    ],
    limitations:
      'Does not directly capture resistive opens, delay/timing defects, capacitive crosstalk, or power-droop failures.',
    siliconDisclaimer: SILICON_DEFECT_DISCLAIMER,
  },
  {
    id: 'transition',
    name: 'Transition Faults (Slow-to-Rise / Slow-to-Fall)',
    subtypes: [
      {
        code: 'str',
        label: 'Slow-to-Rise (STR)',
        behaviorSummary:
          'A modeled 0 → 1 transition at the fault site fails to complete before the capture clock edge, causing the signal to remain at 0 during capture.',
        educationalSupport: true,
        edaHostSupport: false,
      },
      {
        code: 'stf',
        label: 'Slow-to-Fall (STF)',
        behaviorSummary:
          'A modeled 1 → 0 transition at the fault site fails to complete before the capture clock edge, causing the signal to remain at 1 during capture.',
        educationalSupport: true,
        edaHostSupport: false,
      },
    ],
    overview:
      'Transition (at-speed) fault models target gross delay defects where a node cannot switch fast enough within a single clock period. Detection requires a two-vector launch-and-capture pattern pair (V1 → V2).',
    evaluationExplanation:
      'Vector V1 initializes the fault site (0 for STR, 1 for STF). Vector V2 launches the opposite value and sensitizes a propagation path to an output or scan latch. In our educational model, if the node transitions from 0→1 under STR (or 1→0 under STF), the faulted model retains the pre-transition value at the capture instant.',
    assumptions: [
      'Educational model uses a gross-delay two-vector abstraction (V1 initialize, V2 launch+capture).',
      'Real at-speed transition ATPG requires timing-aware EDA tools, SDC clock definitions, and Launch-on-Capture (LOC) or Launch-on-Shift (LOS) scan clocking.',
    ],
    limitations:
      'Real EDA transition fault simulation is NOT installed on this host. Only the educational two-vector transition model executes locally; never treat educational transition runs as timing-annotated silicon signoff.',
    siliconDisclaimer: SILICON_DEFECT_DISCLAIMER,
  },
  {
    id: 'bridging',
    name: 'Bridging Faults (Wired-AND / Wired-OR Shorts)',
    subtypes: [
      {
        code: 'bridge_and',
        label: 'Wired-AND Bridging Fault',
        behaviorSummary:
          'An unintended short between two signals forces both nets to 0 whenever either net drives 0 (dominant-0 abstraction).',
        educationalSupport: true,
        edaHostSupport: false,
      },
      {
        code: 'bridge_or',
        label: 'Wired-OR Bridging Fault',
        behaviorSummary:
          'An unintended short between two signals forces both nets to 1 whenever either net drives 1 (dominant-1 abstraction).',
        educationalSupport: true,
        edaHostSupport: false,
      },
    ],
    overview:
      'Bridging faults model unintended conductive shorts between two adjacent signal nets (for example, due to metal particle defects or lithography bridging).',
    evaluationExplanation:
      'To detect a bridge between nets A and B, a test vector must drive opposite values onto A and B (e.g., A=0, B=1) and propagate the corrupted net value to an observable output. Under Wired-AND, both become 0; under Wired-OR, both become 1.',
    assumptions: [
      'Educational abstraction assumes ideal non-resistive dominant-0 (AND) or dominant-1 (OR) contention.',
      'Does not simulate transistor drive-strength ratios, intermediate analog voltages, or feedback oscillation loops.',
    ],
    limitations:
      'Physical bridging behavior in CMOS depends on pull-up/pull-down drive strength, bridge resistance, and layout adjacency (extracted from DEF/GDS). Do not claim realistic physical defect behavior without layout-aware extraction and a qualified bridging simulator.',
    siliconDisclaimer: SILICON_DEFECT_DISCLAIMER,
  },
  {
    id: 'open',
    name: 'Open Faults (Stuck-Open / Floating Interconnect)',
    subtypes: [
      {
        code: 'open_stuck_prev',
        label: 'Open Interconnect (Retains Previous State)',
        behaviorSummary:
          'A broken wire or open via prevents new logic updates from reaching the receiving node, so the node holds its previous cycle logic value (educational memory-like open model).',
        educationalSupport: true,
        edaHostSupport: false,
      },
    ],
    overview:
      'Open-circuit faults occur when a metal trace, via, or transistor drain/source connection is disconnected. In CMOS, a stuck-open fault can turn a combinational gate into a state-holding element requiring a two-vector sequence to detect.',
    evaluationExplanation:
      'Because a disconnected node may hold charge from the previous vector, Vector 1 must establish a known state while Vector 2 attempts to drive the opposite value. If the open prevents the update, the retained previous value causes an observable mismatch.',
    assumptions: [
      'Educational open model approximates an open interconnect as retaining the previous vector logic value (initialized to 0 before Vector 0).',
      'Real floating CMOS nodes depend on capacitive coupling, leakage currents, and gate threshold voltages.',
    ],
    limitations:
      'Only the simplified state-retaining logical open behavior is implemented for teaching. Transistor-level SPICE/analog simulation is required to analyze real floating-gate leakage or partial resistive opens.',
    siliconDisclaimer: SILICON_DEFECT_DISCLAIMER,
  },
  {
    id: 'memory',
    name: 'Memory Faults (Array & Address/R-W Models)',
    subtypes: [
      {
        code: 'mem_saf0',
        label: 'Memory Cell Stuck-At-0 (SAF0)',
        behaviorSummary: 'A specific bit at a target address permanently reads/stores 0.',
        educationalSupport: true,
        edaHostSupport: false,
      },
      {
        code: 'mem_saf1',
        label: 'Memory Cell Stuck-At-1 (SAF1)',
        behaviorSummary: 'A specific bit at a target address permanently reads/stores 1.',
        educationalSupport: true,
        edaHostSupport: false,
      },
      {
        code: 'mem_tf_up',
        label: 'Memory Transition Fault (0 → 1)',
        behaviorSummary: 'Target bit fails to transition from 0 to 1 on a write operation.',
        educationalSupport: true,
        edaHostSupport: false,
      },
      {
        code: 'mem_tf_down',
        label: 'Memory Transition Fault (1 → 0)',
        behaviorSummary: 'Target bit fails to transition from 1 to 0 on a write operation.',
        educationalSupport: true,
        edaHostSupport: false,
      },
      {
        code: 'mem_af',
        label: 'Address Decoder Fault (AF)',
        behaviorSummary:
          'Accessing target address erroneously aliases to an adjacent address in the educational decoder model.',
        educationalSupport: true,
        edaHostSupport: false,
      },
      {
        code: 'mem_cf_inv',
        label: 'Inversion Coupling Fault (CFin)',
        behaviorSummary: 'A rising transition on an aggressor cell inverts the victim cell bit.',
        educationalSupport: true,
        edaHostSupport: false,
      },
      {
        code: 'mem_rw_fault',
        label: 'Read/Write Operation Fault',
        behaviorSummary:
          'Read operation corrupts (inverts) the targeted bit on read-back (educational read-disturb/sense-amp abstraction).',
        educationalSupport: true,
        edaHostSupport: false,
      },
    ],
    overview:
      'Embedded SRAM and register files exhibit specialized structural and interaction faults beyond single-gate stuck-at faults. Deterministic March algorithms (Stage 6.15) are designed to excite and detect these fault classes.',
    evaluationExplanation:
      'Each memory fault model alters how writes, reads, or address decoding behave inside the educational behavioral array, and the MBIST comparator flags any address whose read-back differs from the expected March background.',
    assumptions: [
      'Operates strictly on the Stage 6.15/6.16 educational behavioral array (4–64 words).',
      'Supported classes: SAF0, SAF1, TF (0→1 / 1→0), educational Address Decoder Aliasing (AF), CFin, and educational Read/Write fault.',
    ],
    limitations:
      'This is NOT a foundry SRAM macro, bitcell SPICE netlist, or retention/temperature-stress test. Physical SRAM signoff requires foundry MBIST compilers and silicon characterization.',
    siliconDisclaimer: SILICON_DEFECT_DISCLAIMER,
  },
];

export const EDUCATIONAL_CIRCUITS: EducationalCircuitSpec[] = [
  {
    id: 'and_gate',
    name: '2-Input AND Gate',
    category: 'combinational',
    moduleName: 'edu_and2',
    summary: 'Fundamental 2-input AND gate (Y = A & B) demonstrating controlling value (0) and sensitization.',
    inputs: ['A', 'B'],
    outputs: ['Y'],
    signals: [
      { id: 'A', label: 'Input A', direction: 'input', moduleName: 'edu_and2', logicBlock: 'Primary Input', verilogLineRef: 2, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'bridge_and', 'bridge_or', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 2 },
      { id: 'B', label: 'Input B', direction: 'input', moduleName: 'edu_and2', logicBlock: 'Primary Input', verilogLineRef: 3, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'bridge_and', 'bridge_or', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 2 },
      { id: 'Y', label: 'Output Y', direction: 'output', moduleName: 'edu_and2', logicBlock: 'AND2 Core', verilogLineRef: 6, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 2, cc1: 3, co: 0 },
    ],
    defaultVectors: [
      { A: 0, B: 0 },
      { A: 0, B: 1 },
      { A: 1, B: 0 },
      { A: 1, B: 1 },
    ],
    defaultVerilog: `module edu_and2 (\n  input  wire A,\n  input  wire B,\n  output wire Y\n);\n  assign Y = A & B;\nendmodule\n`,
  },
  {
    id: 'or_gate',
    name: '2-Input OR Gate',
    category: 'combinational',
    moduleName: 'edu_or2',
    summary: 'Fundamental 2-input OR gate (Y = A | B) with controlling value (1) sensitization.',
    inputs: ['A', 'B'],
    outputs: ['Y'],
    signals: [
      { id: 'A', label: 'Input A', direction: 'input', moduleName: 'edu_or2', logicBlock: 'Primary Input', verilogLineRef: 2, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'bridge_and', 'bridge_or', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 2 },
      { id: 'B', label: 'Input B', direction: 'input', moduleName: 'edu_or2', logicBlock: 'Primary Input', verilogLineRef: 3, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'bridge_and', 'bridge_or', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 2 },
      { id: 'Y', label: 'Output Y', direction: 'output', moduleName: 'edu_or2', logicBlock: 'OR2 Core', verilogLineRef: 6, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 3, cc1: 2, co: 0 },
    ],
    defaultVectors: [
      { A: 0, B: 0 },
      { A: 0, B: 1 },
      { A: 1, B: 0 },
      { A: 1, B: 1 },
    ],
    defaultVerilog: `module edu_or2 (\n  input  wire A,\n  input  wire B,\n  output wire Y\n);\n  assign Y = A | B;\nendmodule\n`,
  },
  {
    id: 'xor_gate',
    name: '2-Input XOR Gate',
    category: 'combinational',
    moduleName: 'edu_xor2',
    summary: 'Non-controlling parity gate (Y = A ^ B) where every single-input toggle propagates directly to Y.',
    inputs: ['A', 'B'],
    outputs: ['Y'],
    signals: [
      { id: 'A', label: 'Input A', direction: 'input', moduleName: 'edu_xor2', logicBlock: 'Primary Input', verilogLineRef: 2, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'bridge_and', 'bridge_or', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 2 },
      { id: 'B', label: 'Input B', direction: 'input', moduleName: 'edu_xor2', logicBlock: 'Primary Input', verilogLineRef: 3, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'bridge_and', 'bridge_or', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 2 },
      { id: 'Y', label: 'Output Y', direction: 'output', moduleName: 'edu_xor2', logicBlock: 'XOR2 Core', verilogLineRef: 6, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 3, cc1: 3, co: 0 },
    ],
    defaultVectors: [
      { A: 0, B: 0 },
      { A: 0, B: 1 },
      { A: 1, B: 0 },
      { A: 1, B: 1 },
    ],
    defaultVerilog: `module edu_xor2 (\n  input  wire A,\n  input  wire B,\n  output wire Y\n);\n  assign Y = A ^ B;\nendmodule\n`,
  },
  {
    id: 'mux2to1',
    name: '2:1 Multiplexer',
    category: 'combinational',
    moduleName: 'edu_mux2to1',
    summary: 'Data selector (Y = SEL ? D1 : D0) with internal inverted-select and path-gating nodes.',
    inputs: ['D0', 'D1', 'SEL'],
    outputs: ['Y'],
    signals: [
      { id: 'D0', label: 'Data D0', direction: 'input', moduleName: 'edu_mux2to1', logicBlock: 'Data Input', verilogLineRef: 2, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'bridge_and', 'bridge_or', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 4 },
      { id: 'D1', label: 'Data D1', direction: 'input', moduleName: 'edu_mux2to1', logicBlock: 'Data Input', verilogLineRef: 3, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'bridge_and', 'bridge_or', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 4 },
      { id: 'SEL', label: 'Select SEL', direction: 'input', moduleName: 'edu_mux2to1', logicBlock: 'Control Input', verilogLineRef: 4, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 5 },
      { id: 'N_P0', label: 'Internal Path0 (D0 & ~SEL)', direction: 'internal', moduleName: 'edu_mux2to1', logicBlock: 'Path0 Gate', verilogLineRef: 7, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 2, cc1: 4, co: 3 },
      { id: 'N_P1', label: 'Internal Path1 (D1 & SEL)', direction: 'internal', moduleName: 'edu_mux2to1', logicBlock: 'Path1 Gate', verilogLineRef: 8, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 2, cc1: 3, co: 3 },
      { id: 'Y', label: 'Output Y', direction: 'output', moduleName: 'edu_mux2to1', logicBlock: 'Output OR', verilogLineRef: 9, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 5, cc1: 4, co: 0 },
    ],
    defaultVectors: [
      { D0: 0, D1: 1, SEL: 0 },
      { D0: 1, D1: 0, SEL: 0 },
      { D0: 1, D1: 0, SEL: 1 },
      { D0: 0, D1: 1, SEL: 1 },
      { D0: 0, D1: 0, SEL: 0 },
      { D0: 1, D1: 1, SEL: 1 },
    ],
    defaultVerilog: `module edu_mux2to1 (\n  input  wire D0,\n  input  wire D1,\n  input  wire SEL,\n  output wire Y\n);\n  wire n_p0 = D0 & ~SEL;\n  wire n_p1 = D1 & SEL;\n  assign Y = n_p0 | n_p1;\nendmodule\n`,
  },
  {
    id: 'half_adder',
    name: 'Half Adder',
    category: 'combinational',
    moduleName: 'edu_half_adder',
    summary: 'Single-bit arithmetic block (SUM = A ^ B, CARRY = A & B) with dual observable outputs.',
    inputs: ['A', 'B'],
    outputs: ['SUM', 'CARRY'],
    signals: [
      { id: 'A', label: 'Input A', direction: 'input', moduleName: 'edu_half_adder', logicBlock: 'Primary Input', verilogLineRef: 2, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'bridge_and', 'bridge_or', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 2 },
      { id: 'B', label: 'Input B', direction: 'input', moduleName: 'edu_half_adder', logicBlock: 'Primary Input', verilogLineRef: 3, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'bridge_and', 'bridge_or', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 2 },
      { id: 'SUM', label: 'Output SUM', direction: 'output', moduleName: 'edu_half_adder', logicBlock: 'Sum XOR', verilogLineRef: 7, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 3, cc1: 3, co: 0 },
      { id: 'CARRY', label: 'Output CARRY', direction: 'output', moduleName: 'edu_half_adder', logicBlock: 'Carry AND', verilogLineRef: 8, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 2, cc1: 3, co: 0 },
    ],
    defaultVectors: [
      { A: 0, B: 0 },
      { A: 0, B: 1 },
      { A: 1, B: 0 },
      { A: 1, B: 1 },
    ],
    defaultVerilog: `module edu_half_adder (\n  input  wire A,\n  input  wire B,\n  output wire SUM,\n  output wire CARRY\n);\n  assign SUM   = A ^ B;\n  assign CARRY = A & B;\nendmodule\n`,
  },
  {
    id: 'full_adder',
    name: 'Full Adder',
    category: 'combinational',
    moduleName: 'edu_full_adder',
    summary: '3-input arithmetic stage with internal propagate (P = A ^ B), generate (G = A & B), and carry-out paths.',
    inputs: ['A', 'B', 'CIN'],
    outputs: ['SUM', 'COUT'],
    signals: [
      { id: 'A', label: 'Input A', direction: 'input', moduleName: 'edu_full_adder', logicBlock: 'Primary Input', verilogLineRef: 2, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'bridge_and', 'bridge_or', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 4 },
      { id: 'B', label: 'Input B', direction: 'input', moduleName: 'edu_full_adder', logicBlock: 'Primary Input', verilogLineRef: 3, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'bridge_and', 'bridge_or', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 4 },
      { id: 'CIN', label: 'Carry-In CIN', direction: 'input', moduleName: 'edu_full_adder', logicBlock: 'Carry Input', verilogLineRef: 4, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 3 },
      { id: 'N_P', label: 'Propagate P (A ^ B)', direction: 'internal', moduleName: 'edu_full_adder', logicBlock: 'Propagate Logic', verilogLineRef: 8, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 3, cc1: 3, co: 2 },
      { id: 'N_G', label: 'Generate G (A & B)', direction: 'internal', moduleName: 'edu_full_adder', logicBlock: 'Generate Logic', verilogLineRef: 9, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 2, cc1: 3, co: 3 },
      { id: 'N_PC', label: 'Carry Term (P & CIN)', direction: 'internal', moduleName: 'edu_full_adder', logicBlock: 'Carry Combine', verilogLineRef: 10, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 3, cc1: 5, co: 3 },
      { id: 'SUM', label: 'Output SUM', direction: 'output', moduleName: 'edu_full_adder', logicBlock: 'Sum Stage', verilogLineRef: 11, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 5, cc1: 5, co: 0 },
      { id: 'COUT', label: 'Output COUT', direction: 'output', moduleName: 'edu_full_adder', logicBlock: 'Carry Out Stage', verilogLineRef: 12, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 6, cc1: 4, co: 0 },
    ],
    defaultVectors: [
      { A: 0, B: 0, CIN: 0 },
      { A: 0, B: 1, CIN: 0 },
      { A: 1, B: 0, CIN: 0 },
      { A: 1, B: 1, CIN: 0 },
      { A: 0, B: 0, CIN: 1 },
      { A: 0, B: 1, CIN: 1 },
      { A: 1, B: 0, CIN: 1 },
      { A: 1, B: 1, CIN: 1 },
    ],
    defaultVerilog: `module edu_full_adder (\n  input  wire A,\n  input  wire B,\n  input  wire CIN,\n  output wire SUM,\n  output wire COUT\n);\n  wire n_p  = A ^ B;\n  wire n_g  = A & B;\n  wire n_pc = n_p & CIN;\n  assign SUM  = n_p ^ CIN;\n  assign COUT = n_g | n_pc;\nendmodule\n`,
  },
  {
    id: 'counter_3bit',
    name: '3-Bit Synchronous Up Counter',
    category: 'sequential',
    moduleName: 'edu_counter_3bit',
    summary: 'Sequential 3-bit synchronous counter with reset and enable demonstrating multi-cycle state propagation.',
    inputs: ['RST', 'EN'],
    outputs: ['Q2', 'Q1', 'Q0', 'MAX'],
    signals: [
      { id: 'RST', label: 'Reset RST', direction: 'input', moduleName: 'edu_counter_3bit', logicBlock: 'Control Input', verilogLineRef: 3, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 2 },
      { id: 'EN', label: 'Enable EN', direction: 'input', moduleName: 'edu_counter_3bit', logicBlock: 'Control Input', verilogLineRef: 4, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'bridge_and', 'bridge_or', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 3 },
      { id: 'Q0', label: 'State Bit Q0', direction: 'state', moduleName: 'edu_counter_3bit', logicBlock: 'Bit0 Flip-Flop', verilogLineRef: 11, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 2, cc1: 3, co: 0 },
      { id: 'Q1', label: 'State Bit Q1', direction: 'state', moduleName: 'edu_counter_3bit', logicBlock: 'Bit1 Flip-Flop', verilogLineRef: 11, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 2, cc1: 5, co: 0 },
      { id: 'Q2', label: 'State Bit Q2', direction: 'state', moduleName: 'edu_counter_3bit', logicBlock: 'Bit2 Flip-Flop', verilogLineRef: 11, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 2, cc1: 8, co: 0 },
      { id: 'MAX', label: 'Terminal Count MAX', direction: 'output', moduleName: 'edu_counter_3bit', logicBlock: 'Overflow Decode', verilogLineRef: 13, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 3, cc1: 10, co: 0 },
    ],
    defaultVectors: [
      { RST: 1, EN: 0 },
      { RST: 0, EN: 1 },
      { RST: 0, EN: 1 },
      { RST: 0, EN: 1 },
      { RST: 0, EN: 1 },
      { RST: 0, EN: 1 },
      { RST: 0, EN: 1 },
      { RST: 0, EN: 1 },
      { RST: 0, EN: 1 },
      { RST: 0, EN: 0 },
    ],
    defaultVerilog: `module edu_counter_3bit (\n  input  wire       clk,\n  input  wire       RST,\n  input  wire       EN,\n  output reg  [2:0] Q,\n  output wire       MAX\n);\n  always @(posedge clk) begin\n    if (RST)     Q <= 3'd0;\n    else if (EN) Q <= Q + 3'd1;\n  end\n  assign MAX = &Q;\nendmodule\n`,
  },
  {
    id: 'register_4bit',
    name: '4-Bit Loadable Register',
    category: 'sequential',
    moduleName: 'edu_reg_4bit',
    summary: '4-bit synchronous register with reset, load enable, and even-parity output.',
    inputs: ['RST', 'LOAD', 'D3', 'D2', 'D1', 'D0'],
    outputs: ['Q3', 'Q2', 'Q1', 'Q0', 'PARITY'],
    signals: [
      { id: 'RST', label: 'Reset RST', direction: 'input', moduleName: 'edu_reg_4bit', logicBlock: 'Control Input', verilogLineRef: 3, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 2 },
      { id: 'LOAD', label: 'Load Enable LOAD', direction: 'input', moduleName: 'edu_reg_4bit', logicBlock: 'Control Input', verilogLineRef: 4, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 2 },
      { id: 'D0', label: 'Data In D0', direction: 'input', moduleName: 'edu_reg_4bit', logicBlock: 'Data Input', verilogLineRef: 5, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'bridge_and', 'bridge_or', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 3 },
      { id: 'D1', label: 'Data In D1', direction: 'input', moduleName: 'edu_reg_4bit', logicBlock: 'Data Input', verilogLineRef: 5, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'bridge_and', 'bridge_or', 'open_stuck_prev'], cc0: 1, cc1: 1, co: 3 },
      { id: 'Q0', label: 'Stored Q0', direction: 'state', moduleName: 'edu_reg_4bit', logicBlock: 'Register Bank', verilogLineRef: 11, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 2, cc1: 2, co: 0 },
      { id: 'Q1', label: 'Stored Q1', direction: 'state', moduleName: 'edu_reg_4bit', logicBlock: 'Register Bank', verilogLineRef: 11, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 2, cc1: 2, co: 0 },
      { id: 'Q2', label: 'Stored Q2', direction: 'state', moduleName: 'edu_reg_4bit', logicBlock: 'Register Bank', verilogLineRef: 11, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 2, cc1: 2, co: 0 },
      { id: 'Q3', label: 'Stored Q3', direction: 'state', moduleName: 'edu_reg_4bit', logicBlock: 'Register Bank', verilogLineRef: 11, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 2, cc1: 2, co: 0 },
      { id: 'PARITY', label: 'Parity Output', direction: 'output', moduleName: 'edu_reg_4bit', logicBlock: 'Parity Tree', verilogLineRef: 13, supportedFaults: ['sa0', 'sa1', 'str', 'stf', 'open_stuck_prev'], cc0: 5, cc1: 5, co: 0 },
    ],
    defaultVectors: [
      { RST: 1, LOAD: 0, D3: 0, D2: 0, D1: 0, D0: 0 },
      { RST: 0, LOAD: 1, D3: 1, D2: 0, D1: 1, D0: 0 },
      { RST: 0, LOAD: 0, D3: 0, D2: 1, D1: 0, D0: 1 },
      { RST: 0, LOAD: 1, D3: 0, D2: 1, D1: 0, D0: 1 },
      { RST: 0, LOAD: 1, D3: 1, D2: 1, D1: 1, D0: 1 },
      { RST: 0, LOAD: 1, D3: 0, D2: 0, D1: 0, D0: 0 },
    ],
    defaultVerilog: `module edu_reg_4bit (\n  input  wire       clk,\n  input  wire       RST,\n  input  wire       LOAD,\n  input  wire [3:0] D,\n  output reg  [3:0] Q,\n  output wire       PARITY\n);\n  always @(posedge clk) begin\n    if (RST)       Q <= 4'b0000;\n    else if (LOAD) Q <= D;\n  end\n  assign PARITY = ^Q;\nendmodule\n`,
  },
];

export function getEducationalCircuit(id: string): EducationalCircuitSpec | null {
  return EDUCATIONAL_CIRCUITS.find((c) => c.id === id) ?? null;
}
