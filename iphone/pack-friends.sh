#!/bin/bash
# The friends' release as one zip: a whole project to open in Xcode, with its games and its install steps, and nothing of how it was made.
#   iphone/pack-friends.sh <a new or empty out folder>      LIST=list-friends.txt for the friends' four; without it, everything in games/list.txt
set -euo pipefail
S="$(cd "$(dirname "$0")" && pwd)"; W="$(mktemp -d)"; mkdir -p "$1"; O="$(cd "$1" && pwd)"
V="$(cat "$S/version.txt")"; n="$(echo "$V" | sed 's/Version \([0-9]*\).*/\1/')"; N="Gods N Goats $n"; P="$W/$N"; Z="$O/gods-n-goats-$n${LIST:+-friends}.zip"
[ ! -e "$Z" ] || { echo "STOPPED: $Z is already there; use a new folder"; exit 1; }
mkdir -p "$P"; "$S/get-levels.sh" "$P/Game" "$S/games" >/dev/null
cp -R "$S/App" "$S/Assets.xcassets" "$S/Info.plist" "$P/"; mkdir "$P/GodsNGoats.xcodeproj"
cp -R "$S/GodsNGoats.xcodeproj/project.pbxproj" "$S/GodsNGoats.xcodeproj/xcshareddata" "$P/GodsNGoats.xcodeproj/"
cp "$S/install-steps.txt" "$P/Install steps.txt"; [ -n "${LIST:-}" ] || { cat "$S/battle-steps.txt" >> "$P/Install steps.txt"; sed -i.bak -e "s/-friends\.zip/.zip/" -e "s/Persephone B and Hades/Persephone and Hades/" "$P/Install steps.txt"; rm "$P/Install steps.txt.bak"; }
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
if [ -n "${WORDS:-}" ] && grep -rlaiE "$(grep . "$WORDS" | paste -sd'|' -)" "$P" --exclude='OFL-*' | grep .; then echo "STOPPED: a name is inside a file above"; exit 1; fi
( cd "$W"; find . -exec touch -h -t 202612291200 {} +; zip -qr -X "$Z" "$N" )
ls -l "$O"; echo "unpacked: $P"
