# Placeholder engine (ph/)

One shared engine for placeholder god levels, so every god can get a playable level before Kelly draws it.
Forked from `sobek/game.js` (Dec 23). Each god keeps its own folder with its own three mazes:

- `<god>/index.html`: the page (written by `mkph.js` from the god's levels.js)
- `<god>/levels.js`: `window.GOD` (the god's config: legend, mechanics, numbers, intro, rules) and `window.LEVELS` (Easy, Medium, Hard maps and per-map numbers)
- `<god>/god.js` (optional): `window.GOD_HOOK`, a rule only that god has
- `ph/engine.js`: the engine; `ph/ph.css`: the page style; `ph/art/`: Kelly's shepherd, goat and pen art, copied from `persephone/art`

Ground comes from the shared terrain pack (`../terrain/terrain.js`). Every number lives in levels.js.

## Maze kit (Dec 23)

Every placeholder map uses the shared maze kit (`../terrain/terrain.js` `TERRAIN.kit`, table in `../terrain/README.md`):
`#` hedge, drawn with Kelly's hedge art toned to the god's land (AI assumption: `GOD.hedge` picks another tone); `X` an
obstacle, a PLACEHOLDER labeled rock (`GOD.obstLabel` renames it); `F` a fence, Kelly's fence art (the shepherd hops it, goats
can't); `S` a shrine, a PLACEHOLDER labeled plinth: goats brought to it are sent to the pen (Kelly's rule), but while the pen
still waits for the god's clear rule the shrine only calms them and says what the pen is waiting for (AI assumption), and
creatures don't step on it (AI assumption); `m` mud or `q` quicksand. The level intro has a card for the kit. Vishnu's asura
blockade moved from X to z and Garuda from F to w; Rama's named stones from S to n (the kit took those letters).
`/home/user/scripts/kitcheck.js` checks every map; `phcheck.js` knows the kit letters (goats can't cross a fence).

## Pushable walls (Dec 25)

Map letter `I` (in `BASE`, every god): Kelly's rule, "a style of wall that when you walk against it, you can push around...
the easier the level, the more of the maze you can move around", drawn with the one shared placeholder symbol
`../terrain/art/kit/push-wall.png`. The mechanic and its guard live in `../terrain/terrain.js` (`TERRAIN.pushWalls`); rules and
how each god's changing maze treats them are in `../terrain/README.md`. god.js may add `GOD_HOOK.pushOK(from, to, PH)` and
`GOD_HOOK.pushMoved(from, to, PH)` (Inanna uses both); `PH.pushWalls` is the live set. `pushfuzz-ph.js` fuzzes every map.

## Levels drawn with Kelly's art on this engine (Dec 25)

`GOD.realArt: true` (Dionysus) turns off the placeholder labels; `mkph.js` then shows `GOD.portrait` on the intro card and
`GOD.toDraw` in the how-to-play list. Hooks added for it: `GOD.hedgeArt`, `GOD.obstArt`, `GOD.shrineArt`, `GOD.pushArt` (art
for the kit pieces); `GOD.kitText`, `GOD.pushRules` (the kit card and how-to-play lines); intro cards may carry `art` and
`phoneText`; `GOD_HOOK.drawGoat`, `drawGod`, `things` (tall pieces drawn in depth order), and mobs with `role: "hook"`
(`GOD_HOOK.mobStep`, `mobDraw`); `g.paceK` scales a following goat's speed; the terrain pack's `slide` makes ground slippery
(`TERRAIN.slip`), and the grid tile `wine` draws the land's wine art. `PH` also exposes `goatMove`, `moveAxis`, `flockRemove`.

### Dionysus (`dionysus/`)

Greek pack. Dionysus is they/them (Kelly: "a beautiful they, them"); their panther is Kitty (Kelly: "just name him Kitty", he/him).
Kelly's words are from the Dec 25 call (5:17 to 5:22 PM).

- **Kelly's rule:** Dionysus has a standing pose, a walking pose and a power pose; at the power pose all the grapes on the vines bulge and grow.
- **Kelly's rule:** leafy grapevines on stakes stand all over the map (her growth strip's short stake, frame 1, is not used). You walk past them; a goat you drag past a vine with grapes eats them; only purple grapes ("No, just purple grapes"). After the pose the vines swell, wither and die, then grow back to the stage before the flowers; flowers only come with the next pose.
- **Kelly's rule:** goats gorge themselves on grapes, then they're drunk, then drunk asleep. Kitty stalks, pounces, picks up goats and playfully moves them around the map, and plays with them like a mouse, leaving them dizzy.
- **Kelly's rule:** grapevine walls and the other walls don't move; the cracked barrels do; moving one floods the map a little: where the barrel was turns slippery with wine, and you can still walk through it.
- **AI assumption:** the power pose about every 22 s (first at 6 s), held 2.5 s; vine stages flowers 2 s, green 3 s, purple 9 s, withered 4 s, then leafy; a goat eats within 0.75 tiles of a purple vine and the vine goes back to leafy.
- **AI assumption:** gorging 2 s (can't be led), drunk 8 s (follows at 0.6 speed, wobbles 1.6 tiles a second off course, stays calm), asleep 7 s (can't be led until it wakes).
- **AI assumption:** Kitty prowls at 1.3 tiles a second; sees a goat within 5, 6 or 7 tiles (Easy, Medium, Hard); stalks at 1.1, 1.3 or 1.4; crouches 0.45 s at about 1.9 tiles and leaps in 0.5 s; the landing adds 35 fear to goats within 1.6 tiles; carries the goat 5 to 9 tiles at 2.0, 2.3 or 2.6 to a spot it can walk home from; plays 3 s; the goat is dizzy 4 s (can't be led); he rests 6 s. Walk at him (1.3 tiles) to shoo him for 2.5 s; touch him while he carries a goat and he drops it. He never hurts a goat.
- **AI assumption:** spilled wine: the barrel's old tile and up to 2 path tiles beside it; 1.2 times as fast, slide .8, goats +8 fear a second on it; soaks away after 40 s.
- Art: `dionysus/art/clean/` holds Kelly's art with the white cut away: one atlas, `sprites.png`, for every pose and strip (rects in `god.js`), plus the portrait and intro pictures and the wall tiles as their own files (fewer files for the upload limits).
- **AI assumption:** maps generated by `/home/user/dio/tools/gen.py`, barrels placed by `placeI.js`: Easy 19 x 13 (6 goats, 6 vines, 3 min), Medium 23 x 15 (8, 9, 3.5 min), Hard 27 x 19 (10, 12, 4 min). The shrine is Persephone's, the fence the v2 fence; scared and fainted goats are Persephone's goat until this level's are drawn.

### Athena (`athena/`)

Greek pack. Athena is she/her. Kelly's words are from the Dec 25 call: "It has a baby in this level, so there's a baby that
walks around. Like you can make baby goats walk around." "there's a bunch of loom walls, there's a bunch of olive hedges,
there's a movable wall, there's Athena's power up, which coincides with the taunt with the owls." "Oh, I'll let you hide the
map... obscure it however you need."

- **Kelly's rule:** Athena's power-up launches her owl from her spear, together with the owl's taunt; the map is hidden and the owl lights it up.
- **Kelly's rule:** angora goats bleat and a kid pops in (her 5 frames: alert, bleat, pop, kid appears, nuzzle); the kids walk around.
- **Kelly's rule:** a bunch of loom walls, a bunch of olive hedges, and a movable wall: here her marble block (not the shared symbol).
- **AI assumption (how the map is hidden):** night fog. You see 3.8, 3.3 or 2.9 tiles round you (Easy, Medium, Hard); tiles you have seen stay as a dim outline (walls, not goats); this level's own mini-map shows only what you have seen, and goats only in your light. The intro still shows the whole maze first.
- **AI assumption (the reveal):** every 22, 26 or 30 s (first at 8 s) Athena holds her power-up for 1.6 s (her 5 frames), the owl leaves her spear with a taunt, flies to you at 10 tiles a second, and its eyes beam down (her 5 owl frames): for 5, 4 or 3 s the fog lifts and the whole map is remembered. Athena stands in her waiting-for-owl pose until it flies home.
- **AI assumption (kids):** 2, 3 or 4 goats are expecting; each one bleats after 10 to 35 s spent calm within 7 tiles of you, stands still 2.8 s for the strip, and a kid joins the herd count. Kids count like any goat (pen or shrine), join the herd when their mother follows you within 2.6 tiles, otherwise wander near her (within 4 tiles, 0.9 tiles a second), and scare 1.6 times as fast.
- **AI assumption (from her spec page):** carry the olive sapling to the agora to open the pen; the olive tree that grows there calms goats within 2.5 tiles. Arachne's webbed looms spill webs onto the lanes beside them (0.4 speed, the terrain pack's `web`), and Arachne spins one more every 16 s, up to 3, 4 or 5. The weaving looms (`W` shut, `V` open) swap on the loom beat every 24, 20 or 16 s. The Gorgon statue turns every 6, 5 or 4 s; a goat in her gaze (up to 6 tiles) is stone for 3 s, drops out of the herd, and is safe for 4 s after. Owl feathers lay a golden trail for 8 s: to the sapling or agora, to the pen when you lead goats, otherwise to the nearest lost goat.
- Engine additions for it (Dec 25): `GOD_HOOK.drawWall` (a level draws its own walls); `lane()` knows the terrain pack's new `web`.
- Art: `athena/art/clean/` holds Kelly's art with the white cut away: `sprites.png` (Athena standing, walking, power-up, waiting for her owl; the owl; the angora goat, her bleat strip and the kid's walk; rects in `god.js`), `tiles.png` (her two olive hedge squares, her loom square and the 9 frames of her loom pack), `marble.png` (the pushable block), and `athena.png`, `owl.png`, `kid.png` for the menu and the intro cards.
- **AI assumption:** maps generated by `/home/user/athena/tools/gen.py`, marble blocks placed by `placeI.js`: Easy 19 x 13 (6 goats, 2 mothers, 3 min), Medium 23 x 15 (8, 3, 3.5 min), Hard 27 x 19 (10, 4, 4 min). The shrine is Persephone's, the fence the v2 fence; the scared and fainted goat is Persephone's; Arachne, the Gorgon statue, the sapling, the agora, the olive tree and the feathers are stand-ins until Kelly draws them.

