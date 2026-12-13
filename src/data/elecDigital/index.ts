import { ELEC_DIGITAL_CHAPTERS_01_TO_07 } from './chapters01to07.ts';
import { ELEC_DIGITAL_CHAPTERS_08_TO_14 } from './chapters08to14.ts';
import { ELEC_DIGITAL_CHAPTERS_15_TO_20 } from './chapters15to20.ts';
import type { ElecDigitalChapter } from './types.ts';

export * from './types.ts';

export const ELEC_DIGITAL_CHAPTERS: ElecDigitalChapter[] = [
  ...ELEC_DIGITAL_CHAPTERS_01_TO_07,
  ...ELEC_DIGITAL_CHAPTERS_08_TO_14,
  ...ELEC_DIGITAL_CHAPTERS_15_TO_20,
];

export function getElecDigitalChapterById(id: string): ElecDigitalChapter | undefined {
  return ELEC_DIGITAL_CHAPTERS.find((chapter) => chapter.id === id);
}
