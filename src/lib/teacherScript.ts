import { LessonData } from '../types';

/**
 * Teacher-style spoken explanation for a lesson, built from the lesson's own
 * content. Every subject except English is explained in Sinhala, the way a
 * teacher would talk in class: greeting, what we learn today, each note and
 * section explained, a worked example talked through, key words, a quick
 * check question, and a recap with homework. English lessons get the same
 * treatment in English.
 *
 * This is a script for the device text-to-speech voice — not a recorded
 * human teacher. Voice quality depends on the Sinhala voice installed on
 * the device (see getVoiceStatus in lib/audio).
 */

export interface TeacherSegment {
  id: string;
  title: string;
  text: string;
}

const SINHALA_RE = /[\u0D80-\u0DFF]/;

function hasSinhala(text?: string): boolean {
  return Boolean(text && SINHALA_RE.test(text));
}

/** Prefer whichever field actually carries Sinhala explanation text. */
function sinhalaText(...candidates: (string | undefined)[]): string {
  for (const candidate of candidates) {
    if (hasSinhala(candidate)) return candidate!.trim();
  }
  return (candidates.find((c) => c && c.trim()) || '').trim();
}

function englishText(...candidates: (string | undefined)[]): string {
  for (const candidate of candidates) {
    if (candidate && candidate.trim() && !hasSinhala(candidate)) return candidate.trim();
  }
  return (candidates.find((c) => c && c.trim()) || '').trim();
}

