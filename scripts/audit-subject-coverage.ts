import { existsSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import { BUILTIN_LESSONS, SUBJECTS } from '../src/data/syllabus';

// Subjects Lahiru asked to complete now ("danata tiyena tika complete karanna").
// Deferred subjects (completion postponed by the owner) are reported as warnings,
// never silently counted as complete.
const IN_SCOPE = new Set(['english', 'science', 'buddhism', 'civic', 'history']);

const EXPECTED_PDFS = [
  'en_PB_g-8_6ef4b4b2.pdf',
  'english_WB_g-8_06881848.pdf',
  'science_P-I_G8_S_bdcd7f41.pdf',
  'science_8_II_S_222179b9.pdf',
  'bud g-8.pdf',
  'civic g-8 S.pdf',
  'history G-8 S.pdf',
];

// Generic placeholder copy from the old source-linked stub lessons.
const PLACEHOLDER_PATTERNS: RegExp[] = [
  /Official Grade 8 textbook chapter\. Open the linked original PDF/,
  /no unverified English translation or invented notes/,
  /Read the original Sinhala textbook pages using the PDF reader/,
  /මුල් පෙළපොත් මූලාශ්‍රය/,
  /OCR මඟින් සියලු වචන නිවැරදි බව තහවුරු කර නැති/,
  /placeholder/i,
];

const errors: string[] = [];
const warnings: string[] = [];
const subjectIds = new Set(SUBJECTS.map((subject) => subject.id));
const seenLessonIds = new Set<string>();
const counts = new Map(SUBJECTS.map((subject) => [subject.id, 0]));

const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');

function checkPdfUrl(lessonId: string, label: string, url: string | undefined) {
  if (!url) {
    errors.push(`Lesson "${lessonId}" is missing ${label}.`);
    return;
  }
  // In Bun, import.meta.env.BASE_URL is undefined, so built URLs arrive as
  // "undefinedassets/...". In Vite they are "/Hello-Sachee/assets/...".
  // A root-absolute "/assets/..." URL is the old bug and must fail.
  if (url.startsWith('/assets/')) {
    errors.push(`Lesson "${lessonId}" ${label} is root-absolute and misses the /Hello-Sachee/ base: ${url}`);
    return;
  }
  const marker = 'assets/aistudio/';
  const at = url.indexOf(marker);
  if (at === -1) {
    errors.push(`Lesson "${lessonId}" ${label} does not point at assets/aistudio/: ${url}`);
    return;
  }
  const file = decodeURIComponent(url.slice(at + marker.length).split('#')[0]);
  if (!existsSync(path.join(publicDir, 'assets', 'aistudio', file))) {
    errors.push(`Lesson "${lessonId}" ${label} file not found in public/assets/aistudio/: ${file}`);
  }
}

function checkBookPages(lessonId: string, folder: string | undefined, range: [number, number] | undefined) {
  if (!folder || !range) {
    errors.push(`Lesson "${lessonId}" is missing pbFolder/pbPageRange for Book Pages.`);
    return;
  }
  const [start, end] = range;
  if (!(start >= 1 && end >= start)) {
    errors.push(`Lesson "${lessonId}" has invalid Book Pages range ${start}-${end}.`);
    return;
  }
  for (let page = start; page <= end; page++) {
    const file = path.join(publicDir, 'textbook-pages', folder, `p${String(page).padStart(3, '0')}.jpg`);
    if (!existsSync(file)) {
      errors.push(`Lesson "${lessonId}" Book Page image missing: textbook-pages/${folder}/p${String(page).padStart(3, '0')}.jpg`);
      return;
    }
  }
}

for (const pdf of EXPECTED_PDFS) {
  if (!existsSync(path.join(publicDir, 'assets', 'aistudio', pdf))) {
    errors.push(`Textbook PDF missing from public/assets/aistudio/: ${pdf}`);
  }
}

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
  if (!Array.isArray(lesson.notes) || !Array.isArray(lesson.vocabulary) || !Array.isArray(lesson.mcqs)) {
    errors.push(`Lesson "${lesson.id}" is missing a required content collection.`);
    continue;
  }

  if (!IN_SCOPE.has(lesson.subjectId)) continue;

  const at = `Lesson "${lesson.id}" (${lesson.subjectId} unit ${lesson.unitNumber})`;
  if (!lesson.overview?.trim() || !lesson.overviewSi?.trim()) errors.push(`${at} missing overview/overviewSi.`);
  if (!lesson.readingPassage?.trim()) errors.push(`${at} missing readingPassage.`);
  if (!lesson.speakingPrompt?.trim()) errors.push(`${at} missing speakingPrompt.`);
  if (!lesson.practicalTask?.title?.trim() || !lesson.practicalTask?.prompt?.trim()) {
    errors.push(`${at} missing practicalTask.`);
  }
  if (lesson.notes.length < 1) errors.push(`${at} has no notes.`);
  if ((lesson.sections?.length || 0) < 3) errors.push(`${at} has ${lesson.sections?.length || 0} sections (< 3).`);
  if ((lesson.activities?.length || 0) < 1) errors.push(`${at} has no activities.`);
  if (lesson.vocabulary.length < 15) errors.push(`${at} has ${lesson.vocabulary.length} vocabulary (< 15).`);
  if (lesson.mcqs.length < 10) errors.push(`${at} has ${lesson.mcqs.length} MCQs (< 10).`);
  if (lesson.homework.length < 1) errors.push(`${at} has no homework.`);
  if (lesson.examples.length < 1) errors.push(`${at} has no worked examples.`);
  if ((lesson.fillBlanks?.length || 0) < 1) errors.push(`${at} has no fill-in-the-blanks exercise.`);
  if ((lesson.writingPrompts?.length || 0) < 1) errors.push(`${at} has no writing prompt.`);
  if ((lesson.trueFalseItems?.length || 0) < 1) warnings.push(`${at} has no true/false items.`);
  if ((lesson.matchingExercises?.length || 0) < 1) warnings.push(`${at} has no matching exercise.`);
  if ((lesson.wordSorts?.length || 0) < 1) warnings.push(`${at} has no word sort.`);

  const blob = JSON.stringify(lesson);
  for (const pattern of PLACEHOLDER_PATTERNS) {
    if (pattern.test(blob)) errors.push(`${at} still contains placeholder text matching ${pattern}.`);
  }

  const seenQuestions = new Set<string>();
  for (const mcq of lesson.mcqs) {
    if (!mcq.question?.trim() || mcq.options.length < 4) errors.push(`${at} has an MCQ with < 4 options: "${mcq.question}"`);
    if (!(mcq.correctIndex >= 0 && mcq.correctIndex < mcq.options.length)) {
      errors.push(`${at} MCQ correctIndex out of range: "${mcq.question}"`);
    }
    if (!mcq.explanationSi?.trim()) errors.push(`${at} MCQ missing explanationSi: "${mcq.question}"`);
    const key = mcq.question.trim().toLowerCase();
    if (seenQuestions.has(key)) errors.push(`${at} duplicate MCQ: "${mcq.question}"`);
    seenQuestions.add(key);
  }
  const seenWords = new Set<string>();
  for (const vocab of lesson.vocabulary) {
    if (!vocab.word?.trim() || !vocab.meaningSi?.trim() || !vocab.example?.trim()) {
      errors.push(`${at} vocabulary item incomplete: "${vocab.word}"`);
    }
    const key = vocab.word.trim().toLowerCase();
    if (seenWords.has(key)) errors.push(`${at} duplicate vocabulary: "${vocab.word}"`);
    seenWords.add(key);
  }

  checkPdfUrl(lesson.id, 'pbPdfUrl', lesson.pbPdfUrl);
  if (lesson.wbPdfUrl) checkPdfUrl(lesson.id, 'wbPdfUrl', lesson.wbPdfUrl);
  if (!lesson.pbPdfPage || lesson.pbPdfPage < 1) errors.push(`${at} missing pbPdfPage deep link.`);
  checkBookPages(lesson.id, lesson.pbFolder, lesson.pbPageRange);
  if (lesson.wbPageRange) checkBookPages(lesson.id, 'wb', lesson.wbPageRange);
}

