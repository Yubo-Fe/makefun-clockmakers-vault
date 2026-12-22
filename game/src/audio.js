// Synthesised WebAudio: clicks with weight, a chime for the clock,
// a buzz for a wrong code, and a low room tone under it all.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.12, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensure();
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
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.06, when = 0, freq = 900) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  click() { noise(0.05, 0.05, 0, 1400); tone(660, 0.06, "triangle", 0.05); },
  pickup() { tone(880, 0.12, "sine", 0.1); tone(1320, 0.16, "sine", 0.08, 0.07); },
  unlock() {
    noise(0.08, 0.09, 0, 500);
    tone(220, 0.18, "square", 0.05, 0.02, 160);
    tone(523, 0.22, "sine", 0.1, 0.1);
    tone(784, 0.3, "sine", 0.09, 0.18);
  },
  locked() { tone(140, 0.16, "square", 0.06, 0, 110); noise(0.06, 0.05, 0, 350); },
  chime() {
    tone(659, 1.4, "sine", 0.12);
    tone(988, 1.1, "sine", 0.05);
    tone(1318, 0.8, "sine", 0.03);
  },
  buzz() { tone(120, 0.35, "sawtooth", 0.07); tone(127, 0.35, "sawtooth", 0.05); },
  escape() {
    [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.7, "sine", 0.1, i * 0.14));
    noise(0.5, 0.03, 0.1, 2400);
  },
  tick() { noise(0.03, 0.025, 0, 2000); },
};
