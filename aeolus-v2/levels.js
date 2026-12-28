// ============================================================
//  AEOLUS  —  version 2 (Dec 28): one long, thin floating island you walk out over and back. Three maps: easy, medium, hard.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), pages "Aeolus · Maze, version 2" (A to E, marked "CURRENT, version 2.
//  Same format as Persephone.") and "Aeolus · Pieces" (marked not built yet), in the same format as Persephone version 2.
//  The pages were not marked ready to build: this is built from what is on them. Aeolus is one of the newer Greek gods (keeper
//  of the winds): every rule of his is the design's (AI assumption), not yet looked at by Kelly.
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?"
//  Kelly (Dec 28): "Use the new walls and columns throughout." (her Wave wall, Dolphin wall and Scroll column)
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." So no
//   storm wind and not Aeolus ever blocks or pushes the shepherd; storms carry off goats only.
//  The maps are the design's, square for square ("The maps, square by square"). The design checked that you and every goat can
//  get to every shrine and to the pen without pushing a wall.
//  One row of letters per maze row.
//    #  dolphin wall on the outside edge, wave wall inside
//    .  path      P  pen, 2 x 2, gate on the right      @  shepherd start      g  goat (the stand-in goat)
//    S  shrine, the wind vane (goats brought here are sent to the pen)
//    O  open sky: blocks everyone (nobody falls); storm winds fly over it
//    W  windy lane: you walk through it; it slides goats 2 squares, the way its lines point (toward the far end)
//    m  mud (half speed for everyone)
//    X  anchor stone, small boat or scroll column (they take turns; they block everyone)
//    I  wind chest, tall jar or folded sail (lean on it and it slides one tile)
//    F  silver string fence (you hop it, goats can't)
//    E  Aeolus       M  where a storm wind starts
//  All AI assumptions (the design's): the maps, goat counts, shrines, the clock, 35 s of still then 20 s of gale, the gusts in
//  the bag, the ring around a storm wind.
//  still, gale: seconds each half lasts, round and round.  time: the level clock, seconds.  gusts: gusts in the bag.
//  storm: ring (squares: a goat this close is picked up), carry (how far it is carried, squares, from and to).
// ============================================================
window.LEVELS = [
  {
    name: "The low cloud", difficulty: "Easy",
    still: 35, gale: 20, time: 150, gusts: 6,
    storm: { ring: 1.6, carry: [6, 10] },
    map: [
      "##############################################",
      "####....#.g.......g...mmm...X...#......X....g#",
      "#PP.@.X##.#I.####.##.#I.###.#I.##.##.I##.OO..#",
      "#PP.....#...W...E.#............S#........OO..#",
      "#######.#.#I.##.###.###.##.####.##.##.###..#.#",
      "####..........F..S...g...#....g....M..#.g..W.#",
      "##############################################"
    ]
  },
  {
    name: "The floating island", difficulty: "Medium",
    still: 35, gale: 20, time: 180, gusts: 6,
    storm: { ring: 1.6, carry: [6, 10] },
    map: [
      "####################################################################",
      "####....#..W#........#E...#..g...g......g...#...X..#g....#...g..W..#",
      "#PP.@..##.I##.###.##.#.##.#..###.##.####.##.#I#.##.#.##.##.OOOO..###",
      "#PP............mmm.S......F.M..X..W..#.......mmm...#.......OOOO...X#",
      "######..##.####.#X##.##..###..I#.##.##.##.###.####.##.##.#I....##.##",
      "####..g.....#...#...g#.........#...S........#.S..........#..M....g.#",
      "####################################################################"
    ]
  },
  {
    name: "The bronze island", difficulty: "Hard",
    still: 35, gale: 20, time: 210, gusts: 5,
    storm: { ring: 1.6, carry: [6, 10] },
    map: [
      "####################################################################################",
      "####........#...g..........X...g#...#W....g....#.....#.mmm.....F....#.mmm..#...#.g.#",
      "#PP.@..####.##.##.###.##.##.##.####.#.####.I#.###X##.#.###.##.##.##.#.OOOO.#.#I##.##",
      "#PP......g.....S...#..........E.....#..........#............X..#..S...OOOO.....#..X#",
      "######..#.##I.####.#.##.###.##.####.###.#.###.###..###.###.##.##.##.##....####.##.##",
      "####....#.....X...W.....g.F........S....#M......S...g#.M.#W...g.....#g..M..W...g...#",
      "####################################################################################"
    ]
  }
];
//  Numbers (design page E, "The numbers"): clock 2:30, 3:00, 3:30; 46, 68 and 84 squares long; 6, 8 and 10 goats; 2, 3 and 4
//  shrines; 5, 4 and 3 walls you can push; still 35 s then gale 20 s on every map; the ring around a storm wind 1.6 squares;
//  1, 2 and 3 storm winds; 2, 3 and 4 windy lanes; 6, 6 and 5 gusts in the bag. The map names are the design's (Easy "The low
//  cloud", Hard "The bronze island"); Medium's name "The floating island" is an AI assumption of this build.

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  AI assumptions (the design's): Cashmere goats (no picture yet, so Kelly's original Persephone goat stands in); what they
//  smell is the bag of winds.
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Cashmere goats" },
  food: { name: "the bag of winds", icon: "bag" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices:
//   - characters talk on the top wall row, the storyteller on the bottom one, never over the path or under your thumb;
//   - one voice at a time, two short lines at most; each line plays once a game; lines leave by themselves, a tap finishes one;
//   - Aeolus: "Big and breezy, always a bit too loud. A puff of air on each word."
//   - the storm wind: "One long word that gets louder."
//   - the goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - the storyteller: "Even and plain, with no sound and no face."
//  AI assumptions: every line except Kelly's premise, the paces and the sounds, and when each line shows (the "when" notes).
//  Faces: [picture, left, top, width, height], the crop as parts of the picture (0 to 1), cut while the game runs. Aeolus and
//  the storm wind have no drawings yet, so their faces are cut from the design's map sketches.
//  Pace (seconds): word = between words; gap = the beat before the second line; think = the goats' long think.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    aeolus: { row: "top", bg: "#e4f1fb", line: "#2a5d8f", faceBg: "#ffffff", pace: { word: 0.24, gap: 0.6 }, sound: "puff",
      faces: { plain: ["art/standin/aeolus.png", 0.12, 0.0, 0.42, 0.42] } },
    storm: { row: "top", bg: "#dfe3ea", line: "#3a3f4a", faceBg: "#ffffff", pace: { word: 0.2, gap: 0.6 }, sound: "whoosh",
      faces: { grumpy: ["art/standin/storm.png", 0.38, 0.05, 0.55, 0.55] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/goat/goat-stand.png", 0.45, 0.04, 0.55, 0.5], scared: ["art/goat/goat-scared.png", 0.45, 0.04, 0.55, 0.5] } }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... SNACKS?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are Cashmeres.", "Mostly fluff. They blow away."], when: "the gate loses; one faints at the bang" },
    hello: { who: "aeolus", face: "plain", text: ["Take my winds.", "Do NOT open the bag."], when: "the view runs ahead and meets Aeolus" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "aeolus", face: "plain", text: ["Mind the bag!"], when: "the first time you run" },
    shrine: { who: "goat", face: "scared", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    gust: { who: "aeolus", face: "plain", text: ["Only a little!"], when: "the first time: let out a gust" },
    whoosh: { who: "storm", face: "grumpy", text: ["WhooooOOOSH!"], when: "THE ONE STOP: you meet a storm wind (the game waits)" },
    rule: { who: "storyteller", text: ["It carries one goat off.", "A gust sends it away."], when: "right after, in the same stop" },
    oops: { who: "aeolus", face: "plain", text: ["Oops. Hold on!"], when: "gale comes for the first time (the view slides to Aeolus)" },
    galeall: { who: "storyteller", text: ["Gale! Hide goats behind a wall."], when: "gale is everywhere, right after" },
    hair: { who: "goat", face: "scared", text: ["My hair!"], when: "near the far end" },
    calm: { who: "aeolus", face: "plain", text: ["There.", "Like it never happened."], when: "the first time gale ends" },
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
//                                 In this level, while you play, it taps the bag of winds when nobody is talking (a gust),
//                                 and always ties an open bag. So the app's Skip button also lets out gusts and ties the bag.
//   window.GNG.state              "ready", "open" (the opening), "play", "won" or "lost".
//  From a parent page, for an <iframe>:  frame.contentWindow.postMessage({ type: "gng-stick", dx, dy }, "*"),
//   { type: "gng-stick-release" }, { type: "gng-show-stick", on: false }, { type: "gng-tap" }.
//  URL: ?stick=off  starts with the on-screen stick hidden.
//  The TV's tilt steering (Menu > Steer: Tilt, with "Playing on a TV?" on) works as in Persephone version 2.
// ============================================================
