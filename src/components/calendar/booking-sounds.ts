'use client';

import { useEffect, useRef, useState } from 'react';
import { playChime } from '@/lib/interface-chime';

const preferenceKey = 'meet-booking-sounds';
const tones = {
  date: { notes: [587.33], volume: 0.04 },
  time: { notes: [659.25, 783.99], volume: 0.04 },
  scroll: { notes: [392], volume: 0.018 },
};
type Feedback = keyof typeof tones;

export function useBookingSounds() {
  const [enabled, setEnabled] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const lastScroll = useRef(-Infinity);

  useEffect(() => {
    try {
      setEnabled(localStorage.getItem(preferenceKey) === 'on');
    } catch {
      // Sound can still be enabled for this page.
    }
    return () => {
      if (audio.current) void audio.current.close().catch(() => {});
      audio.current = null;
    };
  }, []);

  function emit(feedback: Feedback) {
    const { notes, volume } = tones[feedback];
    try {
      if (feedback === 'scroll') {
        const now = performance.now();
        if (audio.current?.state !== 'running' || now - lastScroll.current < 140) return;
        lastScroll.current = now;
        playChime(audio.current, notes, volume);
        return;
      }
      const context = (audio.current ??= new AudioContext());
      if (context.state === 'running') playChime(context, notes, volume);
      else
        void context
          .resume()
          .then(() => playChime(context, notes, volume))
          .catch(() => {});
    } catch {
      // Audio is optional, so booking should continue if the browser blocks it.
    }
  }

  function toggle() {
    const next = !enabled;
    setEnabled(next);
    try {
      localStorage.setItem(preferenceKey, next ? 'on' : 'off');
    } catch {
      // Keep the current setting even when storage is blocked.
    }
    if (next) emit('date');
    else if (audio.current?.state === 'running') void audio.current.suspend().catch(() => {});
  }

  return {
    enabled,
    toggle,
    play: (feedback: Feedback) => {
      if (enabled) emit(feedback);
    },
  };
}
