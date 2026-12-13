export type VlsiAssessmentSectionId =
  | 'assessment-foundations'
  | 'fundamental-assessments'
  | 'domain-specific-assessments'
  | 'practical-evaluations'
  | 'career-certification-prep';

export type VlsiAssessmentToolKind =
  | 'readiness-diagnostic'
  | 'concept-challenge'
  | 'practical-rubric'
  | 'certification-tracker';

export interface VlsiAssessmentConcept {
  title: string;
  beginnerExplanation: string;
  examFocus: string;
  commonTrap: string;
}

export interface VlsiAssessmentVisualStep {
  title: string;
  caption: string;
  highlightNode: number;
}

export interface VlsiAssessmentTerm {
  term: string;
  meaning: string;
}

export interface VlsiAssessmentQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface VlsiAssessmentSectionMeta {
  id: VlsiAssessmentSectionId;
  title: string;
  shortTitle: string;
  summary: string;
  keyFocus: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
}

export interface VlsiAssessmentTopic {
  id: string;
  number: number;
  code: string;
  sectionId: VlsiAssessmentSectionId;
  title: string;
  tagline: string;
  estimatedMinutes: number;
  passThresholdPct: number;
  plainEnglishIntro: string;
  analogyTitle: string;
  analogyBody: string;
  learningObjectives: string[];
  testedCompetencies: string[];
  evaluationFormats: string[];
  commonPitfalls: string[];
  samplePromptLabel: string;
  samplePromptTitle: string;
  samplePromptContent: string;
  coreConcepts: VlsiAssessmentConcept[];
  visualTitle: string;
  visualSteps: VlsiAssessmentVisualStep[];
  toolKind: VlsiAssessmentToolKind;
  toolTitle: string;
  keyTerms: VlsiAssessmentTerm[];
  examQuestions: VlsiAssessmentQuestion[];
}
