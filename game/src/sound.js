// sound.js — all audio is synthesised live with WebAudio oscillators: card
// slides, hits, the flood's low swell, combo chimes and win/loss stingers.
// No audio files, nothing loaded. Starts on the first user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

export const sfx = {
  click: () => tone(660, 0.06, 'triangle', 0.06),
  deal: () => tone(320, 0.12, 'triangle', 0.08, 0, 520),
  play: () => { tone(240, 0.16, 'triangle', 0.12, 0, 480); tone(720, 0.1, 'sine', 0.07, 0.05); },
  hit: () => { tone(140, 0.18, 'sawtooth', 0.14, 0, 60); tone(90, 0.22, 'square', 0.08, 0.02, 45); },
  death: () => tone(420, 0.35, 'triangle', 0.1, 0, 90),
  combo: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'sine', 0.1, i * 0.07)),
  // the flood tolls the drowned bell under the low swell
  flood: () => { tone(70, 0.9, 'sine', 0.22, 0, 38); tone(180, 0.7, 'triangle', 0.1, 0.1, 70);
    tone(196, 1.1, 'sine', 0.07, 0.05); tone(392, 0.8, 'sine', 0.035, 0.05); },
  levee: () => tone(200, 0.3, 'triangle', 0.1, 0, 120),
  hurt: () => tone(220, 0.2, 'sawtooth', 0.1, 0, 110),
  win: () => [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.13, i * 0.11)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.12, i * 0.16)),
};
