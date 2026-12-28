#!/bin/bash
# Copies the newest Persephone into the app (iphone/Game), the way the website's upload folder is made.
# Run from anywhere, with node installed:  iphone/get-level.sh [folder to fill] [folder that holds persephone/, terrain/ and nav.js]
# No level file is changed.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(dirname "$HERE")"; OUT="${1:-$HERE/Game}"; SRC="${2:-$REPO}"
LEVEL=persephone
WORK="$(mktemp -d)"; PLAY="$WORK/play"; mkdir -p "$PLAY"
cp -R "$SRC/$LEVEL" "$SRC/terrain" "$SRC/nav.js" "$PLAY/"
cp "$REPO/gods/index.html" "$PLAY/index.html"
# the full-screen look and the local fonts come from the same script as the website (tools/make-app.mjs)
node "$REPO/tools/make-app.mjs" "$PLAY" > "$WORK/log.txt" 2>&1 || true
grep -q "GNG_full" "$PLAY/$LEVEL/game.js" || { echo "STOPPED: tools/make-app.mjs did not finish:"; cat "$WORK/log.txt"; exit 1; }
rm -rf "$OUT"; mkdir -p "$OUT/app/fonts" "$OUT/terrain"
cp -R "$PLAY/$LEVEL" "$OUT/$LEVEL"
cp -R "$PLAY/terrain/terrain.js" "$PLAY/terrain/art" "$OUT/terrain/"
cp "$PLAY/nav.js" "$OUT/"; cp "$PLAY/app/app.js" "$PLAY/app/app.css" "$OUT/app/"; cp "$PLAY/app/fonts/"* "$OUT/app/fonts/"
# notes in the code name people; the app's copy doesn't (the same swap everywhere, so the level's own note filter still matches)
find "$OUT" -type f \( -name '*.js' -o -name '*.html' -o -name '*.css' -o -name '*.svg' \) -print0 | while IFS= read -r -d '' f; do
  sed -e 's/[K]elly/the designer/g' "$f" > "$WORK/one" && cat "$WORK/one" > "$f"; done
rm -f "$OUT/terrain/art/brand/og-image.png"; find "$OUT" -name "*.md" -delete
[ -f "$OUT/$LEVEL/index.html" ] && [ -f "$OUT/app/fonts/fonts.css" ]
( cd "$REPO" && git log -1 --format='Persephone from commit %h, %ad' --date=short -- "$LEVEL" terrain nav.js 2>/dev/null || true ) > "$OUT/VERSION.txt"
echo "Copied: $(find "$OUT" -type f | wc -l | tr -d ' ') files, $(du -sh "$OUT" | cut -f1). $(cat "$OUT/VERSION.txt")"
