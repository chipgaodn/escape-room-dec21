// Synthesised WebAudio only — rain, drips, clunks. No assets, no network.
let ctx = null, master = null, muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    rain();
  } catch { ctx = null; }
}
export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
function rain() { // filtered noise, very quiet, looping
  const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0); let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; d[i] = last * 3; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900;
  const g = ctx.createGain(); g.gain.value = 0.05;
  src.connect(f).connect(g).connect(master); src.start();
}
function tone(freq, dur, type = "sine", vol = 0.18, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noiseBurst(dur, freq, vol = 0.2, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay, len = Math.max(1, ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(master); src.start(t);
}
export const sfx = {
  click:  () => tone(660, 0.06, "triangle", 0.08),
  pickup: () => { tone(520, 0.1, "triangle", 0.14); tone(780, 0.14, "triangle", 0.14, null, 0.07); },
  beep:   () => tone(1046, 0.09, "square", 0.05),
  error:  () => tone(140, 0.28, "sawtooth", 0.12, 90),
  dial:   () => { noiseBurst(0.05, 2400, 0.16); tone(320, 0.07, "triangle", 0.1); },
  unlock: () => { noiseBurst(0.12, 500, 0.3); tone(98, 0.5, "sine", 0.3, 65); tone(587, 0.3, "triangle", 0.12, null, 0.12); },
  creak:  () => { tone(80, 1.4, "sawtooth", 0.06, 160); noiseBurst(1.2, 300, 0.08); },
  win:    () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.5, "triangle", 0.16, null, i * 0.14)),
  drip:   () => tone(1400, 0.12, "sine", 0.04, 700),
};
