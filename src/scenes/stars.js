// S6: a jewelled astrolabe-style dial (real SVG text) that the guest turns to find the date,
// then a glittering dot-matrix countdown.
import { $, $$, gsap, T, onSee, reveal, vibrate } from "../core/motion.js";
import { env, reduced, rnd } from "../core/env.js";
import { burst, addStepper, sprites } from "../core/fx.js";
import { audio } from "../core/audio.js";
import { istParts, niceTime, MONTHS, WEEKDAYS } from "../core/time.js";
import { esc } from "../dom.js";

const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const DAY = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

/* ── the dial ────────────────────────────────────────────────────────────────── */
const label = (txt, i, n, r, fs) =>
  `<text class="rl" data-i="${i}" transform="rotate(${((i * 360) / n).toFixed(3)}) translate(0 ${-r})" font-size="${fs}" text-anchor="middle" dominant-baseline="central">${txt}</text>`;
const ticks = (n, r1, r2) =>
  `<g stroke="#9a7420" stroke-width=".8" opacity=".65">${Array.from({ length: n }, (_, i) => `<line x1="0" y1="${-r1}" x2="0" y2="${-r2}" transform="rotate(${((i * 360) / n - 180 / n).toFixed(3)})"/>`).join("")}</g>`;
const gem = (r, deg, rad, fill) => {
  const a = (deg * Math.PI) / 180;
  return `<circle cx="${(Math.sin(a) * r).toFixed(2)}" cy="${(-Math.cos(a) * r).toFixed(2)}" r="${rad}" fill="url(#${fill})" stroke="#6e5216" stroke-width=".5"/>`;
};

function dialSVG() {
  const petals = Array.from({ length: 12 }, (_, i) => `<path d="M0 -64C15 -46 15 -24 0 -9C-15 -24 -15 -46 0 -64Z" transform="rotate(${i * 30})" fill="url(#ag)" stroke="#5e4513" stroke-width=".7"/>`).join("");
  const petals2 = Array.from({ length: 12 }, (_, i) => `<path d="M0 -52C8 -40 8 -28 0 -18C-8 -28 -8 -40 0 -52Z" transform="rotate(${i * 30 + 15})" fill="#0b4a39" stroke="#e7c469" stroke-width=".8"/>`).join("");
  const dots = Array.from({ length: 36 }, (_, i) => `<circle cx="0" cy="-74" r="1.5" transform="rotate(${i * 10})" fill="#f6dd9a"/>`).join("");
  const rim = Array.from({ length: 24 }, (_, i) => gem(196, i * 15, i % 3 === 0 ? 4 : 3, ["age", "agp", "agr"][i % 3])).join("");
  return `
<svg viewBox="-210 -276 420 486" role="img" aria-label="Date dial">
  <defs>
    <linearGradient id="ag" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6a22"/><stop offset=".25" stop-color="#e7c469"/><stop offset=".45" stop-color="#fff3c4"/><stop offset=".7" stop-color="#d4af37"/><stop offset="1" stop-color="#7a5a18"/></linearGradient>
    <linearGradient id="ai" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf5"/><stop offset=".6" stop-color="#f1e8d0"/><stop offset="1" stop-color="#dccfa8"/></linearGradient>
    <radialGradient id="agc" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#16856a"/><stop offset=".6" stop-color="#0a4535"/><stop offset="1" stop-color="#04231b"/></radialGradient>
    <radialGradient id="age" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8df5cc"/><stop offset=".5" stop-color="#0f8f66"/><stop offset="1" stop-color="#05402d"/></radialGradient>
    <radialGradient id="agr" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff9aaa"/><stop offset=".5" stop-color="#b3152f"/><stop offset="1" stop-color="#5c0a18"/></radialGradient>
    <radialGradient id="agp" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f3e9d2"/><stop offset="1" stop-color="#b9a987"/></radialGradient>
  </defs>
  <!-- crown -->
  <g>
    <circle cx="0" cy="-262" r="9.5" fill="none" stroke="url(#ag)" stroke-width="4"/>
    <path d="M-66 -192C-62 -216 -38 -228 -17 -243C-10 -248 -6 -253 0 -253C6 -253 10 -248 17 -243C38 -228 62 -216 66 -192Z" fill="url(#ag)" stroke="#5e4513" stroke-width="1"/>
    <g fill="#04231b" stroke="#f6dd9a" stroke-width="1.2">
      <circle cx="0" cy="-226" r="9"/><circle cx="-30" cy="-212" r="7"/><circle cx="30" cy="-212" r="7"/><circle cx="-48" cy="-198" r="5"/><circle cx="48" cy="-198" r="5"/>
    </g>
    <circle cx="0" cy="-226" r="4.5" fill="url(#age)" stroke="#6e5216" stroke-width=".5"/>
  </g>
  <!-- bezel -->
  <circle r="203" fill="none" stroke="#5e4513" stroke-width=".9"/>
  <circle r="196" fill="none" stroke="url(#ag)" stroke-width="10"/>
  <circle r="190" fill="#06291f"/>
  ${rim}
  <!-- rotating rings -->
  <g id="ringA"><circle r="166" fill="none" stroke="url(#ai)" stroke-width="32"/>${ticks(12, 151, 181)}${MON.map((t, i) => label(t, i, 12, 166, 12.5)).join("")}</g>
  <g id="ringB"><circle r="133" fill="none" stroke="url(#ai)" stroke-width="30"/>${ticks(31, 119, 147)}${Array.from({ length: 31 }, (_, i) => label(i + 1, i, 31, 133, 11.5)).join("")}</g>
  <g id="ringC"><circle r="102" fill="none" stroke="url(#ai)" stroke-width="28"/>${ticks(14, 89, 115)}${Array.from({ length: 14 }, (_, i) => label(DAY[i % 7], i, 14, 102, 9.6)).join("")}</g>
  <circle r="150" fill="none" stroke="url(#ag)" stroke-width="2.8"/>
  <circle r="117.5" fill="none" stroke="url(#ag)" stroke-width="2.8"/>
  <circle r="87.5" fill="none" stroke="url(#ag)" stroke-width="3.2"/>
  <!-- core -->
  <g id="core"><circle r="86" fill="url(#agc)"/>${dots}${petals}${petals2}<circle r="12" fill="url(#agr)" stroke="#e7c469" stroke-width="1.6"/><circle cx="-3.5" cy="-4" r="3" fill="#fff" opacity=".7"/></g>
  <!-- reader window -->
  <rect x="-17" y="-186" width="34" height="100" rx="6" fill="none" stroke="#c9a13a" stroke-width="1.2" stroke-dasharray="3 3" opacity=".85"/>
  <g class="astro-sel"><rect x="-17" y="-186" width="34" height="100" rx="6" fill="rgba(255,236,170,.22)" stroke="#fff3c4" stroke-width="2"/></g>
  <path d="M-11 -208L11 -208L0 -186Z" fill="url(#ag)" stroke="#5e4513" stroke-width=".9"/>
  <circle cx="0" cy="-203" r="4" fill="url(#age)" stroke="#f6dd9a" stroke-width=".8"/>
</svg>`;
}

