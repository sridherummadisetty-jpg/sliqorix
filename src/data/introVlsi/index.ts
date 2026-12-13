export * from './types.ts';
import { INTRO_VLSI_CHAPTERS_01_05 } from './chapters01to05.ts';
import { INTRO_VLSI_CHAPTERS_06_10 } from './chapters06to10.ts';
import { INTRO_VLSI_CHAPTERS_11_15 } from './chapters11to15.ts';
import type { IntroVlsiChapter } from './types.ts';

export const INTRO_VLSI_CHAPTERS: IntroVlsiChapter[] = [
  ...INTRO_VLSI_CHAPTERS_01_05,
  ...INTRO_VLSI_CHAPTERS_06_10,
  ...INTRO_VLSI_CHAPTERS_11_15,
];

export function getIntroVlsiChapterById(id: string): IntroVlsiChapter | undefined {
  return INTRO_VLSI_CHAPTERS.find((chapter) => chapter.id === id);
}
