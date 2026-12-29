// ============================================================
//  HERA'S PALACE (Dec 29). The three maps are Kelly's page "+Hera · Maze, initial hi-fi" in the Greece Figma file, square for square: the
//  same letters as /mnt/project-files (hera-final-maze-2-2026-12-29, maps.json). No rug (Kelly: "no rug"); her throne faces the doors.
//  One row of letters per maze row. Column, row, both counted from 0 at the top left.
//    #  palace wall            T  apple hedge (espalier)               .  palace floor        ,  orchard path      m  mud (slows everyone)
//    K  Hera's throne, 2 by 2  C  column (decor.flames says which burn)  V  vase on its pedestal (blocks until a goat smashes it)
//    Q  the peacock's perch    I  moving wall (hides carrots; a scared goat can smash it)      D  big doors, open
//    S  shrine, 2 by 2 (goats with you poof to the pen)                a  a golden apple on the ground
//    W  the spring, 2 by 2     F  railing (the shepherd hops it, goats can't)
//    P  the pen, 4 by 4 with its fence; the gate is on its left side, second row    @  the shepherd starts    g  a goat
//  decor: which picture each palace wall square shows, which columns burn, where the big doors stand (their top left square).
//  vases: which of Kelly's six each V is, in reading order (0 peacock, 1 apples, 2 crown, 3 Greek key, 4 lily, 5 feathers).
//  hera.at: where she strolls while she's calm; hera.patience: seconds goats can be in her house before she's had enough (HERA.PATIENCE in
//  game.js if a map has none). Every number is an AI assumption: her patience, the clocks (tuned with the autopilot; NOTES.md), the carrots under each wall.
// ============================================================
window.LEVELS = [
  {
    name: "Hera's palace", difficulty: "Easy", time: 210,
    hera: { at: [22, 3], range: 1, speed: .4 },
    treats: { open: [[37, 3]], hide: { "7,1": "treat2", "7,5": "treat2", "29,4": "treat2", "35,4": "treat2" }, regrow: 10 },
    vases: [0, 2, 4, 1, 3, 5],
    decor: { feather: [[0, 3], [6, 6], [18, 0]], crown: [[1, 0]], peacock: [[2, 0]], torch: [[3, 0], [3, 6], [9, 0], [9, 6], [15, 0], [15, 6]], appleNiche: [[6, 0]], rough: [[8, 0], [12, 6]], key: [[12, 0]], appleFrieze: [[18, 6]],
      flames: [[9, 2], [3, 5], [15, 5]], doors: [19, 1] },
    map: [
      "#####################TTTTTTTTTTTTTTTTTTTTTTTTT",
      "#......I............#,,a,,Ta,g,,aT,,,,Fa,,PPPP",
      "#KK..V.#.C.V.Q.V.C..D,,T,TTTT,T,,TaT,TTT,@PPPP",
      "#KK.g.....g.......g.D,,T,,,,,gTaWW,,,,,,,,PPPP",
      "#......#SS..........D,,a,T,TTIT,WW,I,SS,T,PPPP",
      "#..C.V.ISS.C.V.C.V..#,g,,T,,,,,,,,,,aSSmm,TTTT",
      "#####################TTTTTTTTTTTTTTTTTTTTTTTTT"
    ]
  },
  {
    name: "Hera's palace", difficulty: "Medium", time: 330,
    hera: { at: [29, 4], range: 1, speed: .4 },
    treats: { open: [[59, 3]], hide: { "19,1": "treat2", "45,2": "treat2", "37,4": "treat2", "54,4": "treat2", "9,5": "treat2" }, regrow: 10 },
    vases: [1, 3, 5, 0, 0, 2, 4, 1],
    decor: { feather: [[0, 3], [6, 6], [18, 0]], crown: [[1, 0]], peacock: [[2, 0], [24, 0]], torch: [[3, 0], [3, 6], [9, 0], [9, 6], [15, 0], [15, 6], [21, 0], [21, 6]], appleNiche: [[6, 0]], rough: [[8, 0], [12, 6], [20, 0]], key: [[9, 1], [12, 0], [19, 5], [24, 6]], appleFrieze: [[18, 6]],
      flames: [[6, 2], [25, 2], [12, 5]], doors: [26, 1] },
    map: [
      "############################TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "#........#.........I.......#,,a,T,,,,g,aT,,,,T,,,,Fa,,,aT,,g,,,,PPPP",
      "#KK.V.C..#..V.Q.V..#.C.V.C.D,,T,TTT,TT,,T,SS,I,TaTTTTT,TT,TTTT,@PPPP",
      "#KK..g.....g.....g.....g...D,aT,a,,,,,T,a,SS,,,,,T,,,,,,,,T,,,,,PPPP",
      "#........#.........#SS.....D,,,,TT,T,IT,T,,,aTT,,T,WW,IT,T,,,SS,PPPP",
      "#.V.C.V..I..C.V.C..#SS..V..#,g,,,,,Ta,,,,,g,,mmm,,,WWa,,,,,a,SS,TTTT",
      "############################TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ]
  },
  {
    name: "Hera's palace", difficulty: "Hard", time: 510,
    hera: { at: [37, 4], range: 1, speed: .4 },
    treats: { open: [[78, 4]], hide: { "10,1": "treat2", "55,2": "treat2", "52,4": "treat2", "64,4": "treat2", "10,5": "treat2", "21,5": "treat2" }, regrow: 10 },
    vases: [0, 2, 3, 5, 1, 3, 1, 4, 0, 2, 4],
    decor: { feather: [[0, 3], [6, 6], [18, 0], [30, 6]], crown: [[1, 0]], peacock: [[2, 0], [24, 0]], torch: [[3, 0], [3, 6], [9, 0], [9, 6], [15, 0], [15, 6], [21, 0], [21, 6], [27, 0], [27, 6], [33, 0], [33, 6]], appleNiche: [[6, 0]], rough: [[8, 0], [12, 6], [20, 0], [32, 0]], key: [[12, 0], [21, 1], [24, 6]], appleFrieze: [[18, 6], [30, 0]],
      flames: [[6, 2], [16, 2], [32, 2], [8, 5], [18, 5], [30, 5]], doors: [34, 1] },
    map: [
      "####################################TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "#.........I..........#.............#,,,aT,,,g,,T,,,a,T,,,,Fa,,,,T,a,g,,,,,,T,a,,PPPP",
      "#KK.V.C.V.#.C.V.C.V..#..C.V.Q.V.C..D,aT,TTTT,T,T,TT,,T,I,T,TTTT,T,TTT,TaTTTT,T,@PPPP",
      "#KK....g.......g...g.....g.....g...D,,T,,,,,,T,,,SS,,a,,,T,,,,,,T,,,,,,WW,a,,,,,PPPP",
      "#.........#SS........#.............D,,,,TT,T,T,TaSS,IT,,,a,TSS,,I,,,T,,WW,T,SS,,PPPP",
      "#...C.V.C.ISS.C.V.C..I..V.C.V.C.V..#,g,,,,a,,a,,,,,,,g,ammm,SSa,,,g,a,,,,,,,SS,,TTTT",
      "####################################TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
    ]
  }
];

// ============================================================
//  TREATS (the shared rules, ../terrain/treats.js): one carrot wins one goat, for good. AI assumptions: two carrots under each moving
//  wall (a goat that smashes the wall shows them too), and one near your start that grows back when you have none left and see none, so
//  nobody gets stuck. A goat you turn back from gold is won: it costs no carrot. No power-ups here: the jug is its own thing.
// ============================================================
window.TREATS = { name: "carrot", drawn: true, art: "art/items/carrot.png", scent: "#e8862a", powers: {} };

// ============================================================
//  SPEECH. The shared rules (word by word, one voice at a time, characters on the top row and the storyteller on the bottom row, each
//  line once a game, a tap finishes one) are Persephone's. Every word here is an AI assumption except Kelly's premise.
//  Faces are [Kelly's drawing, left, top, width, height], cut while the game runs.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#fdf3d3", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    hera: { row: "top", bg: "#d8ecf6", line: "#1f4f8a", faceBg: "#d8ecf6", pace: { word: 0.17, gap: 0.6 }, sound: "queen",
      faces: { plain: ["art/hera/stand.png", 0.2, 0.01, 0.66, 0.36], cross: ["art/hera/jealous-1.png", 0.33, 0.02, 0.36, 0.36], gild: ["art/hera/jealous-4.png", 0.33, 0.06, 0.4, 0.4], rage: ["art/hera/jealous-3.png", 0.29, 0.08, 0.42, 0.42] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#f0dcc4", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/goats/stand.png", 0.36, 0, 0.64, 0.54], scared: ["art/goats/startled.png", 0.3, 0, 0.7, 0.6] } }
  },
  lines: {
    // the opening (it plays by itself; the order is in window.INTRO below)
    introLand: { who: "storyteller", text: ["High on Mount Olympus,", "Hera keeps a perfect house."], when: "the whole map slides by" },
    introGod: { who: "hera", face: "plain", text: ["My apples. My vases.", "Nobody touches them."], when: "the view comes to her" },
    introWalk: { who: "storyteller", text: ["Then your goats wandered in.", "They didn't wipe their feet."], when: "goats walk in through her big doors" },
    introWarn: { who: "hera", face: "cross", text: ["Goats? In MY house?", "Out! OUT!"], when: "why she's mad: they're in her house; the flames flicker green" },
    introRage: { who: "storyteller", text: ["Scared goats run through things."], when: "power-up one, her jealous rage: the flames go tall, the goats bolt and break her vases" },
    introGild: { who: "hera", face: "gild", text: ["You broke my vases!", "Now you're ALL gold!"], when: "power-up two: the gold sweeps through her house" },
    introGold: { who: "storyteller", text: ["Only water from her spring", "turns them back."], when: "the view stops on a golden statue" },
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the view comes back to you (Kelly's words)" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Walls that", "move hide carrots."], when: "you take over" },
    snub: { who: "goat", face: "blank", text: ["No carrot?", "Then no goat."], when: "the first time you reach a goat with no carrot" },
    home: { who: "goat", face: "blank", text: ["Home! No vases here.", "Boring. Good."], when: "the first goat you walk into the pen" },
    shrine: { who: "goat", face: "scared", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    curse: { who: "hera", face: "cross", text: ["You broke my things.", "Now you ARE my things."], when: "THE ONE STOP: the first golden statue you come near (the game waits)" },
    rule: { who: "storyteller", text: ["Goats in her house make her mad.", "Splash the gold ones with spring water."], when: "right after her line, in the same stop" },
    gold: { who: "storyteller", text: ["Solid gold.", "Fetch water from the spring."], when: "the first goat you see turn to gold" },
    notice: { who: "hera", face: "cross", text: ["Do I hear a goat?", "In MY house?"], when: "a goat is in her house: she starts to get mad" },
    smash: { who: "storyteller", text: ["Walls that move can break too."], when: "a goat smashes a moving wall" },
    fill: { who: "storyteller", text: ["The jug is full.", "Splash a golden goat."], when: "the first time you fill the jug" },
    cured: { who: "goat", face: "blank", text: ["I was so shiny.", "What did I miss?"], when: "the first goat you turn back" },
    beaten: { who: "hera", face: "plain", text: ["Hmm. I could have sworn", "I smelled goat."], when: "you got them all out in time" },
    scream: { who: "storyteller", text: ["Her peacock scares goats near him.", "Slip past between his screams."], when: "the peacock's first scream that scares a goat" },
    run: { who: "goat", face: "scared", text: ["Too fast! TOO FAST!"], when: "you ran and a goat bolted" },
    // what's still needed (the shared prompts); {out} and {gold} are numbers in words
    find: { who: "storyteller", text: ["{Out} [goat is|goats are] still out there.", "Follow the arrow."], when: "you've wandered a while with goats still out" },
    carrot: { who: "storyteller", text: ["No carrots, no goats.", "Look where the arrow points."], when: "you've wandered a while with an empty bag" },
    water: { who: "storyteller", text: ["{Gold} [goat is|goats are] still gold.", "Fill the jug at her spring."], when: "only statues are left and the jug is empty" },
    splash: { who: "storyteller", text: ["Splash the golden goat."], when: "the jug is full and you're far from a statue" },
    home2: { who: "storyteller", text: ["Bring them home to the pen."], when: "every goat left is with you" },
    end: { who: "storyteller", text: ["Goats are still dumb.", "But they're home."], when: "the end card, when every goat is home" }
  }
};

// ============================================================
//  THE OPENING. Kelly: "when the goats go in Hera's house, she gets mad and does the jealous rage flame thing, and then it scares them."
//  Then (Dec 29, 6:17 PM): "it scares then they break the vases then she powers up again to turn them all to gold".
//  The level opens that way (AI assumption, told her). It plays by itself; only the "Skip intro" button (or holding Enter) gets past it,
//  and the level then starts just as if you had watched. AI assumptions: every word but the premise, the order, the times, and that a
//  replay on the same visit starts where the goats walk in.
//    see: "map" slides along the whole map, "god" on Hera, "doors", "run" along the room, "wave" on Hera and then along with the gold, "gold" on a statue, "hero" on you    act: "walk", "warn", "rage", "gild"
// ============================================================
window.INTRO = {
  beats: [
    { id: "land", see: "map", line: "introLand", wait: .4, title: ["Mount Olympus", "Hera's palace, in Greece"] },
    { id: "god", see: "god", secs: 2.4, title: ["Hera", "queen of the gods"] },
    { id: "mine", see: "god", line: "introGod", wait: .1 },
    { id: "walk", see: "doors", line: "introWalk", wait: .5, act: "walk", secs: 5.2 },
    { id: "warn", see: "god", line: "introWarn", wait: .3, act: "warn", secs: 2.8 },
    { id: "rage", see: "run", line: "introRage", wait: .6, act: "rage", secs: 5.4 },
    { id: "gild", see: "wave", line: "introGild", wait: .1, act: "gild", secs: 4 },
    { id: "gold", see: "gold", line: "introGold", wait: .2 },
    { id: "home", see: "hero", line: "premise", wait: .3 }
  ],
  replay: "walk"
};

// ============================================================
//  THE ENDING: Persephone's (back to the pen, the goats counted, then the card), with Hera's words. AI assumptions.
// ============================================================
window.ENDING = { count: "{N} of {goal} goats.", none: "none of {goal} goats.", good: "Good job!", more: "Even better!", bad: "Better luck next time.", line: "end", button: "Keep going",
  time: "The clock ran out.", gold: "Hera kept {n} as [a golden statue|golden statues].", out: "{N} [is|are] still out there." };

// ============================================================
//  HOOKS FOR THE APPS (the same as Persephone's and Hades' final levels):
//   window.GNG.setStick(dx, dy), GNG.releaseStick(), GNG.showStick(on), GNG.tap(), GNG.skipIntro(), GNG.intro, GNG.ending, GNG.state
//   From a parent page: postMessage({ type: "gng-stick", dx, dy }), { type: "gng-stick-release" }, { type: "gng-show-stick", on },
//   { type: "gng-tap" }, { type: "gng-skip-intro" }.   ?stick=off hides the on-screen stick.
// ============================================================
