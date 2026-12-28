import { BUILTIN_LESSONS, SUBJECTS } from '../src/data/syllabus';

const errors: string[] = [];
const warnings: string[] = [];
const subjectIds = new Set(SUBJECTS.map((subject) => subject.id));
const seenLessonIds = new Set<string>();
const counts = new Map(SUBJECTS.map((subject) => [subject.id, 0]));

for (const lesson of BUILTIN_LESSONS) {
  if (!subjectIds.has(lesson.subjectId)) {
    errors.push(`Lesson "${lesson.id}" references unknown subject "${lesson.subjectId}".`);
  }
  if (seenLessonIds.has(lesson.id)) {
    errors.push(`Duplicate lesson id "${lesson.id}".`);
  }
  seenLessonIds.add(lesson.id);
  counts.set(lesson.subjectId, (counts.get(lesson.subjectId) || 0) + 1);

  if (!lesson.title?.trim()) errors.push(`Lesson "${lesson.id}" has no title.`);
  if (!lesson.overview?.trim()) warnings.push(`Lesson "${lesson.id}" has no overview.`);
  if (!Array.isArray(lesson.notes) || !Array.isArray(lesson.vocabulary) || !Array.isArray(lesson.mcqs)) {
    errors.push(`Lesson "${lesson.id}" is missing a required content collection.`);
  }
}

console.log(`Subject coverage audit: ${SUBJECTS.length} subjects · ${BUILTIN_LESSONS.length} built-in lessons`);
for (const subject of SUBJECTS) {
  const count = counts.get(subject.id) || 0;
  console.log(`- ${subject.name} (${subject.id}): ${count} lessons`);
  if (count === 0) warnings.push(`${subject.name} currently has no digitized built-in lessons.`);
}

if (warnings.length) {
  console.warn(`Warnings: ${warnings.length}`);
  for (const warning of warnings) console.warn(`- ${warning}`);
}
if (errors.length) {
  console.error(`FAILED: ${errors.length} subject/lesson integrity issue(s)`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log('PASS: all built-in lessons map to valid subjects and have unique IDs.');
}
