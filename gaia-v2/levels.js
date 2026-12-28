// ============================================================
//  GAIA  —  version 2 (Dec 28): one long, thin mountain meadow you walk down and back. Three maps: easy, medium and hard.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), pages "Gaia · Maze, version 2" (A to E, marked CURRENT, version 2; on
//  the file's Start here page Gaia is "New, for you to look at", not yet "Ready to build") and "Gaia · Pieces", in the same
//  format as Persephone version 2. Gaia is she/her (the design: "Gaia stretches in her sleep").
//  Gaia is one of the newer Greek gods (the earth): Kelly hasn't said anything about her yet, so every rule of hers here is the
//  design's (AI assumption, not said yes to yet).
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?"
//  Kelly (Dec 28): "Use the new walls and columns throughout." (her Ruined wall, Purple spire hedge and Broken column)
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." So
//   the little giants and Gaia never block, push or bounce the shepherd; only goats are hugged.
//  The maps are the design's, square for square ("The maps, square by square"). The design checked that you and every goat can
//  get to every shrine and to the pen without pushing a wall.
//  One row of letters per maze row.
//    #  ruined wall on the outside edge, purple spire hedge inside
//    .  path      P  pen, 2 x 2, gate on the right      @  shepherd start      g  goat (the stand-in goat)
//    S  shrine, the fruit mound (goats brought here are sent to the pen)
//    T  hill spot: flat until you stamp twice on it; then it rises and every goat within 7 squares runs to it
//    m  mud (half speed for everyone)
//    X  boulder, clay jar or broken column (they take turns; they block everyone)
//    I  mossy boulder, round stone or clay ball (lean on it and it slides one tile)
//    F  root rail fence (you hop it, goats can't)
//    E  Gaia, asleep in the ground       M  a little giant, under the floor
//  All AI assumptions (the design's): the maps, goat counts, shrines, the clock, 35 s asleep and 20 s of stretch, how long a
//  stamped hill stays up, the ring around the little giants and their hug.
//  asleep, stretch: seconds each half lasts, round and round.  time: the level clock, seconds.
//  hill: up (seconds a stamped hill stays up), call (goats within this many squares run to it).
//  giant: ring (squares: a goat this close is grabbed), hug (seconds it hugs one goat).
// ============================================================
window.LEVELS = [
  {
    name: "The soft hill", difficulty: "Easy",
    asleep: 35, stretch: 20, time: 150,
    hill: { up: 10, call: 7 }, giant: { ring: 1.6, hug: 4 },
    map: [
      "##############################################",
      "####....#.g....E...g..#T....g..#...#..g...T..#",
      "#PP.@..I##.###.##.#.I##.I##.##.#.###.##.###I.#",
      "#PP...T.....#.........#..X.....#.M...........#",
      "######.####.##.##.#.###.###.##.#I.##.##X##.###",
      "####.....X..mmmS..F.....g.#.S............#..g#",
      "##############################################"
    ]
  },
  {
    name: "The mountain meadow", difficulty: "Medium",
    asleep: 35, stretch: 20, time: 180,
    hill: { up: 8, call: 7 }, giant: { ring: 1.6, hug: 4 },
    map: [
      "####################################################################",
      "####....mmm#T.........#......F...........#....#......#...#........g#",
      "#PP.@..##.####.I#.###.#.###.##I.##.##.##.#.##X##.##.##.#####X###..##",
      "#PP....#..g..X...S........T..#...S..#....#.....S..mmmg..M#....T....#",
      "######.##.##.##.#.##.####.##.#.###.##.##.#.#.##.I##.##.#######.I##.#",
      "####.......#...g#....E#..g..M..X.....g....g...T......#..........g..#",
      "####################################################################"
    ]
  },
  {
    name: "The whole mountain", difficulty: "Hard",
    asleep: 35, stretch: 20, time: 210,
    hill: { up: 7, call: 7 }, giant: { ring: 1.6, hug: 4 },
    map: [
      "####################################################################################",
      "####........#..g...#..X....E....T...#g...#.....#g...#......g...#.....F....#X...#..g#",
      "#PP.@..####.#I.###.#.##.###.##.##.###.##.##I.###.##.#.##.##.##.##.##.##..##..####.##",
      "#PP.........#...mmmS....#...X..S....F....g.....#.X...........X..g......mmm#........#",
      "#######.#.###.##.###.##.##.##.##.##.#.##.#.###.#.##.##.##.#.##.#.##.###..I#..####.##",
      "####...g#......T...#.......g...#......M..#...T..S...#.M...#T..S#.....M........T..g.#",
      "####################################################################################"
    ]
  }
];
//  Numbers (design page E, "The numbers"): clock 2:30, 3:00, 3:30; 46, 68 and 84 squares long; 6, 8 and 10 goats; 2, 3 and 4
//  shrines; 5, 4 and 3 walls you can push; asleep 35 s then stretch 20 s on every map; the ring around a little giant 1.6
//  squares; 3, 4 and 5 hill spots; 1, 2 and 3 little giants; a stamped hill stays up 10, 8 and 7 s.
//  Map names: Easy "The soft hill" and Hard "The whole mountain" are the design's; Medium is the design's big drawing, "The
//  whole mountain meadow"; its name here, "The mountain meadow", is an AI assumption of this build.

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  AI assumptions (the design's): Oberhasli goats (no picture yet, so Kelly's original Persephone goat stands in); what they
//  smell is fresh dirt with roots in it.
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Oberhasli goats" },
  food: { name: "fresh dirt with roots in it", icon: "roots" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices:
//   - characters talk on the top wall row, the storyteller on the bottom one, never over the path or under your thumb;
//   - one voice at a time, two short lines at most; each line plays once a game; lines leave by themselves, a tap finishes one;
//   - Gaia: "Very slow and very deep. The ground hums under each word."
//   - the little giant: "Small, happy, and much too loud."
//   - the goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - the storyteller: "Even and plain, with no sound and no face."
//  AI assumptions: every line except Kelly's premise, the paces and the sounds, and when each line shows (the "when" notes).
//  Faces: [picture, left, top, width, height], the crop as parts of the picture (0 to 1), cut while the game runs. Gaia and
//  the little giant have no drawings yet, so their faces are cut from the design's map sketches.
//  Pace (seconds): word = between words; gap = the beat before the second line; think = the goats' long think.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    gaia: { row: "top", bg: "#ece3f6", line: "#4f2d7f", faceBg: "#ffffff", pace: { word: 0.42, gap: 0.9 }, sound: "hum",
      faces: { plain: ["art/standin/gaia.svg", 0.36, 0.26, 0.28, 0.28] } },
    giant: { row: "top", bg: "#f8e0d2", line: "#a3360a", faceBg: "#ffffff", pace: { word: 0.12, gap: 0.4 }, sound: "boom",
      faces: { happy: ["art/standin/giant.svg", 0.36, 0.31, 0.28, 0.28] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/goat/goat-stand.png", 0.45, 0.04, 0.55, 0.5], scared: ["art/goat/goat-scared.png", 0.45, 0.04, 0.55, 0.5] } }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... SALAD?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are Oberhaslis.", "Each one has to be the tallest."], when: "the gate loses; one faints at the bang" },
    hello: { who: "gaia", face: "plain", text: ["Mmm.", "Who is tickling me?"], when: "the view runs ahead and meets Gaia" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "gaia", face: "plain", text: ["Hee hee.", "So many feet."], when: "the first time you run" },
    shrine: { who: "goat", face: "scared", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    stamp: { who: "gaia", face: "plain", text: ["Ooh. Left a bit."], when: "the first time: stamp up a hill" },
    hug: { who: "giant", face: "happy", text: ["Goat! HUG!"], when: "THE ONE STOP: you meet a little giant (the game waits)" },
    rule: { who: "storyteller", text: ["It hugs one goat for 4 seconds.", "Stamp and it lets go."], when: "right after, in the same stop" },
    yawn: { who: "gaia", face: "plain", text: ["Yaaawn.", "Good morning."], when: "stretch comes for the first time (the view slides to Gaia)" },
    everyhill: { who: "storyteller", text: ["Every hill is up! Go and get them."], when: "stretch is everywhere, right after" },
    pen: { who: "goat", face: "blank", text: ["I can see the pen!"], when: "near the far end, with a goat following you" },
    fivemore: { who: "gaia", face: "plain", text: ["Five more minutes."], when: "the first time stretch ends" },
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
//                                 In this level two taps within half a second, during play, are a STAMP (Gaia's level only).
//   window.GNG.stamp()            Gaia's level only: one stamp at once (the same as two quick taps).
//   window.GNG.state              "ready", "open" (the opening), "play", "won" or "lost".
//  From a parent page, for an <iframe>:  frame.contentWindow.postMessage({ type: "gng-stick", dx, dy }, "*"),
//   { type: "gng-stick-release" }, { type: "gng-show-stick", on: false }, { type: "gng-tap" }, and in this level only
//   { type: "gng-stamp" }.
//  URL: ?stick=off  starts with the on-screen stick hidden.
//  The TV's tilt steering (Menu > Steer: Tilt, with "Playing on a TV?" on) works as in Persephone version 2.
//  Stamp (design page C: "Tap twice with your other thumb while you stand on a hill spot."): on a phone, two quick taps on the
//  right half of the maze; with a keyboard, Space twice (or Enter twice); in the app, two gng-tap messages or one gng-stamp.
// ============================================================
