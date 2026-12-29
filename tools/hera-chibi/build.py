# cut Kelly's chibi strips into frames with one scale and one foot line per character (see MANIFEST)
import numpy as np, json, sys, os
from PIL import Image
SRC = "/home/user/chibi-cut"; OUT = sys.argv[1]
def load(n): return Image.open(os.path.join(SRC, n)).convert("RGBA")
def anchor_x(f, kind):
    a = np.asarray(f).astype(int); r, g, b, al = [a[..., k] for k in range(4)]
    ys, xs = np.where(al > 128); top, bot = ys.min(), ys.max()
    lum = .299 * r + .587 * g + .114 * b
    dark = (al > 200) & (lum < 70); dys = np.where(dark)[0]; foot = dys.max()
    band = np.zeros_like(al, bool); band[int(foot - (foot - top) * .12): foot + 1] = True
    if kind == "peacock": m = band & (al > 200) & (r > 190) & (g > 120) & (g < 210) & (b < 110)
    elif kind == "goat": m = band & (al > 200) & (lum < 120)
    else: m = band & (al > 200)
    mx = np.where(m)[1]
    return float(mx.mean()), int(foot)
def cut(img, cuts): return [img.crop((cuts[i], 0, cuts[i + 1], img.height)) for i in range(len(cuts) - 1)]
def place(frames, scale, kind, pad, H=None):
    """frames from one source: scale, put the anchor in the middle and the foot line `pad` px above the bottom"""
    sc = []
    for f in frames:
        f = f.resize((round(f.width * scale), round(f.height * scale)), Image.LANCZOS)
        ax, foot = anchor_x(f, kind)
        al = np.asarray(f)[..., 3]; ys, xs = np.where(al > 6)
        sc.append((f, ax, foot, xs.min(), xs.max(), ys.min(), ys.max()))
    half = max(max(ax - x0, x1 - ax) for f, ax, foot, x0, x1, y0, y1 in sc) + 3
    up = max(foot - y0 for f, ax, foot, x0, x1, y0, y1 in sc) + 3
    down = max(max(y1 - foot, 0) for f, ax, foot, x0, x1, y0, y1 in sc)
    if pad is None: pad = down + 2
    h = up + pad if H is None else H
    w = int(2 * half)
    out = []
    for f, ax, foot, *_ in sc:
        c = Image.new("RGBA", (w, int(h)))
        c.alpha_composite(f, (int(round(half - ax)), int(round(h - pad - foot))))
        out.append(c)
    return out, dict(w=w, h=int(h), pad=int(pad), up=int(up))
meta = {}
def save(name, frames, m, names):
    os.makedirs(os.path.join(OUT, name), exist_ok=True)
    for f, n in zip(frames, names): f.save(os.path.join(OUT, name, n + ".png"), optimize=True)
    for n in names: meta[name + "/" + n] = m
# Hera: crown to sandal is 420 px in every set (the old Hera picture's height)
hs = float(sys.argv[2]) if len(sys.argv) > 2 else 1
f, m = place([load("hera-stand.png")], 420 / 1225, "hera", None); save("hera", f, m, ["hera-chibi-stand"])
f, m = place(cut(load("hera-walk.png"), [0, 799, 1389]), 420 / 997, "hera", None); save("hera", f, m, ["hera-chibi-walk-1", "hera-chibi-walk-2"])
f, m = place(cut(load("hera-power.png"), [0, 800, 1600, 2400, 3200, 4000]), 420 / 750, "hera", None); save("hera", f, m, ["hera-chibi-jealous-%d" % i for i in range(1, 6)])
# peacock: the two strips share one scale (their heads are the same size)
PS = .5
f, m = place(cut(load("peacock-walk.png"), [0, 1025, 2100]), PS, "peacock", None); save("peacock", f, m, ["peacock-chibi-walk-1", "peacock-chibi-walk-2"])
f, m = place(cut(load("peacock-blink.png"), [0, 800, 1600, 2400]), PS * 700 / 800 * float(os.environ.get("FAN", "1.14")), "peacock", None); save("peacock", f, m, ["peacock-chibi-fan-open", "peacock-chibi-fan-half", "peacock-chibi-fan-shut"])
# Boer goat: the engine draws every goat picture at one height, so all share one canvas height, feet on the bottom row
GH = int(os.environ.get("GH", "262")); SS = float(os.environ.get("SS", ".33"))
f, m = place([load("boer-stand.png")], 240 / 523, "goat", 0, GH); save("goat", f, m, ["boer-chibi-stand"])
f, m = place(cut(load("boer-walk.png"), [0, 573, 1103]), 240 / 527, "goat", 0, GH); save("goat", f, m, ["boer-chibi-walk-1", "boer-chibi-walk-2"])
sc = cut(load("boer-scared.png"), [0, 822, 1599, 2400])
f, m = place(sc[1:], SS, "goat", 0, GH); save("goat", f, m, ["boer-chibi-scared-2-startled", "boer-chibi-scared-3-bolts"])
# the grazing goat in that strip is drawn smaller than the other two; brought up to the standing goat's size (AI assumption)
f, m = place(sc[:1], SS * float(os.environ.get("GZ", "1.18")), "goat", 0, GH); save("goat", f, m, ["boer-chibi-scared-1-grazes"])
json.dump(meta, open(os.path.join(OUT, "meta.json"), "w"), indent=1)
print(json.dumps(meta, indent=1))
