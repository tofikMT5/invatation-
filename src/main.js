import "./styles.css";
import { INVITE } from "./config.js";
import { buildCopy, UR, AR } from "./copy.js";
import { renderStage } from "./dom.js";
import geo from "./geometry.json";
import { bandURL, frameURL, icons } from "./core/svg.js";
import { $, $$, gsap } from "./core/motion.js";
import { env, qs, DEMO, reduced, cleanName, bindStage, measure, artBox, setTier, guessTier, probeFps, demote, loadImg, sleep } from "./core/env.js";
import { initSprites, startLoop, burst } from "./core/fx.js";
import { audio } from "./core/audio.js";
import { parseWhen } from "./core/time.js";
import { initCover } from "./scenes/cover.js";
import { initHall } from "./scenes/hall.js";
import { initLetter } from "./scenes/letter.js";
import { initFamilies } from "./scenes/families.js";
import { initEvent } from "./scenes/event.js";
import { initStars } from "./scenes/stars.js";
import { initRsvp } from "./scenes/rsvp.js";
import { initDua } from "./scenes/dua.js";

async function boot() {
  const app = $("#app");
  bindStage(app);

  // ── config (+ sample details only in ?demo=1) ──
  const cfg = JSON.parse(JSON.stringify(INVITE));
  if (DEMO) {
    const d = cfg.demo;
    cfg.event.dateISO = cfg.event.dateISO || d.dateISO;
    cfg.event.address = cfg.event.address || d.address;
    cfg.event.mapsUrl = cfg.event.mapsUrl || d.mapsUrl;
    cfg.rsvp.rsvpBy = cfg.rsvp.rsvpBy || d.rsvpBy;
  }
  const islamic = !!cfg.features.islamicElements;
  const { groom, bride } = cfg.couple;
  const copy = buildCopy({ groom, bride, islamic });
  const fromUrl = cleanName(qs.get("to"));
  const guest = fromUrl || (DEMO ? cfg.demo.guest : copy.letter.fallbackGuest);
  const mono = `${groom[0].toUpperCase()}&amp;${bride[0].toUpperCase()}`;
  const when = parseWhen(cfg.event.dateISO);

  // ── assets drawn in code become CSS variables ──
  const root = document.documentElement.style;
  root.setProperty("--band", bandURL());
  root.setProperty("--frame", frameURL());
  // custom-property urls resolve against the stylesheet, so hand them over as absolute addresses
  const abs = (f) => `url(${new URL(f, document.baseURI).href})`;
  root.setProperty("--marble", abs("./img/marble.webp"));
  root.setProperty("--lattice", abs("./img/lattice.webp"));

  app.innerHTML = renderStage({ cfg, copy, islamic, guest, mono });
  measure();
  // size the full-bleed art boxes before the first paint so nothing jumps later
  const ratio = geo.doors.w / geo.doors.h;
  artBox($("#cover-art"), ratio, { ay: 0.62 });
  artBox($("#hall-art"), ratio, { ay: 0.5 });
  artBox($("#dua-art"), ratio, { ay: 0.72 });
  // long or non-Latin names (Hindi / Urdu) get a smaller script size so they stay on one or two lines
  const len = [...guest].length;
  const alt = /[^\u0000-\u024F]/.test(guest);
  $("#guest-name").style.setProperty("--gs", String((len <= 13 ? 12 : len <= 19 ? 10 : len <= 27 ? 8.4 : 7) * (alt ? 0.74 : 1)));
  if (DEMO) $("#demo-flag").hidden = false;

  // ── wait for the first scenes' art while the loader draws its ring ──
  // only what the cover needs blocks the loader; the palace hall streams in right behind it
  const critical = ["doors-frame", "door-l", "door-r", "medallion"].map((n) => loadImg(`./img/${n}.webp`));
  loadImg("./img/hall.webp");
  const fontsReady = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), sleep(2500)]);
  const fpsP = probeFps(1000);
  await Promise.all([Promise.all(critical), fontsReady, sleep(reduced ? 200 : 1500)]);
  const fps = await Promise.race([fpsP, sleep(1500).then(() => 60)]);
  let tier = guessTier();
  if (!qs.get("q")) {
    if (fps < 24) tier = "C";
    else if (fps < 42) tier = demote(tier);
  }
  setTier(tier);
  initSprites();
  burst.init(app);

  // ── shared context for the scenes ──
  const scroller = $("#scroller");
  const ctx = {
    app,
    scroller,
    cfg,
    copy,
    islamic,
    guest,
    hasGuest: !!fromUrl || DEMO,
    mono,
    when,
    scrollTo(el, dur = 1.2, done) {
      gsap.to(scroller, { scrollTop: el.offsetTop, duration: reduced ? 0.01 : dur, ease: "power2.inOut", overwrite: true, onComplete: done });
    },
    scrollBy(dy, dur = 1) {
      gsap.to(scroller, { scrollTop: scroller.scrollTop + dy, duration: reduced ? 0.01 : dur, ease: "power2.inOut", overwrite: true });
    },
    openGate() {
      app.classList.add("opened");
      rail.refresh();
    },
    afterCover() {
      $("#rail").classList.add("show");
      rail.refresh();
    },
    hallDone() {
      rail.refresh();
    }
  };
  scroller.setAttribute("role", "main");
  // a tiny sparkle wherever a finger lands (not on form fields)
  app.addEventListener("pointerdown", (e) => {
    if (e.target.closest("input,textarea,select,.dial-hit")) return;
    burst.atEvent(e, { n: env.tier === "A" ? 5 : 3, size: [8, 18], speed: [18, 90], life: [0.4, 0.8], ring: false });
  }, { passive: true });
  // a guest who grabs the page stops any programmed scroll
  ["touchstart", "wheel", "pointerdown"].forEach((ev) => scroller.addEventListener(ev, () => gsap.killTweensOf(scroller), { passive: true }));

  // ── progress dots ──
  const railEl = $("#rail");
  const rail = {
    secs: [],
    dots: [],
    refresh() {
      this.secs = $$("[data-rail]").filter((s) => s.offsetParent !== null);
      railEl.innerHTML = this.secs.map(() => "<i></i>").join("");
      this.dots = [...railEl.children];
      this.update();
    },
    update() {
      const y = scroller.scrollTop + scroller.clientHeight * 0.45;
      let idx = 0;
      this.secs.forEach((s, i) => {
        if (s.offsetTop <= y) idx = i;
      });
      this.dots.forEach((d, i) => d.classList.toggle("on", i === idx));
    }
  };
  ctx.rail = rail;
  let rq = 0;
  scroller.addEventListener("scroll", () => {
    if (!rq) rq = requestAnimationFrame(() => ((rq = 0), rail.update()));
  }, { passive: true });

  // ── sound toggle ──
  const snd = $("#sound");
  const syncSnd = () => {
    snd.setAttribute("aria-pressed", String(audio.on));
    snd.setAttribute("aria-label", audio.on ? copy.sound.on : copy.sound.off);
    snd.innerHTML = audio.on ? icons.soundOn : icons.soundOff;
  };
  snd.addEventListener("click", () => {
    snd.classList.add("seen");
    audio.toggle();
  });
  audio.onChange(syncSnd);
  syncSnd();

  // ── scenes: the cover + hall first, everything below the fold a beat later (one task at a time) ──
  initHall(ctx);
  const cover = initCover(ctx);
  window.__invite = { ctx, cover, tier };

  startLoop();
  $("#loader").classList.add("done");
  snd.classList.add("show");
  const later = [initLetter, initFamilies, initEvent, initStars, initRsvp, initDua];
  const runLater = () => {
    const f = later.shift();
    if (!f) return;
    f(ctx);
    setTimeout(runLater, 40);
  };
  setTimeout(runLater, 500);
  if (qs.get("open") === "1") setTimeout(() => cover.open({ instant: true }), 400);

  // ── quietly fetch the rest while the guest is on the cover ──
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 600));
  idle(() => {
    ["lattice", "lantern", "casket-lid", "casket-base", "jh-frame", "jh-leaf-l", "jh-leaf-r", "jh-room", "mosque"].forEach((n) => {
      const im = new Image();
      im.decoding = "async";
      im.src = `./img/${n}.webp`;
    });
    if (document.fonts && document.fonts.load) {
      if (islamic) {
        document.fonts.load('400 24px "Noto Nastaliq Urdu"', UR.presence).catch(() => {});
        document.fonts.load('400 24px "Amiri"', AR.dua).catch(() => {});
      }
    }
  });
}

boot().catch((err) => {
  console.error(err);
  const l = document.getElementById("loader");
  if (l) l.classList.add("done");
});
