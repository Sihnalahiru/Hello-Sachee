import React, { useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { SubjectId, VocabItem } from '../types';

import vocabSolarSystem from '../assets/images/vocab_solar_system_1798109186766.jpg';
import vocabHumanBiology from '../assets/images/vocab_human_biology_1798109187125.jpg';
import vocabElectricityCircuits from '../assets/images/vocab_electricity_circuits_1798109186341.jpg';
import vocabChemistryMatter from '../assets/images/vocab_chemistry_matter_1798109187998.jpg';
import vocabNaturePlants from '../assets/images/vocab_nature_plants_1798109187718.jpg';
import vocabSoundWaves from '../assets/images/vocab_sound_waves_1798109188286.jpg';
import lessonScienceCell from '../assets/images/lesson_science_cell_1798097466786.jpg';
import lessonEnglishNature from '../assets/images/lesson_english_nature_1798097467375.jpg';
import lessonEnglishCommunity from '../assets/images/lesson_english_community_1798097466737.jpg';
import lessonEnglishWings from '../assets/images/lesson_english_wings_1798097467274.jpg';
import heroSacheeStudy from '../assets/images/hero_sachee_study_1798097466048.jpg';

interface ResolvedVisual {
  src?: string;
  label: string;
  accent: string;
  bg: string;
  categoryKey: string;
}

const MATCH_RULES: { keywords: string[]; src: string; label: string; accent: string; bg: string; categoryKey: string }[] = [
  {
    keywords: [
      'micro', 'bacteria', 'yeast', 'fungi', 'algae', 'protozoa', 'virus', 'amoeba', 'paramecium', 'mucor',
      'microscope', 'fermentation', 'putrefaction', 'rancidity', 'antibiotic', 'vaccin', 'compost', 'biogas',
      'ක්ෂුද්‍ර', 'බැක්ටීරියා', 'යීස්ට්', 'දිලීර', 'ඇල්ගී', 'ප්‍රොටොසෝවා', 'වයිරස', 'අණ්වීක්ෂ', 'පැසීම',
      'පූතිභවන', 'මුඩු', 'ප්‍රතිජීවක', 'එන්නත්', 'කොම්පෝස්ට්', 'ජීව වායු', 'මියුකර්', 'ඇමීබා',
    ],
    src: lessonScienceCell,
    label: 'ක්ෂුද්‍ර ජීව ලෝකය',
    accent: '#0F766E',
    bg: '#F0FDFA',
    categoryKey: 'microbes',
  },
  {
    keywords: [
      'solar', 'planet', 'sun', 'moon', 'star', 'orbit', 'rotation', 'revolution', 'eclipse', 'umbra',
      'penumbra', 'zodiac', 'constellation', 'satellite', 'rocket', 'mercury', 'venus', 'earth', 'mars',
      'jupiter', 'saturn', 'uranus', 'neptune', 'polaris', 'sirius', 'orion', 'galaxy', 'season',
      'සෞරග්‍රහ', 'ග්‍රහලෝක', 'සූර්ය', 'චන්ද්‍ර', 'තරු', 'තාරකා', 'භ්‍රමණ', 'පරිභ්‍රමණ', 'ග්‍රහණ',
      'ඡායා', 'රාශි', 'රොකට්', 'චන්ද්‍රිකා', 'අභ්‍යවකාශ', 'පෘථිවි', 'අඟහරු', 'බ්‍රහස්පති', 'සෙනසුරු',
    ],
    src: vocabSolarSystem,
    label: 'සෞරග්‍රහ මණ්ඩලය',
    accent: '#1D4ED8',
    bg: '#EFF6FF',
    categoryKey: 'space',
  },
  {
    keywords: [
      'kidney', 'urea', 'uric', 'urine', 'ureter', 'bladder', 'urethra', 'cortex', 'medulla', 'renal',
      'brain', 'cerebrum', 'cerebellum', 'nerve', 'spinal', 'meninges', 'skin', 'epidermis', 'dermis',
      'melanin', 'sweat', 'vitamin', 'receptor', 'effector', 'coordination', 'excret', 'organ', 'human',
      'වෘක්ක', 'යූරියා', 'මුත්‍ර', 'බාහික', 'මජ්ජාව', 'මොළ', 'මස්තිෂ්ක', 'අනුමස්තිෂ්ක', 'සුෂුම්නා',
      'ස්නායු', 'මෙනින්ජි', 'සම', 'චර්ම', 'අපිචර්ම', 'මෙලනින්', 'ස්වේද', 'දහඩිය', 'විටමින්', 'ප්‍රතිග්‍රාහක',
      'කාරක', 'බහිස්ස්‍රාව', 'ඉන්ද්‍රිය',
    ],
    src: vocabHumanBiology,
    label: 'මානව ඉන්ද්‍රිය පද්ධති',
    accent: '#BE123C',
    bg: '#FFF1F2',
    categoryKey: 'biology',
  },
  {
    keywords: [
      'electric', 'circuit', 'current', 'voltage', 'volt', 'ampere', 'ammeter', 'voltmeter', 'resistor',
      'resistance', 'ohm', 'rheostat', 'ldr', 'led', 'bulb', 'battery', 'cell', 'switch', 'conductor',
      'series', 'parallel', 'magnet', 'pole', 'compass', 'ferrite', 'iron', 'electromagnet', 'electroplat',
      'short-circuit', 'lightning', 'thunder', 'charge', 'galvanometer', 'nichrome', 'solder',
      'විද්‍යුත්', 'පරිපථ', 'ධාරා', 'විභව', 'වෝල්ට්', 'ඇම්පියර්', 'ඇමීටර', 'ප්‍රතිරෝධ', 'ඕම්', 'නියාමක',
      'බල්බ', 'කෝෂ', 'ස්විච්', 'සන්නායක', 'ශ්‍රේණිගත', 'සමාන්තර', 'චුම්බක', 'ධ්‍රැව', 'මාලිමා',
      'ෆෙරයිට්', 'අකුණු', 'ආරෝපණ', 'ලෝහාලේපන', 'නික්‍රෝම්',
    ],
    src: vocabElectricityCircuits,
    label: 'විද්‍යුතය සහ චුම්බක',
    accent: '#B45309',
    bg: '#FFFBEB',
    categoryKey: 'electricity',
  },
  {
    keywords: [
      'matter', 'solid', 'liquid', 'gas', 'particle', 'element', 'compound', 'mixture', 'density',
      'melting', 'boiling', 'sublimation', 'condensation', 'freezing', 'vapor', 'evaporat', 'physical',
      'chemical', 'combustion', 'flame', 'fuel', 'oxygen', 'carbon', 'rust', 'corros', 'acid', 'base',
      'neutral', 'ph', 'litmus', 'phenolphthalein', 'metal', 'lustre', 'malleab', 'ductil', 'brittle',
      'copper', 'zinc', 'sulphur', 'iron', 'mass', 'reactant', 'product', 'tarnish', 'food preserv',
      'pasteur', 'additive', 'preservative', 'sls', 'iso', 'expiry', 'net weight',
      'පදාර්ථ', 'ඝන', 'ද්‍රව', 'වායු', 'අංශු', 'මූලද්‍රව්‍ය', 'සංයෝග', 'මිශ්‍රණ', 'ඝනත්ව', 'ද්‍රවාංක',
      'තාපාංක', 'ඌර්ධ්වපාතන', 'සනීභවන', 'හිමායන', 'වාෂ්ප', 'භෞතික', 'රසායනික', 'දහන', 'දැල්ල',
      'ඉන්ධන', 'ඔක්සිජන්', 'මල', 'විඛාදන', 'අම්ල', 'භස්ම', 'උදාසීන', 'ලිට්මස්', 'ලෝහ', 'දීස්නය',
      'ආහන්‍ය', 'තන්‍ය', 'භංගුර', 'සංශුද්ධ', 'ස්කන්ධ', 'ප්‍රතික්‍රියක', 'පල', 'පරිරක්ෂණ', 'ආකලන',
      'පැස්ටරීකරණ', 'ප්‍රමිති', 'ලේබල',
    ],
    src: vocabChemistryMatter,
    label: 'පදාර්ථය සහ රසායනය',
    accent: '#0369A1',
    bg: '#F0F9FF',
    categoryKey: 'chemistry',
  },
  {
    keywords: [
      'sound', 'wave', 'vibration', 'frequency', 'hertz', 'hz', 'tuning', 'flute', 'drum', 'tabla',
      'guitar', 'violin', 'xylophone', 'pitch', 'noise', 'music', 'therapy', 'hearing', 'membrane',
      'air column', 'string', 'sonor',
      'ධ්වනි', 'ශබ්ද', 'කම්පන', 'සංඛ්‍යාත', 'හර්ට්ස්', 'සරසුල්', 'බටනලා', 'බෙර', 'තබ්ලා', 'ගිටාර්',
      'වයලීන', 'සයිලෆෝන්', 'සංගීත', 'ඝෝෂා', 'ශ්‍රව්‍යතා', 'පටල', 'තන්තු', 'වා කඳන්', 'රැව්',
    ],
    src: vocabSoundWaves,
    label: 'ධ්වනිය සහ කම්පන',
    accent: '#6D28D9',
    bg: '#F5F3FF',
    categoryKey: 'sound',
  },
  {
    keywords: [
      'plant', 'leaf', 'leaves', 'stem', 'root', 'flower', 'photosynth', 'chlorophyll', 'chloroplast',
      'stomata', 'transpir', 'guttation', 'osmosis', 'diffusion', 'xylem', 'phloem', 'mass flow',
      'animal', 'vertebrate', 'invertebrate', 'cnidaria', 'annelida', 'mollusca', 'arthropoda',
      'pisces', 'amphibia', 'reptilia', 'aves', 'mammal', 'life cycle', 'metamorphosis', 'larva',
      'pupa', 'caterpillar', 'nymph', 'tadpole', 'pest', 'biodivers', 'drought', 'flood', 'landslide',
      'monsoon', 'mangrove', 'fruit', 'seed', 'nature', 'forest', 'environment', 'bird', 'wing', 'tree',
      'ශාක', 'පත්‍ර', 'කඳ', 'මුල්', 'පුෂ්ප', 'ප්‍රභාසංශ්ලේෂණ', 'හරිතප්‍රද', 'හරිතලව', 'පුටිකා', 'උත්ස්වේදන',
      'බින්දුද', 'ආසෘති', 'විසරණ', 'ශෛලම', 'ප්ලෝයම', 'සත්ව', 'පෘෂ්ඨවංශ', 'අපෘෂ්ඨවංශ', 'ජීවන චක්‍ර',
      'රූපාන්තරණ', 'කීට', 'පිලා', 'ශිශු', 'ඉස්ගෙඩි', 'පළිබෝධ', 'නියඟ', 'ගංවතුර', 'නායයෑම', 'මෝසම්',
      'පලතුරු', 'බීජ', 'පරිසර', 'වනාන්තර',
    ],
    src: vocabNaturePlants,
    label: 'ශාක, සතුන් සහ පරිසරය',
    accent: '#047857',
    bg: '#ECFDF5',
    categoryKey: 'nature',
  },
  {
    keywords: [
      'wing', 'fly', 'flight', 'eagle', 'feather', 'sky', 'glide', 'soar', 'bird', 'butterfly', 'bee',
    ],
    src: lessonEnglishWings,
    label: 'Wings & Nature',
    accent: '#0284C7',
    bg: '#F0F9FF',
    categoryKey: 'wings',
  },
  {
    keywords: [
      'community', 'friend', 'school', 'family', 'help', 'team', 'share', 'kind', 'village', 'city',
      'culture', 'festival', 'people', 'neighbour', 'respect', 'polite', 'dialogue', 'talk', 'greet',
    ],
    src: lessonEnglishCommunity,
    label: 'Community & Life',
    accent: '#B45309',
    bg: '#FFFBEB',
    categoryKey: 'community',
  },
  {
    keywords: [
      'garden', 'river', 'mountain', 'ocean', 'rain', 'weather', 'sunlight', 'breeze', 'flower',
      'beauty', 'park', 'wildlife', 'sri lanka', 'travel', 'journey', 'adventure', 'camp',
    ],
    src: lessonEnglishNature,
    label: 'Nature & Travel',
    accent: '#0F766E',
    bg: '#F0FDFA',
    categoryKey: 'english-nature',
  },
];

function resolveVocabVisual(item: VocabItem, subjectId: SubjectId, unitNumber?: number): ResolvedVisual {
  if (item.image) {
    return {
      src: item.image,
      label: item.imageCaption || item.word,
      accent: '#0F766E',
      bg: '#F0FDFA',
      categoryKey: 'custom',
    };
  }

  const haystack = `${item.word} ${item.meaningSi} ${item.example}`.toLowerCase();
  for (const rule of MATCH_RULES) {
    if (rule.keywords.some((kw) => haystack.includes(kw.toLowerCase()))) {
      return {
        src: rule.src,
        label: item.imageCaption || rule.label,
        accent: rule.accent,
        bg: rule.bg,
        categoryKey: rule.categoryKey,
      };
    }
  }

  if (subjectId === 'science' && unitNumber) {
    if (unitNumber === 1) return { src: lessonScienceCell, label: 'විද්‍යාව · 1 ඒකකය', accent: '#0F766E', bg: '#F0FDFA', categoryKey: 'microbes' };
    if (unitNumber === 2 || unitNumber === 3 || unitNumber === 11 || unitNumber === 12 || unitNumber === 15) {
      return { src: vocabNaturePlants, label: 'ජීවීන් සහ පරිසරය', accent: '#047857', bg: '#ECFDF5', categoryKey: 'nature' };
    }
    if (unitNumber === 4 || unitNumber === 8 || unitNumber === 13) {
      return { src: vocabChemistryMatter, label: 'පදාර්ථය සහ රසායනය', accent: '#0369A1', bg: '#F0F9FF', categoryKey: 'chemistry' };
    }
    if (unitNumber === 5) return { src: vocabSoundWaves, label: 'ධ්වනිය', accent: '#6D28D9', bg: '#F5F3FF', categoryKey: 'sound' };
    if (unitNumber === 6 || unitNumber === 7 || unitNumber === 10) {
      return { src: vocabElectricityCircuits, label: 'විද්‍යුතය සහ චුම්බක', accent: '#B45309', bg: '#FFFBEB', categoryKey: 'electricity' };
    }
    if (unitNumber === 9) return { src: vocabHumanBiology, label: 'මානව ඉන්ද්‍රිය පද්ධති', accent: '#BE123C', bg: '#FFF1F2', categoryKey: 'biology' };
    if (unitNumber === 14) return { src: vocabSolarSystem, label: 'සෞරග්‍රහ මණ්ඩලය', accent: '#1D4ED8', bg: '#EFF6FF', categoryKey: 'space' };
  }

  if (subjectId === 'english') {
    return { src: lessonEnglishCommunity, label: 'English Vocabulary', accent: '#0369A1', bg: '#F0F9FF', categoryKey: 'english' };
  }

  if (subjectId === 'maths') {
    return { label: 'ගණිත සංකල්පය', accent: '#4338CA', bg: '#EEF2FF', categoryKey: 'maths' };
  }

  return { src: heroSacheeStudy, label: item.word, accent: '#0F766E', bg: '#F0FDFA', categoryKey: 'default' };
}

interface VocabVisualProps {
  item: VocabItem;
  subjectId: SubjectId;
  unitNumber?: number;
  className?: string;
}

export const VocabVisual: React.FC<VocabVisualProps> = ({
  item,
  subjectId,
  unitNumber,
  className = '',
}) => {
  const [zoomOpen, setZoomOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const visual = resolveVocabVisual(item, subjectId, unitNumber);

  const showSvgFallback = !visual.src || imgFailed;

  return (
    <>
      <button
        type="button"
        onClick={() => setZoomOpen(true)}
        aria-label={`View illustration for ${item.word}`}
        className={`group relative block w-full overflow-hidden rounded-xl border border-slate-200/80 text-left focus:outline-none focus:ring-2 focus:ring-teal-500/40 ${className}`}
        style={{ backgroundColor: visual.bg }}
      >
        <div className="aspect-[16/10] w-full overflow-hidden">
          {showSvgFallback ? (
            <svg
              viewBox="0 0 320 200"
              className="h-full w-full"
              role="img"
              aria-label={visual.label}
            >
              <rect width="320" height="200" fill={visual.bg} />
              <circle cx="64" cy="56" r="46" fill={visual.accent} fillOpacity="0.12" />
              <circle cx="268" cy="154" r="64" fill={visual.accent} fillOpacity="0.09" />
              <g transform="translate(112, 52)">
                <rect x="0" y="0" width="96" height="96" rx="22" fill={visual.accent} fillOpacity="0.16" />
                <text
                  x="48"
                  y="59"
                  textAnchor="middle"
                  fill={visual.accent}
                  fontSize="38"
                  fontWeight="800"
                  fontFamily="Plus Jakarta Sans, Noto Sans Sinhala, sans-serif"
                >
                  {item.word.trim().slice(0, 1).toUpperCase()}
                </text>
              </g>
              <text
                x="160"
                y="176"
                textAnchor="middle"
                fill={visual.accent}
                fontSize="13"
                fontWeight="700"
                fontFamily="Noto Sans Sinhala, DM Sans, sans-serif"
              >
                {visual.label}
              </text>
            </svg>
          ) : (
            <img
              src={visual.src}
              alt={visual.label}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          )}
        </div>

        <div className="flex items-center justify-between gap-2 bg-white/95 px-2.5 py-1.5 border-t border-slate-100">
          <span className="truncate text-[11px] font-semibold text-slate-600 sinhala-text">
            {visual.label}
          </span>
          <Maximize2 className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-teal-700 transition-colors" />
        </div>
      </button>

      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs animate-scale-in"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={item.word}
        >
          <div
            className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
              <div className="min-w-0">
                <h4 className="truncate text-base font-bold text-slate-900 sinhala-text">{item.word}</h4>
                <p className="truncate text-xs text-slate-500 sinhala-text">{item.meaningSi}</p>
              </div>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                aria-label="Close preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-[4/3] w-full bg-slate-50">
              {showSvgFallback ? (
                <svg viewBox="0 0 400 300" className="h-full w-full">
                  <rect width="400" height="300" fill={visual.bg} />
                  <circle cx="200" cy="140" r="76" fill={visual.accent} fillOpacity="0.14" />
                  <text
                    x="200"
                    y="158"
                    textAnchor="middle"
                    fill={visual.accent}
                    fontSize="58"
                    fontWeight="800"
                  >
                    {item.word.trim().slice(0, 1).toUpperCase()}
                  </text>
                  <text
                    x="200"
                    y="252"
                    textAnchor="middle"
                    fill={visual.accent}
                    fontSize="18"
                    fontWeight="700"
                    fontFamily="Noto Sans Sinhala, DM Sans, sans-serif"
                  >
                    {visual.label}
                  </text>
                </svg>
              ) : (
                <img
                  src={visual.src}
                  alt={visual.label}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="px-4 py-3 bg-slate-50/80 border-t border-slate-100">
              <p className="text-xs text-slate-700 leading-relaxed sinhala-text">{item.example}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