### Story opening (Dec 27): `window.STORY`

Kelly's story treatment from Persephone (`persephone/game.js`), brought to this engine for any level that defines `window.STORY`
in its levels.js; a level without it keeps the old intro cards, unchanged. Kelly (Dec 27): "add Hera in low fidelity and... build in
the rule type that we're doing too... I want to see if the kid plays it in low fidelity versus high fidelity".

- **Kelly's rule:** a no-click cold open: the goats start in the shut pen and shove out after food; the intro shows the goat type and
  the god; the premise "Goats are dumb. The world is dangerous. Get them home."; monsters and artifacts are met in play with a short
  floating line each; one pause at most, for a need-to-know rule.
- **AI assumption:** Persephone's timings (about 9.6 s; a tap or any key skips), the level clock waiting until you have control, one
  floating line at a time, each line and the pause once per visit; the god stands outside the gate with the food (plain fruit in
  `STORY.food.color`). Floating lines for the kit pieces come with the engine (`STORY.lines` may reword them); a wall piece counts as
  seen when its near edge is in sight.
- Fields: `premise`, `goat {name, line}`, `food {name, color}`, `god {says}`, `lines {smell, goal, god, rock, ...}`,
  `pause {focus, r, title, text, icon}`. Hooks: `GOD_HOOK.openStep(t, PH)`, `openEnd(PH)`, `discover(PH)` (calls `PH.floatLine`,
  `PH.nearTile`), `drawOpen`, `focus(name)` for the pause's subject, and `shrineOK(goat, PH)` (a level may send only some goats from a
  shrine). `PH` exposes `caption`, `says`, `floats`, `told`, `pauseCard`, `pauseShown`, `openT`, `gate`, `tap()` for the checks.

