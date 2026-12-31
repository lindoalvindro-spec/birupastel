// Lightweight Web Audio API micro-sound synthesizer (zero external audio files)

let ctx = null;
let muted = false;

function getContext() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function setSfxMuted(next) {
  muted = Boolean(next);
}

export function unlockSfx() {
  getContext();
}

function playBellTone(freq, { duration = 1.15, gainPeak = 0.06, delay = 0, harmonic = 2.0, harmonicGain = 0.25 } = {}) {
  if (muted) return;
  const audio = getContext();
  if (!audio) return;

  const now = audio.currentTime + delay;

  const osc1 = audio.createOscillator();
  const master = audio.createGain();

  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, now);

  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(gainPeak, now + 0.025);
  master.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc1.connect(master);
  master.connect(audio.destination);

  let osc2 = null;
  let over = null;
  if (harmonicGain > 0) {
    osc2 = audio.createOscillator();
    over = audio.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * harmonic, now);
    over.gain.setValueAtTime(harmonicGain, now);
    osc2.connect(over);
    over.connect(master);
    osc2.start(now);
    osc2.stop(now + duration + 0.05);
  }

  osc1.onended = () => {
    try {
      osc1.disconnect();
      if (osc2) osc2.disconnect();
      if (over) over.disconnect();
      master.disconnect();
    } catch {
      // ignore disconnect errors
    }
  };

  osc1.start(now);
  osc1.stop(now + duration + 0.05);
}

export function playSoftTap() {
  playBellTone(540, { duration: 0.11, gainPeak: 0.028, harmonic: 1.5, harmonicGain: 0.15 });
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0];
export function playStarChime(index = 0) {
  const freq = PENTATONIC[Math.min(Math.max(index, 0), PENTATONIC.length - 1)];
  playBellTone(freq, { duration: 1.4, gainPeak: 0.065, harmonic: 2.0, harmonicGain: 0.2 });
  playBellTone(freq * 2, { duration: 0.75, gainPeak: 0.018, delay: 0.03, harmonic: 1.0, harmonicGain: 0 });
}

export function playLotusShimmer() {
  const notes = [392.0, 493.88, 587.33, 739.99];
  notes.forEach((n, i) => {
    playBellTone(n, { duration: 2.1, gainPeak: 0.036, delay: i * 0.075, harmonic: 2.0, harmonicGain: 0.14 });
  });
}

export function playEnvelopeOpen() {
  playBellTone(440.0, { duration: 0.9, gainPeak: 0.042, delay: 0, harmonic: 1.5, harmonicGain: 0.18 });
  playBellTone(659.25, { duration: 1.1, gainPeak: 0.045, delay: 0.09, harmonic: 2.0, harmonicGain: 0.18 });
  playBellTone(880.0, { duration: 1.4, gainPeak: 0.038, delay: 0.18, harmonic: 2.0, harmonicGain: 0.12 });
}

export function playSparkleChord() {
  const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
  notes.forEach((n, i) => {
    playBellTone(n, { duration: 2.0, gainPeak: 0.045, delay: i * 0.085, harmonic: 2.0, harmonicGain: 0.16 });
  });
}

export function playHeartDive() {
  playBellTone(261.63, { duration: 1.9, gainPeak: 0.05, delay: 0, harmonic: 2.0, harmonicGain: 0.22 });
  playBellTone(392.0, { duration: 1.8, gainPeak: 0.042, delay: 0.08, harmonic: 2.0, harmonicGain: 0.16 });
  playBellTone(523.25, { duration: 2.2, gainPeak: 0.045, delay: 0.18, harmonic: 2.0, harmonicGain: 0.14 });
}
