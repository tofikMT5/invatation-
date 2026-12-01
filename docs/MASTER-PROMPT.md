# ZAMURRAD MAHAL — Chudi Rasm Digital Invitation
**Master build prompt · Tofik & Aksha · v1**

*Part A = what to build. Part B = ready-to-use art prompts for every visual asset. Give the builder both parts.*

---

# PART A — BUILD BRIEF

## 0. Mission

Build a premium, mobile-first, link-based digital invitation for the **Chudi Rasm (bangle ceremony) of TOFIK & AKSHA**, to be forwarded on WhatsApp.

It must feel like a short cinematic film that the guest controls with their thumb: an emerald-and-gold Mughal "palace of mirrors" lit by a thousand candles, jewel-like glitter on every gem, gold-foil lettering and tactile reveals. Touch the bangle, the doors swing open, the names are written in gold, a casket opens, a personal letter unfolds.

Priorities, in this order:
1. Breathtaking on a phone.
2. Buttery smooth on a mid-range Android over 4G.
3. 100% correct names and data.
4. Effortless to send to each guest by name.

Success test: a guest says "wow" in the first 3 seconds, finishes the 60–90 second journey, and forwards the link.

---

## 1. Locked facts (never alter, never guess)

| Item | Value |
|---|---|
| Function | **CHUDI RASM** — the bangle ceremony. This is the only function, so keep the invitation short and intimate. |
| Groom | **TOFIK** |
| Bride | **AKSHA** |
| Place | **KHAMERA** — hall/venue name and full address: **TBC** |
| Date, day, time (IST, UTC+05:30) | **TBC** |
| Google Maps link | **TBC** (if only an address is given, build a Maps search link from it) |
| WhatsApp number for RSVP (with country code) | **TBC** |
| RSVP-by date | **TBC** (optional) |
| Family surname on the card | **TBC** (optional; leave it off if not provided) |

**Groom's family (4):** father **SALIM**, mother **MUBINA**, brother **TOSHIF**, groom **TOFIK**.
**Bride's family (5):** father **SAMEER**, mother **RIZWANA**, sister **ASHMIRA**, brother **AYMAN**, bride **AKSHA**.

**Spelling lock**
- On screen, names are in Title Case (Tofik, Aksha, Salim, Mubina, Toshif, Sameer, Rizwana, Ashmira, Ayman). ALL CAPS appears only in tiny letter-spaced labels.
- Every name, date and link lives in ONE file, `src/config.js`. Nothing is typed anywhere else.
- Image models must never draw text. All text is real HTML/SVG, so spelling is guaranteed.
- Before delivery, run an automated audit using **whole-word** matching (so "Rizwan" does not falsely flag "Rizwana"). Every name in the built output must match the whitelist above, and these look-alike variants must not appear anywhere: Taufiq, Tofiq, Toufik, Aksa, Aqsa, Akshara, Akhsa, Mubeena, Toshiff, Rizwan, Rizvana, Sammer, Samir, Ashmeera, Ayaan, Aiman.
- If any TBC value is still missing, do not invent it. Show elegant fallback copy ("Date will be shared soon") and hide the Directions button, the countdown and the calendar button until the value exists.

```js
// src/config.js — the ONLY place for names, dates and links
export const INVITE = {
  siteUrl: null,                       // final https URL after deploy (needed for WhatsApp preview)
  couple: { groom: "Tofik", bride: "Aksha" },
  event: {
    title: "Chudi Rasm", subtitle: "The Bangle Ceremony",
    dateISO: null,                     // e.g. "2026-12-20T17:00:00+05:30"   <- TBC
    venueName: "Khamera", address: null, mapsUrl: null, dressCode: null
  },
  families: {
    surname: null,
    groom: { parents: ["Salim", "Mubina"], siblings: [{ name: "Toshif", relation: "Brother" }] },
    bride: { parents: ["Sameer", "Rizwana"],
             siblings: [{ name: "Ashmira", relation: "Sister" }, { name: "Ayman", relation: "Brother" }] }
  },
  rsvp: { whatsappNumber: null, rsvpBy: null, webhookUrl: null, maxGuests: 6 },
  features: { islamicElements: true, hindiToggle: false, sound: false }
};
```

