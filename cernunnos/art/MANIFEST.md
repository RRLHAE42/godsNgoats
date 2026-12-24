# Cernunnos level art

From Kelly's Figma file "Gods and Goats – Persephone" (Aah53Nev23jNYUcd8vAA3H), page "cernnunos".
Backgrounds keyed out; walk and chase sheets split into frames.

| file | Figma layer (node) |
|---|---|
| goat-idle, goat-scared, goat-faint, goat-walk-a, goat-walk-b | "goat" 12:2547, "goat yell" 12:2548, "goat faint" 12:2549, "goat walk " 12:2550, "goat walk" 12:2551 |
| cern, cern-walk-a/b, cern-magic | "cern" 12:2539, "cern walk" 12:2541 (2 poses), "cern magic" 12:2542 |
| ghost-dog, ghost-dog-run-1..5, ghost-dog-howl, ghost-dog-eat | "ghost dog" 12:2543, "ghost dog chase" 12:2544 (5 poses), 12:2545, 12:2546 |
| floor, floor-mud, hedge | 12:2553, 12:2554, 12:2552 |
| pond-small, pond-medium, pond-large | 12:2555, "medium pond" 12:2556, "large pond" 12:2557 |
| pen | 12:2558 |

## Dec 23 white cleanup (character frames), in `clean/`

Kelly (Dec 23): "in a lot of the characters in the walks and stuff, you masked it right, but you left little clips of white
throughout. Can you refine clipping masks to remove all of the excess white where you have it?"

The first cutout cleared white from the picture's edges only, so white enclosed by the outline stayed (between legs, between
a staff and the body, inside smoke, under a belly), and a pale fringe stayed along the outline. Cleaned copies of
22 character frames are in `clean/`, same names; Kelly's files here are kept as they were.

- Fringe: every frame. Pale edge pixels next to a dark outline were turned back into the outline colour with the right
  transparency (AI assumption: the method).
- Enclosed white made transparent: 16 pockets in 10 frames (cern-magic.png, cern-walk-a.png, ghost-dog-eat.png, ghost-dog-run-1.png, ghost-dog-run-2.png, ghost-dog-run-4.png, ghost-dog-run-5.png, goat-faint.png, shep-back-a.png, shep-back-b.png).
  AI assumption: which white was background. Rule: near-white areas outside the drawing (bordered by the outline, in the
  lower half of the figure or large and open), checked by eye on contact sheets; a few were picked by hand (smoke and scene
  frames, the dizzy swirl over a fainted goat). White Kelly drew is kept: eyes and eye shines, teeth, highlights, snow,
  flowers, fur, foam, glow.
- The game still points at the old files here: the code in this folder is being edited elsewhere, so the switch to `clean/` waits for that.
