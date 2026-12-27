"""Cut out and frame Kelly's art as tile pictures.  python3 make-tiles.py <folder of Figma exports>
Writes art/tiles.webp (all tile pictures on one sheet, 176 px each), tiles.js (their names), art/board (table and edge textures) and art/gods/<god>.webp (the whole portrait for the board)."""
import json, os, sys
import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from pieces import P, PACKS, GOD_PACK, LOOSE, TEX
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
def load(src):
    if src not in cache:
        if src.startswith("fig:"):
            n = src[4:]; im = Image.open(os.path.join(FIG, n + ".png")).convert("RGB")
            if n == "persephone": im = im.crop((22, 20, 378, 376)); c = Image.new("RGB", (400, 460), "white"); c.paste(im, (22, 20)); im = c
            if n == "boer-gold": im = im.crop((0, 0, 400, 419))
            cache[src] = cutout(im)
        else: cache[src] = Image.open(os.path.join(ROOT, src)).convert("RGBA")
    return cache[src]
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
def main():
    os.makedirs(OUT + "/gods", exist_ok=True); os.makedirs(OUT + "/board", exist_ok=True)
    col = {k: c for k, _, c, _ in PACKS}; cols = 11; rows = -(-len(P) // cols); atlas = Image.new("RGBA", (cols * S, rows * S)); big = 4
    for n, (id_, god, name, src, crop, kind) in enumerate(P):
        im = load(src); c = Image.new("RGBA", (S, S)); at = (n % cols * S, n // cols * S)
        framed = src.startswith("fig:") and crop and id_ not in LOOSE or id_ in ("hera",)
        if framed:   # a panel: square crop on the pack's colour, rounded, with a dark line
            x0, y0, x1, y1 = crop; w = max(x1 - x0, y1 - y0); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
            x0 = min(max(0, cx - w/2), max(0, im.width - w)); y0 = min(max(0, cy - w/2), max(0, im.height - w)); m = 3
            pic = im.crop((round(x0), round(y0), round(x0 + w), round(y0 + w))).resize((S - 2*m, S - 2*m), Image.LANCZOS)
            t = Image.new("RGB", (1, 1), col[GOD_PACK[god]]).getpixel((0, 0)); panel = Image.new("RGBA", pic.size, tuple(round(v * .55 + 255 * .45) for v in t) + (255,)); panel.alpha_composite(pic)
            mk = Image.new("L", (S * big, S * big)); ImageDraw.Draw(mk).rounded_rectangle((m*big, m*big, (S - m)*big, (S - m)*big), 20*big, 255); mk = mk.resize((S, S), Image.LANCZOS)
            full = Image.new("RGBA", (S, S)); full.paste(panel, (m, m)); full.putalpha(mk); c = full
            ln = Image.new("RGBA", (S * big, S * big)); ImageDraw.Draw(ln).rounded_rectangle((m*big, m*big, (S - m)*big, (S - m)*big), 20*big, outline=(43, 28, 22, 255), width=5*big); c.alpha_composite(ln.resize((S, S), Image.LANCZOS))
        else:
            im = trim(tidy(im.crop(crop) if crop else im)); pad = 3; k = min((S - 2*pad) / im.width, (S - 2*pad) / im.height)
            im = im.resize((max(1, round(im.width*k)), max(1, round(im.height*k))), Image.LANCZOS); c.alpha_composite(im, ((S - im.width)//2, (S - im.height)//2))
        atlas.paste(c, at)
    atlas.save(OUT + "/tiles.webp", quality=90, method=2)
    for god in sorted({p[1] for p in P} - {"goats"}):   # the whole portrait, for the side of the board
        f = trim(load("fig:" + god)); h = min(560, f.height); f = f.resize((round(f.width*h/f.height), h), Image.LANCZOS)
        f.quantize(255, method=Image.Quantize.FASTOCTREE, dither=1).save(f"{OUT}/gods/{god}.png")
    for k, (src, crop) in TEX.items():
        im = load(src) if not src.startswith("fig:") else Image.open(os.path.join(FIG, src[4:] + ".png")).convert("RGB").crop((12, 12, Image.open(os.path.join(FIG, src[4:] + ".png")).width - 12, Image.open(os.path.join(FIG, src[4:] + ".png")).height - 12))
        tex(im.crop(crop) if crop else im, k[0] == "f").save(f"{OUT}/board/{k}.png")
    data = {"size": S, "cols": cols, "tiles": [{"id": i, "god": g, "pack": GOD_PACK[g], "name": n, "kind": k} for i, g, n, _, _, k in P],
            "packs": [{"id": i, "name": n, "color": c, "reader": bool(r)} for i, n, c, r in PACKS]}
    open(os.path.join(OUT, "..", "tiles.js"), "w").write("// Made by tools/make-tiles.py from tools/pieces.py. Don't edit by hand.\n(typeof window === \"undefined\" ? globalThis : window).MJ_TILES = " + json.dumps(data, indent=0, ensure_ascii=False) + ";\n")
    print(len(P), "tiles")
if __name__ == "__main__": main()
