export type ElecDigitalLabKind =
  | 'ee-domain-map'
  | 'units-prefix-lab'
  | 'circuit-elements-lab'
  | 'ohms-power-lab'
  | 'series-parallel-lab'
  | 'kirchhoff-lab'
  | 'rc-time-constant-lab'
  | 'rl-inductor-lab'
  | 'ac-dc-wave-lab'
  | 'analog-opamp-lab'
  | 'diode-rectifier-lab'
  | 'transistor-switch-amp-lab'
  | 'analog-to-digital-lab'
  | 'number-systems-lab'
  | 'boolean-gate-lab'
  | 'comb-mux-adder-lab'
  | 'seq-dff-counter-lab'
  | 'clock-timing-lab'
  | 'fsm-controller-lab'
  | 'digital-to-vlsi-lab';

export interface ElecDigitalConceptCard {
  title: string;
  beginnerExplanation: string;
  engineeringNote: string;
  realWorldExample: string;
}

export interface ElecDigitalVisualStep {
  title: string;
  narration: string;
  takeaway: string;
}

export interface ElecDigitalFormula {
  equation: string;
  name: string;
  meaning: string;
  variables: { symbol: string; meaning: string }[];
}

export interface ElecDigitalTerm {
  term: string;
  simpleMeaning: string;
  whereUsed: string;
}

export interface ElecDigitalQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ElecDigitalChapter {
  number: number;
  code: string;
  id: string;
  title: string;
  tagline: string;
  estimatedMinutes: number;
  labKind: ElecDigitalLabKind;
  labTitle: string;
  labPrompt: string;
  learningObjectives: string[];
  plainEnglishIntro: string;
  analogyTitle: string;
  analogyBody: string;
  coreConcepts: ElecDigitalConceptCard[];
  keyFormula?: ElecDigitalFormula;
  visualSteps: ElecDigitalVisualStep[];
  keyTerms: ElecDigitalTerm[];
  quiz: ElecDigitalQuizQuestion[];
}
