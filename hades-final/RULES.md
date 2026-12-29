# Gods N Goats: Hades' final level, the rules

December 29, 2026 (evening: the furnished palace, the fifth set of mazes, on Easy, Medium and Hard). Branch `hades-final-3` of RRLHAE42/godsNgoats (from `hades-final-2`), folder `hades-final/`. Built on Persephone's final level (`persephone/`,
branch `persephone-final-level`) and the Cerberus boss (`hades-cerberus/`, branch `hades-cerberus`). Nothing here is live.
**All three maps are built and checked on the fifth set: set 4's gardens, Cerberus' pen and big doors, and the palace furnished, each map with
its own rooms. Easy, Medium and Hard are on the level card's menu.**
Everything not in quotes is an AI assumption.

## Kelly's words
- Dec 29, 2:59 PM: "I updated Cerberus so you can see what happens when he wakes up. If you can add all that to the Hades level, and build that one out for me to play and test."
- "It's just growth or no growth for her presence, and the growth is literal to her radius and presence. It's not seasonal." "in Hades' world they should just all be skeletons. And then when Persephone shows up, they toggle back to the other style of goat." Her answer on how: only inside Persephone's circle. "We want the blanketed goat to be teal... We want rust."
- "it should all light up as she walks past it"; the columns "should have little plants on them, but they should be dead when Persephone's not there"; the niche "should glow a little when she walks by when it grows"; path flowers "should just be like a couple around her feet".
- "I want the level to start in faded darkness with all the torches out, and then I want Hades to use his power up to turn them on".
- "the pen should actually start on the other side of the map, and the dog would be hanging out like somewhere in the middle, and Hades is probably hanging out alone in his place, and then sometimes he's there with Persephone... the honey cake is in Hades' house. And that's what you need for the dog."
- Cerberus: "he goes and picks them up one at a time. So he kind of ends up with a herd while you do something. And then you gotta, he's like your final boss". "Honey cake." "you should feed him the cake so he passes out. And then you get the [goats] back." He eats nobody.
- "I should be able to walk past [monsters], but the goats can't."
- 3:23 PM: "in the beginning of the Hades level, make the shepherd say something like, 'So this is where all the goats that ate pomegranates went.'"
- 3:24 PM: "When you jump a fence, there should be a notification that says goats can't jump fences." "put the honey cake all the way in the corner". "the fence being inside at Hades Palace is weird. I would put that fence outside somewhere."
- 3:33 PM: "that's what he's guarding, is he chases them there and then guards them there, and you don't get them back until he falls asleep."
- 3:48 PM, on the doghouse: "It's weird that it's like right in front of their back door, you know? Can we position it a little differently?"
- 3:55 PM: she wants Hades' palace furnished (throne room, a place for Cerberus, his bed in another room on the bigger maps; no waiting room).
- "when he's alone, his heart breaks, he poofs out of the frame"; "make the smoke in Hades power up teal", "the Gone in Smoke and Back with Persephone should be teal smoke for him too."
- "Movable walls hide things and move every time you bump them" (her final maps' notes; Persephone: "They should move every time you bump into them").
- Global: "leave them poofing into the pen at a shrine for now"; "I kind of like that they drop off" (followGap 0.72, loseTrail 3.4); "Sentences arrive word by word"; one stop; top-down view; the name "Gods N Goats"; working notes hidden (?notes=1 shows them).

## The maps
- The fourth set of final mazes (hades-final-maze-4-2026-12-29/maps.json, the Greece file's "Hades · Maze, final hifi"), square for square,
  read from `maps.js` (made by `tools/hades-maps.cjs`). The wall pieces (torches, niches, Cerberus carvings) and the big doors' place are in
  levels.js `decor`, read off the hifi page.
- Every letter is a piece in levels.js `window.PIECES`: walked past, blocking, pushed, hopped (fence), lake, mud, shrine or pen, and an optional
  picture with its size in squares. So furniture is data: a new letter, its line in PIECES and its picture.
- Easy is 46 by 7: the palace (columns 0 to 20, its big doors in column 20), the garden, Cerberus' pen in the garden's far top corner
  (squares 25,1 to 28,3, doghouse 27,1 to 28,2), the goats' pen far right. 6 goats. The honey cake is in the palace's corner, 1,5 (also on
  Medium and Hard). Hard's fence is in the garden at 67,3 (none in the palace now). Rows 4 and 5 are clear from the big doors.

## The furnished palace (the fifth set; every room, piece and place is an AI assumption, not yet seen by Kelly)
- Kelly (Dec 29, voice): "Can you draw Hades some friggin' furniture? Why does he live in a big empty castle with marble floors? No wonder he's
  lonely." "make those room layouts make sense... he lives there. And he's a king." "I like that there are two thrones. Um, I like that there's
  like a Cerberus place to be." "I don't really want the medium's front waiting room... it reads as a restaurant." "in the bigger maps,
  Cerberus's bed is in a different room and stuff is a little bit spread throughout the house in a different way."
- Rooms, left to right. Easy: bedroom (wardrobe, royal bed, fireplace, fur rug); his private bath and shrine (shrine, towel rack, soul pool, bath
  mat, screen, oils); throne room with Cerberus' bed (his throne, Persephone's throne, throne rug, portrait of Persephone, Cerberus' bed,
  three bowls, chewed bone, treasure heap). Medium: Cerberus' room (his bed, toy basket, three bowls, three leads, chewed bone); bedroom
  (wardrobe, nightstand, royal bed, fireplace, fur rug, royal trunk); his bath and shrine; throne room (two thrones, rug, portrait, spilled
  coins, two treasure heaps). Hard: bath and shrine; bedroom; throne room; Cerberus' room; dining hall (sideboard, wine jars, dining rug, table
  with candles, his chair and hers, hers turned to face his).
