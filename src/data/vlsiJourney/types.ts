export type VlsiPhaseNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type VlsiJourneyLabKind =
  | 'ppa-product-planner'
  | 'arch-rtl-explorer'
  | 'verification-cdc-upf'
  | 'synthesis-dft-sta'
  | 'physical-design-flow'
  | 'fab-litho-yield'
  | 'package-ate-shmoo';

export interface VlsiPhaseMeta {
  number: VlsiPhaseNumber;
  code: string;
  id: string;
  title: string;
  shortTitle: string;
  summary: string;
  accentText: string;
  accentBorder: string;
  accentBg: string;
  keyDeliverable: string;
}

export interface VlsiStageConcept {
  title: string;
  beginnerExplanation: string;
  engineeringNote: string;
  realWorldExample: string;
}

export interface VlsiStageVisualStep {
  title: string;
  narration: string;
  takeaway: string;
}

export interface VlsiStageTerm {
  term: string;
  simpleMeaning: string;
  whereUsed: string;
}

export interface VlsiStageQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface VlsiStageItem {
  number: number;
  code: string;
  id: string;
  phaseNumber: VlsiPhaseNumber;
  title: string;
  tagline: string;
  estimatedMinutes: number;
  inputs: string[];
  outputs: string[];
  tools: string[];
  labKind: VlsiJourneyLabKind;
  labTitle: string;
  labPrompt: string;
  learningObjectives: string[];
  plainEnglishIntro: string;
  analogyTitle: string;
  analogyBody: string;
  coreConcepts: VlsiStageConcept[];
  visualSteps: VlsiStageVisualStep[];
  keyTerms: VlsiStageTerm[];
  quiz: VlsiStageQuiz[];
}
