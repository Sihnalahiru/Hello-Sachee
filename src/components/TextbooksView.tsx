import React, { useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  FileText,
  FileUp,
  Image as ImageIcon,
  Layers,
  Loader2,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import { saveLessonImages, saveLessonPdf } from '../lib/textbookImages';
import { LessonData, ScannedUnitInfo, SubjectId, TermLabel } from '../types';

interface TextbooksViewProps {
  initialSubject?: SubjectId;
  customLessons: LessonData[];
  onLessonCreated: (lesson: LessonData) => Promise<void>;
  onDeleteLesson: (lessonId: string) => Promise<void>;
  onOpenLesson: (lesson: LessonData) => void;
  onToast: (msg: string) => void;
}

interface SelectedFile {
  name: string;
  mimeType: string;
  base64: string;
  rawBlob: Blob;
  previewDataUrl?: string;
}

export const TextbooksView: React.FC<TextbooksViewProps> = ({
  initialSubject = 'english',
  customLessons,
  onLessonCreated,
  onDeleteLesson,
  onOpenLesson,
  onToast,
}) => {
  const [subjectId, setSubjectId] = useState<SubjectId>(initialSubject);
  const [term, setTerm] = useState<TermLabel>('Term 1');
  const [unitNumber, setUnitNumber] = useState<number>(1);
  const [files, setFiles] = useState<SelectedFile[]>([]);

  // Deep scan TOC state
  const [scanning, setScanning] = useState(false);
  const [scannedBookTitle, setScannedBookTitle] = useState('');
  const [scannedUnits, setScannedUnits] = useState<ScannedUnitInfo[]>([]);
  const [extractedUnitNums, setExtractedUnitNums] = useState<number[]>([]);

  // Extraction progress state
  const [extracting, setExtracting] = useState(false);
  const [progressLabel, setProgressLabel] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg('');
    const list = Array.from(e.target.files || []).slice(0, 6);
    if (list.length === 0) return;

    const loaded: SelectedFile[] = [];
    for (const file of list) {
      if (file.size > 32 * 1024 * 1024) {
        setErrorMsg(`"${file.name}" exceeds 32MB. Please split into Term PDFs or smaller chapter PDFs.`);
        return;
      }
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });
      const base64 = dataUrl.split(',')[1] || '';
      loaded.push({
        name: file.name,
        mimeType: file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
        base64,
        rawBlob: file,
        previewDataUrl: file.type.startsWith('image/') ? dataUrl : undefined,
      });
    }
    setFiles((prev) => [...prev, ...loaded].slice(0, 6));
    setScannedUnits([]);
    setScannedBookTitle('');
    setExtractedUnitNums([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Step A: Scan ENTIRE textbook PDF to find EVERY unit & page range (zero skipped lessons!)
  const handleScanFullPdf = async () => {
    if (files.length === 0) {
      setErrorMsg('Please select a textbook PDF or chapter photos first.');
      return;
    }
    setErrorMsg('');
    setScanning(true);
    setProgressLabel('Scanning every page and listing all units...');
    try {
      const subject = SUBJECTS.find((s) => s.id === subjectId) || SUBJECTS[0];
      const res = await fetch('/api/ai/scan-textbook-toc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName: subject.name,
          fileName: files[0].name,
          files: files.map((f) => ({ mimeType: f.mimeType, base64: f.base64 })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not scan textbook PDF.');

      const units: ScannedUnitInfo[] = Array.isArray(data.units) ? data.units : [];
      setScannedBookTitle(data.bookTitle || files[0].name);
      setScannedUnits(units);
      onToast(`Found ${units.length} complete units inside "${data.bookTitle || files[0].name}"!`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Scan failed.');
    } finally {
      setScanning(false);
      setProgressLabel('');
    }
  };

  // Helper: Extract a single unit exhaustively AND attach original PDF/images locally in IndexedDB
  const extractSingleUnit = async (opts: {
    unitNum: number;
    unitTerm: TermLabel;
    targetUnitTitle?: string;
    targetPageRange?: string;
  }): Promise<LessonData> => {
    const subject = SUBJECTS.find((s) => s.id === subjectId) || SUBJECTS[0];
    const res = await fetch('/api/ai/extract-textbook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subjectId,
        subjectName: subject.name,
        term: opts.unitTerm,
        unitNumber: opts.unitNum,
        targetUnitTitle: opts.targetUnitTitle,
        targetPageRange: opts.targetPageRange,
        fileName: files[0].name,
        files: files.map((f) => ({ mimeType: f.mimeType, base64: f.base64 })),
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `Failed extracting unit ${opts.unitNum}.`);

    const lessonId = `custom-${subjectId}-u${opts.unitNum}-${Date.now()}`;
    const imageUrls = files
      .filter((f) => f.previewDataUrl)
      .map((f) => f.previewDataUrl as string);
    const pdfFile = files.find((f) => f.mimeType === 'application/pdf');

    if (imageUrls.length > 0) {
      await saveLessonImages(lessonId, imageUrls);
    }
    if (pdfFile) {
      await saveLessonPdf(lessonId, pdfFile.rawBlob);
    }

    const lesson: LessonData = {
      id: lessonId,
      subjectId,
      term: opts.unitTerm,
      unitNumber: opts.unitNum,
      title: data.title || opts.targetUnitTitle || `Unit ${opts.unitNum}: ${subject.name}`,
      titleSi: data.titleSi || `${subject.nameSi} පාඩම ${opts.unitNum}`,
      overview: data.overview || '',
      overviewSi: data.overviewSi || '',
      pageRange: data.pageRange || opts.targetPageRange || '',
      image: imageUrls[0],
      isCustom: true,
      fileName: files[0].name,
      imageCount: imageUrls.length,
      hasPdf: !!pdfFile,
      sections: Array.isArray(data.sections) ? data.sections : [],
      notes: Array.isArray(data.notes) ? data.notes : [],
      activities: Array.isArray(data.activities) ? data.activities : [],
      vocabulary: Array.isArray(data.vocabulary) ? data.vocabulary : [],
      examples: Array.isArray(data.examples) ? data.examples : [],
      homework: Array.isArray(data.homework) ? data.homework : [],
      mcqs: Array.isArray(data.mcqs) ? data.mcqs : [],
      readingPassage: data.readingPassage || '',
      speakingPrompt: data.speakingPrompt || '',
      practicalTask: data.practicalTask || {
        title: 'Practice Task',
        prompt: 'Complete the exercises from this unit.',
        instructionSi: 'මේ පාඩමේ exercises සම්පූර්ණ කරන්න.',
      },
    };

    await onLessonCreated(lesson);
    setExtractedUnitNums((prev) => [...prev, opts.unitNum]);
    return lesson;
  };

  // Direct exhaustive single-unit extract
  const handleDirectExtract = async () => {
    if (files.length === 0) {
      setErrorMsg('Please select a textbook PDF or page photos first.');
      return;
    }
    setErrorMsg('');
    setExtracting(true);
    setProgressLabel('Deeply extracting every note, activity, dialog, example & MCQ...');
    try {
      const lesson = await extractSingleUnit({ unitNum: unitNumber, unitTerm: term });
      onToast(`Saved "${lesson.title}" (${lesson.activities?.length || 0} activities, ${lesson.mcqs.length} MCQs)!`);
      onOpenLesson(lesson);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Extraction failed.');
    } finally {
      setExtracting(false);
      setProgressLabel('');
    }
  };

  // Batch extract ALL scanned units one-by-one so NOTHING in the PDF is missed!
  const handleExtractAllUnits = async () => {
    const pending = scannedUnits.filter((u) => !extractedUnitNums.includes(u.unitNumber));
    if (pending.length === 0) return;

    setErrorMsg('');
    setExtracting(true);
    let lastLesson: LessonData | null = null;
    try {
      for (let i = 0; i < pending.length; i++) {
        const u = pending[i];
        setProgressLabel(`Extracting Unit ${u.unitNumber}: ${u.title} (${i + 1} of ${pending.length})...`);
        lastLesson = await extractSingleUnit({
          unitNum: u.unitNumber,
          unitTerm: u.term,
          targetUnitTitle: u.title,
          targetPageRange: u.pageRange,
        });
      }
      onToast(`All ${pending.length} units extracted with zero missed lessons!`);
      if (lastLesson) onOpenLesson(lastLesson);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Batch extraction paused due to an error.');
    } finally {
      setExtracting(false);
      setProgressLabel('');
    }
  };

  return (
    <div className="hs-textbooks space-y-8 pb-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Full PDF Textbook Importer
        </h1>
        <p className="mt-1 text-sm text-slate-600 sinhala-text max-w-2xl">
          PDF එකේ තියෙන කිසිම පාඩමක්, note එකක්, dialog/poem එකක්, හෝ Activity/work එකක් මඟහැරෙන්නේ නැතුව 100% extract කරන්න **Scan Full PDF** ඔබලා හැම Unit එකක්ම එක පාර Import කරන්න! Original PDF එකත් lesson එක ඇතුළෙම attach වෙනවා.
        </p>
      </div>

      {/* Upload Form Card */}
      <div className="hs-upload-panel bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="block">
            <span className="text-xs font-medium text-slate-600">Subject</span>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value as SubjectId)}
              className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
            >
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.nameSi})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-slate-600">Term (for single chapter)</span>
            <select
              value={term}
              onChange={(e) => setTerm(e.target.value as TermLabel)}
              className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
            >
              <option value="Term 1">Term 1</option>
              <option value="Term 2">Term 2</option>
              <option value="Term 3">Term 3</option>
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-slate-600">Unit # (for single chapter)</span>
            <input
              type="number"
              min={1}
              max={40}
              value={unitNumber}
              onChange={(e) => setUnitNumber(Math.max(1, Number(e.target.value) || 1))}
              className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
            />
          </label>
        </div>

        {/* File Drop Trigger */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-300 hover:border-[#1D4ED8] rounded-2xl p-8 text-center cursor-pointer transition bg-slate-50/70"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,image/*"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center mx-auto">
            <FileUp className="w-6 h-6" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-900">
            Tap to upload full textbook PDF or chapter photos (up to 32MB)
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Every original textbook page, diagram, and illustration stays saved inside each lesson via the built-in Original PDF viewer.
          </p>
        </div>

        {files.length > 0 && (
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-slate-600">Selected files ({files.length}/6)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {files.map((file, idx) => (
                <div
                  key={`${file.name}-${idx}`}
                  className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 bg-white"
                >
                  {file.previewDataUrl ? (
                    <img
                      src={file.previewDataUrl}
                      alt={file.name}
                      className="w-12 h-12 rounded-lg object-cover shrink-0 bg-slate-100"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-blue-50 text-[#1D4ED8] flex items-center justify-center shrink-0">
                      {file.mimeType.includes('pdf') ? (
                        <FileText className="w-5 h-5" />
                      ) : (
                        <ImageIcon className="w-5 h-5" />
                      )}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-900 truncate">{file.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {file.mimeType.includes('pdf') ? 'Full PDF Document' : 'Textbook Image'}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setFiles((prev) => prev.filter((_, i) => i !== idx));
                    }}
                    className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                    aria-label="Remove file"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
            {errorMsg}
          </div>
        )}

        {progressLabel && (
          <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-3 text-xs font-medium text-[#1D4ED8] flex items-center gap-2.5">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span>{progressLabel}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={handleScanFullPdf}
            disabled={scanning || extracting || files.length === 0}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] disabled:opacity-50 cursor-pointer transition"
          >
            {scanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>1. Scan Full PDF (Find All Units)</span>
          </button>

          <button
            onClick={handleDirectExtract}
            disabled={scanning || extracting || files.length === 0}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50 cursor-pointer transition"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Deep Extract Single Chapter</span>
          </button>
        </div>
      </div>

      {/* SCANNED UNITS CHECKLIST (Complete zero-miss queue!) */}
      {scannedUnits.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#1D4ED8]">
                {scannedBookTitle} · {scannedUnits.length} units discovered
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                Complete Textbook Checklist
              </h2>
              <p className="text-xs text-slate-500 sinhala-text">
                කිසිම lesson එකක් මඟහැරෙන්නේ නෑ — **Extract ALL Units** ඔබලා හැම Unit එකකම notes, activities, examples, homework සහ MCQs එකට save කරගන්න!
              </p>
            </div>
            <button
              onClick={handleExtractAllUnits}
              disabled={extracting || extractedUnitNums.length === scannedUnits.length}
              className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {extracting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Layers className="w-4 h-4" />}
              <span>
                {extractedUnitNums.length === scannedUnits.length
                  ? 'All Units Extracted!'
                  : `Extract ALL ${scannedUnits.length - extractedUnitNums.length} Units`}
              </span>
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {scannedUnits.map((u) => {
              const done = extractedUnitNums.includes(u.unitNumber);
              return (
                <div key={`${u.unitNumber}-${u.title}`} className="py-4 flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      Unit {u.unitNumber} · {u.term} · {u.pageRange} · ~{u.activityCountEstimate} activities
                    </p>
                    <h3 className="mt-0.5 text-sm font-bold text-slate-900">{u.title}</h3>
                    <p className="text-xs text-slate-600 sinhala-text">{u.titleSi}</p>
                    {u.topics.length > 0 && (
                      <p className="mt-1 text-xs text-slate-500">
                        {u.topics.join(' · ')}
                      </p>
                    )}
                  </div>

                  {done ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 py-2 px-3">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Extracted</span>
                    </span>
                  ) : (
                    <button
                      disabled={extracting}
                      onClick={async () => {
                        setExtracting(true);
                        setProgressLabel(`Extracting Unit ${u.unitNumber}: ${u.title}...`);
                        try {
                          const lesson = await extractSingleUnit({
                            unitNum: u.unitNumber,
                            unitTerm: u.term,
                            targetUnitTitle: u.title,
                            targetPageRange: u.pageRange,
                          });
                          onToast(`Extracted Unit ${u.unitNumber}: ${lesson.title}`);
                        } catch (err) {
                          setErrorMsg(err instanceof Error ? err.message : 'Failed.');
                        } finally {
                          setExtracting(false);
                          setProgressLabel('');
                        }
                      }}
                      className="min-h-[40px] px-4 rounded-xl bg-blue-50 text-[#1D4ED8] hover:bg-blue-100 text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50"
                    >
                      Extract Unit
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Saved Uploaded Lessons List */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">Your Extracted Lessons ({customLessons.length})</h2>
        {customLessons.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 text-sm text-slate-500">
            Extracted textbook units will appear here with complete notes, textbook activities, original PDF viewer, examples, homework, and MCQs.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {customLessons.map((lesson) => (
              <div
                key={lesson.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 font-mono tabular-nums">
                    {lesson.subjectId.toUpperCase()} · {lesson.term} · Unit {lesson.unitNumber}
                    {lesson.pageRange ? ` · ${lesson.pageRange}` : ''}
                  </p>
                  <h3 className="mt-1 text-base font-bold text-slate-900 truncate">{lesson.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-600 sinhala-text truncate">{lesson.titleSi}</p>
                  <p className="mt-1.5 text-xs text-slate-500">
                    {(lesson.sections?.length || 0)} sections · {(lesson.activities?.length || 0)} activities · {lesson.vocabulary.length} words · {lesson.mcqs.length} MCQs
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <button
                      onClick={() => onOpenLesson(lesson)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Open Full Lesson</span>
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => onDeleteLesson(lesson.id)}
                  className="p-2.5 rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer shrink-0"
                  aria-label="Delete lesson"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
