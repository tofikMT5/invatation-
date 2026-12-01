# Project guide (for AI coding agents and for people)

Chudi Rasm digital invitation for Tofik & Aksha. A phone-first, single-page experience that opens from one link
(Vite + vanilla JS + GSAP, no framework). The output is a static folder, `dist/`.

## Run it

Needs **Node.js 20.19+ or 22.12+** (Vite 8). Check with `node -v`.

```bash
npm install
npm run dev        # http://localhost:5173/?demo=1   (also prints a Network address for testing on a phone)
npm run build      # creates dist/
npm run preview    # http://localhost:4173/?demo=1   (serves dist/)
npm run audit      # run after building: checks every name's spelling in src/ and dist/
```

`?demo=1` fills in a sample date, address and guest so every scene can be seen. The real link never shows sample data.
Other switches: `?to=Guest%20Name` personalises the letter / RSVP / closing, `?q=A|B|C` forces a quality tier,
`?open=1` skips the doors (testing only).

## Hard rules

- **Names, dates and links live only in `src/config.js`.** Never type a name anywhere else.
  Locked spellings: Tofik, Aksha, Salim, Mubina, Toshif, Sameer, Rizwana, Ashmira, Ayman, Khamera.
  Run `npm run build && npm run audit` after any edit.
- Do not invent a date, address, phone number or surname. Leave them `null` in config; the UI hides what is missing.
- Every sentence on the card is in `src/copy.js`. The Urdu / Arabic lines must be proofread by a person who reads them.
- Mobile first. Check 320x568, 360x640, 390x844 and 430x932: no horizontal scroll, tap targets at least 44 px.
- Keep it light: WebP images (each <= 250 KB, hero <= 350 KB), no heavy libraries, no autoplay audio, no trackers.
- Respect `prefers-reduced-motion` and the A / B / C quality tiers (`src/core/env.js`).

## Map

| Path | What it is |
|---|---|
| `src/config.js` | names, date, address, links, RSVP number, switches (the one file the host edits) |
| `src/copy.js` | all text (English, Urdu, Arabic) |
| `src/dom.js` | builds the whole page HTML from config + copy |
| `src/styles.css` | all styling. Units: `--su` = 1% of the stage width, `--u` = 1% of a full-bleed art box |
| `src/main.js` | boot: loader, quality-tier probe, shared context, starts the scenes |
| `src/scenes/` | `cover`, `hall`, `letter`, `families`, `event`, `stars`, `rsvp`, `dua` |
| `src/core/` | `fx` (sparkle engine), `audio` (WebAudio synth), `env` (tiers, stage sizing), `motion`, `svg`, `time` |
| `src/geometry.json` | measured layer geometry, written by `tools/build_assets.py` |
| `public/img/` | the artwork as WebP layers, cut from `art-src/` by `tools/build_assets.py` |
| `links.html` + `src/links.js` | host-only page that makes one personal link per guest (second Vite entry) |
| `tools/` | `build_assets.py` (needs pillow numpy scipy rembg onnxruntime), `audit-spelling.mjs`, `make-og.mjs` (needs playwright) |

## Things that bit us before

- A URL inside a CSS custom property resolves against the stylesheet, not the page. Pass absolute URLs (see `abs()` in `main.js`).
- A canvas created inside a `display:none` section measures 0x0. `GlintField` re-measures when its host becomes visible.
- Size the full-bleed art boxes (`artBox`) before the first paint, otherwise the hall text jumps and layout shift explodes.
- Sections after the letter are gated (`.gated`) until the seal is broken. When testing, `window.__invite.ctx.showLetter()` opens the gate.
- Headless-browser taps on the casket need `{ force: true }` because it floats (its CSS animation makes it "not stable").
- WhatsApp only shows the preview picture when `siteUrl` in `config.js` is set and the site is rebuilt.

## Original brief

`docs/MASTER-PROMPT.md` is the original design brief. The code is the source of truth where they differ
(for example the wax seal and the bangle stands are drawn in SVG, not AI art).
