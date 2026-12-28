/**
 * Procedural maths practice sums for Hello Sachee.
 *
 * Lahiru: his son is weak at maths, so he needs "ganan sahenna" — lots and
 * lots of sums. Every sum here is generated with its answer computed in
 * code (never typed by hand), so answers are correct by construction.
 * Difficulty 1 (easy) → 3 (hard). Sets are unlimited: regenerate forever.
 */

export type MathsDifficulty = 1 | 2 | 3;

export interface MathsSum {
  id: string;
  skill: string;
  skillSi: string;
  difficulty: MathsDifficulty;
  question: string;
  /** Numeric answer (fractions stored as decimal value). */
  answer: number;
  /** How the answer is displayed, e.g. "3/4", "Rs. 450", "36 cm²". */
  answerText: string;
  /** Step-by-step solution in Sinhala. */
  solutionSi: string[];
  hintSi: string;
}

export interface MathsSkill {
  key: string;
  nameSi: string;
  /** Sinhala/English keywords matched against a unit title to map skills. */
  keywords: string[];
}

export const MATHS_SKILLS: MathsSkill[] = [
  { key: 'sequences', nameSi: 'සංඛ්‍යා රටා', keywords: ['රටා', 'අනුක්‍රම', 'pattern', 'sequence'] },
  { key: 'integers', nameSi: 'නිඛිල සංඛ්‍යා', keywords: ['නිඛිල', 'ඍණ', 'integer'] },
  { key: 'fractions', nameSi: 'භාග', keywords: ['භාග', 'fraction'] },
  { key: 'decimals', nameSi: 'දශම සංඛ්‍යා', keywords: ['දශම', 'decimal'] },
  { key: 'percent', nameSi: 'ප්‍රතිශත', keywords: ['ප්‍රතිශත', 'percent'] },
  { key: 'ratio', nameSi: 'අනුපාත', keywords: ['අනුපාත', 'ratio', 'සමානුපාත'] },
  { key: 'algebra', nameSi: 'වීජ ගණිතය', keywords: ['වීජ', 'සමීකරණ', 'algebra', 'ප්‍රකාශන'] },
  { key: 'powers', nameSi: 'බල සහ මූල', keywords: ['බල', 'වර්ගමූල', 'ඝනමූල', 'power', 'මූල'] },
  { key: 'lcmhcf', nameSi: 'කුඩාම පොදු ගුණාකාරය සහ මහා පොදු සාධකය', keywords: ['ගුණාකාර', 'සාධක', 'lcm', 'hcf'] },
  { key: 'area', nameSi: 'වර්ගඵලය සහ පරිමිතිය', keywords: ['වර්ගඵල', 'පරිමිතිය', 'area', 'perimeter', 'තල රූප'] },
  { key: 'volume', nameSi: 'පරිමාව', keywords: ['පරිමාව', 'volume', 'ඝන'] },
  { key: 'angles', nameSi: 'කෝණ', keywords: ['කෝණ', 'angle', 'ත්‍රිකෝණ', 'සමාන්තර'] },
  { key: 'average', nameSi: 'සාමාන්‍යය සහ දත්ත', keywords: ['සාමාන්‍ය', 'දත්ත', 'සංඛ්‍යාත', 'ප්‍රස්තාර', 'average', 'data'] },
  { key: 'money', nameSi: 'මුදල් ගණන්', keywords: ['මුදල්', 'ලාභ', 'අලාභ', 'වට්ටම්', 'money'] },
  { key: 'time', nameSi: 'කාලය සහ වේගය', keywords: ['කාලය', 'වේගය', 'time', 'speed', 'දුර'] },
  { key: 'multiply', nameSi: 'ගුණ කිරීම', keywords: ['ගුණ', 'multiply'] },
  { key: 'divide', nameSi: 'බෙදීම', keywords: ['බෙදීම', 'divide'] },
  { key: 'addsub', nameSi: 'එකතු කිරීම සහ අඩු කිරීම', keywords: ['එකතු', 'අඩු', 'add'] },
  { key: 'probability', nameSi: 'සම්භාවිතාව', keywords: ['සම්භාවිතා', 'probability'] },
  { key: 'sets', nameSi: 'කුලක', keywords: ['කුලක', 'set'] },
];

