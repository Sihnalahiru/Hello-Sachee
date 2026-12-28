import React, { useMemo, useState } from 'react';
import { BookOpen, ChevronRight, FileText, Search } from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import { LessonData, LessonProgress, SubjectId, TermLabel } from '../types';
import { VoiceButton } from './VoiceButton';

interface SubjectsViewProps {
  lessons: LessonData[];
  progressMap: Record<string, LessonProgress>;
  voiceSpeed?: number;
  onOpenLesson: (lesson: LessonData) => void;
  onToast?: (msg: string) => void;
}
const visual: Record<string, { emoji: string; tint: string; label: string }> = {
  english: { emoji: '📚', tint: 'from-[#FFE8A8] to-[#FFF4D7]', label: 'Words & stories' },
  science: { emoji: '🧪', tint: 'from-[#CFF1E4] to-[#E9FAF2]', label: 'Discover & explore' },
  maths: { emoji: '🔢', tint: 'from-[#DDE3FF] to-[#F0F1FF]', label: 'Numbers & puzzles' },
  sinhala: { emoji: '🌺', tint: 'from-[#FFDDEB] to-[#FFF0F5]', label: 'Language & culture' },
  history: { emoji: '🏛️', tint: 'from-[#F8DFD0] to-[#FFF1E8]', label: 'Stories from the past' },
  geography: { emoji: '🌍', tint: 'from-[#D6EDFF] to-[#EFF8FF]', label: 'Our amazing world' },
  ict: { emoji: '💻', tint: 'from-[#E8DFFF] to-[#F6F0FF]', label: 'Digital skills' },
  civic: { emoji: '🤝', tint: 'from-[#DFF0D9] to-[#F1F8ED]', label: 'Life together' },
  health: { emoji: '⚽', tint: 'from-[#FFE4CF] to-[#FFF3E9]', label: 'Healthy living' },
  buddhism: { emoji: '🪷', tint: 'from-[#FCE7C3] to-[#FFF5DF]', label: 'Dhamma & values' },
};

