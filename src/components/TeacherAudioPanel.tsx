import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GraduationCap, Pause, Play, Repeat, Square, TriangleAlert } from 'lucide-react';
import { LessonData } from '../types';
import { buildNotesReviewScript, buildTeacherScript } from '../lib/teacherScript';
import { useParentMode } from '../lib/parentMode';
import {
  getVoiceStatus,
  onVoicesChanged,
  pauseVoicePlayback,
  playTeacherVoice,
  resumeVoicePlayback,
  stopVoicePlayback,
} from '../lib/audio';

interface TeacherAudioPanelProps {
  lesson: LessonData;
  voiceSpeed: number;
  onToast: (msg: string) => void;
}

/**
 * "Teacher class" audio: the whole lesson explained aloud, segment by
 * segment with the current segment highlighted. Non-English subjects are
 * explained in Sinhala; English stays in English. The voice is the
 * device's text-to-speech voice — quality depends on the Sinhala voice
 * installed on the device, so we say so plainly when none is found.
 */
export const TeacherAudioPanel: React.FC<TeacherAudioPanelProps> = ({ lesson, voiceSpeed, onToast }) => {
  const { parentUnlocked } = useParentMode();
  const [mode, setMode] = useState<'teacher' | 'review'>('teacher');
  const segments = useMemo(
    () =>
      mode === 'review'
        ? buildNotesReviewScript(lesson, { parentUnlocked })
        : buildTeacherScript(lesson, { parentUnlocked }),
    [lesson, mode, parentUnlocked]
  );
  const isEnglish = lesson.subjectId === 'english';
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [hasSinhalaVoice, setHasSinhalaVoice] = useState<boolean | null>(null);
  const [sinhalaVoiceName, setSinhalaVoiceName] = useState<string | null>(null);
  const runRef = useRef(0);

  useEffect(() => {
    const update = () => {
      const status = getVoiceStatus();
      setHasSinhalaVoice(status.hasSinhalaVoice);
      setSinhalaVoiceName(status.sinhalaVoiceName);
    };
    update();
    const off = onVoicesChanged(update);
    // Voices can arrive a moment after first load.
    const timer = window.setTimeout(update, 600);
    return () => {
      off();
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    runRef.current += 1;
    setPlayingIdx(null);
    setPaused(false);
    return () => {
      runRef.current += 1;
      stopVoicePlayback();
    };
  }, [lesson.id, mode]);

  const playFrom = (startIdx: number) => {
    const run = ++runRef.current;
    setPaused(false);
    const playSegment = (idx: number) => {
      if (runRef.current !== run) return;
      if (idx >= segments.length) {
        setPlayingIdx(null);
        return;
      }
      setPlayingIdx(idx);
      void playTeacherVoice(segments[idx].text, {
        ownerId: `teacher-${lesson.id}`,
        language: isEnglish ? 'mixed' : 'si-LK',
        speed: voiceSpeed * speed,
        onEnd: () => {
          if (runRef.current === run) playSegment(idx + 1);
        },
        onError: (msg) => {
          if (runRef.current === run) {
            setPlayingIdx(null);
            onToast(msg);
          }
        },
      });
    };
    playSegment(startIdx);
  };

  const handlePauseResume = () => {
    if (paused) {
      resumeVoicePlayback();
      setPaused(false);
    } else {
      pauseVoicePlayback();
      setPaused(true);
    }
  };

  const handleStop = () => {
    runRef.current += 1;
    stopVoicePlayback();
    setPlayingIdx(null);
    setPaused(false);
  };

  if (!segments.length) return null;

  return (
    <section className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-amber-700 shadow-sm">
            <GraduationCap className="h-6 w-6" />
          </span>
          <div>
            <h2 className="text-base font-black text-slate-900">
              {isEnglish ? 'Teacher Class — listen to the lesson' : 'ගුරුතුමාගේ පන්තිය — පාඩම අහන්න'}
            </h2>
            <p className="text-xs text-slate-600 sinhala-text">
              {isEnglish
                ? 'සිංහලෙන් පැහැදිලි කරලා English වචන English වලින්ම අහන්න. · Sinhala explanations with English words.'
                : 'මුළු පාඩමම සිංහලෙන්, ගුරුවරයෙක් පන්තියේ කියලා දෙනවා වගේ අහන්න.'}
              {hasSinhalaVoice && sinhalaVoiceName ? ` හඬ: ${sinhalaVoiceName}` : ''}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl bg-white p-1 text-xs font-bold" role="tablist" aria-label="Audio mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'teacher'}
              onClick={() => setMode('teacher')}
              className={`min-h-[40px] px-3 rounded-lg cursor-pointer sinhala-text ${mode === 'teacher' ? 'bg-amber-600 text-white' : 'text-slate-600'}`}
            >
              {isEnglish ? 'Teacher class' : 'ගුරු පන්තිය'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'review'}
              onClick={() => setMode('review')}
              className={`min-h-[40px] px-3 rounded-lg cursor-pointer sinhala-text ${mode === 'review' ? 'bg-amber-600 text-white' : 'text-slate-600'}`}
            >
              {isEnglish ? 'Notes review' : 'සටහන් සමාලෝචනය'}
            </button>
          </div>
          <div className="flex rounded-xl bg-white p-1 text-xs font-bold">
            {[0.75, 0.85, 1, 1.15].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                aria-pressed={speed === s}
                className={`min-h-[40px] px-2.5 rounded-lg cursor-pointer ${speed === s ? 'bg-amber-600 text-white' : 'text-slate-600'}`}
              >
                {s}×
              </button>
            ))}
          </div>
          {playingIdx === null ? (
            <button
              type="button"
              onClick={() => playFrom(0)}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-amber-600 text-white text-sm font-black hover:bg-amber-700 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              {isEnglish ? 'Play lesson' : 'පාඩම අහන්න'}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handlePauseResume}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-slate-900 text-white text-sm font-black cursor-pointer"
              >
                {paused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4 fill-current" />}
                {paused ? (isEnglish ? 'Resume' : 'ඉදිරියට') : isEnglish ? 'Pause' : 'නවත්වන්න'}
              </button>
              <button
                type="button"
                onClick={() => playingIdx !== null && playFrom(playingIdx)}
                aria-label={isEnglish ? 'Repeat this part' : 'මේ කොටස ආයෙත් අහන්න'}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-black cursor-pointer sinhala-text"
              >
                <Repeat className="h-4 w-4" />
                {isEnglish ? 'Repeat' : 'ආයෙත්'}
              </button>
              <button
                type="button"
                onClick={handleStop}
                aria-label={isEnglish ? 'Stop' : 'අවසන් කරන්න'}
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl bg-white border border-slate-300 text-slate-800 cursor-pointer"
              >
                <Square className="h-4 w-4 fill-current" />
              </button>
            </>
          )}
        </div>
      </div>

      {hasSinhalaVoice === false && (
        <div className="flex gap-2 rounded-2xl border border-amber-300 bg-white/80 p-3 text-xs leading-5 text-amber-900">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="sinhala-text">
            මේ උපාංගයේ සිංහල හඬක් නැහැ. ඒ නිසා පාඩම English හඬින් කියවන්නේ නැහැ. iPhone: Settings →
            Accessibility → Spoken Content → Voices → Sinhala download කරන්න. Android: Settings →
            Language &amp; input → Text-to-speech → Install voice data → සිංහල download කරන්න. ඊට
            පස්සේ Settings එකේ "හඬ test කරන්න" ඔබලා බලන්න.
          </p>
        </div>
      )}

      <ol className="space-y-1.5">
        {segments.map((segment, idx) => {
          const active = playingIdx === idx;
          return (
            <li key={segment.id}>
              <button
                type="button"
                onClick={() => playFrom(idx)}
                className={`w-full text-left rounded-xl px-3.5 py-2.5 text-sm transition cursor-pointer ${
                  active
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'bg-white/70 text-slate-800 hover:bg-white'
                }`}
              >
                <span className="font-black sinhala-text">
                  {idx + 1}. {segment.title}
                </span>
                {active && <span className="ml-2 text-xs font-bold">{paused ? '⏸' : '🔊'}</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
};