- Blocks everyone: beds, wardrobe, nightstand, trunk, shrine, soul pool, towel rack, screen, oils, both thrones, treasure heaps, table, chairs,
  sideboard, wine jars, Cerberus' bed, bowls, toy basket. Walked over or past: the rugs, bath mat, spilled coins, chewed bone, and what hangs on
  the top wall (fireplace, portrait, three leads). Only his movable walls push, as before.
- Out in the dark opening and lit with the torches (the same moment, nearest Hades first): the fireplace, the table's and sideboard's candles,
  the nightstand lamp. Persephone's throne is bare, and flowers inside her circle like the columns.
- Pictures stand on the bottom edge of their squares, centred, and are drawn in the same depth order as the people; tall ones (the bed, the
  wardrobe) rise over the wall behind. Rugs and wall pieces fill their own squares.
- Wall torches and pomegranate niches: the maze thread's columns on the top row. Cerberus carvings: on the big doors' frame (rows 1 and 5) and
  on each room wall at rows 2 and 4 where there is wall. The big doors stand swung in where they did, walked over (the maze notes say their
  leaves block two squares; kept as set 4 played).
- Cerberus keeps to the garden (as before), so no furniture stands in his way. His indoor bed is furniture only.
- Each movable wall still hides three carrots: Easy 2 walls for 6 goats, Medium 3 for 8, Hard 4 for 10. The honey cake stays in the corner, 1,5.

