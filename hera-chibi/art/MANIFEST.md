# Hera level, version 2 with Kelly's chibi art (Dec 29)

Kelly (Dec 29, voice): "And then can you bring in Hera's level, but with the new chibi art that I dropped in? So that we can also
show them a second god, because I think Hera's probably the closest to done outside of that."

This folder is ../hera-v2/ (kept as it is) with Hera, her peacock and the Boer goats swapped for Kelly's new chibi pictures.
The rules, the mazes, the walls, floors, apples, giant eye, trees, pen and shepherd are the same as Hera version 2.
Read from Figma "Greece" (cXOJouxRoPcuPFOIMucESh) only; nothing there was changed. Nothing was redrawn: the strips were cut into
frames, given one scale and one foot line per character, and (Hera, peacock, whose pictures came with a white background) the
white around them made clear.

## Kelly's chibi pictures used (`chibi/`)

| file | Figma layer (node) | where it shows |
|---|---|---|
| hera/hera-chibi-stand | Hera · Pieces / hera-chibi 1 (2:285755) | Hera standing, the start card, the god menu (also copied to clean/hera.png for the level menu) |
| hera/hera-chibi-walk-1, -2 | Hera · Pieces / hera-chibi-walk-2-frame 1 (2:285754) | Hera strolling |
| hera/hera-chibi-jealous-1 to -5 | Hera · Pieces / hera-chibi-jealous-power-up-5-frame 1 (2:285752) | the eye's scene ("Watch them, my darling."): the five pictures over 1.5 s, the last held (AI assumption); her speech face is cut from picture 1, her cross look (AI assumption) |
| peacock/peacock-chibi-walk-1, -2 | Hera · Pieces / hera-chibi-peacock-slow-walk-2-frame 1 (2:285969) | while calm, the peacock paces slowly to and fro across its square (AI assumption: about 6.5 s of every 11) |
| peacock/peacock-chibi-fan-open, -half, -shut | Hera · Pieces / hera-chibi-peacock-blink-3-frame 1 (2:285970) | then it fans its tail and blinks (open, half, shut); when it screams the tail's eyes open shut, half, open as the giant eye opens; fanned, eyes open, while the eye is open; shut again as it closes (AI assumptions). Its speech face, the top chip and the start card use the open fan |
| goat/boer-chibi-stand | style / boer-goat-chibi 1 (2:285984) | a goat standing, its speech face |
| goat/boer-chibi-walk-1, -2 | style / boer-goat-chibi-walk-2-frame 1 (68:8) | a goat walking |
| goat/boer-chibi-scared-2-startled | style / boer-goat-chibi-scared-3-frame 1 (68:9), picture 2 | a spooked goat, and a bolting goat where its run ends |
| goat/boer-chibi-scared-3-bolts | the same strip, picture 3 | a goat bolting; the end card when no goat got home |
| goat/boer-chibi-scared-1-grazes | the same strip, picture 1 (it grazes) | only inside the apple stand-ins below. Drawn smaller than the other two in her strip; brought up to the standing goat's size (AI assumption) |

Sizes (AI assumption, matched to Hera version 2 on screen): Hera is 1.55 squares from crown to sandal in every picture; the
walking peacock 0.95 squares from crest to feet, the fanned one at the same scale; every goat picture shares one canvas height,
feet on its bottom row, so the engine draws them all the same size. In each picture the feet are in the middle.

## Stand-ins (`stand-ins/`, made in code from Kelly's chibi goat until she draws them)

- `boer-chibi-apple-1-eats`, `-2-swallows`, `-3-burps`: a goat eating a golden apple = her grazing goat with her apples at its
  mouth (apple-whole, apple-bitten, apple-core).
- `boer-chibi-gold-stand`, `-gold-walk-1`, `-gold-walk-2`: a gold goat = her standing and walking goat tinted gold. Its speech face
  is cut from the gold stand.
- `boer-chibi-gold-turning`: the moment a goat turns gold = her standing goat half tinted.
- The peacock's scream has no chibi picture: it is her open fan with the gold rings drawn in code (as in version 2).

## Left to draw (chibi)

- Boer goat eating a golden apple (eats, swallows, burps)
- Gold Boer goat: standing, walking (strut), turning gold
- Peacock screaming (optional; the open fan stands in)
- Still from version 2: Gold railing, Shrine, Orchard path (their labeled stand-ins show)

---

The rest of this file is Hera version 2's manifest, unchanged; the Boer goat, Hera and peacock pictures it lists are not in this
folder (they stay in ../hera-v2/art/).

# Hera level art, version 2

