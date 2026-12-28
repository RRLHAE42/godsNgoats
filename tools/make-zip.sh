#!/bin/bash
# Zip an upload folder so its contents sit at the top of the zip (index.html and play/ at the root,
# never inside an outer folder), then check that and fail otherwise.
# usage: tools/make-zip.sh <site-folder> <out.zip>
set -euo pipefail
site="$1"; out="$2"
[ -f "$site/index.html" ] && [ -f "$site/play/index.html" ] || { echo "make-zip: $site needs index.html and play/index.html" >&2; exit 1; }
out_abs="$(cd "$(dirname "$out")" && pwd)/$(basename "$out")"
rm -f "$out_abs"
(cd "$site" && zip -qrD "$out_abs" .)  # -D: no lines for folders, so the entries are the files Cloudflare counts
list="$(unzip -Z1 "$out_abs")"
grep -qx 'index.html' <<<"$list" || { echo "make-zip: index.html is not at the top of the zip" >&2; exit 1; }
grep -qx 'play/index.html' <<<"$list" || { echo "make-zip: play/index.html is not at the top of the zip" >&2; exit 1; }
echo "make-zip: ok, $(wc -l <<<"$list") entries, index.html and play/ at the top"
