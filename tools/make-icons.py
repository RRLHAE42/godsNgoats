# Home screen icons and opening pictures for Gods N Goats, from Kelly's logo (terrain/art/brand/logo.png).
# python3 -I make-icons.py <play folder> <app folder>
import sys, os
from PIL import Image, ImageChops
play, app = sys.argv[1:3]
logo = Image.open(os.path.join(play, "terrain/art/brand/logo.png")).convert("RGBA")
def ground(w, h):   # the menu's green: lighter in the middle, as in her 180 px icon
    m = max(w, h); g = Image.radial_gradient("L").resize((m, m)).crop(((m - w) // 2, (m - h) // 2, (m - w) // 2 + w, (m - h) // 2 + h))
    return Image.composite(Image.new("RGB", (w, h), (29, 59, 24)), Image.new("RGB", (w, h), (50, 92, 38)), g)
def on(w, h, share):
    im = ground(w, h); lw = round(w * share); lh = round(lw * logo.height / logo.width)
    im.paste(logo.resize((lw, lh), Image.LANCZOS), ((w - lw) // 2, (h - lh) // 2), logo.resize((lw, lh), Image.LANCZOS)); return im
on(192, 192, .9).save(os.path.join(app, "icon-192.png"), optimize=True)
on(512, 512, .9).save(os.path.join(app, "icon-512.png"), optimize=True)
on(512, 512, .7).save(os.path.join(app, "icon-maskable-512.png"), optimize=True)
# opening picture, one per iPhone screen size (points x points @ scale), upright
SCREENS = [(375,667,2),(414,896,2),(375,812,3),(414,896,3),(390,844,3),(428,926,3),(393,852,3),(430,932,3),(402,874,3),(420,912,3),(440,956,3)]
for w, h, s in SCREENS:
    im = on(w * s, h * s, .78).quantize(200, dither=Image.Dither.FLOYDSTEINBERG)
    im.save(os.path.join(app, "open", f"{w}x{h}@{s}.png"), optimize=True)
