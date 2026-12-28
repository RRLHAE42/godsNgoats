#!/bin/bash
# Builds the upload folder and zip for the version 4 web preview (Dec 28): the live site as it is, with only Persephone and
# Hades swapped for their version 2 mazes and the thumb controls (v2/pad.js). Kelly picked these two ("Yes, those two").
#   tools/make-v4-site.sh <the live site's folder (index.html, play/ ...)> <new folder to fill> <out.zip>
# What it does, on a copy; neither the live folder nor the repo's levels are changed:
#   - play/persephone/ and play/hades/ keep their addresses, so the menu and every link still work; their old files go
#   - they bring their own newer terrain.js and nav.js in play/v2/, so the other levels keep the live ones, rule for rule
#   - the other levels get one thing: the working notes hidden (Kelly said yes to that, Dec 25: "hide our working notes on the
#     level pages in the next upload"); ?notes=1 still shows them
#   - tools/make-app.mjs runs last (home screen and full-screen layer), then tools/make-zip.sh
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"; LIVE="$1"; OUT="$2"; ZIP="$3"
[ -f "$LIVE/play/nav.js" ] || { echo "Give the live site's folder"; exit 1; }
[ ! -e "$OUT" ] || { echo "$OUT is already there; pick a new name"; exit 1; }
mkdir -p "$OUT"; cp -R "$LIVE/." "$OUT/"; P="$OUT/play"
rm -rf "$P/persephone" "$P/hades"; cp -R "$HERE/persephone" "$P/persephone"; cp -R "$HERE/hades-v2" "$P/hades"
mkdir -p "$P/v2"; cp "$HERE/v2/engine.js" "$HERE/v2/pad.js" "$P/v2/"; cp "$HERE/terrain/terrain.js" "$P/v2/terrain.js"
node - "$HERE" "$P" <<'JS'
const fs = require("fs"), [, , repo, P] = process.argv, rd = f => fs.readFileSync(f, "utf8"), stop = m => { console.error("STOPPED: " + m); process.exit(1); };
const swap = (s, a, b, what) => { if (!s.includes(a)) stop(what); return s.split(a).join(b); };
for (const g of ["persephone", "hades"]) {
  const f = `${P}/${g}/index.html`; let s = rd(f);
  s = swap(s, 'src="../nav.js"', 'src="../v2/nav.js"', g + ": nav.js"); s = swap(s, 'src="../terrain/terrain.js"', 'src="../v2/terrain.js"', g + ": terrain.js");
  s = s.replace(/(<title>Gods N Goats: \w+) level, version 2(<\/title>)/, "$1$2").replace('href="../pan-v2/"', 'href="../pan/"');
  if (/-v2\//.test(s)) stop(g + ": a link to a version 2 folder is left");
  fs.writeFileSync(f, s);
}
// the two levels' Menu: the newer nav.js, listing the gods the live Menu lists
const live = rd(P + "/nav.js"), repoNav = rd(repo + "/nav.js"), gods = /const GODS = \[[\s\S]*?\n  \];/;
let nav = repoNav.replace(gods, () => live.match(gods)[0]); nav = swap(nav, 'const MENU = "../gods/";', 'const MENU = "../";', "nav.js: MENU");
fs.writeFileSync(P + "/v2/nav.js", nav);
// the other levels: the live nav.js with the notes hidden, the block word for word from the repo's nav.js
const i = repoNav.indexOf("// Player mode (Dec 26)"), end = "\n})();\n", j = repoNav.indexOf(end, i); if (i < 0 || j < 0) stop("nav.js: the notes block");
if (!live.includes("GNG_PLAYER")) fs.writeFileSync(P + "/nav.js", repoNav.slice(i, j + end.length) + "\n" + live);
// pictures the two levels use from the shared ground set
for (const f of fs.readdirSync(repo + "/terrain/art")) if (f.endsWith(".png") && !fs.existsSync(`${P}/terrain/art/${f}`)) console.log("note: not in the live ground set: " + f);
JS
find "$P/persephone" "$P/hades" -name '*.md' -delete
node "$HERE/tools/make-app.mjs" "$P"
bash "$HERE/tools/make-zip.sh" "$OUT" "$ZIP"
