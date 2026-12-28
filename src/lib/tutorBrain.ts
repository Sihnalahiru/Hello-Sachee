import { LessonData, SubjectId, WeakTopic } from '../types';

/**
 * Offline, lesson-grounded voice tutor brain + adaptive memory.
 *
 * "Self-developing" here means on-device adaptive tracking, NOT the AI model
 * retraining itself: the tutor remembers what the child asked, which topics
 * and words he got wrong, and schedules spaced-repetition review. Memory is
 * stored in localStorage; App mirrors a summary to Firestore when signed in
 * (see App tutor-memory sync), so it survives device changes when sync works.
 *
 * Parent-only answers rule: in student mode the tutor never gives away
 * answers to practice/MCQ/homework questions — it guides with hints and
 * questions (Socratic). Full answers only in Parent Mode.
 */

const MEMORY_KEY = 'hs-tutor-memory-v1';

export interface SrsItem {
  id: string;
  prompt: string;
  answerSi: string;
  lessonId: string;
  subjectId: string;
  dueAt: number;
  intervalDays: number;
  reps: number;
  lapses: number;
}

export interface TutorMemory {
  askedTopics: Record<string, { count: number; lastAt: number; subjectId: string }>;
  srs: SrsItem[];
  sessions: number;
  lastSessionAt: number;
  quizCorrect: number;
  quizTotal: number;
}

const EMPTY_MEMORY: TutorMemory = {
  askedTopics: {},
  srs: [],
  sessions: 0,
  lastSessionAt: 0,
  quizCorrect: 0,
  quizTotal: 0,
};

export function loadTutorMemory(): TutorMemory {
  try {
    const raw = localStorage.getItem(MEMORY_KEY);
    if (!raw) return { ...EMPTY_MEMORY };
    const parsed = JSON.parse(raw) as Partial<TutorMemory>;
    return {
      askedTopics: parsed.askedTopics || {},
      srs: Array.isArray(parsed.srs) ? parsed.srs : [],
      sessions: Number(parsed.sessions) || 0,
      lastSessionAt: Number(parsed.lastSessionAt) || 0,
      quizCorrect: Number(parsed.quizCorrect) || 0,
      quizTotal: Number(parsed.quizTotal) || 0,
    };
  } catch {
    return { ...EMPTY_MEMORY };
  }
}

export function saveTutorMemory(memory: TutorMemory): void {
  try {
    localStorage.setItem(MEMORY_KEY, JSON.stringify(memory));
  } catch {
    // Storage blocked — tutor still works for this session.
  }
}

export function mergeTutorMemory(a: TutorMemory, b: TutorMemory): TutorMemory {
  const askedTopics = { ...a.askedTopics };
  for (const [key, value] of Object.entries(b.askedTopics)) {
    const prev = askedTopics[key];
    askedTopics[key] = prev
      ? { count: Math.max(prev.count, value.count), lastAt: Math.max(prev.lastAt, value.lastAt), subjectId: value.subjectId }
      : value;
  }
  const srsById = new Map<string, SrsItem>();
  for (const item of [...a.srs, ...b.srs]) {
    const prev = srsById.get(item.id);
    if (!prev || item.reps + item.lapses > prev.reps + prev.lapses) srsById.set(item.id, item);
  }
  return {
    askedTopics,
    srs: Array.from(srsById.values()).slice(0, 300),
    sessions: Math.max(a.sessions, b.sessions),
    lastSessionAt: Math.max(a.lastSessionAt, b.lastSessionAt),
    quizCorrect: Math.max(a.quizCorrect, b.quizCorrect),
    quizTotal: Math.max(a.quizTotal, b.quizTotal),
  };
}

export function recordAskedTopic(memory: TutorMemory, topic: string, subjectId: string): TutorMemory {
  const key = topic.trim().toLowerCase().slice(0, 80);
  if (!key) return memory;
  const prev = memory.askedTopics[key];
  const next: TutorMemory = {
    ...memory,
    askedTopics: {
      ...memory.askedTopics,
      [key]: { count: (prev?.count || 0) + 1, lastAt: Date.now(), subjectId },
    },
  };
  saveTutorMemory(next);
  return next;
}

