export type IntroVlsiLabKind =
  | 'chip-teardown'
  | 'moore-scale'
  | 'industry-ecosystem'
  | 'doping-conductivity'
  | 'mosfet-switch'
  | 'cmos-gate-builder'
  | 'comb-vs-seq'
  | 'ic-comparator'
  | 'modern-soc-map'
  | 'fetch-decode-execute'
  | 'vlsi-flow-pipeline'
  | 'domain-matcher'
  | 'vlsi-code-viewer'
  | 'eda-toolchain-map'
  | 'career-roadmap';

export interface IntroVlsiConceptCard {
  title: string;
  beginnerExplanation: string;
  engineeringNote: string;
  realWorldExample: string;
}

export interface IntroVlsiVisualStep {
  title: string;
  narration: string;
  takeaway: string;
}

export interface IntroVlsiTerm {
  term: string;
  simpleMeaning: string;
  whereUsed: string;
}

export interface IntroVlsiQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface IntroVlsiChapter {
  number: number;
  code: string;
  id: string;
  title: string;
  tagline: string;
  estimatedMinutes: number;
  labKind: IntroVlsiLabKind;
  labTitle: string;
  labPrompt: string;
  learningObjectives: string[];
  plainEnglishIntro: string;
  analogyTitle: string;
  analogyBody: string;
  coreConcepts: IntroVlsiConceptCard[];
  visualSteps: IntroVlsiVisualStep[];
  keyTerms: IntroVlsiTerm[];
  quiz: IntroVlsiQuizQuestion[];
}
