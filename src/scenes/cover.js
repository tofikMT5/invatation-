// S1: emerald doors. Tap the bangle medallion and they swing open onto the palace of mirrors.
import { $, $$, gsap, T, twinkles, vibrate } from "../core/motion.js";
import { env, reduced, store, loadImg } from "../core/env.js";
import { hotspots, burst, enableTilt } from "../core/fx.js";
import { audio } from "../core/audio.js";

export function initCover(ctx) {
  const cover = $("#s-cover");
  const art = $("#cover-art");
  const medal = $("#c-medal");
  const hall = $("#hall-wrap");
  const leafL = $(".c-leaf-l");
  const leafR = $(".c-leaf-r");
  const shades = $$(".c-shade");
  const light = $(".c-light");
  const sheen = $(".c-sheen");
  const texts = [$(".c-label"), $(".c-hint"), $("#c-skip")];

  // gems on the door leaves twinkle where the artwork is actually brightest
  const A = env.tier === "A";
  const perLeaf = A ? 30 : env.tier === "B" ? 16 : 7;
  [leafL, leafR].forEach(async (leaf) => {
    const img = $("img", leaf);
    await loadImg(img.src);
    const hs = hotspots(img, { max: 70, pct: 0.94 });
    twinkles($(".c-stars", leaf), hs, { n: perLeaf, size: [14, 30] });
  });
  (async () => {
    const mi = await loadImg($(".c-medal-half img").src);
    twinkles($(".c-medal-stars"), hotspots(mi, { max: 24, pct: 0.9 }), { n: A ? 6 : 3, size: [10, 20] });
  })();

  if (store.get("chudi-seen") && !sessionStorage.getItem("chudi-replay")) $("#c-skip").hidden = false;

  let opening = false;
  // every few seconds the bangle hops once, so nobody wonders where to tap
  const nudge = setInterval(() => {
    medal.classList.remove("nudge");
    void medal.offsetWidth;
    medal.classList.add("nudge");
  }, 7000);

  function finish() {
    cover.classList.add("gone");
    ctx.app.classList.add("unlocked");
    ctx.scroller.focus({ preventScroll: true });
    ctx.afterCover();
  }

  function open({ instant = false } = {}) {
    if (opening) return;
    opening = true;
    clearInterval(nudge);
    enableTilt();
    store.set("chudi-seen", "1");
    sessionStorage.removeItem("chudi-replay");
    medal.disabled = true;

    if (instant) {
      gsap.set(hall, { scale: 1 });
      finish();
      ctx.hall.play({ instant: true });
      return;
    }

    audio.clink();
    audio.whoosh();
    vibrate(16);
    burst.atEl(medal, { n: env.tier === "A" ? 34 : 18, size: [14, 38], speed: [60, 280] });

    gsap.set([leafL, leafR], { transformPerspective: 1500 });
    gsap.set(hall, { transformOrigin: "50% 55%" });
    const tl = T({ onComplete: finish });
    tl.to(texts, { autoAlpha: 0, duration: 0.45 }, 0)
      .to(sheen, { autoAlpha: 0, duration: 0.2 }, 0)
      .fromTo(light, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.5, ease: "power2.out" }, 0.1)
      .to(leafL, { rotateY: 104, duration: 2.6, ease: "power2.inOut" }, 0.3)
      .to(leafR, { rotateY: -104, duration: 2.6, ease: "power2.inOut" }, 0.3)
      .to(shades, { opacity: 1, duration: 2.2, ease: "power1.in" }, 0.6)
      .fromTo(hall, { scale: 0.9 }, { scale: 1, duration: 3.2, ease: "power2.out" }, 0.3)
      .to(art, { scale: 2.9, duration: 2.1, ease: "power2.in" }, 1.5)
      .to(light, { autoAlpha: 0, duration: 1.2, ease: "power1.in" }, 2.2)
      .to(art, { autoAlpha: 0, duration: 0.55, ease: "power1.in" }, 3.05)
      .add(() => ctx.hall.play(), 2.35);
    if (reduced) tl.progress(1);
  }

  medal.addEventListener("click", () => open());
  // a tap on the doors themselves gently points at the bangle
  cover.addEventListener("click", (e) => {
    if (opening || e.target.closest("#c-medal,#c-skip")) return;
    medal.classList.remove("nudge");
    void medal.offsetWidth;
    medal.classList.add("nudge");
  });
  $("#c-skip").addEventListener("click", () => open({ instant: true }));
  return { open };
}
