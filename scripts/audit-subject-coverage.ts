import { existsSync, readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import { BUILTIN_LESSONS, SUBJECTS } from '../src/data/syllabus';
import { buildNotesReviewScript, buildTeacherScript } from '../src/lib/teacherScript';
import { ENGLISH_FOCUS_UNITS } from '../src/data/englishFocus';
import { MATHS_SKILLS, generateSet, isAnswerCorrect } from '../src/lib/mathsPractice';

// Subjects Lahiru asked to complete (phase 1: English/Science/Buddhism/Civic/
// History; phase 2, 28 Dec 2026: Mathematics/Sinhala/Geography/ICT).
// Deferred subjects (completion postponed by the owner) are reported as warnings,
// never silently counted as complete.
const IN_SCOPE = new Set(['english', 'science', 'buddhism', 'civic', 'history', 'maths', 'sinhala', 'geography', 'ict']);

const EXPECTED_PDFS = [
  'en_PB_g-8_6ef4b4b2.pdf',
  'english_WB_g-8_06881848.pdf',
  'science_P-I_G8_S_bdcd7f41.pdf',
  'science_8_II_S_222179b9.pdf',
  'bud g-8.pdf',
  'civic g-8 S.pdf',
  'history G-8 S.pdf',
  'maths g-8 p-I S.pdf',
  'maths g-8 p-II S.pdf',
  'sinhala G-8.pdf',
  'geo 8 S.pdf',
  'Grade 8 - ICT_CTP.pdf',
  'Information Communication_G8 S.pdf',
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
  if (lesson.wbPageRange) checkBookPages(lesson.id, lesson.wbFolder || 'wb', lesson.wbPageRange);
}

// Teacher-class audio script language rule (Lahiru, 28 Dec 2026, no
// exceptions): every subject except English is spoken ENTIRELY in Sinhala
// (English only for lesson terms/vocabulary); the English subject ONLY is
// mixed Sinhala explanations + English. Ratio = Sinhala letters /
// (Sinhala + Latin letters) over teacher + notes-review scripts.
function sinhalaRatio(text: string): number {
  const si = (text.match(/[\u0D80-\u0DFF]/g) || []).length;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  return si + latin === 0 ? 0 : si / (si + latin);
}
for (const lesson of BUILTIN_LESSONS) {
  if (!IN_SCOPE.has(lesson.subjectId)) continue;
  for (const [kind, segments] of [
    ['teacher', buildTeacherScript(lesson)],
    ['notes-review', buildNotesReviewScript(lesson)],
  ] as const) {
    const totalChars = segments.reduce((sum, s) => sum + s.text.length, 0);
    if (segments.length < 5) {
      errors.push(`Lesson "${lesson.id}" ${kind} script has ${segments.length} segments (< 5).`);
    }
    if (totalChars < 600) {
      errors.push(`Lesson "${lesson.id}" ${kind} script is only ${totalChars} chars (< 600).`);
    }
    const ratio = sinhalaRatio(segments.map((s) => s.text).join(' '));
    if (lesson.subjectId !== 'english' && ratio < 0.8) {
      errors.push(
        `Lesson "${lesson.id}" ${kind} script Sinhala ratio ${ratio.toFixed(3)} < 0.80 — non-English subjects must be spoken in Sinhala (English terms only).`
      );
    }
    if (lesson.subjectId === 'english' && (ratio < 0.1 || ratio > 0.75)) {
      errors.push(
        `Lesson "${lesson.id}" ${kind} script Sinhala ratio ${ratio.toFixed(3)} outside 0.10-0.75 — English subject must be mixed Sinhala + English.`
      );
    }
  }
}

// English focus (spoken / elocution / writing) must cover all 10 units.
if (ENGLISH_FOCUS_UNITS.length !== 10) {
  errors.push(`English focus has ${ENGLISH_FOCUS_UNITS.length} units, expected 10.`);
}
for (const unit of ENGLISH_FOCUS_UNITS) {
  if (unit.spoken.dialogue.length < 8) errors.push(`English focus unit ${unit.unitNumber} dialogue < 8 lines.`);
  if (unit.spoken.repeatLines.length < 6) errors.push(`English focus unit ${unit.unitNumber} repeat lines < 6.`);
  if (unit.spoken.pronunciationFocus.length < 2) errors.push(`English focus unit ${unit.unitNumber} pronunciation focus < 2.`);
  if (unit.elocution.lines.length < 8) errors.push(`English focus unit ${unit.unitNumber} elocution < 8 lines.`);
  if (unit.writing.formatChecklist.length < 5) errors.push(`English focus unit ${unit.unitNumber} writing checklist < 5.`);
  if (unit.writing.modelAnswer.split(/\s+/).length < 100) {
    errors.push(`English focus unit ${unit.unitNumber} model answer < 100 words.`);
  }
}

// Maths practice generators: sampled sums must have finite, checkable answers.
for (const skill of MATHS_SKILLS) {
  for (const difficulty of [1, 2, 3] as const) {
    const sums = generateSet([skill.key], difficulty, 10, 4242 + difficulty);
    if (sums.length < 10) errors.push(`Maths practice ${skill.key} d${difficulty} generated ${sums.length} sums (< 10).`);
    for (const sum of sums) {
      if (!Number.isFinite(sum.answer)) errors.push(`Maths practice ${skill.key} sum has non-finite answer: "${sum.question}"`);
      if (!isAnswerCorrect(sum, sum.answerText)) {
        errors.push(`Maths practice ${skill.key} answerText not accepted as correct: "${sum.question}" -> "${sum.answerText}"`);
      }
      if (sum.solutionSi.length < 1) errors.push(`Maths practice ${skill.key} sum missing solution: "${sum.question}"`);
    }
  }
}


// Textbook figure images beside study notes: manifest entries must point at
// real lessons/notes and generated files must exist (generation runs before
// this audit via package.json audit:subjects).
{
  const manifestPath = path.join(process.cwd(), 'src/data/lessonImages.json');
  if (!existsSync(manifestPath)) {
    errors.push('Lesson image manifest missing: src/data/lessonImages.json');
  } else {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as Record<string, Array<{ file: string; noteIndex: number; captionSi: string }>>;
    const byId = new Map(BUILTIN_LESSONS.map((l) => [l.id, l]));
    let totalImages = 0;
    const perSubject = new Map<string, number>();
    for (const [lessonId, entries] of Object.entries(manifest)) {
      const lesson = byId.get(lessonId);
      if (!lesson) { errors.push(`Lesson images for unknown lesson ${lessonId}.`); continue; }
      if (entries.length > 12) errors.push(`${lessonId} has ${entries.length} lesson images (> 12 cap).`);
      for (const e of entries) {
        totalImages += 1;
        perSubject.set(lesson.subjectId, (perSubject.get(lesson.subjectId) || 0) + 1);
        if (e.noteIndex < 0 || e.noteIndex >= lesson.notes.length) {
          errors.push(`${lessonId} image ${e.file} noteIndex ${e.noteIndex} outside notes (${lesson.notes.length}).`);
        }
        if (!/[\u0D80-\u0DFF]/.test(e.captionSi)) errors.push(`${lessonId} image ${e.file} caption not Sinhala.`);
        const imgPath = path.join(process.cwd(), 'public/lesson-images', lessonId, e.file);
        if (!existsSync(imgPath)) errors.push(`Generated lesson image missing: public/lesson-images/${lessonId}/${e.file}`);
      }
    }
    console.log(`Lesson note images: ${totalImages} figures across ${Object.keys(manifest).length} lessons (${[...perSubject.entries()].map(([k, v]) => `${k} ${v}`).join(', ')})`);
    if (totalImages < 400) errors.push(`Only ${totalImages} lesson images in manifest (< 400); extraction regressed.`);
  }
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
  console.log('PASS: in-scope subjects (English, Science, Buddhism, Civic, History, Mathematics, Sinhala, Geography, ICT) are complete: counts, content, PDF links and Book Pages verified.');
}
