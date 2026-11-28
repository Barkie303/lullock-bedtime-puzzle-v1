// Lullock's sound, all of it made in the browser: a low warm pad that
// hums under the session and a soft bell each time a ring settles. The
// volume follows the dusk, so the game gets quieter as it gets darker.
// Nothing is loaded, nothing is recorded; the context only starts after
// the player's first gesture, as browsers require.
export function createAudio() {
  return { ctx: null, master: null, pad: null, enabled: true, ready: false };
}

export function initAudio(audio) {
  if (audio.ready) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(master);
    const voices = [110, 164.81, 220].map((freq, index) => {
      const osc = ctx.createOscillator();
      osc.type = index === 2 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.value = index === 2 ? 0.05 : 0.09;
      osc.connect(gain);
      gain.connect(filter);
      osc.start();
      return osc;
    });
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 130;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    audio.ctx = ctx;
    audio.master = master;
    audio.pad = voices;
    audio.ready = true;
  } catch {
    audio.ready = false;
  }
}

export function resumeAudio(audio) {
  if (!audio.ready || !audio.ctx) return;
  if (audio.ctx.state === 'suspended') audio.ctx.resume().catch(() => {});
}

export function setAudioVolume(audio, volume) {
  if (!audio.ready || !audio.ctx || !audio.master) return;
  const target = audio.enabled ? volume : 0;
  audio.master.gain.setTargetAtTime(target, audio.ctx.currentTime, 0.8);
}

/** One soft bell, its pitch a little higher for each ring that settles. */
export function playChime(audio, step) {
  if (!audio.ready || !audio.ctx || !audio.enabled) return;
  const ctx = audio.ctx;
  const base = [392, 440, 523.25][Math.min(step, 2)];
  const partials = [
    [base, 0.16],
    [base * 2, 0.05],
    [base * 2.76, 0.02],
  ];
  for (const [freq, level] of partials) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(level, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 3.2);
    osc.connect(gain);
    gain.connect(audio.master);
    osc.start();
    osc.stop(ctx.currentTime + 3.4);
  }
}

export function toggleAudio(audio) {
  audio.enabled = !audio.enabled;
  return audio.enabled;
}
