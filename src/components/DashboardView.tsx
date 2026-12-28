import React from 'react';
import {
  ArrowRight, Award, Brain, CalendarDays, ChevronRight,
  Flame, Headphones, MapPin, Play, Sparkles, Star, Target, Trophy, Zap,
} from 'lucide-react';
import { HERO_IMAGE, SUBJECTS } from '../data/subjects';
import { AppView, DailyStat, LessonData, LessonProgress, UserProfile, WeakTopic } from '../types';
import { VoiceButton } from './VoiceButton';
import { useParentMode } from '../lib/parentMode';

interface DashboardViewProps {
  profile: UserProfile;
  todayStat: DailyStat;
  lessons: LessonData[];
  progressMap: Record<string, LessonProgress>;
  weakTopics: WeakTopic[];
  voiceSpeed: number;
  isSignedIn: boolean;
  onSignIn: () => void;
  onOpenLesson: (lesson: LessonData, tab?: 'notes' | 'mcq' | 'speaking' | 'practical' | 'maths-practice' | 'english-focus') => void;
  onNavigate: (view: AppView) => void;
  onEnableNotifications: () => void;
  onToast: (msg: string) => void;
}

const subjectStyle: Record<string, { emoji: string; bg: string; ink: string }> = {
  english: { emoji: '📚', bg: 'bg-[#FFF0C2]', ink: 'text-[#8A5700]' },
  science: { emoji: '🧪', bg: 'bg-[#DDF7EE]', ink: 'text-[#087A5B]' },
  maths: { emoji: '🔢', bg: 'bg-[#E5E9FF]', ink: 'text-[#4355B8]' },
  history: { emoji: '🏛️', bg: 'bg-[#FCE4D9]', ink: 'text-[#A84D2C]' },
  sinhala: { emoji: '🌺', bg: 'bg-[#FFE2ED]', ink: 'text-[#A52B62]' },
  geography: { emoji: '🌍', bg: 'bg-[#DDF2FF]', ink: 'text-[#176B9A]' },
  ict: { emoji: '💻', bg: 'bg-[#EDE4FF]', ink: 'text-[#7041B5]' },
  civic: { emoji: '🤝', bg: 'bg-[#E3F2E1]', ink: 'text-[#34733A]' },
  health: { emoji: '⚽', bg: 'bg-[#FFE9D6]', ink: 'text-[#A85A20]' },
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile, todayStat, lessons, progressMap, weakTopics, voiceSpeed, isSignedIn,
  onSignIn, onOpenLesson, onNavigate, onEnableNotifications, onToast,
}) => {
  const { parentUnlocked } = useParentMode();
  const dailyPct = Math.min(100, Math.round((todayStat.questionsAnswered / Math.max(1, profile.dailyTarget)) * 100));
  const accuracy = todayStat.questionsAnswered ? Math.round((todayStat.correctCount / todayStat.questionsAnswered) * 100) : 0;
  const completedLessons = Object.values(progressMap).filter((p) => p.completed).length;
  const englishLessons = lessons.filter((l) => l.subjectId === 'english').slice(0, 3);
  const firstMathsLesson = lessons.find((l) => l.subjectId === 'maths');
  const activeWeak = weakTopics.filter((w) => !w.resolved);
  const nextLesson = englishLessons.find((l) => !progressMap[l.id]?.completed) || englishLessons[0];
  const greetingScript = `ආයුබෝවන් ${profile.studentName}! අද අපි අලුත් දෙයක් ඉගෙන ගනිමු. පාඩමක් තෝරලා පටන් ගමු පුතේ!`;

  return (
    <div className="hs-dashboard space-y-7 pb-8">
      <section className="hs-welcome relative overflow-hidden rounded-[30px] p-5 sm:p-7 lg:p-9">
        <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-white/15 blur-2xl" />
        <div className="absolute -bottom-24 right-1/4 h-52 w-52 rounded-full bg-[#FFD36A]/30 blur-2xl" />
        <div className="relative z-10 grid gap-7 lg:grid-cols-[1.05fr_.95fr] items-center">
          <div className="text-[#49351A]">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1.5 text-xs font-extrabold tracking-wide text-[#875B14] shadow-sm">
              <Sparkles className="h-3.5 w-3.5" /> GRADE 8 • LEARNING ADVENTURE
            </div>
            <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-black leading-[1.08] tracking-tight">
              Hey, {profile.studentName}!<br />
              <span className="text-[#E77B32]">Ready to explore?</span>
            </h1>
            <p className="mt-3 max-w-lg text-sm sm:text-base leading-7 text-[#6C5635] sinhala-text">
              අදත් පොඩි පියවරක් ඉදිරියට යමු. Learn, play and collect stars as you travel through your lessons!
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {nextLesson && <button onClick={() => onOpenLesson(nextLesson, 'notes')} className="hs-primary-btn">
                <Play className="h-4 w-4 fill-current" /> Continue learning <ArrowRight className="h-4 w-4" />
              </button>}
              <VoiceButton text={greetingScript} label="අහන්න" language="si-LK" speed={voiceSpeed} onError={onToast} />
            </div>
            {!isSignedIn && <button onClick={onSignIn} className="mt-4 text-xs font-bold text-[#875B14] underline underline-offset-4">Sign in to sync your adventure progress</button>}
          </div>
          <div className="relative min-h-[210px] sm:min-h-[260px]">
            <div className="absolute inset-0 rounded-[26px] bg-white/35 rotate-2" />
            <div className="absolute inset-0 overflow-hidden rounded-[26px] border-4 border-white/70 shadow-xl">
              <img src={HERO_IMAGE} alt="A bright study adventure in Sri Lanka" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#263B47]/60 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
                <div><p className="text-xs font-bold text-white/80">YOUR DAILY QUEST</p><p className="text-xl font-black">{todayStat.questionsAnswered}/{profile.dailyTarget} questions</p></div>
                <div className="rounded-2xl bg-white/90 px-3 py-2 text-center text-[#7A4C13] shadow-lg"><Zap className="mx-auto h-5 w-5 fill-[#F8B83F]" /><span className="text-sm font-black">{dailyPct}%</span></div>
              </div>
            </div>
            <div className="absolute -left-3 top-4 rounded-2xl bg-white px-3 py-2 shadow-lg rotate-[-7deg]"><span className="text-lg">⭐</span><span className="ml-1 text-xs font-black text-[#A36A12]">{profile.xp} XP</span></div>
            <div className="absolute -right-2 -top-3 rounded-2xl bg-[#FFF0B5] px-3 py-2 shadow-lg rotate-[6deg]"><span className="text-lg">🔥</span><span className="ml-1 text-xs font-black text-[#A75B16]">{profile.streak} day streak</span></div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Learning streak', value: profile.streak, suffix: profile.streak === 1 ? 'day' : 'days', icon: <Flame />, tone: 'bg-[#FFF0D8] text-[#B56B14]' },
          { label: 'Stars collected', value: profile.xp, suffix: 'XP', icon: <Star />, tone: 'bg-[#FFF4C8] text-[#B58A12]' },
          { label: 'Lessons completed', value: completedLessons, suffix: `/ ${lessons.length}`, icon: <Award />, tone: 'bg-[#DDF6E9] text-[#21835A]' },
          { label: 'Today accuracy', value: todayStat.questionsAnswered ? `${accuracy}%` : '—', suffix: 'score', icon: <Target />, tone: 'bg-[#E6E9FF] text-[#5967C6]' },
        ].map((metric) => <div key={metric.label} className="hs-stat-card">
          <div className={`hs-stat-icon ${metric.tone}`}>{metric.icon}</div>
          <p className="mt-3 text-2xl font-black tracking-tight text-[#3E3A34]">{metric.value}<span className="ml-1 text-xs font-bold text-[#9A8E7C]">{metric.suffix}</span></p>
          <p className="mt-1 text-xs font-bold text-[#8A8174]">{metric.label}</p>
        </div>)}
      </section>

      <section className="hs-panel overflow-hidden">
        <div className="flex flex-wrap items-end justify-between gap-3 p-5 sm:p-6">
          <div><div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.16em] text-[#D18A28]"><MapPin className="h-4 w-4" /> Learning world</div>
            <h2 className="mt-1 text-2xl font-black text-[#403A31]">Your learning path</h2>
            <p className="mt-1 text-sm text-[#8B8174] sinhala-text">පාඩම් එකින් එක සම්පූර්ණ කරලා ඉදිරියට යන්න!</p></div>
          <button onClick={() => onNavigate('subjects')} className="hs-link-btn">View all lessons <ChevronRight className="h-4 w-4" /></button>
        </div>
        <div className="hs-map relative mx-4 mb-5 overflow-hidden rounded-[24px] px-4 py-6 sm:px-7">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 900 270" preserveAspectRatio="none" aria-hidden="true">
            <path d="M-20 205 C100 45 170 65 260 165 S420 275 500 140 S680 30 760 125 S860 200 930 40" fill="none" stroke="#fff" strokeWidth="20" strokeLinecap="round" strokeDasharray="2 1" opacity=".8"/>
            <path d="M-20 205 C100 45 170 65 260 165 S420 275 500 140 S680 30 760 125 S860 200 930 40" fill="none" stroke="#E7A94C" strokeWidth="5" strokeLinecap="round" strokeDasharray="11 12" opacity=".9"/>
          </svg>
          <div className="relative grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
            {englishLessons.map((lesson, index) => {
              const done = !!progressMap[lesson.id]?.completed;
              const active = lesson.id === nextLesson?.id;
              return <button key={lesson.id} onClick={() => onOpenLesson(lesson, 'notes')} className={`hs-journey-card ${active ? 'hs-journey-active' : ''}`}>
                <span className="text-2xl">{done ? '🏆' : ['🏝️','🧭','🎒'][index % 3]}</span>
                <span className="mt-2 block text-[10px] font-black uppercase tracking-wider text-[#B28A51]">Unit {lesson.unitNumber}</span>
                <span className="mt-1 block line-clamp-2 text-sm font-extrabold leading-snug text-[#4B4032]">{lesson.title}</span>
                <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-[#A57935]">{done ? 'Completed' : active ? 'Continue' : 'Explore'} <ChevronRight className="h-3 w-3" /></span>
              </button>;
            })}
          </div>
          {englishLessons.length === 0 && <p className="relative text-sm font-bold text-[#715C3F]">Your lessons will appear here soon.</p>}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#D18A28]">Pick your adventure</p><h2 className="mt-1 text-2xl font-black text-[#403A31]">Explore subjects</h2></div><button onClick={() => onNavigate('subjects')} className="hs-link-btn">All subjects <ChevronRight className="h-4 w-4" /></button></div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {SUBJECTS.map((subject) => {
            const style = subjectStyle[subject.id] || { emoji: '📘', bg: 'bg-[#F0EDE7]', ink: 'text-[#62584A]' };
            const count = lessons.filter((l) => l.subjectId === subject.id).length;
            return <button key={subject.id} onClick={() => onNavigate('subjects')} className="hs-subject-tile">
              <span className={`hs-subject-emoji ${style.bg}`}>{style.emoji}</span>
              <span className="mt-3 block text-sm font-black text-[#4A4033]">{subject.name}</span>
              <span className="mt-0.5 block truncate text-[11px] text-[#958879] sinhala-text">{subject.nameSi}</span>
              <span className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-[10px] font-extrabold ${style.bg} ${style.ink}`}>{count} {count === 1 ? 'lesson' : 'lessons'}</span>
            </button>;
          })}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="hs-feature-card bg-[#DDF4E9]">
          <div className="relative z-10"><span className="text-3xl">🧠</span><h3 className="mt-3 text-xl font-black text-[#245C49]">Brain games</h3><p className="mt-1 max-w-xs text-sm text-[#527967]">Play, remember and collect more stars.</p><button onClick={() => onNavigate('games')} className="mt-4 hs-feature-btn text-[#245C49]">Play games <ArrowRight className="h-4 w-4" /></button></div>
          <Brain className="absolute -bottom-4 -right-2 h-36 w-36 text-[#B8E4D0] opacity-70" />
        </div>
        <div className="hs-feature-card bg-[#FCE8D9]">
          <div className="relative z-10"><span className="text-3xl">🎧</span><h3 className="mt-3 text-xl font-black text-[#874B2D]">Listen & speak</h3><p className="mt-1 max-w-xs text-sm text-[#9A6C51]">Practice reading and speaking with your coach.</p><button onClick={() => englishLessons[0] && onOpenLesson(englishLessons[0], 'speaking')} className="mt-4 hs-feature-btn text-[#874B2D]">Start practice <ArrowRight className="h-4 w-4" /></button></div>
          <Headphones className="absolute -bottom-4 -right-2 h-36 w-36 text-[#F4CDB4] opacity-80" />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="hs-feature-card bg-[#E3E7FF]">
          <div className="relative z-10">
            <span className="text-3xl">🔢</span>
            <h3 className="mt-3 text-xl font-black text-[#37449E]">Maths focus — අද ගණන් 10</h3>
            <p className="mt-1 max-w-xs text-sm text-[#5A66B8] sinhala-text">හැමදාම ගණන් 10ක් හදලා streak එක රැකගන්න. ඕනෑ තරම් අමතර ගණනුත් තියෙනවා!</p>
            <button onClick={() => firstMathsLesson && onOpenLesson(firstMathsLesson, 'maths-practice')} className="mt-4 hs-feature-btn text-[#37449E]">ගණන් හදමු <ArrowRight className="h-4 w-4" /></button>
          </div>
        </div>
        <div className="hs-feature-card bg-[#DDEBFF]">
          <div className="relative z-10">
            <span className="text-3xl">🎤</span>
            <h3 className="mt-3 text-xl font-black text-[#1D4ED8]">English focus</h3>
            <p className="mt-1 max-w-xs text-sm text-[#4A6FA5]">Spoken English, elocution recitation and guided writing for every unit.</p>
            <button onClick={() => nextLesson && onOpenLesson(nextLesson, 'english-focus')} className="mt-4 hs-feature-btn text-[#1D4ED8]">Start speaking <ArrowRight className="h-4 w-4" /></button>
          </div>
        </div>
      </section>

      {activeWeak.length > 0 && <section className="hs-panel p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-[.14em] text-[#D18A28]">A little more practice</p><h2 className="mt-1 text-xl font-black text-[#403A31]">Let’s strengthen these topics</h2></div><span className="rounded-full bg-[#FFF0D8] px-3 py-1 text-xs font-black text-[#A66A19]">{activeWeak.length} to revisit</span></div>
        <div className="mt-3 divide-y divide-[#F0E8DC]">
          {activeWeak.slice(0, 3).map((weak) => {
            const target = lessons.find((l) => l.id === weak.lessonId);
            return <div key={weak.topicId} className="flex items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="truncate text-sm font-extrabold text-[#514638]">{weak.topicTitle}</p>{parentUnlocked && <p className="mt-0.5 text-xs text-[#968978] sinhala-text line-clamp-1">{weak.lastExplanationSi}</p>}</div><div className="flex items-center gap-2"><VoiceButton text={parentUnlocked ? (weak.lastExplanationSi || 'මේ කොටස ආයෙත් පුහුණු වෙමු පුතේ.') : 'මේ කොටස ආයෙත් පුහුණු වෙමු පුතේ.'} label="අහන්න" variant="icon" language="si-LK" speed={voiceSpeed} onError={onToast} /><button onClick={() => target ? onOpenLesson(target, 'mcq') : onNavigate('practice')} className="hs-small-btn">Practice</button></div></div>;
          })}
        </div>
      </section>}

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-[#FFF3CF] p-5 sm:p-6">
        <div className="flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-[#D18A28] shadow-sm"><CalendarDays className="h-6 w-6" /></div><div><p className="font-black text-[#6C5126]">Your daily quest</p><p className="text-xs text-[#9A7A43]">{todayStat.targetMet ? 'Amazing! You completed today’s target.' : `${Math.max(0, profile.dailyTarget - todayStat.questionsAnswered)} more questions to reach your target.`}</p></div></div>
        <button onClick={onEnableNotifications} className="hs-feature-btn bg-white text-[#8B641F]"> <Trophy className="h-4 w-4" /> {profile.notificationsEnabled ? 'Test reminder' : 'Set reminder'}</button>
      </section>
    </div>
  );
};
