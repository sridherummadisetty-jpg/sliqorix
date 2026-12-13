export type VlsiLabSectionId =
  | 'intro-vlsi-labs'
  | 'semiconductor-physics-labs'
  | 'digital-circuit-labs'
  | 'hdl-verification-labs'
  | 'physical-design-labs';

export type VlsiLabEngineKind =
  | 'lab-bench-setup'
  | 'semiconductor-sim-suite'
  | 'digital-circuit-sim-suite'
  | 'hdl-verif-sim-suite'
  | 'physical-chip-sim-suite';

export interface VlsiLabConcept {
  title: string;
  beginnerExplanation: string;
  engineeringDepth: string;
  experimentTip: string;
}

export interface VlsiLabVisualStep {
  title: string;
  caption: string;
  highlightNode: number;
}

export interface VlsiLabTerm {
  term: string;
  meaning: string;
}

export interface VlsiLabQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface VlsiLabSectionMeta {
  id: VlsiLabSectionId;
  title: string;
  shortTitle: string;
  summary: string;
  keyFocus: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
}

export interface VlsiLabTopic {
  id: string;
  number: number;
  code: string;
  sectionId: VlsiLabSectionId;
  title: string;
  tagline: string;
  estimatedMinutes: number;
  plainEnglishIntro: string;
  analogyTitle: string;
  analogyBody: string;
  learningObjectives: string[];
  labEquipment: string[];
  measuredOutputs: string[];
  procedureChecklist: string[];
  codeLabel: string;
  codeTitle: string;
  codeSnippet: string;
  coreConcepts: VlsiLabConcept[];
  visualTitle: string;
  visualSteps: VlsiLabVisualStep[];
  labEngine: VlsiLabEngineKind;
  labInstrumentTitle: string;
  keyTerms: VlsiLabTerm[];
  quiz: VlsiLabQuizQuestion[];
}
