# Terrain pack

One shared set of ground for every god's land, at one level of detail, toned so the characters
stand out. Rules live in `terrain.js`; the tile art is in `art/`. Each level picks a **land**, which
says which tiles it draws. Source: **K** = Kelly said it, **AI** = AI assumption.

## Lanes (you move along these)

| Terrain | Shepherd | Herd | Source | Used in |
|---|---|---|---|---|
| Path (meadow, snow, grove, ash, forest, pine, Andes earth) | 1 | 1 | K | every level |
| Grassland | 1 | 1 | AI | ready, not placed yet |
| Forest floor | 1 | 1 | AI | Cernunnos, Tapio |
| Mountain path | 0.85 | 0.85 | AI | ready (Sobek, highlands) |
| Mud | 0.5 | 0.5 | K | Persephone, Pan, Cernunnos |
| Ice | 1.5 | 1.5 | K | Persephone winter (mud freezes) |
| Frozen pond | 1, slippery | 1 | K | Persephone winter |
| Quicksand | 0.3 | 0.3 | AI | ready, not placed yet |
| Hardened lava | 1 | 1 | AI | Hades |
| Potatoes: bare, planted, sprouting | 1 | 1 | K / AI | Pachamama |
| Potatoes: grown | 0.6 | 0.6 | AI | Pachamama |
| Potatoes: overgrown | 0.3 | blocks | K (blocks) / AI (wading) | Pachamama; llamas mow it |
| Water, partial flood | 0.5 | 0.5 | K (wadeable) / AI (speed) | Pachamama, Sobek |
| Water, dry bed | 1 | 1 | K | Pachamama, Sobek |
| Water, stagnant (Sobek's marsh) | 0.45 | 0.45 | AI | ready for Sobek |

## Obstacles (they block)

| Obstacle | Blocks | Source |
|---|---|---|
| Walls: hedges, thorns, rocks, trees, stone, Pachamama's obstacles and full potato field | everyone | K |
| Fence | the herd; the shepherd hops it | K |
| Pond (walled water) | everyone, unless frozen over | K |
| Water, full flood | everyone | K |
| Lava, molten or freshly pink | everyone | K |

## The flood cycle (shared water tiles)

Full flood (blocks) → partial flood (wade through) → dry → partial → full. In Pachamama it starts
each time potatoes rain. Timings per level are in `levels.js` (AI assumption).

## Lands

meadow, winter-meadow, grove, underworld, deep-forest, pine-forest, andes, marsh (Sobek, ready), highland (ready), desert (Dec 24, AI assumption: sand paths and quicksand with the dry hedge tone, for the Egyptian pack: Anubis, Ra, Set), steppe (Dec 25, AI assumption: grass paths and mud with the dry hedge tone, for Dumuzi in the Mesopotamian pack).

## Maze kit (Dec 23)

Kelly (Dec 23): "For all of the levels, do a cleanup pass where there's always hedges in each level. There's always
obstacles and blockers or shrines... standardize those packs of things and make sure all those levels have them."
So every god's three mazes are built from one kit, set out in `terrain.js` (`TERRAIN.kit`) and checked map by map by
`kitcheck.js`. Source: **K** = Kelly said it, **AI** = AI assumption.

| Piece | Letter | Rule | Least per map | Art | Source |
|---|---|---|---|---|---|
| Hedge | `#` | every maze wall and the outer border; nothing else stands in for a hedge | all walls | Kelly's hedge for the level; levels with none take Kelly's Persephone hedge, toned to the land (`kit/hedge-dry`, `-marsh`, `-night`, `-forest`, `-winter`) | K (hedges), AI (tones) |
| Obstacle | `X` | a god-themed prop that blocks everyone, on the path, one tile or a small cluster | 3 | each god's own props; a god's own blockers count (Tapio's trees `T` and rocks `B`, Ganesha's Vighna walls, Rama's trees, Vishnu's asura blockades); gods with none get Kelly's Tapio boulder (`kit/boulder`, `kit/boulder-ash`) or, on the placeholder engine, a labeled rock | AI |
| Fence | `F` | goats can't cross; the shepherd hops it | 1 | v2 fence after Kelly's (`kit/fence-v2`, `kit/fence-winter-v2`, and `-along` where hedges sit above and below; Dec 23); her v1 `kit/fence`, `kit/fence-winter` kept; Pan and Hades keep their own | K (rule), AI (one in every map, the v2 drawing) |
| Shrine | `S` | goats brought to it are sent to the pen; on the placeholder engine, while the pen waits for its clear rule, it only calms them | 1 Easy, 2 Medium and Hard | Kelly's Persephone shrine (`kit/shrine`, `kit/shrine-winter`); Pan and Hades keep their own; placeholder engine: a labeled plinth | K (rule), AI (counts, the wait) |
| Slow ground | `m`, `q`, `s` | mud, quicksand or marsh water, whichever fits the land | 1 patch | terrain pack | K (mud slows), AI (which, where) |
| Pen | `P` | 2 x 2, gate on the right, hedges on its other three sides | 1 | each level's pen | K |
| Ponds, rivers | `O`, `R`, `W` | stay where a level has them; a pond is walled water unless frozen | not required | terrain pack | K |
| Glade | (none) | no 2 x 2 open plaza of plain path, except a glade a level lists on purpose (`glades: [x, y, w, h]`); the pen gate's approach and a god's own zone (Ravana's grove, Krishna's hill) are open by design | | | AI |

Maze shape (AI assumption): walls read as connected hedge runs with one-tile lanes. In the Dec 23 cleanup a one-tile hedge
blob was joined to the nearest hedge run through one path tile where it could be, and otherwise became an obstacle; an
open 2 x 2 plaza got a hedge tile beside a hedge run, or an obstacle in the open. Every lane tile and goat can be reached
by the shepherd, and every goat has a goat route (no fences) to the pen. Tapio's trees and rocks join his hedges in wall
runs, as his walls, trees and paths move together (Kelly's rule).

Kit art in `art/kit/`: `hedge`, `hedge-winter-1`, `hedge-winter-2`, `fence`, `fence-winter`, `shrine`, `shrine-winter`
(Kelly's, from the Persephone page), `boulder` (Kelly's, from the Tapio page), and the AI-toned copies `hedge-dry`,
`hedge-marsh`, `hedge-night`, `hedge-forest`, `boulder-ash`.

### Which kit art each level still borrows (to draw)

| Level | Hedge | Obstacle | Fence | Shrine |
|---|---|---|---|---|
| Persephone | own | Tapio's boulder (borrowed) | own | own |
| Pan | own | Tapio's boulder (borrowed) | own | own |
| Hades | own (thorns or leaves) | Tapio's boulder, greyed (borrowed) | own | own |
| Cernunnos | own | Tapio's boulder (borrowed) | Persephone's (borrowed) | Persephone's (borrowed) |
| Tapio | own | own trees and rocks | Persephone's (borrowed) | Persephone's (borrowed) |
| Pachamama | Persephone's, toned dry (borrowed) | own: full potato field and maze obstacles | Persephone's (borrowed) | Persephone's (borrowed) |
| Sobek | Persephone's, toned marsh (borrowed) | own stones and marsh plants | Persephone's (borrowed) | Persephone's (borrowed) |
| Baal | Persephone's, toned dry (borrowed) | own props | Persephone's (borrowed) | Persephone's (borrowed) |
| Ah Puch | Persephone's, toned night (borrowed) | PLACEHOLDER carved stones (AI) | Persephone's (borrowed) | Persephone's (borrowed) |
| Hindu pack (placeholder engine) | Persephone's, toned to each land (borrowed) | PLACEHOLDER labeled rock; Ganesha, Rama and Vishnu also have their own blockers | Persephone's (borrowed) | PLACEHOLDER labeled plinth |

Baal's straight, tee, corner and gate wall pieces are not used now that his walls are hedges (AI assumption); they wait for
a wall set if Kelly wants one.

## Dec 23 floors v2

Kelly (Dec 23): Hades' floor "everything gets lost in it"; Tapio's "has the same problem". New quiet, lighter floors so the
characters, hedges and lava read: `ash-floor-v2` (pale ash stone, faint ember cracks; land `underworld`) and `pine-floor-v2`
(pale reindeer-lichen ground; land `pine-forest`). AI assumption: colours, value and motifs. The v1 files are kept; Shiva's
ash patches still use v1 `ash-floor`.
