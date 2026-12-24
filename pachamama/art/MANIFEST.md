# Pachamama level art

From Kelly's Figma file "Gods and Goats – Persephone" (Aah53Nev23jNYUcd8vAA3H), page "Pachamama".
Backgrounds keyed out; sheets split into frames.

| file | Figma layer (node) |
|---|---|
| pachamama, pachamama-walk-a/b, potato-rain | 12:2566, "pachamama-walk-cycle-2-frame 1" 19:45, "pachamama-potato-rain 1" 19:44 |
| falling-potatoes | "falling-potatoes 1" 19:52 |
| llama, llama-walk-a/b | "llama-with-blanket 1" 19:54, "llama-walk-cycle-2-frame 1" 19:56 |
| llama-scared, llama-grumpy | "llama-scare-2-frame 1" 20:70 (2 poses) |
| llama-spit, llama-pummel, llama-mow | 20:69, 20:75, "llama-mowing-potato-plants 1" 20:84 |
| shepherd-wipe-1..3, shepherd-pummel | "shepherd-spit-wipe-3-frame 1" 20:72, 20:74 |
| tile-empty, tile-potatoes, tile-sprouting, tile-grown, tile-overgrown | 20:79 to 20:83 (the walls use tile-overgrown, darkened) |
| pen | borrowed from the Cernunnos page, 12:2558 |

Not used: "andean-path-background (1) 1" (20:77), a full landscape picture.

## Dec 24 v2 blocks (AI-made, from the files above; originals kept)

Kelly (Dec 23): "Pachamama needs refinement on her maze blocks, like for what the level is actually made of. It looks very choppy."

| file | made from | what it is |
|---|---|---|
| hedge-run-v2.png | ../../terrain/art/kit/hedge-dry.png | 4 x 4 autotile sheet (128 px cells, cell = neighbour mask N1 E2 S4 W8): hedge runs that join their neighbours, with a front face on open south sides |
| field-run-v2.png | tile-overgrown.png (top), tile-empty.png (soil lip) | the same sheet for Kelly's full potato field obstacles, so fields read as joined runs |

Made by /home/user/scripts/pachaart.py. AI assumption: the shapes, outline, face heights and colours. Kelly's obstacle props (obst-*.png) are unchanged; game.js seats each on its tile with a contact shadow at one scale.

## Dec 23 white cleanup (character frames), in `clean/`

Kelly (Dec 23): "in a lot of the characters in the walks and stuff, you masked it right, but you left little clips of white
throughout. Can you refine clipping masks to remove all of the excess white where you have it?"

The first cutout cleared white from the picture's edges only, so white enclosed by the outline stayed (between legs, between
a staff and the body, inside smoke, under a belly), and a pale fringe stayed along the outline. Cleaned copies of
29 character frames are in `clean/`, same names; Kelly's files here are kept as they were.

- Fringe: every frame. Pale edge pixels next to a dark outline were turned back into the outline colour with the right
  transparency (AI assumption: the method).
- Enclosed white made transparent: 31 pockets in 14 frames (amaru-eat-1.png, amaru-flap.png, amaru-jaw.png, amaru.png, llama-mow.png, llama-pummel.png, llama-spit.png, pachamama-walk-a.png, shep-back-a.png, shep-back-b.png, shepherd-pummel.png, shepherd-wipe-1.png, shepherd-wipe-2.png, shepherd-wipe-3.png).
  AI assumption: which white was background. Rule: near-white areas outside the drawing (bordered by the outline, in the
  lower half of the figure or large and open), checked by eye on contact sheets; a few were picked by hand (smoke and scene
  frames, the dizzy swirl over a fainted goat). White Kelly drew is kept: eyes and eye shines, teeth, highlights, snow,
  flowers, fur, foam, glow.
- The game still points at the old files here: the code in this folder is being edited elsewhere, so the switch to `clean/` waits for that.
