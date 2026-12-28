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
import { MATHS_UNITS_1_TO_10 } from './mathsUnits1to10';
import { MATHS_UNITS_11_TO_20 } from './mathsUnits11to20';
import { MATHS_UNITS_21_TO_30 } from './mathsUnits21to30';
import { SINHALA_UNITS } from './sinhalaUnits';
import { GEOGRAPHY_UNITS } from './geographyUnits';
import { ICT_UNITS } from './ictUnits';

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
    description: 'Complete official Grade 8 Mathematics Part I & Part II (All 30 Units, Book Pages, MCQs, unlimited practice sums & daily drill).',
    totalUnits: 30,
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
    description: 'Complete official Grade 8 Sinhala textbook (23 book units in 16 lessons, Book Pages, MCQs, Vocabulary & AI Sensei).',
    totalUnits: 16,
  },
  {
    id: 'geography',
    name: 'Geography',
    nameSi: 'භූගෝල විද්‍යාව',
    color: '#0E7490',
    accentBg: 'bg-cyan-50',
    accentText: 'text-cyan-700',
    description: 'Complete official Grade 8 Geography textbook (4 book units in 8 lessons, Book Pages, MCQs, Vocabulary & AI Sensei).',
    totalUnits: 8,
  },
  {
    id: 'ict',
    name: 'ICT',
    nameSi: 'තොරතුරු තාක්ෂණය',
    color: '#4338CA',
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-700',
    description: 'Complete official Grade 8 ICT reading book & workbook (6 chapters + glossary revision, Book Pages, MCQs & Vocabulary).',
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

  ...MATHS_UNITS_1_TO_10,
  ...MATHS_UNITS_11_TO_20,
  ...MATHS_UNITS_21_TO_30,
  ...SINHALA_UNITS,
  ...GEOGRAPHY_UNITS,
  ...ICT_UNITS,
];

export const BUILTIN_LESSONS: LessonData[] = applySyllabusExpansions(RAW_BUILTIN_LESSONS);
