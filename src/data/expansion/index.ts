import { LessonData } from '../../types';
import { ENGLISH_EXPANSIONS } from './englishExpansion';
import { LessonExpansion, mergeLessonExpansions } from './helpers';
import { SCIENCE_PART1_EXPANSIONS } from './sciencePart1Expansion';
import { SCIENCE_PART2_AND_MATHS_EXPANSIONS } from './sciencePart2Expansion';

const ALL_EXPANSIONS: Record<string, LessonExpansion> = {
  ...ENGLISH_EXPANSIONS,
  ...SCIENCE_PART1_EXPANSIONS,
  ...SCIENCE_PART2_AND_MATHS_EXPANSIONS,
};

export function applySyllabusExpansions(lessons: LessonData[]): LessonData[] {
  return mergeLessonExpansions(lessons, ALL_EXPANSIONS);
}
