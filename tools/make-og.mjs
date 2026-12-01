// Renders the WhatsApp preview picture (public/og.jpg, 1200x630) and the phone home-screen icon from real HTML,
// so the names are always spelled exactly as in src/config.js.
//   one-time:  npm i -D playwright && npx playwright install chromium
//   then:      npm run og
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { INVITE } from "../src/config.js";
import { bandURL } from "../src/core/svg.js";

let chromium;
try {
  ({ chromium } = await import("playwright"));
} catch {
  console.error("Playwright is needed once for this step: npm i -D playwright && npx playwright install chromium");
  process.exit(1);
}

const root = resolve(import.meta.dirname, "..");
const url = (p) => pathToFileURL(resolve(root, p)).href;
const font = (family, file, weight = 400) => `@font-face{font-family:"${family}";font-weight:${weight};src:url(${url("node_modules/@fontsource/" + file)}) format("woff2")}`;
const { groom, bride } = INVITE.couple;
const mono = `${groom[0]}&amp;${bride[0]}`;

const css = `
${font("Pinyon Script", "pinyon-script/files/pinyon-script-latin-400-normal.woff2")}
${font("Cinzel", "cinzel/files/cinzel-latin-600-normal.woff2", 600)}
${font("Cormorant Garamond", "cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2", 500)}
*{box-sizing:border-box;margin:0}
.foil{background:linear-gradient(110deg,#8a6a22 0%,#e7c469 22%,#fff3c4 38%,#d4af37 52%,#9a7420 70%,#f6dd9a 100%);-webkit-background-clip:text;background-clip:text;color:transparent;display:inline-block}`;

const ogHtml = `<!doctype html><meta charset="utf-8"><style>${css}
body{width:1200px;height:630px;overflow:hidden;background:#031a14;position:relative;font-family:"Cormorant Garamond",serif;color:#f7f2e8}
.bg{position:absolute;inset:0;background:url(${url("public/img/hall.webp")}) 50% 27%/ 1200px auto no-repeat;filter:saturate(1.05)}
.shade{position:absolute;inset:0;background:radial-gradient(ellipse 62% 78% at 50% 52%,rgba(3,26,20,.9),rgba(3,26,20,.72) 55%,rgba(3,26,20,.3) 100%)}
.band{position:absolute;left:0;right:0;height:30px;background:${bandURL()} repeat-x left center/auto 100%}
.t{top:0}.b{bottom:0}
.c{position:absolute;inset:30px 0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.e{font:600 20px Cinzel;letter-spacing:.42em;text-indent:.42em;color:#f6dd9a}
.n{font:400 170px/1.08 "Pinyon Script";margin:6px 0 0;filter:drop-shadow(0 4px 0 rgba(30,20,2,.55)) drop-shadow(0 0 26px rgba(231,196,105,.35))}
.l{display:flex;align-items:center;gap:22px;margin-top:6px}
.l i{display:block;width:150px;height:1.5px;background:linear-gradient(90deg,transparent,#d4af37)}
.l i:last-child{transform:scaleX(-1)}
.l b{width:12px;height:12px;background:#f6dd9a;transform:rotate(45deg)}
.r{font:600 34px Cinzel;letter-spacing:.3em;text-indent:.3em;margin-top:26px}
.s{font:italic 500 32px "Cormorant Garamond";margin-top:18px;color:#f6dd9a}
</style>
<div class="bg"></div><div class="shade"></div><div class="band t"></div><div class="band b"></div>
<div class="c"><div class="e">YOU ARE INVITED</div>
<div class="n"><span class="foil">${groom} &amp; ${bride}</span></div>
<div class="l"><i></i><b></b><i></i></div>
<div class="r"><span class="foil">${INVITE.event.title.toUpperCase()}</span></div>
<div class="s">${INVITE.event.subtitle} · ${INVITE.event.venueName}</div></div>`;

const iconHtml = (size) => `<!doctype html><meta charset="utf-8"><style>${css}
body{width:${size}px;height:${size}px;background:radial-gradient(circle at 50% 38%,#137a5a,#04231b 78%);display:grid;place-items:center;position:relative;overflow:hidden}
svg{position:absolute;inset:0}
.m{font:400 ${size * 0.34}px/1 "Pinyon Script";position:relative;top:${size * 0.015}px;filter:drop-shadow(0 2px 0 rgba(30,20,2,.5))}
</style>
<svg viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#d4af37"/><stop offset="1" stop-color="#8a6a22"/></linearGradient></defs>
<circle cx="50" cy="50" r="36" fill="none" stroke="url(#g)" stroke-width="4"/><circle cx="50" cy="50" r="30" fill="none" stroke="#e7c469" stroke-opacity=".5" stroke-width=".7" stroke-dasharray="1 2.6"/><circle cx="50" cy="14" r="3" fill="#fff3c4"/></svg>
<div class="m"><span class="foil">${mono}</span></div>`;

const browser = await chromium.launch({ args: ["--no-sandbox"] });
async function render(html, w, h, file, type, quality) {
  const tmp = resolve(root, `.render-${Date.now()}.html`);
  writeFileSync(tmp, html);
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(tmp).href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  const buf = await page.screenshot({ type, quality });
  writeFileSync(resolve(root, file), buf);
  await page.close();
  (await import("node:fs")).unlinkSync(tmp);
  console.log(file, (buf.length / 1024).toFixed(0) + " KB");
}
await render(ogHtml, 1200, 630, "public/og.jpg", "jpeg", 80);
await render(iconHtml(180), 180, 180, "public/apple-touch-icon.png", "png");
await browser.close();