---

## 2. Reference and creative bar

Reference reel (47 s, 9:16): https://drive.google.com/file/d/1IYrq9xpghGlnip9KohC6IWzjvEHIykGy/view
If it cannot be opened, use this storyboard:

1. **Cover:** emerald double doors covered in gold-and-silver gem-inlaid floral work, a gold medallion in the middle, glitter twinkling on the gems, caption "Touch the medallion to enter".
2. **Doors swing open** in 3D, with golden light in the gap.
3. **Hall of mirrors:** mirror-mosaic ceiling, hanging lantern, cusped arch with an emerald panel, candles on a reflective marble floor, a curtain of sparkles falling from the top.
4. **Names** are written in gold script on the arch panel.
5. **"A letter for <guest>"** on ivory marble. Tap a jewelled casket, an envelope with a gold monogram seal rises, then the letter unfolds on ivory paper with a jewelled border.
6. **"Our Families"** on an emerald lattice. Two glowing brass lanterns hang from a rod and a thread of light joins them. Family names sit below.
7. **"The Festivities"** on marble. Jharokha windows open to reveal event details, with Directions and Add-to-calendar buttons.
8. **"Written in the Stars":** a jewelled astrolabe dial, then a glittering dotted countdown.
9. **RSVP card:** "Will you be there?", with bangle toggles and a note box.
10. **Dua:** a night-time glowing mosque reflected in water, with the dua in Arabic and its translation.
11. Sections alternate emerald and ivory, separated by jewelled gold border bands.

**Take from it:** production value. That means layered ultra-detailed art, constant micro-sparkle, gold-foil type and tactile reveals.
**Do not take:** any asset, text, logo or brand name. All art and copy must be original. This is "Zamurrad Mahal" (Emerald Palace), Chudi Rasm edition.

**The Chudi twist (our signature):** the **bangle** is the recurring motif.
- The cover medallion is a jewelled bangle.
- The loader is a gold bangle ring that draws itself.
- RSVP choices are glass bangles that slip onto a stand with a glassy "clink".
- Dividers are stacked bangles.
- The final shower is gold sparkle and tiny bangles.

Green bangles also carry auspicious meaning, so emerald and gold is the right palette.

---

## 3. Design language

**Mood:** royal, warm, sacred, intimate. Always a candle-lit palace of mirrors. Never flat, never template-looking.

**Palette (CSS variables):**
```
--emerald-950:#031A14 --emerald-900:#04231B --emerald-800:#06352A --emerald-700:#0B4A39 --emerald-500:#137A5A
--gold-200:#FBEBB8 --gold-300:#F6DD9A --gold-400:#E7C469 --gold-500:#D4AF37 --gold-700:#9A7420 --gold-900:#5E4513
--ivory:#F7F2E8 --ivory-2:#EDE3D1 --pearl:#FFFBF1 --ruby:#8E1B2F --ink:#2B2118
```
Gold is never a flat colour. Use the foil gradient: `linear-gradient(110deg,#8A6A22 0%,#E7C469 22%,#FFF3C4 38%,#D4AF37 52%,#9A7420 70%,#F6DD9A 100%)`.

**Typography** (self-host via @fontsource, no CDN dependency):
- Names and display script: **Pinyon Script** (alt: Great Vibes), in gold foil.
- Labels and headings: **Cinzel**, uppercase, tracking 0.3–0.5em, 10–12 px for micro-labels.
- Body: **Cormorant Garamond** 500/600, 18–20 px on mobile.
- Urdu: **Noto Nastaliq Urdu**, RTL, line-height ≥ 2. Arabic: **Amiri**, RTL. Optional Hindi: **Tiro Devanagari Hindi**.
- Mark non-English spans with `lang` and `dir="rtl"` where needed.

**Materials:** gold foil with glint, emerald lacquer, ivory marble with gold veining, mother-of-pearl, glass bangles, brass lanterns, candle glow.

**Motifs:** cusped Mughal arch, jali lattice, flower vines, lanterns, bangles.

