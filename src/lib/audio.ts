let currentAudio: HTMLAudioElement | null = null;
let currentOwnerId: string | null = null;
let ttsQuotaBlockedUntil = 0;
let speechQueueToken = 0;

const audioCache = new Map<string, string>();
const listeners = new Set<(activeOwnerId: string | null, status: 'idle' | 'loading' | 'playing') => void>();
const missingSinhalaListeners = new Set<() => void>();

export const SINHALA_VOICE_TEST_SENTENCE =
  'ආයුබෝවන් පුතේ! මම ඔයාගේ සිංහල ගුරුතුමා. දැන් පාඩම සිංහලෙන් අහන්න පුළුවන්.';

export const SINHALA_VOICE_MISSING_MESSAGE =
  'සිංහල හඬ නැහැ — English හඬින් කියවන්නේ නැහැ. සිංහල හඬ download කරන්න. · No Sinhala voice installed, so nothing was played in English.';

export const SINHALA_VOICE_INSTALL_STEPS = {
  iphone: [
    'iPhone Settings අරින්න.',
    'Accessibility → Spoken Content → Voices යන්න.',
    'Sinhala තෝරලා හඬ download කරන්න.',
    'Hello Sachee එකට ඇවිත් "ආයෙත් පරීක්ෂා කරන්න" ඔබන්න.',
  ],
  android: [
    'Android Settings අරින්න.',
    'General management / System → Language & input → Text-to-speech යන්න.',
    'Google Text-to-speech → Install voice data → සිංහල (Sri Lanka) download කරන්න.',
    'Hello Sachee එකට ඇවිත් "ආයෙත් පරීක්ෂා කරන්න" ඔබන්න.',
  ],
};

/** Fired when Sinhala speech was requested but no Sinhala voice exists. */
export function onMissingSinhalaVoiceGlobal(listener: () => void): () => void {
  missingSinhalaListeners.add(listener);
  return () => {
    missingSinhalaListeners.delete(listener);
  };
}

function notifyMissingSinhalaVoice() {
  for (const listener of missingSinhalaListeners) listener();
}

function notifyListeners(ownerId: string | null, status: 'idle' | 'loading' | 'playing') {
  for (const listener of listeners) {
    listener(ownerId, status);
  }
}