export function scheduleSrsItem(
  memory: TutorMemory,
  item: Omit<SrsItem, 'dueAt' | 'intervalDays' | 'reps' | 'lapses'>,
  remembered: boolean
): TutorMemory {
  const existing = memory.srs.find((s) => s.id === item.id);
  const intervalDays = remembered
    ? Math.min(30, Math.max(1, Math.round((existing?.intervalDays || 1) * 2)))
    : 1;
  const nextItem: SrsItem = {
    ...item,
    dueAt: Date.now() + intervalDays * 24 * 60 * 60 * 1000,
    intervalDays,
    reps: (existing?.reps || 0) + (remembered ? 1 : 0),
    lapses: (existing?.lapses || 0) + (remembered ? 0 : 1),
  };
  const next: TutorMemory = {
    ...memory,
    srs: [nextItem, ...memory.srs.filter((s) => s.id !== item.id)].slice(0, 300),
  };
  saveTutorMemory(next);
  return next;
}

export function dueReviewItems(memory: TutorMemory, limit = 5): SrsItem[] {
  const now = Date.now();
  return memory.srs
    .filter((s) => s.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt)
    .slice(0, limit);
}

/* ---------------- voice commands ---------------- */

export type TutorCommand =
  | { type: 'stop' }
  | { type: 'repeat' }
  | { type: 'slower' }
  | { type: 'faster' }
  | { type: 'quiz' }
  | { type: 'review' }
  | { type: 'explain-lesson' }
  | { type: 'open-subject'; subjectId: SubjectId }
  | { type: 'question'; text: string };

const SUBJECT_WORDS: { id: SubjectId; words: string[] }[] = [
  { id: 'maths', words: ['maths', 'math', 'ගණිතය', 'ganithaya', 'ganan'] },
  { id: 'english', words: ['english', 'ඉංග්‍රීසි', 'ingrisi'] },
  { id: 'science', words: ['science', 'විද්‍යාව', 'vidyawa'] },
  { id: 'sinhala', words: ['sinhala', 'සිංහල'] },
  { id: 'history', words: ['history', 'ඉතිහාසය', 'ithihasaya'] },
  { id: 'geography', words: ['geography', 'භූගෝල', 'bhugola'] },
  { id: 'ict', words: ['ict', 'තොරතුරු', 'computer'] },
  { id: 'buddhism', words: ['buddhism', 'බුද්ධ', 'buddha'] },
  { id: 'civic', words: ['civic', 'පුරවැසි', 'purawasi'] },
];

export function parseTutorCommand(raw: string): TutorCommand {
  const text = raw.trim();
  const lower = text.toLowerCase();
  const has = (...words: string[]) => words.some((w) => lower.includes(w));

  if (has('නවත්වන්න', 'නවතින්න', 'stop', 'nawaththanna', 'nawathinna', 'ඇති')) return { type: 'stop' };
  if (has('ආයෙත් කියන්න', 'ආයෙ කියන්න', 'repeat', 'aye kiyanna', 'ayeth kiyanna', 'නැවත කියන්න')) return { type: 'repeat' };
  if (has('හෙමින්', 'slow', 'hemin', 'සෙමින්')) return { type: 'slower' };
  if (has('වේගයෙන්', 'fast', 'wegayen', 'ඉක්මනින්')) return { type: 'faster' };
  if (has('ප්‍රශ්නයක් අහන්න', 'ප්‍රශ්න අහන්න', 'quiz me', 'prashnayak ahanna', 'prashna ahanna', 'මගෙන් අහන්න')) return { type: 'quiz' };
  if (has('අද review', 'ada review', 'සමාලෝචනය', 'review karanna', 'මතක බලන්න')) return { type: 'review' };

  for (const subject of SUBJECT_WORDS) {
    if (
      subject.words.some((w) => lower.includes(w)) &&
      has('පාඩම', 'padama', 'lesson', 'කියලා දෙන්න', 'kiyala denna', 'උගන්වන්න', 'uganwanna', 'teach')
    ) {
      return { type: 'open-subject', subjectId: subject.id };
    }
  }
  if (has('පාඩම කියලා දෙන්න', 'padama kiyala denna', 'explain this lesson', 'පාඩම පැහැදිලි')) return { type: 'explain-lesson' };
  return { type: 'question', text };
}

