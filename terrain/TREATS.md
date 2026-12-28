# Gods N Goats: treats and power-ups, the rules

December 28, 2026. Built in Persephone first (branch `persephone-treats`, repo RRLHAE42/godsNgoats). No other god, the app or the live site has it: that waits until Kelly has tried it. Everything not in quotes is an "AI assumption".

**Kelly's words**
- "movable walls should reveal things like goat treats and power ups"; "make it so that the goats don't just inherently follow you? You have to have enough treats."
- "So power ups should be God and level specific."
- "when the goats eat the pomegranates, um, they turn into the little skeleton goats and run off the map, and so they end up in Hades level." "You can't save them, they just wander his map." "And it should explain the myth when that happens, at least for the first time it happens."
- "the map should still prompt you to try to get the same number of goats as you started with." "you'll need to be able to go to the pen and pull them out to make more goats if you need to."
- "I kind of want the shrines to be four blocks like the pen."

## Shared by every god (terrain/treats.js)
1. One treat wins one goat, for good. If it drops off or faints, touch it and it comes, free. A goat pulled away from a monster, or made by a god, is won already.
2. Every movable wall hides something: a treat, two treats, or one of that god's power-ups.
3. A few treats lie in the open. With an empty bag and none showing, one grows back after 10 seconds, so nobody can get stuck.
4. Power-ups wait in the bag and go off by themselves at the moment they help. No button.
5. The lesson: one goat stands with its nose to the first movable wall and butts it. Push, a treat pops out, that goat follows.
6. The bar shows the number of treats, then the power-ups waiting or running.

**To switch it on for a god:** a `treats` block on each map and `window.TREATS` in levels.js. Without them the level plays as before. `?treats=off` turns it off to compare.

## Persephone
- **Treat:** a carrot. Long and orange, so it can't pass for a pomegranate.
- **Flower crown:** goes off when you first run with goats. 12 seconds: nobody is scared, nobody drops off.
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
