# Gods N Goats: Hera's palace, the rules

December 29, 2026. Branch `hera-palace-2` of RRLHAE42/godsNgoats, folder `hera-palace/`. Built on Hades' final level (`hades-final/`), which is
Persephone's final-level engine. Easy, Medium and Hard. Nothing here is live. **Everything not in quotes is an AI assumption.**

## Kelly's words (all Dec 29)
- "when the goats go in Hera's house, she gets mad and does the jealous rage flame thing, and then it scares them. You don't really need the eye for the bird anymore. I think the bird just sits on a perch and its tail blinks, and every now and then it screams and it scares a goat."
- "Because when these goats get scared, they run through things." They smash vases and "can also smash the moving walls".
- Eating her apples or smashing a vase turns a goat into a golden statue until it's splashed with water from the spring. Statues can't move. The spring renews. Apples are all over the orchard, vases all over the house.
- "the flames on the wall need to glow green and yellow and like go taller".
- Boer goats, her chibi ones. Six vase designs, each on its own pedestal; a bare pedestal and a pile are left. No trees: espalier apple hedges. No rug. The throne faces the doors.
- From the other levels: "I should be able to walk past [monsters], but the goats can't." Walls "should move every time you bump into them". A fed goat follows you; a -1 shows when it eats. A hint for the missing goat. "Five of six goats, better luck next time." The name is "Gods N Goats".

- 6:17 PM, after trying it: "she should use the jealous rage because she's mad they are in her house it scares then they break the vases then she powers up again to turn them all to gold. If they eat an apple she gets mad and turns that goat to gold"

## The maps
The Figma page "+Hera · Maze, initial hi-fi", square for square (hera-final-maze-2-2026-12-29/maps.json, same letters). Not looked over by Kelly yet.
The maps page says goats hop the railing too; Kelly's rule for every level is that goats can't, so here only the shepherd does. Every goat still has a way home without it.

## Hera (numbers: HERA in game.js; `hera.patience` per map in levels.js)
Kelly's order, each time it happens (and once in the opening):
1. **Goats in her house make her mad.** Nothing else starts it. While a goat is in there (not a statue, not on the shrine) the pill in the bar fills green for **6 s**; it drains when none is. A goat that breaks a vase between rages makes her mad at once.
2. **She fumes for 3 s** at her throne: cross, then feathers up. "Goats! In MY house!" Get every goat out, or onto the shrine, and she calms down.
3. **Power-up one, the jealous rage** (her furious picture, green swirls): torches and flame columns burn tall, green and yellow. It scares the goats: one goes for a moving wall if it can reach one, every other one runs at a vase it can reach (9 steps), and with no vase left it runs 3 to 9 squares for the doors. Goats that crash stand there dazed. Goats you bring in now bolt too.
4. **Power-up two, the gold** (her golden apple blazing), 0.9 s after the last crash: "You broke my vases! Now you're ALL gold!" It blazes 1.4 s, then the gold sweeps from her to the doors in 1.3 s. Every goat it passes in her house turns to gold, vase or no vase. Goats out of her house, or on the shrine, are safe.
5. She settles, and strolls outside her doors again. She never hurts or blocks the shepherd.
- In play she slides in across the top at 2, 3 and 4, so you see it wherever you are.
- **The level opens with all of it once.** Skipping the opening leaves the level exactly as watching it does. Every goat that was in her house is gold (Easy 3, Medium 4, Hard 5).
- **An apple:** a goat that walks onto one eats it. She turns up beside it, cross, feathers up, then her golden apple blazes, a flash, and that one goat is gold (2.5 s). If she is busy raging, the goat chews until she is done.

## Scared goats
- Three things scare them: her rage, the peacock, and you running (Boer goats never faint; at full fear they bolt).
- A bolting goat runs 4.4 squares a second. Outside a rage it picks a vase or moving wall within 5 steps, or runs off 3 to 5 squares, never onto an apple.
- **A moving wall:** it breaks for good, shows the carrots it hid, the goat is dazed 1.3 s and fine (unless it's a rage and the gold gets it).

## Gold and water
- You can walk over apples. Goats follow in your steps, so lead them round.
- Walk up to the spring and the jug is full. Walk up to a statue and you splash it: 0.9 s later it follows you, won, no carrot needed. **One jug, one goat.** The spring never runs dry.
- A statue can't move, can't use a shrine, and can't be scared.

## The peacock (BIRD in game.js)
- On his perch in the middle of the room, his tail blinking open, half, shut. No eye.
- Every 20 s, only while you're within 9 squares and Hera is calm: he shakes and puffs up for 1.4 s, then screams, and the nearest goat within 2.2 squares bolts. The first comes no sooner than 8 s in.

## Shared rules
- Carrots: two under each moving wall, plus one near your start that grows back 10 s after you have none and see none. One carrot wins one goat for good.
- Moving walls move on every bump, and never onto an apple, a statue, a broken vase or beside the spring.
- Shrines send the goats with you to the pen. More than 3.4 squares behind you and a goat stops. Hopping the railing shows "Goats can't jump fences".
- Nobody is ever lost for good, so you're never short and there is no "Finish with fewer".
- Clocks: Easy 3:30, Medium 5:30, Hard 8:30. The test player needs about 1:20, 2:25 and 3:50.
- The one stop: the first golden statue you come near. Prompts: find, carrot, fill the jug, splash, home. End screens: Persephone's, for a pen on the right.

## Stand-ins, Kelly's to draw ("(stand-in)" shows with ?notes=1)
Golden statue and goat turning gold (her goat recolored), goat eating an apple (her grazing goat), peacock screaming (her peacock with sound rings drawn in code).

## Checks (tools/checks)
- `node tools/checks/hera-rules.cjs`: each rule above, with the game's own code.
- `node tools/checks/hera-play.cjs normal,nowalls,apples,linger,mess`: plays the maps through (MAPS=0,1,2; REAL=thumb or REAL=keys for real controls; TIMELIMIT=1500 to look for dead ends).
