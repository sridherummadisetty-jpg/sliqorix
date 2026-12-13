import { SEMI_CHAPTERS_01_TO_06 } from './chapters01to06.ts';
import { SEMI_CHAPTERS_07_TO_12 } from './chapters07to12.ts';
import { SEMI_CHAPTERS_13_TO_18 } from './chapters13to18.ts';
import type { SemiChapter } from './types.ts';

export * from './types.ts';

export const SEMI_CHAPTERS: SemiChapter[] = [
  ...SEMI_CHAPTERS_01_TO_06,
  ...SEMI_CHAPTERS_07_TO_12,
  ...SEMI_CHAPTERS_13_TO_18,
];

export function getSemiChapterById(id: string): SemiChapter | undefined {
  return SEMI_CHAPTERS.find((chapter) => chapter.id === id);
}
