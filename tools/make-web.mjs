// The Cloudflare upload, built from the SAME list of levels the iPhone app is built from, so the two can't drift (Dec 28).
// Kelly (Dec 28): "we also want to make sure that the mobile and native apps are kept in sync."
//   node tools/make-web.mjs <the live site's folder> <new folder to fill> <out.zip> [--list <file>] [--menu <commit>] [--name "text"]
//        [--soon <id,id,...>]   gods named on the menu as Coming soon that don't open: no level of theirs, old or new, is in the upload
//        [--engine <commit>]    every level runs on this commit's v2/engine.js, when a newer engine only adds to the older one, so all share one ground set
// --menu takes one commit or several with commas: the menu words of the gods come from the first that has them
// The list has the app's own form (iphone/gods.txt on branch iphone-app; read from origin/iphone-app when no --list is given):
//   id | name on the button | a commit of this repository, or a folder that holds <id>/ or <id>-v2/, terrain/, nav.js and v2/
// What it does, on a copy; the live folder, the levels and the app's branch are never changed:
//   - every god on the list goes to play/<id>/ (an older level at that address goes; its folder and branch are kept elsewhere)
//   - gods whose ground set and engine agree (every file they both have is the same) share one set folder (play/v2/, then play/v2b/ ...) with their own terrain, engine
//     and Menu, so the levels that aren't on the list keep the live ground and rules, untouched
//   - only the shell around a level is changed: thumb controls over the maze (v2/pad.js), help text, links, the Menu's list
//   - the other levels stay as they are live, with the working notes hidden (Kelly said yes, Dec 25; ?notes=1 shows them)
//   - each level's own pictures go into one file (tools/pack-pictures.mjs), and the build stops above Cloudflare's file limit
//   - tools/make-app.mjs runs last (home screen layer), then tools/make-zip.sh
//   - what went in is written to <out.zip's folder>/levels.json, for tools/same-levels.mjs and the alignment list
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import crypto from "node:crypto"; import { execFileSync as run } from "node:child_process"; import { fileURLToPath } from "node:url";
import { pack } from "./pack-pictures.mjs";
const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), args = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < args.length; i++) if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[++i]; else pos.push(args[i]);
const [LIVE, OUT, ZIP] = pos.map(p => path.resolve(p)), stop = m => { console.error("STOPPED: " + m); process.exit(1); };
if (!ZIP || !fs.existsSync(LIVE + "/play/nav.js")) stop("give the live site's folder, a new folder and a zip name");
if (fs.existsSync(OUT) || fs.existsSync(ZIP)) stop("the folder or the zip is already there; every build gets a new one");
const git = (...a) => run("git", ["-C", REPO, ...a], { maxBuffer: 1 << 28 }), rd = f => fs.readFileSync(f, "utf8"), wr = (f, s) => fs.writeFileSync(f, s);
const files = d => fs.readdirSync(d, { withFileTypes: true, recursive: true }).filter(e => e.isFile()).map(e => path.relative(d, path.join(e.parentPath, e.name))).sort();
const sums = d => Object.fromEntries((fs.existsSync(d) ? files(d) : []).filter(f => !/\.md$|art\/brand\//.test(f)).map(f => [f, crypto.createHash("sha256").update(fs.readFileSync(path.join(d, f))).digest("hex")]));
const hash = d => { const h = crypto.createHash("sha256"); for (const f of files(d)) if (!/\.md$|art\/brand\//.test(f)) h.update(f + "\0").update(fs.readFileSync(path.join(d, f))); return h.digest("hex").slice(0, 10); };
const swap = (s, a, b, what) => { if (s.includes(b)) return s; if (!s.includes(a)) stop(what + ": this line changed: " + a.slice(0, 90)); return s.split(a).join(b); };
const isText = f => /\.(js|html|css|svg)$/.test(f);

// gods whose own picture is still the design's sketch: marked like the other unfinished levels (Kelly's rule of Dec 23: Coming soon, open in low fidelity)
const SKETCH = new Set(["circe", "phanes", "amalthea", "nike", "selene", "psyche", "aeolus", "gaia", "heracles", "themis", "thanatos", "eris", "hephaestus", "hecate"]);

const listText = opt.list ? rd(opt.list) : git("show", "origin/iphone-app:iphone/gods.txt").toString();
const list = listText.split("\n").map(l => l.trim()).filter(l => l && !l.startsWith("#")).map(l => { const [id, name, from, folder] = l.split("|").map(x => x.trim()); return { id, name, from, folder }; });   // folder: only when the level sits under another name than <id> or <id>-v2
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "web-"));
fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.cpSync(LIVE, OUT, { recursive: true }); const P = path.join(OUT, "play");

// 1. fetch each god
for (const g of list) {
  const d = path.join(tmp, g.id); fs.mkdirSync(d);
  if (fs.existsSync(g.from)) { let from = g.from; if (!fs.existsSync(from + "/nav.js")) from = path.join(from, g.id); fs.cpSync(from, d, { recursive: true }); g.source = path.basename(path.dirname(from)) + "/" + path.basename(from); }
  else {
    const has = p => { try { return git("ls-tree", "--name-only", g.from, p).length > 0; } catch (_) { return false; } };
    const parts = ["terrain", "nav.js", ...["v2", g.folder || g.id + "-v2"].filter(has)]; if (!parts.includes(g.folder || g.id + "-v2")) parts.push(g.folder || g.id);
    fs.writeFileSync(d + ".tar", git("archive", g.from, ...parts)); run("tar", ["-xf", d + ".tar", "-C", d]);
    g.source = git("rev-parse", "--short=7", g.from).toString().trim();
  }
  g.home = g.folder || (fs.existsSync(`${d}/${g.id}-v2/index.html`) ? g.id + "-v2" : g.id);
  if (!fs.existsSync(`${d}/${g.home}/levels.js`)) stop(g.name + " has no level in " + g.from);
  if (opt.engine && fs.existsSync(d + "/v2/engine.js")) wr(d + "/v2/engine.js", git("show", opt.engine + ":v2/engine.js").toString());
  g.terrain = hash(d + "/terrain"); g.engine = fs.existsSync(d + "/v2/engine.js") ? hash(d + "/v2") : ""; g.level = hash(`${d}/${g.home}`);
}
// 2. the shared sets
const sets = [], agree = (a, b) => Object.keys(a).every(f => !(f in b) || a[f] === b[f]);
for (const g of [...list].sort((a, b) => !a.engine - !b.engine)) {
  const t = sums(path.join(tmp, g.id, "terrain")), v = g.engine ? sums(path.join(tmp, g.id, "v2")) : {};
  let s = sets.find(s => agree(t, s.t) && agree(v, s.v));
  if (!s) sets.push(s = { dir: "v2" + (sets.length ? String.fromCharCode(97 + sets.length) : ""), t: {}, v: {}, from: [] });
  if (Object.keys(t).some(f => !(f in s.t)) || Object.keys(v).some(f => !(f in s.v)) || !s.from.length) s.from.push(g);
  Object.assign(s.t, t); Object.assign(s.v, v); g.set = s.dir;
}
const PHONE_OLD = "Phone: put your thumb down on the left half of the maze and push to walk; push to the edge to run. Tilt is in the Menu.";
const PHONE_NEW = "Phone: turn it sideways. The arrows or the joystick walk; hold Run to hurry. Running scares the goats.";
const THUMB = [   // the engine's words about its older stick, and the view that may slide past the maze's ends (the pad covers a corner)
  ["The thumb stick still steers.", "Your thumb controls still steer."], ["so the thumb stick still steers. To ask", "so your thumb controls still steer. To ask"],
  ["so the thumb stick still steers. Tilt needs", "so your thumb controls still steer. Tilt needs"], ["On a TV, the thumb stick is still steering.", "On a TV, your thumb controls are still steering."],
  ['["thumb", "Thumb"]', '["thumb", "Thumb controls"]'], ["Thumb: a stick appears where you put your thumb on the left half.", "Thumb controls: pick arrows or a joystick, on the left or the right, below."],
  ["if no tilt comes through, the thumb stick steers.", "if no tilt comes through, your thumb controls steer."],
  ["Put your thumb down on the left half of the maze and push to walk. Push to the edge to run. Tilt is in the Menu.", "The arrows or the joystick walk. Hold Run to hurry: running scares the goats. Change your controls in the Menu."],
  ["return { x: cl(o.x * T, VW, W * T), y: cl(o.y * T, VH, H * T), z: 1 }; };", "const E = window.GNG_edge, wide = v => Math.max(VW / 2 - E.l, Math.min(W * T - VW / 2 + E.r, v));   // web: with thumb controls over the maze (v2/pad.js) the view may slide past its two ends\n  return { x: E && W * T > VW ? wide(o.x * T) : cl(o.x * T, VW, W * T), y: cl(o.y * T, VH, H * T), z: 1 }; };"]
];
const engineWords = (s, what) => THUMB.reduce((t, [a, b]) => /GNG_edge/.test(b) && /GNG_edge/.test(t) ? t : swap(t, a, b, what), s);
const names = s => s.replace(/Kelly/g, "the designer");   // notes in the code name people; the app's copies don't either (the same swap)
const paths = (s, set) => list.reduce((t, g) => g.folder ? t.replaceAll(`../${g.folder}/`, `../${g.id}/`) : t, s).replace(/\.\.\/terrain\/(?!art\/brand\/)/g, `../${set}/terrain/`).replace(/\.\.\/([a-z]+)-v2\//g, "../$1/").replace(/\.\.\/gods\//g, "../");

// 3. the Menu and the first page
const liveNav = rd(P + "/nav.js"), GODS = /const GODS = \[[\s\S]*?\n  \];/, ids = new Set(list.map(g => g.id)), soon = new Set((opt.soon || "").split(",").filter(Boolean)); for (const id of soon) if (ids.has(id)) stop(id + " is on the list and also marked --soon");
const menuFrom = opt.menu || "origin/greek-v2-batch3,origin/packs-v2", liveMenu = rd(P + "/index.html");
// the cards of a menu page, each with its pack (a card without one belongs to the pack above it); "version 2" is our word, not a player's
const BLOCK = /const GODS = \[[\s\S]*?\n  \];/, cards = s => { let pack = "", note = ""; return Function(s.match(BLOCK)[0] + "return GODS;")().map(c => { if (c.pack) { pack = c.pack.replace(/, version 2$/, ""); note = c.note || ""; } return { ...c, pack, note }; }); };
const repoCards = menuFrom.split(",").flatMap(c => cards(git("show", c + ":gods/index.html").toString())), liveCards = cards(liveMenu);
for (const g of list) { g.menu = repoCards.find(c => c.id === g.id + "-v2") || liveCards.find(c => c.id === g.id) || stop(`${g.name}: no words for the menu in ${menuFrom}`); g.art = g.menu.art && g.menu.art.replace(g.id + "-v2/", g.id + "/"); g.sketch = SKETCH.has(g.id) || !!g.menu.lofi; }
const q = JSON.stringify, pic = g => { const m = (g.art || "").match(/^\w+\/art\/clean\/([\w-]+)\.png$/); return m ? m[1] : ""; };
const oldRows = [...liveNav.match(GODS)[0].matchAll(/\["(\w+)", "[^\]]*\]/g)].filter(m => !ids.has(m[1]) && !soon.has(m[1])).map(m => m[0]);
const rows = `const GODS = [\n    ${[...list.map(g => `[${q(g.id)}, ${q(g.name)}, ${q(pic(g))}${g.sketch ? ", 1" : ""}]`), ...oldRows].join(",\n    ")}\n  ];`;
wr(P + "/nav.js", liveNav.replace(GODS, () => rows));
{
  // packs in the order Kelly set on Dec 26; a heading's note stays only while every god in the pack is unfinished
  const ORDER = ["Greek", "More realms", "Egyptian", "Mesopotamian", "Celtic", "Finnic", "Norse", "Slavic", "Hindu", "Andean", "Mesoamerican", "Japanese", "Chinese", "Polynesian", "Persian", "Steppe", "West African", "Arctic", "Archangels", "Hermetic"];
  const at = p => { const i = ORDER.findIndex(o => p.startsWith(o)); return i < 0 ? 99 : i; };
  const all = [...list.map(g => ({ id: g.id, name: g.name, lofi: g.sketch, art: g.art, token: !g.art, text: g.menu.text, pack: g.menu.pack, note: "" })), ...liveCards.filter(c => !ids.has(c.id))].map((c, i) => ({ ...c, i })).sort((a, b) => at(a.pack) - at(b.pack) || a.i - b.i);
  const text = all.map((c, i) => { const mates = all.filter(x => x.pack === c.pack), o = {}; if (!i || all[i - 1].pack !== c.pack) { o.pack = c.pack; if (mates.every(x => x.lofi)) o.note = "coming soon: shapes stand in for the art"; }
    if (!soon.has(c.id)) o.id = c.id; o.name = c.name; if (c.lofi) o.lofi = true; if (c.art && !soon.has(c.id)) o.art = c.art; else o.token = true; o.text = c.text; return "    { " + Object.entries(o).map(([k, v]) => `${k}: ${q(v)}`).join(", ") + " }"; });
  wr(P + "/index.html", liveMenu.replace(BLOCK, () => `const GODS = [\n${text.join(",\n")}\n  ];`));
}
// 4. lay the sets and the levels in
for (const id of soon) fs.rmSync(path.join(P, id), { recursive: true, force: true });
if (![...fs.readdirSync(P)].some(d => fs.existsSync(`${P}/${d}/levels.js`) && !ids.has(d))) {   // no older level is left, so neither is what only they used: their engine and their ground (the brand pictures stay)
  fs.rmSync(P + "/ph", { recursive: true, force: true }); for (const f of files(P + "/terrain")) if (!f.startsWith("art/brand/")) fs.rmSync(`${P}/terrain/${f}`);
}
for (const s of sets) {
  const to = path.join(P, s.dir); fs.mkdirSync(to); const froms = s.from.map(g => path.join(tmp, g.id)), from = froms[0];
  for (const f of froms) fs.cpSync(f + "/terrain", to + "/terrain", { recursive: true }); fs.rmSync(to + "/terrain/art/brand", { recursive: true, force: true });
  for (const f of files(to)) if (f.endsWith(".md")) fs.rmSync(path.join(to, f));
  wr(to + "/terrain/terrain.js", paths(names(rd(to + "/terrain/terrain.js")), s.dir));
  for (const f of files(to + "/terrain")) if (isText(f) && f !== "terrain.js") wr(`${to}/terrain/${f}`, paths(names(rd(`${to}/terrain/${f}`)), s.dir));
  for (const from of froms) if (fs.existsSync(from + "/v2")) for (const f of files(from + "/v2")) if (f.endsWith(".js")) wr(`${to}/${f}`, f === "engine.js" ? engineWords(paths(names(rd(`${from}/v2/${f}`)), s.dir), s.dir + "/engine.js") : paths(names(rd(`${from}/v2/${f}`)), s.dir));
  if (!fs.existsSync(to + "/pad.js")) wr(to + "/pad.js", names(rd(REPO + "/v2/pad.js")));
  wr(to + "/nav.js", swap(names(rd(from + "/nav.js")).replace(GODS, () => rows), 'const MENU = "../gods/";', 'const MENU = "../";', "nav.js: MENU"));
}
// A god's own move gets its own button beside the thumb controls, in the corner where Heracles' Call button sits (batch 3's notes: the move also answers to GNG.<move>())
const OWN = { gaia: { move: "stamp", word: "Stamp", say: "Stamp on a hill spot", was: "Tap the maze twice with your other thumb to stamp.", now: "Tap Stamp on a hill spot to raise a hill." },
  psyche: { move: "lamp", word: "Lamp", say: "Light your lamp", was: "Your lamp: tap the maze away from the controls.", now: "Tap Lamp to light your lamp." } };
function ownButton(s, g) {
  const o = OWN[g.id]; s = swap(s, o.was, o.now, g.name + ": its button in the help"); if (!s.includes('<div id="stage"')) stop(g.name + ": no place for its button");
  s = s.replace("</head>", `<style>#ownBtn{display:none;position:absolute;right:10px;bottom:10px;z-index:5;align-items:center;justify-content:center;min-height:48px;min-width:84px;padding:4px 16px;border:3px solid var(--line);border-radius:999px;background:var(--gold);color:#1d1b18;font:800 16px Inter,system-ui,sans-serif;touch-action:manipulation;-webkit-user-select:none;user-select:none;cursor:pointer;box-shadow:0 4px 0 rgba(11,8,5,.45)}#ownBtn:active{transform:translateY(2px);box-shadow:0 2px 0 rgba(11,8,5,.45)}body.playing.ownmove #ownBtn{display:inline-flex}body.phone.playing #ownBtn{right:8px;bottom:6px;min-height:44px}</style>\n</head>`);
  s = s.replace(/<div id="stage"[^>]*>/, m => `${m}\n    <button id="ownBtn" type="button" aria-label="${o.say}">${o.word}</button>`);
  return s.replace("</body>", () => `<script>(() => { const b = document.getElementById("ownBtn"); b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); GNG.${o.move}(); }); setInterval(() => document.body.classList.toggle("ownmove", GNG.state === "play"), 200); })();</script>\n</body>`);
}
list.forEach((g, i) => {
  const from = path.join(tmp, g.id, g.home), to = path.join(P, g.id), next = list[i + 1]; fs.rmSync(to, { recursive: true, force: true }); fs.cpSync(from, to, { recursive: true });
  for (const f of files(to)) if (f.endsWith(".md")) fs.rmSync(path.join(to, f)); else if (isText(f)) wr(path.join(to, f), paths(names(rd(path.join(to, f))), g.set));
  if (fs.existsSync(to + "/game.js")) wr(to + "/game.js", engineWords(rd(to + "/game.js"), g.name));
  if (fs.existsSync(to + "/god.js")) wr(to + "/god.js", rd(to + "/god.js").replace(/\bnext: \{ href: "[^"]*", name: "[^"]*" \}/, () => `next: { href: ${q(next ? `../${next.id}/` : "../")}, name: ${q(next ? next.name : "another god")} }`));   // the next god in this upload's list
  let s = rd(to + "/index.html");
  s = s.replace(/(<title>Gods N Goats: [^<]+?) level, version 2(<\/title>)/, "$1$2").replace(/walk out with a thumb stick or the arrow keys/, "walk out with on-screen arrows, a joystick or the arrow keys");
  s = swap(s, PHONE_OLD, PHONE_NEW, g.name + ": help text"); s = swap(s, 'src="../nav.js"', `src="../${g.set}/nav.js"`, g.name + ": nav.js"); s = s.replaceAll('src="../v2/', `src="../${g.set}/`);
  if (!/id="nextGod" href="[^"]*" hidden>[^<]*</.test(s)) stop(g.name + ": the Next link");
  s = s.replace(/id="nextGod" href="[^"]*" hidden>[^<]*</, next ? `id="nextGod" href="../${next.id}/" hidden>Next: ${next.name}<` : 'id="nextGod" href="../" hidden>Next: pick another god<');
  if (!s.includes("/pad.js")) s = swap(s, "</script>\n</body>", `</script>\n<script src="../${g.set}/pad.js"></script>\n</body>`, g.name + ": page end");
  if (OWN[g.id]) s = ownButton(s, g);
  if (/-v2\//.test(s)) stop(g.name + ": a link to a version 2 folder is left"); wr(to + "/index.html", s);
});
// 5. the levels not on the list: only the notes hidden, the block word for word from the repo's nav.js
const repoNav = rd(REPO + "/nav.js"), i0 = repoNav.indexOf("// Player mode (Dec 26)"), i1 = repoNav.indexOf("\n})();\n", i0); if (i0 < 0 || i1 < 0) stop("nav.js: the notes block");
if (!liveNav.includes("GNG_PLAYER")) wr(P + "/nav.js", repoNav.slice(i0, i1 + 7) + "\n" + rd(P + "/nav.js"));

const packed = pack(P); console.log(`${packed.pics} pictures of ${packed.packs} levels travel in ${packed.packs} files`);
console.log(run("node", [REPO + "/tools/make-app.mjs", P]).toString());
// Cloudflare, by drag and drop: 1,000 files, 25 MiB each (developers.cloudflare.com/pages/get-started/direct-upload/, read Dec 28). Stop a little before.
const MOST = 950, all = files(OUT), big = all.filter(f => fs.statSync(path.join(OUT, f)).size > 24 * 1048576);
if (all.length > MOST) stop(`${all.length} files; Cloudflare takes 1,000 by drag and drop, and this build stops at ${MOST}`); if (big.length) stop("over 24 MiB: " + big.join(", "));
console.log(`files: ${all.length} of ${MOST}`); console.log(run("bash", [REPO + "/tools/make-zip.sh", OUT, ZIP]).toString().trim());
const others = fs.readdirSync(P).filter(d => fs.existsSync(`${P}/${d}/levels.js`) && !ids.has(d)).sort();
wr(path.join(path.dirname(ZIP), "levels.json"), JSON.stringify({ made: opt.name || path.basename(ZIP), soon: [...soon], list: list.map(({ id, name, source, set, sketch, level, terrain, engine }) => ({ id, name, source, set, sketch, level, terrain, engine })), others }, null, 1));
console.log(`${list.length} gods from the app's list, ${others.length} older levels kept as live; sets: ${sets.map(s => s.dir).join(", ")}`); fs.rmSync(tmp, { recursive: true });
