# labeled stand-ins made from Kelly's chibi Boer goat until she draws them (AI made, see MANIFEST "Stand-ins")
import numpy as np, os, sys
from PIL import Image
OUT = sys.argv[1]; APPLES = sys.argv[2]; G = os.path.join(OUT, "goat"); S = os.path.join(OUT, "stand-ins"); os.makedirs(S, exist_ok=True)
def gold(im, amt=1.0):
    a = np.asarray(im).astype(np.float32); rgb = a[..., :3]
    lum = (rgb @ np.array([.299, .587, .114], np.float32)) / 255
    # dark outline stays dark; the rest runs deep gold -> bright gold -> pale cream
    stops = np.array([[0, 26, 16, 8], [.35, 140, 88, 18], [.6, 228, 170, 40], [.8, 255, 214, 88], [1, 255, 246, 205]], np.float32)
    g = np.stack([np.interp(lum, stops[:, 0], stops[:, k]) for k in (1, 2, 3)], -1)
    out = a.copy(); out[..., :3] = rgb * (1 - amt) + g * amt
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))
for src, dst, amt in [("boer-chibi-stand", "boer-chibi-gold-stand", 1), ("boer-chibi-walk-1", "boer-chibi-gold-walk-1", 1),
                      ("boer-chibi-walk-2", "boer-chibi-gold-walk-2", 1), ("boer-chibi-stand", "boer-chibi-gold-turning", .55)]:
    gold(Image.open(os.path.join(G, src + ".png"))).save(os.path.join(S, dst + ".png"), optimize=True) if amt == 1 else gold(Image.open(os.path.join(G, src + ".png")), amt).save(os.path.join(S, dst + ".png"), optimize=True)
# eating a golden apple: her grazing goat with her apples at its mouth (whole, bitten, core)
gz = Image.open(os.path.join(G, "boer-chibi-scared-1-grazes.png")); al = np.asarray(gz)[..., 3]
ys, xs = np.where(al > 128); mx, my = xs.max(), ys.max()
for i, (ap, nm) in enumerate([("apple-whole", "1-eats"), ("apple-bitten", "2-swallows"), ("apple-core", "3-burps")]):
    c = gz.copy(); a = Image.open(os.path.join(APPLES, ap + ".png")).convert("RGBA")
    s = 64 / max(a.size); a = a.resize((round(a.width * s), round(a.height * s)), Image.LANCZOS)
    c.alpha_composite(a, (int(mx - a.width * .95), int(my - a.height)))
    c.save(os.path.join(S, "boer-chibi-apple-" + nm + ".png"), optimize=True)
print(sorted(os.listdir(S)))
