#!/bin/bash
# Fills the app with the games in iphone/games (list.txt says which).
#   iphone/get-levels.sh [folder to fill] [folder with the games]      LIST=list-friends.txt for the friends' own four
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; OUT="${1:-$HERE/Game}"; FROM="${2:-$HERE/games}"
rm -rf "$OUT"; mkdir -p "$OUT/fonts"; cp "$HERE/../app/fonts/"* "$OUT/fonts/"; cp "$HERE/version.txt" "$OUT/version.txt"
python3 -I - "$FROM" "$OUT" "${LIST:-}" <<'PY'
import json, re, shutil, sys
from pathlib import Path
src, out = map(Path, sys.argv[1:3]); rows = []
for line in (src / (sys.argv[3] or "list.txt")).read_text().splitlines():
    if not line.strip() or line.startswith("#"): continue
    gid, name, about, steer, maps, *pack = (x.strip() for x in line.split("|"))
    shutil.copytree(src / gid, out / gid)
    rows.append(dict(id=gid, name=name, page=f"{gid}/{gid}/index.html", pack=(pack or ["Games"])[0], about=about, tilt=steer == "tilt", oneMap=maps == "one"))
    for p in (out / gid).rglob("*"):
        if p.suffix in (".html", ".js") and re.search(r"""(?:src=|href=|url\(|fetch\(|import\s)["']?https?://""", p.read_text()): sys.exit(f"STOPPED: {p} loads something from the internet")
(out / "gods.json").write_text(json.dumps(rows, indent=1))
print(len(rows), "games")
PY
