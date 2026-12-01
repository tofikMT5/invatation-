// Host-only page: turns a list of guest names into personal invitation links + ready-to-send WhatsApp messages.
import "@fontsource/pinyon-script/latin-400.css";
import "@fontsource/cinzel/latin-600.css";
import { INVITE } from "./config.js";
import { buildCopy } from "./copy.js";

const { groom, bride } = INVITE.couple;
const copy = buildCopy({ groom, bride, islamic: !!INVITE.features.islamicElements });
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const here = location.origin + location.pathname.replace(/links(?:\.html)?$/, "");
$("#base").value = INVITE.siteUrl ? INVITE.siteUrl.replace(/\/+$/, "") + "/" : /^https?:/.test(here) ? here : "";
$("#base").placeholder = "https://tofikmt5.github.io/invatation-/";
$("#msg").value = copy.share.template;
$("#names").value = localStorage.getItem("chudi-links-names") || "";

const say = (t) => {
  $("#ok").textContent = t;
  setTimeout(() => ($("#ok").textContent = ""), 2200);
};
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  say("Copied ✓");
}

let made = [];
function make(quiet = false) {
  let base = $("#base").value.trim();
  if (!base) {
    if (!quiet) {
      say("Please type the website address first");
      $("#base").focus();
    }
    return;
  }
  if (!/^https?:\/\//i.test(base)) base = "https://" + base;
  base = base.split("?")[0].replace(/\/?$/, "/");
  const tpl = $("#msg").value;
  localStorage.setItem("chudi-links-names", $("#names").value);
  made = $("#names")
    .value.split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, num] = line.split(/\s*[,|]\s*/);
      const link = `${base}?to=${encodeURIComponent(name.slice(0, 40))}`;
      const text = tpl.replaceAll("{name}", name).replaceAll("{link}", link);
      const digits = (num || "").replace(/\D/g, "");
      return { name, link, text, wa: `https://wa.me/${digits}?text=${encodeURIComponent(text)}` };
    });
  $("#rows").innerHTML = made
    .map(
      (m, i) => `<div class="row"><b>${esc(m.name)}</b><code>${esc(m.link)}</code>
        <div class="acts">
          <button class="btn ghost" data-a="link" data-i="${i}" type="button">Copy link</button>
          <button class="btn ghost" data-a="msg" data-i="${i}" type="button">Copy message</button>
          <a class="btn wa" href="${esc(m.wa)}" target="_blank" rel="noopener">Send on WhatsApp</a>
        </div></div>`
    )
    .join("");
  $("#copyall").hidden = !made.length;
  if (!made.length && !quiet) say("Add at least one name");
}
$("#make").addEventListener("click", () => make(false));
["#names", "#base", "#msg"].forEach((s) => $(s).addEventListener("input", () => make(true)));
if ($("#names").value.trim()) make(true);
$("#rows").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-a]");
  if (!b) return;
  const m = made[+b.dataset.i];
  copyText(b.dataset.a === "link" ? m.link : m.text);
});
$("#copyall").addEventListener("click", () => copyText(made.map((m) => `${m.name}\t${m.link}`).join("\n")));
