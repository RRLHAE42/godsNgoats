// ============================================================
//  CIRCE  —  version 2 (Dec 28): one long, thin oak wood you walk down and back. Three maps: easy, medium and hard.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), pages "Circe · Maze, version 2" (A to E, marked READY TO BUILD
//  Dec 28 11:35 AM; "Kelly picked the spell on the clock, December 28, 11:42 AM. Its lengths are still an AI assumption.
//  Nothing in the maze changed.") and "Circe · Pieces", in the same format as Persephone version 2. Circe is she/her.
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?"
//  Kelly (Dec 28): "Yes, keep the spell" (to "Does Circe's spell on a clock work for you?": everyone turns into goats).
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
//   The lion never blocks, pushes or bounces the shepherd. Circe's spell turning you into a goat is her deliberate effect, so it stays.
//  The maps are the design's, square for square ("The maps, square by square"; AI assumption in that design). The design
//  checked that you and every goat can reach every shrine and the pen without a cake, a spell or a push.
//  One row of letters per maze row.
//    #  wall: Kelly's Big stone wall on the outside edge, her Oak hedge inside (both block everyone)
//    .  path      P  pen, 2 x 2, gate on the right      @  shepherd start      g  goat (Persephone's goat stands in)
//    S  shrine (Hearth shrine): sends the goats with you to the pen; reach it as a goat and you go too
//    c  honey cake: walk onto it on two feet and you are a goat for a while      y  moly: turns you back
//    G  goat gap: goats walk through behind you; you fit only while you are a goat; the lion never does
//    F  pig yard fence: you hop it on two feet; goats can't, and neither can you as a goat
//    I  one of the three slides (Cheese wheel, Honey jar, Basket of wool): lean on it on two feet and it slides one tile
//    X  doesn't move: Loom, Scroll column, Mixing bowl, Pig trough take turns (they block everyone)
//    m  spilled honey (half speed for everyone); while the spell is on it sets into toffee (1.5 times as fast)
//    E  where Circe starts (she walks her house and does nothing to your goats)
//    M  where her lion starts
//  The rule numbers (the clock's halves, how long a cake lasts, the lion) are named constants at the top of god.js.
//  time: the level clock, seconds (design: 2:30, 3:00, 3:30; AI assumption).
// ============================================================
window.LEVELS = [
  {
    name: "The kitchen garden", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....#..X#...g..G.........G..g..#...#....g#",
      "#PP.@..##.###I.##.I#X...E....#.##.##.I##.#.###",
      "#PP...g.....#.Smmm.F........y#.M...#..c....X.#",
      "######.##.I####.##.####F#######.##.#.I###.##.#",
      "####...c........#.g..cmmm..S.....X.....#....g#",
      "##############################################"
    ]
  },
  {
    name: "The oak wood", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....g..X..#..g..#..g....c#...........G...#..X.......#...X.....g#",
      "#PP.@..I#.###.#.##.##.####.I##.....E.....##.##.###.###.##.##.#####.#",
      "#PP...........#.S........X...G.X......y..#c..#...#g..M..mmm.mmm#...#",
      "######.##.##.##.##.##.####.##########FG####.##.I###.###.#.##I.####.#",
      "####....#....c......#...F.....S..mmm.g...g.......S......#....g..c..#",
      "####################################################################"
    ]
  },
  {
    name: "The island of Aeaea", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#...#...#..g......#.........#..y........#.g.#.....#..g#...X..#..........#g..#",
      "#PP.@..##.###.##.##.####.#.##.###.#G.....E.....###.#.##.##.#####.##.#.###.###.####.#",
      "#PP....#...c...S.....#...#g...#S...F..........XGS..#.X..M....#S....gmmm..c..X......#",
      "######.#I#.###.#.###.##.###.###.##.####FG####G###.I##.##.###.###.##.#.###.##.I##.###",
      "####...g...#........X.......X...c...gmmm.gmm..c..........F..c.......#mmm#......#..g#",
      "####################################################################################"
    ]
  }
];
//  Design numbers: Easy "46 squares long, 2:30 on the clock, 6 goats, 2 shrines" (2 goat gaps, 3 cakes); Medium 68 squares,
//  3:00, 8 goats, 3 shrines (3 gaps, 4 cakes); Hard "84 squares long, 3:30 on the clock, 10 goats, 4 shrines" (4 gaps, 5 cakes).
//  The design's Medium map is the one drawn in full on its page ("The whole wood"); its title there is "Out through the oak
//  wood"; "The oak wood" as its map name is an AI assumption.

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  AI assumptions (the design's): they smell honey cake; Nubian goats (Persephone's goat stands in until Circe has her own:
//  Kelly, Dec 28: "Just use my placeholder goat... anywhere where I haven't defined a god specific goat.").
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Nubian goats" },
  food: { name: "honey cake", icon: "cake" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices:
//   - characters talk on the top hedge row, the storyteller on the bottom one, never over the path or under your thumb;
//   - one voice at a time, two short lines at most; each line plays once a game; lines leave by themselves, a tap finishes one;
//   - Circe: "Warm and unhurried, like someone pouring tea. A soft hum on each word."
//   - the lion: "All in one breath. A happy thump of his tail on each word."
//   - the goats: "One word, a long think, then the rest in a rush. A Nubian yell instead of a bleat."
//   - the storyteller: "Even and plain, with no sound and no face."
//  AI assumptions (the design's): the sounds, the paces and every line except Kelly's premise. The "stand" line is this
//  build's (AI assumption): the design's stop says "Stand still, let him lick you, and he naps." under the screen, not aloud.
//  Faces: [picture, left, top, width, height], the crop as parts of the picture (0 to 1), cut while the game runs. Circe and
//  the lion are the design's sketches (stand-ins until Kelly draws them).
//  Pace (seconds): word = between words; gap = the beat before the second line; think = the goats' long think.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    circe: { row: "top", bg: "#eadcf7", line: "#5b2a86", faceBg: "#fbf6e6", pace: { word: 0.3, gap: 0.75 }, sound: "hum",
      faces: { warm: ["art/clean/circe.png", 0.38, 0.22, 0.24, 0.24] } },
    lion: { row: "top", bg: "#fde2cf", line: "#b4461a", faceBg: "#fbf6e6", pace: { word: 0.1, gap: 0.4 }, sound: "thump",
      faces: { happy: ["art/clean/lion.png", 0.57, 0.24, 0.22, 0.22] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "yell",
      faces: { blank: ["art/goats/goat-stand.png", 0.5, 0.02, 0.5, 0.5] } }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... CAKE?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are Nubian goats.", "They yell about everything."], when: "the gate loses" },
    hello: { who: "circe", face: "warm", text: ["Company! You look tired.", "Have a cake."], when: "the view runs ahead and meets Circe" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "circe", face: "warm", text: ["Shh! You'll wake my lion."], when: "the first time you run" },
    shrine: { who: "goat", face: "blank", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    cake: { who: "circe", face: "warm", text: ["Oh, much better."], when: "your first cake" },
    see: { who: "lion", face: "happy", text: ["Hi hi hi hi HI!"], when: "THE ONE STOP: the first time you meet the lion (the game waits)" },
    rule: { who: "storyteller", text: ["He only wants to say hello.", "Goats faint anyway."], when: "right after his line, in the same stop" },
    stand: { who: "storyteller", text: ["Stand still. Let him lick you."], when: "the lion's first hello after the stop (AI assumption)" },
    spell: { who: "circe", face: "warm", text: ["Let's all be goats for a bit!"], when: "the first spell (the view slides to her)" },
    spelltime: { who: "storyteller", text: ["Spell time! Even the lion's a goat."], when: "the spell is everywhere" },
    crunchy: { who: "goat", face: "blank", text: ["This honey is crunchy."], when: "a goat first walks on toffee" },
    back: { who: "circe", face: "warm", text: ["Aww. Back to normal.", "Mind the lion!"], when: "the first time it wears off" },
    home: { who: "goat", face: "blank", text: ["Home! What's for dinner?"], when: "the first goat you walk into the pen" },
    end: { who: "storyteller", text: ["Goats are still dumb.", "But they're home."], when: "the end card, when every goat is home" }
  }
};

// ============================================================
//  HOOKS FOR THE iPHONE TV APP (the same as Persephone version 2; the engine is ../v2/engine.js):
//   window.GNG.setStick(dx, dy)   push the thumb stick: dx, dy from -1 to 1 along the maze's across and down. How far it is
//                                 pushed is the speed: up to about 0.9 walks, 0.9 or more runs. Keeps steering until the next call.
//   window.GNG.releaseStick()     let go: the shepherd stops. (Standing still near the lion is a move here: he licks you and naps.)
//   window.GNG.showStick(false)   hide the on-screen stick; showStick(true) brings it back.
//   window.GNG.tap()              the same as a tap on the screen: skips the opening, finishes a line, or ends the one stop.
//   window.GNG.state              "ready", "open" (the opening), "play", "won" or "lost".
//  From a parent page, for an <iframe>:  frame.contentWindow.postMessage({ type: "gng-stick", dx, dy }, "*"),
//   { type: "gng-stick-release" }, { type: "gng-show-stick", on: false }, { type: "gng-tap" }.
//  URL: ?stick=off  starts with the on-screen stick hidden.
//  The TV's tilt steering (Menu > Steer: Tilt, with "Playing on a TV?" on) works as in Persephone version 2.
// ============================================================
