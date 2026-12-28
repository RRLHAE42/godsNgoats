# Nike level art, version 2

Read from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), which was only read, never changed: each picture is the file's own render
of the piece (a read-only screenshot of the node), saved as it is. Nothing was redrawn.
Kelly (Dec 28): "Use the new walls and columns throughout." "Build off of all of the artwork that you have right now."
Kelly has drawn nothing for Nike yet; the pieces page says "3 your art, 3 borrowed from your other art, 10 to generate."

## Kelly's walls and column (`walls/`), 160 x 160, her new walls (page "Nike · Pieces" uses them)

| file | Figma symbol (node) | used for |
|---|---|---|
| wall-greekkey | Shared / Greek key wall (17:178033), the same picture as ../athena-v2/art/walls/ | the outside edge |
| hedge-laurel | Shared / Laurel hedge (17:177915) | every inside wall |
| col-plain | Shared / Plain column (17:178119) | X squares, picture 2 |

## Labeled stand-ins (`stand-ins/`), 160 x 160 (design: "Pictures still to make, use the labeled placeholder until then")

| file | Figma symbol (node) | used for |
|---|---|---|
| victoryjar | Nike / Victory jar (22:509916) | X squares, picture 0 |
| chariotwheel | Nike / Chariot wheel (22:509934) | X squares, picture 1 |
| prizejar | Nike / Prize jar (22:509855) | I squares (they slide), picture 0 |
| ribbonbox | Nike / Ribbon box (22:509875) | I squares, picture 1 |
| winnersstep | Nike / Winner's step (22:509894) | I squares, picture 2 |
| flagrope | Nike / Flag rope (22:509816); its label reads "Fence" | F (you hop it, goats can't) |
| torchaltar | Nike / Torch altar (22:510020); its label reads "Shrine" | S (shrines) |
| finishline | Nike / Finish line (22:509968) | L, in front of the pen's gate |

Which picture goes on which square is the design's formula (page "Nike · Maze, version 2", "Which picture goes on which
square"); see ../assets.js. A slide keeps its picture when it moves.

## Characters and pickups (`clean/`): the design's rough sketches ("use the sketch until then")

- `nike.png`: the drawing inside Nike / On the map: Nike (22:510049), its Label layer (22:510052), without the round plate,
  the name tag and the dashed ground line; 88 x 101.
- `chariot.png`: the same from Nike / On the map: Zeus's chariot (22:510112, layer 22:510115); 147 x 95.
- `wreath.png`: the same from Nike / On the map: Victory wreath (22:510148, layer 22:510151); 82 x 91.
- `shep-*.png`: the shepherd, copied from ../hera-v2/art/clean/ (from ../persephone/art/).

## The goat (`goats/`): Kelly's original Persephone goat, the stand-in

Kelly (Dec 28): "Just use my placeholder goat, the one from the original Persephone level, anywhere where I haven't defined a
god specific goat." No Nike goat is drawn ("Alpine" is the design's AI assumption, with no picture). Copied from
/mnt/project-files/greek-v2-for-app/goats/persephone/: stand, walk 1, walk 2, scared, fainted (200 pixels tall).
Missing for Nike: any pose of its own; nothing with the wreath on (the wreath is drawn over the goat's head in code).

## The rest

- `pen.png`: Persephone / Pen, summer (the pieces page borrows Persephone's pen), copied from ../hera-v2/art/pen.png.
- From the shared terrain pack: `../terrain/art/meadow-path-1/2/3.png` (design: "Until it is made, the maps show the shared
  meadow path"; the Race track stand-in is not used) and `../terrain/art/mud.png` (Mud · Persephone, borrowed).
- Drawn in code until there is a picture: the picnic basket in the opening, the chariot's sparks and its dashed ring, the
  wheel ruts along its lap, the glow under the wreath.
- Not used: Flag rope, corner (no rope corners on these maps), Race track (the meadow path stands in, as on the design's maps).
- Not drawn yet (pieces page): Nike's four poses (standing, flying 1 and 2, crowning a winner), the chariot's three
  (racing 1 and 2, turning a corner).
