# Eris level art, version 2

Read from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), which was only read, never changed. Nothing was redrawn.
Kelly (Dec 28): "Use the new walls and columns throughout." "Build off of all of the artwork that you have right now."
The Eris pieces page is marked "NOT BUILT YET": apart from Kelly's three shared pieces, every Eris piece is still to make,
so the design's labeled placeholders and map sketches are used as they are ("use the labeled placeholder until then",
"use the sketch until then").
Every picture here was saved from a Figma render of its node at its own size (get_screenshot, contents only), because the
file's download links can't be reached from here.

## Kelly's walls and column (`walls/`), 160 x 160

| file | Figma symbol (node) | used for |
|---|---|---|
| wall-lamp | Shared / Lamp wall (instance 22:676629 of 17:178067) | the outside edge |
| hedge-pink | Shared / Pink flower hedge (instance 22:676617 of 17:177949) | every inside wall |
| col-grape | Shared / Grape column (instance 22:676782 of 17:178177) | X squares, picture 2 |

## The design's labeled placeholders (`standin/`, `push/`), 160 x 160, page "Eris · Pieces"

| file | Figma symbol (node) | what it stands in for |
|---|---|---|
| standin/garland | Eris / Torn garland (22:676644) | the fence |
| standin/wedding-cake | Eris / Wedding cake (22:676746) | X squares, picture 0 |
| standin/juice-jar | Eris / Juice jar (22:676764) | X squares, picture 1 |
| standin/wedding-table | Eris / Wedding table (22:676794) | the wedding table (B); drawn on its side once tipped over |
| standin/plate | Eris / Empty plate (22:676855) | the shrine |
| push/party-table | Eris / Party table (22:676683) | I squares, picture 0 |
| push/cake-stand | Eris / Cake stand (22:676704) | I squares, picture 1 |
| push/gift-box | Eris / Gift box (22:676724) | I squares, picture 2 |

Torn garland, corner (22:676662) isn't used: no map has a corner piece. The Hall floor (22:676837) is a placeholder too;
the new floor pack's Agora floor shows instead (AI assumption, below).

## Characters and pickups: the design's map sketches (`standin/`), from 164 x 123

- `eris.svg`: the biggest of the three Erises inside Eris / On the map: Eris (group 22:676888 in its Label frame
  22:676886), saved as the design's own vector drawing so it stays sharp at every size. The game draws it at every size
  (the design: "the same at every size"), on the card and in the god list too; her speech face is cut from it while the
  game runs. `eris-sketch.png` is the whole Label frame (Eris mouse size, goat size, filling the lane, without the round
  plate and name), and `eris-mouse.png`, `eris-goat.png` and `eris-lane.png` are the three cut apart, kept for reference.
- `apple.svg`: the drawing inside Eris / On the map: The apple (Label frame 22:676974), as vectors, cut to the drawing.
  `apple-sketch.png` and `apple.png` are the same as pictures, kept for reference.
- `fight-sketch.png` (Eris / On the map: Goat fight, Label frame 22:677000) and `fight.png`, cut to the drawing; kept for
  later, not drawn by the game (two goats butting heads are drawn as two goats with a star between them).

## The rest

- The ground: the new floor pack (`../terrain/floors.js`, Dec 28; Kelly: "I love your new floor packs. Use them
  throughout."). AI assumption, the picks for a wedding hall: Agora floor for the path, Mud (A) on the mud squares.
- `pen.png`: Persephone / Pen, summer (7:24979), borrowed (the design says so), the same file as persephone/art/pen.png.
- `clean/shep-*.png`: Kelly's shepherd, copied from circe-v2/art/clean/ (originally persephone/art/clean/).

## The goat (`goat/`)

Eris has no goat of her own yet (goats.md, Dec 28: "Girgentana" is an AI suggestion with no picture), so Kelly's original
Persephone goat stands in, copied from `/mnt/project-files/greek-v2-for-app/goats/persephone/`: `goat-stand.png`,
`goat-walk-1.png`, `goat-walk-2.png`, `goat-scared.png`, `goat-faint.png`. No pose is missing for what this level does;
these poses stand in: butting heads (the standing pose, facing each other, with a star drawn in code), eating at a tipped
table (the standing pose, with a crumb drawn in code), sure it is the fairest (the walking or standing pose, with a little
gold crown drawn in code), racing home (the walking pose).

## Drawn in code (AI assumption)

The wedding cake in the opening, the gold disc under the apple sketch and its glow, the dashed gold ring round an apple on
the ground, the pink glow behind Eris, the dashed ring when she fills the lane, the star over a fight, the gold crowns,
the crumbs, the tipped table's cake on the floor, and the rings of the toast scene.

## Still to draw (from the design's pieces page)

Eris (mouse size, goat size, filling the lane), the Girgentana goat, the apple, the goat fight, Torn garland and its
corner, Party table, Cake stand, Gift box, Wedding cake, Juice jar, Wedding table, Hall floor, Empty plate.
