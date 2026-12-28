#!/bin/bash
# Builds the two-screen browser page: the maze on a computer or TV, the phone as the joystick.   pair/make.sh <out> [level source]
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(dirname "$HERE")"; OUT="$1"; SRC="${2:-$REPO}"
"$REPO/iphone/get-level.sh" "$OUT" "$SRC"
cp "$HERE/index.html" "$HERE/pair.js" "$HERE/pair.css" "$OUT/"; cp "$REPO/iphone/App/bridge.js" "$OUT/bridge.js"; rm -f "$OUT/VERSION.txt"
# this page has Persephone only, so the hidden god menu asks for no pictures
sed -i.bak 's/if (pic) {/if (false) {/' "$OUT/nav.js"; rm -f "$OUT/nav.js.bak"
# the bridge must run before the level's own scripts
node -e '
const fs=require("fs"),f=process.argv[1]+"/persephone/index.html";let s=fs.readFileSync(f,"utf8");
if(!s.includes("<head>"))throw Error("no head");
s=s.replace("<head>","<head>\n<script src=\"../bridge.js\"></script>").replace(/<link rel="(manifest|apple-touch-startup-image)"[^>]*>\n?/g,"").replace(/<meta property="og:image[^>]*>\n?/g,"");
fs.writeFileSync(f,s)' "$OUT"
echo "Page: $(find "$OUT" -type f | wc -l | tr -d ' ') files, $(du -sh "$OUT" | cut -f1)"
