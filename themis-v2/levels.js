// ============================================================
//  THEMIS  —  version 2 (Dec 28): one long, thin law court you walk down and back. Three maps: easy, medium and hard.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh, only read, never changed), pages "Themis · Maze, version 2" (A to E,
//  marked CURRENT, version 2) and "Themis · Pieces", in the same format as Persephone version 2. Themis (Titan goddess of law,
//  the scales) is one of the newer Greek gods: every rule of hers is the design's (AI assumption), not yet looked at by Kelly.
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?"
//  Kelly (Dec 28): "Use the new walls and columns throughout." (her Laurel hedge, Brick wall and Scroll column)
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." So
//   Python never blocks or pushes the shepherd; only goats faint when it touches them.
//  The maps are the design's, square for square ("The maps, square by square"). The design checked that you and every goat can
//  get to every shrine and to the pen with every short cut (balance gate) shut, and without pushing a wall.
//  One row of letters per maze row.
//    #  brick wall on the outside edge, laurel hedge inside
//    .  path      P  pen, 2 x 2, gate on the right      @  shepherd start      g  goat (the stand-in goat)
//    S  shrine, the oracle tripod (goats brought here are sent to the pen)
//    T  scale pan (two on every map, the two pans of one pair of scales): park goats on it
//    D  balance gate: a short cut through the hedge; it opens when the pan with its mark is low, and at recess
//    m  mud (half speed for everyone)
//    X  tripod bowl, rule tablet or scroll column (they take turns; they block everyone)
//    I  small, medium or big weight (lean on it and it slides one tile; on a pan it weighs 1, 2 or 3 goats)
//    F  stone rail fence (you hop it, goats can't)
//    E  Themis        M  Python, asleep
//  All AI assumptions (the design's): the maps, goat counts, shrines, the clock, 35 s in session and 20 s of recess, the ring
//  around Python (1.6 squares), Python weighing 3 goats, the weights weighing 1, 2 and 3.
//  session, recess: seconds each half lasts, round and round.  time: the level clock, seconds.
//  python: ring (squares: goats this close faint), weighs (in goats).
// ============================================================
window.LEVELS = [
  {
    name: "The small scales", difficulty: "Easy",
    session: 35, recess: 20, time: 150,
    python: { ring: 1.6, weighs: 3 },
    map: [
      "##############################################",
      "####...#....g...E.....g..#...#...g..#.......g#",
      "#PP.@.X#.D#.####.#I##.#.####.#.##.###.D#.##I.#",
      "#PP....#...Tmmm..S..#....F.S........#T...X...#",
      "######.#.###.#.I##.####.I##.I#.##.###.##.###.#",
      "####.........#..g.....X......#..M........#..g#",
      "##############################################"
    ]
  },
  {
    name: "The court in session", difficulty: "Medium",
    session: 35, recess: 20, time: 180,
    python: { ring: 1.6, weighs: 3 },
    map: [
      "####################################################################",
      "####.......#...#T....E....g#........g.F.....X#......g...#..X...#..g#",
      "#PP.@..###.##.I#.##.##I.##.#.#.###.##.##.###.#.###.###.###.###.#.###",
      "#PP....#...mmm.#..S........#....#..S.....mmm.#..S..............#...#",
      "######.##.##D.##.##.###.##.##.###.##.##D.###.#I.###.##.##I.D##.#.###",
      "####..g....#..g..X..#.............X...#..M..g.......#T..#.......g..#",
      "####################################################################"
    ]
  },
  {
    name: "The high court", difficulty: "Hard",
    session: 35, recess: 20, time: 210,
    python: { ring: 1.6, weighs: 3 },
    map: [
      "####################################################################################",
      "####....#....#....g.......g#...E..g....#.....#X.........#...#.......F..........#..g#",
      "#PP.@..##.##.#.##.##..####.##.###.###D.#.##.###.##.###.###.D##.###.###..##X##D.#.###",
      "#PP.....mmm..#....#S....T..#....S.......g.........S.#.......mmm...S..T...#.........#",
      "######.###.###I..###D.##.###.##.#.##.###.##.I#.####.#.#####.##.###.##.##.##.##.##I.#",
      "####.....g.......X.....#......X.#......F...........g...M#..g....#X..g.........g#...#",
      "####################################################################################"
    ]
  }
];
//  Numbers (design page E, "The numbers"): clock 2:30, 3:00, 3:30; 6, 8 and 10 goats; 2, 3 and 4 shrines; 5, 4 and 3 walls you
//  can push; 2, 3 and 4 balance gates; 35 s in session then 20 s of recess on every map; the ring around Python 1.6 squares;
//  Python weighs 3 goats. The map names are the design's (Easy "The small scales", Hard "The high court"); Medium's name
//  "The court in session" is an AI assumption of this build (the design draws Medium but names it only "Medium").

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  AI assumptions (the design's): LaMancha goats (no picture yet, so Kelly's original Persephone goat stands in); a rule book.
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "LaMancha goats" },
  food: { name: "a rule book", icon: "book" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices:
//   - characters talk on the top wall row, the storyteller on the bottom one, never over the path or under your thumb;
//   - one voice at a time, two short lines at most; each line plays once a game; lines leave by themselves, a tap finishes one;
//   - Themis: "Calm and exact. A small bell after each sentence."
//   - Python: "Slow, with a long sss."
//   - the goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - the storyteller: "Even and plain, with no sound and no face."
//  AI assumptions: every line except Kelly's premise, the paces and the sounds, and when each line shows (the "when" notes).
//  Faces: [picture, left, top, width, height], the crop as parts of the picture (0 to 1), cut while the game runs. Themis and
//  Python have no drawings yet, so their faces are cut from the design's map sketches.
//  Pace (seconds): word = between words; gap = the beat before the second line; think = the goats' long think.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    themis: { row: "top", bg: "#f3efe4", line: "#5a4a2a", faceBg: "#ffffff", pace: { word: 0.26, gap: 0.7 }, sound: "bell",
      faces: { plain: ["art/standin/themis.png", 0.378, 0.13, 0.22, 0.293] } },
    python: { row: "top", bg: "#e3f0d8", line: "#2f6a2a", faceBg: "#ffffff", pace: { word: 0.45, gap: 0.8 }, sound: "hiss",
      faces: { coiled: ["art/standin/python.png", 0.537, 0.081, 0.293, 0.39] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/goat/goat-stand.png", 0.45, 0.04, 0.55, 0.5], scared: ["art/goat/goat-scared.png", 0.45, 0.04, 0.55, 0.5] } }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... PAPER?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are LaManchas.", "They never heard a rule in their lives."], when: "the gate loses; one faints at the bang" },
    hello: { who: "themis", face: "plain", text: ["There are rules here.", "Your goats are eating them."], when: "the view runs ahead and meets Themis" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "themis", face: "plain", text: ["Rule 12.", "No running."], when: "the first time you run" },
    shrine: { who: "goat", face: "scared", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    park: { who: "themis", face: "plain", text: ["Noted."], when: "the first time: park goats on a pan" },
    comfy: { who: "python", face: "coiled", text: ["Ssso comfy."], when: "THE ONE STOP: you meet Python (the game waits)" },
    rule: { who: "storyteller", text: ["Python weighs 3 goats.", "Level the pans and he leaves."], when: "right after, in the same stop" },
    recess: { who: "themis", face: "plain", text: ["Recess! Twenty seconds."], when: "recess comes for the first time (the view slides to Themis)" },
    open: { who: "storyteller", text: ["Every gate is open. Go!"], when: "recess is everywhere, right after" },
    far: { who: "goat", face: "blank", text: ["I ate rule 9."], when: "near the far end, with a goat following you" },
    order: { who: "themis", face: "plain", text: ["Order.", "Order!"], when: "the first time recess ends (the goats don't hear the bell, so she rings it twice)" },
    home: { who: "goat", face: "blank", text: ["Home! What's for dinner?"], when: "the first goat you walk into the pen" },
    end: { who: "storyteller", text: ["Goats are still dumb.", "But they're home."], when: "the end card, when every goat is home" }
  }
};

