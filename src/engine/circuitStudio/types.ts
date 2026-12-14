import type { GateType, LogicBit, PinDirection, SignalState } from '../digitalLogic/types.ts';

export type StudioComponentCategory =
  | 'Basic Logic Gates'
  | 'Input Components'
  | 'Output Components'
  | 'Combinational Components'
  | 'Sequential Components';

export type StudioComponentType =
  | GateType
  | 'LOGIC_0'
  | 'LOGIC_1'
  | 'INPUT_SWITCH'
  | 'CLOCK_INPUT'
  | 'LED'
  | 'OUTPUT_INDICATOR'
  | 'DIGITAL_PROBE'
  | 'HALF_ADDER'
  | 'FULL_ADDER'
  | 'MUX_2TO1'
  | 'DECODER_2TO4'
  | 'DEMUX_1TO2'
  | 'ENCODER_4TO2'
  | 'COMPARATOR_1BIT'
  | 'SR_LATCH'
  | 'D_FLIP_FLOP'
  | 'JK_FLIP_FLOP'
  | 'REGISTER'
  | 'COUNTER';

export type RotationDegrees = 0 | 90 | 180 | 270;

export interface StudioPinSpec {
  id: string;
  label: string;
  direction: PinDirection;
}

export interface StudioComponentDefinition {
  type: StudioComponentType;
  name: string;
  shortLabel: string;
  category: StudioComponentCategory;
  supported: boolean;
  plannedReason?: string;
  rotatable: boolean;
  description: string;
  pins: StudioPinSpec[];
  gateType?: GateType;
}

export interface StudioComponentProperties {
  switchValue?: LogicBit;
  ledColor?: 'cyan' | 'emerald' | 'amber';
  note?: string;
}

export interface StudioComponentNode {
  id: string;
  componentType: StudioComponentType;
  name: string;
  position: { x: number; y: number };
  rotation: RotationDegrees;
  properties: StudioComponentProperties;
}

export interface StudioWire {
  id: string;
  sourceComponentId: string;
  sourcePinId: string;
  targetComponentId: string;
  targetPinId: string;
}

export interface StudioCircuitGraph {
  nodes: StudioComponentNode[];
  wires: StudioWire[];
}

export type StudioValidationSeverity = 'error' | 'warning' | 'info';

export type StudioValidationCode =
  | 'READY'
  | 'UNCONNECTED_INPUT'
  | 'UNCONNECTED_OUTPUT'
  | 'INVALID_PIN'
  | 'OUTPUT_TO_OUTPUT'
  | 'INPUT_TO_INPUT'
  | 'INVALID_DIRECTION'
  | 'MULTIPLE_DRIVERS'
  | 'COMBINATIONAL_LOOP'
  | 'PLANNED_COMPONENT'
  | 'NO_OUTPUT_COMPONENT';

export interface StudioValidationIssue {
  id: string;
  severity: StudioValidationSeverity;
  code: StudioValidationCode;
  componentId?: string;
  pinId?: string;
  wireId?: string;
  whatIsWrong: string;
  affectedItem: string;
  whyItMatters: string;
  howToFix: string;
}

export interface StudioValidationResult {
  isValid: boolean;
  hasBlockingErrors: boolean;
  statusLabel: string;
  issues: StudioValidationIssue[];
  errorComponentIds: string[];
  errorWireIds: string[];
  errorPins: Array<{ componentId: string; pinId: string }>;
}

export interface StudioEvaluationResult {
  validation: StudioValidationResult;
  pinValues: Record<string, Record<string, SignalState>>;
  wireValues: Record<string, SignalState>;
  inputSignals: Array<{ componentId: string; name: string; value: LogicBit }>;
  outputSignals: Array<{
    componentId: string;
    name: string;
    componentType: StudioComponentType;
    value: SignalState;
  }>;
}

export interface StudioCircuitSummary {
  totalComponents: number;
  logicGateCount: number;
  inputSignalCount: number;
  outputSignalCount: number;
  connectionCount: number;
  validationStatus: 'Ready' | 'Warnings' | 'Errors';
  derivedExpressions: Array<{
    componentId: string;
    outputName: string;
    symbolicExpression: string;
    simplifiedExpression: string | null;
    simplificationMethod: string | null;
  }>;
  connectionList: Array<{
    wireId: string;
    fromLabel: string;
    toLabel: string;
    signalState: SignalState;
    hasError: boolean;
  }>;
}

export interface StudioDocumentedJson {
  format: 'vlsi-studio-circuit-studio/v1';
  exportedAt: string;
  circuit: {
    name: string;
    description: string;
    graph: StudioCircuitGraph;
  };
}

export interface SavedStudioProject {
  id: string;
  dbId?: number;
  name: string;
  description: string;
  graph: StudioCircuitGraph;
  updatedAt: string;
  source: 'postgresql' | 'local';
}

export interface StudioActivityEntry {
  id: string;
  timestamp: string;
  action: string;
  detail: string;
}