export const SubjectsView: React.FC<SubjectsViewProps> = ({ lessons, progressMap, voiceSpeed = 1, onOpenLesson, onToast }) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('english');
  const [termFilter, setTermFilter] = useState<'All' | TermLabel>('All');
  const [search, setSearch] = useState('');
  const [openPdf, setOpenPdf] = useState<string | null>(null);
  const subjectPdfs: Partial<Record<SubjectId, { id: string; label: string; file: string }[]>> = {
    english: [
      { id: 'english-pupil', label: 'Grade 8 English Pupil’s Book', file: 'en_PB_g-8_6ef4b4b2.pdf' },
      { id: 'english-workbook', label: 'Grade 8 English Workbook', file: 'english_WB_g-8_06881848.pdf' },
    ],
    science: [
      { id: 'science-part-1', label: 'Grade 8 Science — Part I', file: 'science_P-I_G8_S_bdcd7f41.pdf' },
      { id: 'science-part-2', label: 'Grade 8 Science — Part II', file: 'science_8_II_S_222179b9.pdf' },
    ],
    buddhism: [{ id: 'buddhism', label: 'Grade 8 Buddhism textbook', file: 'bud g-8.pdf' }],
    civic: [{ id: 'civic', label: 'Grade 8 Civic Education textbook', file: 'civic g-8 S.pdf' }],
    history: [{ id: 'history', label: 'Grade 8 History textbook', file: 'history G-8 S.pdf' }],
    maths: [
      { id: 'maths-part-1', label: 'Grade 8 Mathematics — Part I', file: 'maths g-8 p-I S.pdf' },
      { id: 'maths-part-2', label: 'Grade 8 Mathematics — Part II', file: 'maths g-8 p-II S.pdf' },
    ],
    sinhala: [{ id: 'sinhala', label: 'Grade 8 Sinhala textbook', file: 'sinhala G-8.pdf' }],
    geography: [{ id: 'geography', label: 'Grade 8 Geography textbook', file: 'geo 8 S.pdf' }],
    ict: [
      { id: 'ict-reading', label: 'Grade 8 ICT — Reading Book', file: 'Grade 8 - ICT_CTP.pdf' },
      { id: 'ict-workbook', label: 'Grade 8 ICT — Workbook', file: 'Information Communication_G8 S.pdf' },
    ],
  };
  const activePdfs = subjectPdfs[selectedSubject] || [];
  const pdfUrl = (file: string) => `${import.meta.env.BASE_URL}assets/aistudio/${encodeURIComponent(file)}`;
  const activeSubject = SUBJECTS.find((s) => s.id === selectedSubject) || SUBJECTS[0];
  const filteredLessons = useMemo(() => lessons
    .filter((l) => l.subjectId === selectedSubject)
    .filter((l) => termFilter === 'All' || l.term === termFilter)
    .filter((l) => !search.trim() || `${l.title} ${l.titleSi} ${l.overview}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a.unitNumber - b.unitNumber), [lessons, selectedSubject, termFilter, search]);
  const subjectCount = lessons.filter((l) => l.subjectId === selectedSubject).length;
  const completeCount = lessons.filter((l) => l.subjectId === selectedSubject && progressMap[l.id]?.completed).length;

  return (
    <div className="hs-subjects space-y-6 pb-8">
      <section className="hs-subjects-hero">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex rounded-full bg-white/75 px-3 py-1.5 text-[11px] font-black uppercase tracking-[.15em] text-[#A66C23]">Your study library</span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-black tracking-tight text-[#493A29]">Choose your next adventure</h1>
          <p className="mt-2 text-sm leading-6 text-[#806B4F] sinhala-text">අද ඉගෙන ගන්න කැමති විෂය තෝරන්න. පාඩම්, පොත් පිටු සහ පුහුණුව එකම තැනකින්!</p>
        </div>
        <div className="relative z-10 mt-5 flex flex-wrap items-center gap-3">
          <div className="rounded-2xl bg-white/80 px-4 py-3"><p className="text-[10px] font-extrabold uppercase tracking-wider text-[#A18B6B]">Available lessons</p><p className="text-2xl font-black text-[#604A2D]">{lessons.length}</p></div>
          <div className="rounded-2xl bg-white/80 px-4 py-3"><p className="text-[10px] font-extrabold uppercase tracking-wider text-[#A18B6B]">Completed</p><p className="text-2xl font-black text-[#27805B]">{Object.values(progressMap).filter((p) => p.completed).length}</p></div>
        </div>
        <span className="hs-subjects-deco" aria-hidden="true">✏️</span>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between gap-3"><div><p className="text-[11px] font-black uppercase tracking-[.16em] text-[#D18A28]">Explore the library</p><h2 className="mt-1 text-xl font-black text-[#493F32]">Pick a subject</h2></div><span className="text-xs font-bold text-[#A0917E]">{SUBJECTS.length} subjects</span></div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {SUBJECTS.map((subj) => {
            const style = visual[subj.id] || { emoji: '📘', tint: 'from-[#EEE8DE] to-[#FAF7F0]', label: 'Explore and learn' };
            const active = subj.id === selectedSubject;
            const count = lessons.filter((l) => l.subjectId === subj.id).length;
            return <button key={subj.id} onClick={() => { setSelectedSubject(subj.id); setSearch(''); setOpenPdf(null); }} aria-pressed={active}
              className={`hs-subject-choice bg-gradient-to-br ${style.tint} ${active ? 'hs-subject-choice-active' : ''}`}>
              <span className="flex items-start justify-between"><span className="text-3xl">{style.emoji}</span>{active && <span className="rounded-full bg-white/85 px-2 py-1 text-[9px] font-black text-[#A66C23]">SELECTED</span>}</span>
              <span className="mt-3 block text-sm font-black text-[#4D4032]">{subj.name}</span>
              <span className="mt-0.5 block text-[10px] text-[#8F806D] sinhala-text">{subj.nameSi}</span>
              <span className="mt-3 inline-flex rounded-full bg-white/75 px-2.5 py-1 text-[10px] font-extrabold text-[#80643D]">{count} {count === 1 ? 'lesson' : 'lessons'}</span>
            </button>;
          })}
        </div>
      </section>

      <section className="hs-panel overflow-hidden">
        <div className="flex flex-col gap-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${(visual[selectedSubject] || visual.english).tint} text-3xl`}>{(visual[selectedSubject] || visual.english).emoji}</span>
              <div><p className="text-[10px] font-black uppercase tracking-[.15em] text-[#C28735]">{(visual[selectedSubject] || visual.english).label}</p><h2 className="text-xl font-black text-[#493F32]">{activeSubject.name}</h2><p className="text-xs text-[#958776] sinhala-text">{activeSubject.nameSi}</p></div>
            </div>
            <div className="flex items-center gap-2"><VoiceButton text={activeSubject.id === 'english' ? `${activeSubject.nameSi}. ${activeSubject.description}` : `${activeSubject.nameSi} විෂය. පාඩම් ${activeSubject.totalUnits}ක් තියෙනවා. පාඩමක් තෝරලා සිංහලෙන් අහන්න පුතේ.`} label="අහන්න" variant="icon" language={activeSubject.id === 'english' ? 'mixed' : 'si-LK'} speed={voiceSpeed} onError={onToast} /></div>
          </div>
          <p className="text-sm text-[#817566]">{activeSubject.description}</p>
          {activePdfs.length > 0 && <div className="rounded-2xl border border-[#EADCC5] bg-[#FFFCF6] p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-black text-[#654B2B]"><FileText className="h-5 w-5" />Official Grade 8 textbook PDFs</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activePdfs.map((pdf) => <div key={pdf.id} className="rounded-xl border border-[#EADCC5] bg-white p-3">
                <p className="text-sm font-bold text-[#654B2B]">{pdf.label}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a href={pdfUrl(pdf.file)} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#805A2B] px-3 py-2 text-xs font-black text-white hover:bg-[#69471F]">Open PDF ↗</a>
                  <button type="button" onClick={() => setOpenPdf((current) => current === pdf.id ? null : pdf.id)} className="rounded-xl border border-[#DCC8A9] bg-white px-3 py-2 text-xs font-black text-[#76552D]" aria-expanded={openPdf === pdf.id}>{openPdf === pdf.id ? 'Close reader' : 'Read here'}</button>
                </div>
                {openPdf === pdf.id && <div className="mt-3 overflow-hidden rounded-xl border border-[#E5D7C1] bg-white">
                  <iframe src={pdfUrl(pdf.file)} title={pdf.label} className="h-[70vh] min-h-[520px] w-full" loading="lazy" />
                  <p className="px-3 py-2 text-xs text-[#8F806D]">If the embedded reader is unavailable on your device, use Open PDF to view it separately.</p>
                </div>}
              </div>)}
            </div>
          </div>}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1 rounded-xl bg-[#F8F2E8] p-1">
              {(['All', 'Term 1', 'Term 2', 'Term 3'] as const).map((term) => <button key={term} onClick={() => setTermFilter(term)} className={`rounded-lg px-3 py-2 text-[11px] font-extrabold transition ${termFilter === term ? 'bg-white text-[#80561F] shadow-sm' : 'text-[#988A77]'}`}>{term}</button>)}
            </div>
            <label className="hs-subject-search"><Search className="h-4 w-4 text-[#A4947F]" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Find a lesson..." aria-label="Search lessons" /></label>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold text-[#8F806D]"><span>{subjectCount} {subjectCount === 1 ? 'lesson' : 'lessons'}</span><span>•</span><span>{completeCount} completed</span><span>•</span><span>{filteredLessons.length} shown</span></div>
        </div>
        <div className="border-t border-[#F1E8DA] p-4 sm:p-5">
          {filteredLessons.length === 0 ? <div className="rounded-2xl bg-[#FBF7F0] px-5 py-10 text-center">
            <FileText className="mx-auto h-9 w-9 text-[#C5A979]" /><h3 className="mt-3 text-base font-black text-[#514333]">No lessons found yet</h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-[#938675] sinhala-text">මෙම විෂයට තවම පාඩම් එකතු කර නැහැ.</p>
          </div> : <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredLessons.map((lesson) => {
              const prog = progressMap[lesson.id];
              const mastery = prog?.masteryPercent || 0;
              const done = !!prog?.completed;
              return <button key={lesson.id} onClick={() => onOpenLesson(lesson)} className="hs-lesson-card group">
                <div className="relative aspect-[16/10] overflow-hidden bg-[#F8F1E5]">
                  {lesson.image ? <img src={lesson.image} alt={`${lesson.title} textbook page`} referrerPolicy="no-referrer" className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.035]" /> : <div className="grid h-full place-items-center bg-gradient-to-br from-[#FFF0C9] to-[#F7E8D7]"><BookOpen className="h-10 w-10 text-[#C58B39]" /></div>}
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-black text-[#84602C] shadow-sm">{lesson.term} · Unit {lesson.unitNumber}</span>
                  {done && <span className="absolute right-3 top-3 rounded-full bg-[#DDF5E8] px-2.5 py-1 text-[10px] font-black text-[#237A52]">✓ Completed</span>}
                </div>
                <div className="p-4">
                  <h3 className="line-clamp-1 text-base font-black text-[#493F32] group-hover:text-[#C27C2B]">{lesson.title}</h3>
                  <p className="mt-1 line-clamp-1 text-xs text-[#9A8B78] sinhala-text">{lesson.titleSi}</p>
                  <p className="mt-2 line-clamp-2 min-h-9 text-xs leading-5 text-[#8A7E70]">{lesson.overview}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-[#F1E9DE] pt-3 text-[10px] font-bold text-[#978A78]"><span>{lesson.mcqs.length} MCQs · {lesson.vocabulary.length} words</span><span className="text-[#A66B25]">{mastery}% mastery</span></div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#F3EDE4]"><div className="h-full rounded-full bg-gradient-to-r from-[#F2B64D] to-[#E98B45]" style={{ width: `${mastery}%` }} /></div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-black text-[#B8792D]">Open lesson <ChevronRight className="h-4 w-4" /></span>
                </div>
              </button>;
            })}
          </div>}
        </div>
      </section>
    </div>
  );
};
