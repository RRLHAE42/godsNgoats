#!/bin/bash
# The friends' release as one zip: a whole project to open in Xcode, with its games and its install steps, and nothing of how it was made.
#   iphone/pack-friends.sh <a new or empty out folder>      LIST=list-friends.txt for the friends' four, or list-friends-all.txt with Hera and battle mode; without it, everything in
#   games/list.txt.   SHARE=1 for the smallest zip: a picture that several games use is packed once
set -euo pipefail
S="$(cd "$(dirname "$0")" && pwd)"; W="$(mktemp -d)"; mkdir -p "$1"; O="$(cd "$1" && pwd)"
V="$(cat "$S/version.txt")"; n="$(echo "$V" | sed 's/Version \([0-9]*\).*/\1/')"; N="Gods N Goats $n"; P="$W/$N"; Z="$O/gods-n-goats-$n${LIST:+-friends}.zip"
[ ! -e "$Z" ] || { echo "STOPPED: $Z is already there; use a new folder"; exit 1; }
mkdir -p "$P"; "$S/get-levels.sh" "$P/Game" "$S/games" >/dev/null
[ -z "${SHARE:-}" ] || python3 -I "$S/share-pictures.py" "$P/Game"
cp -R "$S/App" "$S/Assets.xcassets" "$S/Info.plist" "$P/"; mkdir "$P/GodsNGoats.xcodeproj"
cp -R "$S/GodsNGoats.xcodeproj/project.pbxproj" "$S/GodsNGoats.xcodeproj/xcshareddata" "$P/GodsNGoats.xcodeproj/"
cp "$S/install-steps.txt" "$P/Install steps.txt"
W1="$P/Install steps.txt"
steps(){ sed -i.bak "$@" "$W1"; rm "$W1.bak"; }
if grep -q "^battle-" "$S/games/${LIST:-list.txt}"; then cat "$S/battle-steps.txt" >> "$W1"; steps -e "s/Persephone B and Hades/Persephone B, Hades and Hera/"; fi
[ -n "${LIST:-}" ] || steps -e "s/-friends\.zip/.zip/" -e "s/Persephone B/Persephone/"
python3 -I - "$P" <<'PY'
import re, sys
from pathlib import Path
p = Path(sys.argv[1]); (p / "App/SelfTest.swift").unlink()          # the automatic check stays with us
proj = p / "GodsNGoats.xcodeproj/project.pbxproj"; s = proj.read_text()
files = re.findall(r"(\w{24}) = \{[^\n]*SelfTest\.swift", s)
ids = files + re.findall(r"(\w{24}) = \{isa = PBXBuildFile; fileRef = (?:%s);" % "|".join(files), s)
assert len(ids) == 2, ids
s = "\n".join(l for l in s.split("\n") if not re.match(r"\s*(?:%s) = \{" % "|".join(ids), l))
for i in ids: s = re.sub(i + ", ?", "", s)
assert "SelfTest" not in s and not any(i in s for i in ids); proj.write_text(s)

def bare(t):          # comments out; a // inside a text ("...") stays
    out = []
    for line in t.split("\n"):
        m = re.match(r'((?:[^"/]|"(?:[^"\\]|\\.)*"|/(?!/))*)//', line)
        if m:
            line = m.group(1).rstrip()
            if not line: continue
        out.append(line)
    return re.sub(r"\n{3,}", "\n\n", "\n".join(out)).lstrip()

for f in (p / "App").glob("*.swift"):
    t = re.sub(r"\n[ \t]*#if DEBUG\n(?:(?![ \t]*#).*\n)*[ \t]*#endif", "", f.read_text())
    assert "#if DEBUG" not in t and "SelfTest" not in t and "SELFTEST" not in t, f
    f.write_text(bare(t))
b = p / "App/bridge.js"; s = b.read_text(); css = re.search(r"css\.textContent = `.*?`;", s, re.S).group(0)
b.write_text(bare(s.replace(css, "@@CSS@@")).replace("@@CSS@@", css))
PY
# words that must not be in the zip: work notes and paths, plus the lines of a private list kept outside this repository (WORDS=<file>)
NOTES="assumptio[n]|selftes[t]|cmsg_|/mnt/|/home/|/users/|/tmp/|DEVELOPMENT_TEAM = |@[a-z]*mail|sourceMapping"
if [ -n "${WORDS:-}" ]; then NOTES="$NOTES|$(grep . "$WORDS" | paste -sd'|' -)"; else echo "note: packed without the private word list"; fi
if grep -raIniE "$NOTES" "$P" --exclude='OFL-*' | cut -c1-200 | grep .; then echo "STOPPED: a note or a name is in the files above"; exit 1; fi
if [ -n "${WORDS:-}" ] && grep -rlaiE "$(grep . "$WORDS" | paste -sd'|' -)" "$P" --exclude='OFL-*' --exclude='*.jpg' | grep .; then echo "STOPPED: a name is inside a file above"; exit 1; fi
python3 -I - "$P" <<'PY'
# a photo's packed pixels can spell a short word by chance, so a .jpg is checked another way: it may hold the picture and no notes at all
import sys
from pathlib import Path
for f in Path(sys.argv[1]).rglob("*.jp*g"):
    b = f.read_bytes(); i = 2
    while b[i + 1] != 0xDA:
        assert b[i] == 0xFF, f; n = int.from_bytes(b[i + 2:i + 4], "big")
        if b[i + 1] == 0xFE or (0xE0 <= b[i + 1] <= 0xEF and not (b[i + 1] == 0xE0 and b[i + 4:i + 8] == b"JFIF")): sys.exit(f"STOPPED: {f} carries a note")
        i += 2 + n
    assert b.rstrip(b"\0").endswith(b"\xff\xd9"), f
PY
( cd "$W"; find . -exec touch -h -t 202612291200 {} +; zip -qr -X "$Z" "$N" )
ls -l "$O"; echo "unpacked: $P"
