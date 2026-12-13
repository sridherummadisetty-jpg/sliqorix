import { VLSI_GLOSSARY_SECTIONS } from './sections.ts';
import { GLOSSARY_TOPICS_01_TO_10 } from './topics01to10.ts';
import { GLOSSARY_TOPICS_11_TO_20 } from './topics11to20.ts';
import type {
  GlossaryEntry,
  VlsiGlossarySection,
  VlsiGlossarySectionId,
  VlsiGlossaryTopic,
} from './types.ts';

export * from './types.ts';
export { VLSI_GLOSSARY_SECTIONS };

export const VLSI_GLOSSARY_TOPICS: VlsiGlossaryTopic[] = [
  ...GLOSSARY_TOPICS_01_TO_10,
  ...GLOSSARY_TOPICS_11_TO_20,
];

export function getVlsiGlossarySectionById(id: VlsiGlossarySectionId): VlsiGlossarySection {
  return VLSI_GLOSSARY_SECTIONS.find((s) => s.id === id) ?? VLSI_GLOSSARY_SECTIONS[0];
}

export function getVlsiGlossaryTopicsBySection(
  sectionId: VlsiGlossarySectionId
): VlsiGlossaryTopic[] {
  return VLSI_GLOSSARY_TOPICS.filter((t) => t.sectionId === sectionId);
}

export interface IndexedGlossaryTerm extends GlossaryEntry {
  topicId: string;
  topicCode: string;
  topicTitle: string;
  sectionId: VlsiGlossarySectionId;
}

export function getAllIndexedGlossaryTerms(): IndexedGlossaryTerm[] {
  const result: IndexedGlossaryTerm[] = [];
  for (const topic of VLSI_GLOSSARY_TOPICS) {
    for (const entry of topic.glossaryEntries) {
      result.push({
        ...entry,
        topicId: topic.id,
        topicCode: topic.code,
        topicTitle: topic.title,
        sectionId: topic.sectionId,
      });
    }
  }
  return result;
}
