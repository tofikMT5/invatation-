// S4: two brass lanterns sway on a gold rod; a thread of light draws itself between them.
import { $, $$, gsap, T, onSee, reveal } from "../core/motion.js";
import { env, reduced, onResize } from "../core/env.js";
import { addStepper, burst } from "../core/fx.js";

export function initFamilies(ctx) {
  const sec = $("#s-families");
  const hang = $("#hang");
  const lampL = $(".lamp-l");
  const lampR = $(".lamp-r");
  const svg = $("#thread");
  const glow = $(".thread-glow");
  const core = $(".thread-core");
  const star = $(".thread-star");
  const setL = gsap.quickSetter(lampL, "rotation", "deg");
  const setR = gsap.quickSetter(lampR, "rotation", "deg");

  let g = null; // geometry of the hanging area in px (layout, unaffected by sway)
  const measure = () => {
    const w = hang.offsetWidth;
    const h = hang.offsetHeight;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const lh = lampL.offsetHeight;
    g = { w, h, lh, top: lampL.offsetTop, cl: lampL.offsetLeft + lampL.offsetWidth / 2, cr: lampR.offsetLeft + lampR.offsetWidth / 2 };
  };
  onResize(measure);

  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.05 }).observe(hang);

  const A = reduced ? 0 : 1.7;
  let mid = { x: 0, y: 0 };
  function sway(t) {
    if (!g) measure();
    const a1 = A * Math.sin(t * 1.2);
    const a2 = A * Math.sin(t * 1.2 + 2.1);
    setL(a1);
    setR(a2);
    const r1 = (a1 * Math.PI) / 180;
    const r2 = (a2 * Math.PI) / 180;
    const d = g.lh * 0.955; // the finial at the bottom of each lantern
    const x1 = g.cl - Math.sin(r1) * d;
    const y1 = g.top + Math.cos(r1) * d;
    const x2 = g.cr - Math.sin(r2) * d;
    const y2 = g.top + Math.cos(r2) * d;
    const sag = g.lh * 0.2;
    const cx = (x1 + x2) / 2;
    const cy = Math.max(y1, y2) + sag;
    const path = `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    glow.setAttribute("d", path);
    core.setAttribute("d", path);
    mid = { x: cx, y: (y1 + y2) / 4 + cy / 2 };
  }
  addStepper((dt, t) => visible && sway(t));
  sway(0);

  let played = false;
  onSee(sec, () => {
    if (played) return;
    played = true;
    measure();
    const tl = T();
    tl.add(reveal($(".eyebrow", sec), { y: 14 }), 0)
      .add(reveal($(".title", sec), { y: 18, d: 1.1 }), 0.15)
      .from([lampL, lampR], { y: -60, autoAlpha: 0, duration: 1.4, stagger: 0.25, ease: "back.out(1.3)" }, 0.4)
      .from($(".rod"), { scaleX: 0, duration: 1, ease: "power3.out", transformOrigin: "50% 50%" }, 0.3)
      .to([glow, core], { strokeDashoffset: 0, duration: 2.4, ease: "power2.inOut" }, 1.7)
      .add(() => {
        gsap.set(star, { left: mid.x, top: mid.y });
        gsap.fromTo(star, { autoAlpha: 0, scale: 0.2, rotate: 0 }, { autoAlpha: 1, scale: 1.1, rotate: 90, duration: 0.9, ease: "power2.out", yoyo: true, repeat: 1 });
        burst.atEl(star, { n: env.tier === "A" ? 16 : 8, size: [10, 26], speed: [30, 130], ring: false });
      }, 4.0)
      .add(reveal($$(".fam", sec), { y: 18, d: 1, stagger: 0.25 }), 3.1);
  }, { threshold: 0.28 });
  gsap.set($$(".fam", sec), { autoAlpha: 0 });
  gsap.set($(".eyebrow", sec), { autoAlpha: 0 });
  gsap.set($(".title", sec), { autoAlpha: 0 });
}
