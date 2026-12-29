# Gods N Goats: Hades' final level, the rules

December 29, 2026. Branch `hades-final` of RRLHAE42/godsNgoats, folder `hades-final/`. Built on Persephone's final level (`persephone/`,
branch `persephone-final-level`) and the Cerberus boss (`hades-cerberus/`, branch `hades-cerberus`). Nothing here is live.
**Easy is built and checked. Medium and Hard wait in `window.LEVELS_TODO` (levels.js); see NOTES.md in the project folder.**
Everything not in quotes is an AI assumption.

## Kelly's words
- Dec 29, 2:59 PM: "I updated Cerberus so you can see what happens when he wakes up. If you can add all that to the Hades level, and build that one out for me to play and test."
- "It's just growth or no growth for her presence, and the growth is literal to her radius and presence. It's not seasonal." "in Hades' world they should just all be skeletons. And then when Persephone shows up, they toggle back to the other style of goat." Her answer on how: only inside Persephone's circle. "We want the blanketed goat to be teal... We want rust."
- "it should all light up as she walks past it"; the columns "should have little plants on them, but they should be dead when Persephone's not there"; the niche "should glow a little when she walks by when it grows"; path flowers "should just be like a couple around her feet".
- "I want the level to start in faded darkness with all the torches out, and then I want Hades to use his power up to turn them on".
- "the pen should actually start on the other side of the map, and the dog would be hanging out like somewhere in the middle, and Hades is probably hanging out alone in his place, and then sometimes he's there with Persephone... the honey cake is in Hades' house. And that's what you need for the dog."
- Cerberus: "he goes and picks them up one at a time. So he kind of ends up with a herd while you do something. And then you gotta, he's like your final boss". "Honey cake." "you should feed him the cake so he passes out. And then you get the [goats] back." He eats nobody.
- "I should be able to walk past [monsters], but the goats can't."
- "when he's alone, his heart breaks, he poofs out of the frame"; "make the smoke in Hades power up teal", "the Gone in Smoke and Back with Persephone should be teal smoke for him too."
- "Movable walls hide things and move every time you bump them" (her final maps' notes; Persephone: "They should move every time you bump into them").
- Global: "leave them poofing into the pen at a shrine for now"; "I kind of like that they drop off" (followGap 0.72, loseTrail 3.4); "Sentences arrive word by word"; one stop; top-down view; the name "Gods N Goats"; working notes hidden (?notes=1 shows them).

## The maps
- Kelly's Figma page "Hades · Maze, final hifi" (frame 126:136), square for square. The page matches the lo-fi letters (maps.json in
  hades-final-maze-2026-12-29); the wall pieces (torches, niches, Cerberus carvings) and the big doors' place were read off the hifi page.
- Easy is 46 by 7: the palace (columns 0 to 20, its big doors in column 20), the garden, the pen far right. 6 goats.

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

## Cerberus (each number is in CERB in game.js or `cerberus` in levels.js)
- He walks at 1.6 squares a second (you walk at 3) and takes the nearest loose goat (standing about or scattered), then stops 0.8 s: one at a
  time. His goats follow him in a line, 0.62 squares apart, each with a red ring at its feet.
- He stays out in the garden, "in the middle": he never goes into the palace, and he only goes for goats within 12 steps of where he starts.
  With nobody to take he walks his herd to his den, the square within 6 steps of his start that is farthest from the pen, and strolls 3
  squares round it.
- He keeps to plain floor and mud (no lakes, fences, shrines, the pen, its gate or a movable wall). You can't take goats out of his herd.
- His ring is 1.6 squares (orange, dashed; gold while you carry the cake). You walk straight past him; he never blocks you.
- Walk into his ring without the cake: he growls 1 s (his guarding picture); if goats are following you he barks halfway through, and those
  within 3.5 squares of you scatter (they run 2 to 4 squares away for up to 3.5 s, then stand loose, so he may take them); then he trots off
  for 2.2 s (his run-and-bark pictures) at 1.6 times his pace. He barks at most every 3 s.
