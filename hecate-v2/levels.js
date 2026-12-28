// ============================================================
//  HECATE  —  version 2 (Dec 28): one long, thin night road you walk out along and back. Three maps: easy, medium and hard.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), pages "Hecate · Maze, version 2" (A to E, marked CURRENT, version 2)
//  and "Hecate · Pieces", in the same format as Persephone version 2. Hecate is one of the newer Greek gods: every rule of
//  hers is the design's (AI assumption), not yet looked at by Kelly.
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?"
//  Kelly (Dec 28): "Use the new walls and columns throughout." (her Dark cone hedge, Green key wall and Column with green fire)
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." So
//   Empusa, Hecate and her black dog never block or push the shepherd; only goats are fooled by Empusa.
//  The maps are the design's, square for square ("The maps, square by square"). The design checked that you and every goat can
//  get to every shrine and to the pen without pushing a wall.
//  One row of letters per maze row.
//    #  green key wall on the outside edge, dark cone hedge inside
//    .  the night road      P  pen, 2 x 2, gate on the right      @  shepherd start      g  goat (the stand-in goat)
//    S  shrine, the doorstep shrine (goats brought here are sent to the pen)
//    T  crossroads marker: stand still on it for 2 seconds and three torches light; the brightest points the way
//    k  Hecate's black dog: finds lost goats
//    m  mud (half speed for everyone)
//    X  cauldron, torch stand or column with green fire (they take turns; they block everyone)
//    I  lantern box, herb chest or old stone (lean on it and it slides one tile)
//    F  key fence (you hop it, goats can't)
//    E  Hecate       M  Empusa, the shapeshifter
//  All AI assumptions (the design's): the maps, goat counts, shrines, the clock, 35 s of night and 15 s of torches, the ring
//  around Empusa, how far you see at night, the crossroads.
//  night, torches: seconds each half lasts, round and round.  time: the level clock, seconds.
//  see: how far you see at night, squares (design: 4.5, 4 and 3.5).
//  empusa: ring (squares: goats this close follow her), hold (seconds they follow her), off (seconds a shout drives her off),
//   range (squares she strolls round where she starts; AI assumption of this build).
// ============================================================
window.LEVELS = [
  {
    name: "The first crossroads", difficulty: "Easy",
    night: 35, torches: 15, time: 150, see: 4.5,
    empusa: { ring: 1.6, hold: 6, off: 10, range: 5 },
    map: [
      "##############################################",
      "####........g.#...E#......g#...g#.....#.....g#",
      "#PP.@..#.####.###..#.I###.####..##.##.#.####.#",
      "#PP....#X....S.....F..T#........#..M.....X...#",
      "######.###.I#.#.##.###.#.I###..##.I#.I###.##.#",
      "####......T.mmm.g..k...X...#...S......#.g..T.#",
      "##############################################"
    ]
  },
  {
    name: "Three roads", difficulty: "Medium",
    night: 35, torches: 15, time: 180, see: 4,
    empusa: { ring: 1.6, hold: 6, off: 10, range: 5 },
    map: [
      "####################################################################",
      "####....#..g..#.g....E..g..#...#...............X..#...g..#........g#",
      "#PP.@..###.##.##.###.#I##.###.###.##.####..##.##.###.##.I#.X#####.##",
      "#PP.....#.........X.mmm#...F...T..S#........#T...mmmM....#...T.....#",
      "######I.##..###.##.##.##.#####.#.#####.##I.###.##.###.##.##.##.###.#",
      "####........T..S...#.........k.#g..X...#g......S...............g...#",
      "####################################################################"
    ]
  },
  {
    name: "The night road", difficulty: "Hard",
    night: 35, torches: 15, time: 210, see: 3.5,
    empusa: { ring: 1.6, hold: 6, off: 10, range: 5 },
    map: [
      "####################################################################################",
      "####...........g..#..........#....g.......#T...X..g.....#..g..F...g.#....#.....#g..#",
      "#PP.@..##.###.##.I###X#.##.###.##.###.###.#.###.I##.##.####.###.##.##.##.#.###.##.##",
      "#PP........g..#...S...#....g..E....S..k...M......#............S.....#.........X....#",
      "######..#.###.##.####.###.##.###.#####..#####.##.#.###.##.##.##.##.##.##.##I.###.###",
      "####....#.......T.#............T..X#....g.FmmmS..........T...X#.......mmm#M..T....g#",
      "####################################################################################"
    ]
  }
];
//  Numbers (design page E, "The numbers"): clock 2:30, 3:00, 3:30; 46, 68 and 84 squares long; 6, 8 and 10 goats; 2, 3 and 4
//  shrines; 5, 4 and 3 walls you can push; night 35 s then torches 15 s on every map; the ring around Empusa 1.6 squares;
//  3, 4 and 5 crossroads; 1, 1 and 2 Empusas; you see 4.5, 4 and 3.5 squares at night.
//  The design's rules page also says "Goats within 3 tiles follow her"; its numbers table says a ring of 1.6. This build uses
//  the table's 1.6 (the ring drawn round her), the same as Pan's satyr. AI assumption: change empusa.ring above for 3.
//  Easy and Hard are named on the design's page A; Medium's name "Three roads" is an AI assumption of this build.

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  AI assumptions (the design's): Arapawa goats (no picture yet, so Kelly's original Persephone goat stands in); little cakes
//  left at a crossroads.
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Arapawa goats" },
  food: { name: "little cakes at a crossroads", icon: "cakes" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices:
//   - characters talk on the top wall row, the storyteller on the bottom one, never over the path or under your thumb;
//   - one voice at a time, two short lines at most; each line plays once a game; lines leave by themselves, a tap finishes one;
//   - Hecate: "Three voices, one after the other. A match being struck on each word."
//   - Empusa: "Tries very hard to sound like a goat."
//   - the goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - the storyteller: "Even and plain, with no sound and no face."
//  AI assumptions: every line except Kelly's premise, the paces and the sounds, and when each line shows (the "when" notes).
//  Faces: [picture, left, top, width, height], the crop as parts of the picture (0 to 1), cut while the game runs. Hecate and
//  Empusa have no drawings yet, so their faces are cut from the design's map sketches.
//  Pace (seconds): word = between words; gap = the beat before the second line; think = the goats' long think.
//  Hecate's "three voices, one after the other": each word comes a little later than the one before (a pace that grows).
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    hecate: { row: "top", bg: "#e4f2d2", line: "#2f6b2a", faceBg: "#ffffff", pace: { word: 0.34, gap: 0.8 }, sound: "match",
      faces: { plain: ["art/standin/hecate.png", 0.3, 0.05, 0.4, 0.5] } },
    empusa: { row: "top", bg: "#f6dde6", line: "#9a2050", faceBg: "#ffffff", pace: { word: 0.26, gap: 0.7 }, sound: "fakebaa",
      faces: { plain: ["art/standin/empusa.png", 0.34, 0.05, 0.4, 0.5] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/goat/goat-stand.png", 0.45, 0.04, 0.55, 0.5], scared: ["art/goat/goat-scared.png", 0.45, 0.04, 0.55, 0.5] } }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... FREE cake?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are Arapawas. Nobody knows", "where they came from. Nor do they."], when: "the gate loses; one faints at the bang" },
    hello: { who: "hecate", face: "plain", text: ["Three roads.", "I am on all of them."], when: "the view runs ahead and meets Hecate" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "hecate", face: "plain", text: ["Which way,", "though?"], when: "the first time you run" },
    shrine: { who: "goat", face: "scared", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    choose: { who: "hecate", face: "plain", text: ["Choose."], when: "the first time: stand at a crossroads" },
    empusa: { who: "empusa", face: "plain", text: ["I am a goat. Baa. See?"], when: "THE ONE STOP: you meet Empusa (the game waits)" },
    rule: { who: "storyteller", text: ["Goats follow her for 6 seconds.", "Shout and she runs."], when: "right after, in the same stop" },
    torches: { who: "hecate", face: "plain", text: ["Let us see everyone."], when: "torches come for the first time (the view slides to Hecate)" },
    bright: { who: "storyteller", text: ["Torches! Nobody can hide."], when: "torches are everywhere, right after" },
    far: { who: "goat", face: "blank", text: ["I went left. All three times."], when: "near the far end, with a goat following you" },
    dark: { who: "hecate", face: "plain", text: ["And dark again.", "Lovely."], when: "the first time torches end" },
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
//   window.GNG.shout()            THIS LEVEL ONLY: shout (the Shout button, or H on a keyboard). Empusa runs off if she is close;
//                                 goats near you jump a little. Returns true if it shouted.
//   window.GNG.state              "ready", "open" (the opening), "play", "won" or "lost".
//  From a parent page, for an <iframe>:  frame.contentWindow.postMessage({ type: "gng-stick", dx, dy }, "*"),
//   { type: "gng-stick-release" }, { type: "gng-show-stick", on: false }, { type: "gng-tap" }, and for this level
//   { type: "gng-shout" }.
//  URL: ?stick=off  starts with the on-screen stick hidden.
//  The TV's tilt steering (Menu > Steer: Tilt, with "Playing on a TV?" on) works as in Persephone version 2.
// ============================================================