**Borders:** a seamless jewelled gold band (tiny red, green and white gems) separates every section.

---

## 4. The experience, scene by scene

Total journey: about 60–90 seconds. Scenes 1–2 are full-screen stages. From Scene 3 onward it is one continuous vertical scroll. Every scene's animation fires at about 35% visibility and runs once (Replay restarts it).

**S0 — Loader (0–2 s).** A gold bangle ring draws itself (SVG stroke) around a script "T & A" monogram. A thin progress arc runs and one glint travels around the ring. Preload only the cover and hall art first, and lazy-load the rest. Fade into S1.

**S1 — Cover.**
- Full-bleed emerald doors (Art A1). They breathe slowly (scale 1.04 → 1.0) and gems twinkle.
- A diagonal light sweep crosses the doors every 5–7 s.
- The jewelled-bangle medallion sits in the centre with a breathing glow ring and ripple.
- Top micro-label "YOU ARE INVITED". Bottom hint "Touch the bangle to enter", pulsing softly.
- **On tap:** glass-chime sound and haptic pulse, a flash on the ring, a sparkle burst. The two door halves swing open in 3D (rotateY ±105° about the outer hinge, perspective ~1400 px, ~2.4 s, ease-in-out) while golden light blooms in the gap. The camera then dollies into S2.

**S2 — Palace of Mirrors and the names (Art A2).**
- A continuous sparkle curtain falls on both sides and the top. Candles flicker, the lantern sways, floor reflections shimmer, and tilt-parallax gives depth.
- Timeline after the doors open:
  - 0.6 s: tiny Bismillah calligraphy in the arch top, fading in from blur to sharp.
  - 1.2 s: "TOGETHER WITH THEIR FAMILIES", letter-spacing 0.5em → 0.35em.
  - 1.8 s: "Tofik" is *written* in gold (SVG mask wipe along the baseline, ~1.6 s).
  - 3.2 s: "&" appears with a sparkle.
  - 3.6 s: "Aksha" is written in.
  - 5.4 s: "invite you to celebrate their Chudi Rasm".
  - 6.5 s: a glowing scroll chevron.

**S3 — The Letter (ivory marble).**
- "A LETTER FOR" and the guest name in gold script. The name comes from `?to=`; the fallback is "Our Dear Guest".
- The jewelled casket (Art A3) fades up with a gentle float and glow, hint "Tap the casket to open your letter".
- **Tap:** the lid opens in 3D (rotateX), candle light spills out and an envelope with the gold seal rises, hint "Touch the seal". Tapping the seal makes it crack into sparkles and the flap opens.
- The letter glides up and unfolds on ivory paper with a jewelled border, with text appearing line by line. The Urdu line is in Nastaliq and the signature is in script.

**S4 — Our Families (emerald lattice).**
- "WITH THE BLESSINGS OF" / "Our Families" in gold script.
- Two brass lanterns hang from a gold rod, swaying like pendulums with flickering flames. A thread of light then draws itself between them (SVG stroke-dashoffset with glow) and ends with a small star pulse.
- Names fade in below:
  - THE GROOM'S FAMILY: Salim & Mubina (Parents of Tofik) · Toshif (Brother of Tofik)
  - THE BRIDE'S FAMILY: Sameer & Rizwana (Parents of Aksha) · Ashmira & Ayman (Sister & Brother of Aksha)

**S5 — The Chudi Rasm (ivory marble + jharokha).**
- "PLEASE JOIN US FOR" / "The Chudi Rasm" / "The Bangle Ceremony".
- An ornate jharokha window (Art A6) with hint "Open the window". The lattice shutters swing open to reveal a warm, glowing interior (Art A6b), then the details slide in:
  - Weekday, date and time.
  - "Khamera" plus the address.
  - Buttons **Get directions** (Google Maps) and **Add to calendar** (generated .ics).
- The scene supports several windows through a config array, in case more functions are added later.

