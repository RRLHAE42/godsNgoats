# The version 2 engine (Dec 28)

One engine for every version 2 level, so the Greek pack (Hades, then Pan, Dionysus, Athena, Hera and Circe) plays the same
way Persephone version 2 does: the long thin maze out and back, the bar along the top, the thumb stick, Tilt and the TV's
drone tilt in the Menu, speech word by word, one stop, the two halves of the clock, shrines and the pen, and the hooks for
the iPhone TV app (`window.GNG`, the `gng-*` postMessage calls, `?stick=off`).

It is Persephone version 2's `persephone/game.js` with everything that was Persephone's own taken out into a god module.
Persephone's own level is unchanged and still runs its own `game.js`; it can move onto this engine later.

## A version 2 level folder

```
<god>-v2/
  index.html   the page (copy hades-v2/index.html; change the words, the card picture and Next)
  assets.js    ASSETS: one set of tiles per half of the clock (ids from GOD.phases), plus sprites
  levels.js    LEVELS (three maps, 7 rows high), STORY, SPEECH (voices and lines)
  god.js       window.GOD: this level's rules (see the list at the top of engine.js)
  art/         the level's pictures, with MANIFEST.md
```
and loads, in this order: `../nav.js`, `../terrain/terrain.js`, `assets.js`, `levels.js`, `god.js`, `../v2/engine.js`.
Add the level to the GODS list in `nav.js` and to `gods/index.html`.

## What a god module gives

The full list is at the top of `engine.js`. The usual ones:

- `letters`: the map letters that are this level's own (Hades: `L` lava, `O` river, `E` Hades, `M` Cerberus).
- `phases(L)`: the two halves (Hades: alone 35 s, together 25 s), each with its bar color.
- `parse`, `init`: place the god and the threat.
- `kindOf`: what a tile is right now (Hades: lava blocks while he is alone and for the first 4 s with Persephone).
- `phaseEnd`, `scene`, `stepScene`, `focus`: the scene when a half runs out (the clock and the goats wait).
- `step`, `goat`, `calm`, `meet`: the god and the threat at play, and the one stop.
- `drawTiles`, `drawables`, `goatArt`: how the level looks.
- `open`: the opening's four lines and the food the goats smell.
- `endCard`, `sound`.
- `diagonalSkipsPush`: on for every version 2 god (engine default since Dec 28, batch 1); set it `false` to turn it off.
  A near-diagonal push whose main way is a pushable wall goes the open way it leans, so the app's 8-way pad never wedges
  the shepherd on a wall that can't slide.

## Rules every version 2 god keeps

- Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
  No god, creature or monster blocks, pushes or bounces the shepherd; they catch goats only. (Pieces drawn as part of a wall,
  like Athena's Gorgon statue, block like a wall.)
- The app's direction pad: send about 0.85 to walk and 1 only while Run is held. A push of 0.9 or more runs, and running
  scares goats.

## Checks

- `node /home/user/scripts/forkbot2.js <god>-v2 3`: the autopilot clears every map, and the kit rules hold.
- `/home/user/brw/hv2check.mjs` (Hades), `tiltchk2.mjs <base> <out> <god>-v2`, `tvcheck2.mjs <base> <out> <god>-v2`.
- `/home/user/brw/eightwalk.mjs <base> <god>-v2,...`: the 8-way pad walk, full push and 0.85, out to the far end and back
  on every map; fails on a stall over 0.6 s.
- `/home/user/brw/hwalkpast.mjs <base>`: Hades, the shepherd walks straight through Cerberus while a following goat is caught.
- `tools/make-app.mjs` knows this engine (`v2/engine.js`) and saves it with every level that loads it.
