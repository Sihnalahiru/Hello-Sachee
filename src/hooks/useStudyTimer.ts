import { useEffect, useRef } from 'react';
import { SubjectId } from '../types';

interface UseStudyTimerOptions {
  activeSubjectId: SubjectId | null;
  enabled: boolean;
  onTickSeconds: (deltaSeconds: number, subjectId: SubjectId | null) => void;
}

/**
 * Tracks active visible study seconds and flushes accumulated time every 15 seconds
 * (and immediately when tab becomes hidden or unmounts).
 */
export function useStudyTimer({ activeSubjectId, enabled, onTickSeconds }: UseStudyTimerOptions) {
  const bufferedRef = useRef(0);
  const subjectRef = useRef<SubjectId | null>(activeSubjectId);
  const callbackRef = useRef(onTickSeconds);

  useEffect(() => {
    subjectRef.current = activeSubjectId;
  }, [activeSubjectId]);

  useEffect(() => {
    callbackRef.current = onTickSeconds;
  }, [onTickSeconds]);

  useEffect(() => {
    if (!enabled) return;

    const flush = () => {
      if (bufferedRef.current > 0) {
        const delta = bufferedRef.current;
        bufferedRef.current = 0;
        callbackRef.current(delta, subjectRef.current);
      }
    };

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        bufferedRef.current += 1;
        if (bufferedRef.current >= 10) {
          flush();
        }
      }
    }, 1000);

    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') {
        flush();
      }
    };

    const handleBeforeUnload = () => flush();

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      flush();
    };
  }, [enabled]);
}
