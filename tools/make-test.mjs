// Kelly's own test copy (Dec 29): Persephone, Hades and Hera, each on Easy, Medium and Hard, each with battle mode, behind one simple menu.
// Kelly (Dec 29, 3:57 PM, by voice): "Make Persephone, Hades, and Hera all playable, including battle mode. Um, on web and on app. For me to test".
//   node tools/make-test.mjs <list.json> <new folder> [--cloudflare 1] [--zip <new zip>] [--draft 1]
// Not the live site (that is make-live.mjs). Every piece is a finished "for-web" copy from its own thread, laid in its own folder with its own ground, so none can upset another.
// The list: { "pieces": [{ "key": "persephone", "god": "Persephone", "kind": "level" | "battle", "from": "<folder>", "page": "persephone/index.html", "art": "<picture in the piece>" }] }
// A piece with no "from" shows as still being made. Without --draft the build stops while any piece is missing, or when a level doesn't open all three maps.
// --cloudflare puts battle mode's mailbox (_worker.js, _routes.json) in the top folder, so a second phone can be the controller by QR code. A private page can't run it, and battle mode then hides that choice.
// Only links change in a piece: its Menu, its Next button, and a way back to the menu from battle mode. Links name index.html, so the same folder works as a private page and on Cloudflare.
import fs from "node:fs"; import path from "node:path"; import { execFileSync as run } from "node:child_process"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), opt = {}, pos = []; for (let i = 0; i < args.length; i++) if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[++i]; else pos.push(args[i]);
const [LIST, OUT] = pos, stop = m => { console.error("STOPPED: " + m); process.exit(1); }; if (!OUT) stop("give the list and a new folder"); if (fs.existsSync(OUT) || opt.zip && fs.existsSync(opt.zip)) stop("the folder or the zip is already there");
const rd = f => fs.readFileSync(f, "utf8"), q = JSON.stringify, wr = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); }, esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const files = d => fs.readdirSync(d, { withFileTypes: true, recursive: true }).filter(e => e.isFile()).map(e => path.relative(d, path.join(e.parentPath, e.name)).split(path.sep).join("/")).sort();
const { pieces, says = {} } = JSON.parse(rd(LIST)), have = pieces.filter(p => p.from), missing = pieces.filter(p => !p.from); if (missing.length && !opt.draft) stop("still missing: " + missing.map(p => p.key).join(", "));
const word = p => p.kind === "battle" ? `${p.god} battle` : p.god, levels = have.filter(p => p.kind === "level"), notes = [];
const one = (s, a, b, what) => { const n = s.split(a).length - 1; if (n !== 1) stop(`${what}: found ${n} times: ${a.slice(0, 80)}`); return s.replace(a, () => b); };
let mailbox = null;
for (const p of have) {
  const to = `${OUT}/${p.key}`, page = `${to}/${p.page}`; fs.cpSync(p.from, to, { recursive: true }); if (!fs.existsSync(page)) stop(`${p.key}: no ${p.page} in ${p.from}`);
  if (p.page !== "index.html") fs.rmSync(to + "/index.html", { force: true });   // the piece's own little front page
  for (const f of files(to)) if (/\.(md|cjs|py)$/.test(f)) fs.rmSync(`${to}/${f}`);
  if (fs.existsSync(to + "/_worker.js")) { const w = rd(to + "/_worker.js"); if (mailbox && mailbox !== w) stop(p.key + ": its mailbox differs from the other battle's"); mailbox = w; } for (const f of ["_worker.js", "_routes.json", "_headers", "_redirects"]) fs.rmSync(`${to}/${f}`, { force: true });
  const up = "../".repeat(p.page.split("/").length); let s = rd(page);
  if (p.kind === "level") {
    const maps = [...s.matchAll(/data-level="(\d)"/g)].length; if (maps !== 3) opt.draft ? notes.push(`${p.key} opens ${maps} of 3 maps`) : stop(`${p.key} opens ${maps} of 3 maps`);
    const dir = path.dirname(page), nav = `${to}/nav.js`, own = p.page.split("/")[0], next = levels[levels.indexOf(p) + 1];
    let n = rd(nav).replace(/const GODS = \[\[[\s\S]*?\]\];[^\n]*/, () => `const GODS = ${q(have.map(x => [x === p ? own : x.key, word(x), "", 0]))}, GO = ${q(Object.fromEntries(have.map(x => [word(x), `${up}${x.key}/${x.page}`])))}, PIC = ${q(Object.fromEntries(have.filter(x => x.art).map(x => [word(x), `${up}${x.key}/${x.art}`])))};   // the test copy's pieces`);
    if (!n.includes("the test copy's pieces")) stop(p.key + ": the Menu's list"); n = one(n, 'const MENU = "../index.html";', `const MENU = "${up}index.html";`, p.key); n = one(n, 'link("../" + id + "/index.html", "g")', 'link(GO[name], "g")', p.key);
    n = one(n, 'if (pic) { const im = make("img"); im.src = "../" + id + "/art/clean/" + pic + ".png";', 'if (PIC[name]) { const im = make("img"); im.src = PIC[name];', p.key); wr(nav, n);
    if (!/id="nextGod" href="[^"]*" hidden>[^<]*</.test(s)) stop(p.key + ": the Next button"); s = s.replace(/id="nextGod" href="[^"]*" hidden>[^<]*</, next ? `id="nextGod" href="${up}${next.key}/${next.page}" hidden>Next: ${next.god}<` : `id="nextGod" href="${up}index.html" hidden>Main menu<`);
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".js"))) { const g = rd(`${dir}/${f}`), t = g.replace(/(ovIcons\.hidden = true; \$\("ovGoal"\)\.hidden = true; \$\("nextGod"\)\.hidden = )[^;]+;/, "$1false;"); if (t !== g) { wr(`${dir}/${f}`, t); p.nextShown = true; } } if (!p.nextShown) notes.push(p.key + ": the Next button stays as the level has it");
  } else if (!/data-test-menu/.test(s)) s = one(s, "</header>", `<a data-test-menu href="${up}index.html" style="margin-left:auto;display:inline-flex;align-items:center;min-height:44px;padding:6px 18px;border:3px solid #0b0805;border-radius:999px;background:#f2c230;color:#1d1b18;font:700 16px Inter,system-ui,sans-serif;text-decoration:none">Main menu</a></header>`, p.key + ": the battle page's top");
  s = s.replace(/<head>/, '<head>\n<meta name="robots" content="noindex">'); wr(page, s);
}
// the menu
const brand = have.map(p => `${p.key}/terrain/art/brand`).find(d => fs.existsSync(`${OUT}/${d}/logo-small.png`)); if (!brand) stop("no logo in any piece"); const gods = [...new Set(pieces.map(p => p.god))];
const card = g => { const l = pieces.find(p => p.god === g && p.kind === "level"), b = pieces.find(p => p.god === g && p.kind === "battle"), pic = [l, b].find(p => p && p.from && p.art && fs.existsSync(`${OUT}/${p.key}/${p.art}`));
  const go = (p, t) => p && p.from ? `<a class="go${p.kind === "battle" ? " two" : ""}" href="${p.key}/${p.page}">${t}</a>` : `<span class="go wait">${t}: still being made</span>`;
  return `<section class="god">${pic ? `<img src="${pic.key}/${pic.art}" alt="">` : '<div class="blank"></div>'}<h2>${esc(g)}</h2><p>${esc(says[g] || "")}</p>${go(l, "Play")}${go(b, "Battle mode")}</section>`; };
