#!/usr/bin/env python3
"""Builds iphone/games/ (the friends' app's three games) from the saved versions of the game, for release 7.
   iphone/make-games.py <id> <folder with the level> <id's own folder name in it> [terser]
   The app's copies carry no notes: comments, the test notes under the maze and picture metadata are taken out. Pixels stay the same."""
import html, io, re, shutil, subprocess, sys
from pathlib import Path
from PIL import Image
here = Path(__file__).resolve().parent; gid, src, home = sys.argv[1], Path(sys.argv[2]), sys.argv[3]; terser = sys.argv[4]
out = here / "games" / gid; shutil.rmtree(out, ignore_errors=True); shutil.copytree(src, out)
if home != gid: (out / home).rename(out / gid)
for p in list(out.rglob("*.md")): p.unlink()
if (out / "index.html").exists(): (out / "index.html").unlink()      # the website's front door
for name in ("og-image.png", "logo.png", "apple-touch-icon.png", "favicon-32.png"):
    q = out / "terrain/art/brand" / name
    if q.exists(): q.unlink()
page = out / gid / "index.html"; s = page.read_text()
s = re.sub(r'<link rel="(?:manifest|apple-touch-startup-image|icon|apple-touch-icon|preconnect)"[^>]*>\n?|<meta (?:property="og:|name="twitter:|name="claude:|name="description|name="(?:apple-)?mobile-web-app)[^>]*>\n?', "", s)
s = re.sub(r'<link href="https://fonts\.googleapis\.com[^>]*>', '<link href="../../fonts/fonts.css" rel="stylesheet">', s)
s = re.sub(r"<!--.*?-->\n?", "", s, flags=re.S); s = re.sub(r"<details>.*?</details>\n?", "", s, flags=re.S)
s = re.sub(r"<style>.*?</style>", lambda m: re.sub(r"\n\s*\n", "\n", re.sub(r"/\*.*?\*/", "", m.group(0), flags=re.S)), s, flags=re.S)
s = re.sub(r'(<p class="note" id="controlsNote">)[^<]*', r"\1", s); s = re.sub(r"<title>[^<]*", "<title>Gods N Goats", s)
s = s.replace(" hidden>Next: pick another god<", " hidden><")
s = s.replace("Keyboard: arrow keys or WASD. Phone: tilt, or drag on the maze.", "Tilt the phone to steer, or drag on the maze.")
s = s.replace("Keyboard: arrow keys or WASD, 1 2 3 picks a map, R restarts. Phone: tilt phone to steer.", "Tilt the phone to steer, or drag on the maze.")
nav = out / "nav.js"
if nav.exists() and gid == "persephone-a":      # the website's menu isn't in the app; the page keeps the two styles the level used from it
    nav.unlink(); s = s.replace('<script src="../nav.js"></script>\n', "").replace("</style>", ".chip[hidden]{display:none!important}\n.card .brandmark{display:block;width:130px;height:auto;margin:0 0 4px}\nbody.phone .card .brandmark{width:70px;margin:0 0 2px}\n@media(max-width:640px){.card .brandmark{width:90px;margin:0 auto 4px}}\n</style>")
NEW = gid not in ("goat-tilt", "persephone-a")      # the levels with their own way in for the controller
if nav.exists() and NEW:      # its Menu stays; the part that hid our test notes isn't needed, since they are out
    n = nav.read_text(); i = n.index("// The Menu button on every level"); nav.write_text("window.GNG_PLAYER = true;\ndocument.documentElement.classList.add(\"player\");\n" + n[i:])
    s, k = re.subn(r" Keyboard: arrow keys or WASD[^<]*", "", s); assert k == 1
    s, k = re.subn(r'(id="nextGod"[^>]*>)[^<]*', r"\1", s); assert k == 1
page.write_text(s)
t = out / "terrain/terrain.js"
if t.exists(): t.write_text(re.sub(r'\b(?:rule|note|src):\s*"(?:[^"\\]|\\.)*",?', "", t.read_text()))      # labels nothing reads
g = out / gid / "game.js"
def swap(a, b):
    t = g.read_text(); assert t.count(a) == 1, (gid, a, t.count(a)); g.write_text(t.replace(a, b))
