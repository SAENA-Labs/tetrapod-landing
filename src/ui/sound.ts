// A quiet, slowly detuning chord. No audio assets, network requests or autoplay.
export function startSound() {
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);
  const voices = [73.42, 110, 146.83, 220.2, 293.66].map((frequency, i) => {
    const tone = context.createOscillator();
    const gain = context.createGain();
    const pan = context.createStereoPanner();
    tone.frequency.value = frequency;
    gain.gain.value = 0.043 / (1 + i * 0.6);
    pan.pan.value = Math.sin(i * 3.8) * 0.72;
    tone.connect(gain).connect(pan).connect(master);
    const swell = context.createOscillator();
    const depth = context.createGain();
    swell.frequency.value = 0.035 + i * 0.013;
    depth.gain.value = gain.gain.value * 0.78;
    swell.connect(depth).connect(gain.gain);
    tone.start();
    swell.start();
    return tone;
  });
  master.gain.setTargetAtTime(0.85, context.currentTime, 0.35);

  return {
    resume: () => context.resume(),
    chapter(index: number) {
      const chord = [0, -500, -200, 200, -300][index];
      voices.forEach((voice, i) => {
        voice.detune.setTargetAtTime(chord + i * 0.9, context.currentTime, 0.6);
      });
    },
    pause(muted: boolean) {
      master.gain.setTargetAtTime(muted ? 0 : 0.85, context.currentTime, 0.1);
    },
    stop() {
      master.gain.setTargetAtTime(0, context.currentTime, 0.035);
      window.setTimeout(() => void context.close(), 200);
    },
  };
}
