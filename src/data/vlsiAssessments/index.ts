import { VLSI_ASSESSMENT_SECTIONS } from './sections.ts';
import { VLSI_ASSESSMENTS_01_TO_10 } from './topics01to10.ts';
import { VLSI_ASSESSMENTS_11_TO_20 } from './topics11to20.ts';
import type {
  VlsiAssessmentSectionId,
  VlsiAssessmentSectionMeta,
  VlsiAssessmentTopic,
} from './types.ts';

export * from './types.ts';
export { VLSI_ASSESSMENT_SECTIONS };

export const VLSI_ASSESSMENT_TOPICS: VlsiAssessmentTopic[] = [
  ...VLSI_ASSESSMENTS_01_TO_10,
  ...VLSI_ASSESSMENTS_11_TO_20,
];

export function getVlsiAssessmentSectionById(
  id: VlsiAssessmentSectionId
): VlsiAssessmentSectionMeta {
  return VLSI_ASSESSMENT_SECTIONS.find((s) => s.id === id) ?? VLSI_ASSESSMENT_SECTIONS[0];
}

export function getVlsiAssessmentTopicsBySection(
  id: VlsiAssessmentSectionId
): VlsiAssessmentTopic[] {
  return VLSI_ASSESSMENT_TOPICS.filter((t) => t.sectionId === id);
}
