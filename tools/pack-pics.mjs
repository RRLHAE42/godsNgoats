// A private page holds 512 files at most, and a big test copy has more. This packs the smallest pictures of the named pieces into one pics.js per piece.
//   node tools/pack-pics.mjs <test copy folder, changed in place> <piece,piece> <files those pieces may keep>
// Pages load pics.js first: a picture the game's code asks for by its usual address then comes out of the pack. Pictures named in a page or a style sheet stay files.
import fs from "node:fs"; import path from "node:path";
const [, , OUT, LIST, KEEP] = process.argv, stop = m => { console.error("STOPPED: " + m); process.exit(1); }; if (!KEEP) stop("give the folder, the pieces and a number");
const files = d => fs.readdirSync(d, { withFileTypes: true, recursive: true }).filter(e => e.isFile()).map(e => path.relative(d, path.join(e.parentPath, e.name)).split(path.sep).join("/")).sort(), pieces = LIST.split(",");
const all = pieces.flatMap(p => files(`${OUT}/${p}`).map(f => ({ p, f, size: fs.statSync(`${OUT}/${p}/${f}`).size }))), kind = { png: "image/png", jpg: "image/jpeg", svg: "image/svg+xml" };
const named = new Set(); for (const f of files(OUT).filter(f => /\.(html|css)$/.test(f))) for (const m of fs.readFileSync(`${OUT}/${f}`, "utf8").matchAll(/(?:src|href)="([^"?#:]+)"|url\(["']?([^"')?#:]+)/g)) named.add(path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1] || m[2])));
for (const f of files(OUT).filter(f => f.endsWith("/nav.js"))) for (const m of fs.readFileSync(`${OUT}/${f}`, "utf8").matchAll(/"(?:\.\.\/)+([^"]+\.png)"/g)) named.add(m[1]);   // the Menu shows the other pieces' pictures
const pics = all.filter(x => kind[x.f.split(".").pop()] && !named.has(`${x.p}/${x.f}`)).sort((a, b) => a.size - b.size), n = all.length + pieces.length - KEEP; if (n > pics.length) stop("not enough pictures to pack"); const take = pics.slice(0, Math.max(0, n));
for (const p of pieces) {
  const mine = take.filter(x => x.p === p), data = {}; for (const x of mine) { data[x.f] = `data:${kind[x.f.split(".").pop()]};base64,` + fs.readFileSync(`${OUT}/${p}/${x.f}`).toString("base64"); fs.rmSync(`${OUT}/${p}/${x.f}`); }
  fs.writeFileSync(`${OUT}/${p}/pics.js`, `// ${mine.length} small pictures in one file, for the private page only (tools/pack-pics.mjs)
(() => { const P = ${JSON.stringify(data)}, base = new URL(".", document.currentScript.src).href, D = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
  Object.defineProperty(HTMLImageElement.prototype, "src", { configurable: true, enumerable: true, get() { return D.get.call(this); }, set(v) { const u = new URL(v, document.baseURI).href.replace(/[?#].*$/, ""); D.set.call(this, u.startsWith(base) && P[u.slice(base.length)] || v); } }); })();
`);
  for (const f of files(`${OUT}/${p}`).filter(f => f.endsWith(".html"))) { const h = `${OUT}/${p}/${f}`, s = fs.readFileSync(h, "utf8"); if (!s.includes("<head>")) stop("no head in " + f); fs.writeFileSync(h, s.replace("<head>", () => `<head>\n<script src="${"../".repeat(f.split("/").length - 1)}pics.js"></script>`)); }
  console.log(p, mine.length, "packed,", (fs.statSync(`${OUT}/${p}/pics.js`).size / 1048576).toFixed(1), "MB; files left", files(`${OUT}/${p}`).length);
}
console.log("files in all:", files(OUT).length);