wr(OUT + "/index.html", `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Gods N Goats: test copy</title>
<meta name="claude:search" content="A private, playable test copy of a cartoon maze game about a shepherd and fainting goats in Greek myth worlds. A menu with ${gods.length} gods, each with an easy, medium and hard maze and a battle mode against a friend or the computer, on a green ground with cream cards.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<link rel="icon" type="image/png" sizes="32x32" href="${brand}/favicon-32.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Marcellus&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light;background:#23401c}*{box-sizing:border-box}
body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 50% 0,#3d6a2c 0,#2c5424 45%,#23401c 100%) fixed;color:#fbf3dc;font:17px/1.45 Inter,system-ui,sans-serif;padding:20px max(3vw,14px) 36px}
main{max-width:1040px;margin:0 auto}header{text-align:center;margin:0 0 20px}header img{display:block;height:clamp(96px,22vw,170px);width:auto;margin:0 auto 8px}h1{font:400 clamp(26px,5vw,36px)/1.1 Marcellus,Georgia,serif;margin:0 0 6px}header p{margin:0 auto;max-width:46ch}
.gods{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:16px}.god{display:flex;flex-direction:column;background:#fbf6e6;color:#1d1b18;border:4px solid #0b0805;border-radius:20px;padding:16px}
.god>img,.blank{height:210px;width:100%;object-fit:contain;background:#efe6c4;border-radius:12px}h2{font:400 28px/1.1 Marcellus,Georgia,serif;margin:12px 0 4px}.god p{margin:0 0 14px;flex:1}
.go{display:flex;align-items:center;justify-content:center;min-height:50px;margin-top:10px;padding:8px 18px;border:3px solid #0b0805;border-radius:999px;background:#2c5424;color:#fff;font-weight:700;text-align:center;text-decoration:none}.two{background:#f2c230;color:#1d1b18}.wait{background:none;border-style:dashed;color:#5b5140;font-weight:600}a:focus-visible{outline:3px solid #fff;outline-offset:3px}.god a:focus-visible{outline-color:#7a3b00}
</style>
</head>
<body>
<main>
<header><img src="${brand}/${fs.existsSync(`${OUT}/${brand}/logo.png`) ? "logo.png" : "logo-small.png"}" alt="Gods N Goats"><h1>Pick a god</h1><p>Play goes to that god's maze: Easy, Medium or Hard. In battle mode you play a friend or the computer.</p></header>
<div class="gods">
${gods.map(card).join("\n")}
</div>
</main>
</body>
</html>
`);
wr(OUT + "/_headers", "/*\n  X-Robots-Tag: noindex, nofollow\n");
if (opt.cloudflare) { if (!mailbox) stop("no battle copy has the phone mailbox"); wr(OUT + "/_worker.js", mailbox); wr(OUT + "/_routes.json", JSON.stringify({ version: 1, include: have.filter(p => p.kind === "battle").map(p => `/${p.key}/${path.posix.dirname(p.page)}/api/*`), exclude: [] })); }
// every link and picture the pages name is in the folder
const all = files(OUT), set = new Set(all), lost = new Set(); for (const f of all.filter(f => f.endsWith(".html"))) for (const m of rd(`${OUT}/${f}`).matchAll(/(?:src|href)="([^"?#:]+)"/g)) { const t = path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1])); if (!set.has(t)) lost.add(`${f} -> ${m[1]}`); } if (lost.size) (opt.draft ? x => notes.push(x) : stop)("missing: " + [...lost].join(", "));
const big = all.filter(f => fs.statSync(`${OUT}/${f}`).size > 24 * 1048576); if (all.length > 950 || big.length) stop(`${all.length} files; too big: ${big.join(", ")}`);
if (opt.zip) { run("zip", ["-qrD", path.resolve(opt.zip), "."], { cwd: OUT }); const l = run("unzip", ["-Z1", opt.zip]).toString().trim().split("\n"); if (!l.includes("index.html") || l.length !== all.length) stop("the zip doesn't match the folder"); }
console.log(`files: ${all.length}; in: ${have.map(p => p.key).join(", ")}${missing.length ? "; still to come: " + missing.map(p => p.key).join(", ") : ""}${notes.length ? "\nnotes: " + notes.join("; ") : ""}`);
