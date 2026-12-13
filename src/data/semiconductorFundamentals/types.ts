export type SemiLabKind =
  | 'physics-to-chip'
  | 'bohr-silicon-atom'
  | 'electron-hole-pair'
  | 'band-splitting'
  | 'bandgap-classifier'
  | 'crystal-material-lab'
  | 'intrinsic-temp-lab'
  | 'doping-lattice-lab'
  | 'ntype-ptype-fermi'
  | 'fermi-dirac-stats'
  | 'drift-diffusion-lab'
  | 'pn-junction-eq'
  | 'pn-bias-lab'
  | 'diode-selector-lab'
  | 'bjt-amplifier-lab'
  | 'mosfet-iv-lab'
  | 'cmos-scaling-lab'
  | 'vlsi-pvt-lab';

export interface SemiConceptCard {
  title: string;
  beginnerExplanation: string;
  engineeringNote: string;
  realWorldExample: string;
}

export interface SemiVisualStep {
  title: string;
  narration: string;
  takeaway: string;
}

export interface SemiFormulaItem {
  equation: string;
  name: string;
  meaning: string;
  variables: { symbol: string; meaning: string }[];
}

export interface SemiTerm {
  term: string;
  simpleMeaning: string;
  whereUsed: string;
}

export interface SemiQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SemiChapter {
  number: number;
  code: string;
  id: string;
  title: string;
  tagline: string;
  estimatedMinutes: number;
  labKind: SemiLabKind;
  labTitle: string;
  labPrompt: string;
  learningObjectives: string[];
  plainEnglishIntro: string;
  analogyTitle: string;
  analogyBody: string;
  coreConcepts: SemiConceptCard[];
  keyFormula?: SemiFormulaItem;
  visualSteps: SemiVisualStep[];
  keyTerms: SemiTerm[];
  quiz: SemiQuizQuestion[];
}