- The honey cake waits in Hades' house (Easy: 2,5). Walk over it to pick it up; the shepherd carries it. Walk into his ring with it: he
  eats it (Kelly's picture, 1.6 s), then falls asleep in her three pictures (yawns 0.7 s, lies down 0.7 s, then fast asleep) for 30 s.
- As he starts to eat, the goats in his herd walk back to you for up to 8 s (then they wait where they are), already won: no carrot needed.
- He wakes in her four pictures: opens an eye (0.8 s), stretches (1 s), shakes (0.9 s), sits happy.
- **RULES.CERBERUS_WAKES_HAPPY = true** (levels.js; Kelly hasn't answered yet): once awake he sits happy with his tail wagging and leaves the
  goats alone for the rest of the round. Set it to false and he herds again, and a new honey cake waits where the first one was.
- The one stop is the first time you meet him (within his ring plus 2 squares of you with nothing between, or his ring plus 1 of a goat
  following you): "WOOF! Walkies?", then "Cerberus herds loose goats away. / Feed him the honey cake." You hear him first from 8 squares.
- Left out on purpose: the old 10-second skeleton power-up, his old howl, the lava.

## Treats, walls, lakes, pen, shrines (the shared parts)
- Carrots (terrain/treats.js, Persephone's rules): one carrot wins one goat, for good. Each movable wall hides three (the hifi page shows a
  carrot under each wall). No carrots lie in the open and none grow back: Easy has 6 under its two walls for its 6 goats, and goats
  Cerberus gives back cost none. No power-ups here: the honey cake is its own thing.
- Movable walls (terrain/terrain.js): every bump moves one, as in Persephone's level. The palace one inside, the garden one outside. None freeze.
- Lakes of souls block everyone, like ponds (the coordinator's pick); drawn in code (soul-lakes.js), ghosts drifting.
- Mud slows everyone to half pace (terrain.js). Fences: the shepherd hops them, goats can't.
- The pen is 4 by 4 with its fence; the gate is on its left side, second row, and lies flat when it opens (as Persephone's). It opens by
  itself within about a block of you or a goat with you.
- Shrines (the plain skull, 2 by 2): the goats with you poof into the pen; a used one glows gold at its foot.
- A long herd drops goats: more than 3.4 squares behind you and a goat stops, says "baa?" and waits.

## The clock and the end screens
- Easy: 90 s. A clean run with the in-page autopilot in a phone-size browser used 56 s of play and left 35 s (the stop and the scenes don't
  count). The Node autopilot left 31 to 42 s; letting Cerberus take goats first and feeding him later left 22 s.
- Both end screens are Persephone's, turned round for a pen on the right: back to the pen, each goat hops as it's counted, then "Six of six
  goats. / Good job!" with falling teal, white and pink sparks and one goat fainting from joy; or "N of six goats. / Better luck next time."
  at dusk, a pale skeleton for each one missing, and what became of them ("The clock ran out.", "Cerberus has N. He thinks he did a great
  job.", "N are still out there."). "Keep going" opens the card.

## Prompts
- Wandering 14 s with goats out and none with you: an arrow with a goat's face. Every goat left in Cerberus' herd: at once, an arrow to the
  honey cake, then to Cerberus. Everyone with you: an arrow to the pen. The storyteller says the step (levels.js lines find, fetchCake,
  feed, home2) at most every 16 s.

## Pictures
- Kelly's: Hades (standing, power pose, heartbroken, hug, kiss: Hades · Pieces), Cerberus (sitting, walk, run and bark, guarding, honey
  cake, falling asleep, waking up), palace walls, wall torches lit and out, niches wilted and in bloom, plant columns wilted and in bloom,
  flame columns lit and out (Hades' final pack), the teal skeleton and rust goats, teal hedge 1, Persephone, the shepherd, the carrot.
- Drawn Dec 29 and in her final pack: pen, fences, gate, throne, shrine (plain skull), big doors (swung in), honey cake, flowers at her feet,
  both movable walls, the one-slab palace floor (softer), purple ash, purple mud. Drawn in code: lakes of souls, the dogwood hedge.
- Stand-in: Hades walking (his standing picture with a bob; "(stand-in)" shows with ?notes=1). Still to draw: Hades walking 1 and 2.

## Checks (tools/checks)
- `node tools/checks/hades-rules.cjs`: each rule above, with the game's own code (27 checks).
- `node tools/checks/hades-play.cjs normal,late` (REAL=thumb drives the on-screen arrows): plays Easy through.
- `node tools/checks/hades-smoke.cjs`: loads and plays the opening.
