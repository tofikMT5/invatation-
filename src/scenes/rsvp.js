// S7: reply by sliding a glass bangle onto a stand. No backend: the reply opens WhatsApp (and can also post to a sheet).
import { $, $$, gsap, T, onSee, reveal, vibrate } from "../core/motion.js";
import { store } from "../core/env.js";
import { burst } from "../core/fx.js";
import { audio } from "../core/audio.js";

const KEY = "chudi-rsvp-v1";

export function initRsvp(ctx) {
  const { cfg, copy, islamic } = ctx;
  const R = cfg.rsvp;
  const sec = $("#s-rsvp");
  const form = $("#rsvp-form");
  const nameIn = $("#rsvp-name");
  const noteIn = $("#rsvp-note");
  const msg = $("#rsvp-msg");
  const send = $("#rsvp-send");
  const row = $("#guests-row");
  const out = $("#guests-n");
  const btns = $$(".stand-btn");
  const by = $("#rsvp-by");

  by.textContent = R.rsvpBy ? `by ${R.rsvpBy}` : "";
  by.hidden = !R.rsvpBy;
  nameIn.value = ctx.hasGuest ? ctx.guest : "";
  row.hidden = true;

  let choice = null;
  let n = 1;
  const max = Math.max(1, R.maxGuests || 6);
  const say = (text, cls = "") => {
    msg.textContent = text;
    msg.className = "rsvp-msg " + cls;
  };

  function select(v, quiet) {
    choice = v;
    btns.forEach((b) => b.setAttribute("aria-checked", String(b.dataset.v === v)));
    row.hidden = v !== "yes";
    say("");
    if (quiet) return;
    audio.clink();
    vibrate(10);
    const stand = $(`.stand-btn[data-v="${v}"] .stand`, sec);
    setTimeout(() => burst.atEl(stand, { n: 12, size: [10, 24], speed: [30, 130], ring: false }), 700);
    setTimeout(() => audio.clink(), 780);
  }
  btns.forEach((b, i) => {
    b.addEventListener("click", () => select(b.dataset.v));
    b.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const o = btns[(i + 1) % btns.length];
        o.focus();
        select(o.dataset.v);
      }
    });
  });
  const setN = (v) => {
    n = Math.max(1, Math.min(max, v));
    out.textContent = n;
  };
  $("#g-minus").addEventListener("click", () => {
    setN(n - 1);
    audio.chime();
  });
  $("#g-plus").addEventListener("click", () => {
    setN(n + 1);
    audio.chime();
  });

  // welcome back
  try {
    const saved = JSON.parse(store.get(KEY) || "null");
    if (saved && saved.choice) {
      if (saved.name) nameIn.value = saved.name;
      setN(saved.guests || 1);
      select(saved.choice, true);
      say(copy.rsvp.replied, "ok");
    }
  } catch {
    /* ignore */
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = nameIn.value.trim().slice(0, 40);
    const note = noteIn.value.trim().slice(0, 240);
    if (!name) {
      say("Please write your name", "warn");
      nameIn.focus();
      return;
    }
    if (!choice) {
      say(copy.rsvp.pick, "warn");
      return;
    }
    const yes = choice === "yes";
    const payload = { name, attending: yes, guests: yes ? n : 0, note, at: new Date().toISOString() };
    const text = `${islamic ? "Assalamu Alaikum!" : "Hello!"} ${name} here. ${yes ? copy.rsvp.yes : copy.rsvp.no}${yes ? ` — Guests: ${n}.` : "."}${note ? ` Note: ${note}` : ""}`;
    const num = (R.whatsappNumber || "").replace(/\D/g, "");
    const url = `https://wa.me/${num}?text=${encodeURIComponent(text)}`;

    if (R.webhookUrl) {
      try {
        fetch(R.webhookUrl, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) }).catch(() => {});
      } catch {
        /* the WhatsApp message still goes out */
      }
    }
    store.set(KEY, JSON.stringify({ choice, name, guests: payload.guests }));
    say(yes ? copy.rsvp.okYes(name) : copy.rsvp.okNo(name), "ok");
    audio.chime();
    vibrate([12, 30, 12]);
    if (yes) burst.shower();
    burst.atEl(send, { n: 16, size: [10, 26], speed: [40, 170], ring: false });
    setTimeout(() => {
      const w = window.open(url, "_blank");
      if (w) w.opener = null;
      else location.href = url;
    }, 900);
  });

  gsap.set($$(".eyebrow, .title, .by, .rsvp-card", sec), { autoAlpha: 0 });
  onSee(sec, () => {
    const tl = T();
    tl.add(reveal($(".eyebrow", sec), { y: 14 }), 0)
      .add(reveal($(".title", sec), { y: 18, d: 1.1 }), 0.15)
      .add(reveal(by, { y: 10 }), 0.4)
      .add(reveal($(".rsvp-card", sec), { y: 34, d: 1.3 }), 0.55);
  }, { threshold: 0.25 });
}
