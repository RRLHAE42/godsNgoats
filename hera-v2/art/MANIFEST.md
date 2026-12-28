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
