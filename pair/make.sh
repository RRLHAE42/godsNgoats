#!/bin/bash
# Builds the two-screen browser page as ONE page (no frames, no reloads): the level's own page plus the link between screens.
#   pair/make.sh <out> [folder with persephone/, terrain/ and nav.js]
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(dirname "$HERE")"; OUT="$1"; SRC="${2:-$REPO}"; W="$(mktemp -d)"
rm -rf "$OUT"; mkdir -p "$OUT/app"
cp -R "$SRC/persephone/." "$SRC/terrain" "$SRC/nav.js" "$OUT/"; cp -R "$REPO/app/fonts" "$OUT/app/fonts"
# notes in the code name people; this page's copy doesn't (the same swap everywhere, so the level's own note filter still matches)
find "$OUT" -type f \( -name '*.js' -o -name '*.html' -o -name '*.css' -o -name '*.svg' \) -print0 | while IFS= read -r -d '' f; do sed -e 's/[K]elly/the designer/g' "$f" > "$W/one" && cat "$W/one" > "$f"; done
find "$OUT" -name '*.md' -delete
cp "$HERE/pair.js" "$HERE/pair.css" "$REPO/iphone/App/bridge.js" "$OUT/"
node - "$OUT" "$HERE/ui.html" <<'N'
const fs = require("fs"), path = require("path"), [, , out, ui] = process.argv, rd = f => fs.readFileSync(path.join(out, f), "utf8"), wr = (f, s) => fs.writeFileSync(path.join(out, f), s);
// the level's files sit at the top now, so "../terrain/" is "terrain/"
for (const f of fs.readdirSync(out).filter(f => /\.(js|html|css)$/.test(f) && !/^(pair|bridge)\./.test(f)).concat("terrain/terrain.js")) wr(f, rd(f).replace(/\.\.\/(terrain|app|nav\.js)/g, "$1"));
if (fs.existsSync(path.join(out, "game.js"))) wr("game.js", rd("game.js").replace(/ Tilt is in the Menu\./g, ""));   // tilt can't work in this page (bridge.js hides the choice)
wr("nav.js", rd("nav.js").replace("if (pic) {", "if (false) {"));   // only Persephone is here, so the hidden god menu asks for no pictures
let s = rd("index.html").replace(/ Tilt is in the Menu\./g, "");
s = s.replace(/<title>[^<]*<\/title>/, "<title>Gods N Goats: phone joystick</title>")
  .replace(/<meta name="claude:search"[^>]*>/, '<meta name="claude:search" content="A two-screen test of one level of Gods N Goats, a cartoon maze game about herding fainting goats through the garden of Persephone. Open the page on a computer or TV and it shows the maze; open the same page on a phone and the whole phone becomes the joystick. It also plays on one screen. Similar to a console party game that uses phones as controllers.">')
  .replace(/<link rel="(?:manifest|apple-touch-startup-image|icon|apple-touch-icon)"[^>]*>\n?/g, "").replace(/<meta (?:property="og:|name="twitter:|name="(?:apple-)?mobile-web-app)[^>]*>\n?/g, "")
  .replace(/<link rel="preconnect" href="https:\/\/fonts[^>]*>\n?/g, "").replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link href="app/fonts/fonts.css" rel="stylesheet">')
  .replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1">')   // no viewport-fit=cover: the Claude app would draw its top bar over the page
  .replace("<head>", '<head>\n<script src="bridge.js"></script>').replace("</head>", '<link rel="stylesheet" href="pair.css">\n</head>');
const at = s.indexOf("<body"), head = s.slice(0, at); let body = s.slice(at), n = 0;
body = body.replace(/<script src="([^"]+)"[^>]*><\/script>/g, (m, f) => { n++; return `<script type="text/plain" data-level-script="${f}"></script>`; });   // the maze's scripts start only on the screen that shows it
if (!n) throw Error("no level scripts found");
s = head + body.replace("</body>", fs.readFileSync(ui, "utf8") + '<script src="pair.js"></script>\n</body>');
if (/googleapis/.test(s)) throw Error('still loads Google Fonts');
if (/src="\.\.\/|href="\.\.\//.test(s)) console.log("note: some links still point above the page");
wr("index.html", s);
N
rm -f "$OUT/VERSION.txt"; rm -rf "$W"
echo "Page: $(find "$OUT" -type f | wc -l | tr -d ' ') files, $(du -sh "$OUT" | cut -f1)"
