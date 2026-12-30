#!/usr/bin/env python3
"""Makes a packed Game folder smaller without changing how it looks.   share-pictures.py <Game folder>
Every .png is pressed again (the picture stays the same), and a file that is there more than once is kept once: same.txt lists the
copies, and the project's own build step "Put the shared pictures back" makes them again inside the app."""
import hashlib, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

def press(p):
    import oxipng
    b = p.read_bytes(); o = oxipng.optimize_from_memory(b, level=6, optimize_alpha=False, strip=oxipng.StripChunks.all())
    if len(o) < len(b): p.write_bytes(o)

if __name__ == "__main__":
    game = Path(sys.argv[1]); size = lambda: round(sum(f.stat().st_size for f in game.rglob("*") if f.is_file()) / 1e6, 1); a = size()
    home = game / "persephone-a/persephone-a"          # Persephone A names every picture in full, so the ones that no file names are early copies
    if home.is_dir():
        code = "".join(f.read_text() for f in home.iterdir() if f.is_file()); assert '"art/clean/' in code
        for p in (home / "art").rglob("*.png"):
            if str(p.relative_to(home)) not in code: p.unlink()
    first, same = {}, []
    for p in sorted(f for f in game.rglob("*") if f.is_file() and f.stat().st_size > 2000):
        k = hashlib.sha256(p.read_bytes()).hexdigest(); at = str(p.relative_to(game)); assert "|" not in at and "\n" not in at
        if k in first: same.append(f"{at}|{first[k]}"); p.unlink()
        else: first[k] = at
    (game / "same.txt").write_text("".join(s + "\n" for s in same)); b = size()
    try: import oxipng
    except ImportError: print("pictures not pressed again: oxipng isn't here")
    else:
        with ProcessPoolExecutor() as ex: list(ex.map(press, sorted(game.rglob("*.png")), chunksize=4))
    print(f"{a} MB, {b} with every copy once ({len(same)} copies), {size()} pressed")
