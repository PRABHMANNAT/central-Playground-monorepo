// A brief rising major chord, kept softer than speech. The caller gates playback
// on a new hand event, an unlocked audio context and the listener's preference.
export function playHandRaiseChime(ctx: AudioContext) {
  if (ctx.state !== 'running') return;
  [587.33, 739.99, 880].forEach((frequency, index) => {
    const start = ctx.currentTime + index * 0.065;
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    tone.type = 'sine';
    tone.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.026 - index * 0.004, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
    tone.connect(gain);
    gain.connect(ctx.destination);
    tone.onended = () => {
      tone.disconnect();
      gain.disconnect();
    };
    tone.start(start);
    tone.stop(start + 0.26);
  });
}
