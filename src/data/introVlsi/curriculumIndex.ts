import { INTRO_TRACKS, ORIGINAL_FOUNDATION_TOPICS } from './foundationTopics.ts';
import {
  ADDITIONAL_AND_PRACTICAL_TOPICS,
  INTRO_CHAPTER_ASSESSMENT_BANK,
} from './additionalAndPracticalTopics.ts';
import type { IntroTopic, IntroTrack, IntroTrackId } from './curriculumTypes.ts';

export * from './curriculumTypes.ts';
export { INTRO_TRACKS, INTRO_CHAPTER_ASSESSMENT_BANK };

export const ALL_INTRO_TOPICS: IntroTopic[] = [
  ...ORIGINAL_FOUNDATION_TOPICS,
  ...ADDITIONAL_AND_PRACTICAL_TOPICS,
];

export const FEATURED_INTRO_EXPLAINERS: IntroTopic[] = ALL_INTRO_TOPICS.filter(
  (t) => t.featuredQuestion
);

export function getIntroTrackById(id: IntroTrackId): IntroTrack {
  return INTRO_TRACKS.find((t) => t.id === id) ?? INTRO_TRACKS[0];
}

export function getIntroTopicsByTrack(trackId: IntroTrackId): IntroTopic[] {
  return ALL_INTRO_TOPICS.filter((t) => t.trackId === trackId);
}