function ensureSentence(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  return /[.!?…।]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

export function buildTeacherScript(
  lesson: LessonData,
  options?: { parentUnlocked?: boolean }
): TeacherSegment[] {
  const parentUnlocked = Boolean(options?.parentUnlocked);
  return lesson.subjectId === 'english'
    ? englishScript(lesson)
    : sinhalaScript(lesson, parentUnlocked);
}

/**
 * Study-notes review: every note and section read aloud fully in Sinhala
 * (English lessons in English with Sinhala explanations where present),
 * with pause-and-recall prompts between sections so the child memorizes.
 * Answer-bearing content (example solutions, check answers) is parent-only.
 */
export function buildNotesReviewScript(
  lesson: LessonData,
  options?: { parentUnlocked?: boolean }
): TeacherSegment[] {
  const parentUnlocked = Boolean(options?.parentUnlocked);
  if (lesson.subjectId === 'english') {
    const segments: TeacherSegment[] = [
      {
        id: 'review-intro',
        title: 'Notes review',
        text: `Let's review the study notes for ${lesson.title}. Listen carefully. After each part, I will pause so you can say the key idea back to yourself.`,
      },
    ];
    lesson.notes.forEach((note, i) => {
      segments.push({
        id: `review-note-${i}`,
        title: note.heading,
        text: [
          `Part ${i + 1}. ${note.heading}.`,
          ensureSentence(englishText(note.contentEn)),
          hasSinhala(note.contentSi) ? `සිංහලෙන් කිව්වොත්, ${ensureSentence(note.contentSi)}` : '',
          'Now pause. Say the main idea in your own words. Then continue.',
        ].filter(Boolean).join(' '),
      });
    });
    (lesson.sections || []).forEach((section, i) => {
      segments.push({
        id: `review-section-${i}`,
        title: section.title,
        text: [
          `Next part. ${section.title}.`,
          ensureSentence(englishText(section.contentEn)),
          hasSinhala(section.explanationSi) ? `සිංහල පැහැදිලි කිරීම, ${ensureSentence(section.explanationSi)}` : '',
          'Pause and recall: what are the key words here?',
        ].filter(Boolean).join(' '),
      });
    });
    segments.push({
      id: 'review-end',
      title: 'Review complete',
      text: `Great reviewing, Sachee! You listened to all the notes for ${lesson.title}. Now try the practice questions.`,
    });
    return segments.filter((s) => s.text.trim().length > 0);
  }

  const title = sinhalaText(lesson.titleSi, lesson.title);
  const segments: TeacherSegment[] = [
    {
      id: 'review-intro',
      title: 'සටහන් සමාලෝචනය',
      text: `ආයුබෝවන් පුතේ! දැන් අපි ${title} පාඩමේ අධ්‍යයන සටහන් ඔක්කොම සිංහලෙන් අහමු. හැම කොටසකටම පස්සේ මම පොඩ්ඩක් නවතිනවා. එතකොට ඔයාට ප්‍රධාන කරුණ තනියම කියාගන්න පුළුවන්. එහෙම කළාම හොඳට මතක හිටිනවා.`,
    },
  ];
  lesson.notes.forEach((note, i) => {
    const body = sinhalaText(note.contentEn, note.contentSi);
    const simple = sinhalaText(note.contentSi);
    segments.push({
      id: `review-note-${i}`,
      title: note.heading,
      text: [
        `කොටස ${i + 1}. ${note.heading}.`,
        ensureSentence(body),
        simple && simple !== body && simple.length > 20
          ? `සරලවම කිව්වොත්, ${ensureSentence(simple)}`
          : '',
        'දැන් පොඩ්ඩක් නවතින්න. මේ කොටසේ ප්‍රධාන කරුණ ඔයාගේ වචනවලින් කියාගන්න. ඊට පස්සේ ඉදිරියට යමු.',
      ].filter(Boolean).join(' '),
    });
  });
  (lesson.sections || []).forEach((section, i) => {
    const body = sinhalaText(section.contentEn, section.explanationSi);
    const simple = sinhalaText(section.explanationSi);
    segments.push({
      id: `review-section-${i}`,
      title: section.title,
      text: [
        `ඊළඟ කොටස. ${section.title}.`,
        ensureSentence(body),
        simple && simple !== body && simple.length > 20
          ? `ඒ කියන්නේ, ${ensureSentence(simple)}`
          : '',
        'මතකද බලන්න: මේ කොටසේ වැදගත්ම වචන මොනවද? හිතින් කියාගන්න.',
      ].filter(Boolean).join(' '),
    });
  });
  const vocab = lesson.vocabulary.slice(0, 10);
  if (vocab.length) {
    segments.push({
      id: 'review-vocab',
      title: 'වචන මතකය',
      text: [
        'දැන් වචන ටික මතකද බලමු. මම වචනය කියනවා, ඔයා තේරුම හිතින් කියාගන්න.',
        ...vocab.map((v) => `${v.word}. තේරුම තමයි, ${ensureSentence(v.meaningSi)}`),
      ].join(' '),
    });
  }
  if (parentUnlocked && lesson.examples[0]) {
    const example = lesson.examples[0];
    segments.push({
      id: 'review-example-parent',
      title: 'උදාහරණ විසඳුම (දෙමාපියන්ට)',
      text: [
        'දෙමාපියන් සඳහා උදාහරණ විසඳුම.',
        ensureSentence(sinhalaText(example.problem)),
        ensureSentence(sinhalaText(example.solutionSteps, example.explanationSi)),
      ].filter(Boolean).join(' '),
    });
  }
  segments.push({
    id: 'review-end',
    title: 'සමාලෝචනය අවසන්',
    text: `හොඳයි පුතේ! ${title} සටහන් ඔක්කොම අහලා ඉවරයි. දැන් ප්‍රශ්න ටික කරලා බලන්න. වැරදුණොත් කමක් නැහැ, අපි ආයෙත් පුහුණු වෙමු.`,
  });
  return segments.filter((s) => s.text.trim().length > 0);
}

function sinhalaScript(lesson: LessonData, parentUnlocked: boolean): TeacherSegment[] {
  const segments: TeacherSegment[] = [];
  const title = sinhalaText(lesson.titleSi, lesson.title);

  segments.push({
    id: 'intro',
    title: 'ආරම්භය',
    text: [
      `ආයුබෝවන් පුතේ! අද අපේ පාඩම තමයි, ${title}.`,
      `මේක ${lesson.unitNumber} වෙනි ඒකකය. හොඳට අහගෙන ඉන්න, අමාරු තැනක් තිබුණොත් නැවත අහන්න පුළුවන්.`,
      ensureSentence(sinhalaText(lesson.overviewSi, lesson.overview)),
      'එහෙනම් අපි පටන් ගමු.',
    ].join(' '),
  });

  lesson.notes.forEach((note, i) => {
    const body = sinhalaText(note.contentEn, note.contentSi);
    const simple = sinhalaText(note.contentSi);
    const parts = [`දැන් බලමු, ${note.heading}.`, ensureSentence(body)];
    if (simple && simple !== body && simple.length > 20) {
      parts.push(`සරලව කිව්වොත්, ${ensureSentence(simple)}`);
    }
    if (i === 0) parts.push('මේ කරුණ හොඳට මතක තියාගන්න.');
    segments.push({ id: `note-${i}`, title: note.heading, text: parts.join(' ') });
  });

  (lesson.sections || []).forEach((section, i) => {
    const body = sinhalaText(section.contentEn, section.explanationSi);
    const simple = sinhalaText(section.explanationSi);
    const parts = [`ඊළඟට, ${section.title}.`, ensureSentence(body)];
    if (simple && simple !== body && simple.length > 20) {
      parts.push(`ඒ කියන්නේ, ${ensureSentence(simple)}`);
    }
    segments.push({ id: `section-${i}`, title: section.title, text: parts.join(' ') });
  });

  const example = lesson.examples[0];
  if (example) {
    segments.push({
      id: 'example',
      title: 'උදාහරණයක් බලමු',
      text: parentUnlocked
        ? [
            'දැන් උදාහරණයක් අරගෙන බලමු.',
            ensureSentence(sinhalaText(example.problem)),
            ensureSentence(sinhalaText(example.solutionSteps, example.explanationSi)),
            ensureSentence(sinhalaText(example.explanationSi)),
            'තේරුණාද? උදාහරණය ආයෙත් බලලා තනියම උත්සාහ කරලා බලන්න.',
          ].filter(Boolean).join(' ')
        : [
            'දැන් උදාහරණයක් අරගෙන බලමු.',
            ensureSentence(sinhalaText(example.problem)),
            'මුලින්ම ඔයා තනියම හදලා බලන්න පුතේ. විසඳුම බලන්න පුළුවන් අම්මටයි තාත්තටයි විතරයි. හිරවුණොත් ඉඟියක් ඉල්ලන්න.',
          ].filter(Boolean).join(' '),
    });
  }

  const vocab = lesson.vocabulary.slice(0, 8);
  if (vocab.length) {
    segments.push({
      id: 'vocab',
      title: 'වැදගත් වචන',
      text: [
        'දැන් මේ පාඩමේ වැදගත් වචන ටිකක් බලමු.',
        ...vocab.map((v) => `${v.word} කියන්නේ, ${ensureSentence(v.meaningSi)}`),
        'මේ වචන පොතේ ලියාගෙන මතක තියාගන්න.',
      ].join(' '),
    });
  }

  const check = lesson.mcqs[0];
  if (check) {
    segments.push({
      id: 'check',
      title: 'පොඩි ප්‍රශ්නයක්',
      text: parentUnlocked
        ? [
            'දැන් මම ප්‍රශ්නයක් අහන්නම්. හිතලා උත්තර දෙන්න.',
            ensureSentence(check.question),
            `උත්තරය තමයි, ${ensureSentence(check.options[check.correctIndex] || '')}`,
            ensureSentence(check.explanationSi),
            'හරි උත්තරය දුන්නා නම් හොඳයි!',
          ].join(' ')
        : [
            'දැන් මම ප්‍රශ්නයක් අහන්නම්. හිතලා උත්තර දෙන්න.',
            ensureSentence(check.question),
            'උත්තරය හිතින් කියාගන්න. හරි උත්තරය බලන්න පුළුවන් දෙමාපියන්ට විතරයි. පාඩමේ ප්‍රශ්න කොටසට ගිහින් උත්තර දීලා බලන්න.',
          ].join(' '),
    });
  }

  const homework = lesson.homework[0];
  segments.push({
    id: 'recap',
    title: 'අවසාන සාරාංශය',
    text: [
      `අද අපි ${title} පාඩම ඉගෙන ගත්තා.`,
      ensureSentence(sinhalaText(lesson.overviewSi, lesson.overview)),
      homework ? `ගෙදර වැඩ විදිහට, ${ensureSentence(sinhalaText(homework.task))}` : '',
      'පාඩමේ ප්‍රශ්න ටිකත් කරලා බලන්න. හොඳට වැඩ කළා පුතේ! ඊළඟ පාඩමෙන් හමුවෙමු.',
    ].filter(Boolean).join(' '),
  });

  return segments.filter((s) => s.text.trim().length > 0);
}

function englishScript(lesson: LessonData): TeacherSegment[] {
  const segments: TeacherSegment[] = [];

  segments.push({
    id: 'intro',
    title: 'Introduction',
    text: [
      `Hello Sachee! Today's English lesson is, ${lesson.title}.`,
      `This is Unit ${lesson.unitNumber}. Listen carefully, and repeat after me when I ask you.`,
      ensureSentence(englishText(lesson.overview)),
      "Let's begin.",
    ].join(' '),
  });

  lesson.notes.forEach((note, i) => {
    segments.push({
      id: `note-${i}`,
      title: note.heading,
      text: [`Now, ${note.heading}.`, ensureSentence(englishText(note.contentEn))].join(' '),
    });
  });

  (lesson.sections || []).slice(0, 6).forEach((section, i) => {
    segments.push({
      id: `section-${i}`,
      title: section.title,
      text: [`Next, ${section.title}.`, ensureSentence(englishText(section.contentEn))].join(' '),
    });
  });

  const vocab = lesson.vocabulary.slice(0, 8);
  if (vocab.length) {
    segments.push({
      id: 'vocab',
      title: 'Key words',
      text: [
        'Now listen to the key words. Repeat each word after me.',
        ...vocab.map((v) => `${v.word}. ${ensureSentence(englishText(v.example))}`),
      ].join(' '),
    });
  }

  segments.push({
    id: 'recap',
    title: 'Recap',
    text: [
      `Today we learned about ${lesson.title}.`,
      ensureSentence(englishText(lesson.overview)),
      'Practise the speaking and writing activities in this lesson. Well done, Sachee!',
    ].join(' '),
  });

  return segments.filter((s) => s.text.trim().length > 0);
}
