import { LessonData, SubjectInfo } from '../types';
import { COMPLETE_ENGLISH_UNITS } from './englishComplete';
import { SCIENCE_UNITS_1_TO_4 } from './scienceUnits1to4';
import { SCIENCE_UNITS_5_TO_8 } from './scienceUnits5to8';
import { SCIENCE_UNITS_9_TO_12 } from './scienceUnits9to12';
import { SCIENCE_UNITS_13_TO_15 } from './scienceUnits13to15';
import { applySyllabusExpansions } from './expansion';
import { SCIENCE_UNITS_13_TO_14 } from './scienceUnits13to14';
import { BUDDHISM_UNITS_1_TO_11 } from './buddhismUnits1to11';
import { BUDDHISM_UNITS_12_TO_22 } from './buddhismUnits12to22';
import { CIVIC_UNITS } from './civicUnits';
import { HISTORY_UNITS } from './historyUnits';

export const HERO_IMAGE = `${import.meta.env.BASE_URL}src/assets/images/hero_sachee_study_1798097466048.jpg`;
export const IMG_WINGS = `${import.meta.env.BASE_URL}src/assets/images/lesson_english_wings_1798097467274.jpg`;
export const IMG_NATURE = `${import.meta.env.BASE_URL}src/assets/images/lesson_english_nature_1798097467375.jpg`;
export const IMG_COMMUNITY = `${import.meta.env.BASE_URL}src/assets/images/lesson_english_community_1798097466737.jpg`;
export const IMG_SCIENCE_CELL = `${import.meta.env.BASE_URL}src/assets/images/lesson_science_cell_1798097466786.jpg`;
export const APP_LOGO = `${import.meta.env.BASE_URL}src/assets/images/app_logo_mark_1798097467375.jpg`;

export const SUBJECTS: SubjectInfo[] = [
  {
    id: 'english',
    name: 'English',
    nameSi: 'ඉංග්‍රීසි',
    color: '#1D4ED8',
    accentBg: 'bg-blue-50',
    accentText: 'text-blue-700',
    description: 'Complete official Grade 8 English Pupil’s Book & Workbook (All 10 Units, Grammar, Activities, Fill-in-Blanks, Handwriting Pad & AI Sensei).',
    totalUnits: 10,
    featured: true,
  },
  {
    id: 'science',
    name: 'Science',
    nameSi: 'විද්‍යාව',
    color: '#059669',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    description: 'Complete official Grade 8 Science Part I & Part II (All 15 Units, 266 printed textbook pages, Sinhala↔English glossaries, Activities, MCQs, Interactive Drills & AI Sensei).',
    totalUnits: 15,
    featured: true,
  },
  {
    id: 'maths',
    name: 'Mathematics',
    nameSi: 'ගණිතය',
    color: '#B45309',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-700',
    description: 'Number patterns, algebra, geometry, fractions & statistics.',
    totalUnits: 20,
  },
  {
    id: 'history',
    name: 'History',
    nameSi: 'ඉතිහාසය',
    color: '#9A3412',
    accentBg: 'bg-orange-50',
    accentText: 'text-orange-700',
    description: 'Complete official Grade 8 History textbook (All 14 chapters, Book Pages, MCQs, Vocabulary & AI Sensei).',
    totalUnits: 14,
  },
  {
    id: 'sinhala',
    name: 'Sinhala',
    nameSi: 'සිංහල',
    color: '#7C2D12',
    accentBg: 'bg-stone-100',
    accentText: 'text-stone-700',
    description: 'සාහිත්‍යය, ව්‍යාකරණ, රචනා හා අවබෝධය.',
    totalUnits: 16,
  },
  {
    id: 'geography',
    name: 'Geography',
    nameSi: 'භූගෝල විද්‍යාව',
    color: '#0E7490',
    accentBg: 'bg-cyan-50',
    accentText: 'text-cyan-700',
    description: 'Maps, climate, Sri Lankan regions & world landforms.',
    totalUnits: 8,
  },
  {
    id: 'ict',
    name: 'ICT',
    nameSi: 'තොරතුරු තාක්ෂණය',
    color: '#4338CA',
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-700',
    description: 'Number systems, flowcharts, spreadsheets & digital safety.',
    totalUnits: 7,
  },
  {
    id: 'civic',
    name: 'Civic Education',
    nameSi: 'පුරවැසි අධ්‍යාපනය',
    color: '#0F766E',
    accentBg: 'bg-teal-50',
    accentText: 'text-teal-700',
    description: 'Complete official Grade 8 Civic Education textbook (All 6 chapters, Book Pages, MCQs, Vocabulary & AI Sensei).',
    totalUnits: 6,
  },
  {
    id: 'buddhism',
    name: 'Buddhism',
    nameSi: 'බුද්ධ ධර්මය',
    color: '#B45309',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-700',
    description: 'Complete official Grade 8 Buddhism textbook (All 22 chapters, Book Pages, MCQs, Vocabulary & AI Sensei).',
    totalUnits: 22,
  },
  {
    id: 'health',
    name: 'Health & PE',
    nameSi: 'සෞඛ්‍යය හා ශාරීරික',
    color: '#BE123C',
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-700',
    description: 'Nutrition, fitness, sports skills & healthy adolescent habits.',
    totalUnits: 9,
  },
];

