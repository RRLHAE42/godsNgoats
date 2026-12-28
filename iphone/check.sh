#!/bin/bash
# The compile check and a run on a simulated iPhone with a simulated TV. Needs a Mac with Xcode.   check.sh <folder for the results>
set -uo pipefail
cd "$(dirname "$0")"; OUT="${1:-/tmp/gng-check}"; mkdir -p "$OUT"; P="-project GodsNGoats.xcodeproj -scheme GodsNGoats"
xcodebuild -version; swift --version 2>&1 | head -1
echo "== build for a real iPhone (Release, unsigned)"
xcodebuild $P -configuration Release -destination 'generic/platform=iOS' -derivedDataPath /tmp/dd CODE_SIGNING_ALLOWED=NO build > "$OUT/device.log" 2>&1; A=$?
grep -E "error:|warning:|BUILD (SUCC|FAIL)" "$OUT/device.log" | sort -u | head -40
[ $A = 0 ] || exit 1
echo "== dropping newer level files into a project that was built before (no Clean): do they reach the app?"
sleep 1; echo "probe" > Game/version.txt; echo "// probe" >> Game/persephone/persephone/levels.js; echo probe > Game/persephone/persephone/probe.txt
xcodebuild $P -configuration Release -destination 'generic/platform=iOS' -derivedDataPath /tmp/dd CODE_SIGNING_ALLOWED=NO build > "$OUT/again.log" 2>&1; B=/tmp/dd/Build/Products/Release-iphoneos/GodsNGoats.app/Game
grep -q probe $B/version.txt && echo "top file: yes" || echo "top file: NO"; grep -q "// probe" $B/persephone/persephone/levels.js && echo "nested file: yes" || echo "nested file: NO"; [ -f $B/persephone/persephone/probe.txt ] && echo "new nested file: yes" || echo "new nested file: NO"
echo "== build for the simulator (Debug), with the same level listed twice so the list of gods gets tried too"
awk -F'|' '/^persephone/ {print; print "persephone2 | Second god | '"$PWD"'/build/second"; exit}' gods.txt > /tmp/two.txt
rm -rf build/second; mkdir -p build/second; cp -R Game/persephone/terrain Game/persephone/nav.js build/second/; cp -R Game/persephone/persephone build/second/persephone2
./get-levels.sh "$PWD/Game" /tmp/two.txt || exit 1
trap './get-levels.sh > /dev/null' EXIT
xcodebuild $P -configuration Debug -destination 'generic/platform=iOS Simulator' -derivedDataPath /tmp/dd build > "$OUT/sim.log" 2>&1 || { grep -E "error:" "$OUT/sim.log" | head; exit 1; }
echo "sim build ok"
[ "${2:-}" = "build-only" ] && exit 0
APP=/tmp/dd/Build/Products/Debug-iphonesimulator/GodsNGoats.app; ID=$(sed -n 's/.*PRODUCT_BUNDLE_IDENTIFIER = "\([^"]*\)".*/\1/p' GodsNGoats.xcodeproj/project.pbxproj | head -1)
SIM=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
d=json.load(sys.stdin)['devices']; c=[(k,x['udid'],x['name']) for k in d for x in d[k] if 'iOS' in k and x['name'] in ('iPhone 17','iPhone 18 Pro')]
c.sort(); print(c[-1][1]); print(c[-1],file=sys.stderr)")
xcrun simctl boot "$SIM"; xcrun simctl bootstatus "$SIM" -b | tail -1
xcrun simctl install "$SIM" "$APP"
xcrun simctl io "$SIM" enumerate > "$OUT/displays.txt" 2>&1
xcrun simctl help io 2>&1 | grep -iA8 "screenConfig" > "$OUT/screenconfig-help.txt"
: > "$OUT/run.log"; rm -rf /tmp/shots; mkdir -p /tmp/shots; SIMCTL_CHILD_SHOTS=/tmp/shots xcrun simctl launch --stdout="$OUT/run.log" --stderr="$OUT/err.log" "$SIM" $ID -selftest      # straight to a file: a pipe would hold the lines back
seen=0; end=$((SECONDS+900))
while [ $SECONDS -lt $end ]; do
  n=$(grep -c "" "$OUT/run.log" 2>/dev/null); n=${n:-0}
  while [ $seen -lt "$n" ]; do seen=$((seen+1)); line=$(sed -n "${seen}p" "$OUT/run.log")
    case "$line" in
      "SELFTEST SHOT "*) s="${line#SELFTEST SHOT }"
        xcrun simctl io "$SIM" screenshot "$OUT/$s-phone.png" >/dev/null 2>&1
        grep -q "simulator's TV arrived" "$OUT/run.log" && xcrun simctl io "$SIM" screenshot --display=2 "$OUT/$s-tv.png" >/dev/null 2>&1
        touch "/tmp/shots/$s.done" ;;
      "SELFTEST TVON") xcrun simctl io "$SIM" screenConfig --display=2 geometry 1920x1080; xcrun simctl io "$SIM" screenConfig --display=2 power on; sleep 3;   # the size first: changing it later drops the TV again
        xcrun simctl io "$SIM" enumerate > "$OUT/displays.txt" 2>&1 ;;
      "SELFTEST TVOFF") xcrun simctl io "$SIM" screenConfig --display=2 power off ;;
      "SELFTEST DONE") end=0 ;;
    esac
  done; sleep 0.5
done
echo "== self test"; grep -E "SELFTEST|error" "$OUT/run.log" | cut -c1-600 | head -80
echo "== other lines"; grep -v SELFTEST "$OUT/run.log" | head -10 | cut -c1-300; tail -15 "$OUT/err.log" | cut -c1-300; head -40 "$OUT/displays.txt"; cat "$OUT/screenconfig-help.txt" | head -20
( cd "$OUT"; for f in *.png; do [ -f "$f" ] && sips -Z 1100 -s format jpeg -s formatOptions 70 "$f" --out "${f%.png}.jpg" >/dev/null; done; rm -f *.png; ls
  # the pictures again, small, as text in the log
  [ -n "${CI:-}" ] && for f in *.jpg; do [ -f "$f" ] && sips -Z 720 -s formatOptions 45 "$f" --out /tmp/small.jpg >/dev/null && echo "PIC $f $(base64 -i /tmp/small.jpg | tr -d '\n')"; done )
xcrun simctl shutdown "$SIM"
! grep -q "SELFTEST FAIL" "$OUT/run.log" && grep -q "SELFTEST DONE" "$OUT/run.log"
