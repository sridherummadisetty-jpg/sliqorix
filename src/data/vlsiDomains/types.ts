export type VlsiDomainSectionId =
  | 'understanding-domains'
  | 'frontend-specializations'
  | 'backend-implementation'
  | 'other-specializations';

export type VlsiDomainLabKind =
  | 'team-handoff-map'
  | 'frontend-workbench'
  | 'backend-closure-lab'
  | 'specialized-silicon-lab';

export interface VlsiDomainSectionMeta {
  id: VlsiDomainSectionId;
  order: 1 | 2 | 3 | 4;
  title: string;
  shortTitle: string;
  summary: string;
  focusArea: string;
  accentText: string;
  accentBorder: string;
  accentBg: string;
}

export interface VlsiDomainConcept {
  title: string;
  beginnerExplanation: string;
  engineeringDepth: string;
  industryContext: string;
}

export interface VlsiDomainVisualStep {
  title: string;
  narration: string;
  takeaway: string;
}

export interface VlsiDomainTerm {
  term: string;
  meaning: string;
  usage: string;
}

export interface VlsiDomainQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface VlsiDomainTopic {
  number: number;
  code: string;
  id: string;
  sectionId: VlsiDomainSectionId;
  title: string;
  tagline: string;
  estimatedMinutes: number;
  responsibilities: string[];
  toolsAndLanguages: string[];
  collaboratesWith: string[];
  labKind: VlsiDomainLabKind;
  labTitle: string;
  labPrompt: string;
  learningObjectives: string[];
  plainEnglishIntro: string;
  analogyTitle: string;
  analogyBody: string;
  coreConcepts: VlsiDomainConcept[];
  visualSteps: VlsiDomainVisualStep[];
  keyTerms: VlsiDomainTerm[];
  quiz: VlsiDomainQuiz[];
}
