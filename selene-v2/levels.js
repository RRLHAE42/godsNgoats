// ============================================================
//  SELENE  —  version 2 (Dec 28): one long, thin night hill you walk down and back. Three maps: easy, medium and hard.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), pages "Selene · Maze, version 2" (A to E, marked CURRENT, version 2)
//  and "Selene · Pieces", in the same format as Persephone version 2. Selene is one of the newer Greek gods: every rule of
//  hers is the design's (AI assumption), not yet looked at by Kelly.
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?"
//  Kelly (Dec 28): "Use the new walls and columns throughout." (her White flower hedge, Wave wall and Plain column)
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." So
//   Endymion never blocks or pushes the shepherd; only goats are drawn to him.
//  The maps are the design's, square for square ("The maps, square by square"). The design checked that you and every goat can
//  get to every shrine and to the pen without pushing a wall.
//  One row of letters per maze row.
//    #  wave wall on the outside edge, white flower hedge inside
//    .  path      P  pen, 2 x 2, gate on the right      @  shepherd start      g  goat (the stand-in goat)
//    S  shrine, the moon bowl (goats brought here are sent to the pen)
//    T  moonlight pool: stand in it and every goat within 5 squares comes to you
//    f  white fleece: walk onto it and a pool of light follows you for 15 seconds
//    m  mud (half speed for everyone)
//    X  cave rock, small lamp or plain column (they take turns; they block everyone)
//    I  moon stone, star stone or rolled blanket (lean on it and it slides one tile)
//    F  silver rope fence (you hop it, goats can't)
//    E  where Selene starts       M  Endymion, asleep
//  All AI assumptions (the design's): the maps, goat counts, shrines, the clock, 35 s of moonlight and 15 s of cloud, the ring
//  around Endymion, the pools, the fleece and its 15 s.
//  moon, cloud: seconds each half lasts, round and round.  time: the level clock, seconds.
//  endymion: ring (squares: goats that come this close go to him and nap), roll (seconds between his roll-overs, about),
//   dark (in the cloud, how many steps a goat looks for the nearer shepherd; AI assumption of this build).
//  pool: call (how far a pool of light calls goats, squares).   fleece: secs (how long its light follows you).
// ============================================================
window.LEVELS = [
  {
    name: "The bright night", difficulty: "Easy",
    moon: 35, cloud: 15, time: 150,
    endymion: { ring: 2, roll: 11, dark: 6 }, pool: { call: 5 }, fleece: { secs: 15 },
    map: [
      "##############################################",
      "####....X..g....#......#.g.F...g#.......T#.g.#",
      "#PP.@..###I.##.I#.###.I###.##..##.I#.#.####.I#",
      "#PP.....#T...g..#..........#.S....mmm#...#X..#",
      "######.###.###.###.#.###.###.##.#.##.##.####.#",
      "####........#.E..S....X..M..f...#...........g#",
      "##############################################"
    ]
  },
  {
    name: "Under the moon", difficulty: "Medium",
    moon: 35, cloud: 15, time: 180,
    endymion: { ring: 2, roll: 11, dark: 6 }, pool: { call: 5 }, fleece: { secs: 15 },
    map: [
      "####################################################################",
      "####.........#.T...g....F.mmm.......g#..f.#.........#....#........g#",
      "#PP.@..###..###..##.##.##.###.I##.##.#..####.####..####..##.###.##.#",
      "#PP.....#....#...S....E.....#X...S...#....M..X......#.....T....X...#",
      "######..#.#I.#.##.##.##.##.####.#.##.#.#I.#.#####..##.##.#..####..I#",
      "####....g...mmmX..#........g....#........g#...#S......g.......#..g.#",
      "####################################################################"
    ]
  },
  {
    name: "The sleeping hill", difficulty: "Hard",
    moon: 35, cloud: 15, time: 210,
    endymion: { ring: 2, roll: 11, dark: 6 }, pool: { call: 5 }, fleece: { secs: 15 },
    map: [
      "####################################################################################",
      "####.......g..#..T............E.#X.mmm....#g..#..g.....#...#......#..........#..g..#",
      "#PP.@..##.##.I##.##.####.###.##.#.###.##I.##.##.####X.####.#.##.####.####.##.#.##.##",
      "#PP..................#.f.......S#.g...........#...S.....M..#....g.....#....T...X...#",
      "######.##.###.#.##.###..###.###.#.###.###.###.##.##.#.###.##.###.###.##.##.###I..###",
      "####....#....X#.S...g....g#...........F...#.T.....#....F..g....S..X...f...mmm#....g#",
      "####################################################################################"
    ]
  }
];
//  Numbers (design page E, "The numbers"): clock 2:30, 3:00, 3:30; 6, 8 and 10 goats; 2, 3 and 4 shrines; moonlight 35 s
//  then cloud 15 s on every map; the ring around Endymion 2 squares; pools call goats within 5 squares; the fleece lasts 15 s.
//  The design's Medium is not drawn on page A's picture (only Easy and Hard are) but is in "The maps, square by square"; its
//  name "Under the moon" is an AI assumption of this build.

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  AI assumptions (the design's): Saanen goats (no picture yet, so Kelly's original Persephone goat stands in); night flowers.
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Saanen goats" },
  food: { name: "night flowers", icon: "flowers" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices:
//   - characters talk on the top wall row, the storyteller on the bottom one, never over the path or under your thumb;
//   - one voice at a time, two short lines at most; each line plays once a game; lines leave by themselves, a tap finishes one;
//   - Selene: "Slow and hushed. A soft harp note on each word."
//   - Endymion: "A snore with words in it."
//   - the goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - the storyteller: "Even and plain, with no sound and no face."
//  AI assumptions: every line except Kelly's premise, the paces and the sounds, and when each line shows (the "when" notes).
//  Faces: [picture, left, top, width, height], the crop as parts of the picture (0 to 1), cut while the game runs. Selene and
//  Endymion have no drawings yet, so their faces are cut from the design's map sketches.
//  Pace (seconds): word = between words; gap = the beat before the second line; think = the goats' long think.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    selene: { row: "top", bg: "#e6e9fb", line: "#4b3f9a", faceBg: "#ffffff", pace: { word: 0.36, gap: 0.8 }, sound: "softharp",
      faces: { plain: ["art/standin/selene.png", 0.2, 0.2, 0.6, 0.6] } },
    endymion: { row: "top", bg: "#f6e2d6", line: "#a43c14", faceBg: "#ffffff", pace: { word: 0.42, gap: 0.8 }, sound: "snore",
      faces: { asleep: ["art/standin/endymion.png", 0.2, 0.2, 0.6, 0.6] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/goat/goat-stand.png", 0.45, 0.04, 0.55, 0.5], scared: ["art/goat/goat-scared.png", 0.45, 0.04, 0.55, 0.5] } }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... FLOWERS?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are Saanens.", "You can see them. They can't see you."], when: "the gate loses; one faints at the bang" },
    hello: { who: "selene", face: "plain", text: ["Quiet, please.", "He is sleeping."], when: "the view runs ahead and meets Selene" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "selene", face: "plain", text: ["Shhhh."], when: "the first time you run" },
    shrine: { who: "goat", face: "scared", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    fleece: { who: "selene", face: "plain", text: ["That looks warm."], when: "the first time: wear the fleece" },
    zzz: { who: "endymion", face: "asleep", text: ["Zzz... good goat... zzz."], when: "THE ONE STOP: you meet Endymion (the game waits)" },
    rule: { who: "storyteller", text: ["Goats think he is you.", "Wake them up and lead them on."], when: "right after, in the same stop" },
    cloud: { who: "selene", face: "plain", text: ["Oh. A cloud."], when: "cloud comes for the first time (the view slides to Selene)" },
    dark: { who: "storyteller", text: ["Dark! Stay near a pool of light."], when: "cloud is everywhere, right after" },
    which: { who: "goat", face: "blank", text: ["Which one are you?"], when: "near the far end, with a goat following you" },
    better: { who: "selene", face: "plain", text: ["There.", "Much better."], when: "the first time cloud ends" },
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
//  The TV's tilt steering (Menu > Steer: Tilt, with "Playing on a TV?" on) works as in Persephone version 2.
// ============================================================
