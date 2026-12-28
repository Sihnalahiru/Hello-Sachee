import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GraduationCap, Mic, MicOff, Send, Square, X } from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import { getVoiceStatus, onVoicesChanged, playTeacherVoice, stopVoicePlayback } from '../lib/audio';
import { useParentMode } from '../lib/parentMode';
import {
  TutorMemory,
  composeGroundedAnswer,
  dueReviewItems,
  loadTutorMemory,
  parseTutorCommand,
  recordAskedTopic,
  saveTutorMemory,
  scheduleSrsItem,
  searchLessons,
} from '../lib/tutorBrain';
import { LessonData, WeakTopic } from '../types';

interface VoiceTutorProps {
  isOpen: boolean;
  onClose: () => void;
  studentName: string;
  activeLesson: LessonData | null;
  lessons: LessonData[];
  weakTopics: WeakTopic[];
  voiceSpeed: number;
  onOpenLesson: (lesson: LessonData) => void;
  onToast: (msg: string) => void;
  /** App mirrors adaptive memory to Firestore when signed in. */
  onMemoryChange?: (memory: TutorMemory) => void;
}

type TutorState = 'idle' | 'listening' | 'thinking' | 'speaking';

interface Turn {
  role: 'child' | 'tutor';
  text: string;
}

interface QuizState {
  lesson: LessonData;
  question: string;
  options: string[];
  correctIndex: number;
  explanationSi: string;
  askedAt: number;
}

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
};

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }>;
}

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition || w.webkitSpeechRecognition || null) as
    | (new () => SpeechRecognitionLike)
    | null;
}

const COMMAND_CHIPS = [
  'පාඩම කියලා දෙන්න',
  'ප්‍රශ්නයක් අහන්න',
  'අද review',
  'ආයෙත් කියන්න',
  'හෙමින් කියන්න',
  'නවත්වන්න',
];

/**
 * Fully voice-first AI tutor. The child taps the big mic and talks in
 * Sinhala (English for the English subject); the tutor answers by voice in
 * short, memorize-friendly chunks, grounded in the app's lesson content.
 * Typing exists only as a collapsed accessibility fallback.
 *
 * AI backend: Gemini runs server-side only (server/gemini.ts, env key) and
 * GitHub Pages is static, so on the live site the tutor answers offline from
 * lesson content. No API key is embedded in this bundle.
 */