**S6 — Written in the Stars (emerald + star pattern).**
- A jewelled astrolabe-style dial built in **SVG with real text** (three rings: months, dates, weekdays; gem dots; lattice rosette).
- The guest drags to rotate it. It clicks into place with a haptic pulse and a chime when aligned. If untouched for 4 s it auto-rotates.
- It reveals the full date, then a glittering dotted-LED countdown: DAYS · HOURS · MINUTES · SECONDS, with sparkle trails.
- After the event: "Alhamdulillah — thank you for celebrating with us."

**S7 — RSVP (ivory marble).**
- "KINDLY REPLY" / "Will You Be There?" / "by {RSVP_BY}", on a card with a jewelled frame.
- Fields:
  - Name (prefilled from the link, editable).
  - "WILL YOU JOIN US?" with two glass-bangle toggles, "Yes, InshaAllah" and "Sorry, can't make it". Tapping slides the bangle onto its stand with a clink and sparkle.
  - Guests stepper (1 to `maxGuests`).
  - Optional note or dua box.
- CTA **Send my reply**. Success state: a gold sparkle shower and "Jazakallah Khair, {Name}".

**S8 — Dua and closing (night emerald).**
- Mosque-at-night art (A9) with a shimmering water reflection and twinkling stars.
- The Arabic dua fades in with its translation, then the closing line and buttons **Forward to family** and **Replay the experience**.
- Footer: "Tofik & Aksha · Chudi Rasm · Khamera".

---

## 5. The Shine System (every glint must be visible)

This is the heart of the brief. The guest must see all of the following on a real phone:

1. Gems twinkling on the doors.
2. Diagonal light sweeps across doors, borders and seal.
3. A breathing glow on the medallion.
4. A falling sparkle curtain in the hall.
5. Flickering candles with floor reflections.
6. Gold-foil names with a periodic sheen pass.
7. A swinging lantern with a pulsing glow.
8. A glowing thread of light between the lanterns.
9. A sparkle burst on every tap.
10. Slow floating dust motes.
11. Glittering countdown digits.
12. A sparkle burst when the seal cracks.
13. Water shimmer and twinkling stars in the Dua scene.
14. A gold shower on RSVP success.

**How to build it**