if not NEW:     # the app's own two hooks for the older games: let go of the last tilt when the maze changes screens
    seen = "tiltSeen = false; "
    swap("async function askTilt() {", 'addEventListener("gng-moved", () => { tiltBase = null; ' + seen + "input.tx = input.ty = input.sx = input.sy = 0; });\nasync function askTilt() {")
if gid == "goat-tilt":        # the oldest one can't be paused or steered from outside, so its copy gets a pause and a way in
    swap("rot = isPhone() && innerHeight > innerWidth;", "rot = isPhone() && innerHeight > innerWidth && overlay.hidden;")      # its card stays upright; the maze is sideways
    swap("say(\"Walk up to a goat to gather it.\");", "layout(); say(\"Walk up to a goat to gather it.\");")
    swap('if (state === "play") step(dt);', 'if (state === "play" && !window.levelPaused) step(dt);')
    swap("function moveInput() {", 'addEventListener("levelresume", () => { tiltBase = null; });\nwindow.GNG_RAW = { stick(x, y) { input.sx = x; input.sy = y; } };\nfunction moveInput() {')
if NEW:     # what it only needed on its test page
    s = g.read_text(); s, k = re.subn(r"(?m)^const onClaude = .*$", "const onClaude = false;", s); assert k == 1
    s, k = re.subn(r"(?m)^if \(onClaude\) try \{.*$", "", s); assert k == 1
    a = " in its Permissions menu on claude.ai"; assert s.count(a) == 1; s = s.replace(a, "").replace(" claude: onClaude,", "")
    assert s.count('"or hold Enter"') in (1, 2), s.count('"or hold Enter"'); s = s.replace('"or hold Enter"', '"on your phone"')      # on the TV the button is on the controller
    a = "ctx.globalAlpha = Math.max(0, Math.min(1, (t - .4) / .3)); ctx.font = `700 ${f2}px Inter, system-ui, sans-serif`;"      # the ending's second line ran off the right edge on a TV
    if a in s: s = s.replace(a, a + " { const w = ctx.measureText(small).width; if (w > room) { f2 *= room / w; ctx.font = `700 ${f2}px Inter, system-ui, sans-serif`; } }")
    else: print("note: the ending's second line is written another way in", gid)
    g.write_text(s.replace("onClaude", "onTestPage"))
    l = out / gid / "levels.js"; assert ".when" not in g.read_text()      # when: "..." only tells a reader when a line is said
    l.write_text(re.sub(r'\bwhen:\s*"(?:[^"\\]|\\.)*",?', "", l.read_text()))
for p in out.rglob("*.js"):
    subprocess.run(["node", terser, str(p), "--format", "beautify=true,comments=false,max_line_len=200", "-o", str(p)], check=True)
if len(sys.argv) > 5:                             # what the game asked for while all its maps were played (tests/seen), so nothing else is carried
    seen = set(Path(sys.argv[5]).read_text().split())
    text = "\n".join(p.read_text() for p in (out / gid).rglob("*") if p.suffix in (".js", ".html"))
    for p in list(out.rglob("*")):
        if p.suffix in (".png", ".svg", ".jpg") and str(p.relative_to(out)) not in seen and p.name not in text: p.unlink()
for p in list(out.rglob("*")):
    if p.suffix == ".svg":
        t = re.sub(r"<metadata>.*?</metadata>|<!--.*?-->|<title>.*?</title>", "", p.read_text(), flags=re.S); p.write_text(t)
    elif p.suffix == ".png":
        im = Image.open(p); im.load(); keep = im.convert("RGBA").tobytes(); b = io.BytesIO(); im.info = {k: v for k, v in im.info.items() if k == "transparency"}
        im.save(b, "PNG", optimize=True); again = Image.open(io.BytesIO(b.getvalue())); assert again.convert("RGBA").tobytes() == keep, p
        p.write_bytes(b.getvalue())
print(gid, sum(f.stat().st_size for f in out.rglob("*") if f.is_file()) / 1e6, "MB", sum(1 for f in out.rglob("*") if f.is_file()), "files")