/* ---------------- lesson grounding ---------------- */

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'what', 'why', 'how', 'when', 'where', 'who',
  'mata', 'eka', 'karanne', 'kiyanna', 'kiyala', 'denna', 'මට', 'එක', 'කියන්න',
  'කියලා', 'දෙන්න', 'මොකක්ද', 'ඇයි', 'කොහොමද', 'please', 'explain',
]);

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

export interface GroundedHit {
  lesson: LessonData;
  score: number;
  snippetSi: string;
  snippetEn: string;
  matchedVocab?: { word: string; meaningSi: string; example: string };
}

export function searchLessons(lessons: LessonData[], query: string, limit = 3): GroundedHit[] {
  const queryTokens = tokens(query);
  if (!queryTokens.length) return [];
  const hits: GroundedHit[] = [];

  for (const lesson of lessons) {
    let score = 0;
    let snippetSi = '';
    let snippetEn = '';
    let matchedVocab: GroundedHit['matchedVocab'];

    const titleText = `${lesson.title} ${lesson.titleSi}`.toLowerCase();
    for (const token of queryTokens) {
      if (titleText.includes(token)) score += 6;
    }
    for (const vocab of lesson.vocabulary) {
      const vocabText = `${vocab.word} ${vocab.meaningSi}`.toLowerCase();
      if (queryTokens.some((t) => vocabText.includes(t))) {
        score += 5;
        matchedVocab = vocab;
      }
    }
    for (const note of lesson.notes) {
      const noteText = `${note.heading} ${note.contentEn} ${note.contentSi}`.toLowerCase();
      const matched = queryTokens.filter((t) => noteText.includes(t)).length;
      if (matched > 0) {
        score += matched * 2;
        if (!snippetSi && /[\u0D80-\u0DFF]/.test(note.contentSi)) snippetSi = note.contentSi;
        if (!snippetEn) snippetEn = note.contentEn;
      }
    }
    for (const section of lesson.sections || []) {
      const sectionText = `${section.title} ${section.contentEn} ${section.explanationSi}`.toLowerCase();
      const matched = queryTokens.filter((t) => sectionText.includes(t)).length;
      if (matched > 0) {
        score += matched * 2;
        if (!snippetSi && /[\u0D80-\u0DFF]/.test(section.explanationSi)) snippetSi = section.explanationSi;
        if (!snippetEn) snippetEn = section.contentEn;
      }
    }
    if (score > 0) {
      hits.push({
        lesson,
        score,
        snippetSi: snippetSi || lesson.overviewSi,
        snippetEn: snippetEn || lesson.overview,
        matchedVocab,
      });
    }
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}

const ANSWER_SEEKING = [
  'answer', 'උත්තරය', 'uththaraya', 'uththare', 'homework', 'ගෙදර වැඩ',
  'mcq', 'correct option', 'හරි උත්තරය', 'solution', 'විසඳුම', 'wisaduma',
];

export function isAnswerSeeking(question: string): boolean {
  const lower = question.toLowerCase();
  return ANSWER_SEEKING.some((w) => lower.includes(w));
}

function shortChunk(text: string, maxChars = 420): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  const cut = clean.slice(0, maxChars);
  const lastStop = Math.max(cut.lastIndexOf('.'), cut.lastIndexOf('।'));
  return (lastStop > 120 ? cut.slice(0, lastStop + 1) : cut).trim();
}

/**
 * Compose a memorize-friendly spoken answer from lesson content:
 * simple explanation → example/keyword → memory hook → say-it-back recall.
 * Student mode never reveals practice answers (Socratic hints instead).
 */