Kelly's art, exported from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), which was only read, never changed. Nothing was redrawn.
Kelly (Dec 28): "Use the new walls and columns throughout." "Build off of all of the artwork that you have right now."

## Walls and columns (`walls/`), 160 x 160, page "Hera · Pieces" and Kelly's walls

| file | Figma symbol (node) | used for |
|---|---|---|
| wall-redleaf | Shared / Red leaf wall (17:178055) | the outside edge |
| hedge-peacock | Hera / Peacock hedge (7:54517) | every inside wall |
| col-goldleaf | Hera / Gold leaf column (7:54644) | columns (X), picture 0 |
| col-peacock | Hera / Peacock column (7:54661) | columns (X), picture 1 |

## The six slides (`push/`), 160 x 160 (Kelly's moveable walls pack)

| file | Figma symbol (node) |
|---|---|
| marble | Hera / Marble block (7:54571) |
| applebasket | Hera / Apple basket (7:54581) |
| chest | Hera / Chest (7:54591) |
| vase | Hera / Vase (7:54601) |
| planter | Hera / Planter (7:54611) |
| cushions | Hera / Cushions (7:54621) |

Which picture stands on which square is the design's formula (page "Hera · Maze, version 2", "Which picture goes on which
square"); see ../assets.js. A slide keeps its picture when it moves.

## The rest

- `apple-tree.png`: Hera / Golden apple tree (7:54634), 179 x 184.
- `clean/hera.png`: the art inside Hera / On the map: Hera (7:72535), without its round plate, 244 x 420.
- `clean/peacock.png`: the art inside Hera / On the map: Peacock (7:72544), without its plate, 560 x 313.
- `goats/`: Kelly's Boer goat (her picture and her breed), cut out by another session into
  /mnt/project-files/greek-v2-for-app/goats/hera/ from Kelly's Persephone Figma file: stand, walk 1 and 2, the bolt strip
  (calm, startled, rears, leaps, runs), the apple strip (eats, swallows, burps) and the golden strut (1 to 4). Made smaller
  here (240 pixels tall); each strip is padded to one height so its poses keep their sizes against each other.
- `pen.png`: Persephone / Pen, summer (the design uses Persephone's pen), copied from ../persephone/art/pen.png.
- `clean/shep-*.png`: the shepherd, copied from ../persephone/art/.
- From the shared terrain pack: `../terrain/art/meadow-path-1/2/3.png` (the design's maps use the Meadow path) and
  `../terrain/art/mud.png`.

## Kelly's golden apples and giant eye (saved Dec 28)

From `greek-v2-for-app/hera-pieces/` (Kelly's Hera page in the Persephone Figma file, cut out, nothing redrawn). They replace
what the level drew in code.

- `apples/`: all nine of her golden apples, copied as they are. Where they show (AI assumption):
  - `apple-pile.png`: the heap of golden apples by Hera in the opening.
  - `apple-whole.png` and `apple-core.png`: the apples-left count under a tree once goats have eaten from it (a whole apple
    for each one left, a core for each eaten). Was: gold and gray dots.
  - Not used yet: apple-bitten, apple-cursed, apple-glowing, apple-half-green, apple-rotten, apple-with-ribbon (there's no
    gold-goat apple icon in this level to put one on).
- `eye/giant-eye-shut.png`, `giant-eye-opening.png`, `giant-eye-open.png`: the eye from her peacock power strip, about 200 px
  wide. Its glow was cut flat at the bottom where the peacock's crest began, so these copies fade the bottom quarter or so to
  clear (an eased fade, starting just under the lower lid); the originals in hera-pieces are unchanged. The eye opens shut ->
  opening -> open and shuts the same way back (AI assumption on the timing: a quarter second each side of opening), at one
  scale for all three, and fades in and out. Was: an eye drawn in code. It no longer looks toward the shepherd (her picture
  has a fixed pupil).

## Still to make (a labeled stand-in shows; design: "use the labeled placeholder until then")

- `stand-ins/gold-railing.png`: the design's labeled stand-in for the Gold railing (Hera / Gold railing, 7:54531; its label
  reads "Fence").
- `stand-ins/shrine.png`: the design's labeled stand-in for Hera's Shrine (Hera / Shrine, 7:54741).
- Orchard path: not drawn yet; the Meadow path is used, as on the design's maps.
- Drawn in code until there is a picture: the gold glow under gold goats. (The giant eye and the golden apples are Kelly's
  pictures since Dec 28, below.)
- Not used: Gold railing, corner (no railing corners on these maps), Fountain (the design's version 2 uses the columns).
