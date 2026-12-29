# Gods N Goats: treats and power-ups, the rules

December 28, 2026. Updated December 29 with the new floors, pens and Kelly's play notes. Built in Persephone first (branch `persephone-treats-floors-pens`, repo RRLHAE42/godsNgoats). No other god, the app or the live site has it: that waits until Kelly has tried it. Everything not in quotes is an "AI assumption".

**Kelly's words**
- "movable walls should reveal things like goat treats and power ups"; "make it so that the goats don't just inherently follow you? You have to have enough treats."
- "So power ups should be God and level specific."
- "when the goats eat the pomegranates, um, they turn into the little skeleton goats and run off the map, and so they end up in Hades level." "You can't save them, they just wander his map." "And it should explain the myth when that happens, at least for the first time it happens."
- "the map should still prompt you to try to get the same number of goats as you started with." "you'll need to be able to go to the pen and pull them out to make more goats if you need to."
- "I kind of want the shrines to be four blocks like the pen."
- Dec 29: "I kinda like the play on the carrots. I feel like you need to refine them feeding them the carrots, but I can do that in a beat in the animation. For now, add a little -1 when they eat your carrot, just the same way you did the +1 when you pick it up. I like the pomegranate thing."
- Dec 29: "I feel like the flower crown should go on your head when you pick it up, and I feel like the flower crown should make it so that goats will follow you even without carrots."

## Shared by every god (terrain/treats.js)
1. One treat wins one goat, for good. If it drops off or faints, touch it and it comes, free. A goat pulled away from a monster, or made by a god, is won already.
2. Every movable wall hides something: a treat, two treats, or one of that god's power-ups.
3. A few treats lie in the open. With an empty bag and none showing, one grows back after 10 seconds, so nobody can get stuck.
4. Power-ups wait in the bag and go off by themselves at the moment they help. No button. One marked `wear: true` (the flower crown) starts when it's picked up; `free: true` means goats follow without a treat while it runs.
5. The lesson: one goat stands with its nose to the first movable wall and butts it. Push, a treat pops out, that goat follows.
6. The bar shows the number of treats, then the power-ups waiting or running.

**To switch it on for a god:** a `treats` block on each map and `window.TREATS` in levels.js. Without them the level plays as before. `?treats=off` turns it off to compare.

## Persephone
- **Treat:** a carrot. Long and orange, so it can't pass for a pomegranate.
- **Flower crown:** goes on the shepherd's head when he picks it up, and starts then. Any goat he reaches follows, no carrot needed. Kelly, Dec 29: "I feel like the flower crown should go on your head when you pick it up, and I feel like the flower crown should make it so that goats will follow you even without carrots." AI assumptions: 12 seconds, goats that join stay won, nobody is scared and nobody drops off while it's on.
- **Narcissus:** goes off when your goats near the Siren. 12 seconds: she stares at it and stops singing.
- **Demeter's wheat:** goes off at the next season. The goats with you don't faint.
- **Pomegranates:** a goat goes for one from a square away. Two on Easy, three on Medium, four on Hard, never on the only way home. The myth is told the first time in each game, with the clock stopped; later ones only show a tag.
- **The goal** is the number you started with. Short of it: walk into the pen with no goats and stand still, and up to four come out, one at a time. Dropping goats off never lets any out. It costs no treats, and they can be lost again. Persephone's limit of four new goats lifts while you're short.
- **Stopping short:** once every goat left is home, "Finish with 4" shows (F on a keyboard). No goats left ends the round. So does the clock, a minute longer on each map.
- **Siren:** leaves goats you haven't reached alone until you meet her. Easy has one more lane past her.
- **Shrines:** 2 x 2, with a lane past each. Kelly's present picture, scaled up.

## Hades (hades-v2/lost-goats.js)
Goats lost to pomegranates on this device wander his map, eight at most, see-through, in green fire, with small crowns. They can't be led, penned, eaten or counted. With none lost, none wander.

## Pictures left to draw
Carrot, flower crown, narcissus, Demeter's wheat, four-block shrine (summer and winter). The pomegranate is Kelly's, cut from the Pomegranate column and enlarged, so a clean single one would be sharper.

## Checks (tools/checks)
`treats-static.cjs` (maps are sound) and `treats-play.cjs` (plays every map: normal, no walls pushed, treats wasted, two goats lost, all but one lost; `REAL=thumb` or `REAL=keys` uses the real controls).

Power-ups for the other 19 gods, on paper: POWER-UPS-OTHER-GODS.md beside this file.

