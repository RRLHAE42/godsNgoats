#!/bin/bash
# Fills the app with the levels listed in gods.txt (iphone/Game). No level file is changed; only the app's copy is.
#   iphone/get-levels.sh [folder to fill] [list, if not gods.txt]
# Levels with the same terrain sit side by side and share it; a level with another terrain gets a folder of its own, so one
# level can move ahead without touching another.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(dirname "$HERE")"; OUT="${1:-$HERE/Game}"; LIST="${2:-$HERE/gods.txt}"
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT
rm -rf "$OUT"; mkdir -p "$OUT/fonts"; cp "$REPO/app/fonts/"* "$OUT/fonts/"
trim() { local s="$1"; s="${s#"${s%%[![:space:]]*}"}"; printf '%s' "${s%"${s##*[![:space:]]}"}"; }
rows=()
while IFS='|' read -r id name from || [ -n "$id" ]; do
  id="$(trim "$id")"; case "$id" in ""|\#*) continue ;; esac
  name="$(trim "$name")"; from="$(trim "$from")"; got="$WORK/$id"; mkdir -p "$got"
  if [ -d "$from" ]; then
    # a god's own folder, or the folder above it
    [ -f "$from/nav.js" ] || from="$from/$id"
    cp -R "$from/." "$got/"; set="$id"
  else
    git -C "$REPO" cat-file -e "$from^{commit}" 2>/dev/null || git -C "$REPO" fetch -q --depth 1 origin "$from"
    set="t$(git -C "$REPO" rev-parse "$from:terrain" | cut -c1-7)"; parts=(terrain nav.js)
    for d in "$id-v2" v2; do git -C "$REPO" cat-file -e "$from:$d" 2>/dev/null && parts+=("$d"); done
    git -C "$REPO" cat-file -e "$from:$id-v2" 2>/dev/null || parts+=("$id")
    git -C "$REPO" archive "$from" "${parts[@]}" | tar -x -C "$got"
  fi
  grep -rqs "setStick" "$got" || { echo "STOPPED: $name has no joystick way in (window.GNG.setStick)"; exit 1; }
  # notes in the code name people; the app's copy doesn't (the same swap everywhere, so the level's own note filter still matches)
  find "$got" -type f \( -name '*.js' -o -name '*.html' -o -name '*.css' -o -name '*.svg' \) -print0 | while IFS= read -r -d '' f; do
    sed -e 's/[K]elly/the designer/g' "$f" > "$WORK/one" && cat "$WORK/one" > "$f"; done
  find "$got" -name '*.md' -delete; rm -f "$got/terrain/art/brand/og-image.png" "$got/terrain/art/brand/logo.png" "$got/terrain/art/brand/"{favicon,apple}*   # the website's own pictures
  # what only a website needs goes; the letters come from the app, not from the internet
  home="$id"; [ -f "$got/$id-v2/index.html" ] && home="$id-v2"      # version 2 levels keep their own folder name
  p="$got/$home/index.html"; rm -f "$got/index.html" "$got/README"* "$got/VERSION.txt"
  perl -0pi -e 's/<link rel="(?:manifest|apple-touch-startup-image|icon|apple-touch-icon|preconnect)"[^>]*>\n?//g; s/<meta (?:property="og:|name="twitter:|name="claude:|name="(?:apple-)?mobile-web-app)[^>]*>\n?//g; s/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/<link href="..\/..\/fonts\/fonts.css" rel="stylesheet">/g' "$p"
  perl -pi -e 's/if \(pic\) \{/if (false) {/' "$got/nav.js"      # the website's god menu is hidden in the app, so it asks for no pictures
  if grep -rnE "https?://" "$got" --include='*.html' --include='*.js' --include='*.css' | grep -E "src=|href=|url\(|fetch\(|import" | grep -v "w3.org"; then echo "STOPPED: $name still loads something from the internet"; exit 1; fi
  mkdir -p "$OUT/$set"; cp -R "$got/." "$OUT/$set/"
  rows+=("{\"id\":\"$id\",\"name\":\"$name\",\"page\":\"$set/$home/index.html\"}")
  echo "$name: $(find "$OUT/$set/$home" -type f | wc -l | tr -d ' ') files, $(du -sh "$OUT/$set/$home" | cut -f1 | tr -d ' ')"
done < "$LIST"
( IFS=,; echo "[${rows[*]}]" ) > "$OUT/gods.json"
cat "$OUT/gods.json"; cp "$HERE/version.txt" "$OUT/version.txt"
