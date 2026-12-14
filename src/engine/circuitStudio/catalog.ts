import { evaluateGate } from '../digitalLogic/gates.ts';
import type { GateType, LogicBit } from '../digitalLogic/types.ts';
import type {
  StudioComponentCategory,
  StudioComponentDefinition,
  StudioComponentType,
} from './types.ts';

export const STUDIO_COMPONENT_CATEGORIES: StudioComponentCategory[] = [
  'Basic Logic Gates',
  'Input Components',
  'Output Components',
  'Combinational Components',
  'Sequential Components',
];

const TWO_INPUT_PINS = [
  { id: 'a', label: 'A', direction: 'input' as const },
  { id: 'b', label: 'B', direction: 'input' as const },
  { id: 'y', label: 'Y', direction: 'output' as const },
];

const ONE_INPUT_PINS = [
  { id: 'a', label: 'A', direction: 'input' as const },
  { id: 'y', label: 'Y', direction: 'output' as const },
];

export const STUDIO_COMPONENT_CATALOG: StudioComponentDefinition[] = [
  // Basic Logic Gates (8)
  {
    type: 'AND',
    name: 'AND Gate',
    shortLabel: 'AND',
    category: 'Basic Logic Gates',
    supported: true,
    rotatable: true,
    description: 'Outputs 1 only when both A and B inputs are 1.',
    pins: TWO_INPUT_PINS,
    gateType: 'AND',
  },
  {
    type: 'OR',
    name: 'OR Gate',
    shortLabel: 'OR',
    category: 'Basic Logic Gates',
    supported: true,
    rotatable: true,
    description: 'Outputs 1 when either A or B (or both) are 1.',
    pins: TWO_INPUT_PINS,
    gateType: 'OR',
  },
  {
    type: 'NOT',
    name: 'NOT Gate',
    shortLabel: 'NOT',
    category: 'Basic Logic Gates',
    supported: true,
    rotatable: true,
    description: 'Inverts input A onto output Y.',
    pins: ONE_INPUT_PINS,
    gateType: 'NOT',
  },
  {
    type: 'NAND',
    name: 'NAND Gate',
    shortLabel: 'NAND',
    category: 'Basic Logic Gates',
    supported: true,
    rotatable: true,
    description: 'Universal gate outputting 0 only when both inputs are 1.',
    pins: TWO_INPUT_PINS,
    gateType: 'NAND',
  },
  {
    type: 'NOR',
    name: 'NOR Gate',
    shortLabel: 'NOR',
    category: 'Basic Logic Gates',
    supported: true,
    rotatable: true,
    description: 'Universal gate outputting 1 only when both inputs are 0.',
    pins: TWO_INPUT_PINS,
    gateType: 'NOR',
  },
  {
    type: 'XOR',
    name: 'XOR Gate',
    shortLabel: 'XOR',
    category: 'Basic Logic Gates',
    supported: true,
    rotatable: true,
    description: 'Outputs 1 when inputs A and B have different binary values.',
    pins: TWO_INPUT_PINS,
    gateType: 'XOR',
  },
  {
    type: 'XNOR',
    name: 'XNOR Gate',
    shortLabel: 'XNOR',
    category: 'Basic Logic Gates',
    supported: true,
    rotatable: true,
    description: 'Outputs 1 when inputs A and B match.',
    pins: TWO_INPUT_PINS,
    gateType: 'XNOR',
  },
  {
    type: 'BUFFER',
    name: 'Buffer Gate',
    shortLabel: 'BUF',
    category: 'Basic Logic Gates',
    supported: true,
    rotatable: true,
    description: 'Drives output Y with the exact value of input A.',
    pins: ONE_INPUT_PINS,
    gateType: 'BUFFER',
  },

  // Input Components
  {
    type: 'INPUT_SWITCH',
    name: 'Input Switch',
    shortLabel: 'SW',
    category: 'Input Components',
    supported: true,
    rotatable: true,
    description: 'Interactive binary toggle switch producing 0 or 1.',
    pins: [{ id: 'out', label: 'OUT', direction: 'output' }],
  },
  {
    type: 'LOGIC_0',
    name: 'Logic 0',
    shortLabel: '0',
    category: 'Input Components',
    supported: true,
    rotatable: true,
    description: 'Constant LOW (0) ground tie-off source.',
    pins: [{ id: 'out', label: '0', direction: 'output' }],
  },
  {
    type: 'LOGIC_1',
    name: 'Logic 1',
    shortLabel: '1',
    category: 'Input Components',
    supported: true,
    rotatable: true,
    description: 'Constant HIGH (1) supply tie-off source.',
    pins: [{ id: 'out', label: '1', direction: 'output' }],
  },
  {
    type: 'CLOCK_INPUT',
    name: 'Clock Input',
    shortLabel: 'CLK',
    category: 'Input Components',
    supported: false,
    plannedReason: 'Planned — Time-stepped clocked waveform evaluation arrives in sequential simulation.',
    rotatable: false,
    description: 'Periodic square-wave clock generator (Planned).',
    pins: [{ id: 'out', label: 'CLK', direction: 'output' }],
  },

  // Output Components
  {
    type: 'LED',
    name: 'LED',
    shortLabel: 'LED',
    category: 'Output Components',
    supported: true,
    rotatable: true,
    description: 'Visual status LED lighting ON for Logic 1 and OFF for Logic 0.',
    pins: [{ id: 'in', label: 'IN', direction: 'input' }],
  },
  {
    type: 'OUTPUT_INDICATOR',
    name: 'Output Indicator',
    shortLabel: 'OUT',
    category: 'Output Components',
    supported: true,
    rotatable: true,
    description: 'Labeled primary binary output terminal.',
    pins: [{ id: 'in', label: 'IN', direction: 'input' }],
  },
  {
    type: 'DIGITAL_PROBE',
    name: 'Digital Probe',
    shortLabel: 'PROBE',
    category: 'Output Components',
    supported: true,
    rotatable: true,
    description: 'Diagnostic signal probe reading 1, 0, or ? on any net.',
    pins: [{ id: 'in', label: 'IN', direction: 'input' }],
  },

  // Combinational Components (Selected active + Planned clearly labeled)
  {
    type: 'HALF_ADDER',
    name: 'Half Adder',
    shortLabel: 'HA',
    category: 'Combinational Components',
    supported: true,
    rotatable: true,
    description: 'Adds 1-bit A and B into SUM (A^B) and CARRY (A·B).',
    pins: [
      { id: 'a', label: 'A', direction: 'input' },
      { id: 'b', label: 'B', direction: 'input' },
      { id: 'sum', label: 'SUM', direction: 'output' },
      { id: 'carry', label: 'CRY', direction: 'output' },
    ],
  },
  {
    type: 'FULL_ADDER',
    name: 'Full Adder',
    shortLabel: 'FA',
    category: 'Combinational Components',
    supported: true,
    rotatable: true,
    description: 'Adds A, B, and CIN into SUM and COUT.',
    pins: [
      { id: 'a', label: 'A', direction: 'input' },
      { id: 'b', label: 'B', direction: 'input' },
      { id: 'cin', label: 'CIN', direction: 'input' },
      { id: 'sum', label: 'SUM', direction: 'output' },
      { id: 'cout', label: 'COUT', direction: 'output' },
    ],
  },
  {
    type: 'MUX_2TO1',
    name: '2:1 Multiplexer',
    shortLabel: 'MUX',
    category: 'Combinational Components',
    supported: true,
    rotatable: true,
    description: 'Selects D0 when SEL=0 or D1 when SEL=1 onto Y.',
    pins: [
      { id: 'd0', label: 'D0', direction: 'input' },
      { id: 'd1', label: 'D1', direction: 'input' },
      { id: 'sel', label: 'SEL', direction: 'input' },
      { id: 'y', label: 'Y', direction: 'output' },
    ],
  },
  {
    type: 'DECODER_2TO4',
    name: '2-to-4 Decoder',
    shortLabel: 'DEC',
    category: 'Combinational Components',
    supported: true,
    rotatable: true,
    description: 'Decodes (A1, A0) into active-high one-hot Y0..Y3 outputs.',
    pins: [
      { id: 'a1', label: 'A1', direction: 'input' },
      { id: 'a0', label: 'A0', direction: 'input' },
      { id: 'y0', label: 'Y0', direction: 'output' },
      { id: 'y1', label: 'Y1', direction: 'output' },
      { id: 'y2', label: 'Y2', direction: 'output' },
      { id: 'y3', label: 'Y3', direction: 'output' },
    ],
  },
  {
    type: 'DEMUX_1TO2',
    name: 'Demultiplexer',
    shortLabel: 'DEMUX',
    category: 'Combinational Components',
    supported: false,
    plannedReason: 'Planned — Multi-output demultiplexer block scheduled for upcoming release.',
    rotatable: false,
    description: 'Routes single data input onto selectable outputs (Planned).',
    pins: [
      { id: 'din', label: 'DIN', direction: 'input' },
      { id: 'sel', label: 'SEL', direction: 'input' },
      { id: 'y0', label: 'Y0', direction: 'output' },
      { id: 'y1', label: 'Y1', direction: 'output' },
    ],
  },
  {
    type: 'ENCODER_4TO2',
    name: 'Encoder',
    shortLabel: 'ENC',
    category: 'Combinational Components',
    supported: false,
    plannedReason: 'Planned — Priority encoder block scheduled for upcoming release.',
    rotatable: false,
    description: 'Encodes active input lines to binary index (Planned).',
    pins: [
      { id: 'i0', label: 'I0', direction: 'input' },
      { id: 'i1', label: 'I1', direction: 'input' },
      { id: 'y0', label: 'Y0', direction: 'output' },
    ],
  },
  {
    type: 'COMPARATOR_1BIT',
    name: 'Comparator',
    shortLabel: 'CMP',
    category: 'Combinational Components',
    supported: false,
    plannedReason: 'Planned — Magnitude comparator block scheduled for upcoming release.',
    rotatable: false,
    description: 'Compares A > B, A == B, and A < B (Planned).',
    pins: [
      { id: 'a', label: 'A', direction: 'input' },
      { id: 'b', label: 'B', direction: 'input' },
      { id: 'eq', label: 'EQ', direction: 'output' },
    ],
  },

  // Sequential Components (All Planned — cleanly labeled)
  {
    type: 'SR_LATCH',
    name: 'SR Latch',
    shortLabel: 'SR',
    category: 'Sequential Components',
    supported: false,
    plannedReason: 'Planned — Bistable latch feedback evaluation requires sequential engine.',
    rotatable: false,
    description: 'Set-Reset bistable memory latch (Planned).',
    pins: [
      { id: 's', label: 'S', direction: 'input' },
      { id: 'r', label: 'R', direction: 'input' },
      { id: 'q', label: 'Q', direction: 'output' },
    ],
  },
  {
    type: 'D_FLIP_FLOP',
    name: 'D Flip-Flop',
    shortLabel: 'DFF',
    category: 'Sequential Components',
    supported: false,
    plannedReason: 'Planned — Edge-triggered sequential state requires clock-stepped engine.',
    rotatable: false,
    description: 'Positive-edge-triggered D flip-flop (Planned).',
    pins: [
      { id: 'd', label: 'D', direction: 'input' },
      { id: 'clk', label: 'CLK', direction: 'input' },
      { id: 'q', label: 'Q', direction: 'output' },
    ],
  },
  {
    type: 'JK_FLIP_FLOP',
    name: 'JK Flip-Flop',
    shortLabel: 'JKFF',
    category: 'Sequential Components',
    supported: false,
    plannedReason: 'Planned — Edge-triggered sequential state requires clock-stepped engine.',
    rotatable: false,
    description: 'Universal J-K flip-flop with toggle mode (Planned).',
    pins: [
      { id: 'j', label: 'J', direction: 'input' },
      { id: 'k', label: 'K', direction: 'input' },
      { id: 'clk', label: 'CLK', direction: 'input' },
      { id: 'q', label: 'Q', direction: 'output' },
    ],
  },
  {
    type: 'REGISTER',
    name: 'Register',
    shortLabel: 'REG',
    category: 'Sequential Components',
    supported: false,
    plannedReason: 'Planned — Multi-bit synchronous register storage.',
    rotatable: false,
    description: 'Multi-bit parallel-load clocked register (Planned).',
    pins: [
      { id: 'd', label: 'D', direction: 'input' },
      { id: 'clk', label: 'CLK', direction: 'input' },
      { id: 'q', label: 'Q', direction: 'output' },
    ],
  },
  {
    type: 'COUNTER',
    name: 'Counter',
    shortLabel: 'CNT',
    category: 'Sequential Components',
    supported: false,
    plannedReason: 'Planned — Synchronous binary counter requires clocked evaluation.',
    rotatable: false,
    description: 'Clocked binary up-counter (Planned).',
    pins: [
      { id: 'en', label: 'EN', direction: 'input' },
      { id: 'clk', label: 'CLK', direction: 'input' },
      { id: 'q', label: 'Q', direction: 'output' },
    ],
  },
];