## Hades and Persephone
- Alone 35 s, together 25 s, round and round (version 2's numbers). The bar says "Hades alone 0:35" or "Persephone 0:25".
- Alone: Hades paces near his throne (3 squares, 0.3 squares a second) in his heartbroken picture. Nothing grows.
- Going to get her (3.9 s): his heart breaks, he goes in teal smoke, and comes back with her ("Back with Persephone", in teal smoke) where
  she appears on the map (Easy: by the big doors, 19,3). Then she strolls within 7 squares of there at 0.75 squares a second, and he
  walks back to his throne (his walk is a stand-in: his standing picture with a little bob).
- Her leaving (4.9 s): he comes to her in teal smoke and they kiss, she goes in her own pink puff, his heart breaks, and he goes in teal
  smoke back to his throne.
- The game and the clock wait while these play, and the view goes to them (Persephone's level lets its clock run during its scenes).
- Her circle is 4.3 squares (the hifi page). A square grows in over 0.4 s and dies back over 0.9 s behind her. Inside it: hedges take her
  teal leaves (teal hedge 1), plant columns and pomegranate niches flower and glow (Kelly's pictures), and goats are the rust goat with the
  teal blanket; outside it, teal bones. A goat changes the moment it crosses her circle, with a small puff.
- A couple of flowers at her feet: the drawn "flowers at her feet" picture, under her as she walks.
- She makes no goats here, and nobody is ever lost for good, so you are never short and there is no "Finish with fewer".

## The opening (plays by itself; only "Skip intro" or holding Enter gets past it)
- Seven beats, about 25 s: the whole map slides by in the dark; "Hades, king of the underworld"; "Who turned out the lights?"; his power
  pose (Kelly's picture, teal smoke): the torches catch one by one, nearest first (the first 0.9 s in, then one every 0.2 s), and the dark
  lifts over 2.4 s; his heart breaks; the view slides along the goats to you; Kelly's premise.
- The garden is dark too (the coordinator's pick). He lights them once and they stay lit. Skipping lights them at once.
- Cerberus is not in the opening: you meet him in the game. Every word but the premise is an AI assumption.

## Cerberus and his pen (cerberus.js: its numbers in NUM at the top; per map in levels.js `cerberus`; his pen in maps.js `dogPen`)
- His behaviour is in its own file, `cerberus.js` (window.CERBERUS), with his pen as data, so a battle mode can use it.
- His pen: its squares (the pen floor), a 2 by 2 doghouse (solid), a fence on the squares' outside edges (top, right, bottom; it takes no
  square; the left side is all open, facing the palace). Goats can't cross that fence; the shepherd hops it. Easy's pen holds 6.
- Awake, he always chases and guards (the old "wakes happy" switch is gone). On guard he sits in the opening (Easy: on the pen's first column,
  25,2; Medium and Hard: one square outside it). Every 0.5 s he looks for the nearest loose goat (standing about or scattered, not in a pen
  or on a shrine) within `reach` steps of his post (Easy 16: the west garden; he never goes into the palace). He walks to it at 1.6 squares
  a second (you walk at 3), woofs 0.6 s, then chases it home: the goat runs ahead of him into his pen, he trots behind (run and bark). One at a
  time. A chase that can't reach the pen (a wall moved) ends after 12 s with the goat in his pen, in a puff.
- Goats inside stand at their places (every pen square but the doghouse, his square and the one in front of him) and stay there while he's
  awake. Walk up to one: "Grrr. Mine." You can't take them back.
- His ring is 1.6 squares (orange, dashed; gold while you carry the cake). You walk straight past him; he never blocks you.
- Walk into his ring without the cake: he growls 1 s (his guarding picture); if goats are following you he barks halfway through, and those
  within 3.5 squares of you scatter (2 to 4 squares away, up to 3.5 s; then they're loose, so he may chase them in). At most every 3 s.
- The honey cake waits in the corner of Hades' house (1,5). Walk over it; the shepherd carries it. Walk into his ring with it: he eats it
  where he guards (Kelly's picture, 1.6 s), then falls asleep across the opening in her three pictures (yawns 0.7 s, lies down 0.7 s, fast
  asleep) for 30 s. The goats in his pen are yours again, already won (no carrot needed).
- Asleep, his body takes his own row, one square each way (Easy: 24 to 26 on row 2) from goats. They walk out past him on the rows above and
  below (Easy: rows 1 and 3). You lead them; they follow you as usual.
- He wakes in her four pictures (opens an eye 0.8 s, stretches 1 s, shakes 0.9 s, sits happy 0.6 s) and goes back on guard. Goats still inside
  his pen are his again; the ones already out are free (he may chase a loose one in again).
- **Always winnable:** whenever he's awake with goats in his pen and there is no honey cake on the map or in your hands, a new one appears in
  the corner of Hades' house after 4 s (NUM.CAKE_BACK), with a puff and "A new honey cake waits in Hades' house." So even with every goat in
  his pen and the cake used, there is always another cake.
- The one stop is the first time you meet him (within his ring plus 2 squares of you with nothing between, or his ring plus 1 of a goat
  following you): "WOOF! Walkies?", then "Cerberus chases goats into his pen. / Feed him the honey cake." You hear him first from 8 squares.
- Left out on purpose: the old 10-second skeleton power-up, his old howl, the lava, the herd that walked behind him, "wakes happy".

## Treats, walls, lakes, pen, shrines (the shared parts)
- Carrots (terrain/treats.js, Persephone's rules): one carrot wins one goat, for good. Each movable wall hides three (the hifi page shows a
  carrot under each wall). No carrots lie in the open and none grow back: Easy has 6 under its two walls for its 6 goats, and goats
  Cerberus gives back cost none. No power-ups here: the honey cake is its own thing.
- Movable walls (terrain/terrain.js): every bump moves one, as in Persephone's level. The palace one inside, the garden one outside. None freeze.
- Lakes of souls block everyone, like ponds (the coordinator's pick); drawn in code (soul-lakes.js), ghosts drifting.
- Mud slows everyone to half pace (terrain.js). Fences: the shepherd hops them, goats can't. "Goats can't jump fences." shows over his head
  for 2.8 s the first time he hops a fence each round (his pen's fence counts), then again only when a goat following him is left behind at a
  fence (it lost the trail within 5 s of a hop, or next to a fence).
- The pen is 4 by 4 with its fence; the gate is on its left side, second row, and lies flat when it opens (as Persephone's). It opens by
  itself within about a block of you or a goat with you.
- Shrines (the plain skull, 2 by 2): the goats with you poof into the pen; a used one glows gold at its foot.
- A long herd drops goats: more than 3.4 squares behind you and a goat stops, says "baa?" and waits.

## The clock and the end screens
- Easy 90 s, Medium 115 s, Hard 105 s (AI, tuned so a clean autopilot run leaves about 20 to 40 s; a person playing it fresh will be
  slower). Node autopilot, clean run: Easy 44 s left, Medium 37, Hard 28; letting Cerberus take goats first, then feeding him: Easy 13,
  Medium 22, Hard runs out (Hard is meant to be tight). In a phone-size browser (844 by 390, touch, the in-page autopilot): Easy 41 s left
  (49 s of play), Medium 34 (86 s), Hard 35 (74 s). Hard's clock is shorter than Medium's though it has more goats: its garden is quicker
  to sweep (AI assumption, worth a real try). The stop and the scenes don't count.
- Cerberus' reach: Easy 16, Medium 14, Hard 16 steps from his post (unchanged: between 14 and 20 it changes nothing, since every other
  garden goat is further off than that).
- Both end screens are Persephone's, turned round for a pen on the right: back to the pen, each goat hops as it's counted, then "Six of six
  goats. / Good job!" with falling teal, white and pink sparks and one goat fainting from joy; or "N of six goats. / Better luck next time."
  at dusk, a pale skeleton for each one missing, and what became of them ("The clock ran out.", "Cerberus has N. He thinks he did a great
  job.", "N are still out there."). "Keep going" opens the card.

## Prompts
- The shepherd's first words, every round: "So this is where all the goats / that ate pomegranates went." The moment play starts lit (after the
  opening or Skip intro) and a skeleton goat is on the screen; if none is, as soon as one comes into view. The storyteller's "Find your goats.
  Walls that move hide carrots." follows it.
- Wandering 14 s with goats out and none with you: an arrow with a goat's face. Every goat left in Cerberus' pen: at once, an arrow to the
  honey cake, then to Cerberus. Everyone with you: an arrow to the pen. The storyteller says the step (levels.js lines find, fetchCake,
  feed, home2) at most every 16 s.

## Pictures
- Kelly's: Hades (standing, power pose, heartbroken, hug, kiss: Hades · Pieces), Cerberus (sitting, walk, run and bark, guarding, honey
  cake, falling asleep, waking up), palace walls, wall torches lit and out, niches wilted and in bloom, plant columns wilted and in bloom,
  flame columns lit and out (Hades' final pack), the teal skeleton and rust goats, teal hedge 1, Persephone, the shepherd, the carrot.
- Drawn Dec 29 and in her final pack: pen, fences, gate, throne, shrine (plain skull), big doors (swung in), honey cake, flowers at her feet,
  both movable walls, the one-slab palace floor (softer), purple ash, purple mud. Drawn in code: lakes of souls, the dogwood hedge.
- Cerberus' pen: the doghouse and fence end (AI drawn, the maze thread's first version, art/dogpen/); his pen's floor is the goats' pen floor.
- The shepherd's face for his line: a cut of his front picture.
- Stand-in: Hades walking (his standing picture with a bob; "(stand-in)" shows with ?notes=1). Still to draw: Hades walking 1 and 2.

## Checks (tools/checks)
- `node tools/checks/hades-rules.cjs`: each rule above, with the game's own code (44 checks: the pen, leading goats out past him asleep,
  the wake and retrap, always winnable, the line, the fence tip, the cake corner...).
- `MAPS=0,1,2 node tools/checks/hades-play.cjs normal,late` (REAL=thumb drives the on-screen arrows): plays each map through.
- `node tools/checks/hades-furniture.cjs`: every map's furniture: pictures load, walk-past pieces block nobody, blocking pieces stop the
  shepherd and goats, only movable walls push (leaning on furniture moves nothing), every goat, the cake and every wall reachable, every
  goat can get home, enough carrots, Cerberus keeps out of the palace and still chases garden goats by the doors into his pen.
- `node tools/checks/hades-smoke.cjs`: loads and plays the opening.
