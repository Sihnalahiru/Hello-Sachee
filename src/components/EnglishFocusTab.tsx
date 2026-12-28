import React, { useEffect, useMemo, useState } from 'react';
import { BookOpenText, Eye, EyeOff, Mic2, PenLine } from 'lucide-react';
import { LessonData } from '../types';
import { ENGLISH_FOCUS_UNITS } from '../data/englishFocus';
import { VoiceButton } from './VoiceButton';
import { SpeakingEvaluator } from './SpeakingEvaluator';
import { ParentAnswerGate, useParentMode } from '../lib/parentMode';

interface EnglishFocusTabProps {
  lesson: LessonData;
  voiceSpeed: number;
  onEvaluated: (mode: 'reading' | 'speaking', score: number) => void;
  onToast: (msg: string) => void;
}

/**
 * English heavy focus: spoken English (dialogue + listen-and-repeat +
 * pronunciation), elocution (recitation passage with line audio and mic
 * practice), and guided writing with format checklist and model answer.
 */
export const EnglishFocusTab: React.FC<EnglishFocusTabProps> = ({
  lesson,
  voiceSpeed,
  onEvaluated,
  onToast,
}) => {
  const focus = useMemo(
    () => ENGLISH_FOCUS_UNITS.find((u) => u.unitNumber === lesson.unitNumber),
    [lesson.unitNumber]
  );
  const storageKey = `hs-english-writing-${lesson.unitNumber}`;
  const [writing, setWriting] = useState('');
  const [showModel, setShowModel] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const { parentUnlocked } = useParentMode();

  useEffect(() => {
    try {
      setWriting(localStorage.getItem(storageKey) || '');
    } catch {
      setWriting('');
    }
    setShowModel(false);
    setCheckedItems({});
  }, [storageKey]);

  if (!focus) return null;

  const wordCount = writing.trim() ? writing.trim().split(/\s+/).length : 0;

  const saveWriting = (value: string) => {
    setWriting(value);
    try {
      localStorage.setItem(storageKey, value);
    } catch {
      // Keep typing even if storage is blocked.
    }
  };

  return (
    <div className="space-y-6">
      {/* Spoken English */}
      <section className="rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50 to-sky-50 p-5 space-y-4">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-blue-700 shadow-sm">
            <Mic2 className="h-6 w-6" />
          </span>
          <div>
            <h2 className="text-base font-black text-slate-900">Spoken English — {focus.spoken.title}</h2>
            <p className="text-xs text-slate-600 sinhala-text">
              සංවාදය අහලා, හඬ නඟා කියවලා පුහුණු වෙන්න.
            </p>
          </div>
          <VoiceButton
            text={focus.spoken.dialogue.map((l) => `${l.speaker}: ${l.line}`).join(' ')}
            label="Listen to dialogue"
            language="en-US"
            speed={voiceSpeed}
            onError={onToast}
          />
        </div>

        <div className="space-y-2">
          {focus.spoken.dialogue.map((line, i) => (
            <div key={i} className="flex items-start gap-2 rounded-2xl bg-white/80 p-3">
              <div className="flex-1">
                <p className="text-xs font-black text-blue-700">{line.speaker}</p>
                <p className="text-sm font-semibold text-slate-900">{line.line}</p>
              </div>
              <VoiceButton text={line.line} label={`Listen: ${line.line}`} language="en-US" speed={voiceSpeed} variant="icon" onError={onToast} />
            </div>
          ))}
        </div>

        <div>
          <h3 className="text-sm font-black text-slate-900">Listen &amp; repeat</h3>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {focus.spoken.repeatLines.map((line, i) => (
              <div key={i} className="flex items-center gap-2 rounded-xl bg-white p-3">
                <p className="flex-1 text-sm font-semibold text-slate-800">{line}</p>
                <VoiceButton text={line} label={`Repeat: ${line}`} language="en-US" speed={voiceSpeed} variant="icon" onError={onToast} />
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {focus.spoken.pronunciationFocus.map((p, i) => (
            <div key={i} className="rounded-2xl bg-white p-4 space-y-2">
              <p className="text-sm font-black text-blue-800">Sound: {p.sound}</p>
              <div className="flex flex-wrap gap-1.5">
                {p.words.map((word) => (
                  <span key={word} className="inline-flex items-center gap-1 rounded-full bg-blue-50 pl-2.5 pr-1 py-0.5 text-xs font-bold text-blue-900">
                    {word}
                    <VoiceButton text={word} label={`Say ${word}`} language="en-US" speed={voiceSpeed} variant="icon" onError={onToast} />
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-600 sinhala-text">{p.tipSi}</p><VoiceButton text={p.tipSi} label="සිංහලෙන් අහන්න" language="si-LK" speed={voiceSpeed} variant="subtle" onError={onToast} />
            </div>
          ))}
        </div>

        <p className="rounded-2xl bg-white p-4 text-sm font-semibold text-slate-800">
          🗣️ 1-minute talk: {focus.spoken.talkPrompt}
        </p>
      </section>

      {/* Elocution */}
      <section className="rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-50 to-fuchsia-50 p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-violet-700 shadow-sm">
            <BookOpenText className="h-6 w-6" />
          </span>
          <div className="flex-1">
            <h2 className="text-base font-black text-slate-900">
              Elocution — {focus.elocution.title} ({focus.elocution.kind})
            </h2>
            <p className="text-xs text-slate-600 sinhala-text">
              පේළියෙන් පේළිය අහලා, ඉරියව් සහිතව හඬ නඟා කියවන්න පුහුණු වෙන්න.
            </p>
          </div>
          <VoiceButton
            text={focus.elocution.lines.join(' ')}
            label="Listen to full piece"
            language="en-US"
            speed={voiceSpeed}
            variant="primary"
            onError={onToast}
          />
        </div>

        <div className="rounded-2xl bg-white p-5 space-y-1.5">
          {focus.elocution.lines.map((line, i) => (
            <div key={i} className="flex items-center gap-2">
              <p className="flex-1 text-base font-semibold text-slate-900">{line}</p>
              <VoiceButton text={line} label={`Listen line ${i + 1}`} language="en-US" speed={voiceSpeed} variant="icon" onError={onToast} />
            </div>
          ))}
        </div>

        <p className="text-sm text-slate-700 sinhala-text">{focus.elocution.meaningSi}</p><VoiceButton text={focus.elocution.meaningSi} label="තේරුම සිංහලෙන් අහන්න" language="si-LK" speed={voiceSpeed} variant="subtle" onError={onToast} />
        <ul className="grid gap-2 sm:grid-cols-2">
          {focus.elocution.deliveryTipsSi.map((tip, i) => (
            <li key={i} className="rounded-xl bg-white/80 px-3.5 py-2.5 text-xs font-semibold text-slate-700 sinhala-text">
              ⭐ {tip}
            </li>
          ))}
        </ul>

        <SpeakingEvaluator
          subjectName="English Elocution"
          readingPassage={focus.elocution.lines.join(' ')}
          speakingPrompt={focus.spoken.talkPrompt}
          voiceSpeed={voiceSpeed}
          onEvaluated={onEvaluated}
          onToast={onToast}
        />
      </section>

      {/* Writing */}
      <section className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 p-5 space-y-4">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-emerald-700 shadow-sm">
            <PenLine className="h-6 w-6" />
          </span>
          <div>
            <h2 className="text-base font-black text-slate-900">Writing — {focus.writing.title}</h2>
            <p className="text-xs text-slate-600 sinhala-text">
              {focus.writing.kind} · ආකෘතිය බලලා තනියම ලියන්න, පසුව ආදර්ශ උත්තරය සමඟ සසඳන්න.
            </p>
          </div>
        </div>

        <p className="rounded-2xl bg-white p-4 text-sm font-semibold text-slate-800">{focus.writing.prompt}</p>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-4 space-y-2">
            <h3 className="text-sm font-black text-slate-900">Format checklist</h3>
            {focus.writing.formatChecklist.map((item) => (
              <label key={item} className="flex items-start gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(checkedItems[item])}
                  onChange={(e) => setCheckedItems((prev) => ({ ...prev, [item]: e.target.checked }))}
                  className="mt-1 h-4 w-4"
                />
                <span>{item}</span>
              </label>
            ))}
          </div>
          <div className="rounded-2xl bg-white p-4 space-y-2">
            <h3 className="text-sm font-black text-slate-900">Useful phrases</h3>
            <div className="flex flex-wrap gap-1.5">
              {focus.writing.usefulPhrases.map((phrase) => (
                <span key={phrase} className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-900">
                  {phrase}
                </span>
              ))}
            </div>
            <h3 className="pt-2 text-sm font-black text-slate-900 sinhala-text">ඔබම පරීක්ෂා කරන්න</h3>
            <ul className="space-y-1">
              {focus.writing.selfCheckSi.map((item) => (
                <li key={item} className="text-xs font-semibold text-slate-600 sinhala-text">✓ {item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div>
          <label htmlFor={`english-writing-${lesson.unitNumber}`} className="text-sm font-black text-slate-900">
            Write here ({wordCount} words)
          </label>
          <textarea
            id={`english-writing-${lesson.unitNumber}`}
            value={writing}
            onChange={(e) => saveWriting(e.target.value)}
            rows={9}
            placeholder="Start writing here, Sachee. You can do it!"
            className="mt-2 w-full rounded-2xl border border-slate-300 bg-white p-4 text-base leading-7"
          />
          <p className="mt-1 text-xs text-slate-500">Your writing is saved on this device automatically.</p>
        </div>

        <ParentAnswerGate label="Model answer එක දෙමාපියන්ට පමණයි">
          <button
            type="button"
            onClick={() => setShowModel((v) => !v)}
            className="inline-flex items-center gap-2 min-h-[48px] px-4 rounded-xl bg-emerald-600 text-white text-sm font-black hover:bg-emerald-700 cursor-pointer"
          >
            {showModel ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {showModel ? 'Hide model answer' : 'Show model answer (Parent)'}
          </button>
        </ParentAnswerGate>
        {parentUnlocked && showModel && (
          <div className="rounded-2xl border border-emerald-200 bg-white p-5">
            <p className="whitespace-pre-line text-sm leading-7 text-slate-800">{focus.writing.modelAnswer}</p>
            <div className="mt-3">
              <VoiceButton
                text={focus.writing.modelAnswer}
                label="Listen to model answer"
                language="en-US"
                speed={voiceSpeed}
                onError={onToast}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
