import { LessonData } from '../types';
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

export * from './subjects';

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
