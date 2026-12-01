// The "Shine System": glints that land on the artwork's real highlights, falling sparkle curtain,
// floating dust, tap bursts, tilt parallax. One shared requestAnimationFrame loop for everything.
import { env, clamp, rnd, pick, onResize } from "./env.js";

/* ── sprites: soft glow + 4-point star ─────────────────────────────────────── */
export const sprites = {};
function makeSprite(rgb) {
  const S = 96;
  const m = S / 2;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d");
  const rg = g.createRadialGradient(m, m, 0, m, m, m);
  rg.addColorStop(0, `rgba(${rgb},1)`);
  rg.addColorStop(0.1, `rgba(${rgb},.9)`);
  rg.addColorStop(0.3, `rgba(${rgb},.22)`);
  rg.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = rg;
  g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = "lighter";
  const ray = (ang, len, w, a) => {
    g.save();
    g.translate(m, m);
    g.rotate(ang);
    const lg = g.createLinearGradient(-len, 0, len, 0);
    lg.addColorStop(0, `rgba(${rgb},0)`);
    lg.addColorStop(0.5, `rgba(255,255,255,${a})`);
    lg.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(-len, 0);
    g.quadraticCurveTo(0, -w, len, 0);
    g.quadraticCurveTo(0, w, -len, 0);
    g.fill();
    g.restore();
  };
  ray(0, m - 1, 2.6, 1);
  ray(Math.PI / 2, m - 1, 2.6, 1);
  ray(Math.PI / 4, m * 0.5, 1.5, 0.55);
  ray(-Math.PI / 4, m * 0.5, 1.5, 0.55);
  return c;
}
export function initSprites() {
  sprites.warm = makeSprite("255,236,190");
  sprites.gold = makeSprite("255,206,105");
  sprites.white = makeSprite("255,255,255");
  sprites.green = makeSprite("150,255,205");
}

/* ── find the brightest spots of an image (normalised 0..1) ───────────────────── */
export function hotspots(img, { w = 112, max = 90, floor = 0.62, minDist = 0.018, pct = 0.93 } = {}) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return [];
  const h = Math.max(8, Math.round((w * ih) / iw));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0, w, h);
  let px;
  try {
    px = g.getImageData(0, 0, w, h).data;
  } catch {
    return [];
  }
  const L = new Float32Array(w * h);
  const hist = new Uint32Array(256);
  let opaque = 0;
  for (let i = 0; i < w * h; i++) {
    const a = px[i * 4 + 3] / 255;
    const v = a < 0.5 ? 0 : (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
    L[i] = v;
    if (a >= 0.5) {
      hist[Math.min(255, (v * 255) | 0)]++;
      opaque++;
    }
  }
  // adaptive threshold: top ~7% of the opaque pixels, never below `floor`
  let acc = 0;
  let thr = floor;
  for (let b = 255; b >= 0; b--) {
    acc += hist[b];
    if (acc >= opaque * (1 - pct)) {
      thr = Math.max(floor, b / 255);
      break;
    }
  }
  const pts = [];
  for (let y = 2; y < h - 2; y++) {
    for (let x = 2; x < w - 2; x++) {
      const v = L[y * w + x];
      if (v < thr) continue;
      let ok = true;
      for (let dy = -2; dy <= 2 && ok; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if ((dx || dy) && L[(y + dy) * w + x + dx] > v) {
            ok = false;
            break;
          }
        }
      }
      if (ok) pts.push({ x: (x + 0.5) / w, y: (y + 0.5) / h, l: v });
    }
  }
  pts.sort((a, b) => b.l - a.l);
  const out = [];
  for (const p of pts) {
    if (out.length >= max) break;
    if (out.every((q) => Math.hypot((q.x - p.x) * (w / h), q.y - p.y) > minDist)) out.push(p);
  }
  return out;
}