### Hera (`hera/`)

Greek pack, low fidelity (shapes and names stand in; Kelly is drawing it). Hera is she/her. Kelly's words are from the Dec 27 call.

- **Kelly's rule:** the goats got out to eat Hera's golden apples, and she is cross; the apples change the goats. A goat that eats one
  turns gold and brave; a gold goat walks past the Argus peacock; the gold wears off after a while.
- **Kelly's rule:** one Argus peacock ("Yeah"): Hera's peacock with the hundred eyes of Argus on its tail, always watching, standing
  at the pen's mouth so no way into the pen misses it. Its power-up: it screams and a giant eye appears that makes the goats afraid.
  Boer goats: they don't faint.
- **AI assumption:** a goat that follows you eats from a golden apple tree (`A`, a wall piece) it passes within 1.5 tiles; 3 apples a
  tree, one grows back every 6, 8 or 10 s; gold lasts 40, 32 or 26 s (blinks its last 5); a plain goat within 1.8 tiles of the
  peacock balks, leaves the herd and runs about 3 tiles back; the power-up first at 15 s, then every 26, 22 or 18 s: a scream, then
  1.2 s later the eye opens over your herd for 2.5 s, and plain goats within 3.5, 4 or 4.5 tiles run off a few tiles, badly scared;
  Boer goats' fear stops just short of a faint; Hera's shrines send only gold goats; a pushable wall may not shut a tree's last lane;
  the one pause is the peacock, the first time you come near it; every line of text.
- **AI assumption:** maps generated by `/home/user/hera/tools/gen.py` (one tree a short goat walk from the gate), pushable walls by
  `placeI.js`: Easy 19 x 13 (6 goats, 4 trees, 3 min), Medium 23 x 15 (8, 5, 3.5 min), Hard 27 x 19 (10, 6, 4 min).

## Placeholder art

