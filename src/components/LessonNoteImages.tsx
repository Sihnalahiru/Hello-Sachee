import React, { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import manifest from '../data/lessonImages.json';

export interface LessonImageEntry {
  file: string;
  folder: string;
  pdfPage: number;
  num: number;
  printedPage: number;
  noteIndex: number;
  captionSi: string;
  captionEn?: string;
}

const MANIFEST = manifest as Record<string, LessonImageEntry[]>;

export function lessonImagesFor(lessonId: string): LessonImageEntry[] {
  return MANIFEST[lessonId] ?? [];
}

function imageUrl(lessonId: string, entry: LessonImageEntry): string {
  return `${import.meta.env.BASE_URL}lesson-images/${lessonId}/${entry.file}`;
}

/**
 * Textbook figures shown beside the study note they belong to.
 * Images are generated at deploy from the textbook PDFs
 * (scripts/lesson-images.py); if one is missing it hides itself.
 */
export function LessonNoteImages({
  lessonId,
  noteIndex,
}: {
  lessonId: string;
  noteIndex: number;
}) {
  const entries = lessonImagesFor(lessonId).filter((e) => e.noteIndex === noteIndex);
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [lightbox, setLightbox] = useState<LessonImageEntry | null>(null);
  const [zoom, setZoom] = useState(1);

  const visible = entries.filter((e) => !hidden[e.file]);
  if (visible.length === 0) return null;

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-[#1D4ED8] sinhala-text">
        පෙළපොතේ රූප ({visible.length}) — ලොකු කරලා බලන්න රූපය ඔබන්න
      </p>
      <div className="grid grid-cols-2 gap-3">
        {visible.map((entry) => (
          <figure key={entry.file} className="space-y-1.5">
            <button
              type="button"
              onClick={() => {
                setLightbox(entry);
                setZoom(1);
              }}
              className="block w-full overflow-hidden rounded-xl border border-slate-200 bg-white cursor-pointer"
              aria-label={entry.captionSi}
            >
              <img
                src={imageUrl(lessonId, entry)}
                alt={entry.captionSi}
                loading="lazy"
                className="h-36 w-full object-contain bg-white"
                onError={() => setHidden((p) => ({ ...p, [entry.file]: true }))}
              />
            </button>
            <figcaption className="text-[11px] leading-snug text-slate-500 sinhala-text">
              {entry.captionSi}
              {entry.captionEn ? <span className="block text-slate-400">{entry.captionEn}</span> : null}
            </figcaption>
          </figure>
        ))}
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-[90] flex flex-col bg-black/95"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.captionSi}
        >
          <div className="flex items-center justify-between gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-2">
            <p className="text-sm text-white sinhala-text">
              {lightbox.captionSi}
              {lightbox.captionEn ? (
                <span className="block text-xs text-white/60">{lightbox.captionEn}</span>
              ) : null}
            </p>
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white cursor-pointer"
              aria-label="වහන්න"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <div className="flex-1 overflow-auto px-4 pb-4">
            <img
              src={imageUrl(lessonId, lightbox)}
              alt={lightbox.captionSi}
              className="mx-auto max-w-none rounded-lg bg-white transition-[width] duration-200"
              style={{ width: `${zoom * 100}%` }}
              onDoubleClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
              onError={() => setLightbox(null)}
            />
          </div>
          <div className="flex items-center justify-center gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(1)))}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white cursor-pointer"
              aria-label="කුඩා කරන්න"
            >
              <Minus className="h-5 w-5" />
            </button>
            <span className="min-w-14 text-center text-sm font-semibold text-white">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(4, +(z + 0.5).toFixed(1)))}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white cursor-pointer"
              aria-label="ලොකු කරන්න"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