const RAW_BUILTIN_LESSONS: LessonData[] = [
  ...COMPLETE_ENGLISH_UNITS,

  ...SCIENCE_UNITS_1_TO_4,
  ...SCIENCE_UNITS_5_TO_8,
  ...SCIENCE_UNITS_9_TO_12,
  ...SCIENCE_UNITS_13_TO_14,
  ...SCIENCE_UNITS_13_TO_15,
  ...BUDDHISM_UNITS_1_TO_11,
  ...BUDDHISM_UNITS_12_TO_22,
  ...CIVIC_UNITS,
  ...HISTORY_UNITS,

  // ගණිතය — ඒකකය 1
  {
    id: 'math-u1-patterns',
    subjectId: 'maths',
    term: 'Term 1',
    unitNumber: 1,
    pageRange: 'ඒකකය 1',
    title: 'සංඛ්‍යා රටා සහ අනුක්‍රම',
    titleSi: 'සංඛ්‍යා රටා සහ අනුක්‍රම',
    overview: 'සමාන්තර, ත්‍රිකෝණමය හා වර්ග සංඛ්‍යා අනුක්‍රමවල සැඟවුණු රීති හඳුනාගෙන ඕනෑම පදයක් සොයමු.',
    overviewSi: 'සංඛ්‍යා රටාවක රීතිය අල්ලගෙන ඊළඟ සංඛ්‍යා සහ පොදු පදය හොයමු!',
    notes: [
      { heading: 'පොදු අන්තරය සහ පොදු පදය', contentEn: 'පිට පිට පද අතර වෙනස හොයලා රීතිය හඳුනාගන්න (4, 9, 14, 19 → +5). වර්ග සංඛ්‍යා: n². ත්‍රිකෝණ සංඛ්‍යා: 1, 3, 6, 10, 15.', contentSi: 'පිට පිට සංඛ්‍යා අතර වෙනස හොයලා රටාව අල්ලගන්න.' },
    ],
    vocabulary: [
      { word: 'අනුක්‍රමය', meaningSi: 'රීතියකට අනුව පෙළගැස්වූ සංඛ්‍යා', example: '2, 5, 8, 11 යනු අනුක්‍රමයකි.' },
      { word: 'පොදු පදය', meaningSi: 'ඕනෑම n වන පදය සොයන සූත්‍රය', example: 'ඉරට්ටේ සංඛ්‍යා: 2n.' },
      { word: 'වර්ග සංඛ්‍යාව', meaningSi: 'සංඛ්‍යාවක් එයින්ම ගුණ කළ විට ලැබෙන සංඛ්‍යාව', example: '16 = 4 × 4.' },
    ],
    examples: [{ title: 'ඊළඟ පද දෙක', problem: '7, 11, 15, 19, __, __', solutionSteps: 'හැම පියවරකදීම +4 → 23, 27.', explanationSi: 'හැම වෙලේම +4 එකතු කරන්න.' }],
    homework: [{ task: '6 වන වර්ග සංඛ්‍යාව සහ 5 වන ත්‍රිකෝණ සංඛ්‍යාව සොයන්න.', hintSi: '6×6 සහ 1, 3, 6, 10, 15.', modelAnswer: '36 සහ 15.' }],
    mcqs: [
      { id: 'math1-q1', question: '3, 6, 10, 15, ___ අනුක්‍රමයේ ඊළඟ පදය කුමක්ද?', options: ['19', '20', '21', '22'], correctIndex: 2, topic: 'ත්‍රිකෝණ සංඛ්‍යා', explanationSi: '+3, +4, +5, +6 → 21.' },
      { id: 'math1-q2', question: 'පොදු පදය 3n + 1 නම්, 5 වන පදය කුමක්ද?', options: ['15', '16', '14', '18'], correctIndex: 1, topic: 'පොදු පදය', explanationSi: '3(5) + 1 = 16.' },
    ],
    readingPassage: 'මල් පෙති, මී වද සහ ටයිල් රටාවල සංඛ්‍යා රටා දැකගත හැක. රීතිය හඳුනාගත් පසු සියවන පදය පවා තත්පර කිහිපයකින් සෙවිය හැක.',
    speakingPrompt: '5, 10, 20, 40 අනුක්‍රමයේ ඊළඟ සංඛ්‍යාව සොයන ආකාරය හඬ නඟා පැහැදිලි කරන්න.',
    practicalTask: { title: 'සංඛ්‍යා රටාවක් සාදන්න', prompt: 'පද 5ක සංඛ්‍යා රටාවක් සාදා, එහි රීතිය ලියා, 8 වන පදය සොයන්න.', instructionSi: 'ඔයාගෙම සංඛ්‍යා රටාවක් හදලා 8 වෙනි පදය හොයන්න.', checklist: ['පද 5ක්', 'රීතිය', '8 වන පදය'] },
  },
];

export const BUILTIN_LESSONS: LessonData[] = applySyllabusExpansions(RAW_BUILTIN_LESSONS);
