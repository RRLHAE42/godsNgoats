"""Cut out and frame Kelly's art as tile pictures.  python3 make-tiles.py <folder of Figma exports>
Writes art/tiles/<god>.webp (each god's tile pictures on one sheet, 176 px each), tiles.js (their names), art/board (table and edge textures) and art/gods/<god>.png (the whole portrait for the board)."""
import json, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from pieces import G, PACKS, GOD_PACK, TEX, RUN
ROOT = os.path.join(HERE, "..", ".."); FIG = sys.argv[1]; OUT = os.path.join(HERE, "..", "art")
S = 176
def components(mask):
    lab, n = ndimage.label(mask); H, W = mask.shape
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        ys, xs = np.nonzero(lab[sl] == i); ys, xs = ys + sl[0].start, xs + sl[1].start
        yield ys, xs, bool((ys == 0).any() or (xs == 0).any() or (ys == H - 1).any() or (xs == W - 1).any())
def cutout(im):
    a = np.asarray(im.convert("RGB")).astype(float); lo, hi = a.min(2), a.max(2)
    white = (lo >= 243) & (hi - lo <= 9); alpha = np.ones(white.shape)
    for ys, xs, edge in components(white):
        if edge or (len(ys) >= 70 and np.median(lo[ys, xs]) >= 249): alpha[ys, xs] = 0
    # soften the pale fringe beside what was cleared
    near = np.zeros_like(white); clear = alpha == 0
    near[1:] |= clear[:-1]; near[:-1] |= clear[1:]; near[:, 1:] |= clear[:, :-1]; near[:, :-1] |= clear[:, 1:]
    f = near & ~clear; k = np.clip((255 - lo) / 170, 0, 1); alpha[f] = k[f]
    rgb = a.copy(); t = np.maximum(alpha, .02)[..., None]; rgb = np.where(f[..., None], np.clip((a - 255 * (1 - t)) / t, 0, 255), rgb)
    return Image.fromarray(np.dstack([rgb, alpha * 255]).astype("uint8"), "RGBA")
cache = {}
def load(src, god):
    key = (src, god)
    if key not in cache:
        if src.startswith("fig:"):
            n = src[4:]; im = Image.open(os.path.join(FIG, n + ".png")).convert("RGB")
            if n == "persephone": im = im.crop((22, 20, 378, 376)); c = Image.new("RGB", (400, 460), "white"); c.paste(im, (22, 20)); im = c
            if n == "boer-gold": im = im.crop((0, 0, 400, 419))
            cache[key] = im if n.startswith("xibalba") else cutout(im)
        else: cache[key] = Image.open(os.path.join(ROOT, src if src.startswith("terrain/") else f"{god}/art/{src}")).convert("RGBA")
    return cache[key]
