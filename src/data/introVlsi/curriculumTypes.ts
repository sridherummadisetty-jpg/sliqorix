export type IntroTrackId =
  | 'original-foundation'
  | 'additional-foundation'
  | 'practical-learning';

export type IntroAnimationKind =
  | 'electronics-flow'
  | 'components-behavior'
  | 'semiconductor-lattice'
  | 'transistor-channel'
  | 'chip-zoom'
  | 'transistors-to-gates'
  | 'chip-applications'
  | 'chip-manufacturing'
  | 'vlsi-scale'
  | 'voltage-current-power'
  | 'analog-digital-wave'
  | 'sensor-signal-chain'
  | 'memory-hierarchy'
  | 'cpu-mcu-compare'
  | 'ic-types'
  | 'inside-chip-die'
  | 'inside-package'
  | 'chip-evolution';

export type IntroSimulationKind =
  | 'circuit-ohm-sim'
  | 'component-explorer'
  | 'semiconductor-doping-sim'
  | 'transistor-switch-sim'
  | 'cmos-gate-sim'
  | 'analog-digital-explorer'
  | 'inside-chip-explorer'
  | 'inside-package-explorer'
  | 'chip-evolution-explorer'
  | 'fab-steps-explorer'
  | 'sensor-memory-mcu-sim'
  | 'visual-demo-cinema'
  | 'mini-project-builder'
  | 'knowledge-flashcards'
  | 'chapter-assessment-exam';

export interface IntroTrack {
  id: IntroTrackId;
  title: string;
  shortTitle: string;
  summary: string;
  keyFocus: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
}

export interface IntroConceptCard {
  title: string;
  explanation: string;
  realWorldExample: string;
}

export interface IntroAnimationStep {
  title: string;
  caption: string;
}

export interface IntroQuizItem {
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface IntroTopic {
  id: string;
  code: string;
  trackId: IntroTrackId;
  title: string;
  questionLabel?: string;
  featuredQuestion?: boolean;
  tagline: string;
  estimatedMinutes: number;
  animationKind: IntroAnimationKind;
  animationTitle: string;
  animationSteps: IntroAnimationStep[];
  simulationKind: IntroSimulationKind;
  simulationTitle: string;
  simulationPrompt: string;
  plainEnglishIntro: string;
  analogyTitle: string;
  analogyBody: string;
  takeaways: string[];
  concepts: IntroConceptCard[];
  keyTerms: { term: string; meaning: string }[];
  quiz: IntroQuizItem[];
}
