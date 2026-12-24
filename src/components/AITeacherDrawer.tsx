import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  CornerDownRight,
  FileText,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  ListChecks,
  Loader2,
  RotateCcw,
  Send,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { SUBJECTS } from '../data/syllabus';
import { LessonData, TeacherMessage, WeakTopic } from '../types';
import { VoiceButton } from './VoiceButton';

interface AITeacherDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  studentName: string;
  activeLesson: LessonData | null;
  weakTopics: WeakTopic[];
  voiceSpeed: number;
  onToast: (msg: string) => void;
}

interface QuickAction {
  title: string;
  subtitle: string;
  prompt: string;
  icon: React.ComponentType<{ className?: string }>;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    title: 'Simple Sinhala Explain',
    subtitle: 'සරලව සිංහලෙන් පැහැදිලි කරන්න',
    prompt: 'Explain this lesson simply in natural Sinhala and English mix.',
    icon: BookOpen,
  },
  {
    title: 'More Examples',
    subtitle: 'Extra textbook-style examples',
    prompt: 'Give me 5 clear extra examples related to this lesson with Sinhala meanings.',
    icon: ListChecks,
  },
  {
    title: 'Quiz Me (MCQs)',
    subtitle: '3 practice questions with hints',
    prompt: 'Quiz me with 3 Grade 8 textbook-style MCQ questions from this unit.',
    icon: HelpCircle,
  },
  {
    title: 'Fix Weak Areas',
    subtitle: 'Help with tricky spots',
    prompt: 'Help me step-by-step with my weak spots and common exam mistakes in this unit.',
    icon: Target,
  },
  {
    title: 'Exam Memory Trick',
    subtitle: 'Fast ways to remember',
    prompt: 'Give me short memory tricks to remember the key words and facts in this unit.',
    icon: Lightbulb,
  },
  {
    title: 'Textbook Summary',
    subtitle: 'Key points & definitions',
    prompt: 'Summarize the most important textbook definitions, points, and activities from this unit.',
    icon: FileText,
  },
];

const SUBJECT_BADGE_STYLES: Record<string, string> = {
  english: 'bg-blue-50 text-[#1D4ED8] border-blue-200/80',
  science: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  maths: 'bg-amber-50 text-amber-700 border-amber-200/80',
  history: 'bg-orange-50 text-orange-700 border-orange-200/80',
  sinhala: 'bg-stone-100 text-stone-700 border-stone-200/80',
  geography: 'bg-cyan-50 text-cyan-700 border-cyan-200/80',
  ict: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  civic: 'bg-teal-50 text-teal-700 border-teal-200/80',
  health: 'bg-rose-50 text-rose-700 border-rose-200/80',
};

const renderInlineTokens = (line: string, keyPrefix: string): React.ReactNode[] => {
  const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <span
          key={`${keyPrefix}-c-${idx}`}
          className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-mono text-[13px]"
        >
          {token.slice(1, -1)}
        </span>
      );
    }
    return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{token}</React.Fragment>;
  });
};

const FormattedSenseiText: React.FC<{ text: string }> = ({ text }) => {
  const rawLines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let listType: 'ul' | 'ol' | null = null;

  const flushList = (keyIdx: number) => {
    if (!listType || listItems.length === 0) return;
    const Tag = listType;
    blocks.push(
      <Tag
        key={`list-${keyIdx}`}
        className={
          listType === 'ol'
            ? 'list-decimal pl-5 space-y-1.5 text-sm text-slate-800 sinhala-text leading-[1.75]'
            : 'list-disc pl-5 space-y-1.5 text-sm text-slate-800 sinhala-text leading-[1.75]'
        }
      >
        {listItems.map((item, i) => (
          <li key={`li-${keyIdx}-${i}`}>{renderInlineTokens(item, `li-${keyIdx}-${i}`)}</li>
        ))}
      </Tag>
    );
    listItems = [];
    listType = null;
  };

  rawLines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushList(idx);
      return;
    }

    const bulletMatch = trimmed.match(/^[-•*]\s+(.+)$/);
    if (bulletMatch) {
      if (listType !== 'ul') {
        flushList(idx);
        listType = 'ul';
      }
      listItems.push(bulletMatch[1]);
      return;
    }

    const numMatch = trimmed.match(/^\d+[.)]\s+(.+)$/);
    if (numMatch) {
      if (listType !== 'ol') {
        flushList(idx);
        listType = 'ol';
      }
      listItems.push(numMatch[1]);
      return;
    }

    flushList(idx);

    const headingMatch = trimmed.match(/^#{1,3}\s+(.+)$/);
    if (headingMatch) {
      blocks.push(
        <h4
          key={`h-${idx}`}
          className="text-sm font-bold text-slate-900 sinhala-text leading-[1.6] pt-1"
        >
          {renderInlineTokens(headingMatch[1], `h-${idx}`)}
        </h4>
      );
      return;
    }

    blocks.push(
      <p key={`p-${idx}`} className="text-sm text-slate-800 sinhala-text leading-[1.75]">
        {renderInlineTokens(trimmed, `p-${idx}`)}
      </p>
    );
  });

  flushList(rawLines.length);

  return <div className="space-y-2.5">{blocks}</div>;
};

