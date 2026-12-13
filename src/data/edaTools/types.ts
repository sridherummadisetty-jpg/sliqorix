export type EdaSectionId =
  | 'eda-fundamentals'
  | 'front-end-tools'
  | 'synthesis-implementation-tools'
  | 'specialist-tools'
  | 'engineering-infrastructure';

export type EdaLabKind =
  | 'eda-flow-workbench'
  | 'frontend-debug-lab'
  | 'pnr-sta-optimizer'
  | 'specialist-tools-lab'
  | 'eda-infra-scheduler';

export interface EdaConcept {
  title: string;
  beginnerExplanation: string;
  engineeringDepth: string;
  realUsage: string;
}

export interface EdaVisualStep {
  title: string;
  caption: string;
  highlightNode: number;
}

export interface EdaKeyTerm {
  term: string;
  meaning: string;
}

export interface EdaQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface EdaSectionMeta {
  id: EdaSectionId;
  title: string;
  shortTitle: string;
  summary: string;
  keyFocus: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
}

export interface EdaTopic {
  id: string;
  number: number;
  code: string;
  sectionId: EdaSectionId;
  title: string;
  tagline: string;
  estimatedMinutes: number;
  plainEnglishIntro: string;
  analogyTitle: string;
  analogyBody: string;
  learningObjectives: string[];
  commercialTools: string[];
  openSourceTools: string[];
  inputsAndOutputs: string[];
  commandTitle: string;
  commandLanguage: string;
  commandSnippet: string;
  coreConcepts: EdaConcept[];
  visualTitle: string;
  visualSteps: EdaVisualStep[];
  labKind: EdaLabKind;
  labTitle: string;
  keyTerms: EdaKeyTerm[];
  quiz: EdaQuizQuestion[];
}
