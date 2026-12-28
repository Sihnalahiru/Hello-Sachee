import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Volume2, X } from 'lucide-react';
import {
  SINHALA_VOICE_INSTALL_STEPS,
  SINHALA_VOICE_TEST_SENTENCE,
  getVoiceStatus,
  onMissingSinhalaVoiceGlobal,
  onVoicesChanged,
  playTeacherVoice,
  waitForVoices,
  type VoiceStatus,
} from '../lib/audio';

/**
 * Sinhala-first install guidance. Shown instead of ever playing Sinhala
 * lessons with an English voice (Lahiru's rule, 28 Dec 2026): if the device
 * has no Sinhala voice, nothing plays in English — this prompt explains how
 * to download the Sinhala voice, with a test + re-check button.
 */
export const SinhalaVoicePrompt: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<VoiceStatus | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    return onMissingSinhalaVoiceGlobal(() => {
      setStatus(getVoiceStatus());
      setOpen(true);
    });
  }, []);

  const recheck = useCallback(async () => {
    setChecking(true);
    const next = await waitForVoices(2500);
    setStatus(next);
    setChecking(false);
    if (next.hasSinhalaVoice) {
      void playTeacherVoice(SINHALA_VOICE_TEST_SENTENCE, {
        ownerId: 'sinhala-voice-test',
        language: 'si-LK',
      });
    }
  }, []);

  if (!open) return null;
  const found = status?.hasSinhalaVoice;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/60 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="සිංහල හඬ download කරන්න"
    >
      <div className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-black text-slate-900 sinhala-text">
            සිංහල හඬ download කරන්න
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="වසන්න"
            className="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-slate-700 cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {found ? (
          <p className="text-sm font-bold text-emerald-700 sinhala-text">
            හරි! සිංහල හඬ හමු වුණා: {status?.sinhalaVoiceName}. දැන් පාඩම සිංහලෙන් ඇහෙයි.
          </p>
        ) : (
          <>
            <p className="text-sm leading-6 text-slate-700 sinhala-text">
              මේ phone එකේ සිංහල හඬක් (Sinhala voice) නැහැ. ඒ නිසා පාඩම English හඬින් කියවන්නේ
              නැහැ — සිංහල හඬ download කළාම මුළු පාඩමම සිංහල ගුරු හඬින් ඇහෙයි.
            </p>
            <div className="space-y-3 text-sm leading-6 text-slate-800">
              <div>
                <p className="font-black sinhala-text">iPhone නම්:</p>
                <ol className="list-decimal pl-5 sinhala-text">
                  {SINHALA_VOICE_INSTALL_STEPS.iphone.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
              <div>
                <p className="font-black sinhala-text">Android නම්:</p>
                <ol className="list-decimal pl-5 sinhala-text">
                  {SINHALA_VOICE_INSTALL_STEPS.android.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </>
        )}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void recheck()}
            disabled={checking}
            className="inline-flex items-center gap-2 min-h-[48px] px-4 rounded-xl bg-[#E9843E] text-white text-sm font-black disabled:opacity-60 cursor-pointer sinhala-text"
          >
            <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />
            ආයෙත් පරීක්ෂා කරන්න
          </button>
          <button
            type="button"
            onClick={() =>
              void playTeacherVoice(SINHALA_VOICE_TEST_SENTENCE, {
                ownerId: 'sinhala-voice-test',
                language: 'si-LK',
              })
            }
            className="inline-flex items-center gap-2 min-h-[48px] px-4 rounded-xl bg-slate-900 text-white text-sm font-black cursor-pointer sinhala-text"
          >
            <Volume2 className="h-4 w-4" />
            හඬ test කරන්න
          </button>
          {found && (
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="min-h-[48px] px-4 rounded-xl bg-emerald-600 text-white text-sm font-black cursor-pointer sinhala-text"
            >
              හරි, පාඩමට යමු
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/** Voice Settings section for the Settings/Profile screen. */
export const SinhalaVoiceSettings: React.FC<{ voiceSpeed?: number }> = ({ voiceSpeed = 1 }) => {
  const [status, setStatus] = useState<VoiceStatus>(() => getVoiceStatus());
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const update = () => setStatus(getVoiceStatus());
    update();
    const off = onVoicesChanged(update);
    const timer = window.setTimeout(update, 800);
    return () => {
      off();
      window.clearTimeout(timer);
    };
  }, []);

  const recheck = async () => {
    setChecking(true);
    setStatus(await waitForVoices(2500));
    setChecking(false);
  };

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-3">
      <h3 className="text-sm font-black text-slate-900 sinhala-text">
        සිංහල ගුරු හඬ · Sinhala Teacher Voice
      </h3>
      {status.hasSinhalaVoice ? (
        <p className="text-sm font-bold text-emerald-700 sinhala-text">
          හඬ: {status.sinhalaVoiceName} ✓ — පාඩම් සිංහලෙන් ඇහෙයි.
        </p>
      ) : (
        <div className="space-y-2 text-sm leading-6 text-slate-800">
          <p className="font-bold text-amber-900 sinhala-text">
            මේ උපාංගයේ සිංහල හඬක් නැහැ. සිංහල හඬ download කරනකම් පාඩම් English හඬින් කියවන්නේ නැහැ.
          </p>
          <p className="sinhala-text">
            iPhone: Settings → Accessibility → Spoken Content → Voices → Sinhala download කරන්න.
          </p>
          <p className="sinhala-text">
            Android: Settings → Language &amp; input → Text-to-speech → Install voice data → සිංහල
            download කරන්න.
          </p>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() =>
            void playTeacherVoice(SINHALA_VOICE_TEST_SENTENCE, {
              ownerId: 'sinhala-voice-settings-test',
              language: 'si-LK',
              speed: voiceSpeed,
            })
          }
          className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-slate-900 text-white text-xs font-black cursor-pointer sinhala-text"
        >
          <Volume2 className="h-4 w-4" />
          හඬ test කරන්න
        </button>
        <button
          type="button"
          onClick={() => void recheck()}
          disabled={checking}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-black disabled:opacity-60 cursor-pointer sinhala-text"
        >
          <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />
          ආයෙත් පරීක්ෂා කරන්න
        </button>
      </div>
    </div>
  );
};
