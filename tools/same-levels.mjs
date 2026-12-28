// Are the web folder's levels the same as the iPhone app's? (Dec 28)
//   node tools/same-levels.mjs <the upload's play folder> <the app's Game folder (holds gods.json)>
// Compares, god by god: the maps, the god's rules, the picture list, every picture, the ground rules and the engine.
// Only the shell may differ: addresses, the thumb controls' words, and the lines that fit the maze to a phone's screen.
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto";
import os from "node:os"; import { unpack } from "./pack-pictures.mjs";
const [WEB0, APP] = process.argv.slice(2), WEB = fs.mkdtempSync(path.join(os.tmpdir(), "same-")); fs.cpSync(WEB0, WEB, { recursive: true }); for (const d of fs.readdirSync(WEB)) if (fs.statSync(path.join(WEB, d)).isDirectory()) unpack(path.join(WEB, d));   // the pictures back out of their packs, on a copy
process.on("exit", () => fs.rmSync(WEB, { recursive: true, force: true }));
const rd = f => fs.readFileSync(f, "utf8"), has = f => fs.existsSync(f);
const files = d => fs.readdirSync(d, { withFileTypes: true, recursive: true }).filter(e => e.isFile()).map(e => path.relative(d, path.join(e.parentPath, e.name))).sort();
// a picture by what it shows: copies saved in the shared folder carry an extra tag that changes the file but not the picture
const md5 = f => { const b = fs.readFileSync(f), h = crypto.createHash("md5"); if (!f.endsWith(".png")) return h.update(b).digest("hex");
  for (let i = 8; i + 8 <= b.length;) { const n = b.readUInt32BE(i), t = b.toString("latin1", i + 4, i + 8); if (/^(IHDR|PLTE|tRNS|IDAT)$/.test(t)) h.update(b.subarray(i + 4, i + 8 + n)); i += 12 + n; } return h.digest("hex"); };
const plain = s => s.replace(/<metadata>[\s\S]*?<\/metadata>\n?/g, "").replace(/ xmlns:c2pa="[^"]*"/g, "").replace(/\.\.\/v2[a-z]?\//g, "../").replace(/-v2\//g, "/").replace(/\.\.\/gods\//g, "../").replace(/ - \(window\.GNG_INSET \|\| 0\)/g, "").replace(/\bnext: \{ href: "[^"]*", name: "[^"]*" \}/g, "next");   // which god comes next is each list's own
const SHELL = /GNG_full|GNG_edge|GNG_cl|GNG_fill|GNG_INSET|humb stick|humb controls|Thumb: a stick|\["thumb"|arrows or the joystick|return \{ x: E && W|const clampView|availW = Math\.min|left half of the maze/;
const lines = (a, b) => { const A = new Set(plain(a).split("\n")), B = new Set(plain(b).split("\n")); return [...[...A].filter(l => !B.has(l)), ...[...B].filter(l => !A.has(l))].filter(l => l.trim() && !SHELL.test(l)); };
const gods = JSON.parse(rd(APP + "/gods.json")).filter(g => g.page), out = {}, extra = []; let bad = 0;
for (const g of gods) {
  const app = path.dirname(path.join(APP, g.page)), base = path.dirname(app), web = path.join(WEB, g.id), diff = [];
  if (!has(web + "/index.html") || !/\/pad\.js/.test(rd(web + "/index.html"))) { out[g.name] = ["the web has " + (has(web) ? "an older level" : "no level")]; bad++; continue; }
  const set = rd(web + "/index.html").match(/\.\.\/(v2[a-z]?)\/terrain\/terrain\.js/); const setDir = path.join(WEB, set ? set[1] : "v2");
  const names = [...new Set([...files(app), ...files(web)])];
  const said = files(web).filter(f => /\.(js|html)$/.test(f)).map(f => rd(`${web}/${f}`)).join("\n");
  for (const f of names) {
    if (f === "index.html") continue;
    if (!has(`${app}/${f}`)) { if (!/^art\//.test(f) || said.includes(f)) diff.push("only on the web: " + f); else extra.push(g.name + "/" + f); }   // a picture that no line of the level names is left out of some app copies
    else if (!has(`${web}/${f}`)) diff.push("only in the app: " + f);
    else if (/\.(js|css|svg)$/.test(f)) { const d = lines(rd(`${web}/${f}`), rd(`${app}/${f}`)); if (d.length) diff.push(`${f}: ${d.length} lines, e.g. ${d[0].trim().slice(0, 80)}`); }
    else if (md5(`${web}/${f}`) !== md5(`${app}/${f}`)) diff.push("another picture: " + f);
  }
  const pair = (a, b, n) => { const d = lines(rd(a), rd(b)); if (d.length) diff.push(`${n}: ${d.length} lines, e.g. ${d[0].trim().slice(0, 80)}`); };
  pair(setDir + "/terrain/terrain.js", base + "/terrain/terrain.js", "ground rules"); if (has(base + "/v2/engine.js")) pair(setDir + "/engine.js", base + "/v2/engine.js", "engine");
  for (const f of files(base + "/terrain/art")) if (!f.startsWith("brand/") && /\.(png|svg)$/.test(f) && (!has(`${setDir}/terrain/art/${f}`) || md5(`${setDir}/terrain/art/${f}`) !== md5(`${base}/terrain/art/${f}`))) diff.push("ground picture: " + f);
  out[g.name] = diff; if (diff.length) bad++;
}
const inApp = new Set(gods.map(g => g.id));
for (const d of fs.readdirSync(WEB)) if (has(`${WEB}/${d}/index.html`) && /\/pad\.js/.test(rd(`${WEB}/${d}/index.html`)) && !inApp.has(d)) { out[d] = ["not in the app"]; bad++; }
for (const [n, d] of Object.entries(out)) { console.log(d.length ? `DIFFERENT ${n}: ${d.length}` : `same      ${n}`); for (const x of d.slice(0, 12)) console.log("            " + x); }
if (extra.length) console.log("for information, on the web only and not asked for by its full address: " + extra.join(", "));
process.exit(bad ? 1 : 0);
