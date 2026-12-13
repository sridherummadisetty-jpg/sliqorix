import { VLSI_LAB_SECTIONS } from './sections.ts';
import { VLSI_LAB_TOPICS_01_TO_10 } from './topics01to10.ts';
import { VLSI_LAB_TOPICS_11_TO_20 } from './topics11to20.ts';
import type { VlsiLabSectionId, VlsiLabSectionMeta, VlsiLabTopic } from './types.ts';

export * from './types.ts';
export { VLSI_LAB_SECTIONS };

export const VLSI_LAB_TOPICS: VlsiLabTopic[] = [
  ...VLSI_LAB_TOPICS_01_TO_10,
  ...VLSI_LAB_TOPICS_11_TO_20,
];

export function getVlsiLabSectionById(sectionId: VlsiLabSectionId): VlsiLabSectionMeta {
  return VLSI_LAB_SECTIONS.find((s) => s.id === sectionId) ?? VLSI_LAB_SECTIONS[0];
}

export function getVlsiLabTopicsBySection(sectionId: VlsiLabSectionId): VlsiLabTopic[] {
  return VLSI_LAB_TOPICS.filter((t) => t.sectionId === sectionId);
}
