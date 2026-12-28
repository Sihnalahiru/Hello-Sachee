import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  Loader2,
  Plus,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import { getLessonImages, getLessonPdf } from '../lib/textbookImages';
import {
  HomeworkItem,
  LessonData,
  McqQuestion,
  PracticalEvaluationResult,
  TutorExplanationResult,
  WorkedExample,
} from '../types';
import { InteractivePracticeTab } from './InteractivePracticeTab';
import { SpeakingEvaluator } from './SpeakingEvaluator';
import { TextbookPagesGallery } from './TextbookPagesGallery';
import { VoiceButton } from './VoiceButton';
import { TeacherAudioPanel } from './TeacherAudioPanel';
import { LessonNoteImages } from './LessonNoteImages';
import { MathsPracticeTab } from './MathsPracticeTab';
import { EnglishFocusTab } from './EnglishFocusTab';
import { ParentAnswerGate, useParentMode } from '../lib/parentMode';

export type LessonTab =
  | 'notes'
  | 'pages'
  | 'activities'
  | 'workbook'
  | 'interactive'
  | 'examples'
  | 'mcq'
  | 'practical'
  | 'speaking'
  | 'maths-practice'
  | 'english-focus'
  | 'pdf';

interface LessonViewProps {
  lesson: LessonData;
  initialTab?: LessonTab;
  voiceSpeed: number;
  weakTopicTitles: string[];
  onBack: () => void;
  onOpenTeacher?: () => void;
  onRecordAnswer: (params: {
    lesson: LessonData;
    correct: boolean;
    topicTitle: string;
    question: string;
    explanationSi: string;
  }) => void;
  onUpdateSkillScore: (lesson: LessonData, skill: 'mcq' | 'practical' | 'speaking' | 'reading', score: number) => void;
  onToast: (msg: string) => void;
}

