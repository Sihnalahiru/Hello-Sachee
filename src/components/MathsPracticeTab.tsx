import React, { useMemo, useState } from 'react';
import { CheckCircle2, Flame, Lightbulb, RefreshCw, Star, Target, XCircle } from 'lucide-react';
import { LessonData } from '../types';
import {
  MathsDifficulty,
  MathsSum,
  dailyDrill,
  generateSet,
  isAnswerCorrect,
  loadMathsStats,
  recordMathsResult,
  skillsForUnit,
  todayKey,
  weakUnits,
} from '../lib/mathsPractice';
import { VoiceButton } from './VoiceButton';
import { ParentAnswerGate, useParentMode } from '../lib/parentMode';

interface MathsPracticeTabProps {
  lesson: LessonData;
  voiceSpeed: number;
  onToast: (msg: string) => void;
}

const DIFFICULTY_LABEL: Record<MathsDifficulty, string> = {
  1: 'ලේසි ⭐',
  2: 'මධ්‍යම ⭐⭐',
  3: 'අමාරු ⭐⭐⭐',
};

const PRAISE = [
  'හරිම හොඳයි පුතේ! 🎉',
  'නියමයි! එහෙම තමයි! 🌟',
  'සුපිරි! තව එකක් කරමු! 💪',
  'හරියටම හරි! 🏆',
];

/**
 * Heavy maths practice: unlimited generated sum sets per unit (easy→hard),
 * typed answers checked instantly, step-by-step Sinhala solutions, a daily
 * 10-sum drill with streak, and weak-unit tracking in localStorage.
 */
