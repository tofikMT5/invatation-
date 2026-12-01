// S8: a mosque at night mirrored in still water, the dua, and the closing buttons.
import { $, gsap, T, onSee } from "../core/motion.js";
import { env } from "../core/env.js";
import { GlintField, burst } from "../core/fx.js";

export function initDua(ctx) {
  const { copy, cfg } = ctx;
  const sec = $("#s-dua");
  const art = $("#dua-art");

  const A = env.tier === "A";
  // extra stars twinkling in the sky, a few sparks on the lit windows
  new GlintField(art, { count: A ? 46 : 22, size: [8, 24], period: [1.2, 3.4], tint: "white", area: [0.02, 0.02, 0.98, 0.4], dust: A ? 22 : 0 });
  if (env.tier !== "C") new GlintField(art, { count: A ? 14 : 6, size: [14, 34], period: [2, 4.5], tint: "gold", area: [0.34, 0.5, 0.66, 0.6] });

  const items = [$(".dua-ar", sec), $(".dua-en", sec), $(".orn", sec), $(".thanks", sec), $(".dua .btns", sec), $(".foot", sec)].filter(Boolean);
  gsap.set(items, { autoAlpha: 0 });
  onSee(sec, () => {
    const tl = T();
    tl.fromTo(items.slice(0, 3), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1.4, stagger: 0.5, ease: "power2.out" }, 0.3)
      .fromTo(items.slice(3), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.3, ease: "power2.out" }, 2.4)
      .add(() => burst.atEl($(".dua-ar", sec) || $(".dua-en", sec), { n: 14, size: [10, 26], speed: [30, 120], ring: false }), 1.0);
  }, { threshold: 0.45 });

  const url = location.origin + location.pathname; // never carries the original guest's name
  $("#btn-share").addEventListener("click", async () => {
    const data = { title: copy.share.title, text: copy.share.text, url };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
    } catch (e) {
      if (e && e.name === "AbortError") return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(copy.share.text + " " + url)}`, "_blank");
  });
  $("#btn-replay").addEventListener("click", () => {
    sessionStorage.setItem("chudi-replay", "1");
    location.reload();
  });
}
