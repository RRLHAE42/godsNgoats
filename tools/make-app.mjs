// Turns a finished copy of the game into the home screen + TV version (Dec 27).
//   node make-app.mjs <the play folder of an upload copy>
// Run it LAST, on a copy, after the levels are in place. It is safe to run twice. It never touches the repo's level files:
//   0. puts the arcade front (arcade/) at the top as index.html; the god menu stays at gods/ (Dec 27)
//   1. copies app/ in, puts the manifest and sw.js beside the menu, and the how-to page at phone-tv/
//   2. adds the home screen lines to the head of the menu and every level, and swaps Google Fonts for the game's own copies
//   3. makes five small edits in each level engine (below), so the maze fills the phone's screen, and so the TV
//   4. fingerprints every file and writes the list of what to save on the phone into sw.js
// If an engine no longer has one of the five lines, it stops and says which, instead of shipping a half-changed level.
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import { fileURLToPath } from "node:url";
const PLAY = path.resolve(process.argv[2] || ""), APP = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "app");
if (!process.argv[2] || !fs.existsSync(path.join(PLAY, "nav.js"))) { console.error("Give the play folder of an upload copy (it holds nav.js)."); process.exit(1); }
const read = f => fs.readFileSync(path.join(PLAY, f), "utf8"), write = (f, s) => fs.writeFileSync(path.join(PLAY, f), s);
const fail = m => { console.error("STOPPED: " + m); process.exit(1); };

// 0. the arcade (Dec 27): the front menu (Maze, Mahjong, Sudoku) goes to the top of the play folder, so /play/ opens it.
//    In the repo it is arcade/index.html; here it becomes index.html with its paths made from the top. The god menu stays at gods/,
//    every level at <god>/, and "../arcade/" (the way back to the front from nav.js, the god menu and mahjong) becomes "../".
//    Notes and tools that the games' READMEs leave out of uploads are taken out.
if (fs.existsSync(path.join(PLAY, "arcade/index.html"))) {
  write("index.html", read("arcade/index.html").replace('<meta name="games-base" content="../">', '<meta name="games-base" content="">').replaceAll('"../terrain/', '"terrain/'));
  fs.rmSync(path.join(PLAY, "arcade"), { recursive: true });
}
if (!fs.existsSync(path.join(PLAY, "index.html")) || !read("index.html").includes('id="games"')) fail("index.html is not the arcade front: copy the repo's arcade/ folder into the play folder too");
for (const f of ["gods/index.html", "mahjong/index.html", "sudoku/index.html"]) if (!fs.existsSync(path.join(PLAY, f))) fail("missing " + f + ": copy that folder from the repo");
for (const d of ["sudoku/art-pack", "mahjong/tools"]) fs.rmSync(path.join(PLAY, d), { recursive: true, force: true });
(function walk(d) { for (const e of fs.readdirSync(path.join(PLAY, d), { withFileTypes: true })) {
  const p = d ? d + "/" + e.name : e.name;
  if (e.isDirectory()) { if (p !== "app") walk(p); } else if (/\.(html|js)$/.test(e.name)) { const s = read(p), t = s.replaceAll("../arcade/", "../"); if (t !== s) write(p, t); }
} })("");
if (!/const FRONT = "\.\.\/", MENU = "\.\.\/gods\/"/.test(read("nav.js"))) fail('nav.js should say: const FRONT = "../arcade/", MENU = "../gods/"');

// 1. files
fs.cpSync(APP, path.join(PLAY, "app"), { recursive: true });
for (const f of ["sw-template.js", "manifest.webmanifest", "README.md"]) fs.rmSync(path.join(PLAY, "app", f));
fs.rmSync(path.join(PLAY, "app/phone-tv"), { recursive: true });
fs.copyFileSync(path.join(APP, "manifest.webmanifest"), path.join(PLAY, "manifest.webmanifest"));
fs.cpSync(path.join(APP, "phone-tv"), path.join(PLAY, "phone-tv"), { recursive: true });

