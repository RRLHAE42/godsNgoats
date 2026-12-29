#!/usr/bin/env python3
# Makes the small-file-count version for a private test page: python3 battle/tools/page.py <a copy made by copy.py> <new folder>
# Every god's pictures go into one file, pics-<god>.js, and the page takes them from there. The game itself is the same.
import sys, os, re, base64, shutil, json, mimetypes
src, out = sys.argv[1:3]; os.makedirs(out)
SHIM = '''(() => { const P = window.PICS, d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src"), root = new URL("..", location.href).href;
  Object.defineProperty(HTMLImageElement.prototype, "src", { get() { return d.get.call(this); }, set(v) { const u = new URL(v, location.href).href, k = u.startsWith(root) ? u.slice(root.length) : ""; d.set.call(this, P[k] || v); }, configurable: true }); })();'''
gods = [f[:-5] for f in os.listdir(src + "/battle") if f.endswith(".html") and f != "index.html"]
pics = {}; keep = set(re.findall(r'src="([\w./-]+\.png)"', open(src + "/index.html").read())) | {"terrain/art/brand/logo-small.png", "terrain/art/brand/favicon-32.png"}
for d, _, fs in os.walk(src):
    for f in fs:
        p = os.path.join(d, f); r = os.path.relpath(p, src)
        if r.startswith("battle/pad/") or r in ("_worker.js", "_routes.json", "battle/index.html") or "whole-pen" in r: continue
        if r.endswith((".png", ".jpg", ".svg")):
            pics[r] = "data:%s;base64,%s" % (mimetypes.guess_type(r)[0], base64.b64encode(open(p, "rb").read()).decode())
            if r not in keep: continue
        os.makedirs(os.path.dirname(os.path.join(out, r)), exist_ok=True); shutil.copy(p, os.path.join(out, r))
for g in gods:
    others = [o for o in gods if o != g]
    mine = {r: v for r, v in pics.items() if not any(r.startswith("battle/" + o + "/") for o in others)}
    if g == "hades" or g == "hera": mine = {r: v for r, v in mine.items() if not re.match(r"persephone/art/(pens|shrine|hedge|clean/(siren|goat|hades|comes|spawn))", r) and not re.match(r"terrain/art/(snow|meadow|floors/ice)", r)}
    open(f"{out}/battle/pics-{g}.js", "w").write("window.PICS = " + json.dumps(mine) + ";\n" + SHIM)
    h = open(f"{out}/battle/{g}.html").read(); a = '<script src="../terrain/floors.js"></script>'; assert a in h
    open(f"{out}/battle/{g}.html", "w").write(h.replace(a, f'<script src="pics-{g}.js"></script>\n' + a))
for d, _, fs in os.walk(out):
    for f in fs: print(os.path.relpath(os.path.join(d, f), out), os.path.getsize(os.path.join(d, f)))