Only the shepherd, the goats, the pen, the hedges and the fence are Kelly's art. Everything else is drawn on the canvas as a simple labeled
shape, and the HUD and intro say so. **Gods are never drawn with a face**: each is a dignified halo with the god's
name. These are living traditions; a cultural reader from the community should check the Hindu pack before release
(AI assumption, from the Figma spec).

## Mechanics library (switch on per god in levels.js)

| Mechanic | What it does | Config |
|---|---|---|
| chaser | hunts goats it can see and takes any goat inside its visible red strike ring; walk at it to drive it back; can keep to a post | `mobs.<kind>: { role: "chaser", speed, sight, strike, post, shoo, ... }` |
| lurer | steals goats near it for a few seconds, then they scatter; touch it to get them back | `role: "lurer", lure, hold, max` |
| carrier | flies over walls, grabs a goat (or an item) and drops it far away, in a zone, or (helpful) near the pen | `role: "carrier", every, drop, carries, helpful` |
| boss | a chaser with hit points; may need the ally beside you to strike | `role: "boss", hp, needAlly` |
| demon | any mob that a charm repels | `demon: true` |
| god aura | fear, calm or lull around the god's token | `god.aura: { radius, fear, lull }` |
| flood | the terrain pack's water beats (partial, full, partial, gone); islands under anyone; safe zones stay dry | event `{ type: "flood", rise, hold, fall }` |
| darkness | a light radius around the shepherd; or the light on the god with a small light on the shepherd (Ra), tinted night or sand, with the mini-map hidden (Set) | event `dark` with `at: "god"`, `heroR`, `tint`, `hideMap`, or `PH.setDark(on, r, fear, { at, heroR, tint, hideMap })` |
| wind / map tilt | pushes everyone; the tilt slowly turns | events `wind`, `tilt` |
| wall shifts | two wall groups swap; or a lane of walls burns open for a while | events `shift`, `beam`; `PH.tempOpen()`; group `look: "dune"` draws a placeholder sand dune (Set) |
| calm | every goat calms down | event `calm` |
| pickups | collect to open the pen (counts), or a charm, a stone, a herb, a discus, flight, a reveal, a calm | `pickups.<type>: { effect }` |
| mount | find it and ride it | legend `mount: true`, `mount: {...}` |
| ally | follows you, shoos mobs, clears or opens tile groups | legend `ally: true`, `ally: { clears, opens, shoo }` |
| charm | a pickup that keeps demons out of its circle | `effect: "charm", radius` |
| river sites | river tiles that become a bridge when you bring a stone | group `site`, `effect: "stone"` |
| clear | what the pen waits for: pickups, ally, charm, boss, mount, or a god.js rule | `clear: {...}`, `GOD_HOOK.penLock` |

## Testing

Node sims in `/home/user/scripts`: `phcheck.js <godDir>` (static: pen shape, reachability, goat routes to the pen),
`phsim.js <godDir>` (random steering, a BFS autopilot that tries to clear each map, and each god's rule tests in
`phtests.js`).

## The Hindu pack: each god's rules and where they came from

Kelly's rules are her own words (voice, Dec 23). Everything else is an AI assumption, from the Figma spec
(`specs2.py`, "Hindu" pack) or made up to fill in the game.

### Ganesha (`ganesha/`)

Ganesha, remover of obstacles and lord of beginnings, is honored first before anything new. His courtyard is full of obstacles, and they fade where he walks.

- **AI assumption:** Ganesha removes obstacles: the Vighna walls near him fade away while he walks past, then grow back about 10 seconds later (never over anyone).
- **AI assumption:** Gather 21 modaks, the traditional offering, to open the pen. Goats are drawn to modaks lying on the path.
- **AI assumption:** Find Mushika, his mouse, and he follows you. Tiny gaps open while he is beside you, so you can reach stuck goats.
- **AI assumption:** As the first level of the pack it opens with his blessing: no creatures, every goat starts calm, and goats near him stay calm.
- **AI assumption:** Ground from the shared terrain pack: mountain-path stone for the courtyard. 6, 8 and 10 goats; about 3, 3½ and 4 minutes.

### Brahma (`brahma/`)

Brahma the creator sits on his lotus. His four faces recite the four Vedas, and new paths bloom from them as the level runs.

- **AI assumption:** Every 20 seconds lotus pads bloom into a new path: north, then east, south and west, one for each of Brahma's four faces. Goats nearby wander onto the new path.
- **AI assumption:** Win back the four Veda scrolls, one on an islet in each direction, to open the pen.
- **AI assumption:** Some paths are maya: they look like a path but they are water. Touch the hamsa swan and the real paths show for 6 seconds; it comes back 12 seconds later.
- **AI assumption:** Madhu and Kaitabha fly in every 20 or so seconds and carry a scroll somewhere else. Stand beside a scroll to keep them off it. Goats near them get scared.
- **AI assumption:** Ground from the shared terrain pack: sand paths, the pond as deep water. 6, 8 and 10 goats; about 3, 3½ and 4 minutes.

