#!/bin/bash
# The current release as one zip: a whole project to open in Xcode, with its levels and its install steps.
#   iphone/pack.sh <out folder> [list, if not gods.txt]
set -euo pipefail
S="$(cd "$(dirname "$0")" && pwd)"; W="$(mktemp -d)"; trap 'rm -rf "$W"' EXIT; mkdir -p "$1"; O="$(cd "$1" && pwd)"
V="$(cat "$S/version.txt")"; full="$(echo "$V" | sed 's/Version \([0-9.]*\).*/\1/')"; n="${full%%.*}"; N="Gods N Goats $n (separate app)"; P="$W/$N"; mkdir -p "$P"
grep -q "tvtest.v$n\"" "$S/GodsNGoats.xcodeproj/project.pbxproj" || { echo "STOPPED: run release.py $n first"; exit 1; }
"$S/get-levels.sh" "$P/Game" "${2:-$S/gods.txt}" >/dev/null
cp -R "$S/App" "$S/Assets.xcassets" "$S/Info.plist" "$P/"; mkdir "$P/GodsNGoats.xcodeproj"; cp -R "$S/GodsNGoats.xcodeproj/project.pbxproj" "$S/GodsNGoats.xcodeproj/xcshareddata" "$P/GodsNGoats.xcodeproj/"
sed -e "s/{n}/$n/g; s/{version}/$V/g" "$S/install-steps.txt" > "$P/Install steps.txt"
if grep -rIilE "kell[y]|meissne[r]" "$P"; then echo "STOPPED: a name is in the files above"; exit 1; fi
rm -f "$O"/gods-n-goats-*.zip; ( cd "$W" && zip -qry -X "$O/gods-n-goats-$full-whole-project.zip" "$N" )
# the same without the project, to drop into one that is already signed
U="Gods N Goats $full (App and Game)"; mkdir "$W/$U"; cp -R "$P/App" "$P/Game" "$W/$U/"; ( cd "$W" && zip -qry -X "$O/gods-n-goats-$full-app-and-game.zip" "$U" ); cp "$P/Install steps.txt" "$O/install-steps.txt"; ls -l "$O"
