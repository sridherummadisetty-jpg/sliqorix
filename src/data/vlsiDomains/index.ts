import { VLSI_DOMAIN_SECTIONS } from './sections.ts';
import { VLSI_DOMAIN_TOPICS_01_TO_11 } from './topics01to11.ts';
import { VLSI_DOMAIN_TOPICS_12_TO_20 } from './topics12to20.ts';
import type { VlsiDomainSectionId, VlsiDomainSectionMeta, VlsiDomainTopic } from './types.ts';

export * from './types.ts';
export { VLSI_DOMAIN_SECTIONS };

export const VLSI_DOMAIN_TOPICS: VlsiDomainTopic[] = [
  ...VLSI_DOMAIN_TOPICS_01_TO_11,
  ...VLSI_DOMAIN_TOPICS_12_TO_20,
];

export function getVlsiDomainSectionById(sectionId: VlsiDomainSectionId): VlsiDomainSectionMeta {
  return VLSI_DOMAIN_SECTIONS.find((s) => s.id === sectionId) ?? VLSI_DOMAIN_SECTIONS[0];
}

export function getVlsiDomainTopicsBySection(sectionId: VlsiDomainSectionId): VlsiDomainTopic[] {
  return VLSI_DOMAIN_TOPICS.filter((t) => t.sectionId === sectionId);
}