### Vishnu (`vishnu/`)

Vishnu the preserver rests on the serpent Shesha in the cosmic ocean. Every 20 seconds he takes a new form, and the map changes with it.

- **AI assumption:** Every 20 seconds Vishnu takes a form, in turn: Matsya the fish floods the map and carries stranded goats toward the pen; Kurma the tortoise is a bridge for 12 seconds; Varaha the boar raises the sunken land for good; Vamana's three strides open long lanes for 12 seconds.
- **AI assumption:** His conch calls every 30 seconds and calms every goat on the map.
- **AI assumption:** The churning of the ocean: now and then the map stirs in a slow spiral that pushes everyone, and the pen stays shut until it is calm.
- **AI assumption:** Garuda carries the shepherd over water once, for 8 seconds (your goats can't follow). The Sudarshana discus breaks asura blockades you walk up to.
- **AI assumption:** Ground from the shared terrain pack: sand paths on the islands, the ocean as deep water. 6, 8 and 10 goats; about 3, 3½ and 4 minutes.

### Shiva (`shiva/`)

Shiva, lord of the cosmic dance and of animals, keeps Mount Kailash. His drum reshapes the maze, and snakes, creatures and skeletons roam it.

- **Kelly's rule:** Snakes, creatures (ganas) and skeletons (bhutas) roam the maze.
- **Kelly's rule:** The only way to clear is to find the bull Nandi and ride him: the pen takes goats only while you ride.
- **AI assumption:** Each creature has a red strike ring; a goat inside it is taken. Walk straight at one to drive it back. They keep to their own part of the maze.
- **AI assumption:** Riding Nandi is a little slower, calms goats near you, and the creatures keep away from him (Shiva is Pashupati, lord of animals).
- **AI assumption:** Shiva's drum (the tandava) swaps two sets of walls every 10 to 12 seconds; his third eye burns a row or column of walls open for 7 seconds; goats near Shiva calm down.
- **AI assumption:** Ground from the shared terrain pack: snow paths on Kailash, ash on the cremation grounds, the Ganga as deep water. 6, 8 and 10 goats; about 2½, 3 and 3½ minutes.

Kelly's words: "think about going through snakes, caricatures [creatures], skeletons. The only way you can clear is if you take the ride on a bull. So you have to find a bull to clear the level."

### Rama (`rama/`)

Rama, the seventh avatar of Vishnu, walks the Dandaka forest. Mysterious trees grab at your goats, a river stands before Lanka, and Ravana waits on the far bank.

- **Kelly's rule:** Magical forests with mysterious trees. You need a monkey on your side to deal with the trees and the creatures: find the vanara and touch him to win him over.
- **Kelly's rule:** Cross the river by floating the rocks with Rama's name: carry a stone to the river's marked edge and it floats into place.
- **Kelly's rule:** "Kick Ravana's butt to clear the level": the pen opens only once Ravana is beaten, and he is too powerful to face without your monkey.
- **AI assumption:** The monkey clears a tree he stands beside in 1½ seconds and drives off creatures near him. Trees grab goats that come close (they freeze for a moment). Ravana takes 3, 4 or 5 hits, backs off after each, and yields at the end; goats inside his ring are taken.
- **AI assumption:** The golden deer (Maricha in disguise) lures goats near it away for 6 seconds, then they scatter; touch it to get them back. Forest creatures take goats in their ring and keep back from Rama's bow.
- **AI assumption:** Ground from the shared terrain pack: forest floor and grassland, the river as deep water. 6, 8 and 10 goats; about 3, 3½ and 4 minutes.

Kelly's words: "think about going through magical forests and trees, and the only way you can clear is having a monkey on your side to fight or deal with the mysterious trees or characters. And you have to cross a river by floating the rocks. With the name of Rama, so you need to kick Ravana's butt to clear the level, which is very powerful."

### Hanuman (`hanuman/`)

Hanuman, the great devotee of Rama and son of the wind, leaps across his hill country and moves whole hills. Demons stand in the passes.

- **Kelly's rule:** Demons stand in the way. The only way through is Rama's name: a radio that plays it being chanted, or a cane with Rama's name written all over it.
- **AI assumption:** Either one works as a charm: demons can't come inside its golden circle and run from it. On foot you can't drive a demon back; it knocks you away. The pen opens once you hold one.
- **AI assumption:** Demons frighten goats (they can faint) and chase the shepherd, but they don't eat goats.
- **AI assumption:** Hanuman leaps to a new spot every 14 to 18 seconds; goats near him take courage. Every 20 or so seconds he moves the hill: one set of tiles closes and another opens. The wind of Vayu pushes everyone for 5 seconds now and then.
- **AI assumption:** The sanjeevani herb wakes every fainted goat and brings back up to two that were lost.
- **AI assumption:** Ground from the shared terrain pack: mountain paths and grassland. 6, 8 and 10 goats; about 2½, 3 and 3½ minutes.

Kelly's words: "think about going through demons. The only way you can clear is by playing Rama, chanting recitation in your radio or something, or have a sticker cane that has Rama written all over it."

### Ravana (`ravana/`)

Ravana, the ten-headed king of Lanka, is a great scholar, a veena player and a devotee of Shiva. His ten heads watch in ten directions, and his flying chariot carries goats off to the Ashoka grove.

- **AI assumption:** Ravana's ten heads look out in ten directions and turn slowly. Stand in a head's sight for a moment and Pushpaka swoops on a goat that follows you.
- **AI assumption:** Pushpaka, the flying chariot, also flies on its own every 20 or so seconds and carries a goat to the Ashoka grove. Stand right beside a goat to keep it off. Go into the grove to free your goats.
- **AI assumption:** Light ten lamps, one to quiet each head. Each lamp you light closes one sight cone; all ten open the pen.
- **AI assumption:** His veena music lulls goats near him to a stop for a few seconds. Rakshasa guards keep to their posts and take goats inside their ring; walk at one to drive it back.
- **AI assumption:** Ground from the shared terrain pack: golden sand paths. 6, 8 and 10 goats; about 3, 3½ and 4 minutes.

### Durga (`durga/`)

Durga, the warrior goddess, rides her lion through the Himalayan passes. Formed from the power of all the gods, she holds a weapon in each of her ten arms.

- **AI assumption:** The level runs through the nine nights of Navaratri. Each night is dark, with a small light around you; goats outside it slowly get uneasy. A short dawn comes between nights.
- **AI assumption:** Each night one of her ten weapons helps, in turn: the trident opens the three marked rocks nearest you, the conch calms every goat, the bow pins Mahishasura in place for 6 seconds.
- **AI assumption:** Mahishasura changes form each night: buffalo, lion, elephant, then man, each with its own speed and reach. Asuras roam too. Walk at one to drive it back.
- **AI assumption:** Goats near Durga and her lion stay calm. The pen opens on the tenth day, Vijayadashami.
- **AI assumption:** Ground from the shared terrain pack: mountain paths and snow. 6, 8 and 10 goats; about 3, 3½ and 4 minutes, with nine nights of 8, 9 and 10 seconds.

### Krishna (`krishna/`)

Krishna, the cowherd of Vrindavan, plays his flute in the forests by the Yamuna. When Indra sends a storm, he lifts Govardhan hill to shelter the herds.

- **AI assumption:** Every 22 seconds Krishna plays his flute and every goat within 9 tiles walks toward the music for 6 seconds. Goats near him stay calm.
- **AI assumption:** Indra's storm comes 40 seconds in, then every 70: the map floods (shallow, deep, shallow, gone). Under Govardhan hill nothing floods. Goats left out in the deep storm get frightened.
- **AI assumption:** Gather your goats under Govardhan hill while the storm passes. The pen opens once the first storm is over.
- **AI assumption:** Kaliya poisoned a stretch of the Yamuna: goats near it get uneasy, and he takes goats inside his ring from the water. Walk at him to drive him back. Butter pots calm goats nearby.
- **AI assumption:** Ground from the shared terrain pack: grove paths, the Yamuna as deep water with fords. 6, 8 and 10 goats; about 3, 3½ and 4 minutes.

## The Egyptian pack: each god's rules and where they came from (Dec 24)

Gods of ancient Egypt (the grouping is an AI assumption, from the Figma spec). **Sobek** is part of this pack: he is a
finished level with Kelly's art (`sobek/`, his own engine), so he stays where he is on the god menu. The four gods below
are placeholder levels on this engine. None of their rules are Kelly's own words yet: each is an AI assumption, from the
Figma spec (`specs2.py`, "Egyptian" pack) or made up to fill in the game. The maze kit rules are Kelly's (see above).
Each map is generated from a seed by `/home/user/egy/<god>.py` (AI assumption), then checked by `phcheck.js` and
`kitcheck.js`. Egyptian religion is historical; the gods are still shown with respect, as dignified tokens with no face.

Engine additions for this pack (Dec 24): the darkness can sit on the god (Ra's barque) with a small light on the shepherd,
can be tinted sand, and can hide the mini-map (Set); `GOD_HOOK.focus` lets an intro card point at a god.js piece (Isis's
kite); `PH.kill`, `PH.faint`, `PH.scatterSpot` and `PH.inLight` are open to god.js; a `dune` look for group walls; a
`desert` land in the terrain pack (sand paths, quicksand, the dry hedge tone).

### Anubis (`anubis/`)

Anubis, the jackal god of embalming, guards the necropolis. In the Hall of Two Truths he weighs the heart against Ma'at's feather of truth.

- **AI assumption:** Three times a level the great scale appears in the Hall of Two Truths. It counts down 5 seconds, then every goat on the map is weighed.
- **AI assumption:** Calm goats pass. A goat more than half scared is claimed by Ammit, unless you stand beside it (within 2 tiles) when the scale comes down.
- **AI assumption:** The pen opens after the third weighing. Until then the shrines only calm your goats.
- **AI assumption:** Feathers of Ma'at calm every goat near you at once, and for 8 seconds after. Goats near Anubis calm down.
- **AI assumption:** Ammit the devourer keeps to the hall and jackals patrol the tombs. Each has a red strike ring; a goat inside it is taken. Walk straight at one to drive it back.
- **AI assumption:** Ground from the shared terrain pack: sand paths, quicksand as the slow ground. 6, 8 and 10 goats; 3, 3½ and 4 minutes.

### Ra (`ra/`)

Ra, the sun god, sails his barque across the sky by day and through the Duat, the underworld, by night, fighting the serpent Apep every night.

- **AI assumption:** Day and night take turns. By day the whole map is lit. By night it goes dark except around Ra's barque, with a small light around you.
- **AI assumption:** Twelve gates of the Duat stand in the maze, one for each hour of the night. They open only at night; walk through each one, in any order.
- **AI assumption:** Once you have passed all twelve, dawn comes for good and the pen opens.
- **AI assumption:** At night, goats out of the light get uneasy and following goats can lose you in the dark. Goats within 6 tiles of the barque walk toward its light.
- **AI assumption:** Apep, the chaos serpent, hunts goats and at night goes for the barque. If he reaches it, the light goes out for 5 seconds. Walk straight at him to drive him back.
- **AI assumption:** Ground from the shared terrain pack: sand paths, quicksand as the slow ground. 6, 8 and 10 goats; 3, 3½ and 4 minutes.

### Isis (`isis/`)

Isis, great goddess of magic and healing, gathered Osiris back together and hid baby Horus in the papyrus marshes.

- **AI assumption:** Her kite (Isis in bird form) waits near the start. Walk up to it and it flies a few tiles on toward the hidden nest, then waits for you again.
- **AI assumption:** The nest is hidden in the papyrus: you see it only from 2 tiles away, or once the kite reaches it. Step on it and the pen opens.
- **AI assumption:** Under her wings goats take courage: goats near Isis calm down, and a fainted goat near her gets up at once.
- **AI assumption:** Once a level her wings heal: the first goat you lose comes back to life at her side.
- **AI assumption:** Set's scorpions hunt the marsh and take goats inside their red ring; walk straight at one to drive it back. Now and then Set's storm blows across the marsh and pushes everyone.
- **AI assumption:** Ground from the shared terrain pack: sand paths, marsh water and mud as the slow ground. 6, 8 and 10 goats; 3, 3½ and 4 minutes.

### Set (`set/`)

Set, god of storms, the desert and chaos, rival of Osiris and Horus, who also defended Ra's barque against the serpent Apep.

- **AI assumption:** Every 30 or so seconds Set's sandstorm blows for 9 seconds: you see only a little way around you, the mini-map goes, and the wind pushes everyone.
- **AI assumption:** Each storm moves the dunes: the dunes standing now blow away and new ones rise on open sand. They never close over anyone.
- **AI assumption:** In a storm, goats following more than 2 tiles behind you can get lost. Stand still for a moment and every goat within 4 tiles huddles to you and calms down.
- **AI assumption:** Pen the goats between storms: the pen is shut while a storm blows.
- **AI assumption:** Set walks the desert. Goats near him get frightened (he is the god of chaos).
- **AI assumption:** Ground from the shared terrain pack: sand paths, quicksand as the slow ground. 6, 8 and 10 goats; 3, 3½ and 4 minutes.

## The Mesopotamian pack: each god's rules and where they came from (Dec 25)

Gods of Sumer, Babylon and Canaan (the grouping is an AI assumption, from the Figma spec). **Baal** is part of this pack: he
has his own level and engine (`baal/`), so he stays where he is on the god menu. The three gods below are placeholder levels
on this engine. None of their rules are Kelly's own words yet: each is an AI assumption, from the Figma spec (`specs2.py`,
"Mesopotamian and Levantine" pack) or made up to fill in the game. The maze kit rules are Kelly's (see above). Each map is
generated from a seed by `/home/user/meso/<god>.py` (AI assumption), then checked by `phcheck.js` and `kitcheck.js`.
Mesopotamian religion is historical; the gods are still shown with respect, as dignified tokens with no face, and Inanna's
descent is told without harm or gore (the game follows her road down and back up).

Engine additions for this pack (Dec 25): a god.js can weaken the shepherd with `hero.noRun` (Shift no longer runs),
`hero.speedK` (a speed multiplier), `hero.loseTrail` (goats lose your trail sooner) and `hero.noShoo` (walking at a
creature no longer drives it back), all used by Inanna's gates; a `steppe` land in the terrain pack (grass paths, mud, the dry
hedge tone) for Dumuzi.

