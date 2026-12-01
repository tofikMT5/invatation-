// Tiny WebAudio synth: no audio files. Sound is OFF until the guest turns it on.
import { store } from "./env.js";

let ctx = null;
let master = null;
let on = store.get("chudi-sound") === "1";
const listeners = new Set();

function ensure() {
  if (!on) return false;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return true;
}

function noiseBuffer(sec) {
  const n = Math.floor(ctx.sampleRate * sec);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function tone(freq, { t = 0, gain = 0.2, decay = 0.8, type = "sine", detune = 0 } = {}) {
  const t0 = ctx.currentTime + t;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq * (1 + detune);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
  o.connect(g).connect(master);
  o.start(t0);
  o.stop(t0 + decay + 0.05);
}

function noise({ t = 0, dur = 0.2, gain = 0.2, f0 = 800, f1 = 800, q = 0.8, type = "bandpass" } = {}) {
  const t0 = ctx.currentTime + t;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(dur + 0.1);
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t0);
  f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + dur * 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t0);
  src.stop(t0 + dur + 0.1);
}

export const audio = {
  get on() {
    return on;
  },
  onChange(fn) {
    listeners.add(fn);
  },
  set(v) {
    on = !!v;
    store.set("chudi-sound", on ? "1" : "0");
    if (on && ensure()) this.chime();
    listeners.forEach((fn) => fn(on));
  },
  toggle() {
    this.set(!on);
  },
  /** glass-bangle clink */
  clink() {
    if (!ensure()) return;
    [
      [2093, 0.22, 0.95],
      [3136, 0.16, 0.7],
      [5274, 0.1, 0.5],
      [6790, 0.06, 0.32]
    ].forEach(([f, gain, decay]) => tone(f, { gain, decay, detune: (Math.random() - 0.5) * 0.008 }));
    noise({ dur: 0.03, gain: 0.08, f0: 7000, f1: 9000, type: "highpass", q: 0.4 });
  },
  /** soft two-note chime (dial click, sound-on) */
  chime() {
    if (!ensure()) return;
    tone(880, { gain: 0.12, decay: 0.9 });
    tone(1319, { t: 0.09, gain: 0.1, decay: 1.1 });
  },
  /** heavy doors */
  whoosh() {
    if (!ensure()) return;
    noise({ dur: 2.2, gain: 0.16, f0: 220, f1: 1900, q: 0.7 });
    tone(58, { gain: 0.35, decay: 1.2 });
    tone(43, { t: 0.15, gain: 0.25, decay: 1.4 });
  },
  /** wax-seal crack */
  crack() {
    if (!ensure()) return;
    noise({ dur: 0.09, gain: 0.3, f0: 2500, f1: 600, q: 0.5 });
    tone(1760, { t: 0.02, gain: 0.08, decay: 0.5 });
  },
  /** lid / window opening */
  open() {
    if (!ensure()) return;
    noise({ dur: 0.9, gain: 0.09, f0: 400, f1: 1500, q: 1.1 });
    tone(523, { t: 0.1, gain: 0.08, decay: 1.3 });
    tone(784, { t: 0.22, gain: 0.07, decay: 1.5 });
  }
};
