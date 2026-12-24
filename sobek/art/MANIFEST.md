# Sobek art

Art notes for this folder. Earlier rounds are listed in git history.

## Dec 23 white cleanup (character frames), in `clean/`

Kelly (Dec 23): "in a lot of the characters in the walks and stuff, you masked it right, but you left little clips of white
throughout. Can you refine clipping masks to remove all of the excess white where you have it?"

The first cutout cleared white from the picture's edges only, so white enclosed by the outline stayed (between legs, between
a staff and the body, inside smoke, under a belly), and a pale fringe stayed along the outline. Cleaned copies of
28 character frames are in `clean/`, same names; Kelly's files here are kept as they were.

- Fringe: every frame. Pale edge pixels next to a dark outline were turned back into the outline colour with the right
  transparency (AI assumption: the method).
- Enclosed white made transparent: 43 pockets in 15 frames (croc-walk-1.png, croc-walk-2.png, croc-walk-4.png, croc.png, goat-scared-1.png, goat-scared-2.png, goat-scared-4.png, goat-scared-5.png, goat-walk-b.png, shep-back-a.png, shep-back-b.png, sobek-flood.png, sobek-walk-a.png, sobek-walk-b.png, sobek.png).
  AI assumption: which white was background. Rule: near-white areas outside the drawing (bordered by the outline, in the
  lower half of the figure or large and open), checked by eye on contact sheets; a few were picked by hand (smoke and scene
  frames, the dizzy swirl over a fainted goat). White Kelly drew is kept: eyes and eye shines, teeth, highlights, snow,
  flowers, fur, foam, glow.
- The game still points at the old files here: the code in this folder is being edited elsewhere, so the switch to `clean/` waits for that.
