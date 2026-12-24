# Hades level art

From Kelly's Figma file "Gods and Goats – Persephone" (Aah53Nev23jNYUcd8vAA3H), page HADES.
Backgrounds keyed out; walk sheets split into frames. Layers marked P are used while Persephone is there.

| file | Figma layer (node) |
|---|---|
| goat-idle / -scared / -faint / -walk-a / -walk-b | goat frames 12:2327, 12:2328, 12:2329, 12:2330, 12:2331 |
| bone-goat, bone-goat-yell, bone-goat-faint, bone-goat-walk-a, bone-goat-walk-b | "bone goat" 12:2337, "bone goat yell" 12:2340, "bone goat faint" 12:2339, "bone goat walk" 12:2341 and 12:2342 |
| hades, hades-walk-a/b | "hades" 12:2332, "hades walk" 12:2333 (2 poses) |
| hades-heartbreak, hades-power-up, hades-and-p-appear, hades-poof | 12:2334, 12:2336, 12:2335, "persephone + Hades poof" 12:1952 |
| persephone, persephone-walk-a/b | 12:1937, 12:1940, 12:1943 |
| dog, dog-walk-a/b, dog-howl, dog-eat | 12:2343, "dog walk" 12:2344 (2 poses), 12:2345, 12:2346 |
| hedge-thorns / hedge-leaves | 12:2350 / 12:2347 |
| wall-thorns / wall-leaves (outer border) | 12:2352 / "walkk leaves" 12:2348 |
| floor | 12:2456 |
| lava / p-lava / p-lava-hardened | 12:2457 / 12:2459 / 12:2462 |
| fence-1 (straight) / fence-2 (corner, map letter V) | 12:2349 / 12:2453 |
| pond-small, -medium, -large (and -p versions) | 12:2351, 12:2353, 12:2355 / 12:2454, 12:2458, 12:2460 |
| shrine / shrine-p, pen | 12:2451 / 12:2452, 12:2455 |

Not used: the unnamed stone floor next to the lava layers (12:2461), and "persephone + spawns goats" (12:1958).

## Dec 23 white cleanup (character frames), in `clean/`

Kelly (Dec 23): "in a lot of the characters in the walks and stuff, you masked it right, but you left little clips of white
throughout. Can you refine clipping masks to remove all of the excess white where you have it?"

The first cutout cleared white from the picture's edges only, so white enclosed by the outline stayed (between legs, between
a staff and the body, inside smoke, under a belly), and a pale fringe stayed along the outline. Cleaned copies of
30 character frames are in `clean/`, same names; Kelly's files here are kept as they were.

- Fringe: every frame. Pale edge pixels next to a dark outline were turned back into the outline colour with the right
  transparency (AI assumption: the method).
- Enclosed white made transparent: 15 pockets in 13 frames (bone-goat-faint.png, bone-goat-walk-b.png, bone-goat-yell.png, bone-goat.png, dog-eat.png, dog-howl.png, dog-walk-a.png, dog-walk-b.png, goat-faint.png, hades-power-up.png, persephone-walk-a.png, shep-back-a.png, shep-back-b.png).
  AI assumption: which white was background. Rule: near-white areas outside the drawing (bordered by the outline, in the
  lower half of the figure or large and open), checked by eye on contact sheets; a few were picked by hand (smoke and scene
  frames, the dizzy swirl over a fainted goat). White Kelly drew is kept: eyes and eye shines, teeth, highlights, snow,
  flowers, fur, foam, glow.
- The game now loads the `clean/` copies.

## Dec 23 floor v2

Kelly (Dec 23): "Hades, I don't like what you did for the floor tile. I think you should reimagine that because everything
gets lost in it. But the walls and all that and effects are good." The floor is now `../../terrain/art/ash-floor-v2.png`:
a quiet pale ash stone with a few faint cracks, some with a dim ember line. Walls, lava, hedges and effects are unchanged;
`ash-floor.png` (v1) is kept. AI assumption: the colour, the light value and the motifs. Chosen so the dark pieces
(Cerberus, Hades, goats, thorn and leaf hedges) and every black outline stand out; the busy red v1 matched them. Check
images: /home/user/floorcheck/hades-old-vs-v2.png. Mean-colour contrast against the floor rose for the dark pieces
(goat 1.06 to 2.36, Cerberus 1.49 to 3.31, hedges 2.0 to 4.5) and fell for the pale ones (bone goat 1.86 to 1.19), whose
outline band now reads at 7.9 (was 3.6).
