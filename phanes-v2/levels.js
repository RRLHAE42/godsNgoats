// ============================================================
//  PHANES  —  version 2 (Dec 28): the inside of the world egg, one long, thin maze that you walk down and back. Three maps:
//  easy, medium and hard. Phanes is he/him (the design's word).
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), pages "Phanes · Maze, version 2" (A to E) and "Phanes · Pieces", in
//  the same format as Persephone version 2 and the batch-1 Greek levels. Those pages were NOT marked ready to build: the
//  file's Start page lists Phanes as "New, for you to look at". This build follows them as they are.
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?" and "Just use my placeholder goat, the one from the original
//   Persephone level, anywhere where I haven't defined a god specific goat."
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." So
//   the coil shuts its lane to goats only; you walk straight through it.
//  Every Phanes rule is an AI assumption Kelly hasn't reviewed (the design's), except the rules every level shares.
//  The maps are the design's, square for square ("The maps, square by square"). The design checked that you and every goat
//  can reach every shrine and the pen with every short cut shut and without pushing a wall; this build checked it again.
//  One row of letters per maze row.
//    #  egg shell on the outside edge, hedge of light inside (both still to draw: the design's labeled stand-ins)
//    .  path      P  pen, 2 x 2, gate on the right      @  shepherd start      g  goat (Golden Guernsey, AI assumption)
//    S  shrine (goats brought here are sent to the pen; works from the start)
//    D  cracked shell: shut at first; pen 2 goats and the one nearest the pen breaks open, then one more for each 2 after
//    e  goat egg: stand next to it for 2 seconds and a kid hatches and follows you; wings open hatches every egg
//    X  nest, broken shell, gold leaf column (the column is Kelly's; they take turns by the design's formula); block everyone
//    I  shell piece, star block, sun block: lean on it and it slides one tile      F  gold thread fence: you hop it, goats can't
//    m  mud: everyone at half speed      E  where Phanes stands      M  where the coil starts
//  numbers (design page E, "The numbers"; AI assumptions): time (2:30, 3:00, 3:30); light (how far you see in the dim,
//   squares: 5, 4, 3.5); coil.hold (seconds the coil wraps a lane: 5, 6, 7). dim 35 s and wings open 15 s on every map.
//  Shared numbers (how long the coil slides, how near hatches an egg, and so on) are at the top of god.js.
// ============================================================
window.LEVELS = [
  {
    name: "The small egg", difficulty: "Easy",
    dim: 35, wings: 15, time: 150, light: 5,
    coil: { hold: 5 },
    map: [
      "##############################################",
      "####...#............g...F.......g....#.g.....#",
      "#PP.@..#.##.I##D.#.I###.#.####.##.I#.#.####.D#",
      "#PP...e#.g...#...S......#.....X....M..X..#...#",
      "######.#.###.##.##.#I##.##.###.###.#I##.###.##",
      "####.......X..g..#E..........S.#.....mmmg..e.#",
      "##############################################"
    ]
  },
  {
    name: "The world egg", difficulty: "Medium",
    dim: 35, wings: 15, time: 180, light: 4,
    coil: { hold: 6 },
    map: [
      "####################################################################",
      "####....#..e.#...g#...#..E.....F...g......#g..........#........#g..#",
      "#PP.@..###.###.##.#.D##.###.##.#.##.#.###.#.##.I##..####.##I.D####.#",
      "#PP....g#...X..S..#.....mmm.X..#.S..#e......X....S....#X..e....#...#",
      "######I.#.##.##..##.#####.##..I###..#.#.D##.##.##.#.#####..###.##.##",
      "####..................#..g#......mmm.....M#.....#....g.....#.....g.#",
      "####################################################################"
    ]
  },
  {
    name: "The whole egg", difficulty: "Hard",
    dim: 35, wings: 15, time: 210, light: 3.5,
    coil: { hold: 7 },
    map: [
      "####################################################################################",
      "####...#...g..g..#.........g#....#e..#...#.....F....#.....#.....#.X......#...X..g..#",
      "#PP.@..###.###.###D.##.####.###..#.###.#####..###I.X##.#D.#.###.#.##.##.##.I#.###.##",
      "#PP....#.....#.S.#..e........E...#.S.....#......g.........#..mmmS....F......e......#",
      "######.#I.##.###.#.##.###.####..####.##D.##..####..###.##.##.##.#.##.#.###.##.D###.#",
      "####..........X.........#...X.......g#....g...S.....#.M....e..g.#mmm.g...#.....#.g.#",
      "####################################################################################"
    ]
  }
];

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  AI assumptions (the design's): the breed, Golden Guernsey (no picture yet: Kelly's original Persephone goat stands in),
//  and what they smell, breakfast (eggs).
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Golden Guernseys" },
  food: { name: "a pan of fried eggs", icon: "eggs" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices (AI assumption: the sounds, the
//  paces and the lines):
//   - Phanes: "Bright and amazed, as if every word is new. A small bell on each."
//   - The coil: "One long word that slides."
//   - The goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - The storyteller: "Even and plain, with no sound and no face."
//  Faces are cut from the pictures while drawing: [picture, left, top, width, height] as parts of the picture. Phanes and the
//  coil are still to draw: their faces are the design's sketches. The goat is Kelly's original Persephone goat.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    phanes: { row: "top", bg: "#fff1c2", line: "#a8760a", faceBg: "#fff1c2", pace: { word: 0.16, gap: 0.55 }, sound: "bell",
      faces: { sketch: ["art/standin/phanes.png", 0.28, 0.0, 0.46, 0.42] } },
    coil: { row: "top", bg: "#d9d3f2", line: "#3b2f7a", faceBg: "#d9d3f2", pace: { word: 0.5, gap: 0.7 }, sound: "slide",
      faces: { sketch: ["art/standin/coil.png", 0.55, 0.0, 0.45, 0.5] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/goat/goat-stand.png", 0.292, 0.017, 0.721, 0.667], scared: ["art/goat/goat-scared.png", 0.308, 0.017, 0.687, 0.667] } }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... EGGS?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are Golden Guernseys.", "Some of them just hatched."], when: "the gate loses; one faints at the bang" },
    hello: { who: "phanes", face: "sketch", text: ["Hello! You are the first", "people ever. So am I."], when: "the view runs ahead and meets Phanes" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "phanes", face: "sketch", text: ["Careful!", "It is an egg."], when: "the first time you run" },
    shrine: { who: "goat", face: "scared", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    hatch: { who: "phanes", face: "sketch", text: ["Oh, a new one!"], when: "the first time you hatch an egg" },
    squeeze: { who: "coil", face: "sketch", text: ["Ssssqueeze."], when: "THE ONE STOP: the first time you meet the coil (the game waits)" },
    // the design's line was "The coil shuts the lane it wraps. / Wait 6 seconds and it slides on." AI assumption of this build:
    // it says goats, because you walk straight through (Kelly, Dec 28); the seconds are the map's own (god.js sets them)
    rule: { who: "storyteller", text: ["The coil shuts its lane to goats.", "Wait 6 seconds and it slides on."], when: "right after, in the same stop" },
    wings: { who: "phanes", face: "sketch", text: ["Let there be... ME!"], when: "wings open comes for the first time (the view slides to him)" },
    light: { who: "storyteller", text: ["Light! Every egg is hatching."], when: "wings open is everywhere" },
    outside: { who: "goat", face: "blank", text: ["Is that the outside?"], when: "near the far end" },
    nap: { who: "phanes", face: "sketch", text: ["Lights down.", "Nap time."], when: "the first time wings open ends" },
    home: { who: "goat", face: "blank", text: ["Home! What's for dinner?"], when: "the first goat you walk into the pen" },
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