export const VoiceTutor: React.FC<VoiceTutorProps> = ({
  isOpen,
  onClose,
  studentName,
  activeLesson,
  lessons,
  weakTopics,
  voiceSpeed,
  onOpenLesson,
  onToast,
  onMemoryChange,
}) => {
  const { parentUnlocked } = useParentMode();
  const [state, setState] = useState<TutorState>('idle');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [interim, setInterim] = useState('');
  const [typed, setTyped] = useState('');
  const [showTyping, setShowTyping] = useState(false);
  const [speedFactor, setSpeedFactor] = useState(1);
  const [hasSinhalaVoice, setHasSinhalaVoice] = useState<boolean | null>(null);
  const [quiz, setQuiz] = useState<QuizState | null>(null);
  const [reviewQueue, setReviewQueue] = useState<string[]>([]);
  const memoryRef = useRef<TutorMemory>(loadTutorMemory());
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const lastSpokenRef = useRef('');
  const greetedRef = useRef(false);
  const recognitionSupported = getRecognitionCtor() !== null;
  const isEnglishContext = activeLesson?.subjectId === 'english';

  const updateMemory = useCallback(
    (next: TutorMemory) => {
      memoryRef.current = next;
      saveTutorMemory(next);
      onMemoryChange?.(next);
    },
    [onMemoryChange]
  );

  useEffect(() => {
    const update = () => setHasSinhalaVoice(getVoiceStatus().hasSinhalaVoice);
    update();
    const off = onVoicesChanged(update);
    const timer = window.setTimeout(update, 600);
    return () => {
      off();
      window.clearTimeout(timer);
    };
  }, []);

  const speak = useCallback(
    (text: string, english = false) => {
      lastSpokenRef.current = text;
      setTurns((prev) => [...prev.slice(-11), { role: 'tutor', text }]);
      setState('speaking');
      void playTeacherVoice(text, {
        ownerId: 'voice-tutor',
        language: english ? 'mixed' : 'si-LK',
        speed: voiceSpeed * speedFactor,
        onEnd: () => setState('idle'),
        onError: (msg) => {
          setState('idle');
          onToast(msg);
        },
      });
    },
    [voiceSpeed, speedFactor, onToast]
  );

  const startQuiz = useCallback(
    (lesson: LessonData | null) => {
      const pool = lesson && lesson.mcqs.length ? [lesson] : lessons.filter((l) => l.mcqs.length);
      if (!pool.length) {
        speak('තවම ප්‍රශ්න නැහැ පුතේ. මුලින් පාඩමක් අරින්න.');
        return;
      }
      const target = pool[Math.floor(Math.random() * pool.length)];
      const mcq = target.mcqs[Math.floor(Math.random() * target.mcqs.length)];
      setQuiz({
        lesson: target,
        question: mcq.question,
        options: mcq.options,
        correctIndex: mcq.correctIndex,
        explanationSi: mcq.explanationSi,
        askedAt: Date.now(),
      });
      const optionsText = mcq.options
        .map((opt, i) => `${String.fromCharCode(65 + i)}. ${opt}`)
        .join('. ');
      speak(
        target.subjectId === 'english'
          ? `Quiz time! From ${target.title}. ${mcq.question} Options: ${optionsText}. Say A, B, C or D, or say the answer.`
          : `ප්‍රශ්න වෙලාව! ${target.titleSi || target.title} පාඩමෙන්. ${mcq.question} තේරීම්: ${optionsText}. A, B, C, D කියලා හරි, උත්තරය කියලා හරි කියන්න.`,
        target.subjectId === 'english'
      );
    },
    [lessons, speak]
  );

  const answerQuiz = useCallback(
    (spoken: string) => {
      if (!quiz) return false;
      const lower = spoken.trim().toLowerCase();
      let picked = -1;
      const letter = lower.match(/\b([abcd])\b/);
      if (letter) picked = letter[1].charCodeAt(0) - 97;
      if (picked < 0) {
        picked = quiz.options.findIndex(
          (opt) => opt.toLowerCase().includes(lower) || lower.includes(opt.toLowerCase().slice(0, 12))
        );
      }
      if (picked < 0) {
        speak('මට තේරුණේ නැහැ පුතේ. A, B, C, D වලින් එකක් කියන්න.');
        return true;
      }
      const correct = picked === quiz.correctIndex;
      const memory = memoryRef.current;
      updateMemory({
        ...memory,
        quizTotal: memory.quizTotal + 1,
        quizCorrect: memory.quizCorrect + (correct ? 1 : 0),
      });
      // Spaced repetition: schedule this fact for review either way.
      updateMemory(
        scheduleSrsItem(
          memoryRef.current,
          {
            id: `quiz-${quiz.lesson.id}-${quiz.question.slice(0, 40)}`,
            prompt: quiz.question,
            answerSi: quiz.explanationSi,
            lessonId: quiz.lesson.id,
            subjectId: quiz.lesson.subjectId,
          },
          correct
        )
      );
      const english = quiz.lesson.subjectId === 'english';
      if (correct) {
        speak(
          english
            ? 'Correct! Super work, Sachee! Say "quiz me" for another question.'
            : 'හරි! නියමයි පුතේ! 🎉 තව ප්‍රශ්නයක් ඕනෑ නම් "ප්‍රශ්නයක් අහන්න" කියන්න.',
          english
        );
      } else if (parentUnlocked) {
        speak(
          `කමක් නැහැ පුතේ. හරි උත්තරය: ${quiz.options[quiz.correctIndex]}. ${quiz.explanationSi}`
        );
      } else {
        speak(
          english
            ? 'Not quite. Think about the key words in the lesson and try the practice questions. The answer is for parents only. Say "quiz me" to try another.'
            : 'ටිකක් වැරදුණා පුතේ. පාඩමේ වැදගත් වචන ගැන හිතලා ප්‍රශ්න කොටසේ උත්සාහ කරන්න. හරි උත්තරය දෙමාපියන්ට විතරයි. තව ප්‍රශ්නයක් ඕනෑ නම් "ප්‍රශ්නයක් අහන්න" කියන්න.'
        );
      }
      setQuiz(null);
      return true;
    },
    [quiz, speak, parentUnlocked, updateMemory]
  );

  const handleUtterance = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text) return;
      setTurns((prev) => [...prev.slice(-11), { role: 'child', text }]);
      setState('thinking');

      if (quiz && answerQuiz(text)) return;

      const command = parseTutorCommand(text);
      switch (command.type) {
        case 'stop':
          stopVoicePlayback();
          setState('idle');
          setTurns((prev) => [...prev, { role: 'tutor', text: 'හරි පුතේ, නැවැත්තුවා. ඕනෑ වෙලාවක mic එක ඔබලා කතා කරන්න.' }]);
          return;
        case 'repeat':
          if (lastSpokenRef.current) speak(lastSpokenRef.current, isEnglishContext);
          else speak('තවම මම මුකුත් කිව්වේ නැහැ පුතේ. ප්‍රශ්නයක් අහන්න.');
          return;
        case 'slower':
          setSpeedFactor((s) => Math.max(0.6, s - 0.15));
          speak('හරි පුතේ, දැන් හෙමින් කියන්නම්. ආයෙත් අහන්න ඕනෑ නම් "ආයෙත් කියන්න" කියන්න.');
          return;
        case 'faster':
          setSpeedFactor((s) => Math.min(1.4, s + 0.15));
          speak('හරි පුතේ, දැන් ටිකක් වේගයෙන් කියන්නම්.');
          return;
        case 'quiz':
          startQuiz(activeLesson);
          return;
        case 'review': {
          const due = dueReviewItems(memoryRef.current);
          const weak = weakTopics.filter((w) => !w.resolved).slice(0, 3);
          if (!due.length && !weak.length) {
            speak('අද review කරන්න අලුත් දෙයක් නැහැ පුතේ. ප්‍රශ්න කරලා වැරදුණු තැන් මෙතැනට එකතු වෙනවා. "ප්‍රශ්නයක් අහන්න" කියලා පුහුණු වෙමුද?');
            return;
          }
          setReviewQueue(due.map((d) => d.id));
          const first = due[0];
          if (first) {
            speak(
              `අද review එක පටන් ගමු. මතකද බලන්න: ${first.prompt} හිතින් උත්තරය කියාගන්න. ඊට පස්සේ "ආයෙත් කියන්න" කියලා ඊළඟ එකට යමු.`
            );
          } else {
            speak(
              `අද අපි දුර්වල තැන් බලමු: ${weak.map((w) => w.topicTitle).join(', ')}. මේවා ආයෙත් පුහුණු වෙමු. "ප්‍රශ්නයක් අහන්න" කියන්න.`
            );
          }
          return;
        }
        case 'explain-lesson': {
          if (!activeLesson) {
            speak('මුලින් පාඩමක් අරින්න පුතේ, නැත්නම් විෂය කියන්න. උදාහරණයක්: "ගණිතය පාඩම කියලා දෙන්න".');
            return;
          }
          const hits = searchLessons(lessons, activeLesson.title, 1);
          const answer = composeGroundedAnswer({
            question: activeLesson.title,
            hits,
            activeLesson,
            parentUnlocked,
            weakTopics,
          });
          speak(answer.spoken, activeLesson.subjectId === 'english');
          return;
        }
        case 'open-subject': {
          const subjectLessons = lessons.filter((l) => l.subjectId === command.subjectId);
          const subject = SUBJECTS.find((s) => s.id === command.subjectId);
          if (!subjectLessons.length) {
            speak('ඒ විෂයට තවම පාඩම් නැහැ පුතේ.');
            return;
          }
          const first = subjectLessons[0];
          onOpenLesson(first);
          speak(
            `${subject?.nameSi || subject?.name} පාඩම ඇරියා: ${first.titleSi || first.title}. දැන් ප්‍රශ්නයක් අහන්න, නැත්නම් "ප්‍රශ්නයක් අහන්න" කියන්න.`
          );
          return;
        }
        default:
          break;
      }

      // Free question: lesson-grounded first, AI backend only when it exists
      // (never on static GitHub Pages), Socratic guard in student mode.
      const hits = searchLessons(lessons, command.text);
      const grounded = composeGroundedAnswer({
        question: command.text,
        hits,
        activeLesson,
        parentUnlocked,
        weakTopics,
      });
      updateMemory(
        recordAskedTopic(memoryRef.current, grounded.topic, grounded.lesson?.subjectId || 'general')
      );

      const isStaticPages = window.location.hostname.endsWith('github.io');
      if (!isStaticPages && navigator.onLine) {
        try {
          const controller = new AbortController();
          const timeout = window.setTimeout(() => controller.abort(), 12000);
          const res = await fetch('/api/ai/teacher-chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              message:
                `${command.text}\n\n[Teaching rules: Answer in simple Sinhala (English terms explained), ` +
                `short spoken chunks, explain simply then example then memory hook then ask the child to say it back. ` +
                (parentUnlocked
                  ? 'Parent Mode is unlocked: full answers allowed.'
                  : 'Student mode: NEVER give away answers to practice/MCQ/homework questions; guide with hints and questions only.') +
                ` Ground in this lesson content if relevant: ${grounded.spoken.slice(0, 800)}]`,
              studentName,
              lessonTitle: grounded.lesson?.title || activeLesson?.title || '',
              subject: grounded.lesson?.subjectId || activeLesson?.subjectId || '',
            }),
          });
          window.clearTimeout(timeout);
          if (res.ok) {
            const data = (await res.json()) as { reply?: string; text?: string; message?: string };
            const reply = data.reply || data.text || data.message;
            if (reply) {
              speak(reply.slice(0, 1200), isEnglishContext);
              return;
            }
          }
        } catch {
          // Offline grounded answer below.
        }
      }
      speak(grounded.spoken, grounded.lesson?.subjectId === 'english');
    },
    [quiz, answerQuiz, speak, isEnglishContext, activeLesson, lessons, weakTopics, parentUnlocked, onOpenLesson, studentName, updateMemory]
  );

  const startListening = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setShowTyping(true);
      onToast('මේ browser එකේ voice recognition නැහැ. පහළින් type කරන්න, නැත්නම් Safari/Chrome එකෙන් අරින්න.');
      return;
    }
    stopVoicePlayback();
    const recognition = new Ctor();
    recognition.lang = isEnglishContext ? 'en-US' : 'si-LK';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;
    let finalText = '';
    recognition.onresult = (event) => {
      let interimText = '';
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0]?.transcript || '';
        if (result.isFinal) finalText += transcript;
        else interimText += transcript;
      }
      setInterim(interimText || finalText);
    };
    recognition.onerror = (event) => {
      setState('idle');
      setInterim('');
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        onToast('Microphone permission එක දෙන්න ඕනෑ පුතේ. Browser settings වලින් mic එක allow කරන්න.');
      } else if (event.error === 'no-speech') {
        onToast('සද්දයක් ඇහුණේ නැහැ. Mic එක ඔබලා ආයෙත් කියන්න.');
      } else {
        onToast('Voice recognition එකේ පොඩි ප්‍රශ්නයක්. ආයෙත් උත්සාහ කරන්න.');
      }
    };
    recognition.onend = () => {
      setInterim('');
      if (finalText.trim()) {
        void handleUtterance(finalText);
      } else {
        setState((s) => (s === 'listening' ? 'idle' : s));
      }
    };
    try {
      recognition.start();
      setState('listening');
    } catch {
      setState('idle');
      onToast('Mic එක පටන් ගන්න බැරි වුණා. ආයෙත් ඔබන්න.');
    }
  }, [isEnglishContext, handleUtterance, onToast]);

  useEffect(() => {
    if (!isOpen) {
      stopVoicePlayback();
      recognitionRef.current?.abort();
      setState('idle');
      greetedRef.current = false;
      return;
    }
    if (!greetedRef.current) {
      greetedRef.current = true;
      const memory = memoryRef.current;
      updateMemory({ ...memory, sessions: memory.sessions + 1, lastSessionAt: Date.now() });
      const due = dueReviewItems(memoryRef.current).length;
      speak(
        isEnglishContext
          ? `ආයුබෝවන් ${studentName}! මම ඔයාගේ ගුරුතුමා. Hello! I am your voice tutor. ලොකු mic එක ඔබලා සිංහලෙන් හරි English වලින් හරි අහන්න. Or say "quiz me".`
          : `ආයුබෝවන් ${studentName}! මම ඔයාගේ ගුරුතුමා. ලොකු mic එක ඔබලා සිංහලෙන් ඕනෑම දෙයක් අහන්න. ` +
              (due > 0
                ? `අද review කරන්න කරුණු ${due}ක් තියෙනවා. "අද review" කියන්න.`
                : '"ප්‍රශ්නයක් අහන්න" කියලා පුහුණු වෙන්නත් පුළුවන්.'),
        isEnglishContext
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const stateLabel: Record<TutorState, string> = {
    idle: 'Mic එක ඔබලා කතා කරන්න',
    listening: 'අහගෙන ඉන්නවා… කියන්න පුතේ',
    thinking: 'හිතනවා…',
    speaking: 'ගුරුතුමා කියනවා…',
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex flex-col bg-gradient-to-b from-[#172554] via-[#1D4ED8] to-[#0E7490] text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Voice AI Tutor"
    >
      <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/15">
            <GraduationCap className="h-6 w-6" />
          </span>
          <div>
            <h2 className="text-base font-black sinhala-text">හඬ ගුරුතුමා · Voice Tutor</h2>
            <p className="text-xs font-semibold text-blue-100 sinhala-text">
              {activeLesson ? `${activeLesson.titleSi || activeLesson.title}` : 'ඕනෑම පාඩමක් ගැන අහන්න'}
              {parentUnlocked ? ' · Parent Mode' : ''}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 cursor-pointer"
          aria-label="Close voice tutor"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {!recognitionSupported && (
        <p className="mx-4 rounded-2xl bg-amber-400/20 px-4 py-3 text-xs font-bold leading-5 text-amber-50 sinhala-text sm:mx-6">
          මේ browser එකේ හඬ හඳුනාගැනීම (voice recognition) නැහැ. iPhone Safari හෝ Chrome එකෙන්
          අරින්න, නැත්නම් පහළ type කරලා අහන්න. උත්තරය හඬින්ම ඇහෙයි.
        </p>
      )}
      {hasSinhalaVoice === false && (
        <p className="mx-4 mt-2 rounded-2xl bg-white/10 px-4 py-3 text-xs font-bold leading-5 text-blue-50 sinhala-text sm:mx-6">
          මේ උපාංගයේ සිංහල හඬක් නැහැ. ඒ නිසා ගුරුතුමා English හඬින් කියවන්නේ නැහැ. iPhone: Settings →
          Accessibility → Spoken Content → Voices → Sinhala download කරන්න. Android: Settings →
          Language &amp; input → Text-to-speech → Install voice data → සිංහල download කරන්න.
        </p>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6" aria-live="polite">
        <div className="mx-auto flex max-w-2xl flex-col gap-2.5">
          {turns.map((turn, i) => (
            <div
              key={i}
              className={`max-w-[88%] rounded-3xl px-4 py-3 text-sm leading-6 sinhala-text ${
                turn.role === 'child'
                  ? 'self-end rounded-br-lg bg-white text-slate-900'
                  : 'self-start rounded-bl-lg bg-white/15 text-white'
              }`}
            >
              {turn.text}
            </div>
          ))}
          {interim && (
            <div className="max-w-[88%] self-end rounded-3xl rounded-br-lg bg-white/70 px-4 py-3 text-sm italic text-slate-700 sinhala-text">
              {interim}…
            </div>
          )}
        </div>
      </div>

      <div className="px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6">
        <div className="mx-auto max-w-2xl">
          <div className="mb-4 flex flex-wrap justify-center gap-2">
            {COMMAND_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => void handleUtterance(chip)}
                className="min-h-[44px] rounded-full bg-white/15 px-4 text-xs font-black text-white backdrop-blur transition hover:bg-white/25 cursor-pointer sinhala-text"
              >
                {chip}
              </button>
            ))}
          </div>

          <p className="mb-3 text-center text-sm font-black sinhala-text" aria-live="polite">
            {stateLabel[state]}
          </p>

          <div className="flex items-center justify-center gap-4">
            {state === 'speaking' ? (
              <button
                type="button"
                onClick={() => {
                  stopVoicePlayback();
                  setState('idle');
                }}
                className="grid h-20 w-20 place-items-center rounded-full bg-rose-500 text-white shadow-2xl shadow-rose-900/40 transition active:scale-95 cursor-pointer"
                aria-label="Stop tutor voice"
              >
                <Square className="h-8 w-8 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                onClick={state === 'listening' ? () => recognitionRef.current?.stop() : startListening}
                disabled={state === 'thinking'}
                className={`grid h-20 w-20 place-items-center rounded-full text-white shadow-2xl transition active:scale-95 cursor-pointer disabled:opacity-50 ${
                  state === 'listening'
                    ? 'animate-pulse bg-rose-500 shadow-rose-900/40'
                    : 'bg-emerald-500 shadow-emerald-900/40'
                }`}
                aria-label={state === 'listening' ? 'Stop listening' : 'Tap and talk'}
              >
                {state === 'listening' ? <MicOff className="h-9 w-9" /> : <Mic className="h-9 w-9" />}
              </button>
            )}
          </div>

          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => setShowTyping((v) => !v)}
              className="min-h-[44px] px-3 text-xs font-bold text-blue-100 underline cursor-pointer"
            >
              {showTyping ? 'Type කරන එක සඟවන්න' : 'හඬ වැඩ නැත්නම් type කරන්න'}
            </button>
            {showTyping && (
              <form
                className="mt-2 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!typed.trim()) return;
                  const value = typed;
                  setTyped('');
                  void handleUtterance(value);
                }}
              >
                <input
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  placeholder="ප්‍රශ්නය type කරන්න…"
                  aria-label="Type your question (fallback)"
                  className="min-h-[52px] flex-1 rounded-2xl border border-white/30 bg-white/95 px-4 text-base font-semibold text-slate-900 outline-none"
                />
                <button
                  type="submit"
                  className="grid min-h-[52px] w-[52px] place-items-center rounded-2xl bg-emerald-500 text-white cursor-pointer"
                  aria-label="Send typed question"
                >
                  <Send className="h-5 w-5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
