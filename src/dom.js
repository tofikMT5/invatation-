// Builds the whole invitation DOM. Every word comes from config.js / copy.js - nothing is typed here.
import geo from "./geometry.json";
import { AR } from "./copy.js";
import { sealSVG, standSVG, icons } from "./core/svg.js";

const pc = (v, t) => `${((v / t) * 100).toFixed(3)}%`;
export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ── S0 loader ─────────────────────────────────────────────────────────────── */
const loader = (mono) => `
<div class="loader" id="loader" role="status" aria-label="Opening your invitation">
  <svg viewBox="0 0 120 120" class="ring" aria-hidden="true">
    <defs><linearGradient id="ldg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".5" stop-color="#D4AF37"/><stop offset="1" stop-color="#8A6A22"/></linearGradient></defs>
    <circle class="ring-bg" cx="60" cy="60" r="46"/>
    <circle class="ring-fg" cx="60" cy="60" r="46" pathLength="100"/>
    <circle class="ring-in" cx="60" cy="60" r="39"/>
    <g class="orbit"><circle cx="60" cy="14" r="3.2"/></g>
    <text x="60" y="71" text-anchor="middle" class="mono">${mono}</text>
  </svg>
  <p class="loader-label">Opening your invitation</p>
</div>`;

/* ── S1 cover: emerald doors ───────────────────────────────────────────────── */
const cover = (copy) => {
  const d = geo.doors;
  const m = d.medal;
  const leaf = (side, [x0, y0, x1, y1], file) => {
    const w = x1 - x0;
    const h = y1 - y0;
    const clip = side === "l" ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)";
    return `
    <div class="c-leaf c-leaf-${side}" style="left:${pc(x0, d.w)};top:${pc(y0, d.h)};width:${pc(w, d.w)};height:${pc(h, d.h)}">
      <img src="./img/${file}" alt="" draggable="false" fetchpriority="high" />
      <div class="c-stars" data-leaf="${side}"></div>
      <div class="c-medal-half" style="left:${pc(m.cx - m.r - x0, w)};top:${pc(m.cy - m.r - y0, h)};width:${pc(2 * m.r, w)};height:${pc(2 * m.r, h)};clip-path:${clip}">
        <img src="./img/medallion.webp" alt="" draggable="false" />
      </div>
      <i class="c-shade"></i>
    </div>`;
  };
  return `
<section id="s-cover" class="cover" aria-label="Invitation cover">
  <div class="cover-art" id="cover-art">
    <div class="c-light"></div>
    ${leaf("l", d.leafL, "door-l.webp")}
    ${leaf("r", d.leafR, "door-r.webp")}
    <div class="c-sheen"></div>
    <img class="c-frame" src="./img/doors-frame.webp" alt="" draggable="false" fetchpriority="high" />
    <button class="c-medal" id="c-medal" type="button" aria-label="${copy.cover.hint}"
      style="left:${pc(m.cx, d.w)};top:${pc(m.cy, d.h)};width:${pc(2 * m.r * 1.08, d.w)}"><span class="c-medal-stars"></span></button>
  </div>
  <div class="c-scrim c-scrim-t"></div>
  <div class="c-scrim c-scrim-b"></div>
  <p class="c-label"><span class="foil">${copy.cover.label}</span></p>
  <p class="c-hint">${copy.cover.hint}</p>
  <button class="c-skip" id="c-skip" type="button" hidden>${copy.cover.skip}</button>
</section>`;
};

