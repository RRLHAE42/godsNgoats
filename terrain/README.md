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
| Wine (spilled from a cracked barrel) | 1.2, slippery (slide .8: less grip to start, turn and stop) | 1.2; goats on it get a little nervous (+8 fear a second) | K (walkable, slippery) / AI (speeds, grip, fear, spreads to up to 2 path tiles beside the barrel's old tile, soaks away after 40 s) | Dionysus |
| Web (Arachne's, across a lane) | 0.4 | 0.4 | AI (from Athena's spec page: "Arachne's webs slow lanes (0.4)") | Athena |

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

meadow, winter-meadow, grove, underworld, deep-forest, pine-forest, andes, marsh (Sobek, ready), highland (ready), desert (Dec 24, AI assumption: sand paths and quicksand with the dry hedge tone, for the Egyptian pack: Anubis, Ra, Set), steppe (Dec 25, AI assumption: grass paths and mud with the dry hedge tone, for Dumuzi in the Mesopotamian pack), vineyard (Dec 25, AI assumption: `vineyard-path-1`, `vineyard-path-2` and `wine-puddle`, made in the pack's style in vineyard colours, light enough for the purple panther and the goats to read; mud as the slow ground; for Dionysus).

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
| Pushable wall | `I` | the shepherd walks into it, leans a moment, and it slides one tile onto free path; goats and creatures treat it as a wall | 1, and a share of the inside walls: Easy > Medium > Hard | ONE shared placeholder symbol, `kit/push-wall.png` (source `kit/push-wall.svg`), the same in every realm | K (walls that push around, more on easier levels, one unified symbol), AI (letter, shares, timing, the guard) |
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
| Dionysus | Kelly's grape wall square | Kelly's crate, carved grape stone, vine trellis, amphora and vat | Persephone's (borrowed) | Persephone's (borrowed) |
| Hindu pack (placeholder engine) | Persephone's, toned to each land (borrowed) | PLACEHOLDER labeled rock; Ganesha, Rama and Vishnu also have their own blockers | Persephone's (borrowed) | PLACEHOLDER labeled plinth |

Baal's straight, tee, corner and gate wall pieces are not used now that his walls are hedges (AI assumption); they wait for
a wall set if Kelly wants one.

## Dec 23 floors v2

Kelly (Dec 23): Hades' floor "everything gets lost in it"; Tapio's "has the same problem". New quiet, lighter floors so the
characters, hedges and lava read: `ash-floor-v2` (pale ash stone, faint ember cracks; land `underworld`) and `pine-floor-v2`
(pale reindeer-lichen ground; land `pine-forest`). AI assumption: colours, value and motifs. The v1 files are kept; Shiva's
ash patches still use v1 `ash-floor`.

## Pushable walls (Dec 25)

Kelly (Dec 25, voice): "each of these mazes should have hedges and walls that you can't walk through, but there should be a
style of wall that when you walk against it, you can push around. And it basically, like, the easier the level, the more of
the maze you can move around." And: "make the push around walls some sort of symbol that we use for now that I'll update in
the future, but just make them all a unified symbol".

One mechanic for every engine, in `terrain.js` (`TERRAIN.pushWalls`, rules in `TERRAIN.kit.push`), and one picture:
**`art/kit/push-wall.png`**. Swap that one file and every realm changes. Source: **K** = Kelly said it, **AI** = AI assumption.

| Rule | Source |
|---|---|
| Some walls can be pushed around; the easier the map, the more of the maze moves | K |
| One unified placeholder symbol for all of them, to be redrawn later | K |
| Map letter `I` (the only letter no level used) | AI |
| The symbol: a yellow crate with a four-way push arrow, a black outline and a white halo, so it never reads as a hedge and shows on every floor | AI |
| Only the shepherd pushes. Walk straight into one and lean on it for about a fifth of a second (`hold` .22 s); it slides one tile in about a quarter second (`slide` .28 s, easing out). Keep leaning and it goes on, one tile per lean | AI |
| It slides only onto free path: a plain lane or slow ground (mud, quicksand) with nobody on it. Never onto a wall, obstacle, fence, shrine, pen, water or pond, another pushable wall, a goat, a creature, the god, an item or any of the level's own pieces | AI |
| Never on or into the outer border, never on the pen's sides | AI |
| Goats and creatures treat it as a wall; every path search (creatures, goats, the god, the autopilot, the mini-map) reads the live map, so it sees where the wall is now | AI |
| The guard: a push is refused if it would cut a goat, the pen, a shrine or any of the level's pieces off from the shepherd, or a goat off from the pen. It is checked on the map as it is, with every tile that opens or closes later (a god's wall groups, floods, burned lanes, fields) open, with all of those shut, and with each of them open on its own; and the tiles that open later that the shepherd can walk up to stay in reach. A refused push says so: "This wall won't slide that way: it would shut off a goat or the pen." | AI |
| Shares (of the maze's inside walls): about 25% Easy, 15% Medium, 8% Hard, placed by `/home/user/pushwork/placeI.js` where at least one first push is allowed; `kitcheck.js` checks Easy > Medium > Hard in every level | AI |
| Mini-map: pushable walls show yellow | AI |

When a level changes its maze (AI assumption):
- **Tapio's mist**: pushable walls inside a mist patch are rebuilt with the rest: the mist takes them and the next layout's pushable walls rise there; walls outside the mist stay where you pushed them. Then, as always, nobody is shut in: a pushable wall the mist has to open is gone. Charging goats bounce off pushable walls (like trees) rather than smashing them.
- **Floods** (Sobek, Baal, Ah Puch, Pachamama's rain, the placeholder engine's flood, Krishna's storm): water rises around a pushable wall, never over it; a wall can't be pushed into water.
- **Pachamama's field**: pushable walls never slide onto the potato field or planted ground, so the llamas and crops never meet one.
- **Wall groups** (Ganesha's Vighna walls, Brahma's lotus paths, Vishnu's forms, Shiva's drum and third eye, Hanuman's hill, Durga's trident rocks, Set's dunes, Enki's sluice gates): a pushable wall is never part of a group, never slides onto a group tile, and is never burned or faded open (Shiva's eye and Vishnu's strides skip it).
- **Inanna's descent**: each pushable wall belongs to the depth around it and only slides inside that depth, so a push never opens a way round a gate.
- **Dumuzi's flip**: the ground a pushable wall leaves behind turns to the underworld's ground too.
- **The placeholder engine's gods**: the god's own walk stays clear, so a pushable wall never cages the god.
- **Dionysus (Dec 25)**: Kelly's rule: in this level the walls that move are the cracked barrels (`GOD.pushArt`: her barrel top with a stand-in crack, `dionysus/art/clean/barrel-cracked.png`), not the shared symbol; grapevine walls and her other walls never move. Same mechanic and guard. Kelly's rule: the tile a barrel leaves turns to slippery wine you can walk through (AI assumption: spreads to up to 2 path tiles, never onto a vine, soaks away after 40 s). A barrel may slide onto wine. Shares: Easy 25.7%, Medium 15.0%, Hard 8.0%.
