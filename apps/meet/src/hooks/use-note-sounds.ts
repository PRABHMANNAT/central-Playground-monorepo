'use client';
import { useEffect, useRef, useState } from 'react';
import { playChime } from '@/lib/interface-chime';

const preference = 'meet-note-sounds';
const cues = { share: [523, 698], stop: [698, 523], access: [622] };
export function useNoteSounds() {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(preference) !== 'off';
    } catch {
      return true;
    }
  });
  const audio = useRef<AudioContext | null>(null);
  useEffect(
    () => () => {
      const ctx = audio.current;
      audio.current = null;
      if (ctx) void ctx.close().catch(() => {});
    },
    [enabled],
  );

  // Unlock audio during the click, then play only once the action succeeds.
  function prepare(cue: keyof typeof cues) {
    if (!enabled || typeof AudioContext === 'undefined') return;
    try {
      const ctx = (audio.current ??= new AudioContext());
      const ready = ctx.resume().then(
        () => true,
        () => false,
      );
      return () =>
        void ready.then((ok) => {
          if (ok && audio.current === ctx) playChime(ctx, cues[cue], 0.025);
        });
    } catch {
      return;
    }
  }
  function toggle() {
    setEnabled(!enabled);
    try {
      localStorage.setItem(preference, enabled ? 'off' : 'on');
    } catch {}
  }
  return { enabled, toggle, prepare };
}