export const MathsPracticeTab: React.FC<MathsPracticeTabProps> = ({ lesson, voiceSpeed, onToast }) => {
  const skills = useMemo(
    () => skillsForUnit(lesson.unitNumber, `${lesson.title} ${lesson.titleSi}`),
    [lesson.unitNumber, lesson.title, lesson.titleSi]
  );
  const [mode, setMode] = useState<'unit' | 'daily'>('unit');
  const [difficulty, setDifficulty] = useState<MathsDifficulty>(1);
  const [seed, setSeed] = useState(() => Date.now());
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [shownSolution, setShownSolution] = useState<Record<string, boolean>>({});
  const [stats, setStats] = useState(loadMathsStats);
  const [shownHint, setShownHint] = useState<Record<string, boolean>>({});
  const { parentUnlocked } = useParentMode();

  const sums: MathsSum[] = useMemo(() => {
    if (mode === 'daily') return dailyDrill(todayKey());
    return generateSet(skills.map((s) => s.key), difficulty, 10, seed);
  }, [mode, skills, difficulty, seed]);

  const correctCount = sums.filter((s) => checked[s.id] && isAnswerCorrect(s, answers[s.id] || '')).length;
  const answeredCount = sums.filter((s) => checked[s.id]).length;
  const weak = weakUnits(stats).slice(0, 3);
  const unitStats = stats.byUnit[String(lesson.unitNumber)];

  const newSet = () => {
    setSeed(Date.now());
    setAnswers({});
    setChecked({});
    setShownSolution({});
  };

  const check = (sum: MathsSum) => {
    if (checked[sum.id]) return;
    const raw = answers[sum.id] || '';
    if (!raw.trim()) {
      onToast('මුලින්ම උත්තරය ලියන්න පුතේ.');
      return;
    }
    const correct = isAnswerCorrect(sum, raw);
    setChecked((prev) => ({ ...prev, [sum.id]: true }));
    setStats((prev) =>
      recordMathsResult(prev, mode === 'unit' ? lesson.unitNumber : null, correct, mode === 'daily')
    );
  };

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-violet-50 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-slate-900">🔢 ගණන් පුහුණුව — Maths Practice</h2>
            <p className="text-xs text-slate-600 sinhala-text">
              මේ ඒකකයට අදාළ ගණන් ඕනෑ තරම් හදන්න පුළුවන්. උත්තරය ලියලා පරීක්ෂා කරන්න.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-black">
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-orange-600">
              <Flame className="h-4 w-4" /> දින {stats.daily.streakDays} streak
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-indigo-700">
              <Star className="h-4 w-4" /> {stats.totalCorrect}/{stats.totalAttempts} හරි
            </span>
            {unitStats && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-emerald-700">
                <Target className="h-4 w-4" /> මේ ඒකකය: {unitStats.correct}/{unitStats.attempts}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl bg-white p-1 text-xs font-black">
            <button
              type="button"
              onClick={() => { setMode('unit'); newSet(); }}
              aria-pressed={mode === 'unit'}
              className={`min-h-[40px] px-3 rounded-lg cursor-pointer ${mode === 'unit' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}
            >
              ඒකක ගණන්
            </button>
            <button
              type="button"
              onClick={() => { setMode('daily'); setAnswers({}); setChecked({}); setShownSolution({}); }}
              aria-pressed={mode === 'daily'}
              className={`min-h-[40px] px-3 rounded-lg cursor-pointer ${mode === 'daily' ? 'bg-orange-500 text-white' : 'text-slate-600'}`}
            >
              අද දින ගණන් 10 🔥
            </button>
          </div>
          {mode === 'unit' && (
            <div className="flex rounded-xl bg-white p-1 text-xs font-black">
              {([1, 2, 3] as MathsDifficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => { setDifficulty(d); newSet(); }}
                  aria-pressed={difficulty === d}
                  className={`min-h-[40px] px-3 rounded-lg cursor-pointer ${difficulty === d ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}
                >
                  {DIFFICULTY_LABEL[d]}
                </button>
              ))}
            </div>
          )}
          {mode === 'unit' && (
            <button
              type="button"
              onClick={newSet}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-slate-900 text-white text-xs font-black cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" /> අලුත් ගණන් 10ක්
            </button>
          )}
          <span className="text-xs font-bold text-slate-600">
            {answeredCount}/{sums.length} කළා · {correctCount} හරි
            {answeredCount === sums.length && correctCount === sums.length ? ' · ඔක්කොම හරි! 🏆' : ''}
          </span>
        </div>

        <p className="text-xs text-slate-600 sinhala-text">
          පුහුණු වන කුසලතා: {skills.map((s) => s.nameSi).join(' · ')}
        </p>
        {weak.length > 0 && (
          <p className="text-xs font-bold text-rose-700 sinhala-text">
            වැඩිපුර පුහුණු වෙන්න ඕනෑ ඒකක: {weak.map((w) => `ඒකකය ${w.unit} (${w.accuracy}%)`).join(' · ')}
          </p>
        )}
      </section>

      {sums.map((sum, idx) => {
        const isChecked = Boolean(checked[sum.id]);
        const correct = isChecked && isAnswerCorrect(sum, answers[sum.id] || '');
        return (
          <section key={sum.id} className="rounded-3xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="text-xs font-black text-indigo-600 sinhala-text">
                ගණන {idx + 1} · {sum.skillSi}
              </p>
              <VoiceButton
                text={sum.question}
                label="ගණන අහන්න"
                language="si-LK"
                speed={voiceSpeed}
                variant="icon"
                onError={onToast}
              />
            </div>
            <p className="text-base font-bold text-slate-900 sinhala-text">{sum.question}</p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={answers[sum.id] || ''}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [sum.id]: e.target.value }))}
                onKeyDown={(e) => { if (e.key === 'Enter') check(sum); }}
                disabled={isChecked}
                inputMode="decimal"
                placeholder="උත්තරය ලියන්න (උදා: 42 හෝ 3/4)"
                aria-label={`ගණන ${idx + 1} උත්තරය`}
                className="min-h-[48px] flex-1 min-w-[180px] rounded-xl border border-slate-300 px-4 text-base font-bold disabled:bg-slate-50"
              />
              {!isChecked && (
                <button
                  type="button"
                  onClick={() => check(sum)}
                  className="min-h-[48px] px-5 rounded-xl bg-indigo-600 text-white text-sm font-black hover:bg-indigo-700 cursor-pointer"
                >
                  පරීක්ෂා කරන්න
                </button>
              )}
              <button
                type="button"
                onClick={() => setShownHint((prev) => ({ ...prev, [sum.id]: !prev[sum.id] }))}
                className="inline-flex items-center gap-1.5 min-h-[48px] px-4 rounded-xl bg-amber-100 text-amber-900 text-sm font-black cursor-pointer"
              >
                <Lightbulb className="h-4 w-4" />
                {shownHint[sum.id] ? 'ඉඟිය සඟවන්න' : 'ඉඟියක් දෙන්න'}
              </button>
              <ParentAnswerGate label="විසඳුම දෙමාපියන්ට පමණයි">
                <button
                  type="button"
                  onClick={() => setShownSolution((prev) => ({ ...prev, [sum.id]: !prev[sum.id] }))}
                  className="inline-flex items-center gap-1.5 min-h-[48px] px-4 rounded-xl bg-violet-100 text-violet-900 text-sm font-black cursor-pointer"
                >
                  <Lightbulb className="h-4 w-4" />
                  {shownSolution[sum.id] ? 'විසඳුම සඟවන්න' : 'විසඳුම බලන්න (Parent)'}
                </button>
              </ParentAnswerGate>
            </div>
            {isChecked && (
              <div
                className={`flex items-start gap-2 rounded-2xl p-3.5 text-sm font-bold ${
                  correct ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'
                }`}
              >
                {correct ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0" />}
                <p className="sinhala-text">
                  {correct
                    ? PRAISE[idx % PRAISE.length]
                    : parentUnlocked
                      ? `කමක් නැහැ පුතේ, උත්සාහය වටිනවා! හරි උත්තරය: ${sum.answerText}`
                      : 'කමක් නැහැ පුතේ, උත්සාහය වටිනවා! ඉඟිය බලලා ආයෙත් හදලා බලන්න. 💪'}
                </p>
              </div>
            )}
            {shownHint[sum.id] && (
              <p className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-sm font-bold text-amber-900 sinhala-text">ඉඟිය: {sum.hintSi}</p>
            )}
            {parentUnlocked && shownSolution[sum.id] && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                <p className="text-xs font-black text-slate-500 sinhala-text">පියවරෙන් පියවර විසඳුම</p>
                {sum.solutionSi.map((step, i) => (
                  <p key={i} className="text-sm text-slate-800 sinhala-text">
                    {i + 1}. {step}
                  </p>
                ))}
                <p className="text-sm font-black text-indigo-700 sinhala-text">උත්තරය: {sum.answerText}</p>
                <p className="text-xs text-slate-500 sinhala-text">ඉඟිය: {sum.hintSi}</p>
              </div>
            )}
          </section>
        );
      })}

      {mode === 'unit' && (
        <button
          type="button"
          onClick={newSet}
          className="w-full min-h-[52px] rounded-2xl bg-indigo-600 text-white text-base font-black hover:bg-indigo-700 cursor-pointer"
        >
          තව ගණන් 10ක් හදමු! 💪
        </button>
      )}
    </div>
  );
};
