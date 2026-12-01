// Separate attacks make the two notes recognizable during conversation.
export function playHandRaiseChime(ctx: AudioContext) {
  if (ctx.state !== 'running') return;
  const onset = ctx.currentTime;
  [659.25, 987.77].forEach((frequency, index) => {
    const start = onset + index * 0.15;
    const end = start + (index === 0 ? 0.23 : 0.4);
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    tone.type = index === 0 ? 'triangle' : 'sine';
    tone.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.11, start + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.055, start + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    tone.connect(gain);
    gain.connect(ctx.destination);
    tone.onended = () => {
      tone.disconnect();
      gain.disconnect();
    };
    tone.start(start);
    tone.stop(end + 0.01);
  });
}
