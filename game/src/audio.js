// audio.js — tiny WebAudio synth: card slides, picks, serve sizzle, win and
// lose jingles. No audio files, everything is oscillators and filtered noise.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, start, length, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

function noiseBurst(start, length, filterFreq, gain = 0.12) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t = ac.currentTime + start;
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * length), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  source.connect(filter).connect(amp).connect(ac.destination);
  source.start(t);
}

export const sfx = {
  deal() { noiseBurst(0, 0.14, 1800, 0.08); tone(520, 0.02, 0.09, 'triangle', 0.05); },
  pick() { tone(740, 0, 0.1, 'triangle', 0.12); tone(1108, 0.05, 0.12, 'triangle', 0.08); },
  unpick() { tone(587, 0, 0.1, 'triangle', 0.1); },
  denied() { tone(196, 0, 0.16, 'square', 0.05); },
  serve() { noiseBurst(0, 0.5, 3200, 0.14); tone(392, 0.05, 0.2, 'triangle', 0.1); tone(523, 0.16, 0.24, 'triangle', 0.1); },
  burn() { noiseBurst(0, 0.35, 900, 0.16); tone(880, 0, 0.3, 'sawtooth', 0.04); },
  roundWin() { [523, 659, 784].forEach((f, i) => tone(f, i * 0.11, 0.28, 'triangle', 0.14)); },
  roundLose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.13, 0.3, 'triangle', 0.12)); },
  matchWin() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.4, 'triangle', 0.16));
    noiseBurst(0.7, 0.6, 4200, 0.08);
  },
  matchLose() { [440, 392, 330, 262].forEach((f, i) => tone(f, i * 0.2, 0.45, 'sine', 0.14)); },
  click() { tone(660, 0, 0.07, 'triangle', 0.08); },
};