export function subscribeVoiceState(
  listener: (activeOwnerId: string | null, status: 'idle' | 'loading' | 'playing') => void
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function cleanTextForSpeech(raw: string): string {
  return raw
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`(.*?)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*•]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stopVoicePlayback(): void {
  speechQueueToken += 1;
  if (currentAudio) {
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  const prevOwner = currentOwnerId;
  currentOwnerId = null;
  if (prevOwner !== null) {
    notifyListeners(null, 'idle');
  }
}

export function pauseVoicePlayback(): void {
  if (currentAudio) currentAudio.pause();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.pause();
  }
}

export function resumeVoicePlayback(): void {
  if (currentAudio) void currentAudio.play().catch(() => undefined);
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.resume();
  }
}

function containsSinhala(text: string): boolean {
  return /[\u0D80-\u0DFF]/.test(text);
}

export interface VoiceStatus {
  supported: boolean;
  hasSinhalaVoice: boolean;
  sinhalaVoiceName: string | null;
  hasEnglishVoice: boolean;
  englishVoiceName: string | null;
}

function normalizeLang(lang: string): string {
  return lang.toLowerCase().replace(/_/g, '-');
}

function findSinhalaVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  return (
    voices.find((v) => normalizeLang(v.lang) === 'si-lk') ||
    voices.find((v) => normalizeLang(v.lang).startsWith('si-') || normalizeLang(v.lang) === 'si') ||
    voices.find((v) => v.name.toLowerCase().includes('sinhala') || v.name.includes('සිංහල')) ||
    voices.find((v) => (v.voiceURI || '').toLowerCase().includes('sinhala')) ||
    null
  );
}

function findEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  return (
    voices.find((v) => normalizeLang(v.lang) === 'en-lk') ||
    voices.find((v) => normalizeLang(v.lang) === 'en-in') ||
    voices.find((v) => normalizeLang(v.lang) === 'en-gb') ||
    voices.find((v) => normalizeLang(v.lang) === 'en-us') ||
    voices.find((v) => normalizeLang(v.lang).startsWith('en')) ||
    null
  );
}

/**
 * Which device voices exist right now. Voices often load asynchronously,
 * so callers should also subscribe with onVoicesChanged().
 * Note: voice quality depends on the device. iPhones may need the Sinhala
 * voice downloaded in Settings > Accessibility > Spoken Content > Voices.
 */
export function getVoiceStatus(): VoiceStatus {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { supported: false, hasSinhalaVoice: false, sinhalaVoiceName: null, hasEnglishVoice: false, englishVoiceName: null };
  }
  const voices = window.speechSynthesis.getVoices();
  const si = findSinhalaVoice(voices);
  const en = findEnglishVoice(voices);
  return {
    supported: true,
    hasSinhalaVoice: Boolean(si),
    sinhalaVoiceName: si ? si.name : null,
    hasEnglishVoice: Boolean(en),
    englishVoiceName: en ? en.name : null,
  };
}

export function onVoicesChanged(listener: () => void): () => void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return () => undefined;
  const synth = window.speechSynthesis;
  synth.addEventListener?.('voiceschanged', listener);
  // Trigger async voice loading on browsers that populate lazily.
  synth.getVoices();
  return () => synth.removeEventListener?.('voiceschanged', listener);
}

/** iOS populates the voice list asynchronously; wait briefly before judging. */
export function waitForVoices(timeoutMs = 1800): Promise<VoiceStatus> {
  const status = getVoiceStatus();
  if (!status.supported || window.speechSynthesis.getVoices().length > 0) {
    return Promise.resolve(status);
  }
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.clearInterval(poll);
      window.clearTimeout(timer);
      resolve(getVoiceStatus());
    };
    const poll = window.setInterval(() => {
      if (window.speechSynthesis.getVoices().length > 0) finish();
    }, 150);
    const timer = window.setTimeout(finish, timeoutMs);
    window.speechSynthesis.addEventListener?.('voiceschanged', finish, { once: true });
    window.speechSynthesis.getVoices();
  });
}

function pickBestBrowserVoice(
  language: 'si-LK' | 'en-US' | 'mixed',
  text: string
): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  // Per-chunk rule (Lahiru, 28 Dec 2026): Sinhala text is spoken ONLY by a
  // Sinhala voice. English terms/vocabulary in a Sinhala lesson, and the
  // English parts of the English subject, use the English voice.
  if (containsSinhala(text)) {
    return findSinhalaVoice(voices);
  }
  void language;
  return findEnglishVoice(voices);
}

/** Split long text into sentence-sized chunks so TTS never truncates. */
export function chunkTextForSpeech(text: string, maxChars = 220): string[] {
  const clean = cleanTextForSpeech(text);
  if (!clean) return [];
  const sentences = clean.match(/[^.!?…।]+[.!?…।]+["'”’)]?\s*|[^.!?…।]+$/g) || [clean];
  const chunks: string[] = [];
  let current = '';
  for (const raw of sentences) {
    const sentence = raw.trim();
    if (!sentence) continue;
    if (sentence.length > maxChars) {
      if (current) { chunks.push(current); current = ''; }
      // Split an over-long sentence on commas/semicolons, then hard-split.
      let rest = sentence;
      while (rest.length > maxChars) {
        let cut = Math.max(rest.lastIndexOf(', ', maxChars), rest.lastIndexOf('; ', maxChars), rest.lastIndexOf(' ', maxChars));
        if (cut < 40) cut = maxChars;
        chunks.push(rest.slice(0, cut + 1).trim());
        rest = rest.slice(cut + 1).trim();
      }
      if (rest) current = rest;
      continue;
    }
    if (current && current.length + 1 + sentence.length > maxChars) {
      chunks.push(current);
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current) chunks.push(current);
  return chunks.filter(Boolean);
}

interface SpeakOptions {
  ownerId: string;
  language: 'si-LK' | 'en-US' | 'mixed';
  speed: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (msg: string) => void;
  onChunk?: (index: number, total: number) => void;
  onMissingSinhalaVoice?: () => void;
}

function speakChunksWithBrowser(chunks: string[], options: SpeakOptions): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  if (!chunks.length) return false;
  const { ownerId, language, speed } = options;
  const token = ++speechQueueToken;
  // HARD GATE: if any chunk is Sinhala and the device has no Sinhala voice,
  // play NOTHING. Previously we still spoke with lang='si-LK' and no voice,
  // so iOS fell back to its default English voice reading Sinhala — exactly
  // what Lahiru heard. Show the install prompt instead.
  if (chunks.some(containsSinhala) && !getVoiceStatus().hasSinhalaVoice) {
    currentOwnerId = null;
    notifyListeners(null, 'idle');
    notifyMissingSinhalaVoice();
    options.onMissingSinhalaVoice?.();
    options.onError?.(SINHALA_VOICE_MISSING_MESSAGE);
    options.onEnd?.();
    return true; // handled — caller must not retry with another voice
  }

  let index = 0;
  let started = false;
  const speakNext = () => {
    if (token !== speechQueueToken || currentOwnerId !== ownerId) return;
    if (index >= chunks.length) {
      currentOwnerId = null;
      notifyListeners(null, 'idle');
      options.onEnd?.();
      return;
    }
    const text = chunks[index];
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickBestBrowserVoice(language, text);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else if (containsSinhala(text)) {
      // Unreachable behind the hard gate; never let the device substitute
      // an English voice for Sinhala text.
      index += 1;
      speakNext();
      return;
    } else {
      utterance.lang = 'en-US';
    }
    // Slightly slower than default for Sinhala teacher narration.
    const baseRate = normalizeLang(utterance.lang).startsWith('si') ? 0.92 : 0.98;
    utterance.rate = Math.min(1.6, Math.max(0.6, baseRate * speed));
    utterance.pitch = 1.0;
    utterance.onstart = () => {
      if (token !== speechQueueToken) return;
      if (!started) {
        started = true;
        notifyListeners(ownerId, 'playing');
        options.onStart?.();
      }
      options.onChunk?.(index, chunks.length);
    };
    utterance.onend = () => {
      if (token !== speechQueueToken) return;
      index += 1;
      speakNext();
    };
    utterance.onerror = (event) => {
      if (token !== speechQueueToken) return;
      // 'interrupted'/'canceled' happen on stop/pause churn — not an error.
      if (event.error === 'interrupted' || event.error === 'canceled') return;
      index += 1;
      if (index < chunks.length) {
        speakNext();
      } else {
        currentOwnerId = null;
        notifyListeners(null, 'idle');
        options.onError?.('හඬ වැඩ කරන්නේ නැහැ. ටිකකින් ආයෙත් උත්සාහ කරන්න. · Device voice unavailable.');
        options.onEnd?.();
      }
    };
    window.speechSynthesis.speak(utterance);
  };

  try {
    window.speechSynthesis.cancel();
    speakNext();
    notifyListeners(ownerId, 'playing');
    return true;
  } catch {
    return false;
  }
}

function speakWithBrowserFallback(text: string, options: SpeakOptions): boolean {
  return speakChunksWithBrowser(chunkTextForSpeech(text), options);
}

export interface PlayTeacherVoiceOptions {
  ownerId?: string;
  language?: 'si-LK' | 'en-US' | 'mixed';
  speed?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (msg: string) => void;
  /** Called as each sentence chunk starts (browser TTS path). */
  onChunk?: (index: number, total: number) => void;
  /** Sinhala was requested but no Sinhala voice is installed on this device. */
  onMissingSinhalaVoice?: () => void;
}

export async function playTeacherVoice(
  rawText: string,
  options?: PlayTeacherVoiceOptions
): Promise<void> {
  const text = cleanTextForSpeech(rawText);
  if (!text) return;

  stopVoicePlayback();
  // Give iOS a moment to populate the voice list before the Sinhala gate
  // decides there is no Sinhala voice.
  if (containsSinhala(text)) await waitForVoices();
  const ownerId = options?.ownerId ?? `voice-${Date.now()}`;
  const language = options?.language || (containsSinhala(text) ? 'mixed' : 'en-US');
  const speed = options?.speed || 1.0;
  const cacheKey = `${language}:${text.slice(0, 240)}:${text.length}`;

  currentOwnerId = ownerId;
  notifyListeners(ownerId, 'loading');

  const speakOptions: SpeakOptions = {
    ownerId,
    language,
    speed,
    onStart: options?.onStart,
    onEnd: options?.onEnd,
    onError: options?.onError,
    onChunk: options?.onChunk,
    onMissingSinhalaVoice: options?.onMissingSinhalaVoice,
  };

  // Server TTS only exists when the app runs with its API server. On the
  // static GitHub Pages build there is no /api, so go straight to the
  // device voice instead of waiting for a 404.
  const isStaticPages =
    typeof window !== 'undefined' && window.location.hostname.endsWith('github.io');
  const canTryServerTts =
    !isStaticPages &&
    Date.now() > ttsQuotaBlockedUntil &&
    (typeof navigator === 'undefined' || navigator.onLine !== false);

  try {
    let dataUrl = audioCache.get(cacheKey);

    if (!dataUrl && canTryServerTts) {
      const res = await fetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.slice(0, 2600),
          language,
          voice: 'Kore',
        }),
      });

      if (res.status === 429) {
        ttsQuotaBlockedUntil = Date.now() + 5 * 60 * 1000;
        throw new Error('TTS_FALLBACK');
      }
      if (!res.ok) throw new Error('TTS_FALLBACK');
      const data = await res.json();
      if (!data.audioBase64) throw new Error('TTS_FALLBACK');
      dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
      if (audioCache.size > 50) {
        const firstKey = audioCache.keys().next().value;
        if (firstKey) audioCache.delete(firstKey);
      }
      audioCache.set(cacheKey, dataUrl);
    }

    if (currentOwnerId !== ownerId) return;

    if (dataUrl) {
      const audio = new Audio(dataUrl);
      audio.playbackRate = speed;
      currentAudio = audio;
      audio.onended = () => {
        if (currentAudio === audio) {
          currentAudio = null;
          currentOwnerId = null;
          notifyListeners(null, 'idle');
        }
        options?.onEnd?.();
      };
      audio.onerror = () => {
        if (currentAudio === audio) currentAudio = null;
        if (!speakWithBrowserFallback(text, speakOptions)) {
          currentOwnerId = null;
          notifyListeners(null, 'idle');
          options?.onError?.('හඬ play කරන්න බැරි වුණා. · Could not play audio clip.');
          options?.onEnd?.();
        }
      };
      notifyListeners(ownerId, 'playing');
      options?.onStart?.();
      await audio.play();
      return;
    }

    if (!speakWithBrowserFallback(text, speakOptions)) {
      throw new Error('හඬ නැහැ. · Voice unavailable on this device.');
    }
  } catch {
    if (currentOwnerId !== ownerId) return;
    if (!speakWithBrowserFallback(text, speakOptions)) {
      currentOwnerId = null;
      notifyListeners(null, 'idle');
      options?.onError?.('දැන් හඬ play කරන්න බැහැ. · Voice playback unavailable right now.');
      options?.onEnd?.();
    }
  }
}
