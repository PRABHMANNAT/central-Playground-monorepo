'use client';
import { useEffect, useRef, useState } from 'react';
import type { Poll } from '@/lib/types';
import { playChime } from '@/lib/interface-chime';

const preference = 'meet-poll-sounds';
export function usePollSounds(polls: Poll[] | undefined, me: string | undefined) {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(preference) !== 'off';
    } catch {
      return true;
    }
  });
  const audio = useRef<AudioContext | null>(null);
  const previous = useRef<Poll[] | undefined>(undefined);
  useEffect(() => {
    if (!enabled || typeof AudioContext === 'undefined') return;
    const unlock = () => {
      try {
        const ctx = (audio.current ??= new AudioContext());
        void ctx.resume().catch(() => {});
      } catch {}
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    if (navigator.userActivation?.hasBeenActive) unlock();
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      if (audio.current) void audio.current.close().catch(() => {});
      audio.current = null;
    };
  }, [enabled]);
  useEffect(() => {
    const before = previous.current;
    previous.current = polls;
    const ctx = audio.current;
    if (!before || !polls || !me || !enabled || ctx?.state !== 'running') return;
    let frequencies: number[] = [];
    for (const p of polls) {
      const old = before.find((item) => item.id === p.id);
      if (!old) frequencies = [523, 659];
      else if (!old.closed && p.closed) frequencies = [523, 392];
      else if (p.votes[me] !== old.votes[me]) frequencies = [784];
    }
    playChime(ctx, frequencies, 0.045);
  }, [polls, me, enabled]);
  return {
    enabled,
    toggle() {
      setEnabled(!enabled);
      try {
        localStorage.setItem(preference, enabled ? 'off' : 'on');
      } catch {}
    },
  };
}
