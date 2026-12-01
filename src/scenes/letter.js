// S3: tap the casket, lift the envelope, break the seal - the personal letter unfolds.
import { $, $$, gsap, T, onSee, reveal, splitWords, vibrate } from "../core/motion.js";
import { env, reduced } from "../core/env.js";
import { burst } from "../core/fx.js";
import { audio } from "../core/audio.js";

export function initLetter(ctx) {
  const sec = $("#s-letter");
  const casket = $("#casket");
  const stage = $("#casket-stage");
  const lid = $("#c-lid");
  const inner = $("#c-inner");
  const glow = $("#c-glow");
  const envl = $("#envelope");
  const flap = $(".env-flap", envl);
  const card = $(".env-card", envl);
  const seal = $("#seal");
  const hit = $("#c-hit");
  const hint = $("#casket-hint");
  const head = $(".l-head");

  onSee(sec, () => {
    reveal(head, { y: 18, d: 1 });
    gsap.fromTo(casket, { autoAlpha: 0, y: 34, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.3, delay: reduced ? 0 : 0.25, ease: "power3.out" });
    reveal(hint, { y: 8, d: 1, delay: 1.1 });
  }, { threshold: 0.3 });
  gsap.set(casket, { autoAlpha: 0 });
  gsap.set(hint, { autoAlpha: 0 });

  let state = "closed";
  let sealNudge;

  function openCasket() {
    if (state !== "closed") return;
    state = "opening";
    hit.disabled = true;
    audio.open();
    vibrate(14);
    stage.classList.add("opened");
    gsap.set(lid, { transformPerspective: 900 });
    gsap.set(flap, { transformPerspective: 800 });
    gsap.to(hint, { autoAlpha: 0, duration: 0.3 });
    burst.atEl(hit, { n: env.tier === "A" ? 26 : 14, size: [12, 32], speed: [40, 210] });

    const tl = T({ onComplete: () => (state = "ready") });
    tl.to(casket, { scale: 1.035, duration: 0.22, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0)
      .to(glow, { autoAlpha: 1, duration: 0.9, ease: "power2.out" }, 0.15)
      .to(inner, { autoAlpha: 1, duration: 0.5 }, 0.5)
      .to(lid, { rotateX: 74, yPercent: -14, duration: 1.15, ease: "power3.inOut" }, 0.3)
      .to(lid, { autoAlpha: 0, duration: 0.45, ease: "power1.in" }, 1.0)
      .set(envl, { autoAlpha: 1 }, 0.75)
      .to(envl, { yPercent: -122, scale: 1.04, duration: 1.7, ease: "power3.out" }, 0.8)
      .add(() => burst.atEl(envl, { n: env.tier === "A" ? 20 : 10, size: [10, 26], speed: [30, 150], ring: false }), 1.7)
      .to(glow, { opacity: 0.55, duration: 1.2 }, 1.6)
      .add(() => {
        hint.textContent = ctx.copy.letter.sealHint;
        gsap.to(hint, { autoAlpha: 1, duration: 0.8 });
        seal.tabIndex = 0;
        seal.focus({ preventScroll: true });
        sealNudge = setTimeout(() => burst.atEl(seal, { n: 8, size: [10, 22], speed: [20, 80], ring: true }), 5000);
      }, 2.2);
  }

  function breakSeal() {
    if (state !== "ready") return;
    state = "done";
    clearTimeout(sealNudge);
    audio.crack();
    vibrate([22, 40, 30]);
    burst.atEl(seal, { n: env.tier === "A" ? 40 : 20, size: [12, 36], speed: [60, 260] });
    gsap.to(hint, { autoAlpha: 0, duration: 0.3 });

    const tl = T({ onComplete: () => ctx.showLetter() });
    tl.to($(".sl", seal), { x: "-70%", y: "50%", rotate: -26, autoAlpha: 0, duration: 0.95, ease: "power2.in" }, 0)
      .to($(".sr", seal), { x: "70%", y: "70%", rotate: 30, autoAlpha: 0, duration: 0.95, ease: "power2.in" }, 0)
      .to(flap, { rotateX: 90, duration: 0.45, ease: "power1.in" }, 0.15)
      .set(flap, { zIndex: 0 })
      .to(flap, { rotateX: 180, duration: 0.55, ease: "power1.out" })
      .to(card, { yPercent: -64, duration: 1, ease: "power3.out" }, 0.55)
      .to(glow, { opacity: 1, duration: 0.6 }, 0.6)
      .to([casket], { y: 30, autoAlpha: 0, duration: 0.9, ease: "power2.in" }, 1.7);
  }

  hit.addEventListener("click", openCasket);
  seal.addEventListener("click", breakSeal);

  // the letter itself
  const paper = $("#paper");
  const body = $$(".body", paper);
  let shown = false;
  ctx.showLetter = () => {
    ctx.openGate();
    if (shown) return;
    shown = true;
    const words = body.flatMap((p) => splitWords(p));
    const others = $$(".dear, .salaam, .urdu, .urdu-en, .with, .sign, .paper-seal", paper);
    gsap.set(paper, { autoAlpha: 0, y: 46 });
    gsap.set(words, { autoAlpha: 0, y: 7 });
    gsap.set(others, { autoAlpha: 0, y: 12 });
    ctx.scrollTo($("#s-paper"), 1.5, () => {
      const tl = T();
      tl.to(paper, { autoAlpha: 1, y: 0, duration: 1.1, ease: "power3.out" }, 0)
        .to($(".dear", paper), { autoAlpha: 1, y: 0, duration: 0.9 }, 0.35)
        .to($(".salaam", paper) || {}, { autoAlpha: 1, y: 0, duration: 0.7 }, 0.9)
        .to(words, { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.026, ease: "power2.out" }, 1.1)
        .to($(".urdu", paper) || {}, { autoAlpha: 1, y: 0, duration: 1 }, ">-0.2")
        .to($(".urdu-en", paper), { autoAlpha: 1, y: 0, duration: 0.8 }, "<0.3")
        .to($(".with", paper), { autoAlpha: 1, y: 0, duration: 0.8 }, ">-0.2")
        .to($(".sign", paper), { autoAlpha: 1, y: 0, duration: 1.1, ease: "power2.out" }, ">-0.3")
        .to($(".paper-seal", paper), { autoAlpha: 1, y: 0, duration: 0.9 }, "<0.4")
        .add(() => burst.atEl($(".paper-seal", paper), { n: 14, size: [10, 26], speed: [30, 140], ring: false }), "<0.2");
    });
    ctx.rail.refresh();
  };
}
