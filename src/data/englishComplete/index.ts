import { LessonData } from '../../types';
import { ENGLISH_UNITS_1_TO_5, PB_PDF_URL, WB_PDF_URL } from '../englishUnits1to5';
import { ENGLISH_UNITS_6_TO_10 } from '../englishUnits6to10';
import unit06Raw from './unit06.json';
import unit08Raw from './unit08.json';
import unit09Raw from './unit09.json';
import unit10Raw from './unit10.json';

const PAGE_RANGES: Record<number, { pb: [number, number]; wb: [number, number] }> = {
  1: { pb: [1, 11], wb: [1, 7] },
  2: { pb: [12, 22], wb: [8, 15] },
  3: { pb: [23, 33], wb: [16, 26] },
  4: { pb: [34, 48], wb: [27, 36] },
  5: { pb: [49, 61], wb: [37, 44] },
  6: { pb: [62, 70], wb: [45, 50] },
  7: { pb: [71, 85], wb: [51, 60] },
  8: { pb: [86, 96], wb: [61, 71] },
  9: { pb: [97, 103], wb: [72, 73] },
  10: { pb: [104, 109], wb: [74, 78] },
};

function enrichUnit(unit: LessonData): LessonData {
  const ranges = PAGE_RANGES[unit.unitNumber];
  const coverPage = ranges?.pb[0] || 1;
  return {
    ...unit,
    pbPdfUrl: PB_PDF_URL,
    wbPdfUrl: WB_PDF_URL,
    pbPageRange: ranges?.pb,
    wbPageRange: ranges?.wb,
    pbFolder: 'pb',
    pbBookLabel: 'Pupil’s Book',
    image: `${import.meta.env.BASE_URL}textbook-pages/pb/p${String(coverPage).padStart(3, '0')}.jpg`,
  };
}

// Keep the richer extracted JSON units (U6, U8, U9, U10) merged cleanly with U1–U5 and U7
const baseU7 = ENGLISH_UNITS_6_TO_10.find((u) => u.unitNumber === 7)!;

export const COMPLETE_ENGLISH_UNITS: LessonData[] = [
  ...ENGLISH_UNITS_1_TO_5,
  unit06Raw as unknown as LessonData,
  baseU7,
  unit08Raw as unknown as LessonData,
  unit09Raw as unknown as LessonData,
  unit10Raw as unknown as LessonData,
].map(enrichUnit);
