// ============================================================
//  HERACLES  —  version 2 (Dec 28): one long, thin olive grove you walk down and back. Three maps: easy, medium and hard.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), pages "Heracles · Maze, version 2" (A to E, each marked "CURRENT,
//  version 2"; the Pieces page's status still reads "NOT BUILT YET") and "Heracles · Pieces", in the same format as Persephone
//  version 2. Heracles is one of the newer Greek gods: every rule of his is the design's (AI assumption), not yet looked at by
//  Kelly. Heracles is he/him.
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?"
//  Kelly (Dec 28): "Use the new walls and columns throughout." (her Olive hedge, Big stone wall and Fallen column)
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." So
//   neither the Nemean lion nor Heracles ever blocks, pushes or bounces the shepherd; only goats are frightened.
//  The maps are the design's, square for square ("The maps, square by square"). The design checked that you and every goat can
//  get to every shrine and to the pen with every short cut shut, and without pushing a wall.
//  One row of letters per maze row.
//    #  big stone wall on the outside edge, olive hedge inside
//    .  path      P  pen, 2 x 2, gate on the right      @  shepherd start      g  goat (Kiko; the stand-in goat for now)
//    S  shrine, the lion altar (goats brought here are sent to the pen)
//    L  a wall he can lift: blocks everyone while the walls are down; open while he holds them up; call him to move one
//    C  the two-door cave: walk straight through; the lion walks in and gets stuck; shut its doors with it inside
//    m  mud (half speed for everyone)
//    X  resting rock, spare club or water jar (they take turns; they block everyone)
//    I  boulder, fallen column or cracked stone (lean on it and it slides one tile)
//    F  log fence (you hop it, goats can't)
//    E  where Heracles starts       M  the Nemean lion
//  All AI assumptions (the design's): the maps, goat counts, shrines, the clock, 35 s of walls down and 20 s of walls up, the
//  lion's ring, speed and roar.
//  down, up: seconds each half lasts, round and round.  time: the level clock, seconds.
//  lion: ring (squares: goats inside it faint), speed (tiles a second), roarEvery (seconds), roar (squares a roar reaches),
//   range (how far from his start he prowls, steps; AI assumption of this build).
//  heracles: lift (squares he carries a wall), thump (squares round him where goats faint when he puts the walls down).
// ============================================================
window.LEVELS = [
  {
    name: "The first labor", difficulty: "Easy",
    down: 35, up: 20, time: 150,
    lion: { ring: 1.6, speed: 1.6, roarEvery: 15, roar: 4, range: 12 }, heracles: { lift: 3, thump: 3 },
    map: [
      "##############################################",
      "####..X#...#.....g..........#g.....#...#.g...#",
      "#PP.@..#I.###.L#.#.I##.###.####.##.#.###.##.L#",
      "#PP........F.S...#.....X....#.S.......X#mmm..#",
      "######.###.#.##.##.#I.####.C#I.###.##.##I.##.#",
      "####...#g........E...g..#.M........#........g#",
      "##############################################"
    ]
  },
  {
    name: "The olive grove", difficulty: "Medium",
    down: 35, up: 20, time: 180,
    lion: { ring: 1.6, speed: 1.9, roarEvery: 13, roar: 4, range: 12 }, heracles: { lift: 3, thump: 3 },
    map: [
      "####################################################################",
      "####...#..X...g...#......g..X#....#g....#.g...#.....mmm#...#..g#...#",
      "#PP.@..##.###.##.L##.##.##.I##.##.##..#C#.##.###.##.##.###.###.#L#.#",
      "#PP....#...#.................F...........M..X..............#.X.....#",
      "######.##I.###.##.##.##.####.#.##.##L..###I..##.####..##.I##.#####.#",
      "####.......g....S.#.....E#.....S........#.....Smmm#..g............g#",
      "####################################################################"
    ]
  },
  {
    name: "The lion at large", difficulty: "Hard",
    down: 35, up: 20, time: 210,
    lion: { ring: 1.6, speed: 2.2, roarEvery: 11, roar: 4, range: 12 }, heracles: { lift: 3, thump: 3 },
    map: [
      "####################################################################################",
      "####...#..g....#....#....g.....#....g#..........X#......#....g.mmm.#.....#........g#",
      "#PP.@..#.###.I###..L###.##.##.##.##.##L.#.##.##.##.###.L#.####.##C.#.##.##.####.#I.#",
      "#PP........#...S........#..E...#..........F......S......M......S...F.........#X....#",
      "######.#.#####.#.#.##X####.##.##C.##.##..##.##.I##.####.###.#.###.##.###.#L.###.##.#",
      "####...#......g#............X.....S..#.......g......g...#...#.X...g...mmm#......g..#",
      "####################################################################################"
    ]
  }
];
//  Numbers (design page E, "The numbers"): clock 2:30, 3:00, 3:30; 46, 68 and 84 squares long; 6, 8 and 10 goats; 2, 3 and 4
//  shrines; 5, 4 and 3 walls you can push; walls down 35 s then walls up 20 s on every map; the ring around the lion 1.6
//  squares; 2, 3 and 4 walls he can lift; 1, 1 and 2 caves; the lion 1.6, 1.9 and 2.2 tiles a second; he roars every 15, 13 and
//  11 s. The design names Easy "The first labor" and Hard "The lion at large"; Medium's name "The olive grove" is an AI
//  assumption of this build.

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  AI assumptions (the design's): Kiko goats (no picture yet, so Kelly's original Persephone goat stands in); what they smell is
//  Heracles's lunch, a sandwich.
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Kiko goats" },
  food: { name: "Heracles's sandwich", icon: "sandwich" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices:
//   - characters talk on the top wall row, the storyteller on the bottom one, never over the path or under your thumb;
//   - one voice at a time, two short lines at most; each line plays once a game; lines leave by themselves, a tap finishes one;
//   - Heracles: "Loud and cheerful. A thump on each word."
//   - the Nemean lion: "One huge word, then a small one."
//   - the goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - the storyteller: "Even and plain, with no sound and no face."
//  AI assumptions: every line except Kelly's premise, the paces and the sounds, and when each line shows (the "when" notes).
//  "coat" is an AI assumption of this build (the design has no line for the lion skin).
//  Faces: [picture, left, top, width, height], the crop as parts of the picture (0 to 1), cut while the game runs. Heracles and
//  the lion have no drawings yet, so their faces are cut from the design's map sketches.
//  Pace (seconds): word = between words; gap = the beat before the second line; think = the long think after the first word.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    heracles: { row: "top", bg: "#fbe3c4", line: "#7a3a12", faceBg: "#ffffff", pace: { word: 0.24, gap: 0.5 }, sound: "thump",
      faces: { plain: ["art/standin/heracles.png", 0.3, 0.12, 0.4, 0.42] } },
    lion: { row: "top", bg: "#f7e08a", line: "#8a5a00", faceBg: "#ffffff", pace: { word: 0.16, think: 0.9, gap: 0.6 }, sound: "roar",
      faces: { plain: ["art/standin/lion.png", 0.48, 0.18, 0.4, 0.42] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/goat/goat-stand.png", 0.45, 0.04, 0.55, 0.5], scared: ["art/goat/goat-scared.png", 0.45, 0.04, 0.55, 0.5] } }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... a SANDWICH?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are Kikos.", "They fall over and get straight up."], when: "the gate loses; one faints at the bang" },
    hello: { who: "heracles", face: "plain", text: ["I can help!", "What needs lifting?"], when: "the view runs ahead and meets Heracles" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "heracles", face: "plain", text: ["Good running!", "I can carry you."], when: "the first time you run" },
    shrine: { who: "goat", face: "scared", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    call: { who: "heracles", face: "plain", text: ["This one?", "Easy."], when: "the first time: call Heracles" },
    roar: { who: "lion", face: "plain", text: ["ROAR. Did you like it?"], when: "THE ONE STOP: you meet the Nemean lion (the game waits)" },
    rule: { who: "storyteller", text: ["His roar makes goats faint.", "Shut him in the cave."], when: "right after, in the same stop" },
    watch: { who: "heracles", face: "plain", text: ["Watch this! Watch THIS!"], when: "walls up comes for the first time (the view slides to Heracles)" },
    under: { who: "storyteller", text: ["He is holding every wall. Go under!"], when: "walls up is everywhere, right after" },
    twice: { who: "goat", face: "blank", text: ["He picked me up. Twice."], when: "near the far end, with a goat following you" },
    phew: { who: "heracles", face: "plain", text: ["Phew.", "Who is hungry?"], when: "the first time walls up ends" },
    coat: { who: "heracles", face: "plain", text: ["Look at my new coat!"], when: "the lion is shut in; he wears its skin (AI assumption of this build)" },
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
//   window.GNG.call()             this level only: call Heracles (the same as the Call button, or C on a keyboard).
//   window.GNG.state              "ready", "open" (the opening), "play", "won" or "lost".
//  From a parent page, for an <iframe>:  frame.contentWindow.postMessage({ type: "gng-stick", dx, dy }, "*"),
//   { type: "gng-stick-release" }, { type: "gng-show-stick", on: false }, { type: "gng-tap" }, and for this level
//   { type: "gng-call" } (call Heracles).
//  URL: ?stick=off  starts with the on-screen stick hidden (the Call button stays).
//  The TV's tilt steering (Menu > Steer: Tilt, with "Playing on a TV?" on) works as in Persephone version 2.
// ============================================================
