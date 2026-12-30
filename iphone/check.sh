#!/bin/bash
# The compile check and a run on a simulated iPhone with a simulated TV. Needs a Mac with Xcode.   check.sh <folder for the results>
set -uo pipefail
lim(){ perl -e 'alarm shift; exec @ARGV' "$@"; }      # lim <seconds> <command>: a stuck simulator tool is dropped, not waited for
cd "$(dirname "$0")"; OUT="${1:-/tmp/gng-check}"; mkdir -p "$OUT"; P="-project GodsNGoats.xcodeproj -scheme GodsNGoats"
xcodebuild -version; swift --version 2>&1 | head -1
echo "== build for a real iPhone (Release, unsigned)"
xcodebuild $P -configuration Release -destination 'generic/platform=iOS' -derivedDataPath /tmp/dd CODE_SIGNING_ALLOWED=NO build > "$OUT/device.log" 2>&1; A=$?
grep -E "error:|warning:|BUILD (SUCC|FAIL)" "$OUT/device.log" | sort -u | head -40
[ $A = 0 ] || exit 1
echo "== build for the simulator (Debug)"
xcodebuild $P -configuration Debug -destination 'generic/platform=iOS Simulator' -derivedDataPath /tmp/dd build > "$OUT/sim.log" 2>&1 || { grep -E "error:" "$OUT/sim.log" | head; exit 1; }
echo "sim build ok"
[ "${2:-}" = "build-only" ] && exit 0
APP=/tmp/dd/Build/Products/Debug-iphonesimulator/GodsNGoats.app; ID=$(sed -n 's/.*PRODUCT_BUNDLE_IDENTIFIER = "\([^"]*\)".*/\1/p' GodsNGoats.xcodeproj/project.pbxproj | head -1 | sed 's/\$(DEVELOPMENT_TEAM)//')
SIM=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
d=json.load(sys.stdin)['devices']; c=[(k,x['udid'],x['name']) for k in d for x in d[k] if 'iOS' in k and x['name'] in ('iPhone 17','iPhone 18 Pro')]
c.sort(); print(c[-1][1]); print(c[-1],file=sys.stderr)")
lim 120 xcrun simctl boot "$SIM"; lim 420 xcrun simctl bootstatus "$SIM" -b | tail -1
lim 240 xcrun simctl install "$SIM" "$APP"
lim 25 xcrun simctl io "$SIM" enumerate > "$OUT/displays.txt" 2>&1
xcrun simctl help io 2>&1 | grep -iA8 "screenConfig" > "$OUT/screenconfig-help.txt"
: > "$OUT/run.log"; rm -rf /tmp/shots; mkdir -p /tmp/shots; SIMCTL_CHILD_SHOTS=/tmp/shots lim 120 xcrun simctl launch --stdout="$OUT/run.log" --stderr="$OUT/err.log" "$SIM" $ID -selftest ${PART:+-part $PART}      # straight to a file: a pipe would hold the lines back
seen=0; end=$((SECONDS+${LIMIT:-1080}))
while [ $SECONDS -lt $end ]; do
  n=$(grep -c "" "$OUT/run.log" 2>/dev/null); n=${n:-0}
  while [ $seen -lt "$n" ]; do seen=$((seen+1)); line=$(sed -n "${seen}p" "$OUT/run.log")
    [[ "$line" == SELFTEST* ]] && echo "${line:0:600}"
    case "$line" in
      "SELFTEST SHOT "*) s="${line#SELFTEST SHOT }"
        lim 25 xcrun simctl io "$SIM" screenshot "$OUT/$s-phone.png" >/dev/null 2>&1
        touch "/tmp/shots/$s.done" ;;
      "SELFTEST TVON") lim 150 xcrun simctl io "$SIM" screenConfig --display=2 geometry 1920x1080; lim 150 xcrun simctl io "$SIM" screenConfig --display=2 power on; sleep 3;   # the size first: changing it later drops the TV again
        lim 25 xcrun simctl io "$SIM" enumerate > "$OUT/displays.txt" 2>&1; touch /tmp/shots/tvon.done ;;
      "SELFTEST TVOFF") lim 150 xcrun simctl io "$SIM" screenConfig --display=2 power off; touch /tmp/shots/tvoff.done ;;
      "SELFTEST LINK http"*) pkill -f friend.py; python3 friend.py "${line#SELFTEST LINK }" > "$OUT/friend.log" 2>&1 & ;;      # the pretend second phone
      "SELFTEST DONE") end=0; echo "== the second phone"; tail -20 "$OUT/friend.log" 2>/dev/null; pkill -f friend.py ;;
    esac
  done; sleep 0.5
done
echo "== $(grep -c "SELFTEST ok" "$OUT/run.log") ok"; grep -E "error" "$OUT/run.log" | cut -c1-600 | head -20
echo "== other lines"; grep -v SELFTEST "$OUT/run.log" | head -10 | cut -c1-300; tail -15 "$OUT/err.log" | cut -c1-300; head -40 "$OUT/displays.txt"; cat "$OUT/screenconfig-help.txt" | head -20
( cd "$OUT"; for f in *.png; do [ -f "$f" ] && sips -Z 1100 -s format jpeg -s formatOptions 70 "$f" --out "${f%.png}.jpg" >/dev/null; done; rm -f *.png; ls
  # the pictures again, small, as text in the log
  [ -n "${CI:-}" ] && for f in *.jpg; do [ -f "$f" ] && sips -Z 720 -s formatOptions 45 "$f" --out /tmp/small.jpg >/dev/null && echo "PIC $f $(base64 -i /tmp/small.jpg | tr -d '\n')"; done )
lim 60 xcrun simctl shutdown "$SIM"
! grep -q "SELFTEST FAIL" "$OUT/run.log" && grep -q "SELFTEST DONE" "$OUT/run.log"
