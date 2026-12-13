export type VlsiCodingSectionId =
  | 'intro-languages-formats'
  | 'hardware-description-languages'
  | 'verification-simulation-languages'
  | 'scripting-automation-languages'
  | 'engineering-formats-files';

export type VlsiCodingLabKind =
  | 'sw-vs-hdl-explorer'
  | 'hdl-live-compare'
  | 'verification-lang-lab'
  | 'scripting-automation-lab'
  | 'file-format-inspector';

export interface VlsiCodingSectionMeta {
  id: VlsiCodingSectionId;
  order: 1 | 2 | 3 | 4 | 5;
  title: string;
  shortTitle: string;
  summary: string;
  keyFocus: string;
  accentText: string;
  accentBorder: string;
  accentBg: string;
}

export interface VlsiCodingConcept {
  title: string;
  beginnerExplanation: string;
  engineeringDepth: string;
  realUsage: string;
}

export interface VlsiCodingVisualStep {
  title: string;
  narration: string;
  takeaway: string;
}

export interface VlsiCodingTerm {
  term: string;
  meaning: string;
  example: string;
}

export interface VlsiCodingQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface VlsiCodingTopic {
  number: number;
  code: string;
  id: string;
  sectionId: VlsiCodingSectionId;
  title: string;
  tagline: string;
  estimatedMinutes: number;
  primaryUseCases: string[];
  fileExtensions: string[];
  industryTools: string[];
  codeSnippetTitle: string;
  codeLanguage: string;
  codeSnippet: string;
  labKind: VlsiCodingLabKind;
  labTitle: string;
  labPrompt: string;
  learningObjectives: string[];
  plainEnglishIntro: string;
  analogyTitle: string;
  analogyBody: string;
  coreConcepts: VlsiCodingConcept[];
  visualSteps: VlsiCodingVisualStep[];
  keyTerms: VlsiCodingTerm[];
  quiz: VlsiCodingQuiz[];
}
