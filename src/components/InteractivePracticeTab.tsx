import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  FillBlankExercise,
  LessonData,
  MatchingExercise,
  TrueFalseItem,
  WordSortExercise,
  WritingPrompt,
} from '../types';
import { HandwritingCanvas } from './HandwritingCanvas';
import { VoiceButton } from './VoiceButton';
import { ParentAnswerGate, useParentMode } from '../lib/parentMode';

type PracticeMode = 'fill' | 'tf' | 'match' | 'sort' | 'write';

interface InteractivePracticeTabProps {
  lesson: LessonData;
  voiceSpeed: number;
  onRecordAnswer: (params: {
    lesson: LessonData;
    correct: boolean;
    topicTitle: string;
    question: string;
    explanationSi: string;
  }) => void;
  onToast: (msg: string) => void;
}

function normalize(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[.,!?;:"'()]/g, '');
}

function seededShuffle<T>(arr: T[], seedStr: string): T[] {
  const copy = [...arr];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const FillBlankCard: React.FC<{
  exercise: FillBlankExercise;
  lesson: LessonData;
  voiceSpeed: number;
  onRecordAnswer: InteractivePracticeTabProps['onRecordAnswer'];
  onToast: (msg: string) => void;
}> = ({ exercise, lesson, voiceSpeed, onRecordAnswer, onToast }) => {
  const [values, setValues] = useState<string[]>(exercise.items.map(() => ''));
  const [focusedIdx, setFocusedIdx] = useState<number>(0);
  const [checked, setChecked] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [showHints, setShowHints] = useState<Record<number, boolean>>({});
  const { parentUnlocked } = useParentMode();

  useEffect(() => {
    setValues(exercise.items.map(() => ''));
    setFocusedIdx(0);
    setChecked(false);
    setShowAnswers(false);
    setShowHints({});
  }, [exercise]);

  const isItemCorrect = (idx: number) => {
    const userVal = normalize(values[idx] || '');
    const item = exercise.items[idx];
    if (!userVal) return false;
    const accepted = [item.answer, ...(item.alternatives || [])].map(normalize);
    return accepted.includes(userVal);
  };

  const correctCount = exercise.items.filter((_, idx) => isItemCorrect(idx)).length;

  const handleBankTap = (word: string) => {
    const next = [...values];
    const target = focusedIdx >= 0 && focusedIdx < next.length ? focusedIdx : next.findIndex((v) => !v.trim());
    const idxToFill = target >= 0 ? target : 0;
    next[idxToFill] = word;
    setValues(next);
    setChecked(false);
    const nextEmpty = next.findIndex((v, i) => i > idxToFill && !v.trim());
    if (nextEmpty >= 0) setFocusedIdx(nextEmpty);
  };

  const handleCheck = () => {
    setChecked(true);
    let score = 0;
    exercise.items.forEach((item, idx) => {
      const ok = isItemCorrect(idx);
      if (ok) score++;
      onRecordAnswer({
        lesson,
        correct: ok,
        topicTitle: exercise.title,
        question: item.prompt,
        explanationSi: item.hintSi || `Correct answer: ${item.answer}`,
      });
    });
    onToast(`Scored ${score}/${exercise.items.length} on ${exercise.title}!`);
  };

  const handleReset = () => {
    setValues(exercise.items.map(() => ''));
    setFocusedIdx(0);
    setChecked(false);
    setShowAnswers(false);
  };

  return (
    <div className="hs-practice-card bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          {exercise.source && (
            <p className="text-xs font-mono text-[#1D4ED8] font-medium">{exercise.source}</p>
          )}
          <h3 className="text-base sm:text-lg font-bold text-slate-900">{exercise.title}</h3>
          <p className="text-sm text-slate-700">{exercise.instruction}</p>
        </div>
        <VoiceButton
          text={lesson.subjectId === 'english' ? `${exercise.title}. ${exercise.instruction}` : 'මේ අභ්‍යාසය හොඳට කියවලා උත්තර ලියන්න පුතේ. හිස්තැනට ගැළපෙන වචනය තෝරන්න.'}
          label={lesson.subjectId === 'english' ? 'Read' : 'උපදෙස් අහන්න'}
          language={lesson.subjectId === 'english' ? 'mixed' : 'si-LK'}
          speed={voiceSpeed}
          onError={onToast}
        />
      </div>

      {/* Tappable Word Bank */}
      {exercise.wordBank && exercise.wordBank.length > 0 && (
        <div className="hs-word-bank rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2">
          <p className="text-[11px] font-medium text-slate-500">
            Tap a blank below, then tap a word to fill it:
          </p>
          <div className="flex flex-wrap gap-2">
            {exercise.wordBank.map((word, wi) => (
              <button
                key={`${word}-${wi}`}
                type="button"
                onClick={() => handleBankTap(word)}
                className="min-h-[40px] px-3.5 rounded-xl bg-white border border-slate-300 text-sm font-medium text-slate-900 hover:border-[#1D4ED8] hover:bg-blue-50 hover:text-[#1D4ED8] transition cursor-pointer"
              >
                {word}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Prompts with Inline Inputs */}
      <div className="space-y-3.5">
        {exercise.items.map((item, idx) => {
          const ok = isItemCorrect(idx);
          const hasBlank = item.prompt.includes('______');
          const parts = hasBlank ? item.prompt.split('______') : [item.prompt, ''];
          const inputColor = !checked
            ? focusedIdx === idx
              ? 'border-[#1D4ED8] bg-blue-50/40'
              : 'border-slate-300 bg-white'
            : ok
            ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
            : 'border-rose-400 bg-rose-50 text-rose-950';

          return (
            <div key={idx} className="hs-exercise-item rounded-2xl border border-slate-200/80 p-4 space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-900 leading-relaxed">
                <span className="font-mono text-xs text-slate-400 shrink-0">{idx + 1}.</span>
                {parts.map((part, pi) => (
                  <React.Fragment key={pi}>
                    <span>{part}</span>
                    {pi < parts.length - 1 && (
                      <input
                        type="text"
                        value={values[idx] || ''}
                        onFocus={() => setFocusedIdx(idx)}
                        onChange={(e) => {
                          const next = [...values];
                          next[idx] = e.target.value;
                          setValues(next);
                          setChecked(false);
                        }}
                        placeholder="type or tap word"
                        className={`min-h-[42px] px-3 rounded-xl border text-sm font-medium min-w-[140px] max-w-full focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 ${inputColor}`}
                      />
                    )}
                  </React.Fragment>
                ))}
                {!hasBlank && (
                  <input
                    type="text"
                    value={values[idx] || ''}
                    onFocus={() => setFocusedIdx(idx)}
                    onChange={(e) => {
                      const next = [...values];
                      next[idx] = e.target.value;
                      setValues(next);
                      setChecked(false);
                    }}
                    placeholder="Write answer..."
                    className={`min-h-[42px] px-3 rounded-xl border text-sm font-medium w-full sm:w-auto sm:min-w-[200px] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 ${inputColor}`}
                  />
                )}
                {checked && ok && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                {checked && !ok && <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {item.hintSi && (
                  <button
                    type="button"
                    onClick={() => setShowHints((p) => ({ ...p, [idx]: !p[idx] }))}
                    className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer min-h-[32px]"
                  >
                    {showHints[idx] ? 'Hide Sinhala Hint' : 'Sinhala Hint'}
                  </button>
                )}
                {parentUnlocked && (showAnswers || (checked && !ok)) && (
                  <span className="text-xs font-semibold text-emerald-700">
                    Answer: {item.answer}
                  </span>
                )}
              </div>

              {showHints[idx] && item.hintSi && (
                <p className="text-xs text-slate-700 sinhala-text bg-slate-50 rounded-xl px-3 py-2">
                  {item.hintSi}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCheck}
            className="hs-primary-btn min-h-[46px] px-5 rounded-xl text-white text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            Check Answers
          </button>
          <ParentAnswerGate label="උත්තර දෙමාපියන්ට පමණයි">
            <button
              type="button"
              onClick={() => setShowAnswers((v) => !v)}
              className="hs-secondary-btn inline-flex items-center gap-1.5 min-h-[46px] px-4 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Eye className="w-4 h-4" />
              <span>{showAnswers ? 'Hide Answers' : 'Show Answers (Parent)'}</span>
            </button>
          </ParentAnswerGate>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 min-h-[46px] px-4 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>

        {checked && (
          <span className="text-sm font-bold font-mono tabular-nums text-slate-900">
            {correctCount} / {exercise.items.length} Correct
          </span>
        )}
      </div>
    </div>
  );
};

const TrueFalseSection: React.FC<{
  items: TrueFalseItem[];
  lesson: LessonData;
  voiceSpeed: number;
  onRecordAnswer: InteractivePracticeTabProps['onRecordAnswer'];
  onToast: (msg: string) => void;
}> = ({ items, lesson, voiceSpeed, onRecordAnswer, onToast }) => {
  const [picks, setPicks] = useState<Record<number, boolean>>({});
  const { parentUnlocked } = useParentMode();

  useEffect(() => {
    setPicks({});
  }, [lesson.id]);

  const handlePick = (idx: number, val: boolean) => {
    if (picks[idx] !== undefined) return;
    setPicks((p) => ({ ...p, [idx]: val }));
    const item = items[idx];
    const ok = val === item.answer;
    onRecordAnswer({
      lesson,
      correct: ok,
      topicTitle: `${lesson.title} True/False`,
      question: item.statement,
      explanationSi: item.explanationSi,
    });
  };

  const answeredCount = Object.keys(picks).length;
  const score = items.filter((item, idx) => picks[idx] === item.answer).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-mono tabular-nums text-slate-600">
          Answered {answeredCount}/{items.length} · Correct {score}
        </p>
        {answeredCount > 0 && (
          <button
            type="button"
            onClick={() => setPicks({})}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {items.map((item, idx) => {
        const picked = picks[idx];
        const answered = picked !== undefined;
        const ok = picked === item.answer;

        return (
          <div key={idx} className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-4">
            <div className="space-y-1">
              {item.source && (
                <p className="text-xs font-mono text-[#1D4ED8]">{item.source}</p>
              )}
              <p className="text-sm sm:text-base font-semibold text-slate-900">
                {idx + 1}. {item.statement}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[true, false].map((val) => {
                const isSelected = picked === val;
                const isCorrectBtn = item.answer === val;
                let style = 'bg-slate-50 border-slate-200 text-slate-900 hover:bg-blue-50 hover:border-blue-300';
                if (answered) {
                  if ((parentUnlocked || isSelected) && isCorrectBtn) style = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                  else if (isSelected && !isCorrectBtn) style = 'bg-rose-50 border-rose-400 text-rose-950';
                  else style = 'bg-slate-50 border-slate-200 text-slate-400';
                }
                return (
                  <button
                    key={String(val)}
                    type="button"
                    disabled={answered}
                    onClick={() => handlePick(idx, val)}
                    className={`min-h-[48px] rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${style}`}
                  >
                    <span>{val ? 'True' : 'False'}</span>
                    {answered && isCorrectBtn && (parentUnlocked || isSelected) && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                    {answered && isSelected && !isCorrectBtn && <XCircle className="w-4 h-4 text-rose-600" />}
                  </button>
                );
              })}
            </div>

            {answered && (
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 flex flex-wrap items-center justify-between gap-3">
                {parentUnlocked ? (
                  <>
                    <p className="text-xs sm:text-sm text-slate-800 sinhala-text">
                      <strong>{ok ? 'Correct!' : `Answer is ${item.answer ? 'True' : 'False'}.`}</strong>{' '}
                      {item.explanationSi}
                    </p>
                    <VoiceButton
                      text={item.explanationSi}
                      language={lesson.subjectId === 'english' ? 'mixed' : 'si-LK'}
                      variant="icon"
                      speed={voiceSpeed}
                      onError={onToast}
                    />
                  </>
                ) : (
                  <>
                    <p className="text-xs sm:text-sm font-bold text-slate-800 sinhala-text">
                      {ok ? 'හරි! ✅ Correct!' : 'වැරදියි පුතේ, ආයෙත් හිතලා බලන්න. ❌'}
                    </p>
                    <ParentAnswerGate label="පැහැදිලි කිරීම දෙමාපියන්ට පමණයි" />
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const MatchingCard: React.FC<{
  exercise: MatchingExercise;
  lesson: LessonData;
  onRecordAnswer: InteractivePracticeTabProps['onRecordAnswer'];
  onToast: (msg: string) => void;
}> = ({ exercise, lesson, onRecordAnswer, onToast }) => {
  const shuffledRight = useMemo(
    () => seededShuffle(exercise.pairs.map((p) => p.right), exercise.id),
    [exercise]
  );

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedMap, setMatchedMap] = useState<Record<string, string>>({});
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);

  useEffect(() => {
    setSelectedLeft(null);
    setMatchedMap({});
    setWrongFlash(null);
  }, [exercise]);

  const handleRightTap = (rightVal: string) => {
    if (!selectedLeft) {
      onToast('Tap an item on the left first.');
      return;
    }
    const pair = exercise.pairs.find((p) => p.left === selectedLeft);
    if (!pair) return;

    const ok = pair.right === rightVal;
    onRecordAnswer({
      lesson,
      correct: ok,
      topicTitle: exercise.title,
      question: `Match "${selectedLeft}"`,
      explanationSi: `"${pair.left}" matches with "${pair.right}".`,
    });

    if (ok) {
      setMatchedMap((m) => ({ ...m, [pair.left]: pair.right }));
      setSelectedLeft(null);
      setWrongFlash(null);
    } else {
      setWrongFlash(rightVal);
      window.setTimeout(() => setWrongFlash(null), 650);
    }
  };

  const matchedRightSet = new Set(Object.values(matchedMap));
  const doneCount = Object.keys(matchedMap).length;

  return (
    <div className="hs-practice-card bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          {exercise.source && (
            <p className="text-xs font-mono text-[#1D4ED8] font-medium">{exercise.source}</p>
          )}
          <h3 className="text-base sm:text-lg font-bold text-slate-900">{exercise.title}</h3>
          <p className="text-sm text-slate-700">{exercise.instruction}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono tabular-nums font-semibold text-emerald-700">
            {doneCount} / {exercise.pairs.length}
          </span>
          <button
            type="button"
            onClick={() => {
              setSelectedLeft(null);
              setMatchedMap({});
            }}
            className="inline-flex items-center gap-1 min-h-[40px] px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Column A</p>
          {exercise.pairs.map((p) => {
            const isMatched = !!matchedMap[p.left];
            const isSelected = selectedLeft === p.left;
            return (
              <button
                key={p.left}
                type="button"
                disabled={isMatched}
                onClick={() => setSelectedLeft(p.left)}
                className={`w-full text-left min-h-[48px] px-4 py-2.5 rounded-xl border text-sm font-medium transition cursor-pointer flex items-center justify-between gap-2 ${
                  isMatched
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : isSelected
                    ? 'bg-blue-50 border-[#1D4ED8] text-[#1D4ED8] ring-2 ring-[#1D4ED8]/20'
                    : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300'
                }`}
              >
                <span>{p.left}</span>
                {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Column B</p>
          {shuffledRight.map((rightVal) => {
            const isMatched = matchedRightSet.has(rightVal);
            const isWrong = wrongFlash === rightVal;
            return (
              <button
                key={rightVal}
                type="button"
                disabled={isMatched}
                onClick={() => handleRightTap(rightVal)}
                className={`w-full text-left min-h-[48px] px-4 py-2.5 rounded-xl border text-sm font-medium transition cursor-pointer flex items-center justify-between gap-2 ${
                  isMatched
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : isWrong
                    ? 'bg-rose-50 border-rose-400 text-rose-900'
                    : selectedLeft
                    ? 'bg-slate-50 border-slate-300 text-slate-900 hover:border-[#1D4ED8] hover:bg-blue-50'
                    : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <span>{rightVal}</span>
                {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {doneCount === exercise.pairs.length && (
        <p className="text-sm font-semibold text-emerald-700">
          All pairs matched! Super work, Sachee!
        </p>
      )}
    </div>
  );
};

const WordSortCard: React.FC<{
  exercise: WordSortExercise;
  lesson: LessonData;
  onRecordAnswer: InteractivePracticeTabProps['onRecordAnswer'];
  onToast: (msg: string) => void;
}> = ({ exercise, lesson, onRecordAnswer, onToast }) => {
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const { parentUnlocked } = useParentMode();

  useEffect(() => {
    setSelectedWord(null);
    setPlaced({});
    setChecked(false);
  }, [exercise]);

  const unplaced = exercise.items.filter((i) => !placed[i.word]);

  const handleAssignCategory = (category: string) => {
    if (!selectedWord) {
      onToast('Tap a word chip first, then tap its group.');
      return;
    }
    setPlaced((p) => ({ ...p, [selectedWord]: category }));
    setSelectedWord(null);
    setChecked(false);
  };

  const handleRemoveWord = (word: string) => {
    setPlaced((p) => {
      const copy = { ...p };
      delete copy[word];
      return copy;
    });
    setChecked(false);
  };

  const handleCheck = () => {
    setChecked(true);
    let okCount = 0;
    exercise.items.forEach((item) => {
      const ok = placed[item.word] === item.category;
      if (ok) okCount++;
      onRecordAnswer({
        lesson,
        correct: ok,
        topicTitle: exercise.title,
        question: `Sort "${item.word}"`,
        explanationSi: `"${item.word}" belongs in "${item.category}".`,
      });
    });
    onToast(`Sorted ${okCount}/${exercise.items.length} words correctly!`);
  };

  const correctCount = exercise.items.filter((i) => placed[i.word] === i.category).length;

  return (
    <div className="hs-practice-card bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          {exercise.source && (
            <p className="text-xs font-mono text-[#1D4ED8] font-medium">{exercise.source}</p>
          )}
          <h3 className="text-base sm:text-lg font-bold text-slate-900">{exercise.title}</h3>
          <p className="text-sm text-slate-700">{exercise.instruction}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedWord(null);
            setPlaced({});
            setChecked(false);
          }}
          className="inline-flex items-center gap-1 min-h-[40px] px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Word Bank */}
      <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2">
        <p className="text-[11px] font-medium text-slate-500">
          {unplaced.length > 0
            ? '1. Tap a word below · 2. Tap its bucket:'
            : 'All words placed! Tap Check Sort below.'}
        </p>
        <div className="flex flex-wrap gap-2">
          {unplaced.map((item) => {
            const active = selectedWord === item.word;
            return (
              <button
                key={item.word}
                type="button"
                onClick={() => setSelectedWord(active ? null : item.word)}
                className={`min-h-[42px] px-4 rounded-xl border text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                    : 'bg-white border-slate-300 text-slate-900 hover:border-[#1D4ED8]'
                }`}
              >
                {item.word}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Buckets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {exercise.categories.map((cat) => {
          const wordsHere = exercise.items.filter((i) => placed[i.word] === cat);
          return (
            <div
              key={cat}
              className={`rounded-2xl border p-4 space-y-3 transition ${
                selectedWord
                  ? 'border-[#1D4ED8]/60 bg-blue-50/30'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <button
                type="button"
                onClick={() => handleAssignCategory(cat)}
                className="w-full min-h-[44px] px-3 rounded-xl bg-slate-100 hover:bg-blue-100 text-slate-900 text-sm font-bold flex items-center justify-between gap-2 cursor-pointer"
              >
                <span>{cat}</span>
                {selectedWord && (
                  <span className="text-[11px] font-medium text-[#1D4ED8]">+ Add</span>
                )}
              </button>
              <div className="flex flex-wrap gap-1.5 min-h-[36px]">
                {wordsHere.map((item) => {
                  const ok = item.category === cat;
                  const chipStyle = !checked
                    ? 'bg-slate-50 border-slate-300 text-slate-800'
                    : ok
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                    : 'bg-rose-50 border-rose-400 text-rose-900';
                  return (
                    <button
                      key={item.word}
                      type="button"
                      onClick={() => handleRemoveWord(item.word)}
                      className={`min-h-[36px] px-3 rounded-lg border text-xs font-medium cursor-pointer ${chipStyle}`}
                      title="Tap to remove"
                    >
                      {item.word}
                      {checked && !ok && parentUnlocked ? ` (${item.category})` : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleCheck}
          disabled={Object.keys(placed).length === 0}
          className="min-h-[46px] px-5 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] disabled:opacity-50 cursor-pointer"
        >
          Check Sort
        </button>
        {checked && (
          <span className="text-sm font-bold font-mono tabular-nums text-slate-900">
            {correctCount} / {exercise.items.length} Correct
          </span>
        )}
      </div>
    </div>
  );
};

export const InteractivePracticeTab: React.FC<InteractivePracticeTabProps> = ({
  lesson,
  voiceSpeed,
  onRecordAnswer,
  onToast,
}) => {
  const fillBlanks = lesson.fillBlanks || [];
  const tfItems = lesson.trueFalseItems || [];
  const matchings = lesson.matchingExercises || [];
  const wordSorts = lesson.wordSorts || [];
  const writingPrompts: WritingPrompt[] = lesson.writingPrompts || [];

  const modeOptions: { id: PracticeMode; label: string }[] = useMemo(() => {
    const opts: { id: PracticeMode; label: string }[] = [];
    if (fillBlanks.length > 0) opts.push({ id: 'fill', label: `Fill Blanks (${fillBlanks.length})` });
    if (tfItems.length > 0) opts.push({ id: 'tf', label: `True / False (${tfItems.length})` });
    if (matchings.length > 0) opts.push({ id: 'match', label: `Match (${matchings.length})` });
    if (wordSorts.length > 0) opts.push({ id: 'sort', label: `Word Sort (${wordSorts.length})` });
    opts.push({ id: 'write', label: 'Write on Screen' });
    return opts;
  }, [fillBlanks.length, tfItems.length, matchings.length, wordSorts.length]);

  const [mode, setMode] = useState<PracticeMode>(modeOptions[0]?.id || 'write');
  const [selectedPromptIdx, setSelectedPromptIdx] = useState<number>(0);

  useEffect(() => {
    setMode(modeOptions[0]?.id || 'write');
    setSelectedPromptIdx(0);
  }, [lesson.id, modeOptions]);

  const freePrompt: WritingPrompt = {
    title: 'Free Handwriting Practice',
    instruction: `Write any key word, grammar rule, or sentence from Unit ${lesson.unitNumber}: ${lesson.title}.`,
    instructionSi: 'ඔයා කැමති වචනයක් හෝ වාක්‍යයක් තිරයේ අතින් ලියලා AI Teacher ට පෙන්නන්න.',
  };

  const activePrompt =
    selectedPromptIdx < writingPrompts.length
      ? writingPrompts[selectedPromptIdx]
      : freePrompt;

  return (
    <div className="space-y-5">
      {/* Sub-mode segmented bar */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto no-scrollbar">
        {modeOptions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setMode(opt.id)}
            className={`px-3.5 py-2 min-h-[42px] rounded-lg text-xs sm:text-sm font-medium transition whitespace-nowrap shrink-0 cursor-pointer ${
              mode === opt.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {mode === 'fill' && (
        <div className="space-y-5">
          {fillBlanks.map((ex) => (
            <FillBlankCard
              key={ex.id}
              exercise={ex}
              lesson={lesson}
              voiceSpeed={voiceSpeed}
              onRecordAnswer={onRecordAnswer}
              onToast={onToast}
            />
          ))}
        </div>
      )}

      {mode === 'tf' && (
        <TrueFalseSection
          items={tfItems}
          lesson={lesson}
          voiceSpeed={voiceSpeed}
          onRecordAnswer={onRecordAnswer}
          onToast={onToast}
        />
      )}

      {mode === 'match' && (
        <div className="space-y-5">
          {matchings.map((ex) => (
            <MatchingCard
              key={ex.id}
              exercise={ex}
              lesson={lesson}
              onRecordAnswer={onRecordAnswer}
              onToast={onToast}
            />
          ))}
        </div>
      )}

      {mode === 'sort' && (
        <div className="space-y-5">
          {wordSorts.map((ex) => (
            <WordSortCard
              key={ex.id}
              exercise={ex}
              lesson={lesson}
              onRecordAnswer={onRecordAnswer}
              onToast={onToast}
            />
          ))}
        </div>
      )}

      {mode === 'write' && (
        <div className="space-y-4">
          {writingPrompts.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {writingPrompts.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedPromptIdx(idx)}
                  className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                    selectedPromptIdx === idx
                      ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {p.title}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedPromptIdx(writingPrompts.length)}
                className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  selectedPromptIdx === writingPrompts.length
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                Free Write
              </button>
            </div>
          )}

          <HandwritingCanvas
            title={activePrompt.title}
            instruction={activePrompt.instruction}
            instructionSi={activePrompt.instructionSi}
            targetText={activePrompt.targetText}
            source={activePrompt.source}
            unitTitle={`Unit ${lesson.unitNumber}: ${lesson.title}`}
            voiceSpeed={voiceSpeed}
            onToast={onToast}
          />
        </div>
      )}
    </div>
  );
};
