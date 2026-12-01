// Device / viewport helpers: quality tier, stage sizing, "cover"-fitted art boxes.
const safe = (fn, d = null) => {
  try {
    return fn();
  } catch {
    return d;
  }
};

export const qs = new URLSearchParams(location.search);

export const store = {
  get: (k) => safe(() => localStorage.getItem(k)),
  set: (k, v) => safe(() => localStorage.setItem(k, v))
};

if (qs.has("demo")) safe(() => sessionStorage.setItem("chudi-demo", "1"));
if (qs.get("demo") === "0") safe(() => sessionStorage.removeItem("chudi-demo"));
export const DEMO = qs.get("demo") !== "0" && (qs.has("demo") || safe(() => sessionStorage.getItem("chudi-demo")) === "1");

export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Guest names come from the URL: strip control chars / angle brackets, collapse spaces, cap at 40.
export const cleanName = (raw) =>
  (raw || "")
    .replace(/[\u0000-\u001f\u007f<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);

export const env = { tier: "A", dpr: 2, w: 390, h: 844 };

export function setTier(t) {
  env.tier = t;
  const d = window.devicePixelRatio || 1;
  env.dpr = t === "A" ? Math.min(d, 2) : t === "B" ? Math.min(d, 1.5) : 1;
  document.documentElement.dataset.tier = t;
}

export function guessTier() {
  const forced = (qs.get("q") || "").toUpperCase();
  if (forced === "A" || forced === "B" || forced === "C") return forced;
  if (reduced) return "C";
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  if (cores <= 2 || mem <= 1) return "C";
  if (cores <= 4 || mem <= 3) return "B";
  return "A";
}

// Count animation frames for a moment; used once during the loader to demote slow phones.
export function probeFps(ms = 1100) {
  return new Promise((resolve) => {
    let n = 0;
    let t0 = 0;
    const tick = (t) => {
      if (!t0) t0 = t;
      n++;
      if (t - t0 >= ms) resolve((n * 1000) / (t - t0));
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

export const demote = (t) => (t === "A" ? "B" : "C");

/* ── stage sizing ──────────────────────────────────────────────────────────── */
let stage = null;
const resizeHooks = new Set();
export const onResize = (fn) => {
  resizeHooks.add(fn);
  return () => resizeHooks.delete(fn);
};

export function bindStage(el) {
  stage = el;
  measure();
  addEventListener("resize", measure);
  addEventListener("orientationchange", () => setTimeout(measure, 250));
  if (window.visualViewport) visualViewport.addEventListener("resize", measure);
}

export function measure() {
  if (!stage) return;
  env.w = stage.clientWidth;
  env.h = stage.clientHeight;
  stage.style.setProperty("--sw", env.w + "px");
  stage.style.setProperty("--sh", env.h + "px");
  stage.style.setProperty("--su", env.w / 100 + "px");
  boxes.forEach(layoutBox);
  resizeHooks.forEach((fn) => fn());
}

/* ── "cover" art boxes ─────────────────────────────────────────────────────────
   An art box is sized exactly like `object-fit: cover` for an image of the given aspect,
   so everything placed inside it in % (or in --u = 1% of its width) stays glued to the art. */
const boxes = [];
function layoutBox(b) {
  const s = Math.max(env.w, env.h * b.aspect);
  const aw = s;
  const ah = s / b.aspect;
  const st = b.el.style;
  st.width = aw + "px";
  st.height = ah + "px";
  st.left = (env.w - aw) * b.ax + "px";
  st.top = (env.h - ah) * b.ay + "px";
  st.setProperty("--u", aw / 100 + "px");
  st.setProperty("--aw", aw + "px");
  st.setProperty("--ah", ah + "px");
}
export function artBox(el, aspect, { ax = 0.5, ay = 0.5 } = {}) {
  const b = { el, aspect, ax, ay };
  boxes.push(b);
  layoutBox(b);
  return el;
}

/* ── tiny helpers ──────────────────────────────────────────────────────────── */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const rnd = (a, b) => a + Math.random() * (b - a);
export const pick = (arr) => arr[(Math.random() * arr.length) | 0];
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const loadImg = (src) =>
  new Promise((resolve) => {
    const im = new Image();
    im.decoding = "async";
    im.onload = () => (im.decode ? im.decode().catch(() => {}).then(() => resolve(im)) : resolve(im));
    im.onerror = () => resolve(im);
    im.src = src;
  });
