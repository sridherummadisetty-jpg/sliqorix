import { EDA_SECTIONS } from './sections.ts';
import { EDA_TOPICS_01_TO_10 } from './topics01to10.ts';
import { EDA_TOPICS_11_TO_20 } from './topics11to20.ts';
import type { EdaSectionId, EdaSectionMeta, EdaTopic } from './types.ts';

export * from './types.ts';
export { EDA_SECTIONS };

export const EDA_TOPICS: EdaTopic[] = [...EDA_TOPICS_01_TO_10, ...EDA_TOPICS_11_TO_20];

export function getEdaSectionById(sectionId: EdaSectionId): EdaSectionMeta {
  return EDA_SECTIONS.find((s) => s.id === sectionId) ?? EDA_SECTIONS[0];
}

export function getEdaTopicsBySection(sectionId: EdaSectionId): EdaTopic[] {
  return EDA_TOPICS.filter((t) => t.sectionId === sectionId);
}