export const STUDIO_COMPONENT_MAP: Record<StudioComponentType, StudioComponentDefinition> =
  STUDIO_COMPONENT_CATALOG.reduce(
    (acc, def) => {
      acc[def.type] = def;
      return acc;
    },
    {} as Record<StudioComponentType, StudioComponentDefinition>,
  );

export function getComponentDefinition(type: StudioComponentType): StudioComponentDefinition {
  return STUDIO_COMPONENT_MAP[type];
}

export function isBasicGateType(type: StudioComponentType): type is GateType {
  return (
    type === 'AND' ||
    type === 'OR' ||
    type === 'NOT' ||
    type === 'NAND' ||
    type === 'NOR' ||
    type === 'XOR' ||
    type === 'XNOR' ||
    type === 'BUFFER'
  );
}

export function isInputSourceType(type: StudioComponentType): boolean {
  return type === 'INPUT_SWITCH' || type === 'LOGIC_0' || type === 'LOGIC_1';
}

export function isOutputSinkType(type: StudioComponentType): boolean {
  return type === 'LED' || type === 'OUTPUT_INDICATOR' || type === 'DIGITAL_PROBE';
}

export function evaluateComponentOutputs(
  type: StudioComponentType,
  inputMap: Record<string, LogicBit>,
): Record<string, LogicBit> {
  if (isBasicGateType(type)) {
    const def = getComponentDefinition(type);
    const vals =
      def.pins.filter((p) => p.direction === 'input').length === 1
        ? [inputMap['a'] ?? 0]
        : [inputMap['a'] ?? 0, inputMap['b'] ?? 0];
    return { y: evaluateGate(type, vals) };
  }

  switch (type) {
    case 'HALF_ADDER': {
      const a = inputMap['a'] ?? 0;
      const b = inputMap['b'] ?? 0;
      return {
        sum: (a !== b ? 1 : 0) as LogicBit,
        carry: (a === 1 && b === 1 ? 1 : 0) as LogicBit,
      };
    }
    case 'FULL_ADDER': {
      const a = inputMap['a'] ?? 0;
      const b = inputMap['b'] ?? 0;
      const cin = inputMap['cin'] ?? 0;
      const total = a + b + cin;
      return {
        sum: (total % 2) as LogicBit,
        cout: (total >= 2 ? 1 : 0) as LogicBit,
      };
    }
    case 'MUX_2TO1': {
      const d0 = inputMap['d0'] ?? 0;
      const d1 = inputMap['d1'] ?? 0;
      const sel = inputMap['sel'] ?? 0;
      return {
        y: (sel === 0 ? d0 : d1) as LogicBit,
      };
    }
    case 'DECODER_2TO4': {
      const a1 = inputMap['a1'] ?? 0;
      const a0 = inputMap['a0'] ?? 0;
      return {
        y0: (a1 === 0 && a0 === 0 ? 1 : 0) as LogicBit,
        y1: (a1 === 0 && a0 === 1 ? 1 : 0) as LogicBit,
        y2: (a1 === 1 && a0 === 0 ? 1 : 0) as LogicBit,
        y3: (a1 === 1 && a0 === 1 ? 1 : 0) as LogicBit,
      };
    }
    default:
      return {};
  }
}
