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

meadow, winter-meadow, grove, underworld, deep-forest, pine-forest, andes, marsh (Sobek, ready), highland (ready).