/* ── S2 palace of mirrors + names ──────────────────────────────────────────── */
const FLAMES = [
  [2.0, 76.0], [9.4, 74.8], [2.9, 89.2], [9.5, 86.4], [15.6, 84.2], [22.4, 80.4],
  [98.0, 76.3], [90.5, 74.8], [97.0, 89.0], [90.2, 86.4], [84.0, 84.2], [79.4, 80.8]
];
const hall = (copy, cfg, islamic) => {
  const { groom, bride } = cfg.couple;
  return `
<section id="s-hall" class="scene hall" data-rail="Names" aria-label="The couple">
  <div class="art-wrap" id="hall-wrap">
    <div class="artbox" id="hall-art">
      <img class="art-img" src="./img/hall.webp" alt="" draggable="false" fetchpriority="low" />
      ${FLAMES.map(([x, y]) => `<i class="flame" style="left:${x}%;top:${y}%"></i>`).join("")}
      <i class="lamp-glow"></i>
      <div class="hall-text" id="hall-text">
        ${islamic ? `<p class="bismillah" lang="ar" dir="rtl"><span class="foil">${AR.bismillah}</span></p>` : "<span></span>"}
        <p class="together">${copy.hall.together.replace(/(TOGETHER WITH) (.*)/, "$1<br>$2")}</p>
        <h1 class="names" aria-label="${esc(groom)} and ${esc(bride)}">
          <span class="nmw nmw1"><span class="nm"><span class="foil">${esc(groom)}</span></span><i class="pen"></i></span>
          <span class="amp"><span class="foil">&amp;</span></span>
          <span class="nmw nmw2"><span class="nm"><span class="foil">${esc(bride)}</span></span><i class="pen"></i></span>
        </h1>
        <p class="invite">${copy.hall.invite}<br /><span class="rasm foil">${esc(cfg.event.title)}</span></p>
      </div>
    </div>
  </div>
  <button class="cue" id="cue" type="button" aria-label="Scroll down">${icons.chevron}${icons.chevron}</button>
</section>`;
};

/* ── S3 the casket ─────────────────────────────────────────────────────────── */
const envelope = (mono) => `
<div class="env" id="envelope">
  <div class="env-back"></div>
  <div class="env-card"><i></i><i></i><i></i></div>
  <svg class="env-front" viewBox="0 0 300 190" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="evp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBF6E9"/><stop offset="1" stop-color="#EADFC4"/></linearGradient>
      <linearGradient id="evs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F3EAD2"/><stop offset=".5" stop-color="#FBF6E9"/><stop offset="1" stop-color="#EFE5CB"/></linearGradient>
    </defs>
    <path d="M0 0 L150 104 L0 190Z" fill="url(#evs)" stroke="#C9A646" stroke-width="1.2"/>
    <path d="M300 0 L150 104 L300 190Z" fill="url(#evs)" stroke="#C9A646" stroke-width="1.2"/>
    <path d="M0 190 L150 96 L300 190Z" fill="url(#evp)" stroke="#C9A646" stroke-width="1.4"/>
    <rect x="1" y="1" width="298" height="188" rx="3" fill="none" stroke="#C9A646" stroke-width="1.6"/>
  </svg>
  <div class="env-flap">
    <svg class="flap-face flap-out" viewBox="0 0 300 112" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="evf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4EBD3"/><stop offset="1" stop-color="#FFFAEC"/></linearGradient></defs>
      <path d="M0 0H300L150 112Z" fill="url(#evf)" stroke="#C9A646" stroke-width="1.6"/>
      <path d="M14 3L150 96L286 3" fill="none" stroke="#D8B755" stroke-width=".8" stroke-dasharray="2 4" stroke-linecap="round"/>
    </svg>
    <svg class="flap-face flap-in" viewBox="0 0 300 112" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="evi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B4A39"/><stop offset="1" stop-color="#063a2c"/></linearGradient></defs>
      <path d="M0 0H300L150 112Z" fill="url(#evi)" stroke="#C9A646" stroke-width="1.6"/>
      <path d="M26 6L150 90L274 6" fill="none" stroke="#E7C469" stroke-opacity=".7" stroke-width=".8" stroke-dasharray="1.5 3.5" stroke-linecap="round"/>
    </svg>
  </div>
  <button class="seal" id="seal" type="button" aria-label="Break the seal" tabindex="-1">
    <span class="seal-half sl">${sealSVG(mono)}</span><span class="seal-half sr">${sealSVG(mono)}</span>
  </button>
</div>`;