### Inanna (`inanna/`)

Inanna, Sumerian queen of heaven, goddess of love and war, went down to the underworld through seven gates, giving up one of her powers at each, and came back up.

- **AI assumption:** The road down to Kur passes seven gates, in order. At each one you give up something, as Inanna gave up her crown, her lapis necklace, her twin beads, her breastplate, her gold ring, her measuring rod and line, and her royal robe.
- **AI assumption:** What each gate takes: 1 the mini-map, 2 running, 3 a fifth of your speed, 4 your hold on the herd (goats lose your trail sooner), 5 the light (you see 3½ tiles), 6 your staff (you can't drive creatures back), 7 the last of the light (2¼ tiles).
- **AI assumption:** Goats grow more nervous at each gate: the deeper a goat is, the more scared it stays (its fear can't settle below 7 for each gate above it), so it faints sooner.
- **AI assumption:** At the bottom, Ereshkigal's throne. Touch it and the galla rise. They chase you, knock you back and frighten your goats, but keep to Kur.
- **AI assumption:** Go back up and each gate gives back what it took. Back in Uruk with everything returned, the pen opens; the gates stand open from then on.
- **AI assumption:** Goats near Inanna in Uruk calm down. Ground from the shared terrain pack: sand paths in Uruk, ash in Kur, mud as the slow ground. 6, 8 and 10 goats; 3, 3½ and 4 minutes.

### Dumuzi (`dumuzi/`)

Dumuzi, the shepherd god of Sumer and Inanna's husband, is taken to the underworld for half the year; his sister Geshtinanna takes the other half.

- **AI assumption:** Dumuzi walks the steppe, a fellow shepherd. Every 18 seconds he sings his shepherd's song: goats within 8 tiles sing back and walk to him, and goats following you calm down. Goats near him stay calm.
- **AI assumption:** In spring the sheepfold (the pen) takes half the herd: 3, 4 or 5 goats. Then it is full until the flip.
- **AI assumption:** Halfway through the clock (or 8 seconds after the spring half is in) the galla come for Dumuzi and the level flips to the underworld: ash ground, dusk, and his sister Geshtinanna takes his place. She keeps his song going.
- **AI assumption:** Below, the fold takes the rest of the herd. The galla roam and scatter goats as they pass: a goat they touch runs off. Walk straight at a galla to drive it back.
- **AI assumption:** Ground from the shared terrain pack: grass paths on the steppe, ash below, mud as the slow ground. 6, 8 and 10 goats; 3, 3½ and 4 minutes.

### Enki (`enki/`)

Enki, god of fresh water, wisdom and craft, keeps the me, the gifts of civilization, at Eridu. Inanna once sailed off with them to Uruk in the Boat of Heaven.

- **AI assumption:** Canals split the marsh. Sluice gates sit on them: an open gate is a crossing, a shut one is water. You and your goats cross canals only on open gates.
- **AI assumption:** Enki swaps the sluices every 16 seconds: the open ones shut and the shut ones open (never on anyone standing on one). Enki opens shut gates he walks up to, and so do you: walk up to a shut gate and you work it open.
- **AI assumption:** The me tablets lie around the marsh. Pick them up and bring them to the me boat at Eridu. With every tablet aboard, the boat sets sail down the long canal to Uruk.
- **AI assumption:** The boat sails only while you are within 5 tiles of it. Enki's enkum monsters swim after it from Eridu; one that reaches the boat holds it still. Walk straight at an enkum to drive it back. They can't swim under an open crossing.
- **AI assumption:** When the boat reaches Uruk, the pen opens. Sweet-water springs calm the goats near them, and goats near Enki calm down.
- **AI assumption:** Ground from the shared terrain pack: sand paths, marsh water as the slow ground, canals as deep water. 6, 8 and 10 goats; 3, 3½ and 4 minutes.
