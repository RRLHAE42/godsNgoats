#!/usr/bin/env python3
# Makes a copy of battle mode that runs by itself: python3 battle/tools/copy.py <new folder> [gods, comma between] [app]
# app: for the iPhone app. No site files; the QR code points at her site, and shows only once the site has battle mode.
import sys, os, re, shutil
root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); out = sys.argv[1]; gods = (sys.argv[2] if len(sys.argv) > 2 else "persephone").split(","); app = "app" in sys.argv[3:]
if os.path.exists(out): sys.exit("That folder is there already; give a new one.")
def put(rel):
    a, b = os.path.join(root, rel), os.path.join(out, rel); os.makedirs(os.path.dirname(b), exist_ok=True)
    shutil.copytree(a, b, dirs_exist_ok=True) if os.path.isdir(a) else shutil.copy(a, b)
for f in ["battle.css", "rules.js", "view.js", "pads.js", "qr.js", "wire.js", "link.js", "bots.js", "main.js"]: put("battle/" + f)
if not app and os.path.isdir(os.path.join(root, "battle/pad")) and os.listdir(os.path.join(root, "battle/pad")): put("battle/pad")
for f in ["floors.js", "ponds.js", "pens.js"]: put("terrain/" + f)
html = open(os.path.join(root, "battle/index.html"), encoding="utf-8").read(); used = set(re.findall(r'\.\./(terrain/art/[\w./-]+)', html))
for f in [] if app else ["_worker.js", "_routes.json"]: shutil.copy(os.path.join(root, "battle/site", f), os.path.join(out, f))
want = {"persephone": ["meadow-path", "snow-path", "mud", "ice"], "hades": ["purple-ash", "purple-mud"], "hera": ["orchard-path", "mud"]}
for g in gods:
    put("battle/" + g); js = open(os.path.join(root, "battle", g, "art.js"), encoding="utf-8").read()
    for m in re.finditer(r'//\s*COPY\s+(\S+)', js): put(m.group(1))
    for base in ["terrain/art", "terrain/art/floors"]:
        for f in os.listdir(os.path.join(root, base)):
            if any(re.fullmatch(re.escape(n) + r"(-\d)?\.png", f) for n in want[g]): used.add(base + "/" + f)
for u in used: put(u)
host = " window.BATTLE_HOST = window.BATTLE_HOST || \"https://godsngoats.pages.dev/battle/\";" if app else ""
page = lambda g, t: html.replace("<title>Gods N Goats: battle mode</title>", f"<title>{t}</title>\n<script>window.BATTLE_GOD = \"{g}\";{host}</script>")
names = {"persephone": "Persephone's garden", "hades": "Hades' palace", "hera": "Hera's orchard"}
for g in gods: open(os.path.join(out, "battle", g + ".html"), "w", encoding="utf-8").write(page(g, "Gods N Goats battle: " + names[g]))
shutil.copy(os.path.join(out, "battle", gods[0] + ".html"), os.path.join(out, "battle", "index.html"))
pics = {"persephone": "persephone/art/clean/persephone.png", "hades": "battle/hades/art/cerberus/sit.png", "hera": "battle/hera/art/hera/hera-stand.png"}
cards = "".join(f'<a href="battle/{g}.html"><img src="{pics[g]}" alt="">{names[g]}</a>' for g in gods)
open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Gods N Goats battle mode</title>
<meta name="claude:search" content="A playable battle test from a cartoon maze game about a shepherd and fainting goats in Greek myth worlds, for one player against the computer or two players on one keyboard or phone. Each side is a shepherd or a monster. Shepherds pen goats, monsters take them, and the most goats wins a 90-second round. Similar to a top-down arcade versus game.">
<meta name="viewport" content="width=device-width, initial-scale=1"><style>*{{box-sizing:border-box}}body{{margin:0;min-height:100vh;display:grid;place-content:center;justify-items:center;gap:18px;padding:20px;background:#2c5424;color:#fbf6e6;font:17px/1.4 Inter,system-ui,sans-serif;text-align:center}}body>img{{height:120px}}h1{{margin:0;font:400 38px/1.05 Marcellus,Georgia,serif}}p{{margin:0}}div{{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}}a{{display:grid;justify-items:center;gap:8px;width:230px;padding:16px;border:4px solid #0b0805;border-radius:20px;background:#f2c230;color:#1d1b18;font-weight:800;font-size:20px;text-decoration:none}}a img{{height:150px;max-width:100%;object-fit:contain}}a:focus-visible{{outline:4px solid #fff}}</style></head>
<body><img src="terrain/art/brand/logo-small.png" alt="Gods N Goats"><h1>Battle mode</h1><p>Play a friend or the computer. Pick shepherd or monster. Most goats wins.</p><div>{cards}</div></body></html>''')
n = sum(len(f) for _, _, f in os.walk(out)); size = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(out) for f in fs); print(n, "files,", round(size / 1e6, 1), "MB")
