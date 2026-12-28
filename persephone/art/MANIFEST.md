# Persephone level art (skinned build, Dec 20 2026; round 2 the same day)

All art is Kelly's, from the Figma file "Gods and Goats – Persephone",
page "persephone". Files were exported from Figma, the white backgrounds
were cut out, and each was trimmed and scaled down for the game.

| Game slot | File | Figma frame (layer) |
|---|---|---|
| Shepherd walk | shep-walk-1.png, shep-walk-2.png | shep-walk1, shep-walk2 (unchanged) |
| Shepherd standing | shep-front.png | shep-front (unchanged) |
| Shepherd walking up the screen | shep-back-a.png, shep-back-b.png | shep-back a, shep-back b |
| Goat standing | goat-idle.png | goat-idle |
| Goat walking | goat-walk-a.png, goat-walk-b.png | goat-walk a, goat-walk b |
| Goat scared | goat-scared.png | goat-scared |
| Goat fainted | goat-faint.png | goat-faint |
| Siren standing (before play) | siren-idle.png | siren-idle (image sat on the frame, not inside it) |
| Siren wandering | siren-wander-a.png, siren-wander-b.png | siren-wander-a (image sat on the frame), siren-wander-b |
| Siren pulling a goat | siren-sing.png | siren-sing |
| Siren goat in reach | siren-chomp.png | siren-chomp |
| Siren eating | siren-eat.png | siren-eat |
| Intro card | persephone.png | persephone |
| Persephone on the map | persephone.png, persephone-walk-a.png, persephone-walk-b.png | persephone, persephone walk a, persephone walk b |
| Hades takes her (on the map, end of summer) | hades-a.png, hades-b.png, then hades-poof.png | persephone + Hades a, persephone + Hades b, persephone + Hades poof |
| She comes back (on the map, start of summer) | hades-poof.png, then comes-back.png | persephone + Hades poof, persephone + comes back |
| Goats multiply in her circle | spawn-goats.png | persephone + spawns goats |
| Path, summer | path-1.png, path-2.png, path-3.png | drawn by Claude (round 2): Kelly asked for a less textured path; her floor.png is kept but unused |
| Mud, summer | floor-mud.png | floor-Mud |
| Path, winter | path-snow-1.png, path-snow-2.png, path-snow-3.png | drawn by Claude (round 4): Kelly asked for a flatter winter floor; her floor-snow.png is kept but unused |
| Mud turned to ice, winter | floor-ice.png | floor-ice ("Mud ice") |
| Hedge, summer | hedge.png | hedge |
| Hedge, winter (mixed at random) | hedge-winter-1.png, hedge-winter-2.png | hedge-winter 1, hedge-winter 2 |
| Fence, summer / winter | fence.png, fence-winter.png | fence-summer (first), fence-winter (first) |
| Pond, Easy map | pond-medium.png, pond-ice-medium.png | "pond medium", "pond ice medium" (round 2) |
| Pond, Medium and Hard maps | pond-large.png, pond-ice-large.png | "pond large", "pond ice large" (round 2) |
| Pond of any other shape | pond-rim.png + pond-lily.png, pond-ice-rim.png + pond-ice-lily.png | "pond small", "pond ice small", cut so a pond of any size keeps one stone rim |
| Shrine, summer / winter | shrine.png, shrine-winter.png | shrine-summer, shrine-winter |
| Pen, summer / winter | pen.png, pen-winter.png | pen-summer, pen-winter (gate on the right, so the maps open the pen on its right) |

## Exported but not used yet

- hedge-magic.png (magic hedge): no magic hedge in the game yet.
- fence-corner.png, fence-winter-corner.png (the second fence-summer and fence-winter frames): corner fences; every fence in the maps sits in a straight path.

## Loose images on the page, not exported

- Persephone and Hades together (Designer (44) 1).

sun.svg and snow.svg (the season icons) are the old code-drawn ones.

## Dec 23 white cleanup (character frames), in `clean/`

Kelly (Dec 23): "in a lot of the characters in the walks and stuff, you masked it right, but you left little clips of white
throughout. Can you refine clipping masks to remove all of the excess white where you have it?"

The first cutout cleared white from the picture's edges only, so white enclosed by the outline stayed (between legs, between
a staff and the body, inside smoke, under a belly), and a pale fringe stayed along the outline. Cleaned copies of
24 character frames are in `clean/`, same names; Kelly's files here are kept as they were.

- Fringe: every frame. Pale edge pixels next to a dark outline were turned back into the outline colour with the right
  transparency (AI assumption: the method).
- Enclosed white made transparent: 12 pockets in 9 frames (comes-back.png, goat-faint.png, hades-a.png, hades-b.png, persephone-walk-a.png, shep-back-a.png, shep-back-b.png, siren-wander-a.png, spawn-goats.png).
  AI assumption: which white was background. Rule: near-white areas outside the drawing (bordered by the outline, in the
  lower half of the figure or large and open), checked by eye on contact sheets; a few were picked by hand (smoke and scene
  frames, the dizzy swirl over a fainted goat). White Kelly drew is kept: eyes and eye shines, teeth, highlights, snow,
  flowers, fur, foam, glow.
- The game now loads the `clean/` copies.

## Dec 23 fence v2

Kelly (Dec 23): "Persephone's is looking good, but it looks like I don't know if I love the fence graphic or the way that's
working." The level now uses the maze kit's v2 fence (`../../terrain/art/kit/fence-v2*.png`): lower, lighter posts with her
rails and flowering vine (snow caps in winter), posts on the tile edges so a run joins post to post, and an "along" piece
for a fence between hedges above and below, so it no longer stands face-on across a sideways lane. Her `fence.png`,
`fence-winter.png` and the corner pieces are kept. AI assumption: the v2 drawing and the along piece. Check image:
/home/user/floorcheck/fence-old-vs-v2.png.

## Dec 28: treats, power-ups and pomegranates
- `treats/pomegranate.png`: Kelly's own, cut from the Pomegranate column (Greece file 17:178357, Hades walls) and enlarged.
- `bones/skeleton-*.png`: Kelly's Hades skeleton goat (greek-v2-for-app/goats/hades).
- Stand-ins drawn in code or SVG until Kelly draws them: `treats/carrot.svg`, `treats/flower-crown.svg`, `treats/narcissus.svg`, `treats/wheat.svg`; the 2 x 2 shrine is Kelly's one-tile shrine scaled up.
