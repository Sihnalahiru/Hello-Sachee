import React from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  CheckCircle2,
  Flame,
  Gamepad2,
  Mic,
  RefreshCw,
  Target,
  Upload,
} from 'lucide-react';
import { HERO_IMAGE, SUBJECTS } from '../data/syllabus';
import {
  AppView,
  DailyStat,
  LessonData,
  LessonProgress,
  UserProfile,
  WeakTopic,
} from '../types';
import { VoiceButton } from './VoiceButton';

interface DashboardViewProps {
  profile: UserProfile;
  todayStat: DailyStat;
  lessons: LessonData[];
  progressMap: Record<string, LessonProgress>;
  weakTopics: WeakTopic[];
  voiceSpeed: number;
  isSignedIn: boolean;
  onSignIn: () => void;
  onOpenLesson: (lesson: LessonData, tab?: 'notes' | 'mcq' | 'speaking' | 'practical') => void;
  onNavigate: (view: AppView) => void;
  onEnableNotifications: () => void;
  onToast: (msg: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  todayStat,
  lessons,
  progressMap,
  weakTopics,
  voiceSpeed,
  isSignedIn,
  onSignIn,
  onOpenLesson,
  onNavigate,
  onEnableNotifications,
  onToast,
}) => {
  const dailyPct = Math.min(100, Math.round((todayStat.questionsAnswered / Math.max(1, profile.dailyTarget)) * 100));
  const accuracy =
    todayStat.questionsAnswered > 0
      ? Math.round((todayStat.correctCount / todayStat.questionsAnswered) * 100)
      : 0;
  const activeWeak = weakTopics.filter((w) => !w.resolved);
  const completedLessons = Object.values(progressMap).filter((p) => p.completed).length;

  const englishLessons = lessons.filter((l) => l.subjectId === 'english').slice(0, 3);
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (dailyPct / 100) * circumference;

  const greetingScript = `ආයුබෝවන් ${profile.studentName}! Today we are studying Grade 8 English first. ඔයාගේ අද දවසේ target එක ප්‍රශ්න ${profile.dailyTarget}ක්. Let's make today awesome!`;

  return (
    <div className="space-y-8 pb-6">
      {/* Hero Banner Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium text-slate-500">
                Grade 8 Sri Lankan Syllabus <span aria-hidden="true">·</span> English First
              </p>
              <VoiceButton
                text={greetingScript}
                label="Sinhala Greeting"
                speed={voiceSpeed}
                onError={onToast}
              />
            </div>

            <h1 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.15] text-balance">
              Hello, {profile.studentName}
            </h1>
            <p className="mt-2 text-base text-slate-600 sinhala-text max-w-xl">
              අද දවසේ පාඩම් සිංහල + English mix වලින් ලේසියෙන් ඉගෙන ගමු. Text book images, speaking practice සහ memory games එකම තැනින්!
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {englishLessons[0] && (
              <button
                onClick={() => onOpenLesson(englishLessons[0], 'notes')}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
              >
                <span>Start English Lesson</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            )}
            <button
              onClick={() => onNavigate('textbooks')}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-4 h-4 shrink-0" />
              <span>Upload Textbook PDF</span>
            </button>
          </div>

          {!isSignedIn && (
            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Sign in with Google to save progress, uploaded lessons, and daily streaks in Firebase.
              </p>
              <button
                onClick={onSignIn}
                className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer whitespace-nowrap"
              >
                Sign in with Google
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 relative rounded-3xl overflow-hidden border border-slate-200/90 min-h-[220px] bg-slate-200">
          <img
            src={HERO_IMAGE}
            alt="Bright study desk overlooking tropical greenery in Sri Lanka"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover lg:absolute lg:inset-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between gap-4 text-white">
            <div>
              <p className="text-xs font-medium text-white/80">Today’s Target</p>
              <p className="mt-0.5 text-2xl font-bold font-mono tabular-nums">
                {todayStat.questionsAnswered} / {profile.dailyTarget}
              </p>
              <p className="text-xs text-white/85">
                {todayStat.targetMet ? 'Daily target completed!' : `${Math.max(0, profile.dailyTarget - todayStat.questionsAnswered)} questions left today`}
              </p>
            </div>
            <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 96 96">
                <circle cx="48" cy="48" r={radius} stroke="rgba(255,255,255,0.25)" strokeWidth="7" fill="none" />
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  stroke="#F59E0B"
                  strokeWidth="7"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500"
                />
              </svg>
              <span className="absolute text-sm font-bold font-mono tabular-nums text-white">{dailyPct}%</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Metric Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Study Streak</span>
            <Flame className="w-4 h-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {profile.streak} <span className="text-sm font-medium text-slate-500">days</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Today Accuracy</span>
            <Target className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {todayStat.questionsAnswered > 0 ? `${accuracy}%` : '—'}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Lessons Done</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {completedLessons} <span className="text-sm font-medium text-slate-500">/ {lessons.length}</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total XP</span>
            <BookOpen className="w-4 h-4 text-slate-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">{profile.xp}</p>
        </div>
      </section>

      {/* Priority English Lessons Row */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">English First — Grade 8 Units</h2>
            <p className="text-sm text-slate-500 sinhala-text">
              සිංහල + English mix පැහැදිලි කිරීම්, textbook images, examples සහ homework සමඟ.
            </p>
          </div>
          <button
            onClick={() => onNavigate('subjects')}
            className="text-sm font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            All subjects
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {englishLessons.map((lesson) => {
            const prog = progressMap[lesson.id];
            const mastery = prog?.masteryPercent || 0;
            return (
              <button
                key={lesson.id}
                onClick={() => onOpenLesson(lesson, 'notes')}
                className="group text-left bg-white rounded-2xl border border-slate-200/90 overflow-hidden hover:border-blue-300 transition flex flex-col cursor-pointer"
              >
                <div className="relative aspect-[4/3] bg-white border-b border-slate-100 overflow-hidden">
                  {lesson.image ? (
                    <img
                      src={lesson.image}
                      alt={`${lesson.title} official textbook page`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-blue-50 text-[#1D4ED8]">
                      <BookOpen className="w-10 h-10" />
                    </div>
                  )}
                </div>
                <div className="p-5 flex flex-col flex-1 justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {lesson.term} <span aria-hidden="true">·</span> Unit {lesson.unitNumber}
                    </p>
                    <h3 className="mt-1.5 text-base font-bold text-slate-900 group-hover:text-[#1D4ED8] transition-colors">
                      {lesson.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 sinhala-text line-clamp-2">{lesson.titleSi}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-500">Mastery</span>
                      <span className="font-mono font-semibold tabular-nums text-slate-900">{mastery}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1D4ED8] rounded-full transition-all"
                        style={{ width: `${mastery}%` }}
                      />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Two-Column Adaptive Weakness & Quick Evaluation Launch */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weakness Radar */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Weak Areas to Re-Learn</h2>
              <p className="text-sm text-slate-500 sinhala-text">
                වැරදුණු ප්‍රශ්න මෙතැන එකතු වෙනවා — අපි ආයෙත් සරලව සිංහලෙන් ඉගෙන ගමු!
              </p>
            </div>
            <RefreshCw className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
          </div>

          {activeWeak.length === 0 ? (
            <div className="mt-6 py-8 text-center rounded-2xl bg-slate-50 border border-slate-100 px-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <p className="mt-2 text-sm font-semibold text-slate-900">All clear right now!</p>
              <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                Start any MCQ quiz. If a question gets tricky, Hello Sachee will save it here with a friendly Sinhala re-explanation and extra practice.
              </p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-slate-100">
              {activeWeak.slice(0, 4).map((weak) => {
                const targetLesson = lessons.find((l) => l.id === weak.lessonId);
                return (
                  <div key={weak.topicId} className="py-4 first:pt-1 last:pb-1 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-amber-700">
                        {weak.subjectId.toUpperCase()} <span aria-hidden="true">·</span> {weak.wrongCount} {weak.wrongCount === 1 ? 'miss' : 'misses'}
                      </p>
                      <h3 className="mt-0.5 text-sm font-semibold text-slate-900">{weak.topicTitle}</h3>
                      {weak.lastExplanationSi && (
                        <p className="mt-1 text-xs text-slate-600 sinhala-text line-clamp-2">{weak.lastExplanationSi}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <VoiceButton
                        text={`${weak.topicTitle}. ${weak.lastExplanationSi || weak.lastMistakeQuestion}`}
                        label="Listen"
                        variant="icon"
                        language="mixed"
                        speed={voiceSpeed}
                        onError={onToast}
                      />
                      <button
                        onClick={() => {
                          if (targetLesson) onOpenLesson(targetLesson, 'mcq');
                          else onNavigate('practice');
                        }}
                        className="min-h-[40px] px-3.5 rounded-xl bg-amber-50 text-amber-800 hover:bg-amber-100 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition"
                      >
                        Practice
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Multi-Modal Evaluation & Push Reminders */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Evaluate Every Skill</h2>
            <div className="space-y-2.5">
              <button
                onClick={() => {
                  if (englishLessons[0]) onOpenLesson(englishLessons[0], 'speaking');
                }}
                className="w-full flex items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 hover:bg-blue-50 transition text-left cursor-pointer min-h-[60px]"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-[#1D4ED8] flex items-center justify-center shrink-0">
                    <Mic className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Speaking & Reading Coach</p>
                    <p className="text-xs text-slate-500">Record aloud & get pronunciation feedback</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>

              <button
                onClick={() => onNavigate('games')}
                className="w-full flex items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 hover:bg-emerald-50 transition text-left cursor-pointer min-h-[60px]"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Gamepad2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Memory Games</p>
                    <p className="text-xs text-slate-500">Match Pairs, Flashcards & Rapid Recall</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            </div>
          </div>

          <div className="bg-slate-900 text-white rounded-3xl p-6 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold">Daily Push Reminders</h3>
              <p className="mt-1 text-xs text-slate-300">
                {profile.notificationsEnabled
                  ? `Active at ${profile.reminderTime} daily.`
                  : 'Get a friendly reminder on your phone for Sachee’s daily target.'}
              </p>
              <button
                onClick={onEnableNotifications}
                className="mt-3 inline-flex items-center gap-2 min-h-[40px] px-4 rounded-xl bg-white text-slate-900 text-xs font-semibold hover:bg-slate-100 cursor-pointer transition"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>{profile.notificationsEnabled ? 'Send Test Reminder' : 'Enable Notifications'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* All Subjects Mini Index */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">Full Grade 8 Syllabus Shelf</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {SUBJECTS.map((subj) => {
            const count = lessons.filter((l) => l.subjectId === subj.id).length;
            return (
              <button
                key={subj.id}
                onClick={() => onNavigate('subjects')}
                className="text-left p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-slate-300 transition cursor-pointer"
              >
                <p className="text-sm font-bold text-slate-900">{subj.name}</p>
                <p className="text-xs text-slate-500 sinhala-text truncate">{subj.nameSi}</p>
                <p className="mt-2 text-xs font-mono tabular-nums text-slate-500">
                  {count} {count === 1 ? 'lesson' : 'lessons'} ready
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
