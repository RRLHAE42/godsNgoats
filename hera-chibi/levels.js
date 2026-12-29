// ============================================================
//  HERA  —  version 2 (Dec 28): one long, thin orchard you walk down and back. Three maps: easy, medium and hard.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), pages "Hera · Maze, version 2" (A to D, marked READY TO BUILD
//  Dec 28 11:35 AM, "Changed since then: nothing.") and "Hera · Pieces", in the same format as Persephone version 2.
//  Hera is she/her.
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?"
//  Kelly's Hera rules (Dec 27, her words, may be misheard): the goats got out to eat her golden apples "and she was pissed...
//   the apples also like had effects on the goats"; one Argus peacock, all eyes ("Yeah"); her "Yes" to: an apple turns a goat
//   gold and brave, a gold goat walks past the peacock, the peacock stands at the pen's mouth, the gold wears off; "I made it
//   have a power up where it screams and produces a giant eye, and then that eye should make your goats be afraid. So I'm
//   making Boer goats this level. Not all the goats faint." (the design: "Your Boer goat. Never faints, but it bolts.")
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
//  The maps are the design's, square for square ("The maps, square by square"; AI assumption in that design). The design
//  checked that you and every goat can reach every shrine and the pen without pushing a wall.
//  One row of letters per maze row.
//    #  wall: Kelly's Red leaf wall on the outside edge, her Peacock hedge inside (both block everyone)
//    .  path      P  pen, 2 x 2, gate on the right      @  shepherd start      g  Boer goat
//    S  shrine: sends gold goats to the pen; plain goats only calm down there (design, AI assumption)
//    A  golden apple tree: blocks everyone; a goat you lead past it eats an apple and turns gold
//    m  mud (half speed for everyone)      X  column (Gold leaf and Peacock columns take turns; they block everyone)
//    I  one of the six slides (Marble block, Apple basket, Chest, Vase, Planter, Cushions): lean on it and it slides one tile
//    F  gold railing (you hop it, goats can't; a labeled stand-in until it is drawn)
//    E  where Hera starts (she walks her orchard and does nothing to your goats)
//    M  the peacock, at the pen's gate (it never moves; you walk right past it)
//  AI assumptions (the design's, not said yes to yet): the maps, goat counts, shrines, the clock, 35 s calm and 15 s with the
//  eye open, round and round.
//  time: the level clock, seconds.   calm, eye: seconds each half lasts.
//  gold: secs (how long a goat stays gold), blink (it blinks for its last seconds), eat (how near a tree a following goat
//   must pass to eat, squares).   apples: per (apples on a tree; they grow back each time the eye shuts).
//  peacock: balk (plain goats won't come nearer than this, squares), run (how far a balking goat runs back, squares).
//  bolt: how far plain goats bolt when the eye opens or a fright makes them run, squares.   hera: range (steps she strolls), speed.
// ============================================================
window.LEVELS = [
  {
    name: "The golden orchard", difficulty: "Easy",
    calm: 35, eye: 15, time: 150,
    gold: { secs: 40, blink: 5, eat: 1.5 }, apples: { per: 3 }, peacock: { balk: 1.8, run: 4 }, bolt: 4, hera: { range: 3, speed: 0.5 },
    map: [
      "##############################################",
      "####....#.......#......#g.....F...#....#.g...#",
      "#PP.@..I#.A##.####.###.#.##.###.###.##.#.##.A#",
      "#PP.M...#...#.S.#..g..........#........#.....#",
      "#######.##.##.###.I###X##.#I.I##.##.##.#.#I.##",
      "####.....g..X...E.....mmm.....S..g.....g....X#",
      "##############################################"
    ]
  },
  {
    name: "The garden of the Hesperides", difficulty: "Medium",
    calm: 35, eye: 15, time: 180,
    gold: { secs: 32, blink: 5, eat: 1.5 }, apples: { per: 3 }, peacock: { balk: 1.8, run: 4 }, bolt: 4, hera: { range: 3, speed: 0.5 },
    map: [
      "####################################################################",
      "####.................#..E.mmm.....X#.......F......#....#.....g..X..#",
      "#PP.@..I#.##.###.###.##.##.A##.##.###.####.##.#A.I#.##.#.##.##.I##.#",
      "#PP.M...#....X...S.............mmm..g..#......S...X....#...........#",
      "######.##A.##.###.##.###.##.#I.##.###.####.#.##.###.##.#..###A.##.##",
      "####...g.......#....g...g...#..S...........#.g.......g......#.....g#",
      "####################################################################"
    ]
  },
  {
    name: "The peacock's court", difficulty: "Hard",
    calm: 35, eye: 15, time: 210,
    gold: { secs: 28, blink: 5, eat: 1.5 }, apples: { per: 3 }, peacock: { balk: 1.8, run: 4 }, bolt: 4, hera: { range: 3, speed: 0.5 },
    map: [
      "####################################################################################",
      "####....#g..#.................#...#..g..#........g........#............F...#mmm.g..#",
      "#PP.@..###.A#..###.####.#.##.##.####.##.#.A##I.#.##.####.##..A###.##.#####.#.#####.#",
      "#PP.M.......#..S...g...g#....E#..Smmm...F......#S........g#....#..S................#",
      "######.##.I##.#.###.###.###.#.#A.##.##.###.###.#.##.####.##.##.###.#.##I##X#..#A.###",
      "####....#........#..X.............X........g..X.......#.......X....#g......#.g.....#",
      "####################################################################################"
    ]
  }
];
//  Numbers: clock 2:30, 3:00, 3:30 (design: Easy "46 squares long, 2:30 on the clock, 6 goats, 2 shrines", Hard "84 squares
//  long, 3:30 on the clock, 10 goats, 4 shrines"; Medium 3:00 on its screens). 35 s calm and 15 s eye open (design, AI
//  assumption). AI assumptions of this build: gold lasts 40, 32 and 28 s; 3 apples a tree; the peacock's 1.8 squares.

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  Kelly: Boer goats; the goats got out to eat Hera's golden apples.
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Boer goats" },
  food: { name: "golden apples", icon: "apples" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices:
//   - characters talk on the top hedge row, the storyteller on the bottom one, never over the path or under your thumb;
//   - one voice at a time, two short lines at most; each line plays once a game; lines leave by themselves, a tap finishes one;
//   - Hera: "Grand and cross, every word with a capital letter. A brass note on each."
//   - the peacock: "Three quick stares, one eye at a time."
//   - the goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - the storyteller: "Even and plain, with no sound and no face."
//  AI assumptions (the design's): the sounds, the paces and every line except Kelly's premise.
//  Faces: [Kelly's drawing, left, top, width, height], the crop as parts of the picture (0 to 1), cut while the game runs.
//  Pace (seconds): word = between words; gap = the beat before the second line; think = the goats' long think.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    hera: { row: "top", bg: "#ddefc4", line: "#3e7a32", faceBg: "#ddefc4", pace: { word: 0.3, gap: 0.7 }, sound: "brass",
      faces: { cross: ["art/chibi/hera/hera-chibi-jealous-1.png", 0.39, 0.1, 0.25, 0.25] } },   // her cross face, from the first picture of her jealous strip (AI assumption)
    peacock: { row: "top", bg: "#fbd5e3", line: "#961e46", faceBg: "#fbd5e3", pace: { word: 0.16, gap: 0.55 }, sound: "stare",
      faces: { stare: ["art/chibi/peacock/peacock-chibi-fan-open.png", 0.52, 0.24, 0.21, 0.27] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/chibi/goat/boer-chibi-stand.png", 0.5, 0.06, 0.46, 0.45], gold: ["art/stand-ins/boer-chibi-gold-stand.png", 0.5, 0.06, 0.46, 0.45] } }   // gold: a stand-in
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. GOLDEN apples?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are Boer goats.", "They don't faint. They bolt."], when: "the gate loses" },
    hello: { who: "hera", face: "cross", text: ["My golden apples!", "You greedy goats!"], when: "the view runs ahead and meets Hera" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "hera", face: "cross", text: ["Do NOT run in my orchard."], when: "the first time you run" },
    shrine: { who: "goat", face: "gold", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    gift: { who: "hera", face: "cross", text: ["Those were a WEDDING gift."], when: "the first apple a goat eats" },
    see: { who: "peacock", face: "stare", text: ["I see you. I see you.", "I see ALL of you."], when: "THE ONE STOP: the first time you bring goats back past the peacock (the game waits)" },
    rule: { who: "storyteller", text: ["Plain goats won't pass him.", "Gold goats walk right by."], when: "right after, in the same stop" },
    darling: { who: "hera", face: "cross", text: ["Watch them, my darling."], when: "eye open comes for the first time (the view slides to her)" },
    scree: { who: "storyteller", text: ["SCREE! The eye is open. Gold goats only."], when: "eye open is everywhere" },
    expensive: { who: "goat", face: "gold", text: ["Do I look expensive?"], when: "near the far end, with a goat following you" },
    veg: { who: "hera", face: "cross", text: ["Hmph.", "Eat your vegetables."], when: "the first time eye open ends" },
    home: { who: "goat", face: "gold", text: ["Home! What's for dinner?"], when: "the first goat you walk into the pen" },
    end: { who: "storyteller", text: ["Goats are still dumb.", "But they're home."], when: "the end card, when every goat is home" }
  }
};

// ============================================================
//  HOOKS FOR THE iPHONE TV APP (the same as Persephone version 2; the engine is ../v2/engine.js):
//   window.GNG.setStick(dx, dy)   push the thumb stick: dx, dy from -1 to 1 along the maze's across and down. How far it is
//                                 pushed is the speed: up to about 0.9 walks, 0.9 or more runs. Keeps steering until the next call.
//   window.GNG.releaseStick()     let go: the shepherd stops.
//   window.GNG.showStick(false)   hide the on-screen stick; showStick(true) brings it back.
//   window.GNG.tap()              the same as a tap on the screen: skips the opening, finishes a line, or ends the one stop.
//   window.GNG.state              "ready", "open" (the opening), "play", "won" or "lost".
//  From a parent page, for an <iframe>:  frame.contentWindow.postMessage({ type: "gng-stick", dx, dy }, "*"),
//   { type: "gng-stick-release" }, { type: "gng-show-stick", on: false }, { type: "gng-tap" }.
//  URL: ?stick=off  starts with the on-screen stick hidden.
//  The TV's tilt steering (Menu > Steer: Tilt, with "Playing on a TV?" on) works as in Persephone version 2.
// ============================================================
