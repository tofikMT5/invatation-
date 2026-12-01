// Spelling guard: the names on the card must match the family's list exactly, everywhere, and no look-alike may creep in.
//   npm run audit        (run after `npm run build`)
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, extname, resolve, relative } from "node:path";
import { INVITE } from "../src/config.js";

const root = resolve(import.meta.dirname, "..");
const LOCKED = {
  groom: "Tofik",
  bride: "Aksha",
  groomParents: ["Salim", "Mubina"],
  groomSiblings: ["Toshif"],
  brideParents: ["Sameer", "Rizwana"],
  brideSiblings: ["Ashmira", "Ayman"],
  venue: "Khamera"
};
const LOOKALIKES = ["Taufiq", "Tofiq", "Toufik", "Aksa", "Aqsa", "Akshara", "Akhsa", "Mubeena", "Toshiff", "Rizwan", "Rizvana", "Sammer", "Samir", "Ashmeera", "Ayaan", "Aiman"];

let bad = 0;
const ok = (m) => console.log("  ✔", m);
const fail = (m) => {
  bad++;
  console.log("  ✘", m);
};
const eq = (label, got, want) => (JSON.stringify(got) === JSON.stringify(want) ? ok(`${label}: ${[].concat(got).join(", ")}`) : fail(`${label}: expected ${[].concat(want).join(", ")} but config.js has ${[].concat(got).join(", ")}`));

console.log("config.js against the locked list");
const F = INVITE.families;
eq("groom", INVITE.couple.groom, LOCKED.groom);
eq("bride", INVITE.couple.bride, LOCKED.bride);
eq("groom's parents", F.groom.parents, LOCKED.groomParents);
eq("groom's sibling", F.groom.siblings.map((s) => s.name), LOCKED.groomSiblings);
eq("bride's parents", F.bride.parents, LOCKED.brideParents);
eq("bride's siblings", F.bride.siblings.map((s) => s.name), LOCKED.brideSiblings);
eq("venue", INVITE.event.venueName, LOCKED.venue);

const walk = (dir, out = []) => {
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir)) {
    if (f === "node_modules" || f === ".git" || f === "art-src") continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if ([".html", ".js", ".mjs", ".css", ".json", ".md", ".svg"].includes(extname(p)) && !p.endsWith("audit-spelling.mjs") && !p.endsWith("package-lock.json")) out.push(p);
  }
  return out;
};
const files = [...walk(join(root, "src")), ...walk(join(root, "tools")), ...walk(join(root, "dist")), join(root, "index.html"), join(root, "links.html"), join(root, "README.md")].filter(existsSync);

console.log(`\nlook-alike scan over ${files.length} files`);
const re = new RegExp(`(?<![\\p{L}])(${LOOKALIKES.join("|")})(?![\\p{L}])`, "giu");
let hits = 0;
for (const f of files) {
  const t = readFileSync(f, "utf8");
  for (const m of t.matchAll(re)) {
    hits++;
    fail(`${relative(root, f)}: "${m[0]}"`);
  }
}
if (!hits) ok("no look-alike spelling anywhere");

const dist = join(root, "dist");
if (existsSync(dist)) {
  console.log("\nbuilt site contains every locked name");
  const blob = walk(dist).filter((p) => p.endsWith(".js") || p.endsWith(".html")).map((p) => readFileSync(p, "utf8")).join("\n");
  const names = [LOCKED.groom, LOCKED.bride, ...LOCKED.groomParents, ...LOCKED.groomSiblings, ...LOCKED.brideParents, ...LOCKED.brideSiblings, LOCKED.venue];
  for (const n of names) (new RegExp(`(?<![\\p{L}])${n}(?![\\p{L}])`, "u").test(blob) ? ok(n) : fail(`${n} missing from dist`));
} else console.log("\n(dist/ not built yet - run npm run build for the full check)");

console.log(bad ? `\n${bad} problem(s) found` : "\nAll spellings verified ✔");
process.exit(bad ? 1 : 0);
