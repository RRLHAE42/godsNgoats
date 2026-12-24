# Tapio level art

From Kelly's Figma file "Gods and Goats – Persephone" (Aah53Nev23jNYUcd8vAA3H), page "Tapio".
Backgrounds keyed out; sheets split into frames.

| file | Figma layer (node) |
|---|---|
| tapio, tapio-walk-a/b, tapio-magic | "tapio" 12:2562, "tapio walk" 19:6 (2 poses), "tapio magic" 19:7 |
| mist | "mist" 19:46 (tiled over the map while the mist is up) |
| goat-idle, goat-walk-a/b, goat-yell, goat-rear, goat-charge-start | 19:8, "goat walk" 19:9 (2 poses), 19:10, 19:11, 19:12 |
| goat-run-1..5 | "goat run" 19:13 (5 poses; the first, a standing pose, is not used) |
| goat-boulder-smash, goat-hedge-smash, goat-shepherd-smash | 19:19, 19:20, 19:41 |
| shepherd-down, shepherd-up | "shepherd recover" 19:43 (2 poses) |
| tree-spruce, tree-twin, tree-pine, tree-log, tree-stump, tree-snow | "tree blocks" 19:5 (6 tiles; the snowy spruce is not used) |
| hedge, boulder, floor | 19:4, "bulder" 19:15, "floor inspo" 19:14 |
| pen | borrowed from the Cernunnos page, 12:2558 (the Tapio page has no pen) |

## Dec 23 white cleanup (character frames), in `clean/`

Kelly (Dec 23): "in a lot of the characters in the walks and stuff, you masked it right, but you left little clips of white
throughout. Can you refine clipping masks to remove all of the excess white where you have it?"

The first cutout cleared white from the picture's edges only, so white enclosed by the outline stayed (between legs, between
a staff and the body, inside smoke, under a belly), and a pale fringe stayed along the outline. Cleaned copies of
24 character frames are in `clean/`, same names; Kelly's files here are kept as they were.

- Fringe: every frame. Pale edge pixels next to a dark outline were turned back into the outline colour with the right
  transparency (AI assumption: the method).
- Enclosed white made transparent: 32 pockets in 12 frames (goat-boulder-smash.png, goat-hedge-smash.png, goat-run-3.png, goat-run-4.png, goat-run-5.png, goat-shepherd-smash.png, goat-walk-a.png, shep-back-a.png, shep-back-b.png, tapio-magic.png, tapio-walk-a.png, tapio-walk-b.png).
  AI assumption: which white was background. Rule: near-white areas outside the drawing (bordered by the outline, in the
  lower half of the figure or large and open), checked by eye on contact sheets; a few were picked by hand (smoke and scene
  frames, the dizzy swirl over a fainted goat). White Kelly drew is kept: eyes and eye shines, teeth, highlights, snow,
  flowers, fur, foam, glow.
- The game now loads the `clean/` copies.

## Dec 23 floor v2 and mist

- Floor. Kelly (Dec 23): "Typio's floor has the same problem as Hades. We need that refined." The floor is now
  `../../terrain/art/pine-floor-v2.png`: a quiet pale reindeer-lichen ground with a few needles and stones; `pine-floor.png`
  (v1) is kept. AI assumption: the colour, the lichen and the light value, so trees, rocks, hedges, Tapio and the goats'
  outlines stand out. Check image: /home/user/floorcheck/tapio-old-vs-v2.png.
- Mist. Kelly (Dec 23): "for Typio's magic, I don't love the way the smoke effect is happening. Can we refine the smoke
  effect?" `mist.png` is unchanged; game.js (drawMistPatch) now draws it as soft layered puffs that roll in on a breeze,
  drift and thin out, in two layers of the art at different sizes and speeds, instead of tiles inside a hard pulsing circle.
  Where it falls, how long it lasts and when the maze changes under it are unchanged. AI assumption: puff count, breeze,
  timing and the pale veil. Check image: /home/user/floorcheck/tapio-mist-old-vs-new.png (top two rows old, bottom new).
- Fence: the maze kit's v2 fence (see ../../terrain/art/kit/MANIFEST.md).
