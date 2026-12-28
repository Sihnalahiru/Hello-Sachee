import React, { useRef, useState } from 'react';
import { CheckCircle2, Loader2, Mic, RotateCcw, Square } from 'lucide-react';
import { SpeechEvaluationResult } from '../types';
import { VoiceButton } from './VoiceButton';

interface SpeakingEvaluatorProps {
  subjectName: string;
  readingPassage: string;
  speakingPrompt: string;
  voiceSpeed: number;
  onEvaluated: (mode: 'reading' | 'speaking', score: number) => void;
  onToast: (msg: string) => void;
}

export const SpeakingEvaluator: React.FC<SpeakingEvaluatorProps> = ({
  subjectName,
  readingPassage,
  speakingPrompt,
  voiceSpeed,
  onEvaluated,
  onToast,
}) => {
  const [mode, setMode] = useState<'reading' | 'speaking'>('reading');
  const [recording, setRecording] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [result, setResult] = useState<SpeechEvaluationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const targetText = mode === 'reading' ? readingPassage : speakingPrompt;

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startRecording = async () => {
    setErrorMsg('');
    setResult(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg('Microphone recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const mimeType = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stopTimer();
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 800) {
          setErrorMsg('Recording was too short. Please try speaking for a few seconds.');
          return;
        }
        await submitAudio(blob, recorder.mimeType || 'audio/webm');
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setSeconds(0);
      timerRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setErrorMsg('Please allow microphone access so Hello Sachee can listen and evaluate your speaking.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const submitAudio = async (blob: Blob, mimeType: string) => {
    setEvaluating(true);
    setErrorMsg('');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
      const base64 = dataUrl.split(',')[1] || '';

      const res = await fetch('/api/ai/evaluate-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64: base64,
          mimeType,
          mode,
          subject: subjectName,
          targetText,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not evaluate recording.');

      setResult(data as SpeechEvaluationResult);
      onEvaluated(mode, Number(data.overallScore) || 0);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Evaluation failed.');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
        <button
          onClick={() => {
            setMode('reading');
            setResult(null);
            setErrorMsg('');
          }}
          className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium transition cursor-pointer ${
            mode === 'reading' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Reading Aloud
        </button>
        <button
          onClick={() => {
            setMode('speaking');
            setResult(null);
            setErrorMsg('');
          }}
          className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium transition cursor-pointer ${
            mode === 'speaking' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Speaking Prompt
        </button>
      </div>

      {/* Prompt Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {mode === 'reading' ? 'Read this passage clearly aloud' : 'Answer out loud in your own words'}
            </p>
            <p className="text-xs text-slate-500 sinhala-text">
              {mode === 'reading'
                ? 'මුලින්ම Listen ඔබලා උච්චාරණය අහන්න. ඊටපස්සේ Record ඔබලා හඬ නගා කියවන්න.'
                : 'ප්‍රශ්නයට ඉංග්‍රීසියෙන් (හෝ විෂයය අනුව සිංහලෙන්) වාක්‍ය 3-5ක් කතා කරන්න.'}
            </p>
          </div>
          <VoiceButton
            text={targetText}
            label="Hear Model Voice"
            language={subjectName.toLowerCase().includes('english') ? 'mixed' : 'si-LK'}
            speed={voiceSpeed}
            onError={onToast}
          />
        </div>

        <p className="text-base sm:text-lg leading-relaxed text-slate-900 font-medium bg-slate-50 p-5 rounded-xl border border-slate-100">
          {targetText}
        </p>

        {/* Record Controls */}
        <div className="pt-2 flex flex-wrap items-center gap-4">
          {!recording ? (
            <button
              onClick={startRecording}
              disabled={evaluating}
              className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] disabled:opacity-50 cursor-pointer transition"
            >
              <Mic className="w-4 h-4" />
              <span>{result ? 'Record Again' : 'Start Recording'}</span>
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 cursor-pointer transition"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span className="font-mono tabular-nums">Stop & Evaluate ({seconds}s)</span>
            </button>
          )}

          {evaluating && (
            <span className="inline-flex items-center gap-2 text-sm text-slate-600">
              <Loader2 className="w-4 h-4 animate-spin text-[#1D4ED8]" />
              <span>Listening & grading pronunciation...</span>
            </span>
          )}
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Evaluation Result */}
      {result && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              <div>
                <h3 className="text-lg font-bold text-slate-900">Your Evaluation</h3>
                <p className="text-xs text-slate-500">Great effort, Sachee!</p>
              </div>
            </div>
            <VoiceButton
              text={result.voiceScript || result.feedbackSi}
              label="ගුරු ප්‍රතිචාරය අහන්න"
              language={subjectName.toLowerCase().includes('english') ? 'mixed' : 'si-LK'}
              speed={voiceSpeed}
              variant="primary"
              onError={onToast}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-slate-50 p-4 text-center">
              <p className="text-xs text-slate-500">Overall</p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#1D4ED8]">{result.overallScore}%</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 text-center">
              <p className="text-xs text-slate-500">Fluency</p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">{result.fluencyScore}%</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 text-center">
              <p className="text-xs text-slate-500">Clarity</p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-emerald-700">{result.clarityScore}%</p>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs font-semibold text-slate-500">What we heard</p>
              <p className="mt-1 text-slate-800 italic">“{result.transcript || 'No clear speech captured'}”</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Teacher Feedback (Sinhala + English)</p>
              <p className="mt-1 text-slate-800 sinhala-text">{result.feedbackSi}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Strengths</p>
              <p className="mt-1 text-slate-700">{result.strengths}</p>
            </div>
            {result.wordsToPractice && result.wordsToPractice.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-500">Words to practice</p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {result.wordsToPractice.map((w, i) => (
                    <button
                      key={`${w}-${i}`}
                      onClick={() => onToast(`Tap Listen to practice "${w}"`)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 rounded-lg px-3 py-1.5 cursor-pointer"
                    >
                      <span>{w}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500">Model example: {result.suggestedResponse}</p>
              <button
                onClick={() => {
                  setResult(null);
                  setErrorMsg('');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Try again</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
