import React, { useMemo, useState } from 'react';
import { Flame, KeyRound, Lock, ShieldCheck, Target, Trophy, X } from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import { loadMathsStats, weakUnits } from '../lib/mathsPractice';
import { dueReviewItems, loadTutorMemory } from '../lib/tutorBrain';
import { useParentMode } from '../lib/parentMode';
import { DailyStat, GameScore, LessonData, LessonProgress, UserProfile, WeakTopic } from '../types';

interface ParentDashboardProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  todayStat: DailyStat;
  lessons: LessonData[];
  progressMap: Record<string, LessonProgress>;
  weakTopics: WeakTopic[];
  gameScores: Record<string, GameScore>;
  accountEmail?: string | null;
  onOpenLesson: (lesson: LessonData) => void;
}

/**
 * Parent-only progress report. Only reachable after PIN unlock; App also
 * closes it automatically if Parent Mode auto-locks.
 */
export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  open,
  onClose,
  profile,
  todayStat,
  lessons,
  progressMap,
  weakTopics,
  gameScores,
  accountEmail,
  onOpenLesson,
}) => {
  const { parentUnlocked, lockParentMode, changePin } = useParentMode();
  const [currentPin, setCurrentPin] = useState('');
  const [nextPin, setNextPin] = useState('');
  const [pinMsg, setPinMsg] = useState<string | null>(null);
  const maths = useMemo(() => (open ? loadMathsStats() : null), [open]);

  if (!open || !parentUnlocked) return null;

  const subjectRows = SUBJECTS.map((subject) => {
    const subjectLessons = lessons.filter((l) => l.subjectId === subject.id);
    const progressed = subjectLessons
      .map((l) => progressMap[l.id])
      .filter(Boolean) as LessonProgress[];
    const completed = progressed.filter((p) => p.completed).length;
    const attempts = progressed.reduce((sum, p) => sum + p.attemptsCount, 0);
    const mcqAvg = progressed.length
      ? Math.round(progressed.reduce((sum, p) => sum + p.mcqBest, 0) / progressed.length)
      : 0;
    return { subject, total: subjectLessons.length, completed, attempts, mcqAvg };
  }).filter((row) => row.total > 0);

  const activeWeak = weakTopics.filter((w) => !w.resolved).slice(0, 8);
  const weakMaths = maths ? weakUnits(maths).slice(0, 5) : [];
  const tutorMemory = loadTutorMemory();
  const topAsked = Object.entries(tutorMemory.askedTopics)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 6);
  const dueCount = dueReviewItems(tutorMemory, 99).length;
  const todayAccuracy = todayStat.questionsAnswered
    ? Math.round((todayStat.correctCount / todayStat.questionsAnswered) * 100)
    : null;

  const submitChangePin = async () => {
    const err = await changePin(currentPin, nextPin);
    setPinMsg(err || 'PIN එක වෙනස් කළා. · PIN changed.');
    if (!err) {
      setCurrentPin('');
      setNextPin('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] overflow-y-auto bg-[#FFF9EF]"
      role="dialog"
      aria-modal="true"
      aria-label="Parent Dashboard"
    >
      <div className="mx-auto w-full max-w-3xl px-4 pb-[max(6rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] sm:px-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-700 text-white">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-xl font-black text-slate-900 sinhala-text">දෙමාපිය වාර්තාව</h2>
              <p className="text-xs font-semibold text-slate-500">
                Parent Dashboard · {profile.studentName} · {profile.grade}
                {accountEmail ? ` · ${accountEmail}` : ' · Not signed in'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-slate-500 shadow-sm cursor-pointer"
            aria-label="Close Parent Dashboard"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            {
              icon: <Target className="h-5 w-5" />,
              label: 'අද ප්‍රශ්න · Today',
              value: `${todayStat.questionsAnswered}/${profile.dailyTarget}`,
              sub: todayAccuracy === null ? 'තවම නැහැ' : `${todayAccuracy}% හරි`,
            },
            {
              icon: <Flame className="h-5 w-5" />,
              label: 'Streak',
              value: `${profile.streak} දින`,
              sub: `අවසන්: ${profile.lastStudyDate}`,
            },
            {
              icon: <Trophy className="h-5 w-5" />,
              label: 'XP',
              value: String(profile.xp),
              sub: 'එකතු වූ ලකුණු',
            },
            {
              icon: <span className="text-lg">🔢</span>,
              label: 'ගණන් පුහුණුව',
              value: maths ? `${maths.totalCorrect}/${maths.totalAttempts}` : '0/0',
              sub: maths ? `දින streak ${maths.daily.streakDays}` : '',
            },
          ].map((card) => (
            <div key={card.label} className="rounded-3xl border border-[#F0E7D9] bg-white p-4 shadow-sm">
              <span className="text-violet-700">{card.icon}</span>
              <p className="mt-2 text-[11px] font-black uppercase tracking-wide text-slate-400 sinhala-text">{card.label}</p>
              <p className="mt-0.5 text-xl font-black text-slate-900">{card.value}</p>
              <p className="text-[11px] font-semibold text-slate-500 sinhala-text">{card.sub}</p>
            </div>
          ))}
        </div>

        <section className="mt-5 rounded-3xl border border-[#F0E7D9] bg-white p-5 shadow-sm">
          <h3 className="text-base font-black text-slate-900 sinhala-text">විෂය අනුව ප්‍රගතිය · Progress by subject</h3>
          <div className="mt-4 space-y-3.5">
            {subjectRows.map(({ subject, total, completed, attempts, mcqAvg }) => (
              <div key={subject.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                  <p className="font-extrabold text-slate-900">
                    {subject.name} <span className="sinhala-text font-semibold text-slate-500">{subject.nameSi}</span>
                  </p>
                  <p className="text-xs font-bold text-slate-500">
                    {completed}/{total} සම්පූර්ණයි · MCQ සාමාන්‍ය {mcqAvg}% · උත්සාහ {attempts}
                  </p>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${total ? Math.round((completed / total) * 100) : 0}%`,
                      backgroundColor: subject.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {weakMaths.length > 0 && (
          <section className="mt-5 rounded-3xl border border-rose-200 bg-rose-50 p-5">
            <h3 className="text-base font-black text-rose-900 sinhala-text">ගණිතයේ දුර්වල ඒකක · Weak Maths units</h3>
            <ul className="mt-3 space-y-2">
              {weakMaths.map((w) => (
                <li key={w.unit} className="flex items-center justify-between gap-3 text-sm font-bold text-rose-900 sinhala-text">
                  <span>ඒකකය {w.unit}</span>
                  <span>{w.accuracy}% හරි · උත්සාහ {w.attempts}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-5 rounded-3xl border border-[#F0E7D9] bg-white p-5 shadow-sm">
          <h3 className="text-base font-black text-slate-900 sinhala-text">වැඩිපුර පුහුණු වෙන්න ඕනෑ තැන් · Weak topics</h3>
          {activeWeak.length === 0 ? (
            <p className="mt-3 text-sm font-semibold text-slate-500 sinhala-text">
              තවම දුර්වල තැන් සටහන් වෙලා නැහැ. ප්‍රශ්න කරද්දී වැරදුණු තැන් මෙතැන පේනවා.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[#F0E8DC]">
              {activeWeak.map((weak) => {
                const target = lessons.find((l) => l.id === weak.lessonId);
                return (
                  <div key={weak.topicId} className="py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-extrabold text-slate-900">{weak.topicTitle}</p>
                      <span className="rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-black text-rose-700">
                        වැරදුණා {weak.wrongCount} වතාවක්
                      </span>
                    </div>
                    {weak.lastMistakeQuestion && (
                      <p className="mt-1 text-xs font-semibold text-slate-500">අවසන් වැරදුණු ප්‍රශ්නය: {weak.lastMistakeQuestion}</p>
                    )}
                    {weak.lastExplanationSi && (
                      <p className="mt-1 text-sm leading-6 text-slate-700 sinhala-text">{weak.lastExplanationSi}</p>
                    )}
                    {target && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenLesson(target);
                        }}
                        className="mt-2 min-h-[44px] rounded-xl bg-violet-50 px-4 text-xs font-black text-violet-800 cursor-pointer"
                      >
                        ඒ පාඩම අරින්න · Open lesson
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {Object.keys(gameScores).length > 0 && (
          <section className="mt-5 rounded-3xl border border-[#F0E7D9] bg-white p-5 shadow-sm">
            <h3 className="text-base font-black text-slate-900">Games</h3>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Object.values(gameScores).map((score) => (
                <div key={score.gameId} className="rounded-2xl bg-slate-50 p-3">
                  <p className="truncate text-[11px] font-bold text-slate-500">{score.gameId}</p>
                  <p className="mt-1 text-lg font-black text-slate-900">{score.bestScore}</p>
                  <p className="text-[11px] font-semibold text-slate-400">{score.gamesPlayed} වට</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-5 rounded-3xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-black text-slate-900 sinhala-text">හඬ ගුරුතුමාගේ සටහන් · Tutor insights</h3>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            Sessions {tutorMemory.sessions} · Oral quiz {tutorMemory.quizCorrect}/{tutorMemory.quizTotal} correct ·
            Review due today: {dueCount} · Spaced-repetition items: {tutorMemory.srs.length}
          </p>
          {topAsked.length ? (
            <ul className="mt-3 space-y-1.5 text-sm font-semibold text-slate-700">
              {topAsked.map(([topic, info]) => (
                <li key={topic} className="flex items-center justify-between gap-2">
                  <span className="truncate">{topic}</span>
                  <span className="shrink-0 rounded-full bg-violet-100 px-2 py-0.5 text-xs font-black text-violet-700">
                    {info.count}× asked
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm font-semibold text-slate-500 sinhala-text">
              දරුවා ගුරුතුමාගෙන් අහන දේවල් මෙතැන පෙන්වනවා.
            </p>
          )}
          <p className="mt-2 text-[11px] font-semibold text-slate-400">
            Adaptive tracking on this device (and Firestore when signed in) — not AI model retraining.
          </p>
        </section>

        <section className="mt-5 rounded-3xl border border-violet-200 bg-violet-50 p-5">
          <h3 className="flex items-center gap-2 text-base font-black text-violet-950 sinhala-text">
            <KeyRound className="h-5 w-5" /> PIN එක වෙනස් කරන්න · Change PIN
          </h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={currentPin}
              onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="වත්මන් PIN"
              aria-label="Current PIN"
              className="min-h-[52px] rounded-2xl border border-violet-200 bg-white px-4 text-center text-lg font-black tracking-[0.4em] outline-none focus:border-violet-500"
            />
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={nextPin}
              onChange={(e) => setNextPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="අලුත් PIN"
              aria-label="New PIN"
              className="min-h-[52px] rounded-2xl border border-violet-200 bg-white px-4 text-center text-lg font-black tracking-[0.4em] outline-none focus:border-violet-500"
            />
          </div>
          <button
            type="button"
            disabled={currentPin.length !== 4 || nextPin.length !== 4}
            onClick={() => void submitChangePin()}
            className="mt-3 min-h-[52px] w-full rounded-2xl bg-violet-700 text-sm font-black text-white hover:bg-violet-800 disabled:opacity-40 cursor-pointer"
          >
            PIN එක වෙනස් කරන්න
          </button>
          {pinMsg && <p className="mt-2 text-xs font-bold text-violet-900 sinhala-text">{pinMsg}</p>}
          <p className="mt-3 text-[11px] leading-5 text-violet-800 sinhala-text">
            Parent Mode එක විනාඩි 5කින් auto-lock වෙනවා. App එක වහලා ඇරියත් student mode එකෙන්ම පටන් ගන්නවා.
          </p>
        </section>

        <button
          type="button"
          onClick={() => {
            lockParentMode();
            onClose();
          }}
          className="mt-5 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 text-sm font-black text-white cursor-pointer"
        >
          <Lock className="h-4 w-4" /> Lock Parent Mode
        </button>
      </div>
    </div>
  );
};
