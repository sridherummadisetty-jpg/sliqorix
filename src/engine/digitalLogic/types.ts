export type LogicBit = 0 | 1;
export type SignalState = LogicBit | null;

export type GateType =
  | 'AND'
  | 'OR'
  | 'NOT'
  | 'NAND'
  | 'NOR'
  | 'XOR'
  | 'XNOR'
  | 'BUFFER';

export type CircuitNodeKind = 'INPUT' | 'OUTPUT' | 'GATE';
export type PinDirection = 'input' | 'output';

export interface PinSpec {
  id: string;
  label: string;
  direction: PinDirection;
}

export interface CircuitNode {
  id: string;
  kind: CircuitNodeKind;
  label: string;
  gateType?: GateType;
  value?: LogicBit;
  position: { x: number; y: number };
}

export interface CircuitWire {
  id: string;
  sourceNodeId: string;
  sourcePinId: string;
  targetNodeId: string;
  targetPinId: string;
}

export interface CircuitGraph {
  nodes: CircuitNode[];
  wires: CircuitWire[];
}

export type ValidationErrorCode =
  | 'UNCONNECTED_INPUT'
  | 'INVALID_DIRECTION'
  | 'OUTPUT_TO_OUTPUT'
  | 'INPUT_TO_INPUT'
  | 'MULTIPLE_DRIVERS'
  | 'INVALID_PIN'
  | 'COMBINATIONAL_LOOP'
  | 'UNCONNECTED_FINAL_OUTPUT'
  | 'NO_OUTPUT_INDICATOR';

export interface ValidationIssue {
  id: string;
  severity: 'error' | 'warning';
  code: ValidationErrorCode;
  nodeId?: string;
  pinId?: string;
  wireId?: string;
  title: string;
  explanation: string;
  expectedConnection: string;
  hint: string;
}

export interface ValidationResult {
  isValid: boolean;
  hasBlockingErrors: boolean;
  issues: ValidationIssue[];
  affectedNodeIds: string[];
  affectedWireIds: string[];
  affectedPins: Array<{ nodeId: string; pinId: string }>;
}

export interface CircuitEvaluationResult {
  validation: ValidationResult;
  nodeOutputValues: Record<string, SignalState>;
  pinValues: Record<string, Record<string, SignalState>>;
  wireValues: Record<string, SignalState>;
  primaryInputs: Array<{ nodeId: string; label: string; value: LogicBit }>;
  primaryOutputs: Array<{ nodeId: string; label: string; value: SignalState }>;
}

export interface TruthTableRow {
  inputValues: LogicBit[];
  outputValues: SignalState[];
  intermediateValues: SignalState[];
}

export interface TruthTableResult {
  ok: boolean;
  error?: string;
  inputHeaders: string[];
  outputHeaders: string[];
  intermediateHeaders: string[];
  rows: TruthTableRow[];
  validation: ValidationResult;
}

export interface IntermediateSignalExpression {
  nodeId: string;
  signalName: string;
  gateType: GateType;
  expression: string;
  wordExpression: string;
}

export interface OutputBooleanExpression {
  outputNodeId: string;
  outputLabel: string;
  symbolicExpression: string;
  wordExpression: string;
  simplifiedExpression: string | null;
  simplificationMethod: string | null;
  intermediateSteps: IntermediateSignalExpression[];
}

export interface BooleanExpressionResult {
  ok: boolean;
  error?: string;
  expressions: OutputBooleanExpression[];
  intermediateSignals: IntermediateSignalExpression[];
}

export interface GateMetadata {
  type: GateType;
  name: string;
  shortLabel: string;
  inputCount: 1 | 2;
  pins: PinSpec[];
  symbolicFormula: string;
  wordFormula: string;
  explanation: string;
  practicalApplication: string;
  truthTable: {
    headers: string[];
    rows: LogicBit[][];
  };
}

export interface PrebuiltExperimentSpec {
  id: string;
  title: string;
  category: 'Basic Gates' | 'Combinational Circuits';
  description: string;
  graph: CircuitGraph;
}

export interface ChallengeExpectedRow {
  inputs: Record<string, LogicBit>;
  outputs: Record<string, LogicBit>;
}

export interface ChallengeSpec {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate';
  problemStatement: string;
  inputNames: string[];
  outputNames: string[];
  allowedGates?: GateType[];
  constraintNote?: string;
  expectedRows: ChallengeExpectedRow[];
  hints: string[];
  starterGraph: CircuitGraph;
}

export interface ChallengeVerificationResult {
  passed: boolean;
  passedRows: number;
  totalRows: number;
  feedbackTitle: string;
  feedbackMessage: string;
  mismatches: Array<{
    rowInputs: Record<string, LogicBit>;
    expected: Record<string, LogicBit>;
    actual: Record<string, SignalState>;
  }>;
}

export interface SavedCircuitRecord {
  id: string;
  dbId?: number;
  title: string;
  description: string;
  formulaSummary: string;
  graph: CircuitGraph;
  updatedAt: string;
  source: 'postgresql' | 'local';
}
