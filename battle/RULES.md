# Battle mode: the rules (Dec 29, 2026)

**Kelly's words**
- "in battle mode the maze has a pen at each end". "it's the shepherd versus the monster. You choose if you're the shepherd or the monster. If you both play as monsters, you're sirens and you run around and eat the goats. And if you both play as shepherds... you each have your own pen." "you figure that out for the play of the game".
- "where in the beginning you choose if you want to be a shepherd or a monster." "it can be monster versus monster, shepherd versus shepherd".
- "if you're doing it on a phone, there's a QR code for the other person to scan and get their controller."
- Older rules kept: the shepherd walks past monsters; goats need a treat before they follow; goats can't jump fences (and the game says so when you hop one with goats behind you); arrows or a joystick, left or right; running scares goats.

**Everything below is an AI assumption.** Numbers: TUNE in rules.js and each god's god.js.

- One screen, the whole maze in view, 22 by 9. The right half mirrors the left, so neither end is better.
- A round is 90 seconds at most, and ends early when no goats are left. The most goats wins. A tie: one last goat in the middle, 25 seconds; if nobody gets it, a draw. Rematch, Swap roles, Change players.
- 12 goats to start, and Persephone makes up to 7 more.
- Shepherd: starts with one carrot, carries four at most. A goat follows for a carrot, three at a time. In through a gate, or onto the shrine (it rests 20 seconds after each use).
- Shepherd against a monster: both pens are the shepherd's, so the monster can't just sit at one gate.
- Two shepherds: one pen each. A carrot wins a goat over, even one that is following the other shepherd. Goats in a pen are safe.
- Siren: walk into a goat to eat it. Hold Sing: goats that hear come to her, and she walks slowly. After each goat she can't eat or sing for about four seconds. Goats near her when she isn't singing bolt, then faint.
- Two Sirens: more goats come out of both pens, four times. The second Siren is recolored (a stand-in until the recolored drawings land).
- Persephone strolls in the middle. Goats in her circle can't be eaten, and she makes a new one every four seconds while a goat is there.
- Winter comes at 24 seconds for 12 seconds, and again: every goat outside a pen faints, Hades takes Persephone, ponds freeze and can be crossed. Nobody drowns at the thaw.
- The flower in the middle: with two shepherds a crown (goats follow without a carrot, six seconds). Otherwise a narcissus: it makes the other monster stop and stare for four seconds, or a lone monster sing louder for six.
- Left out: pomegranates, movable walls, wheat, the Siren's stop.
- Fairness: tools/fair.cjs plays rounds between two simple computer players. Shepherd against Siren comes out about even, and so do the two ends.

## Hades' palace (Dec 29)
Kelly's words: "you're either Cerberus or the shepherd, if you're Cerberus, you are corralling them all into a pen that has a little doghouse in it"; "he chases them there and then guards them there, and you don't get them back until he falls asleep." The doghouse is not in front of a palace door (3:48 PM).
AI assumptions, all in battle/hades/god.js and TUNE.hound in rules.js:
- Each player owns the pen on their side. A round always runs its 90 seconds.
- A goat within 1.6 squares of Cerberus runs for his pen. Goats behind the shepherd only leave for a howl (3.2 squares, every 6 seconds). Of two dogs, the nearer one can turn a running goat.
- Honey cake turns up in the middle after 14 seconds, then every 22. The shepherd taking it puts Cerberus to sleep for 6 seconds, and his goats walk out one a second; they follow the shepherd without a carrot. Cerberus eats it himself if he runs into it. With two dogs it puts the other one to sleep, and comes sooner when every goat is penned.
- Persephone visits the hall for 15 seconds at a time. In her circle goats are safe from Cerberus and turn from bones to live goats, and the dead plants bloom.
- The hall is dark until go, when Hades lights the torches.

## Hera's orchard (Dec 29)
Kelly's words: "you can either be Hera or Shepherd, and you're either trying to collect more sheep, more goats, or turn more goats gold"; "the apples aren't all over the ground. Hera's just carrying one, and so they turn gold when she goes to touch the goats"; "Yes" to the shepherd splashing a golden goat with spring water to win it back; "every, I don't know, 5 minutes or something... on the same clock, Hera can use her jealous rage to scare goats and have some break out of the pen"; "Yes, no rug."
AI assumptions, in battle/hera/god.js and TUNE.hera in rules.js:
- The shared clock rings after 12 seconds, then every 18, because a round is 90 seconds. Each ring gives the shepherd one jug of water (filled at either spring) and Hera one rage; they don't add up.
- After a touch, Hera's apple needs 3.2 seconds before the next. Statues stay where they are and count for her. Splashing washes every golden goat within 1.2 squares.
- A rage scares the goats within 3.4 squares, and two break out of the fuller pen. They still know the shepherd, so they follow him again without a carrot.
- Vases and moving walls block everyone until a scared goat smashes them. Vases don't turn goats gold here, and nobody pushes the walls.
- The peacock sits in the middle of the hall; every 13 seconds he screams and scares one goat within 3.2 squares.
- Hera against Hera: three waves of three more goats, so the count is odd.

## Playing the computer (Dec 29)
Kelly: "Make the battles have a mode where you can play the computer." Before a round you choose Play a friend or Play the computer, then a side for you and one for the computer, in any mix. Alone on a phone there is one stick (or arrows) and one button.
AI assumptions, in battle/bots.js: three strengths, starting on Easy. Easy walks at 70% speed, stops to think, never runs as a shepherd and is slow with its button; Medium walks at 84%; Hard plays at full speed. It follows the same rules, uses only what is on the screen, and a bubble by its number shows what it is after.