/** Skills practised in a unit: title-keyword matches, else a core rotation. */
export function skillsForUnit(unitNumber: number, title: string): MathsSkill[] {
  const matched = MATHS_SKILLS.filter((s) =>
    s.keywords.some((k) => title.toLowerCase().includes(k.toLowerCase()))
  );
  const core = ['addsub', 'multiply', 'fractions', 'percent', 'algebra', 'area'];
  const picked = [...matched];
  for (const key of core) {
    if (picked.length >= 3) break;
    const skill = MATHS_SKILLS.find((s) => s.key === key)!;
    if (!picked.includes(skill)) picked.push(skill);
  }
  // Rotate one extra core skill by unit so every unit still drills basics.
  const extra = MATHS_SKILLS.find((s) => s.key === core[unitNumber % core.length])!;
  if (!picked.includes(extra)) picked.push(extra);
  return picked.slice(0, 4);
}

/* ---------------- seeded RNG ---------------- */

export function makeRng(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function int(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pick<T>(rng: () => number, items: T[]): T {
  return items[Math.floor(rng() * items.length)];
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function fracText(n: number, d: number): string {
  const g = gcd(Math.abs(n), Math.abs(d)) || 1;
  const nn = n / g;
  const dd = d / g;
  return dd === 1 ? `${nn}` : `${nn}/${dd}`;
}

function fmt(n: number): string {
  return Number.isInteger(n) ? `${n}` : `${Math.round(n * 100) / 100}`;
}

/* ---------------- generators ---------------- */

type Gen = (rng: () => number, d: MathsDifficulty) => Omit<MathsSum, 'id' | 'skill' | 'skillSi' | 'difficulty'>;

const GENERATORS: Record<string, Gen> = {
  addsub: (rng, d) => {
    const max = [99, 999, 9999][d - 1];
    const a = int(rng, 12, max);
    const b = int(rng, 11, max);
    if (rng() < 0.5) {
      return {
        question: `${a} + ${b} = ?`,
        answer: a + b,
        answerText: `${a + b}`,
        solutionSi: [`එකක තැනින් පටන් ගෙන එකතු කරන්න.`, `${a} + ${b} = ${a + b}`],
        hintSi: 'දකුණේ සිට වමට, තැනින් තැනට එකතු කරන්න.',
      };
    }
    const big = Math.max(a, b);
    const small = Math.min(a, b);
    return {
      question: `${big} − ${small} = ?`,
      answer: big - small,
      answerText: `${big - small}`,
      solutionSi: [`ලොකු සංඛ්‍යාවෙන් කුඩා සංඛ්‍යාව අඩු කරන්න.`, `${big} − ${small} = ${big - small}`],
      hintSi: 'අඩු කරන විට අවශ්‍ය නම් ණයට ගන්න.',
    };
  },

  multiply: (rng, d) => {
    const a = int(rng, 3, [12, 49, 99][d - 1]);
    const b = int(rng, 3, [12, 19, 49][d - 1]);
    return {
      question: `${a} × ${b} = ?`,
      answer: a * b,
      answerText: `${a * b}`,
      solutionSi: [
        `${b} = ${Math.floor(b / 10) * 10} + ${b % 10} ලෙස බෙදා ගන්න.`,
        `${a} × ${Math.floor(b / 10) * 10} = ${a * Math.floor(b / 10) * 10}, ${a} × ${b % 10} = ${a * (b % 10)}`,
        `එකතුව = ${a * b}`,
      ],
      hintSi: 'එක් සංඛ්‍යාවක් දහයේ ගුණාකාරයකටයි එකකටයි බෙදන්න.',
    };
  },

  divide: (rng, d) => {
    const divisor = int(rng, 3, [12, 19, 49][d - 1]);
    const quotient = int(rng, 4, [25, 99, 199][d - 1]);
    const dividend = divisor * quotient;
    return {
      question: `${dividend} ÷ ${divisor} = ?`,
      answer: quotient,
      answerText: `${quotient}`,
      solutionSi: [
        `${divisor} ගුණාකාර වගුවෙන් ${dividend} ට ගැළපෙන ගුණාකාරය සොයන්න.`,
        `${divisor} × ${quotient} = ${dividend}, එබැවින් ${dividend} ÷ ${divisor} = ${quotient}`,
      ],
      hintSi: 'බෙදීම කියන්නේ ගුණ කිරීමේ අනෙක් පැත්තයි.',
    };
  },

  integers: (rng, d) => {
    const max = [20, 60, 150][d - 1];
    const a = int(rng, -max, max);
    const b = int(rng, -max, max);
    const op = pick(rng, ['+', '−', '×'] as const);
    const answer = op === '+' ? a + b : op === '−' ? a - b : a * (Math.abs(b) > 12 ? Math.sign(b) * int(rng, 2, 12) : b);
    const bb = op === '×' && Math.abs(b) > 12 ? Math.sign(b) * 12 : b;
    const finalAnswer = op === '+' ? a + b : op === '−' ? a - b : a * bb;
    void answer;
    return {
      question: `(${a}) ${op} (${bb}) = ?`,
      answer: finalAnswer,
      answerText: `${finalAnswer}`,
      solutionSi: [
        op === '×'
          ? 'එකම ලකුණු නම් උත්තරය ධන, වෙනස් ලකුණු නම් ඍණ.'
          : 'සංඛ්‍යා රේඛාවේ ධන දෙසට හෝ ඍණ දෙසට ගමන් කරන ආකාරය හිතන්න.',
        `(${a}) ${op} (${bb}) = ${finalAnswer}`,
      ],
      hintSi: 'ලකුණ ගැන මුලින්ම හිතන්න, ඊට පස්සේ අගය.',
    };
  },

  fractions: (rng, d) => {
    const denoms = d === 1 ? [2, 3, 4, 5, 6, 8, 10] : [3, 4, 5, 6, 8, 9, 10, 12];
    const d1 = pick(rng, denoms);
    const d2 = pick(rng, denoms);
    const n1 = int(rng, 1, d1 - 1);
    const n2 = int(rng, 1, d2 - 1);
    const kind = d === 3 ? pick(rng, ['+', '×'] as const) : '+';
    if (kind === '×') {
      const n = n1 * n2;
      const dn = d1 * d2;
      return {
        question: `${n1}/${d1} × ${n2}/${d2} = ? (සරලම ආකාරයෙන්)`,
        answer: n / dn,
        answerText: fracText(n, dn),
        solutionSi: [
          'ලවයෙන් ලවයත්, හරයෙන් හරයත් ගුණ කරන්න.',
          `${n1}×${n2} / ${d1}×${d2} = ${n}/${dn} = ${fracText(n, dn)}`,
        ],
        hintSi: 'භාග ගුණ කරන විට පොදු හරයක් අවශ්‍ය නැහැ.',
      };
    }
    const lcm = (d1 * d2) / gcd(d1, d2);
    const n = n1 * (lcm / d1) + n2 * (lcm / d2);
    return {
      question: `${n1}/${d1} + ${n2}/${d2} = ? (සරලම ආකාරයෙන්)`,
      answer: n / lcm,
      answerText: fracText(n, lcm),
      solutionSi: [
        `පොදු හරය = ${lcm}`,
        `${n1}/${d1} = ${n1 * (lcm / d1)}/${lcm}, ${n2}/${d2} = ${n2 * (lcm / d2)}/${lcm}`,
        `එකතුව = ${n}/${lcm} = ${fracText(n, lcm)}`,
      ],
      hintSi: 'මුලින්ම හරයන් සමාන කරන්න.',
    };
  },

  decimals: (rng, d) => {
    const a = int(rng, 11, [99, 499, 999][d - 1]) / 10;
    const b = int(rng, 11, [99, 499, 999][d - 1]) / 10;
    if (rng() < 0.5) {
      const answer = Math.round((a + b) * 10) / 10;
      return {
        question: `${fmt(a)} + ${fmt(b)} = ?`,
        answer,
        answerText: fmt(answer),
        solutionSi: ['දශම ලක්ෂ්‍ය එක යට එක තබා එකතු කරන්න.', `${fmt(a)} + ${fmt(b)} = ${fmt(answer)}`],
        hintSi: 'දශම ලක්ෂ්‍යය කෙළින් තියාගන්න.',
      };
    }
    const m = int(rng, 3, 9);
    const answer = Math.round(a * m * 10) / 10;
    return {
      question: `${fmt(a)} × ${m} = ?`,
      answer,
      answerText: fmt(answer),
      solutionSi: [
        `මුලින් ${fmt(a * 10)} × ${m} = ${fmt(a * 10 * m)} ලෙස ගණනය කරන්න.`,
        `දශම තැනක් ඇති නිසා උත්තරය ${fmt(answer)}`,
      ],
      hintSi: 'දශම ලක්ෂ්‍යය අමතක කර ගුණ කර, පසුව දශම තැන් ගණන තබන්න.',
    };
  },

  percent: (rng, d) => {
    const pct = pick(rng, d === 1 ? [10, 20, 25, 50] : [5, 12, 15, 20, 25, 30, 40, 60, 75]);
    const base = pick(rng, [80, 120, 200, 240, 300, 400, 500, 600, 800, 1000, 1500, 2000]);
    const answer = (pct * base) / 100;
    return {
      question: `රු. ${base} කින් ${pct}% ක් කොපමණද?`,
      answer,
      answerText: `රු. ${fmt(answer)}`,
      solutionSi: [
        `${pct}% = ${pct}/100`,
        `${pct}/100 × ${base} = ${fmt(answer)}`,
        `එබැවින් උත්තරය රු. ${fmt(answer)}`,
      ],
      hintSi: 'ප්‍රතිශතය 100 න් බෙදා මුළු අගයෙන් ගුණ කරන්න.',
    };
  },

  ratio: (rng, d) => {
    const r1 = int(rng, 2, 9);
    const r2 = int(rng, 2, 9);
    const part = int(rng, 10, [50, 100, 250][d - 1]);
    const total = (r1 + r2) * part;
    return {
      question: `රු. ${total} ක් ${r1}:${r2} අනුපාතයට බෙදුවොත්, පළමු කොටස කොපමණද?`,
      answer: r1 * part,
      answerText: `රු. ${r1 * part}`,
      solutionSi: [
        `මුළු කොටස් = ${r1} + ${r2} = ${r1 + r2}`,
        `එක් කොටසක් = ${total} ÷ ${r1 + r2} = රු. ${part}`,
        `පළමු කොටස = ${r1} × ${part} = රු. ${r1 * part}`,
      ],
      hintSi: 'මුලින්ම එක් කොටසක අගය සොයන්න.',
    };
  },

  algebra: (rng, d) => {
    const x = int(rng, 2, [12, 25, 40][d - 1]);
    const a = int(rng, 2, 9);
    const b = int(rng, 1, 30);
    if (d === 1) {
      return {
        question: `x + ${b} = ${x + b} නම්, x = ?`,
        answer: x,
        answerText: `x = ${x}`,
        solutionSi: [`දෙපසින්ම ${b} අඩු කරන්න.`, `x = ${x + b} − ${b} = ${x}`],
        hintSi: 'x තනි කරන්න අනෙක් පැත්තට ගෙනියන්න.',
      };
    }
    const c = a * x + b;
    return {
      question: `${a}x + ${b} = ${c} නම්, x = ?`,
      answer: x,
      answerText: `x = ${x}`,
      solutionSi: [
        `දෙපසින්ම ${b} අඩු කරන්න: ${a}x = ${c - b}`,
        `දෙපසම ${a} න් බෙදන්න: x = ${c - b} ÷ ${a} = ${x}`,
      ],
      hintSi: 'මුලින් එකතු/අඩු, ඊට පස්සේ ගුණ/බෙදීම ඉවත් කරන්න.',
    };
  },

  powers: (rng, d) => {
    if (rng() < 0.5) {
      const n = int(rng, 3, [15, 25, 40][d - 1]);
      return {
        question: `${n}² = ?`,
        answer: n * n,
        answerText: `${n * n}`,
        solutionSi: [`${n}² = ${n} × ${n} = ${n * n}`],
        hintSi: 'වර්ගය කියන්නේ සංඛ්‍යාව එයින්ම ගුණ කිරීමයි.',
      };
    }
    const n = int(rng, 3, [15, 25, 40][d - 1]);
    return {
      question: `√${n * n} = ?`,
      answer: n,
      answerText: `${n}`,
      solutionSi: [`${n} × ${n} = ${n * n}, එබැවින් √${n * n} = ${n}`],
      hintSi: 'කවර සංඛ්‍යාව එයින්ම ගුණ කළ විට මේ අගය ලැබෙනවාද?',
    };
  },

  lcmhcf: (rng, d) => {
    const a = int(rng, 4, [24, 48, 72][d - 1]);
    const b = int(rng, 4, [24, 48, 72][d - 1]);
    const g = gcd(a, b);
    if (rng() < 0.5) {
      const lcm = (a * b) / g;
      return {
        question: `${a} සහ ${b} හි කුඩාම පොදු ගුණාකාරය (LCM) කොපමණද?`,
        answer: lcm,
        answerText: `${lcm}`,
        solutionSi: [
          `${a} හි ගුණාකාර සහ ${b} හි ගුණාකාර ලියන්න.`,
          `දෙකටම පොදු කුඩාම ගුණාකාරය = ${lcm}`,
        ],
        hintSi: 'දෙකේම ගුණාකාර වගු ලියා පොදු එක සොයන්න.',
      };
    }
    return {
      question: `${a} සහ ${b} හි මහා පොදු සාධකය (HCF) කොපමණද?`,
      answer: g,
      answerText: `${g}`,
      solutionSi: [
        `${a} හි සාධක සහ ${b} හි සාධක ලියන්න.`,
        `දෙකටම පොදු ලොකුම සාධකය = ${g}`,
      ],
      hintSi: 'දෙකම බෙදෙන ලොකුම සංඛ්‍යාව සොයන්න.',
    };
  },

  area: (rng, d) => {
    const kind = pick(rng, ['rect-area', 'rect-peri', 'tri-area', 'square'] as const);
    const l = int(rng, 4, [20, 40, 80][d - 1]);
    const w = int(rng, 3, [15, 30, 60][d - 1]);
    if (kind === 'rect-area') {
      return {
        question: `දිග ${l} cm, පළල ${w} cm වූ සෘජුකෝණාස්‍රයක වර්ගඵලය කොපමණද? (cm² වලින්)`,
        answer: l * w,
        answerText: `${l * w} cm²`,
        solutionSi: ['වර්ගඵලය = දිග × පළල', `= ${l} × ${w} = ${l * w} cm²`],
        hintSi: 'සෘජුකෝණාස්‍ර වර්ගඵලය = දිග × පළල.',
      };
    }
    if (kind === 'rect-peri') {
      const answer = 2 * (l + w);
      return {
        question: `දිග ${l} cm, පළල ${w} cm වූ සෘජුකෝණාස්‍රයක පරිමිතිය කොපමණද? (cm වලින්)`,
        answer,
        answerText: `${answer} cm`,
        solutionSi: ['පරිමිතිය = 2 × (දිග + පළල)', `= 2 × (${l} + ${w}) = 2 × ${l + w} = ${answer} cm`],
        hintSi: 'වටේ දුර = පැති හතරේම එකතුව.',
      };
    }
    if (kind === 'tri-area') {
      const base = int(rng, 4, 30) * 2;
      const height = int(rng, 3, 25);
      const answer = (base * height) / 2;
      return {
        question: `පාදම ${base} cm, ලම්බ උස ${height} cm වූ ත්‍රිකෝණයක වර්ගඵලය කොපමණද? (cm² වලින්)`,
        answer,
        answerText: `${answer} cm²`,
        solutionSi: ['ත්‍රිකෝණ වර්ගඵලය = ½ × පාදම × ලම්බ උස', `= ½ × ${base} × ${height} = ${answer} cm²`],
        hintSi: 'ත්‍රිකෝණය සෘජුකෝණාස්‍රයෙන් භාගයයි.',
      };
    }
    const side = int(rng, 4, [20, 35, 60][d - 1]);
    return {
      question: `පැත්තක් ${side} cm වූ සමචතුරස්‍රයක වර්ගඵලය කොපමණද? (cm² වලින්)`,
      answer: side * side,
      answerText: `${side * side} cm²`,
      solutionSi: ['වර්ගඵලය = පැත්ත × පැත්ත', `= ${side} × ${side} = ${side * side} cm²`],
      hintSi: 'සමචතුරස්‍රයේ පැති සියල්ල සමානයි.',
    };
  },

  volume: (rng, d) => {
    const l = int(rng, 3, [12, 20, 30][d - 1]);
    const w = int(rng, 2, 12);
    const h = int(rng, 2, 12);
    return {
      question: `දිග ${l} cm, පළල ${w} cm, උස ${h} cm වූ ඝනාස්‍රයක පරිමාව කොපමණද? (cm³ වලින්)`,
      answer: l * w * h,
      answerText: `${l * w * h} cm³`,
      solutionSi: ['පරිමාව = දිග × පළල × උස', `= ${l} × ${w} × ${h} = ${l * w * h} cm³`],
      hintSi: 'ඝනාස්‍ර පරිමාව = දිග × පළල × උස.',
    };
  },

  angles: (rng, d) => {
    if (rng() < 0.5) {
      const a = int(rng, 25, 80);
      const b = int(rng, 25, 160 - a);
      const c = 180 - a - b;
      return {
        question: `ත්‍රිකෝණයක කෝණ දෙකක් ${a}° සහ ${b}° නම්, තුන්වෙනි කෝණය කොපමණද? (අංශක වලින්)`,
        answer: c,
        answerText: `${c}°`,
        solutionSi: [
          'ත්‍රිකෝණයක අභ්‍යන්තර කෝණ එකතුව = 180°',
          `තුන්වෙනි කෝණය = 180 − ${a} − ${b} = ${c}°`,
        ],
        hintSi: 'ත්‍රිකෝණ කෝණ එකතුව 180° යි.',
      };
    }
    const a = int(rng, 20, 160);
    const answer = 180 - a;
    return {
      question: `සරල රේඛාවක් මත කෝණයක් ${a}° නම්, අනුපූරක කෝණය කොපමණද? (අංශක වලින්)`,
      answer,
      answerText: `${answer}°`,
      solutionSi: [
        'සරල රේඛාවක් මත කෝණ එකතුව = 180°',
        `අනුපූරක කෝණය = 180 − ${a} = ${answer}°`,
      ],
      hintSi: 'සරල රේඛාව = 180°.',
    };
    void d;
  },

  average: (rng, d) => {
    const count = pick(rng, [4, 5]);
    const mean = int(rng, 18, [40, 70, 99][d - 1]);
    const values: number[] = [];
    let offsetSum = 0;
    for (let i = 0; i < count - 1; i++) {
      const offset = int(rng, -4, 4);
      offsetSum += offset;
      values.push(mean + offset);
    }
    values.push(mean - offsetSum);
    return {
      question: `${values.join(', ')} යන සංඛ්‍යාවල සාමාන්‍යය (මධ්‍යන්‍යය) කොපමණද?`,
      answer: mean,
      answerText: `${mean}`,
      solutionSi: [
        `එකතුව = ${values.join(' + ')} = ${mean * count}`,
        `සාමාන්‍යය = එකතුව ÷ ගණන = ${mean * count} ÷ ${count} = ${mean}`,
      ],
      hintSi: 'සාමාන්‍යය = එකතුව ÷ අගයන් ගණන.',
    };
  },

  money: (rng, d) => {
    const cost = pick(rng, [200, 250, 400, 500, 800, 1000, 1200, 1500, 2000, 2500]);
    const pct = pick(rng, d === 1 ? [10, 20, 25] : [5, 10, 15, 20, 25, 30]);
    const profit = (cost * pct) / 100;
    if (rng() < 0.5) {
      return {
        question: `රු. ${cost} කට ගත් භාණ්ඩයක් ${pct}% ලාභයකට විකුණුවොත් විකුණුම් මිල කොපමණද?`,
        answer: cost + profit,
        answerText: `රු. ${fmt(cost + profit)}`,
        solutionSi: [
          `ලාභය = ${pct}% × ${cost} = රු. ${fmt(profit)}`,
          `විකුණුම් මිල = ${cost} + ${fmt(profit)} = රු. ${fmt(cost + profit)}`,
        ],
        hintSi: 'ලාභය මුලින් සොයා මිලට එකතු කරන්න.',
      };
    }
    return {
      question: `රු. ${cost} ක් වටිනා භාණ්ඩයකට ${pct}% වට්ටමක් ලැබුණොත් ගෙවිය යුතු මුදල කොපමණද?`,
      answer: cost - profit,
      answerText: `රු. ${fmt(cost - profit)}`,
      solutionSi: [
        `වට්ටම = ${pct}% × ${cost} = රු. ${fmt(profit)}`,
        `ගෙවිය යුතු මුදල = ${cost} − ${fmt(profit)} = රු. ${fmt(cost - profit)}`,
      ],
      hintSi: 'වට්ටම අඩු කළ පසු ඉතිරි මුදල ගෙවන්න.',
    };
  },

  time: (rng, d) => {
    const speed = pick(rng, [30, 40, 45, 50, 60, 72, 80]);
    const hours = pick(rng, d === 1 ? [2, 3, 4] : [1.5, 2.5, 3, 4.5]);
    const distance = speed * hours;
    if (rng() < 0.5) {
      return {
        question: `වාහනයක් පැයට කි.මී. ${speed} ක වේගයෙන් පැය ${hours} ක් ගමන් කළොත් ගිය දුර කොපමණද? (කි.මී. වලින්)`,
        answer: distance,
        answerText: `${fmt(distance)} km`,
        solutionSi: ['දුර = වේගය × කාලය', `= ${speed} × ${hours} = ${fmt(distance)} km`],
        hintSi: 'දුර = වේගය × කාලය.',
      };
    }
    return {
      question: `කි.මී. ${fmt(distance)} ක් පැය ${hours} කින් ගිය වාහනයක සාමාන්‍ය වේගය කොපමණද? (km/h වලින්)`,
      answer: speed,
      answerText: `${speed} km/h`,
      solutionSi: ['වේගය = දුර ÷ කාලය', `= ${fmt(distance)} ÷ ${hours} = ${speed} km/h`],
      hintSi: 'වේගය = දුර ÷ කාලය.',
    };
  },

  sequences: (rng, d) => {
    const start = int(rng, 2, 20);
    const diff = int(rng, 2, [9, 15, 25][d - 1]);
    const terms = [0, 1, 2, 3].map((i) => start + i * diff);
    const n = pick(rng, [5, 6, 10]);
    const answer = start + (n - 1) * diff;
    return {
      question: `${terms.join(', ')}, … අනුක්‍රමයේ ${n} වෙනි පදය කොපමණද?`,
      answer,
      answerText: `${answer}`,
      solutionSi: [
        `පොදු අන්තරය = ${diff}`,
        `${n} වෙනි පදය = ${start} + ${n - 1} × ${diff} = ${answer}`,
      ],
      hintSi: 'එකම අගය නැවත නැවත එකතු වෙනවාද බලන්න.',
    };
  },

  probability: (rng, d) => {
    const red = int(rng, 2, 9);
    const blue = int(rng, 2, 9);
    const total = red + blue;
    void d;
    return {
      question: `බෑගයක රතු බෝල ${red} ක් සහ නිල් බෝල ${blue} ක් ඇත. අහඹු ලෙස ගන්නා බෝලය රතු වීමේ සම්භාවිතාව භාගයක් ලෙස කොපමණද?`,
      answer: red / total,
      answerText: fracText(red, total),
      solutionSi: [
        `මුළු බෝල ගණන = ${red} + ${blue} = ${total}`,
        `සම්භාවිතාව = රතු බෝල ÷ මුළු බෝල = ${red}/${total} = ${fracText(red, total)}`,
      ],
      hintSi: 'සම්භාවිතාව = හිතකර ප්‍රතිඵල ÷ මුළු ප්‍රතිඵල.',
    };
  },

  sets: (rng, d) => {
    const aOnly = int(rng, 3, 20);
    const both = int(rng, 2, 12);
    const bOnly = int(rng, 3, 20);
    void d;
    return {
      question: `පන්තියක සිසුන් ${aOnly + both} ක් පාපන්දු ද, ${bOnly + both} ක් ක්‍රිකට් ද ක්‍රීඩා කරයි. දෙකම ක්‍රීඩා කරන්නේ ${both} කි. පාපන්දු පමණක් ක්‍රීඩා කරන සිසුන් ගණන කොපමණද?`,
      answer: aOnly,
      answerText: `${aOnly}`,
      solutionSi: [
        `පාපන්දු පමණක් = පාපන්දු මුළු − දෙකම`,
        `= ${aOnly + both} − ${both} = ${aOnly}`,
      ],
      hintSi: 'වෙන් රූපයේ මැද කොටස දෙකටම අයිතියි.',
    };
  },
};

export function generateSum(skillKey: string, difficulty: MathsDifficulty, rng: () => number): MathsSum {
  const skill = MATHS_SKILLS.find((s) => s.key === skillKey) || MATHS_SKILLS[0];
  const gen = GENERATORS[skill.key] || GENERATORS.addsub;
  const base = gen(rng, difficulty);
  return {
    ...base,
    id: `${skill.key}-${difficulty}-${Math.floor(rng() * 1e9)}`,
    skill: skill.key,
    skillSi: skill.nameSi,
    difficulty,
  };
}

export function generateSet(
  skillKeys: string[],
  difficulty: MathsDifficulty,
  count: number,
  seed: number
): MathsSum[] {
  const rng = makeRng(seed);
  const sums: MathsSum[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (sums.length < count && guard < count * 30) {
    guard += 1;
    const skillKey = skillKeys[sums.length % skillKeys.length];
    const sum = generateSum(skillKey, difficulty, rng);
    if (seen.has(sum.question)) continue;
    seen.add(sum.question);
    sums.push(sum);
  }
  return sums;
}

/** Daily drill: same 10 sums for everyone on a given date, mixed skills. */
export function dailyDrill(dateKey: string): MathsSum[] {
  let hash = 0;
  for (const ch of dateKey) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const skills = ['addsub', 'multiply', 'fractions', 'percent', 'algebra', 'area', 'integers', 'average', 'money', 'sequences'];
  return generateSet(skills, 2, 10, hash || 1);
}

/** Parse a typed answer: number, decimal, or fraction like 3/4. */
export function parseAnswerInput(raw: string): number | null {
  const text = raw.trim().replace(/,/g, '').replace(/රු\.?/g, '').trim();
  if (!text) return null;
  const frac = text.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/);
  if (frac) {
    const denom = Number(frac[2]);
    if (denom === 0) return null;
    return Number(frac[1]) / denom;
  }
  const num = Number(text.replace(/[^\d.\-]/g, ''));
  return Number.isFinite(num) && text.replace(/[^\d.\-]/g, '') !== '' ? num : null;
}

export function isAnswerCorrect(sum: MathsSum, raw: string): boolean {
  const value = parseAnswerInput(raw);
  if (value === null) return false;
  return Math.abs(value - sum.answer) < 0.011;
}

/* ---------------- progress storage ---------------- */

export interface MathsPracticeStats {
  byUnit: Record<string, { attempts: number; correct: number; lastDay: string }>;
  daily: { date: string; correct: number; total: number; streakDays: number; lastDoneDate: string };
  totalAttempts: number;
  totalCorrect: number;
}

const STORAGE_KEY = 'hs-maths-practice-v1';

export function loadMathsStats(): MathsPracticeStats {
  const empty: MathsPracticeStats = {
    byUnit: {},
    daily: { date: '', correct: 0, total: 0, streakDays: 0, lastDoneDate: '' },
    totalAttempts: 0,
    totalCorrect: 0,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as MathsPracticeStats;
    return { ...empty, ...parsed, daily: { ...empty.daily, ...parsed.daily } };
  } catch {
    return empty;
  }
}

export function saveMathsStats(stats: MathsPracticeStats): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Storage full/blocked — practice still works for this session.
  }
}

export function todayKey(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function recordMathsResult(
  stats: MathsPracticeStats,
  unitNumber: number | null,
  correct: boolean,
  isDaily: boolean
): MathsPracticeStats {
  const today = todayKey();
  const next: MathsPracticeStats = {
    ...stats,
    byUnit: { ...stats.byUnit },
    daily: { ...stats.daily },
    totalAttempts: stats.totalAttempts + 1,
    totalCorrect: stats.totalCorrect + (correct ? 1 : 0),
  };
  if (unitNumber !== null) {
    const key = String(unitNumber);
    const prev = next.byUnit[key] || { attempts: 0, correct: 0, lastDay: today };
    next.byUnit[key] = {
      attempts: prev.attempts + 1,
      correct: prev.correct + (correct ? 1 : 0),
      lastDay: today,
    };
  }
  if (isDaily) {
    if (next.daily.date !== today) {
      next.daily = { ...next.daily, date: today, correct: 0, total: 0 };
    }
    next.daily.total += 1;
    if (correct) next.daily.correct += 1;
    if (next.daily.total >= 10 && next.daily.lastDoneDate !== today) {
      const yesterday = todayKey(new Date(Date.now() - 86400000));
      next.daily.streakDays = next.daily.lastDoneDate === yesterday ? next.daily.streakDays + 1 : 1;
      next.daily.lastDoneDate = today;
    }
  }
  saveMathsStats(next);
  return next;
}

/** Weakest practised units first (lowest accuracy with >=5 attempts). */
export function weakUnits(stats: MathsPracticeStats): { unit: number; accuracy: number; attempts: number }[] {
  return Object.entries(stats.byUnit)
    .map(([unit, s]) => ({
      unit: Number(unit),
      accuracy: s.attempts ? Math.round((s.correct / s.attempts) * 100) : 0,
      attempts: s.attempts,
    }))
    .filter((u) => u.attempts >= 5)
    .sort((a, b) => a.accuracy - b.accuracy);
}
