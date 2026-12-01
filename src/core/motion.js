// Small GSAP helpers shared by every scene.
import { gsap } from "gsap";
import { reduced } from "./env.js";

export { gsap };
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** timeline that runs ~instantly for people who asked for reduced motion */
export const T = (vars) => gsap.timeline(vars).timeScale(reduced ? 6 : 1);

export const reveal = (els, { y = 22, d = 0.9, stagger = 0.12, delay = 0, ease = "power3.out" } = {}) =>
  gsap.fromTo(els, { autoAlpha: 0, y }, { autoAlpha: 1, y: 0, duration: reduced ? 0.01 : d, stagger: reduced ? 0 : stagger, delay: reduced ? 0 : delay, ease, overwrite: "auto" });

/** run `fn` the first time `el` is mostly on screen (observed inside the scroller) */
export function onSee(el, fn, { threshold = 0.35, root = null, once = true } = {}) {
  if (!el) return null;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        fn(e);
        if (once) io.unobserve(e.target);
      }
    },
    { root, threshold }
  );
  io.observe(el);
  return io;
}

/** wrap every word in a span so it can be revealed one by one */
export function splitWords(el) {
  const words = [];
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
          else {
            const s = document.createElement("span");
            s.className = "w";
            s.style.display = "inline-block";
            s.textContent = part;
            frag.appendChild(s);
            words.push(s);
          }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
  return words;
}

export const vibrate = (p) => {
  try {
    if (navigator.vibrate) navigator.vibrate(p);
  } catch {
    /* not supported */
  }
};

/** pop `n` DOM twinkles into `host` at the given hotspots (positions in % of host) */
export function twinkles(host, spots, { n = 24, size = [10, 22], unit = "px", period = [2.2, 5], scale = 1 } = {}) {
  if (!spots.length || !n) return;
  const pick = spots.slice(0, Math.max(n * 2, 24));
  const f = document.createDocumentFragment();
  for (let i = 0; i < n; i++) {
    const p = pick[(Math.random() * pick.length) | 0];
    const el = document.createElement("i");
    el.className = "gl";
    el.style.left = (p.x * 100).toFixed(2) + "%";
    el.style.top = (p.y * 100).toFixed(2) + "%";
    el.style.setProperty("--s", (size[0] + Math.random() * (size[1] - size[0])) * scale + unit);
    el.style.setProperty("--p", (period[0] + Math.random() * (period[1] - period[0])).toFixed(2) + "s");
    el.style.setProperty("--d", (-Math.random() * period[1]).toFixed(2) + "s");
    f.appendChild(el);
  }
  host.appendChild(f);
}