export const LessonView: React.FC<LessonViewProps> = ({
  lesson,
  initialTab = 'notes',
  voiceSpeed,
  weakTopicTitles,
  onBack,
  onOpenTeacher,
  onRecordAnswer,
  onUpdateSkillScore,
  onToast,
}) => {
  const [tab, setTab] = useState<LessonTab>(initialTab);
  const [localImages, setLocalImages] = useState<string[]>([]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [activeBookPdf, setActiveBookPdf] = useState<'pb' | 'wb'>('pb');

  // Interactive textbook activity state
  const [doneActivities, setDoneActivities] = useState<Record<number, boolean>>({});
  const [shownActivityAns, setShownActivityAns] = useState<Record<number, boolean>>({});
  const [doneWbActivities, setDoneWbActivities] = useState<Record<number, boolean>>({});
  const [shownWbAns, setShownWbAns] = useState<Record<number, boolean>>({});

  // Dynamic unlimited generated content states
  const [examples, setExamples] = useState<WorkedExample[]>(lesson.examples);
  const [homework, setHomework] = useState<HomeworkItem[]>(lesson.homework);
  const [mcqs, setMcqs] = useState<McqQuestion[]>(lesson.mcqs);
  const [shownAnswers, setShownAnswers] = useState<Record<number, boolean>>({});
  const [shownSteps, setShownSteps] = useState<Record<number, number>>({});
  const [generating, setGenerating] = useState<string | null>(null);

  // MCQ Quiz state
  const [mcqIdx, setMcqIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState(0);
  const [tutorHelp, setTutorHelp] = useState<TutorExplanationResult | null>(null);
  const [loadingTutor, setLoadingTutor] = useState(false);

  // Practical evaluation state
  const [practicalText, setPracticalText] = useState('');
  const [gradingPractical, setGradingPractical] = useState(false);
  const [practicalResult, setPracticalResult] = useState<PracticalEvaluationResult | null>(null);

  const subject = SUBJECTS.find((s) => s.id === lesson.subjectId) || SUBJECTS[0];
  const isEnglishLesson = lesson.subjectId === 'english';
  // Voice rule: non-English = Sinhala only (English terms allowed);
  // English subject = mixed Sinhala explanation + English.
  const voiceLang = isEnglishLesson ? 'mixed' as const : 'si-LK' as const;
  const { parentUnlocked } = useParentMode();

  useEffect(() => {
    setExamples(lesson.examples);
    setHomework(lesson.homework);
    setMcqs(lesson.mcqs);
    setMcqIdx(0);
    setSelectedOpt(null);
    setTutorHelp(null);
    setQuizCorrect(0);
    setQuizAnswered(0);
    setPracticalResult(null);
    setPracticalText('');
    setDoneActivities({});
    setShownActivityAns({});
    setDoneWbActivities({});
    setShownWbAns({});
    setActiveBookPdf(lesson.pbPdfUrl ? 'pb' : 'wb');
    setTab(initialTab);
    setActiveImageIdx(0);

    let createdUrl: string | null = null;
    if (lesson.isCustom) {
      getLessonImages(lesson.id).then((imgs) => setLocalImages(imgs));
      getLessonPdf(lesson.id).then((blob) => {
        if (blob) {
          createdUrl = URL.createObjectURL(blob);
          setPdfUrl(createdUrl);
        } else {
          setPdfUrl(null);
        }
      });
    } else {
      setLocalImages(lesson.image ? [lesson.image] : []);
      setPdfUrl(null);
    }

    return () => {
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [lesson, initialTab]);

  const gallery = localImages.length > 0 ? localImages : lesson.image ? [lesson.image] : [];

  const handleGenerateMore = async (mode: 'examples' | 'homework' | 'mcq') => {
    setGenerating(mode);
    try {
      const res = await fetch('/api/ai/generate-practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: subject.name,
          lessonTitle: lesson.title,
          mode,
          count: mode === 'mcq' ? 4 : 3,
          weakTopics: weakTopicTitles,
          lessonSummary: lesson.overview,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate extra practice.');

      const newItems = Array.isArray(data.items) ? data.items : [];
      if (mode === 'examples') setExamples((prev) => [...prev, ...newItems]);
      if (mode === 'homework') setHomework((prev) => [...prev, ...newItems]);
      if (mode === 'mcq') setMcqs((prev) => [...prev, ...newItems]);
      onToast(`Added ${newItems.length} fresh ${mode === 'mcq' ? 'MCQs' : mode}!`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Generation failed.');
    } finally {
      setGenerating(null);
    }
  };

  const currentMcq = mcqs[mcqIdx];

  const handleSelectOption = async (optIdx: number) => {
    if (!currentMcq || selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    const isCorrect = optIdx === currentMcq.correctIndex;
    const nextAnswered = quizAnswered + 1;
    const nextCorrect = quizCorrect + (isCorrect ? 1 : 0);
    setQuizAnswered(nextAnswered);
    setQuizCorrect(nextCorrect);

    onRecordAnswer({
      lesson,
      correct: isCorrect,
      topicTitle: currentMcq.topic || lesson.title,
      question: currentMcq.question,
      explanationSi: currentMcq.explanationSi,
    });

    const pct = Math.round((nextCorrect / nextAnswered) * 100);
    onUpdateSkillScore(lesson, 'mcq', pct);

    if (!isCorrect && parentUnlocked) {
      setLoadingTutor(true);
      try {
        const res = await fetch('/api/ai/tutor-explain', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subject: subject.name,
            lessonTitle: lesson.title,
            question: currentMcq.question,
            studentAnswer: currentMcq.options[optIdx],
            correctAnswer: currentMcq.options[currentMcq.correctIndex],
            weakTopic: currentMcq.topic,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          setTutorHelp(data as TutorExplanationResult);
        }
      } catch {
        // Fallback to built-in explanationSi already displayed
      } finally {
        setLoadingTutor(false);
      }
    }
  };

  const handleGradePractical = async () => {
    if (!practicalText.trim()) {
      onToast('Write your answer before submitting.');
      return;
    }
    setGradingPractical(true);
    try {
      const res = await fetch('/api/ai/evaluate-practical', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: subject.name,
          taskTitle: lesson.practicalTask.title,
          taskPrompt: lesson.practicalTask.prompt,
          studentAnswer: practicalText,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not evaluate answer.');
      setPracticalResult(data as PracticalEvaluationResult);
      onUpdateSkillScore(lesson, 'practical', Number(data.score) || 0);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Grading failed.');
    } finally {
      setGradingPractical(false);
    }
  };

  const sectionsList = lesson.sections || [];
  const activitiesList = lesson.activities || [];
  const workbookList = lesson.workbookActivities || [];
  const hasBookPdfs = Boolean(lesson.pbPdfUrl || lesson.wbPdfUrl);
  const pbPageCount = lesson.pbPageRange ? lesson.pbPageRange[1] - lesson.pbPageRange[0] + 1 : 0;
  const wbPageCount = lesson.wbPageRange ? lesson.wbPageRange[1] - lesson.wbPageRange[0] + 1 : 0;
  const totalBookPages = pbPageCount + wbPageCount;

  const tabs: { id: LessonTab; label: string }[] = [
    { id: 'notes', label: `Notes (${lesson.notes.length + sectionsList.length})` },
    ...(totalBookPages > 0
      ? [{ id: 'pages' as LessonTab, label: `Book Pages (${totalBookPages})` }]
      : []),
    { id: 'interactive', label: 'Write & Fill' },
    ...(activitiesList.length > 0
      ? [{ id: 'activities' as LessonTab, label: workbookList.length > 0 ? `PB (${activitiesList.length})` : `Activities (${activitiesList.length})` }]
      : []),
    ...(workbookList.length > 0
      ? [{ id: 'workbook' as LessonTab, label: `Workbook (${workbookList.length})` }]
      : []),
    { id: 'examples', label: `Examples & HW` },
    { id: 'mcq', label: `MCQ (${mcqs.length})` },
    { id: 'practical', label: 'Practical' },
    { id: 'speaking', label: 'Speak & Read' },
    ...(lesson.subjectId === 'maths'
      ? [{ id: 'maths-practice' as LessonTab, label: '🔢 ගණන් පුහුණුව' }]
      : []),
    ...(lesson.subjectId === 'english'
      ? [{ id: 'english-focus' as LessonTab, label: '🎤 Spoken · Elocution · Writing' }]
      : []),
    ...(pdfUrl || hasBookPdfs ? [{ id: 'pdf' as LessonTab, label: hasBookPdfs ? 'PDF Links' : 'Original PDF' }] : []),
  ];

  const pbFullUrl = lesson.pbPdfUrl
    ? `${lesson.pbPdfUrl}${lesson.pbPdfPage ? `#page=${lesson.pbPdfPage}` : ''}`
    : null;
  const wbFullUrl = lesson.wbPdfUrl
    ? `${lesson.wbPdfUrl}${lesson.wbPdfPage ? `#page=${lesson.wbPdfPage}` : ''}`
    : null;

  return (
    <div className="hs-lesson space-y-6 pb-8">
      {/* Back + Title */}
      <div className="hs-lesson-header flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer min-h-[36px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to {subject.name}</span>
          </button>
          <p className="text-xs text-slate-500">
            {subject.name} <span aria-hidden="true">·</span> {lesson.term} <span aria-hidden="true">·</span> Unit {lesson.unitNumber}
            {lesson.pageRange ? ` · ${lesson.pageRange}` : ''}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">{lesson.title}</h1>
          <p className="text-sm text-slate-600 sinhala-text">{lesson.titleSi}</p>
          {hasBookPdfs && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs font-semibold">
              {pbFullUrl && (
                <a
                  href={pbFullUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Open {lesson.pbBookLabel || 'PB'}{lesson.pbPdfPage ? ` p. ${lesson.pbPdfPage}` : ''}</span>
                </a>
              )}
              {wbFullUrl && (
                <a
                  href={wbFullUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Open WB{lesson.wbPdfPage ? ` p. ${lesson.wbPdfPage}` : ''}</span>
                </a>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <VoiceButton
            text={isEnglishLesson ? `${lesson.title}. ${lesson.overviewSi} ${lesson.overview}` : `${lesson.titleSi || lesson.title}. ${lesson.overviewSi}`}
            label={isEnglishLesson ? 'Listen to Lesson Intro' : 'පාඩම අහන්න'}
            language={voiceLang}
            speed={voiceSpeed}
            variant="primary"
            onError={onToast}
          />
          {onOpenTeacher && (
            <button
              type="button"
              onClick={onOpenTeacher}
              className="inline-flex items-center justify-center gap-2 min-h-[40px] px-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 hover:bg-blue-50 hover:border-blue-300 hover:text-[#1D4ED8] text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>Ask AI Sensei</span>
            </button>
          )}
        </div>
      </div>

      {/* Textbook Image Viewer */}
      {gallery.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden">
          <div className="relative max-h-[380px] bg-white flex items-center justify-center overflow-hidden">
            <img
              src={gallery[activeImageIdx]}
              alt={`${lesson.title} textbook illustration ${activeImageIdx + 1}`}
              referrerPolicy="no-referrer"
              className="w-full max-h-[380px] object-contain object-top"
            />
          </div>
          {gallery.length > 1 && (
            <div className="p-3 flex items-center gap-2 overflow-x-auto border-t border-slate-100">
              {gallery.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImageIdx(i)}
                  className={`w-16 h-12 rounded-lg overflow-hidden border-2 cursor-pointer shrink-0 ${
                    i === activeImageIdx ? 'border-[#1D4ED8]' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={src} alt={`Page ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Horizontal Lesson Tab Bar */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto no-scrollbar">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 min-h-[42px] rounded-lg text-sm font-medium transition whitespace-nowrap shrink-0 cursor-pointer ${
              tab === t.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: STUDY NOTES & VOCABULARY */}
      {tab === 'notes' && (
        <div className="space-y-6">
          <TeacherAudioPanel lesson={lesson} voiceSpeed={voiceSpeed} onToast={onToast} />
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900">Lesson Overview</h2>
              <VoiceButton
                text={isEnglishLesson ? `${lesson.overviewSi} ${lesson.overview}` : lesson.overviewSi}
                label={isEnglishLesson ? 'Listen' : 'අහන්න'}
                language={voiceLang}
                speed={voiceSpeed}
                onError={onToast}
              />
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{lesson.overview}</p>
            <p className="text-sm text-slate-800 sinhala-text pt-1">{lesson.overviewSi}</p>
          </div>

          <div className="space-y-4">
            {sectionsList.map((sec, idx) => (
              <div key={`sec-${idx}`} className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#1D4ED8] uppercase tracking-wide">
                      {sec.type}{sec.pageRef ? ` · ${sec.pageRef}` : ''}
                    </p>
                    <h3 className="mt-0.5 text-base font-bold text-slate-900">{sec.title}</h3>
                  </div>
                  <VoiceButton
                    text={isEnglishLesson ? `${sec.title}. ${sec.explanationSi} ${sec.contentEn}` : sec.explanationSi}
                    label={isEnglishLesson ? 'Explain' : 'සිංහලෙන් අහන්න'}
                    language={voiceLang}
                    speed={voiceSpeed}
                    onError={onToast}
                  />
                </div>
                <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line bg-slate-50/70 rounded-xl p-4 border border-slate-100">
                  {sec.contentEn}
                </p>
                <p className="text-sm text-slate-800 sinhala-text">{sec.explanationSi}</p>
              </div>
            ))}

            {lesson.notes.map((note, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    {note.pageRef && (
                      <p className="text-xs text-slate-400 font-mono mb-0.5">{note.pageRef}</p>
                    )}
                    <h3 className="text-base font-bold text-slate-900">
                      {String(idx + 1).padStart(2, '0')}. {note.heading}
                    </h3>
                  </div>
                  <VoiceButton
                    text={isEnglishLesson ? `${note.heading}. ${note.contentSi} ${note.contentEn}` : note.contentSi}
                    label={isEnglishLesson ? 'Explain' : 'සිංහලෙන් අහන්න'}
                    language={voiceLang}
                    speed={voiceSpeed}
                    onError={onToast}
                  />
                </div>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{note.contentEn}</p>
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-4">
                  <p className="text-xs font-semibold text-[#1D4ED8] mb-1">Sinhala + English Explanation</p>
                  <p className="text-sm text-slate-800 sinhala-text">{note.contentSi}</p>
                </div>
                <LessonNoteImages lessonId={lesson.id} noteIndex={idx} />
              </div>
            ))}
          </div>

          {/* Key Vocabulary */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Key Vocabulary & Terms ({lesson.vocabulary.length})
            </h2>
            <div className="divide-y divide-slate-100">
              {lesson.vocabulary.map((v, idx) => (
                <div key={idx} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">
                      {v.word} <span className="font-normal text-slate-400 mx-1">—</span>
                      <span className="sinhala-text font-medium text-slate-700">{v.meaningSi}</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{v.example}</p>
                  </div>
                  <VoiceButton
                    text={isEnglishLesson ? `${v.word}. තේරුම තමයි, ${v.meaningSi}. Example: ${v.example}` : `${v.word}. තේරුම තමයි, ${v.meaningSi}.`}
                    language={voiceLang}
                    variant="icon"
                    speed={voiceSpeed}
                    onError={onToast}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: COMPLETE TEXTBOOK ACTIVITIES & EXERCISES */}
      {tab === 'activities' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Textbook Activities ({activitiesList.length})
              </h2>
              <p className="text-xs text-slate-500 sinhala-text">
                PDF එකේ තියෙන සියලුම Activities සහ Exercises මෙතැන තියෙනවා — කරලා ඉවර වුණාම Tick කරන්න!
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums font-semibold text-emerald-700">
              Done {Object.values(doneActivities).filter(Boolean).length} / {activitiesList.length}
            </span>
          </div>

          {activitiesList.map((act, idx) => {
            const done = !!doneActivities[idx];
            const showAns = !!shownActivityAns[idx];
            return (
              <div key={idx} className={`bg-white rounded-2xl border p-6 space-y-4 transition ${done ? 'border-emerald-300 bg-emerald-50/20' : 'border-slate-200/90'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-[#1D4ED8] font-semibold">
                      {act.activityNumber}{act.pageRef ? ` · ${act.pageRef}` : ''}
                    </p>
                    <h3 className="mt-0.5 text-base font-bold text-slate-900">{act.title}</h3>
                    <p className="mt-1 text-sm text-slate-700">{act.instruction}</p>
                  </div>
                  <button
                    onClick={() => setDoneActivities((p) => ({ ...p, [idx]: !done }))}
                    className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold border transition cursor-pointer shrink-0 ${
                      done
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {done ? 'Completed' : 'Mark Done'}
                  </button>
                </div>

                {act.items && act.items.length > 0 && (
                  <ul className="space-y-1.5 bg-slate-50 rounded-xl p-4 border border-slate-100 text-sm text-slate-800">
                    {act.items.map((item, ii) => (
                      <li key={ii} className="leading-relaxed">{item}</li>
                    ))}
                  </ul>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-600 sinhala-text">
                    <strong>Hint:</strong> {act.hintSi}
                  </p>
                  <VoiceButton
                    text={isEnglishLesson ? `${act.title}. ${act.instruction}. ${act.hintSi}` : act.hintSi}
                    label={isEnglishLesson ? 'Read Task' : 'කාර්යය අහන්න'}
                    language={voiceLang}
                    speed={voiceSpeed}
                    onError={onToast}
                  />
                </div>

                <ParentAnswerGate label="Model answer එක දෙමාපියන්ට පමණයි">
                  <button
                    onClick={() => setShownActivityAns((p) => ({ ...p, [idx]: !showAns }))}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer min-h-[44px]"
                  >
                    {showAns ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showAns ? 'Hide Model Answer' : 'Show Model Answer (Parent)'}</span>
                  </button>
                  {showAns && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-950 whitespace-pre-line">
                      {act.modelAnswer}
                    </div>
                  )}
                </ParentAnswerGate>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB: INTERACTIVE WRITE & FILL */}
      {tab === 'interactive' && (
        <InteractivePracticeTab
          lesson={lesson}
          voiceSpeed={voiceSpeed}
          onRecordAnswer={onRecordAnswer}
          onToast={onToast}
        />
      )}

      {/* TAB: WORKBOOK ACTIVITIES */}
      {tab === 'workbook' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Workbook Activities ({workbookList.length})
              </h2>
              <p className="text-xs text-slate-500 sinhala-text">
                Official Grade 8 English Workbook එකේ තියෙන සියලුම activities මෙතැන තියෙනවා!
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums font-semibold text-emerald-700">
              Done {Object.values(doneWbActivities).filter(Boolean).length} / {workbookList.length}
            </span>
          </div>

          {workbookList.map((act, idx) => {
            const done = !!doneWbActivities[idx];
            const showAns = !!shownWbAns[idx];
            return (
              <div
                key={idx}
                className={`bg-white rounded-2xl border p-6 space-y-4 transition ${
                  done ? 'border-emerald-300 bg-emerald-50/20' : 'border-slate-200/90'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-[#1D4ED8] font-semibold">
                      {act.activityNumber}{act.pageRef ? ` · ${act.pageRef}` : ''}
                    </p>
                    <h3 className="mt-0.5 text-base font-bold text-slate-900">{act.title}</h3>
                    <p className="mt-1 text-sm text-slate-700">{act.instruction}</p>
                  </div>
                  <button
                    onClick={() => setDoneWbActivities((p) => ({ ...p, [idx]: !done }))}
                    className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold border transition cursor-pointer shrink-0 ${
                      done
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {done ? 'Completed' : 'Mark Done'}
                  </button>
                </div>

                {act.items && act.items.length > 0 && (
                  <ul className="space-y-1.5 bg-slate-50 rounded-xl p-4 border border-slate-100 text-sm text-slate-800">
                    {act.items.map((item, ii) => (
                      <li key={ii} className="leading-relaxed">{item}</li>
                    ))}
                  </ul>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-600 sinhala-text">
                    <strong>Hint:</strong> {act.hintSi}
                  </p>
                  <VoiceButton
                    text={isEnglishLesson ? `${act.title}. ${act.instruction}. ${act.hintSi}` : act.hintSi}
                    label={isEnglishLesson ? 'Read Task' : 'කාර්යය අහන්න'}
                    language={voiceLang}
                    speed={voiceSpeed}
                    onError={onToast}
                  />
                </div>

                <ParentAnswerGate label="Model answer එක දෙමාපියන්ට පමණයි">
                  <button
                    onClick={() => setShownWbAns((p) => ({ ...p, [idx]: !showAns }))}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer min-h-[44px]"
                  >
                    {showAns ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showAns ? 'Hide Model Answer' : 'Show Model Answer (Parent)'}</span>
                  </button>
                  {showAns && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-950 whitespace-pre-line">
                      {act.modelAnswer}
                    </div>
                  )}
                </ParentAnswerGate>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB: OFFICIAL RENDERED TEXTBOOK & WORKBOOK PAGES (100% ZERO LOST IMAGES!) */}
      {tab === 'pages' && totalBookPages > 0 && (
        <TextbookPagesGallery
          unitNumber={lesson.unitNumber}
          pbPageRange={lesson.pbPageRange}
          wbPageRange={lesson.wbPageRange}
          pbPdfUrl={lesson.pbPdfUrl}
          pbPdfPage={lesson.pbPdfPage}
          wbPdfUrl={lesson.wbPdfUrl}
          wbPdfPage={lesson.wbPdfPage}
          pbFolder={lesson.pbFolder}
          pbBookLabel={lesson.pbBookLabel}
          wbFolder={lesson.wbFolder}
          wbBookLabel={lesson.wbBookLabel}
        />
      )}

      {/* TAB: ORIGINAL & OFFICIAL TEXTBOOK PDFs */}
      {tab === 'pdf' && (pdfUrl || hasBookPdfs) && (
        <div className="space-y-4">
          {hasBookPdfs ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {pbFullUrl && (
                  <a
                    href={pbFullUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-white rounded-2xl border border-slate-200/90 hover:border-[#1D4ED8] p-5 flex items-center justify-between gap-4 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900">{lesson.pbBookLabel || 'Pupil’s Book'} (Official PDF)</p>
                        <p className="text-xs text-slate-500">
                          Unit {lesson.unitNumber}{lesson.pbPdfPage ? ` · Starts at PDF p. ${lesson.pbPdfPage}` : ''}
                        </p>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                  </a>
                )}

                {wbFullUrl && (
                  <a
                    href={wbFullUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-white rounded-2xl border border-slate-200/90 hover:border-[#1D4ED8] p-5 flex items-center justify-between gap-4 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900">Workbook (Official PDF)</p>
                        <p className="text-xs text-slate-500">
                          Unit {lesson.unitNumber}{lesson.wbPdfPage ? ` · Starts at PDF p. ${lesson.wbPdfPage}` : ''}
                        </p>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-emerald-700 shrink-0" />
                  </a>
                )}
              </div>

              <p className="text-xs text-slate-500 md:hidden sinhala-text">
                Android දුරකථනයේ PDF පිටු සියල්ල පහසුවෙන් බැලීමට ඉහත button එක tap කරන්න.
              </p>

              {/* Desktop Inline Preview */}
              <div className="hidden md:block bg-white rounded-3xl border border-slate-200/90 overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                    {pbFullUrl && (
                      <button
                        type="button"
                        onClick={() => setActiveBookPdf('pb')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                          activeBookPdf === 'pb' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                        }`}
                      >
                        {lesson.pbBookLabel || 'Pupil’s Book'}
                      </button>
                    )}
                    {wbFullUrl && (
                      <button
                        type="button"
                        onClick={() => setActiveBookPdf('wb')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                          activeBookPdf === 'wb' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                        }`}
                      >
                        Workbook
                      </button>
                    )}
                  </div>
                  <a
                    href={(activeBookPdf === 'pb' ? pbFullUrl : wbFullUrl) || pbFullUrl || wbFullUrl || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
                  >
                    Open Fullscreen
                  </a>
                </div>
                <iframe
                  key={activeBookPdf}
                  src={(activeBookPdf === 'pb' ? pbFullUrl : wbFullUrl) || pbFullUrl || wbFullUrl || ''}
                  title={`${lesson.title} ${activeBookPdf === 'pb' ? (lesson.pbBookLabel || 'Pupil Book') : 'Workbook'}`}
                  className="w-full h-[680px] bg-slate-100"
                />
              </div>
            </>
          ) : (
            pdfUrl && (
              <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden space-y-0">
                <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                    <span className="text-sm font-semibold text-slate-900 truncate">
                      {lesson.fileName || 'Original Textbook PDF'}
                    </span>
                  </div>
                  <a
                    href={pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
                  >
                    Open Fullscreen
                  </a>
                </div>
                <iframe
                  src={pdfUrl}
                  title={lesson.title}
                  className="w-full h-[680px] bg-slate-100"
                />
              </div>
            )
          )}
        </div>
      )}

      {/* TAB: WORKED EXAMPLES & HOMEWORK (UNLIMITED GENERATOR) */}
      {tab === 'examples' && (
        <div className="space-y-8">
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Worked Examples ({examples.length})</h2>
                <p className="text-xs text-slate-500">Generate unlimited fresh examples anytime.</p>
              </div>
              <button
                onClick={() => handleGenerateMore('examples')}
                disabled={generating === 'examples'}
                className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] disabled:opacity-50 cursor-pointer"
              >
                {generating === 'examples' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                <span>More Examples</span>
              </button>
            </div>

            {examples.map((ex, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-bold text-slate-900">{ex.title}</h3>
                  <VoiceButton
                    text={parentUnlocked ? `${ex.problem}. ${ex.explanationSi}` : ex.problem}
                    label={isEnglishLesson ? 'Listen' : 'අහන්න'}
                    language={voiceLang}
                    speed={voiceSpeed}
                    onError={onToast}
                  />
                </div>
                <p className="text-sm font-medium text-slate-900 bg-slate-50 rounded-xl p-4">{ex.problem}</p>
                {(() => {
                  const steps = ex.solutionSteps.split(/\n|(?<=\.)\s+(?=[A-Z\u0D80-\u0DFF0-9])/).map((s) => s.trim()).filter(Boolean);
                  const visible = parentUnlocked ? (shownSteps[i] ?? steps.length) : 0;
                  return (
                    <div className="space-y-2">
                      {steps.slice(0, visible).map((step, si) => (
                        <p key={si} className="text-sm text-slate-700 sinhala-text">
                          <span className="font-black text-[#1D4ED8]">පියවර {si + 1}:</span> {step}
                        </p>
                      ))}
                      {visible < steps.length && (
                        <ParentAnswerGate label="විසඳුමේ පියවර දෙමාපියන්ට පමණයි">
                          <button
                            type="button"
                            onClick={() => setShownSteps((prev) => ({ ...prev, [i]: visible + 1 }))}
                            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-blue-50 text-[#1D4ED8] text-xs font-black cursor-pointer"
                          >
                            <Eye className="h-4 w-4" /> ඊළඟ පියවර බලන්න ({visible}/{steps.length})
                          </button>
                        </ParentAnswerGate>
                      )}
                      {visible >= steps.length && steps.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setShownSteps((prev) => ({ ...prev, [i]: 0 }))}
                          className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          <EyeOff className="h-3.5 w-3.5" /> පියවර සඟවන්න
                        </button>
                      )}
                    </div>
                  );
                })()}
                {parentUnlocked && (
                  <p className="text-sm text-slate-800 sinhala-text pt-2 border-t border-slate-100">{ex.explanationSi}</p>
                )}
              </div>
            ))}
          </section>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Homework Sheet ({homework.length})</h2>
                <p className="text-xs text-slate-500">Adaptive homework built around Sachee’s progress.</p>
              </div>
              <button
                onClick={() => handleGenerateMore('homework')}
                disabled={generating === 'homework'}
                className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
              >
                {generating === 'homework' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                <span>More Homework</span>
              </button>
            </div>

            {homework.map((hw, i) => {
              const revealed = !!shownAnswers[i];
              return (
                <div key={i} className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs font-medium text-slate-500 pt-2">Homework {i + 1}</p>
                    <VoiceButton
                      text={isEnglishLesson ? `${hw.task}. Hint: ${hw.hintSi}${parentUnlocked && revealed ? `. Answer: ${hw.modelAnswer}` : ''}` : `ගෙදර වැඩ. ඉඟිය: ${hw.hintSi}${parentUnlocked && revealed ? `. උත්තරය: ${hw.modelAnswer}` : ''}`}
                      label={isEnglishLesson ? `Listen to homework ${i + 1}` : `ගෙදර වැඩ ${i + 1} අහන්න`}
                      language={voiceLang}
                      speed={voiceSpeed}
                      variant="icon"
                      onError={onToast}
                    />
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{hw.task}</p>
                  <p className="text-xs text-slate-600 sinhala-text">Hint: {hw.hintSi}</p>
                  <ParentAnswerGate label="ගෙදර වැඩ උත්තරය දෙමාපියන්ට පමණයි">
                    <button
                      onClick={() => setShownAnswers((prev) => ({ ...prev, [i]: !revealed }))}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer min-h-[44px]"
                    >
                      {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{revealed ? 'Hide Model Answer' : 'Show Model Answer (Parent)'}</span>
                    </button>
                    {revealed && (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900 whitespace-pre-line">
                        {hw.modelAnswer}
                      </div>
                    )}
                  </ParentAnswerGate>
                </div>
              );
            })}
          </section>
        </div>
      )}

      {/* TAB: ADAPTIVE MCQ QUIZ */}
      {tab === 'mcq' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600 font-mono tabular-nums">
              Question {Math.min(mcqIdx + 1, mcqs.length)} of {mcqs.length} · Score {quizCorrect}/{quizAnswered}
            </p>
            <button
              onClick={() => handleGenerateMore('mcq')}
              disabled={generating === 'mcq'}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 rounded-xl bg-slate-100 text-slate-800 hover:bg-blue-50 hover:text-[#1D4ED8] text-xs font-semibold cursor-pointer"
            >
              {generating === 'mcq' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              <span>Generate More MCQs</span>
            </button>
          </div>

          {currentMcq && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">{currentMcq.topic}</p>
                  <h2 className="mt-2 text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                    {currentMcq.question}
                  </h2>
                </div>
                <VoiceButton
                  text={isEnglishLesson ? `${currentMcq.question}. Options: ${currentMcq.options.join(', ')}` : `${currentMcq.question}. උත්තර: ${currentMcq.options.join(', ')}`}
                  label={isEnglishLesson ? 'Read question aloud' : 'ප්‍රශ්නය අහන්න'}
                  language={voiceLang}
                  speed={voiceSpeed}
                  variant="icon"
                  onError={onToast}
                />
              </div>

              <div className="space-y-3">
                {currentMcq.options.map((opt, idx) => {
                  const isPicked = selectedOpt === idx;
                  const isAnswer = idx === currentMcq.correctIndex;
                  let style = 'border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/40 text-slate-900';

                  if (selectedOpt !== null) {
                    if (parentUnlocked && isAnswer) style = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                    else if (isPicked && isAnswer) style = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                    else if (isPicked && !isAnswer) style = 'border-rose-400 bg-rose-50 text-rose-950';
                    else style = 'border-slate-200 bg-slate-50 text-slate-400';
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(idx)}
                      disabled={selectedOpt !== null}
                      className={`w-full text-left flex items-center justify-between gap-3 p-4 min-h-[54px] rounded-2xl border transition cursor-pointer ${style}`}
                    >
                      <span className="text-sm font-medium">{opt}</span>
                      {selectedOpt !== null && isAnswer && (parentUnlocked || isPicked) && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                      {selectedOpt !== null && isPicked && !isAnswer && <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-bold text-slate-900">
                      {selectedOpt === currentMcq.correctIndex
                        ? 'Correct! Super work, Sachee!'
                        : "Don't worry — let's re-learn this together!"}
                    </p>
                    {parentUnlocked && (
                      <VoiceButton
                        text={tutorHelp?.voiceScript || currentMcq.explanationSi}
                        label={isEnglishLesson ? 'Explain with Voice' : 'හඬින් අහන්න'}
                        language={voiceLang}
                        speed={voiceSpeed}
                        onError={onToast}
                      />
                    )}
                  </div>

                  {parentUnlocked ? (
                    <p className="text-sm text-slate-800 sinhala-text">
                      {tutorHelp ? tutorHelp.explanationSi : currentMcq.explanationSi}
                    </p>
                  ) : (
                    <ParentAnswerGate label="හරි උත්තරය සහ පැහැදිලි කිරීම දෙමාපියන්ට පමණයි" />
                  )}

                  {loadingTutor && (
                    <p className="inline-flex items-center gap-2 text-xs text-slate-500">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1D4ED8]" />
                      <span>Preparing extra Sinhala explanation and memory trick...</span>
                    </p>
                  )}

                  {parentUnlocked && tutorHelp && (
                    <div className="pt-3 border-t border-slate-200 space-y-2 text-xs text-slate-700">
                      <p className="sinhala-text"><strong>Memory Trick:</strong> {tutorHelp.memoryTrick}</p>
                      <p><strong>Fresh Example:</strong> {tutorHelp.extraExample}</p>
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => {
                        setSelectedOpt(null);
                        setTutorHelp(null);
                        if (mcqIdx + 1 < mcqs.length) setMcqIdx((i) => i + 1);
                        else handleGenerateMore('mcq').then(() => setMcqIdx((i) => i + 1));
                      }}
                      className="min-h-[44px] px-5 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] cursor-pointer"
                    >
                      {mcqIdx + 1 < mcqs.length ? 'Next Question' : 'Generate Next Question'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB: PRACTICAL EVALUATION */}
      {tab === 'practical' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Hands-On Evaluation</p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">{lesson.practicalTask.title}</h2>
            </div>
            <VoiceButton
              text={isEnglishLesson ? `${lesson.practicalTask.prompt}. ${lesson.practicalTask.instructionSi}` : lesson.practicalTask.instructionSi}
              label={isEnglishLesson ? 'Hear Instructions' : 'උපදෙස් අහන්න'}
              language={voiceLang}
              speed={voiceSpeed}
              onError={onToast}
            />
          </div>

          <p className="text-sm font-medium text-slate-900 bg-slate-50 p-4 rounded-xl">
            {lesson.practicalTask.prompt}
          </p>
          <p className="text-sm text-slate-700 sinhala-text">{lesson.practicalTask.instructionSi}</p>

          {lesson.practicalTask.checklist && (
            <div className="text-xs text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
              {lesson.practicalTask.checklist.map((c, i) => (
                <span key={i}>• {c}</span>
              ))}
            </div>
          )}

          <textarea
            rows={6}
            value={practicalText}
            onChange={(e) => setPracticalText(e.target.value)}
            placeholder="Write your answer here..."
            className="w-full rounded-2xl border border-slate-300 p-4 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
          />

          <button
            onClick={handleGradePractical}
            disabled={gradingPractical}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] disabled:opacity-50 cursor-pointer"
          >
            {gradingPractical ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Grading Answer...</span>
              </>
            ) : (
              <span>Submit & Evaluate</span>
            )}
          </button>

          {practicalResult && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                  Score: {practicalResult.score}%
                </p>
                <VoiceButton
                  text={practicalResult.voiceScript || practicalResult.correctionsSi}
                  label={isEnglishLesson ? 'Listen to Feedback' : 'ප්‍රතිචාරය අහන්න'}
                  language={voiceLang}
                  speed={voiceSpeed}
                  onError={onToast}
                />
              </div>
              <p className="text-sm text-slate-700"><strong>Well done:</strong> {practicalResult.strengths}</p>
              <p className="text-sm text-slate-800 sinhala-text"><strong>How to improve:</strong> {practicalResult.correctionsSi}</p>
              <div className="pt-2 border-t border-slate-200">
                <ParentAnswerGate label="Model answer එක දෙමාපියන්ට පමණයි">
                  <p className="text-xs font-semibold text-slate-500 mb-1">Model Answer</p>
                  <p className="text-sm text-slate-900 whitespace-pre-line">{practicalResult.modelAnswer}</p>
                </ParentAnswerGate>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: MATHS HEAVY PRACTICE */}
      {tab === 'maths-practice' && lesson.subjectId === 'maths' && (
        <MathsPracticeTab lesson={lesson} voiceSpeed={voiceSpeed} onToast={onToast} />
      )}

      {/* TAB: ENGLISH SPOKEN / ELOCUTION / WRITING FOCUS */}
      {tab === 'english-focus' && lesson.subjectId === 'english' && (
        <EnglishFocusTab
          lesson={lesson}
          voiceSpeed={voiceSpeed}
          onEvaluated={(mode, score) => onUpdateSkillScore(lesson, mode, score)}
          onToast={onToast}
        />
      )}

      {/* TAB: SPEAKING & READING */}
      {tab === 'speaking' && (
        <SpeakingEvaluator
          subjectName={subject.name}
          readingPassage={lesson.readingPassage}
          speakingPrompt={lesson.speakingPrompt}
          voiceSpeed={voiceSpeed}
          onEvaluated={(mode, score) => onUpdateSkillScore(lesson, mode, score)}
          onToast={onToast}
        />
      )}
    </div>
  );
};
