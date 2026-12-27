# Makes the goat pictures for sudoku/ from the game's own art (run from the repo root: python3 tools/sudoku-art.py).
# Each goat is set on the same 200x200 square, standing on the bottom edge, so every blanket can sit in one known place.
# Goats 1 to 8 are the goats already in the game. Goat 9, the Boer goat, is a STAND-IN: the gray goat recolored until Kelly draws one.
from PIL import Image
OUT = "sudoku/art/clean/"
def square(im):
    im = im.convert("RGBA"); im = im.crop(im.getbbox())
    k = min(200 / im.width, 200 / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    s = Image.new("RGBA", (200, 200)); s.paste(im, ((200 - im.width) // 2, 200 - im.height)); return s
atlas = Image.open("athena/art/clean/sprites.png")
SRC = {1: "persephone/art/clean/goat-idle.png", 2: atlas.crop((777, 464, 777 + 138, 464 + 150)), 3: "ahpuch/art/clean/goat-idle.png", 4: "sobek/art/clean/goat-idle.png",
       5: "tapio/art/clean/goat-idle.png", 6: "hades/art/clean/bone-goat.png", 7: "pan/art/clean/goat-idle.png", 8: "hades/art/clean/goat-idle.png"}
FAINT = {1: "persephone/art/clean/goat-faint.png", 6: "hades/art/clean/bone-goat-faint.png", 7: "pan/art/clean/goat-faint.png", 8: "hades/art/clean/goat-faint.png"}
for n, s in SRC.items(): square(Image.open(s) if isinstance(s, str) else s).save(f"{OUT}sudoku-goat-{n}.png", optimize=True)
for n, s in FAINT.items(): square(Image.open(s)).save(f"{OUT}sudoku-faint-{n}.png", optimize=True)
# the Boer stand-in: cream body, red-brown head
im = square(Image.open(SRC[1])); px = im.load()
for y in range(200):
    for x in range(200):
        r, g, b, a = px[x, y]
        if not a or max(r, g, b) - min(r, g, b) > 60: continue
        l = (r + g + b) / 3
        if not 45 < l < 200: continue
        head = y < 118 and x > 70 + max(0, 60 - y) * .3
        t = min(1, (l - 45) / 62)
        c = (168, 84, 44) if head else (250, 240, 220)
        lo = (90, 40, 22) if head else (196, 178, 150)
        px[x, y] = tuple(round(lo[i] + (c[i] - lo[i]) * t) for i in range(3)) + (a,)
im.save(OUT + "sudoku-goat-9.png", optimize=True)
