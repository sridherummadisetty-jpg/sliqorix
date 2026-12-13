export type VlsiProjectSectionId =
  | 'project-foundations'
  | 'beginner-projects'
  | 'intermediate-projects'
  | 'rtl-verification-projects'
  | 'advanced-implementation-projects'
  | 'industry-capstone';

export type VlsiProjectStudioKind =
  | 'project-blueprint-studio'
  | 'beginner-hardware-builder'
  | 'intermediate-subsystem-studio'
  | 'rtl-verif-project-studio'
  | 'impl-closure-studio'
  | 'capstone-chip-studio';

export interface VlsiProjectConcept {
  title: string;
  beginnerExplanation: string;
  engineeringDepth: string;
  portfolioTip: string;
}

export interface VlsiProjectVisualStep {
  title: string;
  caption: string;
  highlightNode: number;
}

export interface VlsiProjectTerm {
  term: string;
  meaning: string;
}

export interface VlsiProjectQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface VlsiProjectSectionMeta {
  id: VlsiProjectSectionId;
  title: string;
  shortTitle: string;
  summary: string;
  keyFocus: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
}

export interface VlsiProjectTopic {
  id: string;
  number: number;
  code: string;
  sectionId: VlsiProjectSectionId;
  title: string;
  tagline: string;
  estimatedMinutes: number;
  plainEnglishIntro: string;
  analogyTitle: string;
  analogyBody: string;
  learningObjectives: string[];
  deliverables: string[];
  toolsAndLanguages: string[];
  buildMilestones: string[];
  codeLabel: string;
  codeTitle: string;
  codeSnippet: string;
  coreConcepts: VlsiProjectConcept[];
  visualTitle: string;
  visualSteps: VlsiProjectVisualStep[];
  studioKind: VlsiProjectStudioKind;
  studioTitle: string;
  keyTerms: VlsiProjectTerm[];
  quiz: VlsiProjectQuizQuestion[];
}
