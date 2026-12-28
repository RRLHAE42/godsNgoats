// ============================================================
//  HEPHAESTUS  —  version 2 (Dec 28): one long, thin forge you walk down and back. Three maps: easy, medium and hard.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), pages "Hephaestus · Maze, version 2" (A to E, each marked "CURRENT,
//  version 2"; the Pieces page's status still reads "NOT BUILT YET") and "Hephaestus · Pieces", in the same format as Persephone
//  version 2. Hephaestus is one of the newer Greek gods: every rule of his is the design's (AI assumption), not yet looked at by
//  Kelly. Hephaestus is he/him (the design calls him "he").
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?"
//  Kelly (Dec 28): "Use the new walls and columns throughout." (her Red leaf wall, Brick wall and Plain column)
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." So
//   neither the bronze bulls, the golden helpers, the bronze goat nor Hephaestus ever blocks, pushes or bounces the shepherd.
//  The maps are the design's, square for square ("The maps, square by square"). The design checked that you and every goat can
//  get to every shrine and to the pen with every short cut shut, and without pushing a wall.
//  One row of letters per maze row.
//    #  brick wall on the outside edge, red leaf wall inside
//    .  path      P  pen, 2 x 2, gate on the right      @  shepherd start      g  goat (Murciana; the stand-in goat for now)
//    S  shrine, the small furnace (goats brought here are sent to the pen)
//    B  his forge (blocks everyone)        b  the bronze goat (touch it to wind it up)
//    h  a golden helper (touch her and she carries one stray goat to you)
//    T  fire grate (walk through; goats on it faint when it flames)
//    m  mud (half speed for everyone)
//    X  tool rack, water barrel or plain column (they take turns; they block everyone)
//    I  anvil on wheels, coal cart or bronze crate (lean on it and it slides one tile)
//    F  chain rail, the fence (you hop it, goats can't)
//    E  Hephaestus, at his forge       M  a bronze bull (it marches up and down its lane)
//  All AI assumptions (the design's): the maps, goat counts, shrines, the clock, 35 s of work and 20 s of hammering, the bull's
//  ring, how long the bronze goat runs.
//  work, hammer: seconds each half lasts, round and round.  time: the level clock, seconds.
//  bull: ring (squares: goats that step into it faint), fire (squares the fire reaches at the end of its lane), speed (squares a
//   second; AI assumption of this build), lane (the most squares its lane runs each way from its start; AI assumption of this build).
//  bronze: run (seconds the bronze goat runs once wound up).
// ============================================================
window.LEVELS = [
  {
    name: "The small workshop", difficulty: "Easy",
    work: 35, hammer: 20, time: 150,
    bull: { ring: 1.6, fire: 2, speed: 1.3, lane: 6 }, bronze: { run: 25 },
    map: [
      "##############################################",
      "####...g..X..#...g...#...h#..X#.g....#...#g..#",
      "#PP.@..##.##.#I#.##I.###.##.I###.###.##.###.I#",
      "#PP....#...T...E..B.......F........M.....#...#",
      "######.#.I##.##.####.#.##.###.##.###.##.##.###",
      "####........b#..S#..mmmg......#S......g..T..X#",
      "##############################################"
    ]
  },
  {
    name: "The busy forge", difficulty: "Medium",
    work: 35, hammer: 20, time: 180,
    bull: { ring: 1.6, fire: 2, speed: 1.5, lane: 6 }, bronze: { run: 20 },
    map: [
      "####################################################################",
      "####....#...#b..T.#.B..#....#X.....g#.....#.............#..T.....g.#",
      "#PP.@..I##.###.##.#.##.#.I#.##.##.####.##.#I.####..####.###.##.##.##",
      "#PP.........#..S.......mmm.g#...S.....T...#.g..X..S.#.g.#.........X#",
      "######..#.####.##.#.##.###.##.###.#####..####..#.##.###.##..I#.##.##",
      "####...X#..g....g.#..E......M...F...#....h.....#....mmm...M..#g....#",
      "####################################################################"
    ]
  },
  {
    name: "The great forge", difficulty: "Hard",
    work: 35, hammer: 20, time: 210,
    bull: { ring: 1.6, fire: 2, speed: 1.7, lane: 6 }, bronze: { run: 18 },
    map: [
      "####################################################################################",
      "####.......mmm..b.....#...#.g...g..X....#T......#......#....g#......F..........#g..#",
      "#PP.@..##.I###..#####.###.###..#.##.##.####.#.#I###.##.###.###.##.#####.#.###.###.##",
      "#PP.....#........S#.g.#T...Emmm#.....h..F...#.X...g...M#.......S....#....M.....#...#",
      "######..#.####X##.##.###.##.##.###.###.####.###.#.##.###.###.##.###.#.###.#.##.#.I##",
      "####....g...#.............#.B.....S.#...M...g...#S......T...X#...h...g....#.X..T..g#",
      "####################################################################################"
    ]
  }
];
//  Numbers (design page E, "The numbers"): clock 2:30, 3:00, 3:30; 46, 68 and 84 squares long; 6, 8 and 10 goats; 2, 3 and 4
//  shrines; 5, 4 and 3 walls you can push; work 35 s then hammering 20 s on every map; the ring around the bronze bull 1.6
//  squares; 1, 2 and 3 bronze bulls; 2, 3 and 4 fire grates; 1, 1 and 2 golden helpers; the bronze goat runs for 25, 20 and 18 s.
//  The design names Easy "The small workshop" and Hard "The great forge"; Medium's name "The busy forge" is an AI assumption of
//  this build.

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  AI assumptions (the design's): Murciana goats (no picture yet, so Kelly's original Persephone goat stands in); what they smell
//  is hot metal, which they think is toast.
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Murciana goats" },
  food: { name: "hot metal on the anvil", icon: "toast" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices:
//   - characters talk on the top wall row, the storyteller on the bottom one, never over the path or under your thumb;
//   - one voice at a time, two short lines at most; each line plays once a game; lines leave by themselves, a tap finishes one;
//   - Hephaestus: "Gruff and gentle. A hammer tap on each word."
//   - the bronze bull: "Clockwork: every word the same length."
//   - the goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - the storyteller: "Even and plain, with no sound and no face."
//  AI assumptions: every line except Kelly's premise, the paces and the sounds, and when each line shows (the "when" notes).
//  Faces: [picture, left, top, width, height], the crop as parts of the picture (0 to 1), cut while the game runs. Hephaestus and
//  the bull have no drawings yet, so their faces are cut from the design's map sketches.
//  Pace (seconds): word = between words; gap = the beat before the second line; think = the long think after the first word.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    hephaestus: { row: "top", bg: "#f6d9c0", line: "#7a2e12", faceBg: "#ffffff", pace: { word: 0.3, gap: 0.6 }, sound: "tap",
      faces: { plain: ["art/standin/hephaestus.png", 0.3, 0.18, 0.4, 0.4] } },
    bull: { row: "top", bg: "#f0d79a", line: "#7a4a10", faceBg: "#ffffff", pace: { word: 0.32, gap: 0.32 }, sound: "clank",
      faces: { plain: ["art/standin/bull.png", 0.45, 0.16, 0.42, 0.42] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/goat/goat-stand.png", 0.45, 0.04, 0.55, 0.5], scared: ["art/goat/goat-scared.png", 0.45, 0.04, 0.55, 0.5] } }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... TOAST?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are Murcianas.", "They will lick an anvil."], when: "the gate loses; one faints at the bang" },
    hello: { who: "hephaestus", face: "plain", text: ["Mind the sparks.", "And the bulls. And the floor."], when: "the view runs ahead and meets Hephaestus" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "hephaestus", face: "plain", text: ["Not near the anvils!"], when: "the first time you run" },
    shrine: { who: "goat", face: "scared", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    wind: { who: "hephaestus", face: "plain", text: ["He is my best one."], when: "the first time: wind up the bronze goat" },
    bull: { who: "bull", face: "plain", text: ["Clank. Clank. FWOOSH."], when: "THE ONE STOP: you meet a bronze bull (the game waits)" },
    rule: { who: "storyteller", text: ["It breathes fire at the end of its lane.", "Cross behind it."], when: "right after, in the same stop" },
    hammer: { who: "hephaestus", face: "plain", text: ["Stand back!"], when: "hammering comes for the first time (the view slides to Hephaestus)" },
    hammering: { who: "storyteller", text: ["He is hammering! The grates are dark."], when: "hammering is everywhere, right after" },
    warm: { who: "goat", face: "blank", text: ["My hooves are warm."], when: "near the far end, with a goat following you" },
    perfect: { who: "hephaestus", face: "plain", text: ["There.", "Perfect."], when: "the first time hammering ends" },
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
//  This level has no extra button (the design: "No extra buttons. Touch things to wind them up."): you wind up the bronze goat
//  and call a golden helper by walking into them.
//  URL: ?stick=off  starts with the on-screen stick hidden.
//  The TV's tilt steering (Menu > Steer: Tilt, with "Playing on a TV?" on) works as in Persephone version 2.
// ============================================================
