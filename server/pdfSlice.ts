import { PDFDocument } from 'pdf-lib';

/**
 * Extracts a 1-indexed inclusive page range [startPage, endPage] from a base64 PDF.
 * Returns the sliced PDF as base64. If slicing fails or range is invalid, returns null.
 */
export async function slicePdfBase64(
  pdfBase64: string,
  startPage: number,
  endPage: number
): Promise<{ base64: string; pageCount: number; totalPages: number } | null> {
  try {
    const clean = pdfBase64.replace(/^data:application\/pdf;base64,/, '');
    const bytes = Buffer.from(clean, 'base64');
    const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const totalPages = src.getPageCount();
    if (totalPages === 0) return null;

    const clampedStart = Math.max(1, Math.min(totalPages, Math.floor(startPage)));
    const clampedEnd = Math.max(clampedStart, Math.min(totalPages, Math.floor(endPage)));

    // If the range already covers the whole file, return original without re-encoding
    if (clampedStart === 1 && clampedEnd === totalPages) {
      return { base64: clean, pageCount: totalPages, totalPages };
    }

    const out = await PDFDocument.create();
    const indices = Array.from(
      { length: clampedEnd - clampedStart + 1 },
      (_, i) => clampedStart - 1 + i
    );
    const copied = await out.copyPages(src, indices);
    copied.forEach((p) => out.addPage(p));
    const saved = await out.save();
    return {
      base64: Buffer.from(saved).toString('base64'),
      pageCount: indices.length,
      totalPages,
    };
  } catch (err) {
    console.error('PDF slice error:', err);
    return null;
  }
}

/**
 * Parses a human page range string such as "Pages 12–22", "pp. 4-9", "p. 15", or "12 - 22".
 */
export function parsePageRange(rangeStr?: string): { start: number; end: number } | null {
  if (!rangeStr) return null;
  const normalized = rangeStr.replace(/[–—]/g, '-');
  const match = normalized.match(/(\d{1,4})\s*-\s*(\d{1,4})/);
  if (match) {
    const a = Number(match[1]);
    const b = Number(match[2]);
    if (a >= 1 && b >= a) return { start: a, end: b };
  }
  const single = normalized.match(/(?:p\.?|page)\s*(\d{1,4})/i);
  if (single) {
    const p = Number(single[1]);
    if (p >= 1) return { start: p, end: p };
  }
  return null;
}
