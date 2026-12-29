// ============================================================
//  HADES, THE FINAL LEVEL (Dec 29). Kelly's final mazes from the Greece Figma file, page "Hades · Maze, final hifi" (frame 126:136),
//  square for square (the same letters as the lo-fi page and /mnt/project-files/hades-final-maze-2026-12-29/maps.json).
//  Kelly (Dec 29, 2:59 PM): "I updated Cerberus so you can see what happens when he wakes up. If you can add all that to the Hades
//   level, and build that one out for me to play and test."
//  EASY is built and checked. MEDIUM and HARD wait in window.LEVELS_TODO below: their maps and wall pieces are copied from the
//   hifi page too, but nothing in them is tuned or played yet (NOTES.md says what's left).
//
//  One row of letters per maze row. Column, row, both counted from 0 at the top left.
//    #  palace wall            T  hedge (dogwood red; teal leaves inside Persephone's circle)
//    .  palace floor           ,  ground outside (purple ash)          ~  mud (slows everyone)
//    P  the pen, 4 by 4 with its fence; the gate is on its left side, second row
//    F  fence (the shepherd hops it, goats can't)                       S  shrine, 2 by 2 (goats with you poof to the pen)
//    K  throne, 2 by 2          C  plant column (wilted; in flower inside her circle)
//    B  flame column (out at the start; Hades' power lights it)         I  movable wall (hides carrots)
//    L  lake of souls (blocks everyone, like a pond: AI assumption)     D  big doors, open (you walk through)
//    H  Hades                   M  Cerberus                            h  the honey cake
//    @  the shepherd starts     g  a goat
//  decor: the pieces in the palace walls on the hifi page: wall torches (lamp), pomegranate niches (niche), Cerberus carvings
//   (carving), and where the big doors stand (doors: the square one left of the doorway, top row of the doors).
//  persephone.at: where she appears with Hades; he goes back to H. Both from the hifi page's "With Persephone" map.
//  Numbers marked AI below are AI assumptions; alone 35 s and together 25 s are version 2's.
// ============================================================
window.LEVELS = [
  {
    name: "Hades' palace", difficulty: "Easy",
    alone: 35, together: 25,
    time: 90,                                          // AI: the level clock, tuned so a clean run leaves about half a minute (NOTES.md)
    hades: { speed: 0.5, range: 3 },                   // AI: he paces near his throne
    persephone: { at: [19, 3], radius: 4.3, speed: 0.75, range: 7 },   // radius from the hifi page (AI); speed and range AI
    cerberus: { radius: 1.6, speed: 1.6, range: 3, roam: 6, reach: 12, scatter: 3.5, sleep: 30 },   // AI: ring, pace (you walk at 3), den stroll, how far from his start his den may be, how far he goes for a goat, scatter time, nap
    treats: { hide: { "9,5": "treat3", "34,2": "treat3" } },   // the hifi page's carrots; three under each wall (AI)
    decor: { lamp: [[2, 0], [7, 0]], niche: [[12, 0], [17, 0]], carving: [[20, 1], [20, 5], [9, 2], [9, 4]], doors: [19, 1] },
    map: [
      "#####################TTTTTTTTTTTTTTTTTTTTTTTTT",
      "#..BKKB..#.......g..#,g,,,,,,T,,g,,,,,,,,,PPPP",
      "#...KK...#.C..LL..C.D,,,,,,,,T,TT,I,T,,,,@PPPP",
      "#....H........SS....D,,,,M,,,,,,,T,,,,L,,,PPPP",
      "#..C..C..#.C..SS..C.D,,,,,,,,T,SSTT,,LL,,,PPPP",
      "#.h....g.I..........#,,g,,,,,T,SSF,,~~g,,,TTTT",
      "#####################TTTTTTTTTTTTTTTTTTTTTTTTT"
    ]
  }
];