// ============================================================
//  HOOKS FOR THE iPHONE TV APP (the same as Persephone version 2; the engine is ../v2/engine.js):
//   window.GNG.setStick(dx, dy)   push the thumb stick: dx, dy from -1 to 1 along the maze's across and down. How far it is
//                                 pushed is the speed: up to about 0.9 walks, 0.9 or more runs. Keeps steering until the next call.
//                                 The app's direction pad: send about 0.85 to walk, and 1 only while Run is held.
//   window.GNG.releaseStick()     let go: the shepherd stops.
//   window.GNG.showStick(false)   hide the on-screen stick; showStick(true) brings it back.
//   window.GNG.tap()              the same as a tap on the screen: skips the opening, finishes a line, or ends the one stop.
//                                 In this level, standing on a scale pan, it also parks the goats with you there, or picks
//                                 up the ones parked there (the design: "Walk over a pan with goats and tap").
//   window.GNG.state              "ready", "open" (the opening), "play", "won" or "lost".
//  From a parent page, for an <iframe>:  frame.contentWindow.postMessage({ type: "gng-stick", dx, dy }, "*"),
//   { type: "gng-stick-release" }, { type: "gng-show-stick", on: false }, { type: "gng-tap" }.
//  URL: ?stick=off  starts with the on-screen stick hidden.
//  The TV's tilt steering (Menu > Steer: Tilt, with "Playing on a TV?" on) works as in Persephone version 2.
// ============================================================
