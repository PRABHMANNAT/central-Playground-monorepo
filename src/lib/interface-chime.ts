export function playChime(ctx: AudioContext, frequencies: number[], volume: number) {
  if (ctx.state !== 'running') return;
  frequencies.forEach((frequency, i) => {
    const start = ctx.currentTime + i * 0.09;
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
    tone.connect(gain);
    gain.connect(ctx.destination);
    tone.onended = () => {
      tone.disconnect();
      gain.disconnect();
    };
    tone.start(start);
    tone.stop(start + 0.15);
  });
}
