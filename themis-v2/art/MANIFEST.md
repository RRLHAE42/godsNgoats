# Themis level art, version 2

Read from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), which was only read, never changed. Nothing was redrawn.
Kelly (Dec 28): "Use the new walls and columns throughout." "Build off of all of the artwork that you have right now."
The Themis pieces page is marked "not built": apart from Kelly's three walls, every Themis piece is still to make, so the
design's labeled stand-ins and map sketches are used as they are ("use the labeled placeholder until then", "use the sketch
until then").

## Kelly's walls and column (`walls/`), 160 x 160

| file | Figma symbol (node) | used for | got from |
|---|---|---|---|
| wall-brick | Shared / Brick wall (17:178009) | the outside edge | exported here, 160 x 160 |
| hedge-laurel | Shared / Laurel hedge (17:177915) | every inside wall | the same file as nike-v2/art/walls/ (branch greek-v2-nike) |
| col-scroll | Shared / Scroll column (17:178131) | X squares, picture 2 | the same file as circe-v2/art/walls/ (branch greek-v2-circe) |

## The design's labeled stand-ins (`standin/`, `push/`), 160 x 160, page "Themis · Pieces"

| file | Figma symbol (node) | what it stands in for |
|---|---|---|
| standin/gate | Themis / Balance gate (22:646258) | the balance gate (a short cut; lifted when open; path at recess) |
| standin/rail | Themis / Stone rail (22:646278) | the fence |
| standin/rail-corner | Themis / Stone rail, corner (22:646296) | kept for later; no map uses a corner piece |
| push/weight-small | Themis / Small weight (22:646317) | I squares, picture 0 (weighs 1 goat on a pan) |
| push/weight-medium | Themis / Medium weight (22:646337) | I squares, picture 1 (weighs 2) |
| push/weight-big | Themis / Big weight (22:646357) | I squares, picture 2 (weighs 3) |
| standin/tripodbowl | Themis / Tripod bowl (22:646380) | X squares, picture 0 |
| standin/ruletablet | Themis / Rule tablet (22:646397) | X squares, picture 1 |
| standin/scalepan | Themis / Scale pan (22:646430) | the two pans (T) |
| standin/oracle | Themis / Oracle tripod (22:646486) | the shrine |

Court floor (22:646468) is a stand-in too; as the design says, the maps show the shared meadow path instead
(`../terrain/art/meadow-path-1/2/3.png`).

## Characters: the design's map sketches (`standin/`), 164 x 123

- `themis.png` (also `clean/themis.png`, for the god list and the Menu): the drawing inside Themis / On the map: Themis
  (its Label frame, 22:646518), without the round plate and name.
- `python.png`: the drawing inside Themis / On the map: Python (Label frame 22:646577).
Their speech faces are cut from these sketches while the game runs.

## The rest

- `mud.png`: Shared / Mud (7:24552), borrowed (the design says so), the same file as selene-v2/art/mud.png.
- `pen.png`: Persephone / Pen, summer (7:24979), borrowed, the same file as persephone/art/pen.png.
- `clean/shep-*.png`: Kelly's shepherd, copied from selene-v2/art/clean/ (originally persephone/art/clean/).

## The goat (`goat/`)

Themis has no goat of her own yet (goats.md, Dec 28: "LaMancha" is an AI suggestion with no picture), so Kelly's original
Persephone goat stands in, copied from `/mnt/project-files/greek-v2-for-app/goats/persephone/`: `goat-stand.png`,
`goat-walk-1.png`, `goat-walk-2.png`, `goat-scared.png`, `goat-faint.png`. Every pose this level uses is there; a goat
parked on a pan uses the standing pose.

## Drawn in code (AI assumption)

The rule book in the opening, the pans' weight numbers and blue or orange marks (also a dot on each gate), the low pan
sitting a little lower, Python's dashed ring and his sleeping z's, the bell's rings during the recess scene, and the flash
when a gate opens or shuts.

## Still to draw (from the design's pieces page)

Themis (seated, standing, ringing the bell), Python (coiling, 2 frames; asleep on a pan; moving over), the LaMancha goat,
Balance gate, Stone rail and its corner, Small, Medium and Big weight, Tripod bowl, Rule tablet, Scale pan, Court floor,
Oracle tripod.

## The ground

- The ground (Dec 28): Kelly's new floor pack, ../terrain/art/floors/ (Kelly: "I love your new floor packs. Use them throughout."): Sand path (the Agora stone under each scale pan), with Mud A on the mud squares and round edges (the floor picks are AI assumptions). `mud.png` here and the meadow path are no longer drawn. Before that: the shared Meadow path.