const letter = (copy, guest, mono) => {
  const c = geo.casket;
  const total = c.lidH + c.baseH;
  return `
<section id="s-letter" class="scene letter marble" data-rail="Letter" aria-label="Your letter">
  <i class="band top"></i>
  <header class="l-head rv">
    <p class="eyebrow">${copy.letter.eyebrow}</p>
    <h2 class="guest script" id="guest-name"><span class="foil">${esc(guest)}</span></h2>
  </header>
  <div class="casket" id="casket">
    <div class="casket-stage" id="casket-stage" style="aspect-ratio:${c.w}/${total}">
      <i class="c-shadow"></i>
      <i class="c-glow" id="c-glow"></i>
      <div class="c-inner" id="c-inner" style="top:${(((c.lidH - 22) / total) * 100).toFixed(2)}%"></div>
      ${envelope(mono)}
      <img class="c-base" loading="lazy" decoding="async" src="./img/casket-base.webp" alt="" draggable="false" style="top:${pc(c.lidH, total)};height:${pc(c.baseH, total)}" />
      <div class="c-lid" id="c-lid" style="height:${pc(c.lidH, total)}"><img loading="lazy" decoding="async" src="./img/casket-lid.webp" alt="" draggable="false" /></div>
      <button class="c-hit" id="c-hit" type="button" aria-label="${copy.letter.casketHint}"></button>
    </div>
  </div>
  <p class="hint" id="casket-hint">${copy.letter.casketHint}</p>
  <i class="band bottom"></i>
</section>`;
};

const paper = (copy, guest, mono) => `
<section id="s-paper" class="scene paper marble gated" data-rail="Invite" aria-label="The invitation letter">
  <i class="band top"></i>
  <article class="paper-card jewel-frame" id="paper">
    <p class="dear" id="paper-dear">Dear <span id="paper-guest">${esc(guest)}</span>,</p>
    ${copy.letter.salaam ? `<p class="salaam">${copy.letter.salaam}</p>` : ""}
    ${copy.letter.body.map((p) => `<p class="body">${esc(p)}</p>`).join("")}
    ${copy.letter.urdu ? `<p class="urdu" lang="ur" dir="rtl">${copy.letter.urdu}</p>` : ""}
    <p class="urdu-en">${copy.letter.urduEn}</p>
    <p class="with">${copy.letter.signoff}</p>
    <p class="sign script"><span class="foil">${esc(copy.letter.names)}</span></p>
    <div class="paper-seal">${sealSVG(mono)}</div>
  </article>
  <i class="band bottom"></i>
</section>`;

/* ── S4 families ───────────────────────────────────────────────────────────── */
const famCol = (side, label, fam, kin, surname) => {
  const sn = surname ? `<span class="sn">${esc(surname)}</span>` : "";
  const sibs = fam.siblings;
  const sibNames = sibs.map((s) => esc(s.name)).join(" &amp; ");
  const sibRel = sibs.map((s) => s.relation).join(" &amp; ");
  return `
  <div class="fam fam-${side}">
    <p class="fam-label">${label}</p>
    <p class="fam-name">${fam.parents.map(esc).join(" &amp; ")}${sn}</p>
    <p class="fam-rel">Parents of ${esc(kin)}</p>
    ${sibs.length ? `<p class="fam-name fam-name2">${sibNames}</p><p class="fam-rel">${sibRel} of ${esc(kin)}</p>` : ""}
  </div>`;
};
const families = (copy, cfg) => {
  const L = geo.lantern;
  const F = cfg.families;
  return `
<section id="s-families" class="scene families gated" data-rail="Families" aria-label="Our families">
  <i class="band top"></i>
  <p class="eyebrow rv">${copy.families.eyebrow}</p>
  <h2 class="title script rv"><span class="foil">${copy.families.title}</span></h2>
  <div class="hang" id="hang" style="--lamp-ar:${L.w}/${L.h}">
    <i class="rod"></i>
    <div class="lamp lamp-l"><img loading="lazy" decoding="async" src="./img/lantern.webp" alt="" draggable="false" /><i class="lamp-flame"></i></div>
    <div class="lamp lamp-r"><img loading="lazy" decoding="async" src="./img/lantern.webp" alt="" draggable="false" /><i class="lamp-flame"></i></div>
    <svg class="thread" id="thread" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path class="thread-glow" d="M0 0" pathLength="1" />
      <path class="thread-core" d="M0 0" pathLength="1" />
    </svg>
    <i class="thread-star"></i>
  </div>
  <div class="fam-cols">
    ${famCol("g", copy.families.groom, F.groom, cfg.couple.groom, F.surname)}
    ${famCol("b", copy.families.bride, F.bride, cfg.couple.bride, F.surname)}
  </div>
  <i class="band bottom"></i>
</section>`;
};