- **Glints (canvas 2D, additive blending).** Use a pre-rendered 4-point-star sprite (soft radial glow plus a cross flare) in warm white (#FFF8DC) and champagne gold (#FFE08A), 4–22 px, each with a random twinkle phase. Spawn glints on the artwork's real highlights. At load, downsample each art image to an offscreen canvas, read the pixels, and collect local brightness maxima (luminance above ~0.82) as hotspots. Fall back to random placement if that fails.
- **Foil text.** Animate the gold gradient with `background-clip:text` and `background-position`. Add a soft drop-shadow glow and a thin dark under-edge for depth. Run a sheen pass every ~4 s.
- **Specular sweeps.** A diagonal gradient band (transparent → white 55% → transparent) in `mix-blend-mode: screen/overlay`, masked to the artwork, crossing every 5–7 s with a random offset.
- **Fire.** Flicker overlays for candles and lantern flames: randomised opacity 0.85–1 and scale 0.96–1.04 on soft warm radial gradients. Add a blurred, flipped, gradient-masked reflection on marble floors.
- **God-rays and bloom.** Slow-breathing beams (`screen` blend). Pre-bake bloom into small glow sprites. Never put a large live `blur()` on full-screen layers.
- **Light curtain and dust.** Vertical sparkle streaks falling in the hall, plus 40–80 slow dust motes with parallax.
- **Tap feedback.** On every tap, a 10–14 particle sparkle burst, an expanding ring, a short chime and `navigator.vibrate(10)` where supported.
- **Depth.** Tilt parallax via DeviceOrientation (iOS needs a permission prompt, so ask on the cover tap). Fall back to pointer movement, then to a slow auto-drift.
- **Quality tiers (auto-selected from `hardwareConcurrency`, `deviceMemory` and a 1.5 s FPS probe):**
  - A: ~350 particles, DPR 2, curtain and parallax on.
  - B: ~160 particles, DPR 1.5.
  - C (low-end or reduced motion): ~60 static twinklers, no curtain or parallax.
- Pause every canvas when the tab is hidden or the scene is off-screen.

---

## 6. Interaction, motion and sound rules

- One clear primary action per screen. Hot spots show a pulsing hint ring, are at least 44×44 px, and never dead-end. If idle for 6 s, pulse the hint and let a sparkle drift to the target.
- Motion language is slow, silky and expensive: 0.6–1.4 s durations, ease `cubic-bezier(.22,.8,.2,1)` for reveals and ease-in-out for doors. Stagger 80–120 ms. No cartoon bounce. Animate mainly `transform` and `opacity`.
- Lock scroll until the doors open. Afterwards, smooth vertical scroll. Optional tiny gold progress dots on the right edge: Cover · Names · Letter · Families · Event · Countdown · RSVP · Dua.
- **Sound is OFF by default.** A small mute/unmute toggle sits top-right. UI sounds are synthesised with WebAudio, so no files are needed:
  - Bangle clink: 3–4 inharmonic partials around 2.1, 3.2 and 5.4 kHz with 400–900 ms decay.
  - Door whoosh: filtered noise.
  - Seal crack: a short noise burst.
- Ambient music is optional. Add a hook for it, but never autoplay it.
- `prefers-reduced-motion`: cross-fade the doors, no parallax, tier-C sparkle only.
- Returning visitors get a "Skip intro" link (remembered in localStorage).

---

## 7. Personal links, sharing and RSVP

- **Personal links:** `https://<site>/?to=Shaheen%20Khala` shows the guest's name in S3, the letter, S7 and the closing. Use `textContent` only, trim to 40 characters, and support Unicode (Hindi/Urdu names).
- **`links.html` (host-only tool, noindex):** paste guest names, one per line, and get one personalised link per guest. Each row has Copy link, Copy message and a **Send on WhatsApp** button (`https://wa.me/?text=…`). Default message:
  *"Assalamu Alaikum {Name}! Tofik & Aksha ke Chudi Rasm ka khaas invitation aapke liye 💚 Link kholiye aur poora experience dekhiye: {link}"*
- **WhatsApp link preview:** `<title>`, Open Graph and Twitter tags, plus `og:image` (1200×630 JPG under 300 KB). Render it from HTML in a headless browser so the names are exact.
  - `og:title`: "Tofik & Aksha — Chudi Rasm Invitation".
  - `og:description`: "A personal invitation is waiting for you. Tap to open."
  - Add favicon and apple-touch-icon (T&A monogram).
  - OG URLs must be absolute. After deploying, set `siteUrl` and rebuild.
  - WhatsApp caches previews, so test by messaging the link to yourself.
- Add `<meta name="robots" content="noindex,nofollow">`. No analytics, no trackers.
- **RSVP needs no backend.** "Send my reply" opens WhatsApp to the host number with a prefilled message:
  *"Assalamu Alaikum! {Name} here. {Yes, InshaAllah / Sorry, can't make it} — Guests: {n}. Note: {note}"*
  - If `rsvp.webhookUrl` is set (Google Apps Script or Web3Forms), also POST the reply there so replies land in a sheet.
  - Remember the reply in localStorage and show "You replied ✓" on the next visit.
- **Calendar:** generate a standards-compliant .ics client-side with correct time zone. **Maps:** use `mapsUrl`, or build a Google Maps search link from the address.

---

## 8. Mobile-first and responsive requirements

- Design canvas 390×844. Support 320–430 px wide phones: iPhone SE to Pro Max, and Androids at 360×800, 393×873 and 412×915.
- Use `100svh/100dvh` (with a `vh` fallback), `viewport-fit=cover`, `env(safe-area-inset-*)`, and `theme-color #04231B`. Handle the dynamic browser toolbar on iOS and Android.
- Art uses `object-fit: cover` with focal points, so the medallion, arch panel, casket and lanterns stay centred from 9:16 to 9:21 aspect ratios.
- Fluid type with `clamp()`. Names auto-fit their line and never wrap awkwardly. Body text ≥ 16 px, tap targets ≥ 44×44, AA contrast.
- No horizontal scroll and no layout shift (CLS < 0.05). Set intrinsic sizes on all media.
- **Desktop and tablet:** do not stretch. Centre a 430 px "phone stage" with rounded corners, soft shadow and an ornate blurred emerald-gold backdrop, plus a discreet "Best viewed on mobile" note. On phones in landscape (height < 420 px), show a gentle "Rotate your phone" hint.
- Test matrix: 320×568, 360×640, 375×667, 390×844, 412×915, 430×932, 768×1024, 1440×900.

---

## 9. Tech, performance and accessibility

- **Stack:** Vite + vanilla JS (ES modules) + GSAP (free) + Canvas 2D for particles + SVG for dial, thread and borders. No jQuery, no Bootstrap, no heavy UI libraries. Use React only if there is a clear reason.
- **Output:** a static `dist/` folder, no server.
- **Assets:** resize to 1080 px wide (@1x) with @2x only where it matters. Use WebP (q≈80) with JPG fallback, and transparent WebP for cut-outs.
  - Each image ≤ 250 KB (hero ≤ 350 KB).
  - Initial load ≤ 1.5 MB, total ≤ 6 MB.
  - Preload the cover and hall, lazy-load the rest.
- **Performance:** target 60 fps. Cap DPR at 2. Use `will-change` only during animations. Prebake glows.
  - Lighthouse mobile: Performance ≥ 85, Accessibility/Best-practices ≥ 95.
  - LCP under 2.5 s on simulated 4G.
- **Accessibility:** semantic landmarks and headings, `aria-label` on every hot spot (medallion, casket, seal, window, dial, bangles), visible focus rings for keyboard users, `lang`/`dir` on Urdu/Arabic/Hindi spans, alt text on art, and a `prefers-reduced-motion` path.
- **Support:** iOS Safari 15+, Chrome Android 100+, Samsung Internet. Feature-detect and degrade gracefully.

---

## 10. Copy deck (final text; the only strings to use)

- **S1:** "YOU ARE INVITED" · "Touch the bangle to enter"
- **S2:** Bismillah (Arabic, in arch top): `بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ` · "TOGETHER WITH THEIR FAMILIES" · "Tofik" · "&" · "Aksha" · "invite you to celebrate their Chudi Rasm"
- **S3:** "A LETTER FOR" · "{Guest}" · "Tap the casket to open your letter" · "Touch the seal"

> Dear {Guest},
>
> Assalamu Alaikum.
>
> With the blessings of Allah and the love of our families, we are delighted to invite you to the Chudi Rasm of Tofik & Aksha — a small, heartfelt gathering where the bride is adorned with bangles, blessings and duas.
>
> Your presence will mean the world to us, and your duas will make our little celebration complete.
>
> `آپ کی شرکت ہمارے لیے باعثِ مسرت ہوگی`
> *Your presence will be our joy.*
>
> With love and duas,
> **Tofik & Aksha**

- **S4:** "WITH THE BLESSINGS OF" · "Our Families" · "THE GROOM'S FAMILY" · "THE BRIDE'S FAMILY" · names as in Section 4
- **S5:** "PLEASE JOIN US FOR" · "The Chudi Rasm" · "The Bangle Ceremony" · "Open the window" · "Get directions" · "Add to calendar"
- **S6:** "OUR DAY IS" · "Written in the Stars" · "Turn the dial to find the date" · "DAYS · HOURS · MINUTES · SECONDS"
- **S7:** "KINDLY REPLY" · "Will You Be There?" · "The favour of your reply" · "YOUR NAME" · "WILL YOU JOIN US?" · "Yes, InshaAllah" · "Sorry, can't make it" · "NUMBER OF GUESTS" · "A NOTE OR DUA FOR TOFIK & AKSHA (optional)" · "Send my reply"
  - Success (attending): "Jazakallah Khair, {Name}. Your reply is on its way — we can't wait to celebrate with you."
  - Success (declining): "Jazakallah Khair, {Name}. You will be missed — keep us in your duas."
- **S8:** `بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ` — *"May Allah bless you both, shower His blessings upon you, and unite you in goodness."* · "Thank you for being part of our happiness." · "Forward to family" · "Replay the experience"

Have an elder fluent in Urdu and Arabic proofread those lines before sharing. Set `features.islamicElements: false` to remove the Bismillah, the Arabic dua and "Assalamu Alaikum" lines in one switch.

---

## 11. Deliverables

1. A live mobile preview during the build (bind to 0.0.0.0).
2. Production `dist/` plus `Tofik-Aksha-Chudi-Rasm-Invite.zip`.
3. A plain-language README (Hinglish is fine):
   - How to change names, date and links in `config.js`.
   - How to deploy in 5 steps (Netlify Drop, Cloudflare Pages, Vercel or GitHub Pages).
   - How to make personal links and test the WhatsApp preview.
   - How to update after sharing.
4. `links.html` generator, OG image, favicon and apple-touch-icon.
5. A QA report with screenshots of every scene at 360×640, 390×844 and 430×932.

---

## 12. Process, checkpoints and definition of done

**Phases:**
1. Scaffold: config, tokens, fonts, scene engine.
2. Generate and process the art (Part B).
3. Build the scenes.
4. Shine layer.
5. Performance and accessibility polish.
6. QA, then delivery.

**Pause for the host's feedback at three checkpoints:**
- After the art contact sheet.
- After S0–S2 (cover → names) work end to end.
- After the full draft.

Do not block on TBC values. Use the fallbacks.

**Done means:**
- All 9 scenes work by touch at 390×844 and 360×640 with zero console errors.
- The spelling audit passes.
- All 14 shine items are visibly present.
- Performance and weight budgets are met.
- `?to=` personalisation, the OG preview, the desktop stage, Replay and the reduced-motion path all work.
- Time and date logic is correct (IST), including the "event passed" state.

---

## 13. Hard don'ts

- Don't copy the reference's art, text, branding or the name "AQD".
- Don't let AI images contain text or pseudo-letters.
- Don't use stock-template looks, Bootstrap defaults, system fonts, emoji in the UI, or lorem ipsum.
- Don't autoplay audio or add third-party trackers.
- Don't alter any spelling. Don't invent a date, address, number or surname.
- Don't use heavy libraries, full-screen live blur or video loops that make low-end phones stutter.

---

# PART B — ART PROMPTS (image generation)

**Rules for all art**
- Generate every asset in one consistent session. Approve the first image and use it as the style reference (image-to-image) for the rest, so the whole world matches.
- Append this **STYLE** block to every prompt:
  > *ultra-detailed, photoreal luxury Indo-Islamic (Mughal) craftsmanship, deep emerald green (#0B4A39) and 24-karat gold (#D4AF37) with ivory and tiny ruby accents, pietra-dura inlay, gem-set gold filigree, warm candlelight, cinematic soft lighting, razor-sharp macro detail, sparkling specular highlights on every gem and metal edge, premium wedding-invitation art direction*
- Append this **NEGATIVE** block to every prompt (except A8, which allows hands):
  > *no text, no letters, no calligraphy, no numbers, no watermark, no logo, no people, no faces, no cartoon or flat-vector look, no blur, no neon, no modern objects*
- Cut-outs: use a neutral light-grey background, then remove it with a background-removal tool and check there is no halo. Save as transparent WebP. For glowing objects (flames, lanterns, sparkles) use a pure black background and composite with `mix-blend-mode: screen`.
- Quality gate: view each image at phone size. Reject warped geometry, fake text, broken symmetry and muddy gems.

**A1 — `cover-doors` (9:16 portrait, largest available).**
*Front-on, perfectly symmetrical view of a monumental pair of closed double doors filling the whole frame edge to edge. Deep emerald lacquer panels covered in intricate Mughal pietra-dura: flowering vines, lotus blooms and tall flower-urns inlaid in gold and silver with thousands of tiny diamonds and emeralds. Each door has a cusped-arch top panel and a slim vertical gold seam where they meet. Dark vignette; the bottom 15% calmer and darker for a caption.*
Make a clean version with **no** medallion (use image-edit on the first result), so the medallion can be an animated layer. Split the clean art down the centre seam into left and right halves for the door-opening animation.

**A1b — `medallion`.**
*Single round ornamental gold medallion designed as a jewelled bangle (kangan): a thick gold ring set with emeralds, rubies and pearls around a 16-petal gold rosette, slightly raised, top-down view, isolated on pure black.*

**A2 — `hall` (9:16 portrait).**
*Interior of a Mughal palace of mirrors (Sheesh Mahal), perfectly symmetrical. Ceiling and upper walls covered in mirror-mosaic that glitters like thousands of stars, a brass lantern hanging at top centre, two slender gold-and-emerald inlaid pillars left and right. At the centre, a tall cusped multifoil arch whose inside is a completely plain, empty, matte deep-emerald panel (the central 45% of the frame must stay clean for text). Polished cream marble floor reflecting everything, rows of lit candles and brass diyas along the floor and ledges, warm golden bokeh, faint god-rays.*

**A2b (optional) — `candles-row`.**
*Wide row of nine lit ivory candles and brass diyas of varying height, 3:1, glowing warm, isolated on pure black.*

**A3 — `casket-closed` and `casket-open`.**
*Jewelled Mughal wooden casket: dark wood with mother-of-pearl and ivory floral inlay, gold-brass corner fittings, a gold clasp, small brass feet, front view from slightly above, isolated on neutral light grey.*
Make the open version from the closed image so it is the same casket: lid raised, emerald-velvet interior, and the inside of the lid a mirror reflecting candles.

**A4 — `seal`.**
*Round gold letter-seal medallion with a ring of alternating emeralds and pearls in a gold bezel and a smooth, blank centre plate (no marks), top-down, isolated on neutral light grey.*
Overlay "T&A" in real SVG text.

**A5 — `lantern`.**
*Ornate Mughal brass hanging lantern with cut-out arabesque panels and emerald-green glass inserts, a warm candle flame glowing inside, domed top with finial and short chain, front view, symmetrical, isolated on pure black.* Use two copies, one mirrored.

**A6 — `jharokha` and `jharokha-interior`.**
*Ornate Mughal jharokha (projecting balcony window) in ivory sandstone with carved brackets and a gold-leaf chhatri dome; two arched shutters inlaid with emerald-green lattice (jaali) and a golden diamond grid; front view, isolated on neutral light grey.*
Interior: *view through an open arched window onto a warm glowing interior with brass diyas and green glass bangles on silk, golden bokeh, 3:4.*
Animate the shutters as two halves (rotateY about the outer edges) over the interior image.

**A7 — `bangle-green`, `bangle-ruby`, `bangle-gold`** (three separate images).
*Single traditional Indian bangle seen at a slight angle, clean ring with a visible hollow centre, isolated on neutral light grey.*
- Green: emerald-green glass with fine gold lines.
- Ruby: red lac with tiny gold dots.
- Gold: polki gold kada with stones.

**A8 (optional hero) — `chudi-hands`.**
*Close-up of only a woman's two hands (no face), intricate dark-henna mehndi, wearing stacks of emerald-green glass bangles and fine gold bangles, resting on ivory silk with a few rose petals, warm window light, shallow depth of field, macro, 4:5.*

**A9 — `mosque-night` (9:16 portrait).**
*Majestic emerald-and-gold mosque facade at night with softly glowing arched windows, gold domes and slender minarets, perfectly symmetrical, mirrored in a still reflecting pool in the foreground, deep green night sky with faint stars. The upper 40% of the frame is clean sky for text.*

**A10 — `marble`.** *Seamless tileable ivory-white marble with delicate gold veining, soft and subtle, 1024×1024.*

**A11 — `emerald-lattice`.** *Seamless tileable Mughal geometric jali lattice in deep emerald with thin gold lines and small eight-petal flowers, low contrast so text stays legible, 1024×1024.*

**A12 — `border-band`.** *Seamless horizontally tileable band of gold ornamental border with repeating tiny red, green and white gems, Mughal style, 16:1.*

**Built in code, not AI:** the astrolabe dial (SVG with real text), the thread of light, the sparkle sprites, god-rays, dust, the loader ring, the monogram and the OG image.
