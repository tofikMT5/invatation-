// S5: "Open the window" - the jharokha shutters swing back on the chudi table; the details slide out.
import { $, $$, gsap, T, onSee, reveal, vibrate } from "../core/motion.js";
import { env } from "../core/env.js";
import { burst } from "../core/fx.js";
import { audio } from "../core/audio.js";
import { istParts, niceTime, MONTHS, WEEKDAYS, calendarFile, download } from "../core/time.js";
import { icons } from "../core/svg.js";
import { esc } from "../dom.js";

export function initEvent(ctx) {
  const { cfg, copy, when } = ctx;
  const ev = cfg.event;
  const sec = $("#s-event");
  const box = $("#jh-box");
  const hit = $("#jh-hit");
  const hint = $("#jh-hint");
  const leafL = $(".jh-leaf-l");
  const leafR = $(".jh-leaf-r");
  const room = $(".jh-room");
  const glow = $(".jh-glow");
  const card = $("#ev-card");

  // ── the card's content (hidden until the window opens) ──
  const p = when ? istParts(when) : null;
  const parts = [];
  if (p) {
    parts.push(`<p class="ev-day">${WEEKDAYS[p.weekday].toUpperCase()}</p>`);
    parts.push(`<p class="ev-date">${p.day} ${MONTHS[p.month]} ${p.year}</p>`);
    parts.push(`<p class="ev-time">${niceTime(p)}${ev.timeNote ? " " + esc(ev.timeNote) : ""}</p>`);
  } else {
    parts.push(`<p class="ev-soon">${copy.event.soon}</p>`);
  }
  parts.push(`<i class="ev-sep"></i>`);
  parts.push(`<p class="ev-venue">${esc(ev.venueName)}</p>`);
  if (ev.address) parts.push(`<p class="ev-addr">${esc(ev.address)}</p>`);
  if (ev.dressCode) parts.push(`<p class="ev-dress">${copy.event.dress}<b>${esc(ev.dressCode)}</b></p>`);
  const btns = [];
  if (ev.mapsUrl) btns.push(`<a class="btn" id="b-dir" href="${esc(ev.mapsUrl)}" target="_blank" rel="noopener">${icons.pin}<span>${copy.event.directions}</span></a>`);
  if (when) btns.push(`<button class="btn" id="b-cal" type="button">${icons.cal}<span>${copy.event.calendar}</span></button>`);
  if (btns.length) parts.push(`<div class="btn-row">${btns.join("")}</div>`);
  card.innerHTML = parts.join("");

  const calBtn = $("#b-cal");
  if (calBtn)
    calBtn.addEventListener("click", () => {
      const where = [ev.venueName, ev.address].filter(Boolean).join(", ");
      download(
        "Chudi-Rasm.ics",
        calendarFile({
          title: `${ev.title} — ${cfg.couple.groom} & ${cfg.couple.bride}`,
          start: when,
          minutes: ev.durationMinutes || 180,
          location: where,
          description: `${ev.title} (${ev.subtitle}) of ${cfg.couple.groom} & ${cfg.couple.bride}.`
        })
      );
      audio.chime();
    });

  // ── entrance ──
  gsap.set($$(".eyebrow, .title, .subtitle", sec), { autoAlpha: 0 });
  gsap.set($("#jh"), { autoAlpha: 0 });
  onSee(sec, () => {
    const tl = T();
    tl.add(reveal($(".eyebrow", sec), { y: 14 }), 0)
      .add(reveal($(".title", sec), { y: 18, d: 1.1 }), 0.15)
      .add(reveal($(".subtitle", sec), { y: 12 }), 0.5)
      .fromTo($("#jh"), { autoAlpha: 0, y: 36, scale: 0.95 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.4, ease: "power3.out" }, 0.7);
  }, { threshold: 0.25 });

  // ── open the window ──
  let opened = false;
  function open() {
    if (opened) return;
    opened = true;
    hit.disabled = true;
    audio.open();
    vibrate(14);
    burst.atEl(box, { n: env.tier === "A" ? 26 : 14, size: [12, 32], speed: [50, 220] });
    gsap.set([leafL, leafR], { transformPerspective: 900 });
    const tl = T();
    tl.to(hint, { autoAlpha: 0, duration: 0.3 }, 0)
      .to(glow, { autoAlpha: 1, duration: 1.2, ease: "power2.out" }, 0)
      .fromTo(room, { scale: 1.1 }, { scale: 1, duration: 2.2, ease: "power2.out", transformOrigin: "50% 60%" }, 0)
      .to(leafL, { rotateY: 86, duration: 1.5, ease: "power3.inOut" }, 0.1)
      .to(leafR, { rotateY: -86, duration: 1.5, ease: "power3.inOut" }, 0.1)
      .to([leafL, leafR], { filter: "brightness(.45)", duration: 1.3 }, 0.2)
      .to(glow, { opacity: 0.6, duration: 1.4 }, 1.4)
      .set(card, { visibility: "visible" }, 1.3)
      .fromTo(card, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: "power3.out" }, 1.3)
      .from($$("#ev-card > *"), { autoAlpha: 0, y: 12, duration: 0.7, stagger: 0.12, ease: "power2.out" }, 1.6)
      .add(() => burst.atEl(card, { n: 14, size: [10, 24], speed: [30, 140], ring: false }), 1.8)
      .add(() => {
        const sc = ctx.scroller;
        const target = Math.min(sc.scrollHeight - sc.clientHeight, card.offsetTop + sec.offsetTop - sc.clientHeight * 0.18);
        if (target > sc.scrollTop + 20) gsap.to(sc, { scrollTop: target, duration: 1.4, ease: "power2.inOut" });
      }, 2.3);
  }
  hit.addEventListener("click", open);
}
