// The small upload that backs kellymeissner.com (Dec 29): only a few things open, everything else is only named.
// Kelly (Dec 29, by voice): "let you play Persephone, play the Tilt Goat original and then maybe show one in the mid fidelity ... And then the rest of
// them just list ... we'll only ever host Persephone and the couple lo-fis on that open."
//   node tools/make-live.mjs <the Dec 26 live folder> <new folder> <new zip> --list <the open levels, in the app's form> --rest <a full list, for the names> [--engine c] [--menu c,c] [--name text] [--ask <address>] [--original <commit>]
//   --original adds the first finished Persephone (the Dec 27 build, commit 946b925, which the friends' app calls Persephone A) at play/persephone-original/, with its own ground and Menu
// Dec 29, 3:05 PM, Kelly by voice: "my website should get those same four, and that's just what we'll keep open": Hades, the new Persephone, the original Persephone, Goat Tilt.
//   --ask is where the friends' page sends people who don't have the password for the downloads
// Steps: make-web.mjs builds the open levels; then the menu, the in-game Menu, a page at every old address, 404.html, and only the pictures the open levels use.
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { execFileSync as run } from "node:child_process"; import { fileURLToPath } from "node:url"; import { pack } from "./pack-pictures.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.join(HERE, ".."), args = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < args.length; i++) if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[++i]; else pos.push(args[i]);
const [LIVE, OUT, ZIP] = pos.map(p => path.resolve(p)), stop = m => { console.error("STOPPED: " + m); process.exit(1); };
if (!ZIP || !opt.list || !opt.rest) stop("give the live folder, a new folder, a zip name, --list and --rest"); if (fs.existsSync(OUT) || fs.existsSync(ZIP)) stop("the folder or the zip is already there");
const rd = f => fs.readFileSync(f, "utf8"), wr = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); }, q = JSON.stringify;
const files = d => fs.readdirSync(d, { withFileTypes: true, recursive: true }).filter(e => e.isFile()).map(e => path.relative(d, path.join(e.parentPath, e.name)).split(path.sep).join("/")).sort();
const parse = f => { let pack = "Greek"; const o = []; for (const l of rd(f).split("\n").map(l => l.trim())) { const h = l.match(/^# (.+) pack$/); if (h) pack = h[1]; if (l && !l.startsWith("#")) { const [id, name] = l.split("|").map(x => x.trim()); o.push({ id, name, pack }); } } return o; };
const open = parse(opt.list), ids = new Set(open.map(g => g.id));
const was = fs.readdirSync(LIVE + "/play").filter(d => fs.existsSync(`${LIVE}/play/${d}/levels.js`) && !ids.has(d));   // open on the live site today, closed in this upload
// 1. the open levels
const T = fs.mkdtempSync(path.join(os.tmpdir(), "live-")), more = ["engine", "menu", "name"].flatMap(k => opt[k] ? ["--" + k, opt[k]] : []);
run("node", [HERE + "/make-web.mjs", LIVE, OUT, T + "/x.zip", "--list", path.resolve(opt.list), "--soon", was.join(","), ...more], { stdio: ["ignore", "ignore", "inherit"] });
const P = OUT + "/play";
// 1b. the original Persephone, as she was: only paths, the Menu and names in our notes change
const ORIG = "persephone-original";
if (opt.original) {
  const src = T + "/orig", set = "v2" + "abcdefgh".split("").find(c => c !== "a" && !fs.existsSync(`${P}/v2${c}`)), names = s => s.replace(/Kelly/g, "the designer"); fs.mkdirSync(src);
  fs.writeFileSync(src + ".tar", run("git", ["-C", REPO, "archive", opt.original, "persephone", "terrain", "nav.js"], { maxBuffer: 1 << 28 })); run("tar", ["-xf", src + ".tar", "-C", src]);
  fs.cpSync(src + "/persephone", `${P}/${ORIG}`, { recursive: true }); fs.cpSync(src + "/terrain", `${P}/${set}/terrain`, { recursive: true }); fs.rmSync(`${P}/${set}/terrain/art/brand`, { recursive: true, force: true });
  const ground = s => names(s).replace(/\.\.\/terrain\/(?!art\/brand\/)/g, `../${set}/terrain/`), one = (s, x, y) => { if (s.split(x).length !== 2) stop("the original Persephone changed: " + x); return s.replace(x, () => y); };
  for (const d of [`${P}/${ORIG}`, `${P}/${set}`]) for (const f of files(d)) if (f.endsWith(".md")) fs.rmSync(`${d}/${f}`); else if (/\.(js|html|css|svg)$/.test(f)) wr(`${d}/${f}`, ground(rd(`${d}/${f}`)));
  let s = rd(`${P}/${ORIG}/index.html`); s = one(s, "<title>Gods N Goats: Persephone level, round 6</title>", "<title>Gods N Goats: the original Persephone</title>"); s = one(s, 'src="../nav.js"', `src="../${set}/nav.js"`); wr(`${P}/${ORIG}/index.html`, s);
  wr(`${P}/${set}/nav.js`, one(names(rd(src + "/nav.js")), 'const MENU = "../gods/";', 'const MENU = "../";'));
}
if (opt.original) {   // the last of the open levels leads on to her
  const f = `${P}/${open.at(-1).id}/index.html`, a = 'href="../" hidden>Next: pick another god<', s = rd(f); if (!s.includes(a)) stop("the last Next link"); wr(f, s.replace(a, `href="../${ORIG}/" hidden>Next: the original Persephone<`));
  const g = f.replace("index.html", "god.js"); if (fs.existsSync(g)) wr(g, rd(g).replace(/\bnext: \{ href: "[^"]*", name: "[^"]*" \}/, () => `next: { href: "../${ORIG}/", name: "the original Persephone" }`));
}
const mine = new Set([...ids, ...(opt.original ? [ORIG] : [])]);
// 2. the menu: what opens, then the rest by name. Hindu stays a name only (it waits for a sensitivity reader)
const HINDU = ["Ganesha", "Brahma", "Vishnu", "Shiva", "Rama", "Hanuman", "Ravana", "Durga", "Krishna"].map(name => ({ id: name.toLowerCase(), name, pack: "Hindu" }));
const ORDER = ["Greek", "Egyptian", "Mesopotamian", "Celtic", "Finnic", "Norse", "Slavic", "Hindu", "Andean", "Mesoamerican", "Japanese", "Chinese", "Polynesian", "Persian", "Steppe", "West African", "Arctic", "Archangels", "Hermetic"];
const rest = [...parse(opt.rest), ...HINDU].filter(g => !ids.has(g.id)), packs = [...new Set(rest.map(g => g.pack))].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)); if (packs.some(p => !ORDER.includes(p))) stop("a pack without a place in the order");
const SAY = {   // AI wording
  hades: { text: "Down in the underworld, in the garden outside his palace. Three-headed Cerberus rounds up your goats, and only a honey cake puts him to sleep.", go: "Play" },
  persephone: { text: /art\/treats\/carrot/.test(rd(P + "/persephone/levels.js")) ? "Her garden turns from summer to winter. Find carrots so your goats follow you, and bring them home to the pen." : "Her garden turns from summer to winter. Walk out, find your goats and bring them home to the pen.", go: "Play" },
  circe: { badge: "In progress", text: "The long oak wood. Eat a honey cake and you turn into a goat for a while. The maze is real, and sketches stand in for Circe, her lion and some of the pieces.", go: "Play" } };
const BLOCK = /const GODS = \[[\s\S]*?\n  \];/, menu = rd(P + "/index.html"), cards = Function(menu.match(BLOCK)[0] + "return GODS;")();
const show = open.map(g => { const c = cards.find(c => c.id === g.id); if (!c || !SAY[g.id]) stop(g.name + ": no words for its card"); return { href: g.id + "/", name: g.name, art: c.art, ...SAY[g.id] }; });
if (opt.original) show.push({ href: ORIG + "/", name: "The original Persephone", art: ORIG + "/art/clean/persephone.png", badge: "Earlier version", text: "Her garden as it was first finished. On a phone, tilt or drag to steer. On a computer, use the arrow keys.", go: "Play" });
show.push({ href: "../", name: "Goat Tilt", art: "app/goat-tilt.png", badge: "Where it started", text: "The first version, in gray boxes. On a phone, tilt or drag to steer. On a computer, use the arrow keys.", go: "Play" });
const NUM = ["", "One", "Two", "Three", "Four", "Five", "Six"][show.length];
fs.copyFileSync(REPO + "/tools/lists/goat-tilt.png", T + "/goat-tilt.png");
let m = menu.replace(BLOCK, () => `const OPEN = [\n${show.map(c => "    { " + Object.entries(c).map(([k, v]) => `${k}: ${q(v)}`).join(", ") + " }").join(",\n")}\n  ];\n  const COMING = ${JSON.stringify(packs.map(p => [p, rest.filter(g => g.pack === p).map(g => g.name)]))};`);
const a = m.indexOf("  for (const g of GODS) {"), b = m.indexOf("</script>", a), e = m.lastIndexOf("}", b); if (a < 0 || b < 0) stop("the menu page changed");
m = m.slice(0, a) + `  const add = (to, tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; to.append(n); return n; };
  for (const g of OPEN) {
    const c = add(el, "a", "god"); c.href = base + g.href;
    const im = add(c, "img"); im.src = base + g.art; im.alt = "";
    if (g.badge) add(c, "span", "badge", g.badge);
    add(c, "h2", "", g.name); add(c, "p", "", g.text); add(c, "span", "go", g.go);
  }
  const more = add(menu, "section", "coming"); add(more, "h2", "pack", "Coming later"); add(more, "p", "sub", "These realms aren't open yet.");
  const dl = add(more, "dl");
  for (const [pack, names] of COMING) { const row = add(dl, "div"); add(row, "dt", "", pack); add(row, "dd", "", names.join(", ")); }
` + m.slice(e);
m = m.replace("</style>", `a.god{text-decoration:none}
${show.length === 4 ? ".gods{grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr))}" : ""}
.coming{margin-top:30px}.coming .sub{margin:2px 0 12px;text-align:left}
.coming dl{margin:0;display:grid;gap:10px 28px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}
.coming dl div{border-top:1px solid rgba(251,243,220,.25);padding-top:8px}.coming dt{font-weight:700;color:var(--stone)}.coming dd{margin:0;color:var(--muted);font-size:15px}
</style>`).replace("Pick a realm, then pick a maze: easy, medium or hard.", `${NUM} games are open to play.`);
if (/GODS|Coming soon/.test(m)) stop("the old menu is still in the page"); wr(P + "/index.html", m);
// 3. the Menu inside a level, and the last Next link. "../" + ".." + "/" is the site's first page, where Goat Tilt is
const rows = `const GODS = [\n    ${[...open.map(g => { const c = cards.find(c => c.id === g.id), x = (c.art || "").match(/clean\/([\w-]+)\.png$/); return [g.id, g.name, x ? x[1] : ""]; }), ...(opt.original ? [[ORIG, "The original Persephone", "persephone"]] : []), ["..", "Goat Tilt", ""]].map(r => q(r)).join(",\n    ")}\n  ];`;
for (const f of ["nav.js", ...fs.readdirSync(P).filter(d => /^v2[a-z]?$/.test(d)).map(d => d + "/nav.js")]) { const s = rd(`${P}/${f}`); if (!BLOCK.test(s)) stop(f + ": the list of gods"); wr(`${P}/${f}`, s.replace(BLOCK, () => rows)); }
// 3b. Persephone with treats: a goat lost to a pomegranate points the button after a win at Hades. He is closed here, so the button keeps going to the next open level
for (const id of ids) for (const f of fs.readdirSync(`${P}/${id}`).filter(f => /\.(js|html)$/.test(f) && f !== "pictures.js")) {
  const F = `${P}/${id}/${f}`, was0 = rd(F); let x = was0;
  if (!ids.has("hades")) x = x.replace(/\n[^\n]*\$\("nextGod"\)[^\n]*\.href = "\.\.\/hades\/#lost-"[^\n]*/, "");
  if (x !== was0) wr(F, x);
  for (const m of x.matchAll(/["'`(]\.\.\/([a-z][\w-]*)\/(?:index\.html)?["'`#?]/g)) if (!ids.has(m[1]) && was.includes(m[1])) stop(`${id}/${f} links to a closed level: ${m[1]}`);
}
// 3c. "How this level plays" for players (AI wording, from each level's own rules). The team's notes stay in the page and show with ?notes=1 (Kelly, Dec 25: "Yes, hide the notes")
const HOW = {
  persephone: ["One carrot wins one goat, and it follows you for good. Carrots also hide under the walls that slide, and one grows back if you run out.", "Running scares goats, and so does bumping hard into a hedge. They shake, faint or scatter.", "About four goats keep up with you. The rest stop and wait where they are.", "Summer lasts 35 seconds and winter 25, round and round. At every turn, goats outside the pen faint for a moment.", "In winter the mud is ice and the pond freezes, so you can cross it. Be off it before it thaws.", "In summer, bring goats close to Persephone and she makes more of them. If you're short, stand still in the pen with no goats behind you and some come back out, so you can take them to her.", "The Siren sings your goats away and eats them. You can walk past her, but goats can't. If they leave you, step out of her ring and touch them to get them back.", "A goat that eats a pomegranate turns to bones and runs off to Hades. One always does.", "The flower crown brings goats along without carrots for 12 seconds. The narcissus holds the Siren's eye. Demeter's wheat keeps your goats standing at the next turn of the season.", "A shrine sends the goats with you straight to the pen.", "You can hop fences. Goats can't."],
  hades: ["The goats down here are bones. Near Persephone they come back to life for a while, and so do the plants.", "One carrot wins one goat, and it follows you for good. Three carrots hide under each wall that slides.", "Cerberus picks up loose goats one at a time and guards them in his own pen. He never eats them.", "Find the honey cake in Hades' palace and feed it to Cerberus. He falls asleep and your goats come out. When he wakes he starts again, and there's a new cake.", "Walk up to him without the cake and he barks, and the goats near you scatter. You can walk past him, but goats can't.", "Nobody can cross the lakes of souls.", "Running scares goats, and a long herd drops a few on the way.", "A shrine sends the goats with you straight to the pen.", "You can hop fences. Goats can't."],
  [ORIG]: ["Walk up to a goat and it follows you.", "Hold Shift, or push all the way, to run. Running and bumping into hedges scare your goats, and they can faint.", "At every turn of the season, goats outside the pen faint for a few seconds.", "In winter the pond freezes and you can cross it. A goat still on it at the thaw is lost.", "Mud slows everyone down. In winter it turns to ice and speeds everyone up.", "In summer, bring your herd to Persephone and she adds up to four goats to it.", "The Siren sings goats to her and eats them, so keep yours out of her circle.", "A shrine sends the goats with you straight to the pen.", "You can hop fences. Goats can't.", "The little map in the corner shows the whole maze."] };
for (const id of mine) {
  if (!HOW[id]) stop(id + ": no how-to lines"); const F = `${P}/${id}/index.html`; let x = rd(F); const a = x.indexOf("<details>"), u = x.indexOf("<ul>", a), z = x.indexOf("</ul>", u); if (a < 0 || u < 0 || z < 0 || x.indexOf("<details", a + 5) > 0) stop(id + ": the how-to list changed");
  x = x.slice(0, u) + `<ul id="howTo">\n${HOW[id].map(t => "      <li>" + t + "</li>").join("\n")}\n    </ul>\n    <ul id="teamNotes" hidden>` + x.slice(u + 4, z) + "</ul>\n    <script>(() => { const n = window.GNG_PLAYER === false; document.getElementById(n ? \"howTo\" : \"teamNotes\").remove(); if (n) document.getElementById(\"teamNotes\").hidden = false; })();</script>" + x.slice(z + 5);
  x = x.replace("Shift runs, 1 picks the map,", "Shift runs, 1 2 3 picks a map,"); wr(F, x);
}
// 3d. Hades keeps his Next button for Persephone's lost goats; here it shows after every win, like hers
if (ids.has("hades")) { const F = P + "/hades/game.js", x = rd(F), y = x.replace(/(ovIcons\.hidden = true; \$\("ovGoal"\)\.hidden = true; \$\("nextGod"\)\.hidden = )[^;]+;/, "$1false;"); if (x !== y) wr(F, y); }
// 4. the how-to page speaks of what is open
let h = rd(P + "/phone-tv/index.html"); const say = (x, y) => { if (!h.includes(x)) stop("the how-to page changed: " + x); h = h.replace(x, y); };
say("The Greek realms, and every newer one, steer with your thumbs: arrows or a joystick, on the left or the right. The older realms steer when you tilt your phone.", `${open.map(g => g.name).join(" and ")} steer with your thumbs: arrows or a joystick, on the left or the right. ${opt.original ? "The original Persephone and Goat Tilt steer" : "Goat Tilt steers"} when you tilt your phone, or drag on the maze.`);
say("Pick a realm and a map.", "Pick a game and a map."); say("in the realms that tilt.", "in the two that tilt."); say("Pick a realm, tap a map", "Pick a game, tap a map"); say("Each realm saves itself", "Each game on the menu, Goat Tilt aside, saves itself"); wr(P + "/phone-tv/index.html", h);
if (opt.original) pack(P);   // the original's own pictures in one file, like the others
for (const g of open) { const f = `${P}/${g.id}/index.html`, x = rd(f); if (!/<title>[^<]*<\/title>/.test(x)) stop(g.name + ": no title"); wr(f, x.replace(/<title>[^<]*<\/title>/, `<title>Gods N Goats: ${g.name}</title>`)); }   // no build words in a player's tab
const app = () => {   // make-app.mjs copies the repo's app/ in; the Goat Tilt picture goes with it
  const keepApp = REPO + "/app/goat-tilt.png", had = fs.existsSync(keepApp); if (!had) fs.copyFileSync(T + "/goat-tilt.png", keepApp);
  try { return run("node", [HERE + "/make-app.mjs", P]).toString().trim(); } finally { if (!had) fs.rmSync(keepApp); }
};
// 5. only the ground and wall pictures the open levels use, as make-app.mjs lists them for saving on the phone
const swList = () => { const s = rd(P + "/sw.js"); return new Set([...Object.values(JSON.parse(s.match(/const GROUPS = (\{.*?\});/)[1])).flat(), ...JSON.parse(s.match(/const SHELL = (\[.*?\]);/)[1])]); };
if (opt.original) app(); const used = swList(); let cut = 0; for (const f of files(P)) if (/^v2[a-z]?\/terrain\/art\//.test(f) && !used.has(f)) { fs.rmSync(`${P}/${f}`); cut++; }
for (const d of fs.readdirSync(P).filter(d => /^v2[a-z]?$/.test(d))) if (fs.existsSync(`${P}/${d}/packs.js`) && !open.some(g => rd(`${P}/${g.id}/index.html`).includes("/packs.js"))) fs.rmSync(`${P}/${d}/packs.js`);
// 6. a page at every address that opens a level on the live site today, and 404.html for every other missing address. Without a 404.html, Cloudflare Pages
//    answers a missing address with the site's first page (developers.cloudflare.com/pages/configuration/serving-pages/, read Dec 29), and Goat Tilt would open broken there.
//    The pages at the old addresses matter too: Cloudflare may keep an earlier upload's files for up to a week, so an address left empty could still show the old level.
const closed = name => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Gods N Goats: ${name ? name + " isn't open" : "nothing here"}</title>
<link rel="icon" type="image/png" sizes="32x32" href="/play/terrain/art/brand/favicon-32.png">
<link rel="stylesheet" href="/play/app/fonts/fonts.css">
<style>
:root{color-scheme:dark}*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 0,#3d6a2c 0,#2c5424 45%,#23401c 100%) fixed;color:#fbf3dc;font:17px/1.5 Inter,system-ui,sans-serif;padding:24px;text-align:center}
img{display:block;width:min(240px,60vw);height:auto;margin:0 auto 10px}h1{font:400 30px/1.15 Marcellus,Georgia,serif;margin:0 0 8px}p{margin:0 auto 18px;max-width:34ch}
nav{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}a{display:inline-block;padding:12px 24px;border:3px solid #0b0805;border-radius:999px;background:#f2c230;color:#1d1b18;font-weight:700;text-decoration:none}a:focus-visible{outline:3px solid #fff;outline-offset:3px}
</style>
</head>
<body>
<main>
<img src="/play/terrain/art/brand/logo.png" alt="Gods N Goats" width="676" height="485">
<h1>${name ? name + "'s realm isn't open right now" : "There's nothing at this address"}</h1>
<p>These ${NUM.toLowerCase()} are open to play:</p>
<nav>${show.map(c => `<a href="${c.href === "../" ? "/" : "/play/" + c.href}">${c.name}</a>`).join("")}</nav>
</main>
</body>
</html>
`;
const live = Function(rd(LIVE + "/play/index.html").match(BLOCK)[0] + "return GODS;")();
for (const d of was) { if (fs.existsSync(`${P}/${d}`)) stop(d + " is still in the upload"); wr(`${P}/${d}/index.html`, closed((live.find(c => c.id === d) || stop(d + ": no name")).name)); }
if (!ids.has("circe")) wr(P + "/circe/index.html", closed("Circe"));   // she was going to be open for a while on Dec 29, and may have been linked
wr(OUT + "/404.html", closed(""));
// 6b. the friends' downloads, at /friends/ (tools/lock/). The page is here; the games are not: make-lock.mjs makes the private folder where Kelly sets the password, and
//     that puts the locked games into this upload's zip. Until then the page says the downloads aren't here yet. Nothing links to it, and sw.js never sees it (it only looks after /play/)
const ASK = opt.ask || ""; if (ASK && !/^https:\/\/[\w.-]+\/[\w./-]*$/.test(ASK)) stop("--ask wants a plain https address");
fs.mkdirSync(OUT + "/friends"); for (const f of ["lock.js", "friends.js"]) fs.copyFileSync(`${HERE}/lock/${f}`, `${OUT}/friends/${f}`);
{ const s = rd(HERE + "/lock/friends.html"); if (!s.includes("<!--ASK-->")) stop("the friends' page: no place for the way to ask"); wr(OUT + "/friends/index.html", s.replace("<!--ASK-->", ASK ? `<p>No password? <a href="${ASK}" rel="noreferrer">Ask Kelly for it</a>.</p>` : "<!-- WAITS: the address for people who ask for the password (make-live.mjs --ask) -->\n<p>No password? Ask Kelly for it.</p>")); }
wr(OUT + "/_headers", "/friends/*\n  X-Robots-Tag: noindex, nofollow, noarchive\n  Cache-Control: no-store\n  X-Frame-Options: DENY\n  Referrer-Policy: no-referrer\n");   // Cloudflare reads _headers and doesn't serve it
// 7. the home screen layer again (it lists every file), and the zip
fs.copyFileSync(T + "/goat-tilt.png", P + "/app/goat-tilt.png");
console.log(app());
const all = files(OUT); if (all.length > 950) stop(all.length + " files");
if (all.some(f => /\.(zip|apk|ipa|aab)$/i.test(f))) stop("an unlocked download is in the upload");
if (all.some(f => /levels\.js$/.test(f) && f.startsWith("play/") && !mine.has(f.split("/")[1]))) stop("a closed level is in the upload");
console.log(run("bash", [HERE + "/make-zip.sh", OUT, ZIP]).toString().trim());
fs.renameSync(T + "/levels.json", path.join(path.dirname(ZIP), "levels.json")); fs.rmSync(T, { recursive: true });
console.log(`files: ${all.length}; open: ${show.map(c => c.name).join(", ")}; ${was.length} old addresses answered; ${cut} unused ground pictures left out; ${rest.length} gods named as coming later; ${ASK ? "the way to ask for the password is in" : "WAITS: the address for asking for the password"}`);
