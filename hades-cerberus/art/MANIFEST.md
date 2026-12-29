# Hades level art, Cerberus boss (Dec 29; a copy of the skeleton goats level)

Every picture here is Kelly's art, the same files as hades-bones/art. Nothing was added or redrawn for the Cerberus boss.

## Cerberus boss (Dec 29)

- `clean/dog-eat.png` is kept but no longer shown in play (Cerberus eats nobody now). It is still listed in assets.js.
- Drawn in code until Kelly draws them (god.js, `drawCake` and `drawSleeping`); with `?notes=1` each shows a small
  "(stand-in)" label in the game:
  - Cerberus' honey cake: a round dark honey cake with a purple drizzle, a red poppy and a little "z". Made to look nothing
    like Circe's honey cake (`circe-v2/art/clean/cake.png`, a layered cake on a plate with a bee), which is left alone.
  - Sleeping Cerberus: his standing picture (`clean/dog.png`) squashed low and darkened, with purple "z"s rising.
- Poses with no picture yet: Cerberus asleep; Cerberus leading his herd (his walk frames are used); the goats in his herd
  (the plain walk frames, with a red ring at their feet drawn in code); the shepherd carrying the cake (the cake is drawn
  by his hand).

# Hades level art, skeleton goats (Dec 29; a copy of version 2)

Every picture here is Kelly's art. Nothing was redrawn.

## Added Dec 29 for the skeleton goats

- `clean/bone-goat-faint-130.png`: Kelly's `bone-goat-faint.png` (200 x 126) with 4 clear rows added on top, to 200 x 130,
  the size of her fainted goat, so both are drawn at one scale and the switch doesn't jump. No pixel of hers changed. The
  original stays beside it, unused.
- `goats-grey/`: Kelly's grey spotted Persephone goat (stand, walk 1, walk 2, scared, faint), copied unchanged from
  `greek-v2-for-app/goats/persephone/`, for the regular-goat swap (assets.js, REGULAR_GOAT = "grey"). Not used by default.
  `goats-grey/goat-faint-130.png` is her grey fainted goat (200 x 123) with 7 clear rows added on top, to 200 x 130, so it is
  drawn at the skeleton's scale (no pixel of hers changed). The skeletons keep the Hades goat's red scarf and trident badge, so
  with the grey goat the scarf turns from red to orange at the switch.
- Skeleton poses that have no picture: a skeleton has no pose of its own for bolting out of the pen (the walk frames are
  used, as for the regular goat), being eaten (it vanishes in a puff, as the regular goat does), or standing in the pen
  (stand). The regular goat has none of these either.

## Kelly's new underworld walls and columns (`walls/`)

Kelly (Dec 28): "Use the new walls and columns throughout." These come from Figma "Greece" (cXOJouxRoPcuPFOIMucESh),
page "Hades · Pieces". Each was exported at its own size (160 x 160, transparent corners) from the symbol named below.
That file was only read, never changed.

| file | Figma symbol (node) | used for |
|---|---|---|
| wall-greenkey | Hades / Green key wall (17:178233) | outside edge |
| wall-cracked | Hades / Cracked wall (17:178223) | outside edge and inside walls (the plain one repeats so the rest stand out) |
| wall-ghost | Hades / Ghost wall (17:178243) | outside edge |
| wall-greenfire | Hades / Green fire wall (17:178253) | outside edge |
| wall-skull | Hades / Skull wall (17:178303) | outside edge |
| wall-pomegranate | Hades / Pomegranate wall (17:178263) | inside walls |
| wall-rivercoin | Hades / River and coin wall (17:178283) | inside walls |
| wall-cerberus | Hades / Cerberus wall (17:178273) | inside walls |
| wall-lily | Hades / White lily wall (17:178293) | inside walls |
| col-fallen-ghost | Hades / Fallen column with a ghost (7:53364) | columns (X) |
| col-greenfire | Hades / Column with green fire (7:53382) | columns (X) |
| col-skullbone | Hades / Skull and bone column (7:53400) | columns (X) |
| col-cerberus | Hades / Cerberus column (17:178367) | columns (X) |
| col-broken | Hades / Broken green column (17:178347) | columns (X) |
| col-pomegranate | Hades / Pomegranate column (17:178357) | columns (X) |
| col-lily | Hades / White lily column (17:178337) | columns (X) |
| col-green | Hades / Green column (17:178317) | columns (X) |
| col-greenscroll | Hades / Green scroll column (17:178327) | columns (X) |

Which picture stands on which square is the design's formula (page "Hades · Maze, version 2", "Which picture goes on which
square"); see assets.js.

## From the Hades level (`../hades/art`), unchanged

Kelly's Hades page in "Gods and Goats – Persephone" (Aah53Nev23jNYUcd8vAA3H); `../hades/art/MANIFEST.md` lists each frame.
Copied here so this folder stands on its own (the Hades level keeps its own copies).

- `clean/`: the characters with the Dec 23 white cleanup (goats, skeleton goats, Cerberus, Hades and his poses, Persephone,
  the shepherd).
- `hedge-thorns.png` (thorns in the lanes while Hades is alone), `hedge-leaves.png` (with Persephone).
- `lava.png` (Hades alone), `pond-small/medium/large.png` and their `-p` versions (the rivers, alone and with Persephone),
  `shrine.png` / `shrine-p.png`, `pen.png`, `fence-1.png` (straight) and `fence-2.png` (corner, not on these maps).

## The herd: Kelly's own Hades goat (checked Dec 28, batch 1)

The goats in `clean/` are Kelly's Hades goat (dark brown, ember swirl blanket, red scarf, trident badge) from her Hades page,
the same pictures, pixel for pixel, as the cut-outs in the project files `greek-v2-for-app/goats/hades/` (see goats.md there):
`goat-idle` = goat-stand, `goat-walk-a`/`-b` = goat-walk-1/-2, `goat-scared`, `goat-faint`; and for Hades' power-up
`bone-goat` = skeleton-stand, `bone-goat-walk-a`/`-b` = skeleton-walk-1/-2, `bone-goat-yell` = skeleton-scared,
`bone-goat-faint` = skeleton-faint. Nothing to switch.

## From the shared terrain pack (`../terrain/art`)

`ash-floor-v2.png` (the floor Kelly asked for on Dec 23), `pink-lava.png` (the first 4 seconds with Persephone),
`hardened-lava.png` (then), `kit/push-wall.png` (the shared push-wall sign).

## Still to make (a labeled stand-in shows)

- Underworld mud (design: "Pictures still to make, use the labeled placeholder until then: Underworld mud"): drawn in code
  as the lavender dashed square labeled "Mud" from the Pieces page.
- The pomegranate pie in the opening (AI assumption, drawn in code).
- Not used: Thorn wall and Leaf wall (the old outside edge; the new walls make the edge now), Lava, cold and grey, Your first
  floor, Grey boulder (the columns replace it), Large river (no 6 x 3 river on these maps).
