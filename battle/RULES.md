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