// 2. heads
const opens = fs.readdirSync(path.join(APP, "open")).sort().map(f => { const [, w, h, s] = f.match(/^(\d+)x(\d+)@(\d)\.png$/); return [f, w, h, s]; });
const levels = fs.readdirSync(PLAY).filter(d => fs.existsSync(path.join(PLAY, d, "levels.js")) && fs.existsSync(path.join(PLAY, d, "index.html"))).sort();
const START = "<!-- home screen + TV (tools/make-app.mjs) -->", END = "<!-- /home screen + TV -->";
function head(file, up) {
  let s = read(file);
  const a = s.indexOf(START), b = s.indexOf(END); if (a >= 0 && b > a) s = s.slice(0, a) + s.slice(b + END.length + 1);
  s = s.replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">');
  s = s.replace(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\n/, "").replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/, `<link href="${up}app/fonts/fonts.css" rel="stylesheet">`);
  if (/fonts\.googleapis/.test(s)) fail(file + " still loads Google Fonts");
  const add = [START,
    `<link rel="manifest" href="${up}manifest.webmanifest">`,
    '<meta name="mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-title" content="Gods N Goats">',
    // "black", not "black-translucent": on iOS 26 and 27 the see-through bar leaves a dead strip across the screen (WebKit bugs 301994, 313800)
    '<meta name="apple-mobile-web-app-status-bar-style" content="black">',
    ...opens.map(([f, w, h, r]) => `<link rel="apple-touch-startup-image" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r})" href="${up}app/open/${f}">`),
    `<link rel="stylesheet" href="${up}app/app.css">`,
    `<script src="${up}app/app.js"></script>`, END, ""].join("\n");
  if (!s.includes("</head>")) fail(file + " has no </head>");
  write(file, s.replace("</head>", add + "</head>"));
}
// pages that are not maze levels but still open from the home screen: the god menu, and mahjong (Goat Sudoku has a levels.js, so it is one of the levels)
const pages = ["gods", "mahjong"];
head("index.html", ""); head("phone-tv/index.html", "../"); for (const l of [...levels, ...pages]) head(l + "/index.html", "../");

// 3. engines
const FULL = "(window.GNG_full && GNG_full()) ? 0 : ";
const EDITS = [
  ["sides", "- (isPhone() ? 30 : 0)", `- (${FULL}isPhone() ? 30 : 0)`],
  ["top and bottom", "- (isPhone() ? 40 : 70)", `- (${FULL}isPhone() ? 40 : 70)`],
  ["narrow mazes", "VW = Math.min(W * T, Math.floor(wrapW));", "if (window.GNG_fill) T = GNG_fill(T, W, H, wrapW, availH); VW = Math.min(W * T, Math.floor(wrapW));"],
  ["view edges", "Math.max(view / 2, Math.min(world - view / 2, v))", "(window.GNG_cl ? GNG_cl(v, view, world, view === VW) : Math.max(view / 2, Math.min(world - view / 2, v)))", "every"],
  ["little map", "mx = VW - mw - 8, my = 8", "mx = VW - mw - 8 - (window.GNG_INSET || 0), my = 8"]
];
const engines = ["ph/engine.js", ...levels.map(l => l + "/game.js")].filter(f => fs.existsSync(path.join(PLAY, f)));
for (const f of engines) {
  let s = read(f);
  for (const [what, from, to, every] of EDITS) {
    if (s.includes(to)) continue;
    const n = s.split(from).length - 1;
    if (every && n) { s = s.replaceAll(from, () => to); continue; }
    if (n !== 1) fail(`${f}: the line for "${what}" changed; look for: ${from}`);
    s = s.replace(from, () => to);
  }
  write(f, s);
}
// a level's own rules may draw over the little map (Athena's night does), so they get the same margin
for (const l of levels) for (const n of fs.readdirSync(path.join(PLAY, l)).filter(n => n.endsWith(".js"))) {
  const f = l + "/" + n, s = read(f), t = s.replace(/(- 8)(, my = 8)/g, "$1 - (window.GNG_INSET || 0)$2");
  if (t !== s) { write(f, t); console.log("little map margin also added in " + f); }
}

