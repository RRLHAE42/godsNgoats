# Gods N Goats: Hera's palace, the rules

December 29, 2026. Branch `hera-palace` of RRLHAE42/godsNgoats, folder `hera-palace/`. Built on Hades' final level (`hades-final/`), which is
Persephone's final-level engine. Easy, Medium and Hard. Nothing here is live. **Everything not in quotes is an AI assumption.**

## Kelly's words (all Dec 29)
- "when the goats go in Hera's house, she gets mad and does the jealous rage flame thing, and then it scares them. You don't really need the eye for the bird anymore. I think the bird just sits on a perch and its tail blinks, and every now and then it screams and it scares a goat."
- "Because when these goats get scared, they run through things." They smash vases and "can also smash the moving walls".
- Eating her apples or smashing a vase turns a goat into a golden statue until it's splashed with water from the spring. Statues can't move. The spring renews. Apples are all over the orchard, vases all over the house.
- "the flames on the wall need to glow green and yellow and like go taller".
- Boer goats, her chibi ones. Six vase designs, each on its own pedestal; a bare pedestal and a pile are left. No trees: espalier apple hedges. No rug. The throne faces the doors.
- From the other levels: "I should be able to walk past [monsters], but the goats can't." Walls "should move every time you bump into them". A fed goat follows you; a -1 shows when it eats. A hint for the missing goat. "Five of six goats, better luck next time." The name is "Gods N Goats".

## The maps
The Figma page "+Hera · Maze, initial hi-fi", square for square (hera-final-maze-2-2026-12-29/maps.json, same letters). Not looked over by Kelly yet.
The maps page says goats hop the railing too; Kelly's rule for every level is that goats can't, so here only the shepherd does. Every goat still has a way home without it.

## Hera (numbers: HERA in game.js, `hera` per map in levels.js)
- Calm: she strolls just outside her big doors. She never hurts or blocks anybody.
- **The level opens with the first rage:** goats wander in, she turns up at her throne, the flames grow, the goats bolt. Skipping the opening leaves the level exactly as watching it does.
- **After that:** calm for at least 30 s. Then, if a goat is in her house (not a statue) and you are in it or within 3 squares of the doors, she poofs to her throne and fumes for **3 s** (flames flicker, the bar counts down). Get every goat out, or onto the shrine, in that time and there is no rage.
- **The rage lasts 6 s.** Torches and flame columns burn tall, green and yellow. The goats inside bolt one after another: one goes for a moving wall if it can reach one, two at most run at vases, the rest just run 3 to 5 squares. Goats you bring in while she rages bolt too.
- Her five pictures in order: cross, feathers up (fuming), furious and her power (the rage), settling (after).

## Scared goats
- Three things scare them: her rage, the peacock, and you running (Boer goats never faint; at full fear they bolt).
- A bolting goat runs 4.4 squares a second at the nearest vase or moving wall it can reach (9 steps in a rage, 5 otherwise). With nothing near it runs off, never onto an apple.
- **A vase:** crash, dazed 1.3 s, then a golden statue where the vase stood. Everybody can walk there afterwards.
- **A moving wall:** it breaks for good, shows the carrots it hid, the goat is dazed 1.3 s and fine.

## Gold and water
- A goat that walks onto an apple on the ground eats it and turns to gold. You can walk over apples. Goats follow in your steps, so lead them round.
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
- Clocks: Easy 3:30, Medium 5:30, Hard 8:30. The test player needs about 1:35, 2:35 and 5:20.
- The one stop: the first golden statue you come near. Prompts: find, carrot, fill the jug, splash, home. End screens: Persephone's, for a pen on the right.

## Stand-ins, Kelly's to draw ("(stand-in)" shows with ?notes=1)
Golden statue and goat turning gold (her goat recolored), goat eating an apple (her grazing goat), peacock screaming (her peacock with sound rings drawn in code).

## Checks (tools/checks)
- `node tools/checks/hera-rules.cjs`: each rule above, with the game's own code.
- `node tools/checks/hera-play.cjs normal,nowalls,apples,linger,mess`: plays the maps through (MAPS=0,1,2; REAL=thumb or REAL=keys for real controls; TIMELIMIT=1500 to look for dead ends).
