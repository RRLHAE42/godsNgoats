// ============================================================
//  ERIS  —  version 2 (Dec 28): one long, thin wedding hall you walk down and back. Three maps: easy, medium and hard.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh, only read, never changed), pages "Eris · Maze, version 2" (A to E,
//  marked CURRENT, version 2) and "Eris · Pieces" (marked NOT BUILT YET), in the same format as Persephone version 2. Eris
//  (goddess of strife; the golden apple of discord) is one of the newer Greek gods: every rule of hers is the design's (AI
//  assumption), not yet looked at by Kelly.
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?"
//  Kelly (Dec 28): "Use the new walls and columns throughout." (her Pink flower hedge, Lamp wall and Grape column)
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." So
//   Eris never blocks or pushes the shepherd, even when she fills the lane; only goats can't get past her.
//  The maps are the design's, square for square ("The maps, square by square"), with one fix: the design's Hard map has its
//  bottom row 6 squares short (78 of 84), so it is filled out with lamp wall here. The design checked that you and every goat
//  can get to every shrine and to the pen with every short cut shut, and without pushing a wall.
//  One row of letters per maze row.
//    #  lamp wall on the outside edge, pink flower hedge inside
//    .  path      P  pen, 2 x 2, gate on the right      @  shepherd start      g  goat (the stand-in goat)
//    S  shrine, the empty plate (goats brought here are sent to the pen)
//    B  wedding table (blocks everyone; lean on it and it tips over, and goats stop to eat there for 4 seconds)
//    m  mud (half speed for everyone)
//    X  wedding cake, juice jar or grape column (they take turns; they block everyone)
//    I  party table, cake stand or gift box (lean on it and it slides one tile)
//    F  torn garland fence (you hop it, goats can't)
//    E  Eris        M  where a golden apple lies until she throws it
//  All AI assumptions (the design's): the maps, goat counts, shrines, the clock, 35 s of party and 15 s of toast, how often
//  she throws the apple (30, 25 and 20 s) and how many fights until she fills the lane (6, 5 and 4).
//  party, toast: seconds each half lasts, round and round.  time: the level clock, seconds.
//  eris: throwEvery (seconds between apples), fill (fights until she fills the lane).
// ============================================================
window.LEVELS = [
  {
    name: "The side table", difficulty: "Easy",
    party: 35, toast: 15, time: 150,
    eris: { throwEvery: 30, fill: 6 },
    map: [
      "##############################################",
      "####...#.......E....#...#..g.........#....g..#",
      "#PP.@..#.##.#####..I#.###.##.###I.##.#.##.##.#",
      "#PP....#.g....#...g.....B....S.#...M.#......X#",
      "######.#I.##.##I.##.###.#.##.###.##.I#.##.##.#",
      "####.......X..S.....F..g..X.....mmm.....g....#",
      "##############################################"
    ]
  },
  {
    name: "The party", difficulty: "Medium",
    party: 35, toast: 15, time: 180,
    eris: { throwEvery: 25, fill: 5 },
    map: [
      "####################################################################",
      "####...#.........#g..E.....mmm#.....................#..mmm....g#..X#",
      "#PP.@..#.##.###.##.##.##.####.#.#####.##.#..####.##.#.####I.##.#.###",
      "#PP....#.....#..S#........X...#..S.......#.X..S.....g...#......#...#",
      "######.#.I##.###.#.##.I#.##.#####.#.###.##.##.#.#I.##.###.###.####.#",
      "####....g.....B.....X..F...g...g..#.....g.....#....M#......B......g#",
      "####################################################################"
    ]
  },
  {
    name: "The whole wedding", difficulty: "Hard",
    party: 35, toast: 15, time: 210,
    eris: { throwEvery: 20, fill: 4 },
    map: [
      "####################################################################################",
      "####....#......g.....#.B.....E..#g...Fmmm#.g..#..........F.....#..g.......#....#..g#",
      "#PP.@..####.##.#.##.##.##.###..####.###.##.##.##.##.####.##.##.#.#.###.##.#.X###.###",
      "#PP...........X#...........#....#..S.....#..X...S..g.#mmm#....g..S......M......#...#",
      "######.##.#I.###.###.#.##.##..###.##.#.###I..###.###.#.###.##.##.###.##I.##.##.###.#",
      "####...g#.........S..#......g.......X#.....M..#.............X..#.....#....#.B..g...#",
      "####################################################################################"
    ]
  }
];
//  Numbers (design page E, "The numbers"): clock 2:30, 3:00, 3:30; 6, 8 and 10 goats; 2, 3 and 4 shrines; 5, 4 and 3 walls you
//  can push; 1, 2 and 2 wedding tables; 1, 1 and 2 apples; 35 s of party then 15 s of toast on every map; the ring around the
//  apple 1.6 squares. The map names are the design's (Easy "The side table", Hard "The whole wedding"); Medium's name
//  "The party" is an AI assumption of this build (the design draws Medium but names it only "Medium").

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  AI assumptions (the design's): Girgentana goats (no picture yet, so Kelly's original Persephone goat stands in); wedding cake.
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Girgentana goats" },
  food: { name: "wedding cake", icon: "cake" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices:
//   - characters talk on the top wall row, the storyteller on the bottom one, never over the path or under your thumb;
//   - one voice at a time, two short lines at most; each line plays once a game; lines leave by themselves, a tap finishes one;
//   - Eris: "Sweet at the start of each line and sharp at the end. A plucked string, slightly off."
//   - the apple: "Tiny, golden and very sure of itself."
//   - the goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - the storyteller: "Even and plain, with no sound and no face."
//  AI assumptions: every line except Kelly's premise, the paces and the sounds, and when each line shows (the "when" notes).
//  Faces: [picture, left, top, width, height], the crop as parts of the picture (0 to 1), cut while the game runs. Eris and
//  the apple have no drawings yet, so their faces are cut from the design's map sketches.
//  Pace (seconds): word = between words; gap = the beat before the second line; think = the goats' long think.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    eris: { row: "top", bg: "#fbe3ee", line: "#8a1f4f", faceBg: "#ffffff", pace: { word: 0.22, gap: 0.6 }, sound: "pluck",
      faces: { grin: ["art/standin/eris.svg", 0.12, 0.0, 0.76, 0.34] } },
    apple: { row: "top", bg: "#fff3c2", line: "#9a6b00", faceBg: "#ffffff", pace: { word: 0.14, gap: 0.5 }, sound: "ting",
      faces: { sure: ["art/standin/apple.svg", 0.05, 0.05, 0.9, 0.9] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/goat/goat-stand.png", 0.45, 0.04, 0.55, 0.5], scared: ["art/goat/goat-scared.png", 0.45, 0.04, 0.55, 0.5] } }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... CAKE?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are Girgentanas.", "Their horns get stuck. A lot."], when: "the gate loses; one faints at the bang" },
    hello: { who: "eris", face: "grin", text: ["Oh, was I not invited?", "How funny."], when: "the view runs ahead and meets Eris" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "eris", face: "grin", text: ["Ooh.", "Make them trip."], when: "the first time you run" },
    shrine: { who: "goat", face: "scared", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    break: { who: "eris", face: "grin", text: ["Boo.", "It was just getting good."], when: "the first time: break up a fight" },
    fairest: { who: "apple", face: "sure", text: ["For the fairest!"], when: "THE ONE STOP: the first time she throws the apple (the game waits)" },
    carry: { who: "storyteller", text: ["Every goat thinks it means them.", "Carry it away."], when: "right after, in the same stop" },
    toast: { who: "eris", face: "grin", text: ["Ugh. Speeches."], when: "toast comes for the first time (the view slides to Eris)" },
    polite: { who: "storyteller", text: ["A toast! Everybody is polite."], when: "toast is everywhere, right after" },
    far: { who: "goat", face: "blank", text: ["I am the fairest."], when: "near the far end, with a goat following you" },
    again: { who: "eris", face: "grin", text: ["Finally.", "Where were we?"], when: "the first time toast ends" },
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
//   window.GNG.state              "ready", "open" (the opening), "play", "won" or "lost".
//  From a parent page, for an <iframe>:  frame.contentWindow.postMessage({ type: "gng-stick", dx, dy }, "*"),
//   { type: "gng-stick-release" }, { type: "gng-show-stick", on: false }, { type: "gng-tap" }.
//  URL: ?stick=off  starts with the on-screen stick hidden.
//  This level needs no extra button (the design: "No extra buttons. Walk over the apple to carry it. Walk to a hedge to throw
//  it over."): you lean on a hedge to throw the apple, and on a wedding table to tip it over, as you lean on a wall to push it.
//  The TV's tilt steering (Menu > Steer: Tilt, with "Playing on a TV?" on) works as in Persephone version 2.
// ============================================================
