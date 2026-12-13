import { VLSI_CAREER_SECTIONS } from './sections.ts';
import { VLSI_CAREER_TOPICS_01_TO_10 } from './topics01to10.ts';
import { VLSI_CAREER_TOPICS_11_TO_20 } from './topics11to20.ts';
import type {
  VlsiCareerSectionId,
  VlsiCareerSectionMeta,
  VlsiCareerTopic,
} from './types.ts';

export * from './types.ts';
export { VLSI_CAREER_SECTIONS };

export const VLSI_CAREER_TOPICS: VlsiCareerTopic[] = [
  ...VLSI_CAREER_TOPICS_01_TO_10,
  ...VLSI_CAREER_TOPICS_11_TO_20,
];

export function getVlsiCareerSectionById(sectionId: VlsiCareerSectionId): VlsiCareerSectionMeta {
  return VLSI_CAREER_SECTIONS.find((s) => s.id === sectionId) ?? VLSI_CAREER_SECTIONS[0];
}

export function getVlsiCareerTopicsBySection(sectionId: VlsiCareerSectionId): VlsiCareerTopic[] {
  return VLSI_CAREER_TOPICS.filter((t) => t.sectionId === sectionId);
}