/* ── S5 the Chudi Rasm (jharokha) ──────────────────────────────────────────── */
const event = (copy, cfg) => {
  const j = geo.jharokha;
  const box = (b) => `left:${pc(b[0], j.w)};top:${pc(b[1], j.h)};width:${pc(b[2] - b[0], j.w)};height:${pc(b[3] - b[1], j.h)}`;
  return `
<section id="s-event" class="scene event marble gated" data-rail="Event" aria-label="The ceremony">
  <i class="band top"></i>
  <p class="eyebrow rv">${copy.event.eyebrow}</p>
  <h2 class="title script rv"><span class="foil">${esc(cfg.event.title)}</span></h2>
  <p class="subtitle rv"><i></i><span>${esc(cfg.event.subtitle)}</span><i></i></p>
  <div class="jh rv" id="jh">
    <div class="jh-box" id="jh-box" style="aspect-ratio:${j.w}/${j.h}">
      <i class="jh-glow"></i>
      <img class="jh-room" loading="lazy" decoding="async" src="./img/jh-room.webp" alt="" draggable="false" style="${box(j.room)}" />
      <img class="jh-leaf jh-leaf-l" loading="lazy" decoding="async" src="./img/jh-leaf-l.webp" alt="" draggable="false" style="${box(j.leafL)}" />
      <img class="jh-leaf jh-leaf-r" loading="lazy" decoding="async" src="./img/jh-leaf-r.webp" alt="" draggable="false" style="${box(j.leafR)}" />
      <img class="jh-frame" loading="lazy" decoding="async" src="./img/jh-frame.webp" alt="" draggable="false" />
      <button class="jh-hit" id="jh-hit" type="button" aria-label="${copy.event.hint}"></button>
    </div>
    <p class="hint" id="jh-hint">${copy.event.hint}</p>
  </div>
  <div class="ev-card" id="ev-card"></div>
  <i class="band bottom"></i>
</section>`;
};

/* ── S6 countdown ──────────────────────────────────────────────────────────── */
const stars = (copy) => `
<section id="s-stars" class="scene stars gated" data-rail="Countdown" aria-label="Countdown">
  <i class="band top"></i>
  <p class="eyebrow rv">${copy.stars.eyebrow}</p>
  <h2 class="title t-long script rv"><span class="foil">${copy.stars.title}</span></h2>
  <div class="astro rv" id="astro"></div>
  <p class="hint" id="astro-hint">${copy.stars.hint}</p>
  <div class="when" id="when"></div>
  <div class="cd" id="cd">
    ${["days", "hours", "minutes", "seconds"].map((k) => `<div class="cd-g" data-k="${k}"><canvas></canvas><span>${copy.stars[k]}</span></div>`).join("")}
  </div>
  <p class="cd-past" id="cd-past"></p>
  <i class="band bottom"></i>
</section>`;

