'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { playHandRaiseChime } from '@/lib/hand-raise-chime';
import type { Event } from '@/lib/types';

const preference = 'meet-hand-sounds';

export function useHandSounds(events: Event[] | undefined, clockOffset = 0) {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(preference) !== 'off';
    } catch {
      return true;
    }
  });
  const audio = useRef<AudioContext | null>(null);
  const lastSeen = useRef<number | null>(null);
  const prepare = useCallback(() => {
    if (!enabled || typeof AudioContext === 'undefined') return;
    try {
      const ctx = (audio.current ??= new AudioContext());
      void ctx.resume().catch(() => {});
    } catch {}
  }, [enabled]);

  useEffect(() => {
    window.addEventListener('pointerdown', prepare);
    window.addEventListener('keydown', prepare);
    if (navigator.userActivation?.hasBeenActive) prepare();
    return () => {
      window.removeEventListener('pointerdown', prepare);
      window.removeEventListener('keydown', prepare);
      if (audio.current) void audio.current.close().catch(() => {});
      audio.current = null;
    };
  }, [prepare]);

  useEffect(() => {
    if (!events) return;
    const before = lastSeen.current;
    lastSeen.current = Math.max(before ?? 0, ...events.map((event) => event.id));
    if (before === null || !enabled) return;
    const now = Date.now() + clockOffset;
    const raised = events.some(
      (event) =>
        event.id > before &&
        event.kind === 'hand' &&
        event.payload.raised === true &&
        now - event.created < 10_000,
    );
    if (raised && audio.current) playHandRaiseChime(audio.current);
  }, [events, clockOffset, enabled]);

  return {
    enabled,
    prepare,
    toggle() {
      setEnabled(!enabled);
      try {
        localStorage.setItem(preference, enabled ? 'off' : 'on');
      } catch {}
    },
  };
}
