# Maze kit art

See ../../README.md (Maze kit) for the rules. Source: K = Kelly, AI = AI assumption.

| File | What | Source |
|---|---|---|
| hedge.png, hedge-winter-1.png, hedge-winter-2.png | Kelly's Persephone hedges | K |
| hedge-dry, -marsh, -night, -forest | her hedge toned to a land | AI (tones) |
| shrine.png, shrine-winter.png | Kelly's Persephone shrine | K |
| boulder.png, boulder-ash.png | Kelly's Tapio boulder, and an ash-toned copy | K / AI (tone) |
| fence.png, fence-winter.png | Kelly's Persephone fence (v1), kept | K |
| fence-v2.png, fence-winter-v2.png | v2 fence across a lane: lower, lighter posts on the tile edges, so a run joins post to post | AI (drawing, after Kelly's fence) |
| fence-v2-along.png, fence-winter-v2-along.png | v2 fence along a lane (hedges above and below), seen end-on | AI |

Dec 23, fence v2. Kelly: "I don't know if I love the fence graphic or the way that's working." terrain.js now gives the v2
files as the kit fence (TERRAIN.kit.fence.art and .along) and draws a fence with TERRAIN.drawFence, which picks the along
piece where TERRAIN.fenceAlong says hedges sit above and below. The fences are drawn by /home/user/artwork/fence_v2.py.
Pan and Hades keep their own fences.

## Pushable wall (Dec 25)

- `push-wall.png` (128 x 128, source `push-wall.svg`): PLACEHOLDER symbol for the maze kit's pushable wall (letter `I`), the same
  in every realm. Kelly: "make the push around walls some sort of symbol that we use for now that I'll update in the future, but
  just make them all a unified symbol". The drawing (a yellow crate with a four-way push arrow, black outline, white halo) is an
  AI assumption. Replace this one file to redraw every pushable wall in every level.