/* ── shared loop ──────────────────────────────────────────────────────────────── */
const fields = new Set();
const steppers = new Set();
let running = false;
let last = 0;
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
  last = t;
  const now = t / 1000;
  steppers.forEach((fn) => fn(dt, now));
  fields.forEach((f) => f.active && f.draw(dt));
}
export function startLoop() {
  if (running) return;
  running = true;
  requestAnimationFrame(frame);
}
export const addStepper = (fn) => {
  steppers.add(fn);
  return () => steppers.delete(fn);
};
document.addEventListener("visibilitychange", () => fields.forEach((f) => f.sync()));

/* ── GlintField: canvas laid over an art box ──────────────────────────────────── */
export class GlintField {
  constructor(host, o = {}) {
    const A = env.tier === "A";
    this.o = {
      count: A ? 70 : 34,
      size: [12, 34],
      period: [1.5, 4.2],
      tint: "warm",
      hot: [],
      jitter: 0.004,
      curtain: 0,
      dust: 0,
      area: null, // [x0,y0,x1,y1] fractions: where random glints may land when there are no hotspots
      ...o
    };
    this.host = host;
    this.cv = document.createElement("canvas");
    this.cv.className = "glints";
    this.cv.setAttribute("aria-hidden", "true");
    host.appendChild(this.cv);
    this.ctx = this.cv.getContext("2d");
    this.t = Math.random() * 50;
    this.n = 0;
    this.skip = env.tier === "C" ? 2 : 1;
    this.items = [];
    this.parts = [];
    this.vis = false;
    this.active = false;
    this.resize();
    this.seed();
    new IntersectionObserver(([e]) => {
      this.vis = e.isIntersecting;
      if (this.vis && (host.offsetWidth !== this.w || host.offsetHeight !== this.h)) this.resize();
      this.sync();
    }).observe(host);
    fields.add(this);
    onResize(() => this.resize());
  }
  sync() {
    this.active = this.vis && !document.hidden;
  }
  resize() {
    this.w = this.host.offsetWidth;
    this.h = this.host.offsetHeight;
    if (!this.w || !this.h) {
      this.w = this.h = 0; // host is display:none for now - stay silent until it is measured again
      return;
    }
    this.d = env.dpr;
    this.cv.width = Math.round(this.w * this.d);
    this.cv.height = Math.round(this.h * this.d);
  }
  setHot(hot) {
    this.o.hot = hot || [];
    this.items.forEach((g) => (g.cyc = -1));
  }
  seed() {
    const { count, size, period, curtain, dust } = this.o;
    for (let i = 0; i < count; i++)
      this.items.push({ x: 0, y: 0, s: rnd(size[0], size[1]), per: rnd(period[0], period[1]), ph: Math.random(), cyc: -1 });
    for (let i = 0; i < curtain; i++) this.parts.push(this.spawn({ kind: "c" }, true));
    for (let i = 0; i < dust; i++) this.parts.push(this.spawn({ kind: "d" }, true));
  }
  spawn(p, initial) {
    const { w, h } = this;
    p.ph = Math.random() * 6.28;
    p.tw = rnd(1.5, 4);
    if (p.kind === "c") {
      p.x = Math.random() < 0.7 ? (Math.random() < 0.5 ? rnd(0, w * 0.3) : rnd(w * 0.7, w)) : rnd(0, w);
      p.y = initial ? rnd(-h * 0.1, h * 0.55) : -rnd(4, h * 0.12);
      p.vy = rnd(16, 52);
      p.vx = rnd(-3, 3);
      p.sa = rnd(2, 8);
      p.sw = rnd(0.4, 1.2);
      p.s = rnd(6, 15);
      p.a = rnd(0.55, 1);
      p.end = rnd(0.42, 0.8);
    } else {
      p.x = rnd(0, w);
      p.y = initial ? rnd(0, h) : h + 6;
      p.vy = -rnd(4, 13);
      p.vx = rnd(-2, 2);
      p.sa = rnd(3, 9);
      p.sw = rnd(0.3, 0.9);
      p.s = rnd(3, 7);
      p.a = rnd(0.35, 0.8);
      p.end = 1;
    }
    return p;
  }
  place(g) {
    const hp = this.o.hot;
    if (hp.length) {
      const p = hp[(Math.random() * hp.length) | 0];
      g.x = (p.x + rnd(-1, 1) * this.o.jitter) * this.w;
      g.y = (p.y + rnd(-1, 1) * this.o.jitter) * this.h;
    } else {
      const [x0, y0, x1, y1] = this.o.area || [0, 0, 1, 1];
      g.x = rnd(x0, x1) * this.w;
      g.y = rnd(y0, y1) * this.h;
    }
  }
  draw(dt) {
    if (!this.w) return;
    this.t += dt;
    if (++this.n % this.skip) return;
    const { ctx, w, h, d } = this;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    const spr = sprites[this.o.tint] || sprites.warm;
    for (const g of this.items) {
      const p = this.t / g.per + g.ph;
      const c = Math.floor(p);
      if (c !== g.cyc) {
        g.cyc = c;
        this.place(g);
      }
      const f = p - c;
      if (f > 0.42) continue;
      const b = Math.pow(Math.sin((f / 0.42) * Math.PI), 1.7);
      if (b < 0.03) continue;
      const s = g.s * (0.35 + 0.65 * b);
      ctx.globalAlpha = b;
      ctx.drawImage(spr, g.x - s / 2, g.y - s / 2, s, s);
    }
    if (this.parts.length) {
      const dts = dt * this.skip;
      const warm = sprites.warm;
      for (const p of this.parts) {
        p.y += p.vy * dts;
        p.x += (p.vx + Math.sin(this.t * p.sw + p.ph) * p.sa) * dts;
        const lim = p.end * h;
        if (p.kind === "c" ? p.y > lim : p.y < -8) this.spawn(p, false);
        const tw = 0.55 + 0.45 * Math.sin(this.t * p.tw + p.ph);
        const fade = p.kind === "c" ? 1 - clamp((p.y / lim - 0.6) / 0.4, 0, 1) : clamp(p.y / (h * 0.25), 0, 1);
        ctx.globalAlpha = tw * fade * p.a;
        if (ctx.globalAlpha < 0.02) continue;
        ctx.drawImage(warm, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      }
    }
    ctx.globalAlpha = 1;
  }
}

/* ── tap bursts + celebration shower (one overlay canvas for the whole stage) ──────── */
export const burst = (() => {
  let cv, ctx, stage;
  let w = 0;
  let h = 0;
  let parts = [];
  let raf = 0;
  let lastT = 0;

  function resize() {
    if (!cv) return;
    w = stage.clientWidth;
    h = stage.clientHeight;
    const d = Math.min(window.devicePixelRatio || 1, env.dpr);
    cv.width = w * d;
    cv.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  function init(host) {
    stage = host;
    cv = document.createElement("canvas");
    cv.className = "burst";
    cv.setAttribute("aria-hidden", "true");
    host.appendChild(cv);
    ctx = cv.getContext("2d");
    resize();
    onResize(resize);
  }
  const toStage = (clientX, clientY) => {
    const r = stage.getBoundingClientRect();
    const sx = r.width / stage.offsetWidth || 1;
    return { x: (clientX - r.left) / sx, y: (clientY - r.top) / sx };
  };
  function push(p) {
    parts.push(p);
    if (!raf) {
      lastT = performance.now();
      raf = requestAnimationFrame(step);
    }
  }
  /** sparkle burst at stage coordinates */
  function at(x, y, { n, speed = [50, 230], life = [0.6, 1.3], size = [12, 30], g = 150, ring = true } = {}) {
    const count = n ?? (env.tier === "A" ? 22 : env.tier === "B" ? 14 : 8);
    for (let i = 0; i < count; i++) {
      const a = rnd(0, 6.283);
      const v = rnd(speed[0], speed[1]);
      push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 25, t: 0, max: rnd(life[0], life[1]), s: rnd(size[0], size[1]), spr: pick(["warm", "gold", "white"]), g });
    }
    if (ring) push({ x, y, ring: true, t: 0, max: 0.7, s: 0 });
  }
  const atEl = (el, o) => {
    const r = el.getBoundingClientRect();
    const p = toStage(r.left + r.width / 2, r.top + r.height / 2);
    at(p.x, p.y, o);
  };
  const atEvent = (e, o) => {
    const p = toStage(e.clientX, e.clientY);
    at(p.x, p.y, o);
  };
  /** gold flakes falling over the whole stage (RSVP success) */
  function shower(ms = 2600) {
    const total = env.tier === "A" ? 90 : env.tier === "B" ? 55 : 26;
    for (let i = 0; i < total; i++) {
      setTimeout(() => {
        push({ x: rnd(0, w), y: -20, vx: rnd(-18, 18), vy: rnd(90, 190), t: 0, max: rnd(1.8, 3), s: rnd(8, 22), spr: pick(["warm", "gold", "white"]), g: 30, sway: rnd(8, 26), ph: rnd(0, 6) });
      }, (i / total) * ms);
    }
  }
  function step(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    parts = parts.filter((p) => (p.t += dt) < p.max);
    for (const p of parts) {
      const k = p.t / p.max;
      if (p.ring) {
        ctx.globalAlpha = (1 - k) * 0.8;
        ctx.strokeStyle = "rgba(255,226,150,1)";
        ctx.lineWidth = 2.2 * (1 - k) + 0.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 8 + k * 70, 0, 6.283);
        ctx.stroke();
        continue;
      }
      p.vy += p.g * dt;
      p.x += (p.vx + (p.sway ? Math.sin(p.t * 3 + p.ph) * p.sway : 0)) * dt;
      p.y += p.vy * dt;
      p.vx *= 0.985;
      const a = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85;
      const s = p.s * (0.45 + 0.55 * a);
      ctx.globalAlpha = clamp(a, 0, 1);
      ctx.drawImage(sprites[p.spr], p.x - s / 2, p.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
    if (parts.length) raf = requestAnimationFrame(step);
    else {
      raf = 0;
      ctx.clearRect(0, 0, w, h);
    }
  }
  return { init, at, atEl, atEvent, shower, toStage };
})();

/* ── tilt / pointer parallax ─────────────────────────────────────────────────────── */
export const tilt = { x: 0, y: 0, tx: 0, ty: 0, live: false, pointer: false };
let baseBeta = null;
const onOrient = (e) => {
  if (e.gamma == null || e.beta == null) return;
  if (baseBeta == null) baseBeta = e.beta;
  tilt.live = true;
  tilt.tx = clamp(e.gamma / 22, -1, 1);
  tilt.ty = clamp((e.beta - baseBeta) / 22, -1, 1);
};
let tiltBound = false;
export async function enableTilt() {
  if (tiltBound || env.tier === "C") return;
  tiltBound = true;
  const D = window.DeviceOrientationEvent;
  try {
    if (D && typeof D.requestPermission === "function") {
      if ((await D.requestPermission()) === "granted") addEventListener("deviceorientation", onOrient);
    } else if (D) addEventListener("deviceorientation", onOrient);
  } catch {
    /* permission denied: pointer / idle drift still works */
  }
  if (matchMedia("(pointer:fine)").matches)
    addEventListener("pointermove", (e) => {
      if (tilt.live) return;
      tilt.pointer = true;
      tilt.tx = (e.clientX / innerWidth - 0.5) * 2;
      tilt.ty = (e.clientY / innerHeight - 0.5) * 2;
    });
}
const layers = [];
export function addParallax(el, depth) {
  if (env.tier === "C" || !el) return;
  layers.push({ el, depth, lx: 1e9, ly: 1e9 });
}
addStepper((dt, t) => {
  if (!layers.length) return;
  if (!tilt.live && !tilt.pointer && env.tier === "A") {
    tilt.tx = Math.sin(t * 0.33) * 0.6;
    tilt.ty = Math.cos(t * 0.26) * 0.38;
  }
  tilt.x += (tilt.tx - tilt.x) * 0.06;
  tilt.y += (tilt.ty - tilt.y) * 0.06;
  for (const l of layers) {
    const x = tilt.x * l.depth;
    const y = tilt.y * l.depth;
    if (Math.abs(x - l.lx) + Math.abs(y - l.ly) < 0.04) continue;
    l.lx = x;
    l.ly = y;
    l.el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
  }
});
