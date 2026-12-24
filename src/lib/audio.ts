let currentAudio: HTMLAudioElement | null = null;
let currentOwnerId: string | null = null;
let ttsQuotaBlockedUntil = 0;

const audioCache = new Map<string, string>();
const listeners = new Set<(activeOwnerId: string | null, status: 'idle' | 'loading' | 'playing') => void>();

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

function containsSinhala(text: string): boolean {
  return /[\u0D80-\u0DFF]/.test(text);
}

function pickBestBrowserVoice(language: 'si-LK' | 'en-US' | 'mixed', text: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const wantsSinhala = language === 'si-LK' || (language === 'mixed' && containsSinhala(text));
  if (wantsSinhala) {
    const exactSi = voices.find((v) => v.lang.toLowerCase() === 'si-lk');
    if (exactSi) return exactSi;
    const anySi = voices.find((v) => v.lang.toLowerCase().startsWith('si') || v.name.toLowerCase().includes('sinhala'));
    if (anySi) return anySi;
  }

  const slEn = voices.find((v) => v.lang.toLowerCase() === 'en-lk' || v.lang.toLowerCase() === 'en-in');
  if (slEn) return slEn;
  const gbEn = voices.find((v) => v.lang.toLowerCase() === 'en-gb');
  if (gbEn) return gbEn;
  const anyEn = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
  return anyEn || voices[0] || null;
}

function speakWithBrowserFallback(
  text: string,
  ownerId: string | null,
  language: 'si-LK' | 'en-US' | 'mixed',
  speed: number,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: (msg: string) => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.slice(0, 1200));
    const voice = pickBestBrowserVoice(language, text);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = language === 'si-LK' || containsSinhala(text) ? 'si-LK' : 'en-US';
    }
    utterance.rate = Math.min(1.6, Math.max(0.65, speed));
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      if (ownerId && currentOwnerId !== ownerId) return;
      notifyListeners(ownerId, 'playing');
      onStart?.();
    };
    utterance.onend = () => {
      if (currentOwnerId === ownerId) {
        currentOwnerId = null;
        notifyListeners(null, 'idle');
      }
      onEnd?.();
    };
    utterance.onerror = () => {
      if (currentOwnerId === ownerId) {
        currentOwnerId = null;
        notifyListeners(null, 'idle');
      }
      onError?.('Device voice unavailable. Try again in a moment.');
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
    // Some Android browsers don't fire onstart immediately; ensure UI transitions cleanly
    notifyListeners(ownerId, 'playing');
    onStart?.();
    return true;
  } catch {
    return false;
  }
}

export async function playTeacherVoice(
  rawText: string,
  options?: {
    ownerId?: string;
    language?: 'si-LK' | 'en-US' | 'mixed';
    speed?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (msg: string) => void;
  }
): Promise<void> {
  const text = cleanTextForSpeech(rawText);
  if (!text) return;

  stopVoicePlayback();
  const ownerId = options?.ownerId ?? `voice-${Date.now()}`;
  const language = options?.language || (containsSinhala(text) ? 'mixed' : 'en-US');
  const speed = options?.speed || 1.0;
  const cacheKey = `${language}:${text.slice(0, 240)}:${text.length}`;

  currentOwnerId = ownerId;
  notifyListeners(ownerId, 'loading');

  // If server TTS recently returned 429/quota or offline, go straight to browser Sinhala voice fallback
  const canTryServerTts = Date.now() > ttsQuotaBlockedUntil && (typeof navigator === 'undefined' || navigator.onLine !== false);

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
        // Cool down server TTS briefly while keeping instant device voice working
        ttsQuotaBlockedUntil = Date.now() + 5 * 60 * 1000;
        throw new Error('TTS_FALLBACK');
      }

      if (!res.ok) {
        throw new Error('TTS_FALLBACK');
      }

      const data = await res.json();
      if (!data.audioBase64) {
        throw new Error('TTS_FALLBACK');
      }
      dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
      if (audioCache.size > 50) {
        const firstKey = audioCache.keys().next().value;
        if (firstKey) audioCache.delete(firstKey);
      }
      audioCache.set(cacheKey, dataUrl);
    }

    // Check user didn't stop or switch buttons while fetching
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
        if (currentAudio === audio) {
          currentAudio = null;
        }
        const ok = speakWithBrowserFallback(
          text,
          ownerId,
          language,
          speed,
          options?.onStart,
          options?.onEnd,
          options?.onError
        );
        if (!ok) {
          currentOwnerId = null;
          notifyListeners(null, 'idle');
          options?.onError?.('Could not play audio clip.');
          options?.onEnd?.();
        }
      };

      notifyListeners(ownerId, 'playing');
      options?.onStart?.();
      await audio.play();
      return;
    }

    // Otherwise use browser Web Speech API fallback immediately
    const ok = speakWithBrowserFallback(
      text,
      ownerId,
      language,
      speed,
      options?.onStart,
      options?.onEnd,
      options?.onError
    );
    if (!ok) {
      throw new Error('Voice model unavailable on this device.');
    }
  } catch {
    if (currentOwnerId !== ownerId) return;
    const ok = speakWithBrowserFallback(
      text,
      ownerId,
      language,
      speed,
      options?.onStart,
      options?.onEnd,
      options?.onError
    );
    if (!ok) {
      currentOwnerId = null;
      notifyListeners(null, 'idle');
      options?.onError?.('Voice playback unavailable right now.');
      options?.onEnd?.();
    }
  }
}