## Pens, fences, gate and shrine (terrain/pens.js, Dec 29)
- Low-fidelity stand-ins until Kelly draws the final ones: ten pictures per season in terrain/art/pens/. Same names, square, any size.
- The pen is two by two inside; its fence stands in the blocks around it. The gate is one block, on the right side at the top.
- The gate opens by itself when the shepherd, or a goat with him, is about a block away, and shuts behind. It is drawn under everybody, so it never covers him.
- AI assumption, Kelly hasn't picked: the open gate lies flat. To slide it instead, change `GATE` to "slide" in terrain/pens.js.
- The shepherd can hop the fence beside the gate, as he hops any fence. Goats go round by the gate.
- Hades keeps his own pen, fence and shrine for now; he has the new floors.

## The intro (persephone/levels.js, window.INTRO, Dec 29)
- Kelly: "We want to do the storytelling of the god's story a little bit more." "we want to make it so you can't click to go through it, but there is a skip buttons if you do want to skip... it'll say skip intro so that people know it's an intro." "the intro should really tell the story of like the land and map you're in, which god it is." "Then it pans to your goats being kept in the land of whatever and them smelling treats and breaking out."
- Ten beats, about 42 seconds, playing by themselves: the garden slides by, Persephone and her flowers, a goat too many, Hades takes her, winter, she's back, the pen, the smell of carrots, the break-out, Kelly's premise.
- The only way past it: press "Skip intro" (down and up on the button), or hold Enter for 0.8 seconds. Taps elsewhere, other keys, the joystick and `GNG.tap()` do nothing. An app's own button calls `GNG.skipIntro()` and must say "Skip intro"; `GNG.intro` is true while it plays.
- AI assumptions: every word but the premise, the times, and that later rounds on the same visit start at the goats smelling carrots (12 seconds). Opening the page again tells it all.
- The Siren and the pomegranates aren't shown in it. Check: `node tools/checks/intro.cjs`.
- Another god's story: its own `INTRO` and lines. Only Persephone has one now.

## The ending and the boulders (Dec 29)
- Kelly: "It needs a better success screen when all the goats are home. Maybe like a little animation that pans back over there and shows them safe in the pen or something. I don't know, something more nice than what you got. I don't like the boulders. Replace them with line art so I know to replace them."
- The view goes back to the pen, the shepherd steps out and the gate shuts, each goat hops as it is counted, then "All 6 goats home!", falling flowers, and one goat faints from joy. "Keep going" opens the card, whose picture is that same pen. Words: persephone/levels.js, window.ENDING. All of it but the pan is an AI assumption.
- Finishing with fewer goats gets the same walk back, without flowers. Running out of time goes straight to the card, as before.
- For the apps: `GNG.ending` is true while it plays, `GNG.state` still says "play", and `GNG.tap()` goes on once "Keep going" shows (it does nothing before).
- Boulders: persephone/art/stand-ins/boulder.svg and boulder-winter.svg, line art for Kelly to replace. Persephone only.
- Check: `node tools/checks/ending.cjs`.

## The opening, again (Dec 29)
- Kelly: "make it so that the walls bloom while she walks past it because you have the graphics for that." "The floor should bloom too, little flowers. So just little flowers everywhere." "when she leaves, the goats need to faint." "it's before they break out, so there shouldn't be goats next to her."
- The walls are her own magic hedge (persephone/art/hedge-magic.png) over the plain one; the floor flowers are drawn in code.
- No goat is out before the break-out: her picture with the goats in it is not used in the opening, and her line is now "Flowers! Carrots! / Oops. More carrots." (AI assumption). When Hades takes her the view cuts to the pen, every goat faints (2.4 seconds, AI assumption), then snow. No line moved.

## The bloom follows her, and the pomegranate speaks (Dec 29)
- Kelly: "I meant the flower paths and bushes bloom near her, so as she wanders, they toggle on and off." In the opening and in play, in summer. When she comes back everything comes in bloom, then it is the patch again.
- AI assumptions: the patch is her blessing ring plus half a square; .4 seconds to come out, .9 to go; on her return it runs out from her and each square keeps it 4 seconds. Movable walls and mud never bloom, and no flowers grow on a square with a treat, a power-up or a pomegranate, so none of those is hidden.
- Kelly: "The pomegranate should still tell me what's up with it when I walk over it." "Hades captures goats that eat them." The line, in any season: "Watch out for pomegranates! / Hades captures goats that eat them." AI assumptions: the storyteller says it; again each time you step on one, but not within 20 seconds. Before, the only warning came from five squares away, once a game, and only with Persephone there.
- Check: `node tools/checks/bloom.cjs`.

