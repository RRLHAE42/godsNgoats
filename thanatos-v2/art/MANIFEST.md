# Thanatos level art, version 2

Read from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), which was only read, never changed: each picture is the file's own render
of the piece (a read-only export of the node), saved as it is. Nothing was redrawn.
Kelly (Dec 28): "Use the new walls and columns throughout." "Build off of all of the artwork that you have right now."
Kelly has drawn nothing for Thanatos yet; the pieces page says "3 your art, 3 borrowed from your other art, 9 to generate",
status "NOT BUILT YET".

## Kelly's walls and column (`walls/`), 160 x 160, her new walls (page "Thanatos · Pieces" uses them)

| file | Figma symbol (node) | used for |
|---|---|---|
| wall-lily | Hades / White lily wall (17:178293), the same picture as ../hades-v2/art/walls/ | the outside edge |
| hedge-redberry | Shared / Red berry hedge (17:177993), exported for this level | every inside wall |
| col-lily | Hades / White lily column (17:178337), the same picture as ../hades-v2/art/walls/ | X squares, picture 2 |

## Labeled stand-ins (`stand-ins/`), 160 x 160 (design: "Pictures still to make, use the labeled placeholder until then")

| file | Figma symbol (node) | used for |
|---|---|---|
| boulder | Thanatos / Boulder (22:661667) | X squares, picture 0 |
| smalllamp | Thanatos / Small lamp (22:661685) | X squares, picture 1 (it glows at bedtime) |
| roundstone | Thanatos / Round stone (22:661604) | I squares (they slide), picture 0 |
| blankets | Thanatos / Folded blankets (22:661624) | I squares, picture 1 |
| flatstone | Thanatos / Flat stone (22:661644) | I squares, picture 2 |
| greyrope | Thanatos / Grey rope (22:661565); its label reads "Fence" | F (you hop it, goats can't) |
| greyrope-corner | Thanatos / Grey rope, corner (22:661583) | not used (no rope corners on these maps) |
| nightlight | Thanatos / Night light (22:661750); its label reads "Shrine" | S (shrines; they glow at bedtime) |

Which picture goes on which square is the design's formula (page "Thanatos · Maze, version 2", "Which picture goes on which
square"); see ../assets.js. A slide keeps its picture when it moves.

## Characters and pickups (`clean/`): the design's rough sketches ("use the sketch until then")

Each is the Label layer inside the design's "On the map" symbol, exported at 2x, without the round plate and the name tag;
the dashed ground line under each was cleared (rows below the drawing), then cropped to the drawing.

- `thanatos.png`: Thanatos / On the map: Thanatos (22:661779, layer 22:661782); 176 x 197.
- `boulder.png`: Thanatos / On the map: Sisyphus's boulder (22:661845, layer 22:661848); 211 x 147. It has motion lines on its
  left (rolling right); the game flips it as it rolls down toward the pen.
- `sack.png`: Thanatos / On the map: Sisyphus's sack (22:661859, layer 22:661862); 170 x 151 (the sack with a grumpy lump).
- `butterfly.png`: Thanatos / On the map: Butterfly (22:661873, layer 22:661876); 197 x 143. Its two frames (landing) are the
  one picture drawn wide and narrow in code.
- `shep-*.png`: the shepherd, copied from ../nike-v2/art/clean/ (from ../persephone/art/).

## The goat (`goats/`): Kelly's original Persephone goat, the stand-in

Kelly (Dec 28): "Just use my placeholder goat, the one from the original Persephone level, anywhere where I haven't defined a
god specific goat." No Thanatos goat is drawn ("Bagot" is the design's AI assumption, with no picture: "Black head and
shoulders, white behind"). Copied from /mnt/project-files/greek-v2-for-app/goats/persephone/: stand, walk 1, walk 2, scared,
fainted (200 pixels tall).
Missing for Thanatos (the design asks for: standing, walking 2 frames, fainted flat, snoring): any pose of its own. Stand-ins
in code: snoring is the fainted pose with "z"s drawn over it; asleep on its feet (bedtime) is the standing pose with pale blue
"z"s; tucked in by Thanatos is the fainted pose.

## The rest

- `pen.png`: Persephone / Pen, summer (the pieces page borrows Persephone's pen), copied from ../nike-v2/art/pen.png.
- The ground: Kelly's new floor pack, `../terrain/art/floors/` (terrain/floors.js): Mountain path in the evening (the design
  asks for "a flat pale grey meadow path"), Night path at bedtime, Mud A (AI assumption of this build, the picks). The
  design's Meadow path stand-in (Thanatos / Meadow path, 22:661732) is not used.
- Drawn in code until there is a picture: the warm bread in the opening, the boulder's dashed ring and its worn lane, the
  "z"s, the night-light glow at bedtime, the little timer over the sack while Thanatos is in it.
- Not drawn yet (pieces page): Thanatos's five poses (standing, walking 1 and 2, checking a list, saying sorry), the boulder's
  three (rolling 1 and 2, stopped). All exports were full size; nothing is waiting to be saved by hand.
