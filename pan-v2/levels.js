// ============================================================
//  PAN  —  version 2 (Dec 28): one long, thin wild wood you walk down and back. Three maps: easy, medium and hard.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), pages "Pan · Maze, version 2" (A to E, marked READY TO BUILD
//  Dec 28 11:35 AM, "Changed since then: nothing.") and "Pan · Pieces", in the same format as Persephone version 2, on the
//  shared version 2 engine (../v2/engine.js).
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?"
//  Kelly's Pan rules (Dec 23, her words): "Pan shows up and plays his music... The satyr also shows up and she does a little
//   dance, and the goats follow her... they don't kill them. They just steal them for a count of like 6 seconds, and then the
//   goats scatter."
//  Kelly (Dec 28, by voice): "you should be able to walk past monsters... I should be able to walk past her, but the goats
//   can't." Pan and the satyr never block or push the shepherd; goats are still caught by their circles.
//  Kelly (Dec 28): "Use the new walls and columns throughout." (her goat wall and fallen column, Figma "Greece")
//  The maps are the design's, square for square ("The maps, square by square"; AI assumption in that design). The design
//  checked that you and every goat can reach every shrine and the pen without pushing a wall.
//  One row of letters per maze row.
//    #  goat wall on the outside edge, hedge inside       .  path
//    P  pen, 2 x 2, gate on the right      @  shepherd start      g  goat
//    S  shrine (goats brought here are sent to the pen)
//    O  pond (blocks everyone; 2 x 2 is Kelly's small pond, 4 x 2 her medium one)
//    m  mud (half speed for everyone); while the dance is on it is a dance floor (1.5 times as fast; labeled stand-in picture)
//    X  fallen column or boulder (they take turns; they block everyone)
//    I  pushable wall (lean on it and it slides one tile)       F  fence (you hop it, goats can't)
//    E  where Pan starts       M  where the satyr starts
//  AI assumptions (from the design, not said yes to yet): the maps, goat counts, shrines, the clock, the circles, the 35 s of
//  quiet and 25 s of dance, what the dance does.
//  quiet, dance: seconds each half lasts, round and round.  time: the level clock, seconds.
//  pan, satyr: radius (circle, squares), speed (squares a second), range (how many steps from the start they wander),
//   hold (seconds a caught goat follows them before it scatters; Kelly: "a count of like 6 seconds").
//  dance: jig (seconds every goat dances on the spot when the dance starts), herd (how much faster the herd moves after),
//   heap (seconds goats lie in a heap at the last note).
// ============================================================
(() => {
  const who = { pan: { radius: 1.6, speed: 0.7, range: 6, hold: 6 }, satyr: { radius: 1.6, speed: 0.8, range: 6, hold: 6 } };
  const dance = { jig: 3, herd: 1.5, heap: 1 };
  window.LEVELS = [
    {
      name: "Pan's glade", difficulty: "Easy",
      quiet: 35, dance: 25, time: 150, pan: who.pan, satyr: who.satyr, dancing: dance,
      map: [
        "##############################################",
        "####....#g....E..F.g....g...g....#........g..#",
        "#PP.@.X###.#I#..I###.#.##.##.##I.#.OO.##X###.#",
        "#PP.....#........#.........#.S...#.OO..#.....#",
        "######..#.###.##.###.#.I##.##.##.##..I###.##.#",
        "####........#S.......#..M...X....mmm....g....#",
        "##############################################"
      ]
    },
    {
      name: "The satyr's dance floor", difficulty: "Medium",
      quiet: 35, dance: 25, time: 180, pan: who.pan, satyr: who.satyr, dancing: dance,
      map: [
        "####################################################################",
        "####...#...#..g...#..............g#mmm.....X.#.......g...#.......g.#",
        "#PP.@..##I.##.###X##..####.###.##.#.##.#####.##.#.#.##.###..OOOO..##",
        "#PP........#..........E#...........S......M..#...S..........OOOO...#",
        "######.##.##.###.##..####X###.##I.##.###.##.##I..##.##.####I...X##.#",
        "####......g.......S........F.g.mmm#.....g#........#......#...g.....#",
        "####################################################################"
      ]
    },
    {
      name: "The deep wild wood", difficulty: "Hard",
      quiet: 35, dance: 25, time: 210, pan: who.pan, satyr: who.satyr, dancing: dance,
      map: [
        "####################################################################################",
        "####.....g...#....g#.....#..E#...#..............#..........g.F................#..g.#",
        "#PP.@..#I.##.##.##.#.##.###.####.###..##.##.#I.##.##.####.##.###.##.#.OOOO..I###.###",
        "#PP....#.....#..S........#..mmm...g..X....g.#..g#..X...M....X#..S#....OOOO....#X...#",
        "######.#.###.##..####.##.#.###.#####.#####.####.#.##.###.##.####.#.###....##.##.##.#",
        "####...............#X.......g...S#.....F..........S...#....mmm........g...........g#",
        "####################################################################################"
      ]
    }
  ];
})();
//  Numbers (design page E, "The numbers"): clock 2:30, 3:00, 3:30; 46, 68 and 84 squares long; 6, 8 and 10 goats; 2, 3 and 4
//  shrines; 5, 4 and 3 walls you can push; both circles 1.6 squares on every map ("the old ones would fill the strip"); Pan
//  0.7 and the satyr 0.8 squares a second; they keep a goat 6 s. The wander range 6 is version 1's (AI assumption).

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  The goats are Kelly's own Pan goat (dark brown, acorn blanket, green scarf, pan pipes badge; her picture on the Pan page).
//  AI assumptions (the design's): the breed name "Skopelos" (Kelly gave none); honey from the wild wood.
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Skopelos goats" },
  food: { name: "honey from the wild wood", icon: "honey" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices:
//   - characters talk on the top wall row, the storyteller on the bottom one, never over the path or under your thumb;
//   - one voice at a time, two short lines at most; each line plays once a game; lines leave by themselves, a tap finishes one;
//   - Pan: "Sing-song. A pipe note on each word, going up."
//   - the satyr: "On the beat, with a stamp on the last word."
//   - the goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - the storyteller: "Even and plain, with no sound and no face."
//  AI assumptions: every line except Kelly's premise, the paces and the sounds, and when each line shows (the "when" notes).
//  Faces: [Kelly's drawing, left, top, width, height], the crop as parts of the picture (0 to 1), cut while the game runs.
//  Pace (seconds): word = between words; gap = the beat before the second line; think = the goats' long think.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    pan: { row: "top", bg: "#ddefc4", line: "#3e7a32", faceBg: "#ddefc4", sound: "pipe", pace: { word: 0.18, gap: 0.5 },
      faces: { plain: ["art/clean/pan.png", 0.22, 0.04, 0.52, 0.34] } },
    satyr: { row: "top", bg: "#fbd5e3", line: "#961e46", faceBg: "#fbd5e3", sound: "stamp", pace: { word: 0.3, gap: 0.6 },
      faces: { twirl: ["art/clean/satyr.png", 0.2, 0.08, 0.5, 0.31] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/clean/goat-idle.png", 0.3, 0.0, 0.7, 0.62], scared: ["art/clean/goat-scared.png", 0.3, 0.0, 0.7, 0.62] } }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... HONEY?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are Skopelos goats.", "One tune and they dance."], when: "the gate loses; one faints at the bang" },
    hello: { who: "pan", face: "plain", text: ["A herd! At last,", "an audience."], when: "the view runs ahead and meets Pan" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "pan", face: "plain", text: ["That's not the beat."], when: "the first time you run" },
    shrine: { who: "goat", face: "scared", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    steal: { who: "pan", face: "plain", text: ["Ooh, dancers!", "Come along!"], when: "the first time Pan steals goats" },
    twirl: { who: "satyr", face: "twirl", text: ["Step, step, kick, TWIRL."], when: "THE ONE STOP: the first time you meet the satyr (the game waits)" },
    rule: { who: "storyteller", text: ["Goats in her circle dance off.", "Count to 6, then collect them."], when: "right after, in the same stop" },
    top: { who: "pan", face: "plain", text: ["Everybody! From the top!"], when: "the dance comes for the first time (the view slides to Pan)" },
    dancetime: { who: "storyteller", text: ["Dance time! Goats skip double quick."], when: "the dance is everywhere, right after" },
    wiggles: { who: "goat", face: "blank", text: ["I have the wiggles."], when: "near the far end, with a goat following you" },
    five: { who: "pan", face: "plain", text: ["Take five, everyone."], when: "the first time the dance ends" },
    home: { who: "goat", face: "blank", text: ["Home! What's for dinner?"], when: "the first goat you walk into the pen" },
    end: { who: "storyteller", text: ["Goats are still dumb.", "But they're home."], when: "the end card, when every goat is home" }
  }
};