## The walls move every time (Dec 29)
- Kelly: "it also looks like the walls only move like once. They should move every time you bump into them so you can reposition them."
- Before: a push only counted straight on, only when it shut nothing off, and many walls had one working side, so they moved once and stuck. Now, on Persephone's level, every bump moves the wall: straight on; if that can't be, sideways; if that can't be, the shepherd hops over and the wall takes his square. A push into a dead end that would trap someone is still refused, with a red shake.
- One lean moves it one square; keep pushing for the next. AI assumptions: all of this but "every time".
- terrain/terrain.js, `env.bump` (persephone/game.js sets it). Other gods keep the old push until Kelly likes this.

## What's still needed (Dec 29)
- Kelly: "the game is stuck in a loop where it doesn't end now because of how many you need to save, and that part wasn't clear... it should give you a hint to where the missing goat is. And if you have to make more goats, it should be like you're one goat short, grab a goat and take it to Persephone to fix it. It should prompt you." "you had six goats to start. Now one's missing. Take one to Persephone to fill in the gap."
- Cause: the pen held every goat there was, the count was still short, and the game never said so; walking in and out of the pen also kept letting goats out again.
- Now the storyteller says the sum in real numbers, then each next step (find it, grab one from the pen, take it to Persephone, bring them both home), with an arrow and a face on it. In winter it says to wait for her. No goats left at all ends the round. Standing still in the pen for 2 seconds after a drop-off is needed before one comes out. Times are AI assumptions (GUIDE in persephone/game.js). Check: `node tools/checks/needs.cjs 0` (1, 2).

## Two endings (Dec 29)
- Kelly: "Five of six goats, better luck next time. And then it should be when you finish six of six goats, good job type of thing."
- Every ending goes back to the pen and opens with the count. Full: "Six of six goats. Good job!" with flowers. Short: "Five of six goats. Better luck next time.", dusk, a pale goat for each one missing, and what became of them. More than you started with: "Seven of six goats. Even better!" (AI assumption). Words: persephone/levels.js, window.ENDING. Check: `node tools/checks/ending.cjs`.

## Shrine, goat, narcissus, wheat (Dec 29)
- Kelly: "I did kind of like the Persephone shrine that we had in the beginning. I just liked it four squares large." = persephone/art/shrine-big, summer and winter.
- Kelly's new purple-cape goat is built (persephone/art/goat-2) but off: "keep the original goat". Try it with `?goat=new`; the switch is `window.GOAT` in persephone/assets.js.
- Kelly: "when you meet the siren, it should explain how to, like, weave it in... Don't pile it in." One line on the narcissus where the Siren stops you, one on the wheat at the first winter (Easy has no wheat, so no line there).

## Rocks (Dec 29)
- Kelly: "replace your wireframe rocks with the rocks I'm giving you there. And sprinkle them throughout Persephone's level appropriately. Know that they don't all fit there, but different rocks for different places." Then a winter pack, one for one.
- Hers: round, slab, pebbles, mossy, sprout, stacked. Jagged, cracked and crystals are kept for Hades. AI assumptions: which are whose, the spots and the counts (9 on Easy, 12 on Medium, 16 on Hard): slabs by water, stacked by shrines, a sprout where Persephone walks, mossy in the damp. Each took the place of a hedge block, so no path closed.
- `rocks` on each level in persephone/levels.js names the rock on each X square. In winter the same rock wears its snowy picture, at the same place and size.

## The final maps and art (Dec 29, 1:19 PM)
- Kelly: "Yeah, so Persephone gets original. Yeah, you can go ahead and build out her levels. With everything we have." Original = her gray goat with the orange collar.
- The three maps are square for square the ones on her Figma page "Persephone · Maze, final". No rocks: "save rocks for another level" (the cut-outs stay in persephone-rocks-2026-12-29).
- Ponds: terrain/ponds.js, squares that join into any shape; summer, freezing (last 5 seconds of summer), frozen.
- Movable walls in winter, Kelly: "Ones you already moved stay movable, ones you haven't moved yet freeze." "they should stay where they are." Moved = snowy stone, slides. Never moved = in ice, stuck until summer; bumping one says "That one's frozen till summer. / Walls you've moved still slide." (AI words, once a game). AI assumption: moved once is moved for the whole round.
- In code: terrain/terrain.js, `env.icy` and `stuck()`; only Persephone sets it. The check that a bump leaves a way out counts only on walls that can never freeze again, and never on ice.
- After a thaw puts the shepherd off the ice, a bump that gives him more room is always allowed, so no wall can keep him in a pocket.
- While a wall shuts something off, a bump picks the square that opens things up soonest (straight on, sideways or over), so nobody goes round in circles in a tight corner (AI assumption). Otherwise straight on still comes first.
- Fixed: standing in the pen with a goat you had just let out, once nobody was short any more, could keep a round from ending. That goat is home now.
- Art: persephone/art/pens (fences, pen, gate; the open gate has no winter picture, the summer one is used), persephone/art/walls, persephone/art/treats, winter hedge = hedge-winter-2 only. The pomegranate stays Kelly's own.
- Stand-ins left: the gray goat eating a carrot and a pomegranate, the path flowers, the puff of smoke when Hades comes, the smoke around a pomegranate.
- Hades, Kelly: "i gave you new chibis for hades" "and a few for him and persephone". When he comes for her, in the opening and in play: he stands beside her, they kiss, they hug in teal smoke, then her own purple puff (AI assumption: which one goes when). The power pose and the broken heart have no moment in her level.
- Check: `node tools/checks/frozen.cjs 0` (1, 2).
- Fixed: at the thaw, a goat standing half over the water's edge could be thrown off the map, and the round never ended. Whoever stands there is set back onto their own square now. Check: frozen.cjs tries every edge of every pond.

