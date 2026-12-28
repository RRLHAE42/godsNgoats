// ============================================================
//  PSYCHE  —  version 2 (Dec 28): one long, thin dark hall you walk down and back. Three maps: easy, medium and hard.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), pages "Psyche · Maze, version 2" (A to E, marked CURRENT, version 2)
//  and "Psyche · Pieces", in the same format as Persephone version 2. Psyche is one of the newer Greek gods: every rule of
//  hers is the design's (AI assumption), not yet looked at by Kelly.
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?"
//  Kelly (Dec 28): "Use the new walls and columns throughout." (her Fig hedge, Lamp wall and Gold leaf column)
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." So the
//   golden sheep never blocks, pushes or bounces the shepherd; its charge only knocks goats over.
//  The maps are the design's, square for square ("The maps, square by square"). The design checked that you and every goat can
//  get to every shrine and to the pen without pushing a wall.
//  One row of letters per maze row.
//    #  lamp wall on the outside edge, fig hedge inside
//    .  path      P  pen, 2 x 2, gate on the right      @  shepherd start      g  goat (the stand-in goat)
//    S  shrine, the lamp shrine (goats brought here are sent to the pen)
//    T  shade: a charging golden sheep that runs into it calms down and grazes
//    m  mud (half speed for everyone)
//    X  seed pile, tall jar or gold leaf column (they take turns; they block everyone)
//    I  grain sack, water jar or seed jar (lean on it and it slides one tile)
//    F  ribbon reeds fence (you hop it, goats can't)
//    E  where Psyche stands       M  a golden sheep, in a sunny lane
//  All AI assumptions (the design's): the maps, goat counts, shrines, the clock, 35 s of dark and 15 s of lamp lit, the
//  sheep's ring, the shady spots, the ants and how often they come, how far the lamp shows.
//  dark, lit: seconds each half lasts, round and round.  time: the level clock, seconds.
//  see: how far you see in the dark (squares).  lamp: { secs, see } your own lamp: how long it stays lit, how far it shows.
//  sheep: { sees, ring } a golden sheep charges at anything within `sees` squares; goats within `ring` of a charging sheep faint.
//  ants: seconds between Psyche's lines of ants (each marches the way to the pen for 10 seconds).
// ============================================================
window.LEVELS = [
  {
    name: "The dark hall", difficulty: "Easy",
    dark: 35, lit: 15, time: 150, see: 2,
    lamp: { secs: 3, see: 8 }, sheep: { sees: 3, ring: 1.6 }, ants: 25,
    map: [
      "##############################################",
      "####.......T#.g..#..g...F..g...#....#...#.g..#",
      "#PP.@..##.###.##.#.##.###.##I.###..###I.##..##",
      "#PP.....#...#....E...........S......#X...T...#",
      "######X##I.I#.##.###.##.###X##.#.##.##I.###..#",
      "####....g....S...#.......M.....#.....mmm#...g#",
      "##############################################"
    ]
  },
  {
    name: "Lamplight", difficulty: "Medium",
    dark: 35, lit: 15, time: 180, see: 2,
    lamp: { secs: 3, see: 8 }, sheep: { sees: 3, ring: 1.6 }, ants: 30,
    map: [
      "####################################################################",
      "####...g#...mmm.......F...#g...........#g.....#...X#.........g.#...#",
      "#PP.@..##.###.###.##.##.####.##.###.##.##.##.I###.###.##.###..I###.#",
      "#PP.....#......#g..S..#.E....X..S#.......mmm..#.......g...#.T......#",
      "######.###.##I.##.##.##I.##.###.####..###.###.##..##.###.##.#.###.##",
      "####........T....X........#.M..g...T..............S#....M......X..g#",
      "####################################################################"
    ]
  },
  {
    name: "The four tasks", difficulty: "Hard",
    dark: 35, lit: 15, time: 210, see: 2,
    lamp: { secs: 3, see: 7 }, sheep: { sees: 3, ring: 1.6 }, ants: 35,
    map: [
      "####################################################################################",
      "####....#...g.....#...#.g...#..g.......F....#..X..#..g.......#.....#mmmF.....mmm.g.#",
      "#PP.@..###.##.#.#####.#.#.####.##.###.####.##.###.##.###.##X##.###.###.###.#I.##.###",
      "#PP..........X#.S..T..#......E..#.S.............S.#...#T......S....#M......#.......#",
      "######.##I.##.#.####.####.###.###.##.####.####.I#.###.###.##.##.##.###.##X###..##.##",
      "####....#......g..#.........X......T..M....g#.........M....g.#....g....#.......T..g#",
      "####################################################################################"
    ]
  }
];
//  Numbers (design page E, "The numbers"): clock 2:30, 3:00, 3:30; 6, 8 and 10 goats; 2, 3 and 4 shrines; 5, 4 and 3 walls you
//  can push; dark 35 s then lamp lit 15 s on every map; the ring around a golden sheep 1.6 squares; 1, 2 and 3 golden sheep;
//  2, 3 and 4 shady spots; ants every 25, 30 and 35 s; the lamp shows you 8, 8 and 7 squares. Your lamp stays lit 3 s; in the
//  dark you see about 2 squares; a sheep charges anything within 3 squares.
//  The design's Medium is not drawn on page A's picture (only Easy and Hard are) but is in "The maps, square by square"; its
//  name "Lamplight" is an AI assumption of this build.

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  AI assumptions (the design's): Pygmy goats (no picture yet, so Kelly's original Persephone goat stands in); grain.
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Pygmy goats" },
  food: { name: "grain", icon: "grain" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices:
//   - characters talk on the top wall row, the storyteller on the bottom one, never over the path or under your thumb;
//   - one voice at a time, two short lines at most; each line plays once a game; lines leave by themselves, a tap finishes one;
//   - Psyche: "Curious, and a bit guilty. A wing flutter on each word."
//   - the golden sheep: "Low, then louder on the last word."
//   - the goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - the storyteller: "Even and plain, with no sound and no face."
//  AI assumptions: every line except Kelly's premise, the paces and the sounds, and when each line shows (the "when" notes).
//  Faces: [picture, left, top, width, height], the crop as parts of the picture (0 to 1), cut while the game runs. Psyche and
//  the golden sheep have no drawings yet, so their faces are cut from the design's map sketches.
//  Pace (seconds): word = between words; gap = the beat before the second line; think = the goats' long think.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    psyche: { row: "top", bg: "#dcefd2", line: "#3e7a35", faceBg: "#ffffff", pace: { word: 0.28, gap: 0.7 }, sound: "flutter",
      faces: { plain: ["art/standin/psyche.png", 0.32, 0.04, 0.36, 0.48] } },
    sheep: { row: "top", bg: "#f8dbe4", line: "#a3214a", faceBg: "#ffffff", pace: { word: 0.3, gap: 0.7 }, sound: "lowbaa",
      faces: { cross: ["art/standin/sheep.png", 0.56, 0.06, 0.36, 0.48] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/goat/goat-stand.png", 0.45, 0.04, 0.55, 0.5], scared: ["art/goat/goat-scared.png", 0.45, 0.04, 0.55, 0.5] } }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... SEEDS?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are Pygmy goats.", "In the dark they stick to you."], when: "the gate loses; one faints at the bang" },
    hello: { who: "psyche", face: "plain", text: ["Whatever you do,", "don't look. I looked."], when: "the view runs ahead and meets Psyche" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "psyche", face: "plain", text: ["Ow. Was that a wall?"], when: "the first time you run" },
    shrine: { who: "goat", face: "scared", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    peek: { who: "psyche", face: "plain", text: ["One little peek."], when: "the first time: light your own lamp" },
    mine: { who: "sheep", face: "cross", text: ["BAAAAA. Mine. MINE."], when: "THE ONE STOP: you meet a golden sheep (the game waits)" },
    rule: { who: "storyteller", text: ["They charge in the sun.", "Lead them into the shade."], when: "right after, in the same stop" },
    know: { who: "psyche", face: "plain", text: ["I have to know!"], when: "lamp lit comes for the first time (the view slides to Psyche)" },
    light: { who: "storyteller", text: ["Light! Learn the way, quick."], when: "lamp lit is everywhere, right after" },
    feet: { who: "goat", face: "blank", text: ["I can't see my feet."], when: "near the far end, in the dark" },
    sorry: { who: "psyche", face: "plain", text: ["Sorry.", "Sorry, everyone."], when: "the first time lamp lit ends" },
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
//                                 In this level, during play it also lights your lamp (the design: "Tap with your other thumb").
//   window.GNG.lamp()             light your lamp (Psyche's level only; does nothing else). Also { type: "gng-lamp" } below.
//   window.GNG.state              "ready", "open" (the opening), "play", "won" or "lost".
//  From a parent page, for an <iframe>:  frame.contentWindow.postMessage({ type: "gng-stick", dx, dy }, "*"),
//   { type: "gng-stick-release" }, { type: "gng-show-stick", on: false }, { type: "gng-tap" }, { type: "gng-lamp" }.
//  URL: ?stick=off  starts with the on-screen stick hidden.
//  Keyboard: Space or L lights the lamp (Space also finishes a line, as in every level).
//  The TV's tilt steering (Menu > Steer: Tilt, with "Playing on a TV?" on) works as in Persephone version 2.
// ============================================================
