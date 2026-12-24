import { LessonData, McqQuestion, VocabItem } from '../../types';

export interface LessonExpansion {
  vocabulary: VocabItem[];
  mcqs: McqQuestion[];
}

export function normalizeWordKey(word: string): string {
  // Strip trailing parenthetical Sinhala translations like "Photosynthesis (ප්‍රභාසංශ්ලේෂණය)"
  return word
    .replace(/\([^)]*\)/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0d80-\u0dff\s-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeQuestionKey(question: string): string {
  return question
    .toLowerCase()
    .replace(/[^a-z0-9\u0d80-\u0dff\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function mergeLessonExpansions(
  lessons: LessonData[],
  expansions: Record<string, LessonExpansion>
): LessonData[] {
  return lessons.map((lesson) => {
    const exp = expansions[lesson.id];
    if (!exp) return lesson;

    const existingWords = new Set(lesson.vocabulary.map((v) => normalizeWordKey(v.word)));
    const addedVocab: VocabItem[] = [];
    for (const item of exp.vocabulary) {
      const key = normalizeWordKey(item.word);
      if (!key || existingWords.has(key)) continue;
      existingWords.add(key);
      addedVocab.push(item);
    }

    const existingQuestions = new Set(lesson.mcqs.map((q) => normalizeQuestionKey(q.question)));
    const addedMcqs: McqQuestion[] = [];
    for (const q of exp.mcqs) {
      const key = normalizeQuestionKey(q.question);
      if (!key || existingQuestions.has(key)) continue;
      existingQuestions.add(key);
      addedMcqs.push(q);
    }

    return {
      ...lesson,
      vocabulary: [...lesson.vocabulary, ...addedVocab],
      mcqs: [...lesson.mcqs, ...addedMcqs],
    };
  });
}
