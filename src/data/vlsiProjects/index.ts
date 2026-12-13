import { VLSI_PROJECT_SECTIONS } from './sections.ts';
import { VLSI_PROJECTS_01_TO_10 } from './projects01to10.ts';
import { VLSI_PROJECTS_11_TO_20 } from './projects11to20.ts';
import type {
  VlsiProjectSectionId,
  VlsiProjectSectionMeta,
  VlsiProjectTopic,
} from './types.ts';

export * from './types.ts';
export { VLSI_PROJECT_SECTIONS };

export const VLSI_PROJECT_TOPICS: VlsiProjectTopic[] = [
  ...VLSI_PROJECTS_01_TO_10,
  ...VLSI_PROJECTS_11_TO_20,
];

export function getVlsiProjectSectionById(id: VlsiProjectSectionId): VlsiProjectSectionMeta {
  return VLSI_PROJECT_SECTIONS.find((s) => s.id === id) ?? VLSI_PROJECT_SECTIONS[0];
}

export function getVlsiProjectTopicsBySection(id: VlsiProjectSectionId): VlsiProjectTopic[] {
  return VLSI_PROJECT_TOPICS.filter((t) => t.sectionId === id);
}