/* ── dot-matrix countdown ──────────────────────────────────────────────────────── */
const FONT = {
  0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  5: ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  6: ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  9: ["01110", "10001", "10001", "01111", "00001", "00010", "01100"]
};

class DotGroup {
  constructor(canvas) {
    this.cv = canvas;
    this.ctx = canvas.getContext("2d");
    this.digits = "";
    this.cells = [];
    this.vis = false;
    this.n = 0;
    this.layout(2);
  }
  layout(count) {
    this.count = count;
    this.cols = count * 6 - 1;
    this.cv.style.aspectRatio = `${this.cols + 2} / 9`;
    const w = this.cv.clientWidth || 140;
    this.d = Math.min(window.devicePixelRatio || 1, env.dpr);
    this.cv.width = Math.round(w * this.d);
    this.cv.height = Math.round(((w * 9) / (this.cols + 2)) * this.d);
    this.p = w / (this.cols + 2);
    this.cells = [];
    for (let r = 0; r < 7; r++) for (let c = 0; c < this.cols; c++) this.cells.push({ on: false, ph: Math.random() * 6.28, tw: rnd(1.4, 3.2), fl: 0, sp: 0 });
    this.digits = "";
  }
  set(str) {
    if (str.length !== this.count) this.layout(str.length);
    for (let k = 0; k < str.length; k++) {
      if (str[k] === this.digits[k]) continue;
      const g = FONT[str[k]];
      for (let r = 0; r < 7; r++)
        for (let c = 0; c < 5; c++) {
          const cell = this.cells[r * this.cols + k * 6 + c];
          const on = g[r][c] === "1";
          if (on && !cell.on) cell.fl = 1;
          cell.on = on;
        }
    }
    this.digits = str;
  }
  draw(dt, t) {
    const { ctx, p, d } = this;
    const W = this.cv.width / d;
    const H = this.cv.height / d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    // a random lit dot throws a glint now and then
    if (Math.random() < dt * 5) {
      const lit = this.cells.filter((c) => c.on);
      if (lit.length) lit[(Math.random() * lit.length) | 0].sp = 1;
    }
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cell = this.cells[r * this.cols + c];
        const x = (c + 1.5) * p;
        const y = (r + 1.5) * p;
        if (!cell.on) {
          ctx.globalAlpha = 0.16;
          ctx.fillStyle = "#c9a13a";
          ctx.beginPath();
          ctx.arc(x, y, p * 0.11, 0, 6.283);
          ctx.fill();
          continue;
        }
        const a = 0.72 + 0.28 * Math.sin(t * cell.tw + cell.ph);
        ctx.globalAlpha = a;
        const s = p * 1.9;
        ctx.drawImage(sprites.gold, x - s / 2, y - s / 2, s, s);
        ctx.globalAlpha = Math.min(1, a + 0.15);
        ctx.fillStyle = "#fff6d8";
        ctx.beginPath();
        ctx.arc(x, y, p * 0.2, 0, 6.283);
        ctx.fill();
        if (cell.fl > 0) {
          ctx.globalAlpha = cell.fl;
          const f = p * 3.4;
          ctx.drawImage(sprites.white, x - f / 2, y - f / 2, f, f);
          cell.fl = Math.max(0, cell.fl - dt * 1.6);
        }
        if (cell.sp > 0) {
          ctx.globalAlpha = cell.sp;
          const f = p * 4.4;
          ctx.drawImage(sprites.warm, x - f / 2, y - f / 2, f, f);
          cell.sp = Math.max(0, cell.sp - dt * 2.4);
        }
      }
    }
    ctx.globalAlpha = 1;
  }
}

