import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eraser,
  Loader2,
  PenTool,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { HandwritingCheckResult } from '../types';
import { VoiceButton } from './VoiceButton';

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  points: Point[];
  color: string;
  width: number;
  isEraser: boolean;
}

interface HandwritingCanvasProps {
  title: string;
  instruction: string;
  instructionSi: string;
  targetText?: string;
  source?: string;
  unitTitle: string;
  voiceSpeed: number;
  onToast: (msg: string) => void;
  onEvaluated?: (score: number) => void;
}

const PEN_COLORS = [
  { label: 'Blue Pen', value: '#1D4ED8' },
  { label: 'Black Ink', value: '#0F172A' },
  { label: 'Green Pen', value: '#059669' },
];

const STROKE_SIZES = [
  { label: 'Fine', value: 3 },
  { label: 'Medium', value: 5 },
  { label: 'Bold', value: 8 },
];

export const HandwritingCanvas: React.FC<HandwritingCanvasProps> = ({
  title,
  instruction,
  instructionSi,
  targetText,
  source,
  unitTitle,
  voiceSpeed,
  onToast,
  onEvaluated,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const currentStrokeRef = useRef<Stroke | null>(null);

  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [penColor, setPenColor] = useState('#1D4ED8');
  const [penWidth, setPenWidth] = useState(5);
  const [isEraser, setIsEraser] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [result, setResult] = useState<HandwritingCheckResult | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 640, height: 260 });

  const renderPaperAndStrokes = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      allStrokes: Stroke[],
      activeStroke: Stroke | null,
      includeTraceGuide: boolean
    ) => {
      // Crisp white notebook paper background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);

      // Subtle ruled writing lines
      const lineSpacing = Math.max(58, Math.floor(height / 4));
      const startY = Math.round(lineSpacing * 0.9);
      ctx.save();
      for (let y = startY; y < height - 16; y += lineSpacing) {
        // Dashed midline
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 1;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(16, y - Math.round(lineSpacing * 0.36));
        ctx.lineTo(width - 16, y - Math.round(lineSpacing * 0.36));
        ctx.stroke();

        // Main baseline
        ctx.setLineDash([]);
        ctx.strokeStyle = '#BFDBFE';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(16, y);
        ctx.lineTo(width - 16, y);
        ctx.stroke();
      }
      ctx.restore();

      // Faint trace guide when targetText exists
      if (includeTraceGuide && targetText) {
        ctx.save();
        ctx.fillStyle = 'rgba(148, 163, 184, 0.36)';
        const fontSize = Math.min(34, Math.max(20, Math.floor(width / Math.max(targetText.length * 0.72, 12))));
        ctx.font = `500 ${fontSize}px system-ui, -apple-system, sans-serif`;
        ctx.textBaseline = 'alphabetic';
        const maxWidth = width - 48;
        ctx.fillText(targetText, 24, startY - 4, maxWidth);
        ctx.restore();
      }

      // Draw strokes
      const drawStroke = (s: Stroke) => {
        if (s.points.length === 0) return;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = s.isEraser ? '#FFFFFF' : s.color;
        ctx.lineWidth = s.isEraser ? Math.max(18, s.width * 3.5) : s.width;
        ctx.beginPath();
        if (s.points.length === 1) {
          const p = s.points[0];
          ctx.arc(p.x, p.y, (s.isEraser ? s.width * 1.75 : s.width) / 2, 0, Math.PI * 2);
          ctx.fillStyle = s.isEraser ? '#FFFFFF' : s.color;
          ctx.fill();
        } else {
          ctx.moveTo(s.points[0].x, s.points[0].y);
          for (let i = 1; i < s.points.length; i++) {
            const prev = s.points[i - 1];
            const curr = s.points[i];
            const midX = (prev.x + curr.x) / 2;
            const midY = (prev.y + curr.y) / 2;
            ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
          }
          const last = s.points[s.points.length - 1];
          ctx.lineTo(last.x, last.y);
          ctx.stroke();
        }
        ctx.restore();
      };

      allStrokes.forEach(drawStroke);
      if (activeStroke) drawStroke(activeStroke);
    },
    [targetText]
  );

  // Responsive HiDPI sizing
  useEffect(() => {
    const updateSize = () => {
      const containerWidth = wrapperRef.current?.clientWidth || 640;
      const width = Math.max(260, Math.floor(containerWidth));
      const height = width < 480 ? 250 : 280;
      setCanvasSize({ width, height });
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    if (wrapperRef.current) ro.observe(wrapperRef.current);
    return () => ro.disconnect();
  }, []);

  // Redraw on size / strokes / guide change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(canvasSize.width * dpr);
    canvas.height = Math.round(canvasSize.height * dpr);
    canvas.style.width = `${canvasSize.width}px`;
    canvas.style.height = `${canvasSize.height}px`;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderPaperAndStrokes(ctx, canvasSize.width, canvasSize.height, strokes, currentStrokeRef.current, showGuide);
  }, [canvasSize, strokes, showGuide, renderPaperAndStrokes]);

  // Reset strokes & result when prompt changes
  useEffect(() => {
    setStrokes([]);
    setResult(null);
    setCheckError(null);
  }, [title, targetText]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const redrawInstant = (active: Stroke | null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderPaperAndStrokes(ctx, canvasSize.width, canvasSize.height, strokes, active, showGuide);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getPoint(e);
    const stroke: Stroke = {
      points: [pt],
      color: penColor,
      width: penWidth,
      isEraser,
    };
    currentStrokeRef.current = stroke;
    redrawInstant(stroke);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !currentStrokeRef.current) return;
    e.preventDefault();
    const pt = getPoint(e);
    currentStrokeRef.current.points.push(pt);
    redrawInstant(currentStrokeRef.current);
  };

  const finishStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !currentStrokeRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const completed = currentStrokeRef.current;
    currentStrokeRef.current = null;
    isDrawingRef.current = false;
    setStrokes((prev) => [...prev, completed]);
  };

  const handleUndo = () => {
    setStrokes((prev) => prev.slice(0, -1));
    setCheckError(null);
  };

  const handleClear = () => {
    setStrokes([]);
    setResult(null);
    setCheckError(null);
  };

  const exportFlattenedPngBase64 = (): string | null => {
    const offscreen = document.createElement('canvas');
    offscreen.width = canvasSize.width;
    offscreen.height = canvasSize.height;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return null;
    // Exclude faint trace text from exported image so AI reads Sachee's actual handwriting
    renderPaperAndStrokes(ctx, canvasSize.width, canvasSize.height, strokes, null, false);
    const dataUrl = offscreen.toDataURL('image/png');
    return dataUrl.split(',')[1] || null;
  };

  const handleCheckHandwriting = async () => {
    const visibleStrokes = strokes.filter((s) => !s.isEraser);
    if (visibleStrokes.length === 0) {
      onToast('Write something on the paper pad first!');
      return;
    }

    const imageBase64 = exportFlattenedPngBase64();
    if (!imageBase64) {
      setCheckError('Could not prepare your drawing. Please try again.');
      return;
    }

    setChecking(true);
    setCheckError(null);
    setResult(null);
    try {
      const res = await fetch('/api/ai/check-handwriting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType: 'image/png',
          targetPrompt: `${title}: ${instruction}`,
          expectedText: targetText || '',
          unitTitle,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI Teacher could not read the handwriting right now.');
      }
      const checked = data as HandwritingCheckResult;
      setResult(checked);
      onEvaluated?.(Number(checked.score) || 0);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Handwriting check failed.';
      setCheckError(msg);
      onToast(msg);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          {source && (
            <p className="text-xs font-mono text-[#1D4ED8] font-medium">{source}</p>
          )}
          <h3 className="text-base sm:text-lg font-bold text-slate-900">{title}</h3>
          <p className="text-sm text-slate-700">{instruction}</p>
          <p className="text-xs text-slate-600 sinhala-text">{instructionSi}</p>
        </div>
        <VoiceButton
          text={instructionSi}
          label="කාර්යය අහන්න"
          language="si-LK"
          speed={voiceSpeed}
          onError={onToast}
        />
      </div>

      {/* Pen Toolbar (Android ≥44px touch targets) */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 rounded-2xl p-2.5 border border-slate-200/80">
        <div className="flex items-center gap-2">
          {PEN_COLORS.map((c) => {
            const active = !isEraser && penColor === c.value;
            return (
              <button
                key={c.value}
                type="button"
                aria-label={c.label}
                onClick={() => {
                  setIsEraser(false);
                  setPenColor(c.value);
                }}
                className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center transition cursor-pointer ${
                  active ? 'bg-white ring-2 ring-[#1D4ED8] shadow-xs' : 'hover:bg-white'
                }`}
              >
                <span
                  className="w-5 h-5 rounded-full border border-slate-300"
                  style={{ backgroundColor: c.value }}
                />
              </button>
            );
          })}

          <div className="h-6 w-px bg-slate-200 mx-0.5" aria-hidden="true" />

          {STROKE_SIZES.map((s) => {
            const active = !isEraser && penWidth === s.value;
            return (
              <button
                key={s.value}
                type="button"
                aria-label={`${s.label} stroke`}
                onClick={() => {
                  setIsEraser(false);
                  setPenWidth(s.value);
                }}
                className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center transition cursor-pointer ${
                  active ? 'bg-white text-[#1D4ED8] ring-2 ring-[#1D4ED8] shadow-xs' : 'text-slate-600 hover:bg-white'
                }`}
              >
                <span
                  className="rounded-full bg-current"
                  style={{ width: s.value + 5, height: s.value + 5 }}
                />
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsEraser((v) => !v)}
            className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
              isEraser
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            {isEraser ? <PenTool className="w-4 h-4" /> : <Eraser className="w-4 h-4" />}
            <span>{isEraser ? 'Pen' : 'Eraser'}</span>
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={strokes.length === 0}
            aria-label="Undo last stroke"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={strokes.length === 0}
            aria-label="Clear pad"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-white border border-slate-200 text-rose-600 hover:bg-rose-50 disabled:opacity-40 cursor-pointer shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Trace toggle if targetText exists */}
      {targetText && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <p className="font-medium">
            Target: <span className="text-slate-900 font-semibold">{targetText}</span>
          </p>
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className="min-h-[36px] px-3 rounded-lg bg-slate-100 text-slate-700 hover:text-slate-900 font-medium cursor-pointer whitespace-nowrap shrink-0"
          >
            {showGuide ? 'Hide Trace Guide' : 'Show Trace Guide'}
          </button>
        </div>
      )}

      {/* Touch / Stylus Drawing Paper */}
      <div
        ref={wrapperRef}
        className="w-full rounded-2xl border-2 border-slate-200 overflow-hidden bg-white shadow-inner"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          style={{ touchAction: 'none' }}
          className="block w-full cursor-crosshair select-none"
        />
      </div>

      <p className="text-[11px] text-slate-500">
        Draw with your finger or stylus directly on the lined paper above, then ask AI Teacher to read and check it.
      </p>

      {/* Primary Action CTA */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCheckHandwriting}
          disabled={checking || strokes.filter((s) => !s.isEraser).length === 0}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
        >
          {checking ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Checking Handwriting...</span>
            </>
          ) : (
            <>
              <PenTool className="w-4 h-4" />
              <span>Check with AI Teacher</span>
            </>
          )}
        </button>
      </div>

      {/* Inline Real Error Display */}
      {checkError && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3">
          <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <p className="text-sm text-rose-900">{checkError}</p>
        </div>
      )}

      {/* AI Teacher Evaluation Result */}
      {result && (
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {result.isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-amber-600 shrink-0" />
              )}
              <span className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                Score: {result.score}%
              </span>
            </div>
            <VoiceButton
              text={result.voiceScript || result.feedbackSi}
              label="ප්‍රතිචාරය අහන්න"
              language="mixed"
              speed={voiceSpeed}
              onError={onToast}
            />
          </div>

          <div className="rounded-xl bg-white border border-slate-200/80 p-3.5 text-sm">
            <p className="text-xs font-medium text-slate-500 mb-0.5">What AI Teacher read:</p>
            <p className="font-semibold text-slate-900">
              {result.detectedText || '(Unclear text — try writing a little larger)'}
            </p>
          </div>

          <p className="text-sm text-slate-800 sinhala-text">{result.feedbackSi}</p>

          <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 text-xs text-slate-700">
            <p><strong>Neatness:</strong> {result.neatnessNote}</p>
            <p className="sinhala-text"><strong>Tip:</strong> {result.correctionTip}</p>
          </div>
        </div>
      )}
    </div>
  );
};
