# Tofik & Aksha — Chudi Rasm digital invitation

A short, glittering, phone-first invitation that opens from one link: emerald palace doors, a hall of mirrors,
a jewelled casket with a personal letter, glowing lanterns, a jharokha window, a star-dial that finds the date,
a dot-sparkle countdown, an RSVP with glass bangles, and a closing dua.

> **Hinglish mein, seedhi baat:**
> 1. `src/config.js` kholiye — sirf wahi ek file edit karni hai (tareekh, pata, WhatsApp number).
> 2. `npm run build` chalaiye — `dist/` folder ban jayega.
> 3. `dist/` ko **Netlify Drop** par drag-and-drop kar dijiye — link mil jayega.
> 4. `links.html` se har mehmaan ke naam ka alag link banaiye aur WhatsApp par bhejiye.
>
> Code nahi chalana? Mujhe tareekh, pata, number aur final link bhej dijiye — main rebuild karke naya zip de dunga.

---

## Open it in Antigravity (or any code editor) - runs on your own computer, never expires

1. Install **Node.js 22 LTS** from nodejs.org (Vite needs 20.19+ or 22.12+; check with `node -v`).
2. Unzip, then in Antigravity choose **File -> Open Folder...** and pick the `zamurrad-mahal` folder (the one that contains `package.json`).
3. Open the built-in terminal and run:
   ```bash
   npm install
   npm run dev
   ```
   *(On Windows, if PowerShell says "running scripts is disabled", switch the terminal to Command Prompt.)*
4. Open the address it prints, usually `http://localhost:5173/?demo=1`.
   To try it on your phone: same Wi-Fi, then open the **Network** address it prints (like `http://192.168.1.5:5173/?demo=1`).
5. Happy with it? `npm run build`, then upload the `dist` folder to Netlify Drop (step 4 below) for a permanent link.

`AGENTS.md` in this folder explains the project to an AI assistant; `docs/MASTER-PROMPT.md` is the original design brief.

## 1. See it before you share it

```bash
npm install
npm run build
npm run preview          # http://localhost:4173
```

Open `http://localhost:4173/?demo=1` to preview **every** scene with sample details (a sample date, address and
guest name, with a small "SAMPLE PREVIEW" tag). The real link never shows sample data.

Other handy switches on the link:

| Add to the link | What it does |
|---|---|
| `?to=Shaheen%20Khala` | Personalises the letter, RSVP and closing with that name |
| `?q=A` / `B` / `C` | Force the visual quality tier (A = full sparkle, C = lightest) |
| `?open=1` | Skips the doors (testing only) |

> Do **not** double-click `index.html` — browsers block the scripts when a page is opened from a file.
> Always open it from a web address (Netlify, `npm run preview`, …).

## 2. Put in the real details — the only file you edit: `src/config.js`

```js
event: {
  dateISO: "2026-12-20T17:00:00+05:30",   // date + time in India time
  address: "Full address of the hall",
  mapsUrl: "https://maps.app.goo.gl/....", // Google Maps share link -> shows "Get directions"
  dressCode: "Green & gold",               // optional
},
rsvp: {
  whatsappNumber: "919XXXXXXXXX",          // replies arrive here (country code, digits only)
  rsvpBy: "15 December 2026",              // optional
},
siteUrl: "https://your-invite.netlify.app" // fill in after upload (see step 4)
```

Anything left as `null` is hidden politely: with no date the card says *"Date & time will be shared soon"* and the
countdown scene is skipped; with no map link there is no directions button.
Names of both families are in the same file (already filled in and spell-checked).

## 3. Build

```bash
npm run build      # creates dist/  (about 2.5 MB in total; only ~0.7 MB is needed before the doors appear)
npm run audit      # re-checks every name's spelling in the source and in dist/
```

## 4. Put it online (free, ~2 minutes)

**Netlify Drop (easiest):** open <https://app.netlify.com/drop> → drag the **`dist`** folder in → you get a link like
`https://random-name.netlify.app` (you can rename it in Site settings).
Other free hosts work the same way: Cloudflare Pages, Vercel, GitHub Pages — upload the contents of `dist/`.

**Then, once, for the WhatsApp preview picture:** put that link in `siteUrl` (step 2), run `npm run build` again and
upload `dist` once more. WhatsApp only shows the picture/title when the page carries an absolute address, and it
remembers previews for a while — to test, send the link to yourself first.

## 5. A personal link for every guest

Open `https://your-link/links.html` (not linked from the invitation, hidden from search engines).
Paste the guests' names — one per line, optionally `Name, 9198XXXXXXXX` — and press **Make links**. For each guest you get
*Copy link*, *Copy message* and *Send on WhatsApp*. Guests see their own name on the casket, the letter, the RSVP and the closing.
Hindi / Urdu names work too.

## 6. RSVP replies

No server needed: **Send my reply** opens WhatsApp to your number with the answer already typed
("Assalamu Alaikum! Name here. Yes, InshaAllah — Guests: 3. …").
Optional: paste a Google Apps Script / Web3Forms URL into `rsvp.webhookUrl` and every reply is also saved to a sheet.

## 7. Good to know

* **Sound** is off until the guest taps the speaker (top-right). The doors, bangle clink, seal crack and chimes are synthesised — no audio files.
* **Slow phones** are detected automatically (tiers A/B/C): fewer sparkles, no parallax, same story. People who set "reduce motion" get the calmest version.
* **Islamic elements** (Bismillah, Arabic dua, Urdu line, "Assalamu Alaikum") switch off together with `features.islamicElements: false`.
  Please have an elder who reads Urdu/Arabic proofread those lines once (they are in `src/copy.js`).
* **Returning guests** see a small *Skip intro* link; *Replay the experience* at the end restarts everything.
* Dates are always shown in India time; the *Add to calendar* file carries the right time zone. After the event the countdown turns into a thank-you.

## 8. Map of the project

```
src/config.js        <- names, date, links  (the one file to edit)
src/copy.js          <- every sentence on the card (English / Urdu / Arabic)
src/scenes/          <- cover, hall, letter, families, event, stars, rsvp, dua
src/core/            <- sparkle engine, sound synth, quality tiers, helpers
src/styles.css       <- colours, gold-foil text, layouts
public/img/          <- the artwork (WebP), og.jpg, icons
tools/               <- build_assets.py (art -> layers), audit-spelling.mjs, make-og.mjs
art-src/             <- original generated artwork (only needed to rebuild the layers)
```

Change the artwork? Drop new files into `art-src/`, run `python3 tools/build_assets.py` (needs `pillow numpy scipy rembg`), then `npm run build`.
Re-render the WhatsApp picture after changing names: `npm i -D playwright && npx playwright install chromium && npm run og`.