// ============================================================
//  HOOKS FOR THE iPHONE TV APP (the same as Persephone version 2 and Hades version 2; the engine is ../v2/engine.js):
//   window.GNG.setStick(dx, dy)   push the thumb stick: dx, dy from -1 to 1 along the maze's across and down. How far it is
//                                 pushed is the speed: up to about 0.9 walks, 0.9 or more runs. Keeps steering until the next call.
//                                 A diagonal full push (0.707, 0.707) is a run; the engine lines it up with the open path.
//   window.GNG.releaseStick()     let go: the shepherd stops.
//   window.GNG.showStick(false)   hide the on-screen stick; showStick(true) brings it back.
//   window.GNG.tap()              the same as a tap on the screen: skips the opening, finishes a line, or ends the one stop.
//   window.GNG.state              "ready", "open" (the opening), "play", "won" or "lost".
//  From a parent page, for an <iframe>:  frame.contentWindow.postMessage({ type: "gng-stick", dx, dy }, "*"),
//   { type: "gng-stick-release" }, { type: "gng-show-stick", on: false }, { type: "gng-tap" }.
//  URL: ?stick=off  starts with the on-screen stick hidden.
//  The TV's tilt steering (Menu > Steer: Tilt, with "Playing on a TV?" on) works as in Persephone version 2.
// ============================================================
