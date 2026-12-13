import { VLSI_CODING_SECTIONS } from './sections.ts';
import { VLSI_CODING_TOPICS_01_TO_10 } from './topics01to10.ts';
import { VLSI_CODING_TOPICS_11_TO_20 } from './topics11to20.ts';
import type { VlsiCodingSectionId, VlsiCodingSectionMeta, VlsiCodingTopic } from './types.ts';

export * from './types.ts';
export { VLSI_CODING_SECTIONS };

export const VLSI_CODING_TOPICS: VlsiCodingTopic[] = [
  ...VLSI_CODING_TOPICS_01_TO_10,
  ...VLSI_CODING_TOPICS_11_TO_20,
];

export function getVlsiCodingSectionById(sectionId: VlsiCodingSectionId): VlsiCodingSectionMeta {
  return VLSI_CODING_SECTIONS.find((s) => s.id === sectionId) ?? VLSI_CODING_SECTIONS[0];
}

export function getVlsiCodingTopicsBySection(sectionId: VlsiCodingSectionId): VlsiCodingTopic[] {
  return VLSI_CODING_TOPICS.filter((t) => t.sectionId === sectionId);
}
