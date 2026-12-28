import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Maximize2,
  X,
} from 'lucide-react';

interface TextbookPagesGalleryProps {
  unitNumber: number;
  pbPageRange?: [number, number];
  wbPageRange?: [number, number];
  pbPdfUrl?: string;
  pbPdfPage?: number;
  wbPdfUrl?: string;
  wbPdfPage?: number;
  pbFolder?: string;
  pbBookLabel?: string;
  wbFolder?: string;
  wbBookLabel?: string;
}

function buildPageList(folder: string, range?: [number, number]) {
  if (!range) return [];
  const [start, end] = range;
  const list: { bookPage: number; url: string }[] = [];
  for (let p = start; p <= end; p++) {
    list.push({
      bookPage: p,
      url: `${import.meta.env.BASE_URL}textbook-pages/${folder}/p${String(p).padStart(3, '0')}.jpg`,
    });
  }
  return list;
}

export const TextbookPagesGallery: React.FC<TextbookPagesGalleryProps> = ({
  unitNumber,
  pbPageRange,
  wbPageRange,
  pbPdfUrl,
  pbPdfPage,
  wbPdfUrl,
  wbPdfPage,
  pbFolder = 'pb',
  pbBookLabel = 'Pupil’s Book',
  wbFolder = 'wb',
  wbBookLabel = 'Workbook',
}) => {
  const pbPages = useMemo(() => buildPageList(pbFolder, pbPageRange), [pbFolder, pbPageRange]);
  const wbPages = useMemo(() => buildPageList(wbFolder, wbPageRange), [wbFolder, wbPageRange]);

  const [book, setBook] = useState<'pb' | 'wb'>(pbPages.length > 0 ? 'pb' : 'wb');
  const [idx, setIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setBook(pbPages.length > 0 ? 'pb' : 'wb');
    setIdx(0);
    setZoomed(false);
  }, [unitNumber, pbPages.length]);

  const pages = book === 'pb' ? pbPages : wbPages;
  const current = pages[idx];

  const pbFullUrl = pbPdfUrl ? `${pbPdfUrl}${pbPdfPage ? `#page=${pbPdfPage}` : ''}` : null;
  const wbFullUrl = wbPdfUrl ? `${wbPdfUrl}${wbPdfPage ? `#page=${wbPdfPage}` : ''}` : null;

  if (pages.length === 0) return null;

  return (
    <div className="hs-textbook-gallery space-y-4">
      {/* Book Switcher + Direct PDF links */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
          {pbPages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setBook('pb');
                setIdx(0);
              }}
              className={`min-h-[40px] px-4 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                book === 'pb' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {pbBookLabel} ({pbPages.length} pages)
            </button>
          )}
          {wbPages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setBook('wb');
                setIdx(0);
              }}
              className={`min-h-[40px] px-4 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                book === 'wb' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {wbBookLabel} ({wbPages.length} pages)
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          {pbFullUrl && (
            <a
              href={pbFullUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{pbBookLabel === 'Pupil’s Book' ? 'PB PDF' : `${pbBookLabel} PDF`}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          {wbFullUrl && (
            <a
              href={wbFullUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-emerald-700 hover:underline whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>WB PDF</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>

      {/* Main Page Viewer Card */}
      {current && (
        <div className="hs-textbook-reader bg-white rounded-3xl border border-slate-200/90 overflow-hidden">
          <div className="px-4 sm:px-5 py-3 border-b border-slate-200/80 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-mono tabular-nums font-semibold text-[#1D4ED8]">
                {book === 'pb' ? pbBookLabel : wbBookLabel} · Page {current.bookPage}
              </p>
              <p className="text-[11px] text-slate-500">
                Unit {unitNumber} · {idx + 1} of {pages.length} official printed pages
              </p>
            </div>
            <button
              type="button"
              onClick={() => setZoomed(true)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-[#1D4ED8] text-xs font-semibold text-slate-800 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Zoom</span>
            </button>
          </div>

          <div
            onClick={() => setZoomed(true)}
            className="hs-page-stage bg-slate-100 flex items-center justify-center p-2 sm:p-4 cursor-zoom-in"
          >
            <img
              src={current.url}
              alt={`${book === 'pb' ? pbBookLabel : wbBookLabel} page ${current.bookPage}`}
              loading="eager"
              className="w-full max-w-2xl rounded-xl border border-slate-200 shadow-sm bg-white"
            />
          </div>

          {/* Prev / Next Bar (≥48px Android touch targets) */}
          <div className="px-4 py-3 border-t border-slate-200/80 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 min-h-[46px] px-4 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-900 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>

            <span className="text-xs font-mono tabular-nums text-slate-600">
              p. {current.bookPage} ({idx + 1}/{pages.length})
            </span>

            <button
              type="button"
              disabled={idx >= pages.length - 1}
              onClick={() => setIdx((i) => Math.min(pages.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 min-h-[46px] px-4 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] disabled:opacity-40 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Thumbnail Strip */}
          <div className="px-3 py-3 bg-slate-50 border-t border-slate-200/80 flex items-center gap-2 overflow-x-auto">
            {pages.map((p, i) => (
              <button
                key={p.url}
                type="button"
                onClick={() => setIdx(i)}
                className={`relative shrink-0 w-16 rounded-lg overflow-hidden border-2 transition cursor-pointer bg-white ${
                  i === idx ? 'border-[#1D4ED8] shadow-xs' : 'border-slate-200 opacity-75 hover:opacity-100'
                }`}
              >
                <img
                  src={p.url}
                  alt={`p. ${p.bookPage}`}
                  loading="lazy"
                  className="w-full h-20 object-cover object-top"
                />
                <span
                  className={`block text-[10px] font-mono tabular-nums font-bold py-0.5 text-center ${
                    i === idx ? 'bg-[#1D4ED8] text-white' : 'bg-white text-slate-700'
                  }`}
                >
                  {p.bookPage}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Fullscreen Pinch-to-Zoom Lightbox */}
      {zoomed && current && (
        <div
          className="hs-page-lightbox fixed inset-0 z-50 bg-slate-950/90 flex flex-col"
          onClick={() => setZoomed(false)}
        >
          <div
            className="px-4 py-3 flex items-center justify-between gap-3 bg-slate-950 text-white shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-sm font-semibold font-mono tabular-nums">
              {book === 'pb' ? pbBookLabel : wbBookLabel} · Page {current.bookPage}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => setIdx((i) => Math.max(0, i - 1))}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center disabled:opacity-30 cursor-pointer"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                disabled={idx >= pages.length - 1}
                onClick={() => setIdx((i) => Math.min(pages.length - 1, i + 1))}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center disabled:opacity-30 cursor-pointer"
                aria-label="Next page"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setZoomed(false)}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                aria-label="Close zoom"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div
            className="flex-1 overflow-auto p-3 flex items-start justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={current.url}
              alt={`${book === 'pb' ? pbBookLabel : wbBookLabel} page ${current.bookPage}`}
              className="w-full max-w-4xl bg-white rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
};
