// ============================================================
//  AMALTHEA  —  version 2 (Dec 28): one long, thin mountain you walk down and back. Three maps: easy, medium and hard.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), pages "Amalthea · Maze, version 2" (A to E) and "Amalthea · Pieces",
//  in the same format as Persephone version 2. Those pages carry the badge "CURRENT, version 2. Same format as Persephone."
//  and no "ready to build" mark; the Pieces page says "NOT BUILT YET". Built from what is there.
//  Amalthea is she/her (the design's own words: "she is a goat").
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?" "Just use my placeholder goat, the one from the original
//   Persephone level, anywhere where I haven't defined a god specific goat."
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
//  Kelly has said nothing about Amalthea herself. Every rule of hers below is the design's AI assumption, not said yes to yet.
//  The maps are the design's, square for square ("The maps, square by square"). The design checked that you and every goat
//  can reach every shrine and the pen without pushing a wall.
//  One row of letters per maze row.
//    #  wall: Kelly's Goat wall on the outside edge, her Thyme hedge inside (both block everyone)
//    .  path      P  pen, 2 x 2, gate on the right      @  shepherd start      g  kri-kri goat (Persephone's goat stands in)
//    S  shrine (sends goats to the pen)      m  mud (half speed for everyone)
//    X  milk bowl, boulder or broken column (they take turns; they block everyone)
//    I  milk pail, rock or fruit basket: lean on it and it slides one tile
//    F  goat bell rope (you hop it, goats can't)
//    h  horn of plenty (walk over it: Amalthea comes to you)      k  pail of milk (walk over it to carry it)
//    E  where Amalthea starts      M  the cave cradle, baby Zeus asleep inside (it blocks everyone, like a wall)
//  time: the level clock, seconds.   nap, feast: seconds each half of the clock lasts.
//  amalthea: speed (her stroll, tiles a second), range (steps she strolls from where she starts).
//  All numbers are the design's AI assumptions; the rest of Amalthea's rules are named at the top of god.js.
// ============================================================
window.LEVELS = [
  {
    name: "The quiet cave", difficulty: "Easy",
    nap: 35, feast: 20, time: 150,
    amalthea: { speed: 1.5, range: 6 },
    map: [
      "##############################################",
      "####..X#..........#....X#........g...#......g#",
      "#PP.@..###.#I.I##.##..###.##I.##I.##.##.###.##",
      "#PP.....mmm....S..F..g..h....S#......#....X..#",
      "######.###.#.##.####.##.##.##.#.###.##.I###.##",
      "####.....g.#.g...E....k.#........M.......#..g#",
      "##############################################"
    ]
  },
  {
    name: "The goat's mountain", difficulty: "Medium",
    nap: 35, feast: 20, time: 180,
    amalthea: { speed: 1.5, range: 6 },
    map: [
      "####################################################################",
      "####...#...k#....X#.....g...X...#........#..X..........#...h.....g.#",
      "#PP.@..#I.####.##.#.###I.#.####.###.##.###.###.##.##.###.##.##I.##.#",
      "#PP....#...mmm..S.#h.....#.......S.......F....S.#.....g#....X......#",
      "######.#.##.##..###.##.###.##.###.##.#.I##.####.#.####.#.##.###..###",
      "####......g...g........E...........g.#..g...........M....mmm.#.k..g#",
      "####################################################################"
    ]
  },
  {
    name: "The mountain nursery", difficulty: "Hard",
    nap: 35, feast: 20, time: 210,
    amalthea: { speed: 1.8, range: 6 },
    map: [
      "####################################################################################",
      "####...#.....#X..k......#gmmm.....g#.......#...k...X#...g.#...F..mmm..g......#X...g#",
      "#PP.@..#.###.##.I##.##.##.##.##..####.####.#.I####.###.##.#.####..###.##.###.#.##I.#",
      "#PP..........#....S....h#.......S..F...#......S...............#..X.....#...k.#.....#",
      "######.##.##.#.###.###.##.##.#.##.####.##.####.##..####.####.##..###.####.##.#.##.##",
      "####....g........#..g......E.#X.........g..#...#.g..#...M.........S#......h.......g#",
      "####################################################################################"
    ]
  }
];
//  Numbers (design page E, "The numbers"): clock 2:30, 3:00, 3:30; 46, 68 and 84 squares long; 6, 8 and 10 goats; 2, 3 and
//  4 shrines; 5, 4 and 3 walls you can push; 1, 2 and 2 horns of plenty; 1, 2 and 3 pails of milk; naptime 35 s and feast
//  20 s on every map; Amalthea 1.5, 1.5 and 1.8 tiles a second. All AI assumptions. The map names Easy and Hard are the
//  design's ("The quiet cave", "The mountain nursery"); "The goat's mountain" for Medium is this build's (AI assumption).

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  The design (AI assumption): what they smell is fruit; the goats are kri-kris.
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "kri-kris" },
  food: { name: "fruit", icon: "fruit" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices:
//   - characters talk on the top hedge row, the storyteller on the bottom one, never over the path or under your thumb;
//   - one voice at a time, two short lines at most; each line plays once a game; lines leave by themselves, a tap finishes one;
//   - Amalthea: "Soft and kind, almost a whisper. A low warm note on each word."
//   - baby Zeus: "Tiny, then very, very big."
//   - the goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - the storyteller: "Even and plain, with no sound and no face."
//  AI assumptions (the design's): the sounds, the paces and every line except Kelly's premise. Who says "Tiptoe!" and
//  "Dinner! For everybody!" (Amalthea) is this build's reading of the design (AI assumption).
//  Faces: [picture, left, top, width, height], the crop as parts of the picture (0 to 1). Amalthea and baby Zeus are the
//  design's sketches until Kelly draws them; the goat is Persephone's goat (Kelly's art).
//  Pace (seconds): word = between words; gap = the beat before the second line; think = the goats' long think.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    amalthea: { row: "top", bg: "#ece3f6", line: "#6b3fa0", faceBg: "#ffffff", pace: { word: 0.34, gap: 0.75 }, sound: "warm",
      faces: { calm: ["art/stand-ins/amalthea.svg", 0.54, 0.22, 0.26, 0.26] } },
    zeus: { row: "top", bg: "#fde2cf", line: "#c2410c", faceBg: "#ffffff", pace: { word: 0.42, gap: 0.6 }, sound: "baby",
      faces: { cry: ["art/stand-ins/zeus.svg", 0.38, 0.27, 0.25, 0.25] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/goats/goat-stand.png", 0.5, 0.02, 0.5, 0.5] } }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... FRUIT?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are kri-kris, wild goats.", "They climb on everything."], when: "the gate loses" },
    hello: { who: "amalthea", face: "calm", text: ["Shh.", "I just got him to sleep."], when: "the view runs ahead and meets Amalthea" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "amalthea", face: "calm", text: ["Tiptoe!", "TIPTOE!"], when: "the first time you run" },
    shrine: { who: "goat", face: "blank", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    horn: { who: "amalthea", face: "calm", text: ["Is that my horn?", "I am coming."], when: "the first time you pick up the horn" },
    cry: { who: "zeus", face: "cry", text: ["Waaah... WAAAH!"], when: "THE ONE STOP: you meet baby Zeus, the first time he fusses (the game waits)" },
    rule: { who: "storyteller", text: ["If he cries, every goat faints.", "Bring him milk."], when: "right after, in the same stop" },
    dinner: { who: "amalthea", face: "calm", text: ["Dinner! For everybody!"], when: "feast comes for the first time (the view slides to her)" },
    feast: { who: "storyteller", text: ["Feast! Make all the noise you want."], when: "feast is everywhere" },
    hill: { who: "goat", face: "blank", text: ["I ate a whole hill."], when: "near the far end, with a goat following you" },
    yawn: { who: "amalthea", face: "calm", text: ["Shh, now.", "He is yawning."], when: "the first time feast ends" },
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
//  For a direction pad: send about 0.85 to walk, and 1 only while Run is held. Running near the cave wakes baby Zeus.
// ============================================================
