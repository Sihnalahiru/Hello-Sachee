import React, { useEffect, useId, useState } from 'react';
import { Loader2, Square, Volume2 } from 'lucide-react';
import { playTeacherVoice, stopVoicePlayback, subscribeVoiceState } from '../lib/audio';

interface VoiceButtonProps {
  text: string;
  label?: string;
  language?: 'si-LK' | 'en-US' | 'mixed';
  speed?: number;
  variant?: 'primary' | 'subtle' | 'icon';
  onError?: (msg: string) => void;
}

export const VoiceButton: React.FC<VoiceButtonProps> = ({
  text,
  label = 'අහන්න',
  language = 'mixed',
  speed = 1.0,
  variant = 'subtle',
  onError,
}) => {
  const ownerId = useId();
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing'>('idle');

  useEffect(() => {
    return subscribeVoiceState((activeOwner, activeStatus) => {
      if (activeOwner === ownerId) {
        setStatus(activeStatus);
      } else {
        setStatus('idle');
      }
    });
  }, [ownerId]);

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (status === 'playing' || status === 'loading') {
      stopVoicePlayback();
      setStatus('idle');
      return;
    }

    setStatus('loading');
    await playTeacherVoice(text, {
      ownerId,
      language,
      speed,
      onStart: () => setStatus('playing'),
      onEnd: () => setStatus('idle'),
      onMissingSinhalaVoice: () => setStatus('idle'),
      onError: (msg) => {
        setStatus('idle');
        onError?.(msg);
      },
    });
  };

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleToggle}
        title={status === 'playing' ? 'නවත්වන්න' : label}
        aria-label={status === 'playing' ? 'නවත්වන්න' : label}
        className={`inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-xl transition cursor-pointer shrink-0 ${
          status === 'playing'
            ? 'bg-[#1D4ED8] text-white'
            : status === 'loading'
            ? 'bg-blue-50 text-[#1D4ED8]'
            : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-[#1D4ED8]'
        }`}
      >
        {status === 'loading' ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : status === 'playing' ? (
          <Square className="w-3.5 h-3.5 fill-current" />
        ) : (
          <Volume2 className="w-4 h-4" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={status === 'playing' ? 'නවත්වන්න' : label}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] px-3.5 text-xs ${
        variant === 'primary'
          ? status === 'playing'
            ? 'bg-slate-900 text-white'
            : 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
          : status === 'playing'
          ? 'bg-blue-50 text-[#1D4ED8] border border-blue-200'
          : 'bg-slate-100 text-slate-800 hover:bg-blue-50 hover:text-[#1D4ED8]'
      }`}
    >
      {status === 'loading' ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
      ) : status === 'playing' ? (
        <Square className="w-3 h-3 fill-current shrink-0" />
      ) : (
        <Volume2 className="w-3.5 h-3.5 shrink-0" />
      )}
      <span>{status === 'loading' ? 'පොඩ්ඩක් ඉන්න…' : status === 'playing' ? 'නවත්වන්න' : label}</span>
    </button>
  );
};