// ============================================================
//  MEDIUM AND HARD, waiting for the next worker (not on the menu yet). Maps and decor are the hifi page's; the numbers are copied from
//  Easy or from maps.json (clocks 3:30 and 4:30 there) and are NOT tuned. To add one: move it into LEVELS, add its button in index.html,
//  then play and tune it (NOTES.md). Medium's waiting room for new souls is only a plan: build the rooms as the maps show them now.
// ============================================================
window.LEVELS_TODO = [
  {
    name: "Hades' palace", difficulty: "Medium",
    alone: 35, together: 25, time: 210,
    hades: { speed: 0.5, range: 3 },
    persephone: { at: [6, 3], radius: 4.3, speed: 0.75, range: 7 },
    cerberus: { radius: 1.6, speed: 1.8, range: 3, roam: 6, reach: 14, scatter: 3.5, sleep: 30 },
    treats: { hide: { "11,5": "treat3", "20,5": "treat3", "45,3": "treat3" } },
    decor: { lamp: [[13, 0], [18, 0]], niche: [[3, 0], [8, 0], [22, 0], [25, 0]], carving: [[27, 1], [27, 5], [11, 2], [11, 4], [20, 1], [20, 3]], doors: [26, 1] },
    map: [
      "############################TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "#...BKKB...#....g...#......#,,g,,,,,,,T,,,,,,,,LLLL,,,,,,g,,T,,,PPPP",
      "#....KK....#.C.LL.C...C..C.D,,,,,,,,,,T,TT,T,T,,,,L,T,TT,,T,T,,@PPPP",
      "#....H.........SS...#......D,,,,M,,,,,,,T,,,,I,,T,L,,g,,T,,,,,,,PPPP",
      "#...C..C...#.C.SS.C.#.C..C.D,,,,,,,,,,T,T,SS,T,,T,,,TT,,T,SS,T,,PPPP",
      "#.h......g.I........I...g..#,g,,,,,,,,,,,,SS,LLL,,~~,,g,F,SS,,,,TTTT",
      "############################TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ]
  },
  {
    name: "Hades' palace", difficulty: "Hard",
    alone: 35, together: 25, time: 270,
    hades: { speed: 0.5, range: 3 },
    persephone: { at: [60, 3], radius: 4.3, speed: 0.75, range: 7 },
    cerberus: { radius: 1.6, speed: 2, range: 3, roam: 6, reach: 16, scatter: 3.5, sleep: 30 },
    treats: { hide: { "13,5": "treat3", "24,5": "treat3", "56,4": "treat3", "77,5": "treat3" } },
    decor: { lamp: [[16, 0], [21, 0]], niche: [[4, 0], [9, 0], [27, 0], [32, 0]], carving: [[35, 1], [35, 5], [13, 2], [13, 4], [24, 1], [24, 3]], doors: [34, 1] },
    map: [
      "####################################TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "#....BKKB....#.....g....#..........#,,g,,,,,,,,T,,,T,,,,,T,,LLLL,,,,,,g,,,,,T,,,PPPP",
      "#.....KK.....#.C..LL..C...LLC..CLL.D,,,,,,,,,,,,,T,T,TT,,,T,,L,,T,,T,TT,,T,T,,,@PPPP",
      "#.....H...........SS....#..........D,,,,,M,,,,,T,T,,g,,T,,,,,L,,,,,,,,g,,T,,,,,,PPPP",
      "#....C..C....#.C..SS..C.#.LLC..CLL.D,,,,,,,,,,,T,TT,SS,TIT,,,L,,SS,T,,TT,TSS,T,,PPPP",
      "#.h........g.I..........I..F....g..#,g,g,,,~~~,,,,,,SS,,,F,,g,,,SS,T,,LLLLSS,I,,TTTT",
      "####################################TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ]
  }
];

// ============================================================
//  THE RULES (Kelly's, Dec 29, in her words where she gave them). Every switch an AI assumption is named here.
//  CERBERUS_WAKES_HAPPY (AI assumption, Kelly hasn't answered yet): when Cerberus wakes up after the honey cake (he opens an eye,
//   stretches, shakes, then sits happy with his tail wagging) he leaves the goats alone for the rest of the round. Set it to false and he
//   herds again when he wakes, and a new honey cake waits in Hades' palace where the first one was.
// ============================================================
window.RULES = { CERBERUS_WAKES_HAPPY: true };

// ============================================================
//  TREATS (the shared rules, ../terrain/treats.js): one carrot wins one goat, for good. Goats Cerberus brings back after his nap are won.
//  The carrot is the same one as in Persephone's level (Kelly's final pack, Hades: "The carrot is the same one as in Persephone's level").
//  No power-ups in his level: the honey cake is its own thing (Kelly: "that's what you need for the dog").
// ============================================================
window.TREATS = { name: "carrot", drawn: true, art: "art/items/carrot.png", scent: "#e8862a", powers: {} };

// ============================================================
//  SPEECH. The shared rules (word by word, one voice at a time, characters on the top row and the storyteller on the bottom row, each
//  line once a game, a tap finishes one) are Persephone's. Every word here is an AI assumption except Kelly's premise.
//  Faces are [Kelly's drawing, left, top, width, height], cut while the game runs.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#e3d6f2", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    hades: { row: "top", bg: "#dcd6ea", line: "#3b2b52", faceBg: "#dcd6ea", pace: { word: 0.22, gap: 0.7 }, sound: "deep",
      faces: { plain: ["art/hades/stand.png", 0.244, 0.123, 0.508, 0.273], sad: ["art/hades/heartbroken.png", 0.164, 0.23, 0.373, 0.25] } },
    persephone: { row: "top", bg: "#ddefc4", line: "#3e7a32", faceBg: "#ddefc4", pace: { word: 0.15, gap: 0.6 }, sound: "harp",
      faces: { glad: ["art/persephone/persephone.png", 0.228, 0.084, 0.532, 0.344] } },
    cerberus: { row: "top", bg: "#f7dcc0", line: "#7a3a12", faceBg: "#f7dcc0", pace: { word: 0.14, gap: 0.5 }, sound: "woof",
      faces: { plain: ["art/cerberus/sit.png", 0.31, 0.075, 0.381, 0.417] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#dff7f0", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/goats/bones-stand.png", 0.543, 0.083, 0.396, 0.367], scared: ["art/goats/bones-scared.png", 0.573, 0.133, 0.412, 0.367], rust: ["art/goats/rust-stand.png", 0.584, 0.167, 0.394, 0.367] } }
  },
  lines: {
    // the opening (it plays by itself; the order is in window.INTRO below)
    introLand: { who: "storyteller", text: ["Deep down in the underworld,", "every torch has gone out."], when: "the whole map slides by, dark" },
    introGod: { who: "hades", face: "plain", text: ["Who turned out the lights?"], when: "the view comes to him, in the dark" },
    introPower: { who: "storyteller", text: ["So Hades used his power.", "Every torch lit at once."], when: "his power pose; the torches light one by one (Kelly: Hades uses his power up to turn them on)" },
    introSad: { who: "hades", face: "sad", text: ["Persephone's up top again.", "Nothing grows without her."], when: "his heart breaks" },
    introGoats: { who: "storyteller", text: ["Your goats wandered down here.", "In his world, they're all bones."], when: "the view slides along the goats" },
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the view comes back to you (Kelly's words)" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Walls that", "move hide carrots."], when: "you take over" },
    snub: { who: "goat", face: "blank", text: ["No carrot?", "Then no goat."], when: "the first time you reach a goat with no carrot" },
    home: { who: "goat", face: "blank", text: ["Home! Do bones", "need dinner?"], when: "the first goat you walk into the pen" },
    shrine: { who: "goat", face: "scared", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    hear: { who: "cerberus", face: "plain", text: ["Woof? Woof woof?"], when: "you first come within 8 squares of him: you hear him before you see him" },
    woof: { who: "cerberus", face: "plain", text: ["WOOF! Walkies?"], when: "THE ONE STOP: the first time you meet him (the game waits)" },
    rule: { who: "storyteller", text: ["Cerberus herds loose goats away.", "Feed him the honey cake."], when: "right after his line, in the same stop" },
    herd: { who: "cerberus", face: "plain", text: ["Good goat. My goat."], when: "the first goat he takes" },
    nocake: { who: "storyteller", text: ["He barks at goats.", "Bring the cake, not the goats."], when: "his first bark" },
    cakeWhere: { who: "storyteller", text: ["His honey cake is in", "Hades' palace."], when: "the first time he has goats and you have no cake" },
    cake: { who: "hades", face: "plain", text: ["My honey cake! Fine.", "He always naps after."], when: "you pick it up" },
    nap: { who: "cerberus", face: "plain", text: ["Nom. Nom. Nom.", "Zzz."], when: "he eats it and falls asleep" },
    wake: { who: "cerberus", face: "plain", text: ["Best nap ever.", "Good goats! Go home!"], when: "he wakes up happy (RULES.CERBERUS_WAKES_HAPPY)" },
    wakeHerd: { who: "cerberus", face: "plain", text: ["WOOF! Who wants walkies?"], when: "he wakes up and herds again (RULES.CERBERUS_WAKES_HAPPY false)" },
    heartbreak: { who: "hades", face: "sad", text: ["Gone again.", "My poor heart."], when: "the first time she leaves (his heart breaks, then his teal smoke)" },
    fetch: { who: "hades", face: "sad", text: ["I can't stand it.", "I'm going to get her."], when: "the first time he goes to fetch her (then his teal smoke)" },
    back: { who: "persephone", face: "glad", text: ["I'm home, dear!", "Oh, look at the goats!"], when: "the first time he comes back with her" },
    bloom: { who: "storyteller", text: ["Near Persephone, things grow.", "Even bones grow fur."], when: "the first time a goat of yours turns in her circle" },
    // what's still needed (the shared prompts); {out} is a number in words
    find: { who: "storyteller", text: ["{Out} [goat is|goats are] still out there.", "Follow the arrow."], when: "you've wandered a while with goats still out" },
    fetchCake: { who: "storyteller", text: ["Cerberus has {held}. Get the", "honey cake from Hades' palace."], when: "every goat left is in his herd and you have no cake" },
    feed: { who: "storyteller", text: ["Now walk into Cerberus", "with the honey cake."], when: "you have the cake and he has goats" },
    home2: { who: "storyteller", text: ["Bring them home to the pen."], when: "every goat left is with you" },
    end: { who: "storyteller", text: ["Goats are still dumb.", "But they're home."], when: "the end card, when every goat is home" }
  }
};

// ============================================================
//  THE OPENING. Kelly: "I want the level to start in faded darkness with all the torches out, and then I want Hades to use his power up
//  to turn them on." The garden is dark too (AI assumption, the coordinator's pick, as on the hifi page). It plays by itself; only the
//  "Skip intro" button (or holding Enter) gets past it, as in Persephone's. Skipping it lights the torches at once.
//  AI assumptions: every word but the premise, the order, the times, that he lights them once and they stay lit, that a replay on the
//  same visit starts at the dark (it is short).
//    see: "map" slides along the whole map, "god" on Hades, "goats" along the goats, "hero" on you    act: "dark", "power", "sad"
// ============================================================
window.INTRO = {
  beats: [
    { id: "land", see: "map", line: "introLand", wait: .4, act: "dark", title: ["The Underworld", "Hades' palace, in Greece"] },
    { id: "god", see: "god", act: "dark", secs: 2.6, title: ["Hades", "king of the underworld"] },
    { id: "lights", see: "god", line: "introGod", wait: .1, act: "dark" },
    { id: "power", see: "god", line: "introPower", wait: .2, act: "power", secs: 4.2 },
    { id: "sad", see: "god", line: "introSad", wait: .2, act: "sad" },
    { id: "goats", see: "goats", line: "introGoats", wait: .3 },
    { id: "home", see: "hero", line: "premise", wait: .3 }
  ],
  replay: "land"
};

// ============================================================
//  THE ENDING: Persephone's (back to the pen, the goats counted, then the card), with Hades' words. AI assumptions.
// ============================================================
window.ENDING = { count: "{N} of {goal} goats.", none: "none of {goal} goats.", good: "Good job!", more: "Even better!", bad: "Better luck next time.", line: "end", button: "Keep going",
  time: "The clock ran out.", out: "{N} [is|are] still out there.", cerberus: "Cerberus has {n}. He thinks he did a great job." };

// ============================================================
//  HOOKS FOR THE APPS (the same as Persephone's final level):
//   window.GNG.setStick(dx, dy), GNG.releaseStick(), GNG.showStick(on), GNG.tap(), GNG.skipIntro(), GNG.intro, GNG.ending, GNG.state
//   From a parent page: postMessage({ type: "gng-stick", dx, dy }), { type: "gng-stick-release" }, { type: "gng-show-stick", on },
//   { type: "gng-tap" }, { type: "gng-skip-intro" }.   ?stick=off hides the on-screen stick.
// ============================================================