## Winter comes in front of the goats, and a quicker Persephone (Dec 29)
- Kelly: "the goats faint before winter comes doesn't make sense. You need to [pan to] the goats. It turns to winter. They faint from the shock."
- In the opening, after Hades takes her, the view slides (no cut) to the goats standing in their pen. It turns to winter there, on the word "winter" of Demeter's line, and then they go over one after the other. The view slides back to her spot, still in snow, and she comes back. This replaces "faints (2.4 seconds), then snow" above.
- AI assumptions: they stand startled for 1 second, topple .13 s apart and lie there for 1.9 s (`SHOCK` in persephone/game.js); she is back 1.2 s after the view leaves the pen. In window.INTRO, `cue` is the word winter lands on and `after` is that 1.2.
- Kelly: "Persephone's a little slow to give you a goat." The wait in her circle is now 2 s on Easy, 2.5 on Medium and 3 on Hard; it was 4, 5 and 6 (`every`, persephone/levels.js; AI assumption). Still at most four a round, unless you are short.
- Checks: `node tools/checks/intro.cjs`, `node tools/checks/standing.cjs 0|1|2` (one goat, in her circle all round: 5 of 6, 5 of 8, 5 of 10).

## One goat always goes to Hades, and fences (Dec 29)
- Kelly: "Make it so that in Persephone's level, one goat is guaranteed to eat a pomegranate so that you see it run off."
- `first` in persephone/levels.js: the goat of square 13,5 stands at 10,1 instead, with a pomegranate at 8,1, the same on all three maps. 1.5 seconds after you take over it says "ooh, fruit!", walks over, eats, turns to bones and runs off. Nothing the player does stops it, and the view leans over to keep it in sight.
- AI assumptions: which goat and where; early in every round; it is one of the goats you came for, so you're one short and the sums and "Take one to Persephone" follow; the myth (and its pause) is told once a visit to the page, not once a round, so later rounds only say "Hades' goat now!". It is counted for Hades' level like the others (`gngHadesGoats`).
- "Lunch is in the wall" waits until that goat is gone and the sums are said.
- Kelly: "When you jump a fence, there should be a notification that says goats can't jump fences." The line is "Goats can't jump fences.", the pen's fence included. AI assumptions: the first hop of each round, then again when a goat that was following is left behind at a fence, at most every 8 seconds.
- Checks: `node tools/checks/first-goat.cjs`, `node tools/checks/fences.cjs 0|1|2`. needs.cjs and bloom.cjs play without that goat (`first = null`).

## One Siren, two Sirens, three (Dec 29)
- Kelly: "there should be one siren in easy, there should be two sirens in medium, and there should be three sirens in hard." "Make the sirens different colors, please?"
- Easy: Kelly's own at 40,5. Medium: hers at 41,3, violet (pink hair) at 60,5. Hard: hers at 41,3, violet at 60,5, blue (blond hair) at 70,2. Squares count from 0. Every `M` on a map is a Siren; they take their look in order from the pen (`SIRENS`, persephone/assets.js), and `siren.range` holds one patrol length each.
- The recolors are made from her six pictures by tools/recolor-siren.cjs into persephone/art/clean/siren-violet and siren-blue; her files are only read.
- AI assumptions: the colors, the squares, the patrols; the dashed ring is the same pink for all of them; one stop a round, at the first Siren you meet, spoken with her face; the narcissus holds the one Siren it goes off by and the others sing on; the "salad" line is said once a round; Medium and Hard get 30 more seconds (4:30 and 5:00).
- Rings never come closer than 7 squares, center to center. With goats and every movable wall shut, there is a way past each new Siren more than half the time, and the longest wait is about 10 seconds.
- Checks: `node tools/checks/sirens.cjs`; treats-play.cjs keeps clear of all of them.
