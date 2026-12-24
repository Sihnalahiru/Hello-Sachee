import React, { useState } from 'react';
import { BookOpen, FileText, Plus, Upload } from 'lucide-react';
import { SUBJECTS } from '../data/syllabus';
import { LessonData, LessonProgress, SubjectId, TermLabel } from '../types';
import { VoiceButton } from './VoiceButton';

interface SubjectsViewProps {
  lessons: LessonData[];
  progressMap: Record<string, LessonProgress>;
  voiceSpeed?: number;
  onOpenLesson: (lesson: LessonData) => void;
  onGoUpload: (subjectId: SubjectId) => void;
  onToast?: (msg: string) => void;
}

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  lessons,
  progressMap,
  voiceSpeed = 1,
  onOpenLesson,
  onGoUpload,
  onToast,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('english');
  const [termFilter, setTermFilter] = useState<'All' | TermLabel>('All');

  const activeSubject = SUBJECTS.find((s) => s.id === selectedSubject) || SUBJECTS[0];
  const filteredLessons = lessons
    .filter((l) => l.subjectId === selectedSubject)
    .filter((l) => termFilter === 'All' || l.term === termFilter)
    .sort((a, b) => a.unitNumber - b.unitNumber);

  return (
    <div className="space-y-6 pb-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Grade 8 Syllabus
          </h1>
          <p className="mt-1 text-sm text-slate-500 sinhala-text">
            English මුලින්ම — ඕනෑම විෂයයක Textbook PDF upload කරලා පාඩම් එකතු කරගන්න පුළුවන්.
          </p>
        </div>
        <button
          onClick={() => onGoUpload(selectedSubject)}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition cursor-pointer whitespace-nowrap"
        >
          <Upload className="w-4 h-4 shrink-0" />
          <span>Add {activeSubject.name} PDF</span>
        </button>
      </div>

      {/* Subject Selection Strip */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {SUBJECTS.map((subj) => {
          const active = subj.id === selectedSubject;
          return (
            <button
              key={subj.id}
              onClick={() => setSelectedSubject(subj.id)}
              className={`min-h-[42px] px-4 rounded-xl text-sm font-medium transition whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {subj.name}
            </button>
          );
        })}
      </div>

      {/* Selected Subject Header + Term Segmented Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {activeSubject.name} <span className="text-slate-400 font-normal mx-1">·</span>
              <span className="sinhala-text font-semibold text-slate-700">{activeSubject.nameSi}</span>
            </h2>
            <p className="mt-1 text-sm text-slate-600">{activeSubject.description}</p>
          </div>
          <VoiceButton
            text={`${activeSubject.name}, ${activeSubject.nameSi}. ${activeSubject.description}`}
            label="Listen"
            variant="icon"
            language="mixed"
            speed={voiceSpeed}
            onError={onToast}
          />
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0 self-start sm:self-center">
          {(['All', 'Term 1', 'Term 2', 'Term 3'] as const).map((term) => (
            <button
              key={term}
              onClick={() => setTermFilter(term)}
              className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg transition whitespace-nowrap cursor-pointer ${
                termFilter === term
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {term}
            </button>
          ))}
        </div>
      </div>

      {/* Lessons Grid */}
      {filteredLessons.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900">
            No {activeSubject.name} lessons uploaded for {termFilter === 'All' ? 'this subject' : termFilter} yet
          </h3>
          <p className="mt-1 text-sm text-slate-500 sinhala-text max-w-md mx-auto">
            {activeSubject.name} textbook PDF එක හෝ පිටු වල photos upload කරන්න. අපි notes, images, examples, homework, MCQs සහ speaking tasks ස්වයංක්‍රීයව හදලා දෙනවා!
          </p>
          <button
            onClick={() => onGoUpload(selectedSubject)}
            className="mt-5 inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Textbook Pages</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredLessons.map((lesson) => {
            const prog = progressMap[lesson.id];
            const mastery = prog?.masteryPercent || 0;
            return (
              <button
                key={lesson.id}
                onClick={() => onOpenLesson(lesson)}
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
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-amber-50 via-white to-blue-50 text-slate-500 p-6 text-center">
                      <BookOpen className="w-8 h-8 mb-2 text-[#1D4ED8]" />
                      <span className="text-xs font-semibold text-slate-700">
                        {lesson.isCustom ? 'Uploaded Textbook Lesson' : `Unit ${lesson.unitNumber} · ${lesson.titleSi}`}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-slate-500">
                      {lesson.term} <span aria-hidden="true">·</span> Unit {lesson.unitNumber}
                      {lesson.isCustom ? ' · From PDF' : ''}
                    </p>
                    <h3 className="mt-1 text-base font-bold text-slate-900 group-hover:text-[#1D4ED8] transition-colors">
                      {lesson.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 sinhala-text line-clamp-2">{lesson.titleSi}</p>
                    <p className="mt-2 text-xs text-slate-500 line-clamp-2">{lesson.overview}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">
                      {lesson.mcqs.length} MCQs · {lesson.vocabulary.length} words
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900">{mastery}%</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
