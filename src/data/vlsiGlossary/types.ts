export type VlsiGlossarySectionId =
  | 'intro-technical-references'
  | 'semiconductor-electronics-glossary'
  | 'vlsi-design-verification-glossary'
  | 'physical-design-manufacturing-refs'
  | 'standards-formats-resources';

export type GlossaryToolKind =
  | 'glossary-explorer'
  | 'acronym-decoder'
  | 'datasheet-inspector'
  | 'standards-matrix'
  | 'resource-curator';

export interface VlsiGlossarySection {
  id: VlsiGlossarySectionId;
  title: string;
  shortTitle: string;
  summary: string;
  keyFocus: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
}

export interface GlossaryEntry {
  term: string;
  fullName: string;
  definition: string;
  context: string;
}

export interface ReferenceHighlight {
  title: string;
  explanation: string;
  practicalUse: string;
  pitfallToAvoid: string;
}

export interface ReferenceQuickCheck {
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface VlsiGlossaryTopic {
  id: string;
  code: string;
  number: number;
  sectionId: VlsiGlossarySectionId;
  title: string;
  tagline: string;
  estimatedMinutes: number;
  plainEnglishIntro: string;
  analogyTitle: string;
  analogyBody: string;
  keyTakeaways: string[];
  toolKind: GlossaryToolKind;
  toolTitle: string;
  toolDescription: string;
  primaryStandards: string[];
  referencedArtifacts: string[];
  commonConfusions: string[];
  cheatSheetLabel: string;
  cheatSheetTitle: string;
  cheatSheetContent: string;
  flowStages: { label: string; sub: string }[];
  glossaryEntries: GlossaryEntry[];
  highlights: ReferenceHighlight[];
  quickCheck: ReferenceQuickCheck;
}
