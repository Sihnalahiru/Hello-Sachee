import { BUILTIN_LESSONS } from '../src/data/syllabus';

type Issue = { lessonId: string; lessonTitle: string; message: string };
const errors: Issue[] = [];
const warnings: Issue[] = [];
const seenQuestionIds = new Map<string, string>();
let questionCount = 0;
let vocabularyCount = 0;

for (const lesson of BUILTIN_LESSONS) {
  for (const [index, question] of lesson.mcqs.entries()) {
    questionCount += 1;
    const label = question.id || `${lesson.id}-mcq-${index + 1}`;
    const addError = (message: string) => errors.push({ lessonId: lesson.id, lessonTitle: lesson.title, message: `${label}: ${message}` });

    if (!question.question?.trim()) addError('question text is empty');
    if (!Array.isArray(question.options) || question.options.length < 2) {
      addError('must contain at least two answer options');
    } else {
      const normalized = question.options.map((option) => option.trim().toLocaleLowerCase()).filter(Boolean);
      if (normalized.length !== question.options.length) addError('one or more answer options are empty');
      if (new Set(normalized).size !== normalized.length) addError('answer options contain duplicates');
      if (!Number.isInteger(question.correctIndex) || question.correctIndex < 0 || question.correctIndex >= question.options.length) {
        addError('correctIndex is outside the available options');
      }
    }

    if (!question.explanationSi?.trim()) {
      warnings.push({ lessonId: lesson.id, lessonTitle: lesson.title, message: `${label}: Sinhala explanation is missing` });
    }
    if (question.id) {
      const previous = seenQuestionIds.get(question.id);
      if (previous) errors.push({ lessonId: lesson.id, lessonTitle: lesson.title, message: `duplicate question id "${question.id}" (also in ${previous})` });
      else seenQuestionIds.set(question.id, lesson.id);
    }
  }

  for (const [index, item] of lesson.vocabulary.entries()) {
    vocabularyCount += 1;
    if (!item.word?.trim()) errors.push({ lessonId: lesson.id, lessonTitle: lesson.title, message: `vocabulary ${index + 1}: term is empty` });
    if (!item.meaningSi?.trim()) errors.push({ lessonId: lesson.id, lessonTitle: lesson.title, message: `vocabulary ${index + 1}: Sinhala meaning is empty` });
  }
}

const lessonsWithQuestions = BUILTIN_LESSONS.filter((lesson) => lesson.mcqs.length > 0).length;
const lessonsWithVocabulary = BUILTIN_LESSONS.filter((lesson) => lesson.vocabulary.length > 0).length;
console.log(`Games content audit: ${BUILTIN_LESSONS.length} lessons · ${questionCount} MCQs · ${vocabularyCount} vocabulary records`);
console.log(`Playable pools: ${lessonsWithQuestions} lessons with MCQs · ${lessonsWithVocabulary} lessons with vocabulary`);
if (warnings.length) {
  console.warn(`Warnings: ${warnings.length} questions have no Sinhala explanation`);
  for (const warning of warnings.slice(0, 20)) console.warn(`- [${warning.lessonId}] ${warning.message}`);
  if (warnings.length > 20) console.warn(`- ...and ${warnings.length - 20} more`);
}
if (errors.length) {
  console.error(`FAILED: ${errors.length} blocking content integrity issue(s)`);
  for (const error of errors) console.error(`- [${error.lessonId}] ${error.message}`);
  process.exitCode = 1;
} else {
  console.log('PASS: all game question and vocabulary records meet structural requirements.');
}