export function composeGroundedAnswer(params: {
  question: string;
  hits: GroundedHit[];
  activeLesson: LessonData | null;
  parentUnlocked: boolean;
  weakTopics: WeakTopic[];
}): { spoken: string; lesson: LessonData | null; topic: string } {
  const { question, hits, activeLesson, parentUnlocked, weakTopics } = params;
  const hit = hits[0];
  const lesson = hit?.lesson || activeLesson;

  if (!parentUnlocked && isAnswerSeeking(question)) {
    const hint = hit?.matchedVocab
      ? `ඉඟියක් දෙන්නම්: "${hit.matchedVocab.word}" කියන වචනය ගැන හිතන්න.`
      : lesson
        ? `ඉඟියක් දෙන්නම්: ${lesson.titleSi || lesson.title} පාඩමේ සටහන්වල මේ ගැන තියෙනවා.`
        : 'ඉඟියක් දෙන්නම්: පාඩමේ සටහන් ආයෙත් අහලා බලන්න.';
    return {
      spoken:
        `හොඳ ප්‍රශ්නයක් පුතේ! ඒත් උත්තරය කෙළින්ම කියන්න බැහැ, උත්තර බලන්න පුළුවන් දෙමාපියන්ට විතරයි. ${hint} ` +
        'ඔයා හිතන උත්තරය මට කියන්න, මම හරිද වැරදිද කියලා විතරක් කියන්නම්. උත්සාහ කරලා බලමු!',
      lesson,
      topic: lesson?.title || question.slice(0, 60),
    };
  }

  if (!hit && !activeLesson) {
    return {
      spoken:
        'හොඳ ප්‍රශ්නයක් පුතේ! ඒ ගැන අපේ පාඩම්වල කෙළින්ම හමු වුණේ නැහැ. ' +
        'පාඩමේ නමත් එක්ක ආයෙත් අහන්න, උදාහරණයක් විදිහට "විද්‍යාව පාඩම කියලා දෙන්න" කියලා. ' +
        'නැත්නම් "ප්‍රශ්නයක් අහන්න" කියන්න, මම ඔයාගෙන් ප්‍රශ්නයක් අහන්නම්.',
      lesson: null,
      topic: question.slice(0, 60),
    };
  }

  const target = lesson!;
  const isEnglish = target.subjectId === 'english';
  const explanation = isEnglish
    ? `${shortChunk(hit?.snippetSi || target.overviewSi, 260)} ${shortChunk(hit?.snippetEn || target.overview, 300)}`
    : shortChunk(hit?.snippetSi || target.overviewSi);
  const vocabLine = hit?.matchedVocab
    ? isEnglish
      ? `වැදගත් වචනය: ${hit.matchedVocab.word}. තේරුම තමයි, ${hit.matchedVocab.meaningSi}. Example: ${hit.matchedVocab.example}`
      : `වැදගත් වචනය: ${hit.matchedVocab.word} කියන්නේ ${hit.matchedVocab.meaningSi}.`
    : target.vocabulary[0]
      ? isEnglish
        ? `වැදගත් වචනය: ${target.vocabulary[0].word}. තේරුම තමයි, ${target.vocabulary[0].meaningSi}.`
        : `වැදගත් වචනය: ${target.vocabulary[0].word} කියන්නේ ${target.vocabulary[0].meaningSi}.`
      : '';
  const weakNote = weakTopics.some((w) => !w.resolved && w.lessonId === target.id)
    ? isEnglish
      ? 'මේක ඔයාට ටිකක් අමාරු තැනක්, ඒ නිසා අපි හෙමින් යමු.'
      : 'මේක ඔයාට ටිකක් අමාරු තැනක්, ඒ නිසා අපි හෙමින් යමු.'
    : '';

  const spoken = isEnglish
    ? [
        `හොඳ ප්‍රශ්නයක් පුතේ! මේක ${target.title} පාඩමෙන්. Great question, Sachee!`,
        weakNote,
        explanation,
        vocabLine,
        'මතක තියාගන්න ලේසි ක්‍රමයක්: වැදගත් වචනය තුන් වතාවක් හයියෙන් කියන්න. Say the key word out loud three times.',
        'දැන් ඔයාගේ වචනවලින් මට කියලා බලන්න. Now say it back to me. I am listening.',
      ].filter(Boolean).join(' ')
    : [
        `හොඳ ප්‍රශ්නයක් පුතේ! මේක ${target.titleSi || target.title} පාඩමෙන්.`,
        weakNote,
        explanation,
        vocabLine,
        'මතක තියාගන්න ලේසි ක්‍රමයක්: වැදගත් වචනය තුන් වතාවක් හයියෙන් කියන්න.',
        'දැන් ඔයාගේ වචනවලින් මට කියලා බලන්න. මම අහගෙන ඉන්නවා.',
      ].filter(Boolean).join(' ');

  return { spoken, lesson: target, topic: target.title };
}