/* ── scene ─────────────────────────────────────────────────────────────────────────── */
export function initStars(ctx) {
  const { cfg, copy, when } = ctx;
  const sec = $("#s-stars");
  if (!when) {
    sec.hidden = true;
    return;
  }
  const ev = cfg.event;
  const p = istParts(when);
  const end = new Date(when.getTime() + (ev.durationMinutes || 180) * 60000);
  const passed = Date.now() > end.getTime();

  const astro = $("#astro");
  astro.innerHTML = dialSVG() + `<div class="dial-hit" aria-hidden="true"></div>`;
  const svg = $("svg", astro);
  const hitArea = $(".dial-hit", astro);
  const rA = $("#ringA");
  const rB = $("#ringB");
  const rC = $("#ringC");
  const core = $("#core");
  const hint = $("#astro-hint");
  const whenEl = $("#when");
  const cd = $("#cd");
  const past = $("#cd-past");

  // target labels end up under the reader window when theta is a multiple of 360
  const aMonth = -p.month * 30;
  const aDay = -(p.day - 1) * (360 / 31);
  const aWeek = -p.weekday * (360 / 14);
  const theta = { v: 205 };
  const apply = () => {
    const t = theta.v;
    rA.setAttribute("transform", `rotate(${(aMonth + t).toFixed(2)})`);
    rB.setAttribute("transform", `rotate(${(aDay - 2 * t).toFixed(2)})`);
    rC.setAttribute("transform", `rotate(${(aWeek + 3 * t).toFixed(2)})`);
    core.setAttribute("transform", `rotate(${(-t * 0.5).toFixed(2)})`);
  };
  apply();
  const markTargets = () => {
    $$(".rl", rA)[p.month]?.classList.add("sel");
    $$(".rl", rB)[p.day - 1]?.classList.add("sel");
    $$(".rl", rC)[p.weekday]?.classList.add("sel");
  };

  // ── countdown ──
  const groups = {};
  $$(".cd-g", cd).forEach((g) => (groups[g.dataset.k] = new DotGroup($("canvas", g))));
  const tick = () => {
    const ms = Math.max(0, when.getTime() - Date.now());
    const s = Math.floor(ms / 1000);
    const dd = Math.floor(s / 86400);
    const two = (n) => String(n).padStart(2, "0");
    groups.days.set(dd > 99 ? String(dd) : two(dd));
    groups.hours.set(two(Math.floor((s % 86400) / 3600)));
    groups.minutes.set(two(Math.floor((s % 3600) / 60)));
    groups.seconds.set(two(s % 60));
  };
  let cdOn = false;
  let tickTimer;
  const cdObs = new IntersectionObserver(([e]) => Object.values(groups).forEach((g) => (g.vis = e.isIntersecting)), { threshold: 0.05 });
  addStepper((dt, t) => {
    if (!cdOn) return;
    Object.values(groups).forEach((g) => g.vis && (++g.n % (env.tier === "C" ? 3 : 2) === 0) && g.draw(dt * 2, t));
  });

  // ── reveal ──
  let locked = false;
  function lock() {
    if (locked) return;
    locked = true;
    idle && idle.kill();
    markTargets();
    astro.classList.add("locked");
    hitArea.style.pointerEvents = "none";
    audio.chime();
    audio.clink();
    vibrate([14, 30, 14]);
    burst.atEl(svg, { n: env.tier === "A" ? 34 : 18, size: [12, 34], speed: [60, 260] });
    gsap.to(hint, { autoAlpha: 0, duration: 0.4 });

    whenEl.innerHTML = `<p class="w-day">${WEEKDAYS[p.weekday].toUpperCase()}</p><p class="w-date script"><span class="foil">${p.day} ${MONTHS[p.month]} ${p.year}</span></p><p class="w-time">${niceTime(p)}${ev.timeNote ? " " + esc(ev.timeNote) : ""}${ev.venueName ? ` · ${esc(ev.venueName)}` : ""}</p>`;
    const tl = T();
    tl.from($$("#when > *"), { autoAlpha: 0, y: 14, duration: 0.9, stagger: 0.18, ease: "power2.out" }, 0.4);
    if (passed) {
      past.textContent = copy.stars.past;
      tl.from(past, { autoAlpha: 0, y: 12, duration: 1 }, 1.2);
      cd.hidden = true;
    } else {
      cd.style.display = "grid";
      Object.values(groups).forEach((g) => g.layout(g.count));
      tick();
      tickTimer = setInterval(tick, 1000);
      cdOn = true;
      cdObs.observe(cd);
      tl.fromTo($$(".cd-g", cd), { autoAlpha: 0, y: 18, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1, stagger: 0.18, ease: "power3.out" }, 1.0);
      tl.add(() => ctx.scrollBy(Math.min(250, ctx.scroller.scrollHeight - ctx.scroller.clientHeight - ctx.scroller.scrollTop), 1.6), 1.6);
    }
  }

  // drag the dial
  const nearest = (v) => ((((v + 180) % 360) + 360) % 360) - 180; // signed distance to the nearest multiple of 360
  let dragging = false;
  let lastA = 0;
  let vel = 0;
  let lastT = 0;
  const centre = () => {
    const r = svg.getBoundingClientRect();
    return { x: r.left + (210 / 420) * r.width, y: r.top + (276 / 486) * r.height };
  };
  const angleOf = (e) => {
    const c = centre();
    return (Math.atan2(e.clientY - c.y, e.clientX - c.x) * 180) / Math.PI;
  };
  const checkLock = () => {
    const d = nearest(theta.v);
    if (Math.abs(d) < 8 && !locked) {
      gsap.killTweensOf(theta);
      gsap.to(theta, { v: theta.v - d, duration: 0.55, ease: "power3.out", onUpdate: apply, onComplete: lock });
      return true;
    }
    return false;
  };
  hitArea.addEventListener("pointerdown", (e) => {
    if (locked) return;
    dragging = true;
    gsap.killTweensOf(theta);
    idle && idle.kill();
    hitArea.setPointerCapture(e.pointerId);
    lastA = angleOf(e);
    lastT = performance.now();
    vel = 0;
    astro.classList.add("grab");
  });
  hitArea.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const a = angleOf(e);
    let d = a - lastA;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    lastA = a;
    const now = performance.now();
    vel = (d / Math.max(8, now - lastT)) * 1000 * 0.4 + vel * 0.6;
    lastT = now;
    theta.v += d;
    apply();
    if (Math.abs(nearest(theta.v)) < 8) {
      dragging = false;
      checkLock();
    }
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    if (locked) return;
    const to = theta.v + Math.max(-700, Math.min(700, vel * 0.55));
    gsap.to(theta, {
      v: to,
      duration: 1.5,
      ease: "power3.out",
      onUpdate: () => {
        apply();
        if (Math.abs(nearest(theta.v)) < 8) {
          gsap.killTweensOf(theta);
          checkLock();
        }
      }
    });
  };
  hitArea.addEventListener("pointerup", release);
  hitArea.addEventListener("pointercancel", release);

  // if nobody touches it, the dial finds the date by itself
  let idle = null;
  gsap.set($$(".eyebrow, .title", sec), { autoAlpha: 0 });
  gsap.set(astro, { autoAlpha: 0 });
  onSee(sec, () => {
    const tl = T();
    tl.add(reveal($(".eyebrow", sec), { y: 14 }), 0)
      .add(reveal($(".title", sec), { y: 18, d: 1.1 }), 0.15)
      .fromTo(astro, { autoAlpha: 0, scale: 0.9, rotate: -6 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.5, ease: "power3.out" }, 0.45);
    idle = gsap.delayedCall(reduced ? 0.2 : 6, () => {
      if (locked || dragging) return;
      gsap.to(theta, { v: Math.round(theta.v / 360) * 360, duration: 2.8, ease: "power2.inOut", onUpdate: apply, onComplete: lock });
    });
  }, { threshold: 0.4 });
}
