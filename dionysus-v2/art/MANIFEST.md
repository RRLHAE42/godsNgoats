# Dionysus level art, version 2

Every picture here is Kelly's art. Nothing was redrawn; the goat pictures were only padded and halved (below).

## Kelly's black Nigerian Dwarf goat (`goat/`)

Kelly (Dec 28): "Use my goat". From her Dionysus pieces (Figma "Greece", page "Dionysus · Pieces", the "Goat, ..." symbols
30:32 to 30:136), as cut out in `greek-v2-for-app/dionysus-goat/` with `poses.json`. Each picture is padded with clear space
at the top so it stands for 1.11 tiles of height (her `heightInTiles` for each pose), so the goat's body is one size in every
pose, then halved (about 280 px wide) for the game.

| file | her pose | shows when (AI assumption, from poses.json) |
|---|---|---|
| goat-stand | standing | waiting to be found, and in the pen |
| goat-walk-1, goat-walk-2 | walking 1 and 2 | following you |
| goat-spots-grapes | spots grapes | following you within 1.6 squares of purple grapes |
| goat-eat | eating | eating purple grapes, 2 s |
| goat-drunk | drunk | wobbling, 8 s |
| goat-dizzy | dizzy | after Kitty plays with it, 4 s |
| goat-yawn | yawning | nodding off and waking up (the first and last second of sleep) |
| goat-sleep | asleep | asleep, 7 s |

Stand-ins (her drawings for these are still to make; the design's "Pictures still to make"):
- scared: `goat-yawn` (her yawning goat, open-mouthed; the game shakes it)
- fainted: `goat-faint-standin` (her standing goat turned legs up)
- Kitty carrying this goat, Kitty playing with this goat: Kitty's own drawings from the Dionysus level, which carry the cream
  goat; the black goat is hidden while he holds it (`none.png`, a clear 2 x 2 picture).

## From the Dionysus level (`../dionysus/art/clean`), unchanged

Kelly's Dionysus page in "Gods and Goats – Persephone" (Dec 25), the same drawings as Figma "Greece", page "Dionysus ·
Pieces".
- `clean/sprites.png`: Dionysus (standing, walking, power pose), Kitty (standing, stalking, pouncing, carrying, playing) and the
  vine's growth strip (her frames 2 to 6: leafy, flowers, green grapes, purple grapes, withered), one sheet.
- `clean/dionysus.png`, `clean/dionysus-power.png`, `clean/kitty.png`: the card, the faces in speech, the bar's icon.
- `pieces/grape-wall.png` (Grapevine wall), `pieces/barrel-cracked.png` (Cracked barrel), `pieces/stone.png`,
  `pieces/crate.png`, `pieces/amphora.png`, `pieces/trellis.png` (the four that slide, letter J), `pieces/vat.png`
  (Crushed grape vat).

## From Hades version 2 (`../hades-v2/art/clean`)

`shep-*.png`: the shepherd.

## Stand-ins from other levels

- `pen.png`: Persephone's summer pen (the design uses "Persephone / Pen, summer").
- `shrine.png`: Kelly's Persephone shrine (the design: Shrine still to make).
- `fence-v2.png`, `fence-v2-along.png`: the shared fence v2 (the design: Vineyard rail still to make).

## Kelly's Dolphin wall and Grape column (saved Dec 28, `pieces/`)

Swapped in for the stand-ins (Dec 28), from `greek-v2-for-app/dionysus-pieces/` (cut out from the Greece Figma file, nothing
redrawn), 160 x 160 each:
- `pieces/wall-dolphin.png`: "Shared / Dolphin wall" (17:178103), the outside edge (`walls.edge`). Was: her grapevine wall with
  a dark wash.
- `pieces/col-grape.png`: "Dionysus / Grape column" (17:178377), the X columns, picture 0 (`walls.column`). Was: drawn in code.
The old stand-ins stay in god.js only as a fallback if a picture fails to load.

## From the shared terrain pack (`../terrain/art`)

`vineyard-path-1.png`, `vineyard-path-2.png` (the ground), `mud.png`, `wine-puddle.png` (where a barrel was).