/* ── S7 RSVP ───────────────────────────────────────────────────────────────── */
const rsvp = (copy, cfg) => `
<section id="s-rsvp" class="scene rsvp marble gated" data-rail="RSVP" aria-label="Reply">
  <i class="band top"></i>
  <p class="eyebrow rv">${copy.rsvp.eyebrow}</p>
  <h2 class="title t-long script rv"><span class="foil">${copy.rsvp.title}</span></h2>
  <p class="by rv" id="rsvp-by"></p>
  <form class="rsvp-card jewel-frame rv" id="rsvp-form" novalidate>
    <p class="favour">${copy.rsvp.favour}</p>
    <label class="f-label" for="rsvp-name">${copy.rsvp.name}</label>
    <input id="rsvp-name" class="f-input" type="text" autocomplete="name" maxlength="40" placeholder="${copy.rsvp.namePh}" />
    <p class="f-label" id="join-label">${copy.rsvp.join}</p>
    <div class="stands" role="radiogroup" aria-labelledby="join-label">
      <button type="button" class="stand-btn" role="radio" aria-checked="false" data-v="yes">${standSVG("green", "y")}<span>${copy.rsvp.yes}</span></button>
      <button type="button" class="stand-btn" role="radio" aria-checked="false" data-v="no">${standSVG("ruby", "n")}<span>${copy.rsvp.no}</span></button>
    </div>
    <div class="guests" id="guests-row">
      <span class="f-label">${copy.rsvp.guests}</span>
      <div class="stepper">
        <button type="button" id="g-minus" aria-label="Fewer guests">${icons.minus}</button>
        <output id="guests-n" aria-live="polite">1</output>
        <button type="button" id="g-plus" aria-label="More guests">${icons.plus}</button>
      </div>
    </div>
    <label class="f-label" for="rsvp-note">${copy.rsvp.note} <small>(optional)</small></label>
    <textarea id="rsvp-note" class="f-input" rows="3" maxlength="240" placeholder="${copy.rsvp.notePh}"></textarea>
    <button class="btn-send" id="rsvp-send" type="submit">${copy.rsvp.send}</button>
    <p class="rsvp-msg" id="rsvp-msg" role="status"></p>
  </form>
  <i class="band bottom"></i>
</section>`;

/* ── S8 dua + closing ──────────────────────────────────────────────────────── */
const dua = (copy, cfg, islamic) => `
<section id="s-dua" class="scene dua gated" data-rail="Dua" aria-label="Dua and closing">
  <div class="art-wrap"><div class="artbox" id="dua-art">
    <img class="art-img" loading="lazy" decoding="async" src="./img/mosque.webp" alt="" draggable="false" />
    <div class="m-reflect"><img loading="lazy" decoding="async" src="./img/mosque.webp" alt="" draggable="false" /></div>
    <div class="m-reflect m-reflect-b"><img loading="lazy" decoding="async" src="./img/mosque.webp" alt="" draggable="false" /></div>
    <i class="m-lit"></i>
  </div></div>
  <div class="dua-shade"></div>
  <div class="dua-copy">
    ${islamic ? `<p class="dua-ar" lang="ar" dir="rtl"><span class="foil">${AR.dua}</span></p>` : ""}
    <p class="dua-en">${islamic ? copy.dua.translation : copy.dua.neutral}</p>
    <i class="orn"></i>
  </div>
  <div class="dua-end">
    <p class="thanks">${copy.dua.thanks}</p>
    <div class="btns">
      <button class="btn-ghost" id="btn-share" type="button">${icons.share}<span>${copy.dua.forward}</span></button>
      <button class="btn-ghost" id="btn-replay" type="button">${icons.replay}<span>${copy.dua.replay}</span></button>
    </div>
    <p class="foot">${esc(cfg.couple.groom)} &amp; ${esc(cfg.couple.bride)} · ${esc(cfg.event.title)} · ${esc(cfg.event.venueName)}</p>
  </div>
</section>`;

export function renderStage({ cfg, copy, islamic, guest, mono }) {
  return `
  ${loader(mono)}
  <div class="scroller" id="scroller" tabindex="-1">
    ${hall(copy, cfg, islamic)}
    ${letter(copy, guest, mono)}
    ${paper(copy, guest, mono)}
    ${families(copy, cfg)}
    ${event(copy, cfg)}
    ${stars(copy)}
    ${rsvp(copy, cfg)}
    ${dua(copy, cfg, islamic)}
  </div>
  ${cover(copy)}
  <button class="sound" id="sound" type="button" aria-pressed="false" aria-label="${copy.sound.off}">${icons.soundOff}</button>
  <nav class="rail" id="rail" aria-hidden="true"></nav>
  <p class="demo-flag" id="demo-flag" aria-hidden="true" hidden>SAMPLE PREVIEW</p>`;
}
