// Procedural WebAudio: clicks, turns and chimes with weight. No audio files.
let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.16, when = 0, slideTo = null) {
  try {
    const a = ac(), t = a.currentTime + when;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch { /* audio is garnish; never break the game for it */ }
}
function noise(dur, gain = 0.1, freq = 1800, when = 0) {
  try {
    const a = ac(), t = a.currentTime + when;
    const len = Math.floor(a.sampleRate * dur);
    const buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = a.createGain(); g.gain.value = gain;
    src.connect(f).connect(g).connect(a.destination); src.start(t);
  } catch { /* see above */ }
}
export const sfx = {
  click() { noise(0.05, 0.12, 2400); tone(660, 0.06, 'triangle', 0.06); },
  pickup() { tone(880, 0.12, 'sine', 0.14); tone(1318, 0.18, 'sine', 0.12, 0.07); },
  keypad() { tone(1175, 0.07, 'square', 0.045); },
  denied() { tone(196, 0.22, 'sawtooth', 0.07); tone(185, 0.26, 'sawtooth', 0.07, 0.05); },
  unlock() { noise(0.08, 0.16, 900); tone(523, 0.16, 'triangle', 0.14, 0.05); tone(784, 0.24, 'triangle', 0.14, 0.16); },
  turn() { noise(0.14, 0.1, 700); tone(330, 0.14, 'triangle', 0.08, 0, 262); },
  wind() { for (let i = 0; i < 6; i++) noise(0.05, 0.1, 1500, i * 0.11); tone(392, 0.4, 'sine', 0.1, 0.7); },
  tick() { noise(0.03, 0.07, 3000); },
  power() { tone(110, 0.5, 'sawtooth', 0.05, 0, 220); tone(880, 0.3, 'sine', 0.1, 0.25); },
  escape() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 'triangle', 0.15, i * 0.16)); },
};
