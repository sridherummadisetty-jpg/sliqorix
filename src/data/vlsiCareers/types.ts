export type VlsiCareerSectionId =
  | 'understanding-vlsi-careers'
  | 'digital-frontend-careers'
  | 'backend-implementation-careers'
  | 'specialist-careers'
  | 'career-prep-growth';

export type VlsiCareerLabKind =
  | 'ecosystem-explorer'
  | 'frontend-interview-bench'
  | 'backend-role-matcher'
  | 'specialist-track-bench'
  | 'career-roadmap-builder';

export interface VlsiCareerConcept {
  title: string;
  beginnerExplanation: string;
  engineeringDepth: string;
  howToBreakIn: string;
}

export interface VlsiCareerVisualStep {
  title: string;
  caption: string;
  highlightNode: number;
}

export interface VlsiCareerTerm {
  term: string;
  meaning: string;
}

export interface VlsiCareerQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface VlsiCareerSectionMeta {
  id: VlsiCareerSectionId;
  title: string;
  shortTitle: string;
  summary: string;
  keyFocus: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
}

export interface VlsiCareerTopic {
  id: string;
  number: number;
  code: string;
  sectionId: VlsiCareerSectionId;
  title: string;
  tagline: string;
  estimatedMinutes: number;
  plainEnglishIntro: string;
  analogyTitle: string;
  analogyBody: string;
  learningObjectives: string[];
  coreSkills: string[];
  hiringCompanies: string[];
  careerProgression: string[];
  spotlightLabel: string;
  spotlightTitle: string;
  spotlightContent: string;
  coreConcepts: VlsiCareerConcept[];
  visualTitle: string;
  visualSteps: VlsiCareerVisualStep[];
  labKind: VlsiCareerLabKind;
  labTitle: string;
  keyTerms: VlsiCareerTerm[];
  quiz: VlsiCareerQuizQuestion[];
}