console.log(`Subject coverage audit: ${SUBJECTS.length} subjects · ${BUILTIN_LESSONS.length} built-in lessons`);
for (const subject of SUBJECTS) {
  const count = counts.get(subject.id) || 0;
  const lessons = BUILTIN_LESSONS.filter((l) => l.subjectId === subject.id);
  const mcqs = lessons.reduce((sum, l) => sum + l.mcqs.length, 0);
  const vocab = lessons.reduce((sum, l) => sum + l.vocabulary.length, 0);
  const tag = IN_SCOPE.has(subject.id) ? 'in-scope' : 'deferred';
  console.log(`- ${subject.name} (${subject.id}, ${tag}): ${count}/${subject.totalUnits} lessons · ${mcqs} MCQs · ${vocab} vocabulary`);
  if (IN_SCOPE.has(subject.id)) {
    if (count !== subject.totalUnits) {
      errors.push(`${subject.name} has ${count} lessons, expected ${subject.totalUnits}.`);
    }
    const units = lessons.map((l) => l.unitNumber).sort((a, b) => a - b);
    const expected = Array.from({ length: subject.totalUnits }, (_, i) => i + 1);
    if (JSON.stringify(units) !== JSON.stringify(expected)) {
      errors.push(`${subject.name} unit numbers are [${units.join(',')}], expected [${expected.join(',')}].`);
    }
  } else if (count === 0) {
    warnings.push(`${subject.name} deferred: no lessons yet, completion deferred.`);
  } else if (count < subject.totalUnits) {
    warnings.push(`${subject.name} deferred: ${count}/${subject.totalUnits} lessons present, completion deferred.`);
  }
}

if (warnings.length) {
  console.warn(`Warnings: ${warnings.length}`);
  for (const warning of warnings) console.warn(`- ${warning}`);
}
if (errors.length) {
  console.error(`FAILED: ${errors.length} subject/lesson completeness issue(s)`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log('PASS: in-scope subjects (English, Science, Buddhism, Civic, History) are complete: counts, content, PDF links and Book Pages verified.');
}