// 4. what to save on the phone
const all = []; (function walk(d) { for (const e of fs.readdirSync(path.join(PLAY, d), { withFileTypes: true })) { const p = d ? d + "/" + e.name : e.name; if (e.isDirectory()) walk(p); else all.push(p); } })("");
const url = f => f.replace(/(^|\/)index\.html$/, "$1");   // the address a page is opened at
const size = f => fs.statSync(path.join(PLAY, f)).size;
const byName = new Set(all), text = f => /\.(html|js|css)$/.test(f) ? read(f) : "";
const base = f => path.posix.basename(f).replace(/\.\w+$/, "");
// a level's files: its page, scripts and styles, the pictures those name, and the shared ground and wall pictures
function group(l) {
  const html = read(l + "/index.html"), out = new Set([l + "/index.html"]);
  for (const m of html.matchAll(/(?:src|href)="([^"?#:]+)"/g)) { const p = path.posix.normalize(l + "/" + m[1]); if (byName.has(p)) out.add(p); }
  const words = [...out].map(text).join("\n"), usesPh = [...out].some(f => f.startsWith("ph/"));
  const prefixes = [...words.matchAll(/art\/(?:clean\/)?([\w-]+-)(?:\$\{|" *\+)/g)].map(m => m[1]);
  for (const f of all) {
    if (!/\.(png|svg|jpe?g|webp)$/.test(f)) continue;
    const mine = f.startsWith(l + "/art/") || (usesPh && f.startsWith("ph/art/")), ground = f.startsWith("terrain/art/") && !f.startsWith("terrain/art/brand/");
    if (!mine && !ground) continue;
    const name = path.posix.basename(f);
    if (f.includes("/clean/") || !byName.has(f.replace("/art/", "/art/clean/"))) if (new RegExp(`(^|[^\\w-])${base(f)}($|[^\\w-])`).test(words) || prefixes.some(p => name.startsWith(p))) out.add(f);
  }
  return [...out].filter(f => !f.startsWith("app/open/") && !/og-image/.test(f)).sort();
}
const shellSet = new Set(["index.html", "phone-tv/index.html", "nav.js", "manifest.webmanifest", "app/app.css", "app/app.js", "app/offline/index.html", "app/icon-192.png", "app/fonts/fonts.css", "app/fonts/inter-latin.woff2", "app/fonts/marcellus-latin.woff2", "terrain/art/brand/logo.png", "terrain/art/brand/logo-small.png", "terrain/art/brand/favicon-32.png", "terrain/art/brand/apple-touch-icon.png"]);
for (const m of (read("index.html") + read("gods/index.html") + read("nav.js")).matchAll(/art: "([^"]+)"/g)) shellSet.add(m[1]);
shellSet.add("gods/index.html");
for (const f of shellSet) if (!byName.has(f)) fail("missing file: " + f);
const groups = Object.fromEntries([...levels, ...pages].map(l => [l, group(l).filter(f => !shellSet.has(f))]));
const wanted = [...new Set([...shellSet, ...Object.values(groups).flat()])].sort();
// every other picture a level could ask for is still kept once it has been shown, so fingerprint those too
const known = [...new Set([...wanted, ...all.filter(f => /\.(png|svg|webp|js|css)$/.test(f) && f !== "sw.js" && !f.startsWith("app/open/"))])].sort();
const mark = f => crypto.createHash("sha256").update(fs.readFileSync(path.join(PLAY, f))).digest("hex").slice(0, 10);
const FILES = Object.fromEntries(known.map(f => [url(f), mark(f)]));
let sw = fs.readFileSync(path.join(APP, "sw-template.js"), "utf8");
sw = sw.replace("/*FILES*/{}", () => JSON.stringify(FILES)).replace("/*SHELL*/[]", () => JSON.stringify([...shellSet].map(url))).replace("/*GROUPS*/{}", () => JSON.stringify(Object.fromEntries(Object.entries(groups).map(([l, a]) => [l, a.map(url)]))));
write("sw.js", sw);
const mb = a => (a.reduce((n, f) => n + size(f), 0) / 1e6).toFixed(1) + " MB";
console.log(`pages: ${levels.length + pages.length + 2}, engines edited: ${engines.length}, files: ${all.length + 1}`);
console.log("first visit saves " + mb([...shellSet]));
for (const l of Object.keys(groups)) console.log("  " + l + ": " + groups[l].length + " files, " + mb(groups[l]));
console.log("everything saved: " + mb(wanted));