export const AITeacherDrawer: React.FC<AITeacherDrawerProps> = ({
  isOpen,
  onClose,
  studentName,
  activeLesson,
  weakTopics,
  voiceSpeed,
  onToast,
}) => {
  const [messages, setMessages] = useState<TeacherMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastPrompt, setLastPrompt] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages, loading, errorMsg]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [input]);

  if (!isOpen) return null;

  const activeWeakTopicNames = weakTopics
    .filter((w) => !w.resolved)
    .map((w) => w.topicTitle)
    .slice(0, 6);

  const activeSubjectObj = activeLesson
    ? SUBJECTS.find((s) => s.id === activeLesson.subjectId)
    : undefined;
  const activeSubjectName = activeSubjectObj?.name || 'Grade 8';
  const badgeStyle = activeLesson
    ? SUBJECT_BADGE_STYLES[activeLesson.subjectId] || SUBJECT_BADGE_STYLES.english
    : SUBJECT_BADGE_STYLES.english;

  const unitSubtitle = activeLesson
    ? `${activeSubjectName} · Unit ${activeLesson.unitNumber} · ${activeLesson.title}`
    : 'Grade 8 Syllabus Mentor';

  const buildUnitContext = (): string => {
    if (!activeLesson) {
      return 'General Grade 8 Sri Lankan School Syllabus (English Units 1–10, Science Part I & II Units 1–15, Mathematics Unit 1).';
    }
    const sampleVocab = activeLesson.vocabulary
      .slice(0, 12)
      .map((v) => `${v.word} (${v.meaningSi})`)
      .join(', ');

    const lines = [
      `Unit ${activeLesson.unitNumber}: ${activeLesson.title} (${activeLesson.titleSi})`,
      `Overview: ${activeLesson.overview}`,
      `Vocabulary bank: ${activeLesson.vocabulary.length} words${sampleVocab ? ` — e.g. ${sampleVocab}` : ''}`,
      `MCQ practice bank: ${activeLesson.mcqs.length} questions`,
      ...activeLesson.notes
        .slice(0, 5)
        .map((n) => `Note - ${n.heading}: ${n.contentEn.slice(0, 220)}`),
      ...(activeLesson.sections || [])
        .slice(0, 4)
        .map((s) => `Section (${s.type}) - ${s.title}`),
    ];
    return lines.join('\n').slice(0, 3800);
  };

  const sendMessage = async (textToSend: string, options?: { isRetry?: boolean }) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    let nextHistory = messages;
    if (!options?.isRetry) {
      const userMsg: TeacherMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
        timestamp: Date.now(),
      };
      nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      setInput('');
    }

    setLastPrompt(trimmed);
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/teacher-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName,
          subject: activeSubjectObj?.name || 'English',
          unitTitle: unitSubtitle,
          unitContext: buildUnitContext(),
          weakTopics: activeWeakTopicNames,
          history: nextHistory.slice(-8).map((m) => ({
            role: m.role,
            text: m.text,
          })),
          message: trimmed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI Sensei could not reply right now.');
      }

      const replyMsg: TeacherMessage = {
        id: `t-${Date.now()}`,
        role: 'teacher',
        text: String(data.reply || ''),
        miniTip: data.miniTip ? String(data.miniTip) : undefined,
        followUpQuestion: data.followUpQuestion ? String(data.followUpQuestion) : undefined,
        voiceScript: data.voiceScript ? String(data.voiceScript) : undefined,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, replyMsg]);
      setLastPrompt(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Connection failed.';
      setErrorMsg(msg);
      onToast(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onToast('Copied to clipboard');
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1800);
    } catch {
      onToast('Could not copy text');
    }
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-stretch lg:justify-end bg-slate-900/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="AI Sensei"
        onClick={(e) => e.stopPropagation()}
        className="w-full lg:max-w-[460px] bg-white rounded-t-3xl lg:rounded-none shadow-2xl flex flex-col max-h-[90dvh] lg:max-h-full lg:h-full border-t lg:border-t-0 lg:border-l border-slate-200 overflow-hidden"
      >
        {/* Mobile drag handle */}
        <div className="lg:hidden pt-2.5 pb-1 flex justify-center bg-white">
          <div className="w-10 h-1 rounded-full bg-slate-300" />
        </div>

        {/* Header */}
        <div className="px-5 py-3.5 bg-white border-b border-slate-200/90 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${badgeStyle}`}
            >
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900 leading-tight truncate">
                AI Sensei
              </h2>
              <p className="text-xs text-slate-500 truncate mt-0.5">{unitSubtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setErrorMsg(null);
                  setLastPrompt(null);
                }}
                aria-label="Clear chat"
                title="Clear chat"
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI Sensei"
              title="Close"
              className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Conversation Area */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4 bg-[#F6F7F9]">
          {messages.length === 0 && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-2">
                <p className="text-base font-bold text-slate-900">
                  Ayubowan, {studentName}!
                </p>
                <p className="text-sm text-slate-700 sinhala-text leading-[1.75]">
                  මම ඔයාගේ AI Sensei.{' '}
                  {activeLesson
                    ? `Unit ${activeLesson.unitNumber} (${activeLesson.title}) ගැන `
                    : 'Grade 8 සියලුම පාඩම් ගැන '}
                  සිංහල + English mix එකෙන් ඕනෑම ප්‍රශ්නයක් අහන්න. Words, definitions, activities, experiments හෝ MCQs එකින් එක පැහැදිලි කරලා දෙන්නම්!
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {QUICK_ACTIONS.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.title}
                      type="button"
                      onClick={() => sendMessage(action.prompt)}
                      className="text-left bg-white rounded-2xl border border-slate-200/90 p-3.5 hover:border-blue-300 hover:bg-blue-50/40 transition flex items-start gap-3 min-h-[68px] cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-xl bg-slate-100 text-[#1D4ED8] flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 leading-snug">
                          {action.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 sinhala-text leading-snug">
                          {action.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'user' ? (
                <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#1D4ED8] text-white px-4 py-3 text-sm sinhala-text leading-[1.65]">
                  {m.text}
                </div>
              ) : (
                <div className="w-full max-w-[95%] bg-white rounded-2xl rounded-bl-sm border border-slate-200/90 p-4 space-y-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <GraduationCap className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    <span>AI Sensei</span>
                  </div>

                  <FormattedSenseiText text={m.text} />

                  {m.miniTip && (
                    <div className="rounded-xl bg-amber-50/80 border border-amber-200/80 px-3.5 py-2.5 flex items-start gap-2.5">
                      <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <p className="text-xs text-amber-950 sinhala-text leading-[1.7]">
                        <strong className="font-semibold">Tip:</strong> {m.miniTip}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
                    <VoiceButton
                      text={m.voiceScript || m.text}
                      label="අහන්න · Listen"
                      language="mixed"
                      speed={voiceSpeed}
                      variant="subtle"
                      onError={onToast}
                    />
                    <button
                      type="button"
                      onClick={() => handleCopy(m.id, m.text)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900 text-xs font-medium transition cursor-pointer"
                    >
                      {copiedId === m.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  {m.followUpQuestion && (
                    <button
                      type="button"
                      onClick={() => sendMessage(m.followUpQuestion!)}
                      className="w-full text-left min-h-[42px] px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/90 hover:border-blue-300 hover:bg-blue-50/50 transition flex items-start gap-2 cursor-pointer"
                    >
                      <CornerDownRight className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0 mt-0.5" />
                      <span className="text-xs font-medium text-[#1D4ED8] sinhala-text leading-snug">
                        Ask next: {m.followUpQuestion}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white rounded-2xl rounded-bl-sm border border-slate-200/90 px-4 py-3 flex items-center gap-2.5 text-xs font-medium text-slate-600">
                <Loader2 className="w-4 h-4 animate-spin text-[#1D4ED8] shrink-0" />
                <span>AI Sensei is preparing your answer...</span>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-rose-900 leading-relaxed flex-1 min-w-[180px]">
                {errorMsg}
              </p>
              {lastPrompt && (
                <button
                  type="button"
                  onClick={() => sendMessage(lastPrompt, { isRetry: true })}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-white border border-rose-200 text-rose-800 hover:bg-rose-100 text-xs font-semibold transition cursor-pointer shrink-0 disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              )}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Multiline Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-3 sm:p-4 bg-white border-t border-slate-200/90 pb-safe"
        >
          <div className="flex items-end gap-2">
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              placeholder="Ask AI Sensei in Sinhala or English..."
              className="flex-1 min-h-[46px] max-h-[120px] px-4 py-3 rounded-2xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 resize-none leading-snug sinhala-text focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="min-w-[46px] min-h-[46px] rounded-2xl bg-[#1D4ED8] text-white flex items-center justify-center hover:bg-[#1E40AF] transition disabled:opacity-45 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
