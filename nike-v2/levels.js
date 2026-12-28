// ============================================================
//  NIKE  —  version 2 (Dec 28): one long, thin race track you walk down and back. Three maps: easy, medium and hard.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), pages "Nike · Maze, version 2" (A to E, badge "CURRENT, version 2.
//  Same format as Persephone.") and "Nike · Pieces" (status: not built), in the same format as Persephone version 2.
//  Nike is she/her (the design: "Winged goddess of victory... She drives Zeus's chariot and crowns winners with a wreath").
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?"
//  Kelly has given no rules of her own for Nike. Everything Nike's own here is the design's (AI assumptions she hasn't
//  reviewed): the maze, the race on the clock, the wreath, Zeus's chariot, the numbers and every line but her premise.
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
//  The maps are the design's, square for square ("The maps, square by square"). The design checked that you and every goat
//  can reach every shrine and the pen without pushing a wall.
//  One row of letters per maze row.
//    #  wall: Kelly's Greek key wall on the outside edge, her Laurel hedge inside (both block everyone)
//    .  path      P  pen, 2 x 2, gate on the right      @  shepherd start      g  goat (the design's Alpine goat)
//    S  shrine (the torch altar): sends goats to the pen, going out or coming back
//    L  the finish line, in front of the pen's gate: walk through it; get the wreath over it and the herd in sight heads in
//    w  the victory wreath: a goat that walks over it puts it on, and the herd chases that goat
//    m  mud (half speed for everyone)      X  victory jar, chariot wheel or plain column (they take turns; they block everyone)
//    I  prize jar, ribbon box or winner's step (they take turns): lean on it and it slides one tile
//    F  flag rope (you hop it, goats can't)
//    E  where Nike starts (she flies over the hedges and lands nowhere for long)
//    M  where Zeus's chariot starts (it laps the big track; every goat within its ring faints as it thunders past)
//  lap: the chariot's track, square by square [column, row], from the square nearest M. AI assumption of this build: the
//   biggest loop of open path near M (found by a search over each map: 30, 32 and 34 squares). The design gives "a lap takes
//   about 20 s, 22 s, 26 s", but no loop on these maps is that long, so at the design's speeds a lap here takes about 10, 9
//   and 8.5 seconds. If a map changes, redo its lap; a lap that no longer fits the map makes the chariot run up and down
//   its row instead.
//  time: the level clock, seconds.   warm, race: seconds each half lasts.   chariot: speed (squares a second, warm-up pace).
// ============================================================
window.LEVELS = [
  {
    name: "The practice track", difficulty: "Easy",
    warm: 35, race: 25, time: 150, chariot: { speed: 3 },
    map: [
      "##############################################",
      "####....#.w..g#...F...g.........#....#.....g.#",
      "#PP.@.X####.####.##I.##.####.##.#.##.#.I##..##",
      "#PP.L...#g........#......#M...........X......#",
      "######..#.I#.###.###I.##.##.##I.#.##.###.###.#",
      "####.........S#..E....X.....g..S#mmm.......g.#",
      "##############################################"
    ],
    lap: [[27,3],[28,3],[29,3],[30,3],[31,3],[31,2],[31,1],[30,1],[29,1],[28,1],[27,1],[26,1],[25,1],[24,1],[23,1],[22,1],[21,1],[20,1],[20,2],[20,3],[21,3],[22,3],[23,3],[24,3],[24,4],[24,5],[25,5],[26,5],[27,5],[27,4]]
  },
  {
    name: "The stadium", difficulty: "Medium",
    warm: 35, race: 25, time: 180, chariot: { speed: 3.5 },
    map: [
      "####################################################################",
      "####.......#..g.#..w.........#...F...g...#..........#g..#....#....g#",
      "#PP.@..###.#.##.#.###.##.###.##.###.##.####I.#.##X#####.#.#I.#.##.##",
      "#PP.L..#.......S..X..E.......#...S...#....M..#.mmm..mmm......#X....#",
      "######.#.I##.##.##.##.##.##.##I.##.#####.#.####.###.##.##.##.###.#.#",
      "####.......g....#.....#......g..X#.....g.#.......S......#.........g#",
      "####################################################################"
    ],
    lap: [[42,3],[43,3],[44,3],[44,2],[44,1],[45,1],[46,1],[46,2],[46,3],[47,3],[48,3],[49,3],[50,3],[51,3],[52,3],[53,3],[54,3],[54,4],[54,5],[53,5],[52,5],[51,5],[50,5],[49,5],[48,5],[47,5],[46,5],[45,5],[44,5],[43,5],[42,5],[42,4]]
  },
  {
    name: "The great games", difficulty: "Hard",
    warm: 35, race: 25, time: 210, chariot: { speed: 4 },
    map: [
      "####################################################################################",
      "####..g.#........g#....w..........#..g.......#.g.#............#.g....#....#....g...#",
      "#PP.@..###.##I.##.#.###.##.##.###.#.###.###.##I.##.##.###.##.###.##.####.##I.####..#",
      "#PP.L...#.............mmm#.....X............X#.....mmm#.M.....F..X........#...#....#",
      "######..#.##.##..###.###.#.##.##.####.#.###.###.##.##.##.##.####.##.##.##.#X###.##.#",
      "####.........#..S.#X....g...E.F..S....#...g...S...........#g......S..#.........g...#",
      "####################################################################################"
    ],
    lap: [[56,3],[57,3],[58,3],[59,3],[60,3],[60,2],[60,1],[59,1],[58,1],[57,1],[56,1],[55,1],[54,1],[53,1],[52,1],[51,1],[50,1],[50,2],[50,3],[49,3],[48,3],[47,3],[47,4],[47,5],[48,5],[49,5],[50,5],[51,5],[52,5],[53,5],[54,5],[55,5],[56,5],[56,4]]
  }
];
//  Numbers (design page E, "The numbers", all AI assumptions): clock 2:30, 3:00, 3:30; 46, 68 and 84 squares long; 6, 8 and
//  10 goats; 2, 3 and 4 shrines; 5, 4 and 3 walls you can push; 35 s warm-up, then 25 s race, round and round; the chariot's
//  ring 1.6 squares; the chariot 3, 3.5 and 4 squares a second. The rest of Nike's numbers are in god.js, at the top.

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  The design (AI assumptions): what they smell is a picnic basket in the stands; these are Alpine goats. Kelly has drawn no
//  Nike goat yet, so her original Persephone goat stands in (Kelly, Dec 28: "Just use my placeholder goat... anywhere where
//  I haven't defined a god specific goat.").
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Alpines" },
  food: { name: "a picnic basket", icon: "basket" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices:
//   - characters talk on the top hedge row, the storyteller on the bottom one, never over the path or under your thumb;
//   - one voice at a time, two short lines at most; each line plays once a game; lines leave by themselves, a tap finishes one;
//   - Nike: "Quick and loud, like a sports announcer. A drum tap on each word."
//   - the chariot: "Hooves first, then the word."
//   - the goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - the storyteller: "Even and plain, with no sound and no face."
//  AI assumptions (the design's): the sounds, the paces and every line except Kelly's premise.
//  Faces: [picture, left, top, width, height], the crop as parts of the picture (0 to 1), cut while the game runs. Nike and
//  the chariot are the design's rough sketches until Kelly draws them.
//  Pace (seconds): word = between words; gap = the beat before the second line; think = the goats' long think.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    nike: { row: "top", bg: "#fde7b0", line: "#8a5a00", faceBg: "#fde7b0", pace: { word: 0.12, gap: 0.4 }, sound: "drum",
      faces: { cheer: ["art/clean/nike.png", 0.32, 0.0, 0.32, 0.3] } },
    chariot: { row: "top", bg: "#f6d2c4", line: "#a33a12", faceBg: "#f6d2c4", pace: { word: 0.24, gap: 0.5 }, sound: "hooves",
      faces: { horse: ["art/clean/chariot.png", 0.68, 0.0, 0.32, 0.45] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/goats/goat-stand.png", 0.5, 0.02, 0.5, 0.5] } }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... a PRIZE?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are Alpines.", "They have already started."], when: "the gate loses" },
    hello: { who: "nike", face: "cheer", text: ["On your marks!"], when: "the view runs ahead and meets Nike" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "nike", face: "cheer", text: ["Yes! Faster!", "No, wait. The goats."], when: "the first time you run" },
    shrine: { who: "goat", face: "blank", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    crown: { who: "nike", face: "cheer", text: ["We have a leader!"], when: "the first time: crown a goat" },
    cloppity: { who: "chariot", face: "horse", text: ["CLOPPITY CLOPPITY MOVE!"], when: "THE ONE STOP: you meet the chariot (the game waits)" },
    behind: { who: "storyteller", text: ["Goats faint when it goes by.", "Cross behind it."], when: "right after, in the same stop" },
    getset: { who: "nike", face: "cheer", text: ["Get set... GO!"], when: "race comes for the first time (the view slides to her)" },
    racego: { who: "storyteller", text: ["Race! Everybody runs."], when: "race is everywhere" },
    win: { who: "goat", face: "blank", text: ["Did I win?"], when: "near the far end, with a goat following you" },
    breathe: { who: "nike", face: "cheer", text: ["Breathe.", "Then again."], when: "the first time race ends" },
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