# A stand-in sketch, line art on cream: found on the god's "Draw list v2" sheet, then coloured so eleven sketches tell apart at a glance.
TINT = ["", "#f0a92e", "#4f9fd8", "#dc5f52", "#9478d2", "#3fae86", "#b3bd3c"]
def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
def sketch(god, n, crop, tint):
    im = Image.open(os.path.join(FIG, "dl", god + ".png")).convert("RGB"); a = np.asarray(im).astype(int); m = ndimage.binary_closing(abs(a - [0xF4, 0xEE, 0xDC]).max(2) <= 3, iterations=2); lab, _ = ndimage.label(m)
    cards = [(s[0].start, s[1].start) for i, s in enumerate(ndimage.find_objects(lab), 1) if (lab[s] == i).sum() > 20000]; cards.sort(key=lambda c: (c[0] // 40, c[1])); y, x = cards[n]
    x0, y0, x1, y1 = crop; g = im.crop((x + 14 + x0, y + 14 + y0, x + 14 + x1, y + 14 + y1)).convert("L"); k = 520 / max(g.size); g = np.asarray(g.resize((round(g.width * k), round(g.height * k)), Image.BICUBIC)).astype(float)
    ink = np.clip((172 - g) / 60, 0, 1)[..., None]; fill = np.clip((229 - g) / 12, 0, 1)[..., None]; c = rgb(TINT[tint]); paper = c * .34 + 255 * .66; body = c * .92 + 255 * .08
    full = np.tile(paper, (560, 560, 1)); px = (paper * (1 - fill) + body * fill) * (1 - ink) + rgb("#2b1c16") * ink; oy, ox = (560 - g.shape[0]) // 2, (560 - g.shape[1]) // 2; full[oy:oy + g.shape[0], ox:ox + g.shape[1]] = px
    return Image.fromarray(full.astype("uint8")).convert("RGBA")
def tidy(im):   # drop crumbs of a neighbouring drawing that the old cutouts left at the edge
    a = np.asarray(im).copy(); lab, n = ndimage.label(a[..., 3] > 24, np.ones((3, 3))); size = np.bincount(lab.ravel()); H, W = lab.shape
    for i in set(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]) - {0}:
        if size[i] < .02 * H * W: a[lab == i] = 0
    return Image.fromarray(a, "RGBA")
def trim(im):
    b = im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox(); return im.crop(b)
def tex(im, frame):
    im = im.convert("RGBA"); b = im.getchannel("A").point(lambda v: 255 if v > 200 else 0).getbbox(); im = im.crop(b)
    if frame: d = round(min(im.size) * .1); im = im.crop((d, d, im.width - d, im.height - d))   # inside the organic edge, so it repeats
    bg = Image.new("RGBA", im.size, (30, 26, 20, 255)); bg.alpha_composite(im); return bg.convert("RGB").resize((112, 112), Image.LANCZOS)
def rounded(pic):   # a square picture with rounded corners and a dark line
    big, m = 4, 3; pic = pic.resize((S - 2*m, S - 2*m), Image.LANCZOS); box = (m*big, m*big, (S - m)*big, (S - m)*big)
    mk = Image.new("L", (S * big, S * big)); ImageDraw.Draw(mk).rounded_rectangle(box, 20*big, 255); full = Image.new("RGBA", (S, S)); full.paste(pic, (m, m)); full.putalpha(mk.resize((S, S), Image.LANCZOS))
    ln = Image.new("RGBA", (S * big, S * big)); ImageDraw.Draw(ln).rounded_rectangle(box, 20*big, outline=(43, 28, 22, 255), width=5*big); full.alpha_composite(ln.resize((S, S), Image.LANCZOS)); return full
def square(im, crop):
    x0, y0, x1, y1 = crop or (0, 0, *im.size); w = min(max(x1 - x0, y1 - y0) if crop else min(im.size), *im.size); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    x0 = min(max(0, cx - w/2), max(0, im.width - w)); y0 = min(max(0, cy - w/2), max(0, im.height - w)); return im.crop((round(x0), round(y0), round(x0 + w), round(y0 + w)))
def draw(god, src, crop, style, colour):
    if src.startswith("sk:"): return rounded(sketch(god, int(src[3:]), crop, style))
    im = load(src, god)
    if style == "p":
        pic = square(im, crop); t = rgb(colour); panel = Image.new("RGBA", pic.size, tuple(round(v * .55 + 255 * .45) for v in t) + (255,)); panel.alpha_composite(pic); return rounded(panel)
    if style == "t":
        pic = square(im, crop).convert("RGBA"); d = round(pic.width * .02); bg = Image.new("RGBA", pic.size, (30, 26, 20, 255)); bg.alpha_composite(pic); return rounded(bg.crop((d, d, bg.width - d, bg.height - d)))
    im = trim(tidy(im.crop(crop) if crop else im)); pad = 3; k = min((S - 2*pad) / im.width, (S - 2*pad) / im.height); c = Image.new("RGBA", (S, S))
    im = im.resize((max(1, round(im.width*k)), max(1, round(im.height*k))), Image.LANCZOS); c.alpha_composite(im, ((S - im.width)//2, (S - im.height)//2)); return c
COLS = 6
def one(god):
    col = {k: c for k, _, c, _ in PACKS}[GOD_PACK[god]]; l = G[god]; sheet = Image.new("RGBA", (COLS * S, -(-len(l) // COLS) * S))
    for n, (_, _, src, crop, style) in enumerate(l): sheet.paste(draw(god, src, crop, style, col), (n % COLS * S, n // COLS * S))
    sheet.save(f"{OUT}/tiles/{god}.webp", quality=90, method=2)
    if not l[0][2].startswith("sk:"):   # the whole portrait, for the side of the board
        f = trim(load("fig:" + god, god)); h = min(560, f.height); f = f.resize((round(f.width*h/f.height), h), Image.LANCZOS); f.quantize(255, method=Image.Quantize.FASTOCTREE, dither=1).save(f"{OUT}/gods/{god}.png")
def board(k):
    src, crop = TEX[k]; god = k.split("-")[1]
    if src.startswith("fig:"): im = Image.open(os.path.join(FIG, src[4:] + ".png")).convert("RGB"); im = im if crop else im.crop((12, 12, im.width - 12, im.height - 12))
    else: im = Image.open(os.path.join(ROOT, src)).convert("RGBA")
    tex(im.crop(crop) if crop else im, k.startswith("edge")).save(f"{OUT}/board/{k}.png")
def run(god):
    o = Image.new("RGBA", (260, 110))
    for n, (src, crop) in enumerate(RUN[god]):
        im = load(src, god); im = trim(tidy(im.crop(crop) if crop else im)); k = min(126 / im.width, 106 / im.height); im = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS); o.alpha_composite(im, (n*130 + (130 - im.width)//2, 108 - im.height))
    o.save(f"{OUT}/run/{god}.png")
def main():
    for d in ("gods", "board", "tiles", "run"): os.makedirs(f"{OUT}/{d}", exist_ok=True)
    with ProcessPoolExecutor() as ex: list(ex.map(one, sorted(G, key=lambda g: -len(G[g])))); list(ex.map(board, TEX)); list(ex.map(run, RUN))
    data = {"size": S, "cols": COLS, "tiles": [{"id": i, "god": g, "n": n, "name": name, **({"sketch": True} if src.startswith("sk:") else {})} for g, l in G.items() for n, (i, name, src, _, _) in enumerate(l)],
            "packs": [{"id": i, "name": n, "color": c, "reader": bool(r)} for i, n, c, r in PACKS]}
    open(os.path.join(OUT, "..", "tiles.js"), "w").write("// Made by tools/make-tiles.py from tools/pieces.py. Don't edit by hand.\n(typeof window === \"undefined\" ? globalThis : window).MJ_TILES = " + json.dumps(data, ensure_ascii=False).replace('{"id"', '\n{"id"') + ";\n")
    print(len(data["tiles"]), "tiles")
if __name__ == "__main__": main()
