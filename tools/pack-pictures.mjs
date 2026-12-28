// Puts each level's own pictures into one file (Dec 28). Cloudflare takes 1,000 files by drag and drop, and the levels alone hold more pictures than that.
//   node tools/pack-pictures.mjs <the play folder of an upload copy>          pack; run it before tools/make-app.mjs
//   import { unpack } from "./pack-pictures.mjs"; unpack(levelFolder)         put the pictures back as files (tools/same-levels.mjs does, on a copy)
// Left as files: the ground, kit and brand pictures that levels share, and each god's picture that the menus show.
// Every picture goes in byte for byte and is read back and compared before its file is removed.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const rd = f => fs.readFileSync(f, "utf8"), TYPE = { ".png": "image/png", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".webp": "image/webp" };
const files = d => fs.readdirSync(d, { withFileTypes: true, recursive: true }).filter(e => e.isFile()).map(e => path.relative(d, path.join(e.parentPath, e.name)).split(path.sep).join("/")).sort();
const read = f => { const s = rd(f), a = s.indexOf("GNG_PICS("); return JSON.parse(s.slice(a + 9, s.lastIndexOf(")"))); };
export function unpack(dir) {
  const f = path.join(dir, "pictures.js"); if (!fs.existsSync(f)) return 0; const o = read(f);
  for (const [k, v] of Object.entries(o)) { const to = path.join(dir, k); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, Buffer.from(v.slice(v.indexOf(",") + 1), "base64")); }
  fs.rmSync(f); return Object.keys(o).length;
}
const HEAD = `<script>document.documentElement.classList.add("getting")</script>\n<style>html.getting .levels{opacity:.45;pointer-events:none}html.getting .pick::after{content:" Loading the maze\\2026"}</style>\n`;
export function pack(PLAY) {
  const keep = new Set(); for (const f of ["index.html", "nav.js"]) for (const m of rd(path.join(PLAY, f)).matchAll(/"([\w-]+\/art\/[^"]+\.(?:png|svg))"/g)) keep.add(m[1]);
  for (const m of rd(path.join(PLAY, "nav.js")).matchAll(/\["(\w+)", "[^"]*", "([\w-]+)"/g)) keep.add(`${m[1]}/art/clean/${m[2]}.png`);
  let packs = 0, pics = 0;
  for (const l of fs.readdirSync(PLAY)) {
    const dir = path.join(PLAY, l), page = path.join(dir, "index.html"); if (!fs.existsSync(path.join(dir, "levels.js")) || !fs.existsSync(path.join(dir, "art"))) continue;
    const mine = files(dir).filter(f => f.startsWith("art/") && TYPE[path.extname(f)] && !keep.has(l + "/" + f)); if (mine.length < 3) continue;
    const o = Object.fromEntries(mine.map(f => [f, `data:${TYPE[path.extname(f)]};base64,` + fs.readFileSync(path.join(dir, f)).toString("base64")]));
    fs.writeFileSync(path.join(dir, "pictures.js"), "GNG_PICS({\n" + Object.entries(o).map(([k, v]) => JSON.stringify(k) + ":" + JSON.stringify(v)).join(",\n") + "\n});\n");
    const back = read(path.join(dir, "pictures.js")); for (const f of mine) if (!Buffer.from(back[f].slice(back[f].indexOf(",") + 1), "base64").equals(fs.readFileSync(path.join(dir, f)))) throw new Error(`${l}/${f} came back different`);
    let s = rd(page); const first = s.search(/<script src="(?!\.\.\/app\/)/); if (first < 0 || !s.includes("</head>")) throw new Error(l + ": no place for the pictures");
    s = s.slice(0, first) + `<script src="../app/pics.js"></script>\n<script src="pictures.js" onerror="GNG_PICS.missing()"></script>\n` + s.slice(first);
    s = s.replace(/(<img\b[^>]*?)\ssrc="(art\/[^"]+)"/g, (m, a, p) => o[p] ? `${a} data-pic="${p}"` : m).replace("</head>", HEAD + "</head>");
    fs.writeFileSync(page, s); for (const f of mine) fs.rmSync(path.join(dir, f)); packs++; pics += mine.length;
  }
  for (const d of fs.readdirSync(PLAY, { recursive: true, withFileTypes: true }).filter(e => e.isDirectory()).map(e => path.join(e.parentPath, e.name)).sort((a, b) => b.length - a.length)) if (!fs.readdirSync(d).length) fs.rmdirSync(d);
  return { packs, pics };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(pack(path.resolve(process.argv[2])));
