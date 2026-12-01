// S2: the palace of mirrors. Names are "written" in gold script on the emerald arch.
import { $, $$, gsap, T } from "../core/motion.js";
import { env, loadImg, reduced } from "../core/env.js";
import { hotspots, GlintField, addParallax, burst } from "../core/fx.js";

export function initHall(ctx) {
  const art = $("#hall-art");
  addParallax(art, 9);
  addParallax($("#hall-text"), 6);

  const A = env.tier === "A";
  const field = new GlintField(art, {
    count: A ? 84 : env.tier === "B" ? 42 : 22,
    size: [14, 40],
    curtain: A ? 74 : env.tier === "B" ? 34 : 0,
    dust: A ? 40 : env.tier === "B" ? 16 : 0,
    tint: "warm"
  });
  loadImg($(".art-img", art).src).then((img) => field.setHot(hotspots(img, { w: 130, max: 120, pct: 0.9, minDist: 0.014 })));

  const bis = $(".bismillah");
  const tog = $(".together");
  const amp = $(".amp");
  const inv = $(".invite");
  const nm = $$(".nm");
  const pens = $$(".pen");
  const cue = $("#cue");
  const animated = [bis, tog, amp, inv].filter(Boolean);
  let played = false;

  function showAll() {
    gsap.set(animated, { autoAlpha: 1, clearProps: "filter" });
    nm.forEach((n) => n.style.setProperty("--p", "100%"));
    gsap.set(cue, { autoAlpha: 1 });
    ctx.hallDone();
  }

  function play({ instant = false } = {}) {
    if (played) return;
    played = true;
    if (instant || reduced) return showAll();
    const tl = T({ onComplete: ctx.hallDone });
    if (bis) tl.fromTo(bis, { autoAlpha: 0, filter: "blur(7px)" }, { autoAlpha: 1, filter: "blur(0px)", duration: 1.3, ease: "power2.out" }, 0.1);
    tl.fromTo(tog, { autoAlpha: 0, letterSpacing: "0.55em" }, { autoAlpha: 1, letterSpacing: "0.3em", duration: 1.6, ease: "power2.out" }, 0.6);

    const write = (i, at) => {
      const n = nm[i];
      const pen = pens[i];
      const st = { p: -14 };
      tl.to(st, { p: 100, duration: 1.75, ease: "power1.inOut", onUpdate: () => n.style.setProperty("--p", st.p + "%") }, at);
      tl.fromTo(pen, { left: "6%", autoAlpha: 0 }, { left: "96%", duration: 1.75, ease: "power1.inOut" }, at);
      tl.to(pen, { autoAlpha: 1, duration: 0.25 }, at).to(pen, { autoAlpha: 0, duration: 0.35 }, at + 1.5);
    };
    write(0, 1.2);
    tl.fromTo(amp, { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.8, ease: "back.out(2)" }, 2.9);
    tl.add(() => burst.atEl(amp, { n: 12, size: [10, 24], speed: [30, 120], ring: false }), 3.0);
    write(1, 3.3);
    tl.fromTo(inv, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: "power2.out" }, 5.1);
    tl.add(() => burst.atEl($(".names"), { n: 18, size: [12, 30], speed: [40, 190], ring: false }), 5.2);
    tl.fromTo(cue, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 6.4);
  }

  cue.addEventListener("click", () => ctx.scrollTo($("#s-letter"), 1.3));
  // hide the cue once the guest has moved on
  ctx.scroller.addEventListener("scroll", () => {
    if (ctx.scroller.scrollTop > 40) gsap.to(cue, { autoAlpha: 0, duration: 0.3, overwrite: true });
  }, { passive: true });

  ctx.hall = { play };
  return { play };
}
