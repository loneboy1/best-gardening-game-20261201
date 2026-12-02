// Bloom Battle — WebAudio sound effects and a gentle music loop.
// Everything is synthesized live; no audio files. One clear job: sound.
let ctx = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, slideTo) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol || 0.12, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, vol, low) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = low || 1200;
  const g = c.createGain();
  g.gain.setValueAtTime(vol || 0.15, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(c.destination);
  src.start(t);
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
const MELODY = [0, 2, 4, 3, 2, 4, 5, 4, 2, 1, 2, 0, -1, -1, 0, 2];

export const sfx = {
  get muted() { return muted; },
  toggleMute() {
    muted = !muted;
    if (muted) this.stopMusic();
    return muted;
  },
  unlock() { ac(); },
  click() { tone(700, 0.06, 'triangle', 0.08); },
  plant() { tone(300, 0.12, 'sine', 0.14, 520); noise(0.08, 0.06, 800); },
  water() { noise(0.25, 0.12, 2500); tone(900, 0.15, 'sine', 0.05, 500); },
  harvest() {
    tone(660, 0.1, 'triangle', 0.12);
    setTimeout(() => tone(880, 0.12, 'triangle', 0.12), 70);
    setTimeout(() => tone(1320, 0.16, 'triangle', 0.1), 140);
  },
  squash() { noise(0.09, 0.2, 500); tone(180, 0.1, 'square', 0.08, 90); },
  eat() { tone(220, 0.25, 'sawtooth', 0.1, 110); noise(0.15, 0.1, 400); },
  crow() { tone(1400, 0.08, 'square', 0.05, 900); setTimeout(() => tone(1200, 0.08, 'square', 0.05, 800), 90); },
  coin() { tone(990, 0.08, 'triangle', 0.1); setTimeout(() => tone(1320, 0.14, 'triangle', 0.1), 60); },
  orderDone() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.14, 'triangle', 0.11), i * 80));
  },
  newDay() {
    [392, 523, 659].forEach((f, i) => setTimeout(() => tone(f, 0.2, 'triangle', 0.1), i * 110));
  },
  win() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.12), i * 130));
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'sine', 0.12), i * 160));
  },
  startMusic() {
    if (musicTimer || muted) return;
    musicStep = 0;
    musicTimer = setInterval(() => {
      if (muted) return;
      const idx = MELODY[musicStep % MELODY.length];
      musicStep++;
      if (idx >= 0) tone(PENTATONIC[idx % PENTATONIC.length], 0.5, 'sine', 0.035);
      if (musicStep % 8 === 0) tone(261.6, 1.2, 'sine', 0.03);
    }, 420);
  },
  stopMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  },
};
