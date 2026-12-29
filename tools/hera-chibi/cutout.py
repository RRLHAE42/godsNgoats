# white background -> transparent, for Kelly's chibi PNGs that came without alpha (Hera, peacock)
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def cutout(src, dst):
    im = Image.open(src).convert("RGBA"); a = np.asarray(im).astype(np.float32)
    rgb = a[..., :3]; lum = rgb @ np.array([.299, .587, .114], np.float32)
    dark = lum < 110
    lab, n = ndi.label(~dark)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    # enclosed pure-white pockets (between curls, ribbon and staff) are background too
    mn = rgb.min(-1); spread = rgb.max(-1) - mn
    white = (mn > 240) & (spread < 10)
    sizes = ndi.sum(np.ones_like(lum), lab, index=np.arange(n + 1))
    wfrac = ndi.mean(white.astype(np.float32), lab, index=np.arange(n + 1))
    pocket = (wfrac > .85) & (sizes > 120); pocket[0] = False
    bg |= pocket[lab]
    # colour to alpha against white, inside the background only
    al = ((255 - rgb) / 255).max(-1)
    al = np.clip((al - .045) / .955, 0, 1)
    out = a.copy()
    safe = np.maximum(al, 1e-3)[..., None]
    col = np.clip(255 - (255 - rgb) / safe, 0, 255)
    out[..., :3] = np.where(bg[..., None], col, rgb)
    out[..., 3] = np.where(bg, al * 255, 255)
    Image.fromarray(out.round().astype(np.uint8)).save(dst)
for s, d in zip(sys.argv[1::2], sys.argv[2::2]): cutout(s, d); print("ok", d)
