// ============================================================
//  HERA  —  Greek pack, low-fidelity level on the shared engine (../ph/engine.js): shapes and names stand in for the art
//  (Kelly is drawing it). Hera is she/her.
//    #  hedge (maze kit)   .  garden path   m  mud (slow ground)   X  obstacle: a PLACEHOLDER labeled column
//    A  Hera's golden apple tree (a PLACEHOLDER tree; it blocks the way like a hedge)
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen;
//       AI assumption: in Hera's realm only gold goats dare, see below)   I  pushable wall (Kelly's rule, the shared symbol)
//    P  pen, 2 x 2, gate on the right: Hera's peacock stands at its mouth   @  shepherd start   g  Boer goat   G  Hera
//  Kelly's words (Dec 27 call; may be misheard):
//   - "add Hera in low fidelity and... build in the rule type that we're doing too... I want to see if the kid plays it in
//     low fidelity versus high fidelity" (the story treatment: window.STORY below, run by ../ph/engine.js).
//   - "The first level was built around Hera... the goats wanted to get out and eat her apples, and she was pissed. They were
//     eating your apples, but the apples also like had effects on the goats".
//   - One Argus peacock ("Yeah"): a single creature that is both Argus and the peacock, covered in eyes, always watching.
//   - Her "Yes": feeding a goat an apple turns it gold and brave, and a gold goat can walk past the Argus peacock; the peacock
//     stands at the pen's mouth; the gold wears off after a while.
//   - "I made it have a power up where it screams and produces a giant eye, and then that eye should make your goats be afraid.
//     So I'm making Boer goats this level. Not all the goats faint."
//  Myth note: in Ovid, Hera sets the hundred eyes of dead Argus on her peacock's tail. The golden apples were Hera's wedding
//  gift and grew in the garden of the Hesperides. Game text says "Hera's peacock, with the hundred eyes of Argus on its tail".
//  AI assumption: each maze is generated from a seed (/home/user/hera/tools/gen.py), pushable walls placed by placeI.js, then
//  checked by phcheck.js, kitcheck.js, phsim.js and the push fuzz. Every number below is an AI assumption.
// ============================================================
window.GOD = {
  id: "hera", name: "Hera", realm: "Hera's golden orchard",
  blurb: "Hera, queen of the gods. Her golden apples were a wedding gift, and your Boer goats can't keep away from them. Her peacock, with the hundred eyes of Argus on its tail, watches the pen.",
  rule: "Kelly's rule: a goat that eats one of Hera's golden apples turns gold and brave, and only a gold goat walks past the peacock at the pen. The gold wears off. The peacock screams and a giant eye opens that frightens your goats. Boer goats don't faint.",
  goalText: "Lead your goats past Hera's golden apple trees so they turn gold, then bring them in past the peacock before the gold wears off.",
  search: "A low-fidelity test level from a browser game about a shepherd herding goats through the realms of gods. Hera's golden orchard: Boer goats that don't faint shove out of the pen after Hera's golden apples; a goat that eats an apple turns gold and brave for a while, and only gold goats walk past Hera's peacock, with the hundred eyes of Argus on its tail, which guards the pen. The peacock screams and a giant eye opens that scares plain goats away. Shapes stand in for the art; easy, medium and hard maps.",
  rules: [
    { src: "Kelly's rule", text: "Hera is she/her. The goats got out to eat her golden apples, and she is cross about it. The apples change the goats." },
    { src: "Kelly's rule", text: "A goat that eats a golden apple turns gold and brave. A gold goat can walk past the peacock; a plain goat won't. The gold wears off after a while." },
    { src: "Kelly's rule", text: "One peacock, Hera's, with the hundred eyes of Argus on its tail, always watching. It stands at the pen's mouth, so there is no way into the pen that misses it." },
    { src: "Kelly's rule", text: "The peacock's power-up: it screams and a giant eye appears, and the eye makes your goats afraid. These are Boer goats: they don't faint." },
    { src: "AI assumption", text: "How a goat is fed: lead it past a golden apple tree (within about 1½ tiles) and it eats an apple. Each tree holds 3 apples, and one grows back every 6, 8 or 10 seconds (Easy, Medium, Hard). Only goats that follow you eat." },
    { src: "AI assumption", text: "How long the gold lasts: 40, 32 or 26 seconds. A gold goat blinks for its last 5 seconds." },
    { src: "AI assumption", text: "How close is too close: a plain goat that comes within 1.8 tiles of the peacock balks, drops out of your herd and runs a few tiles back. You can always walk past it yourself." },
    { src: "AI assumption", text: "The power-up: first at 15 seconds, then every 26, 22 or 18 seconds. The peacock screams, and 1.2 seconds later the giant eye opens over your herd for 2.5 seconds. Every plain goat within 3.5, 4 or 4.5 tiles of it runs off a few tiles away from it and is badly scared. Gold goats stand firm." },
    { src: "AI assumption", text: "Boer goats get scared (they freeze and can lose your trail) but never faint, and nothing here can kill them." },
    { src: "AI assumption", text: "In Hera's realm the shrines send only gold goats to the pen; plain goats are calmed there but stay." },
    { src: "AI assumption", text: "Hera walks her orchard and does nothing to your goats. Her lines are AI assumptions. Ground: the shared terrain pack's garden paths and mud. 6, 8 and 10 goats; 3, 3½ and 4 minutes." }
  ],
  land: "meadow", obstLabel: "column", ogGoats: "Boer goats",
  look: { wall: "#4e6a32", mini: "#e2d4a0", god: "#3a6ad0", godFill: "#eef2ff", bg: "#243018" },
  legend: { A: { tile: "wall", obst: true } },
  god: { label: "Hera", speed: .4, range: 4, mark: "queen of the gods" },
  gold: { secs: 32, blink: 5, eat: 1.5 },
  apples: { per: 3, regrow: 8 },
  peacock: { balk: 1.8, run: 3, first: 15, every: 22, scream: 1.2, open: 2.5, reach: 4, fear: 85 },
  noFaint: 99,   // Kelly's rule: Boer goats don't faint; AI assumption: their fear stops just short of a faint
  kitText: "Every maze has the same kit: hedges, walls with the push symbol that slide when you walk into them, columns and Hera's apple trees that block the way, a fence your goats can't cross (you can hop it), mud that slows everyone, and shrines.",
  kitSrc: "maze kit (AI assumption); pushable walls are Kelly's rule",
  penText: "Lead goats in through its gate. Kelly's rule: Hera's peacock stands at the gate, and only gold goats walk past it.", penSrc: "Kelly's rule",
  startSay: "Your Boer goats are loose in Hera's orchard. Feed them golden apples, then get them home past the peacock.",
  loseTitle: "The herd is still loose",
  intro: [
    { focus: "god", title: "Hera", src: "Kelly's rule; her lines are AI assumption", text: "Queen of the gods. Your goats ran off after her golden apples, and she is cross about it." },
    { focus: "tree", title: "Golden apples", src: "Kelly's rule (gold and brave, wears off); AI assumption (how)", text: "Lead a goat past an apple tree and it eats an apple and turns gold and brave for a while." },
    { focus: "peacock", title: "Hera's peacock", src: "Kelly's rule", text: "With the hundred eyes of Argus on its tail. It stands at the pen's mouth: only gold goats walk past it. It screams and a giant eye opens that scares plain goats away." }
  ]
};
window.LEVELS = [
  { name: "The golden orchard", difficulty: "Easy", time: 180, gold: { secs: 40 }, apples: { regrow: 6 }, peacock: { every: 26, reach: 3.5 }, map: [
      "###################",
      "#@..........A.....#",
      "#.###.#I#.I.###.#.#",
      "#........g#...g.#.#",
      "#.AI##XA#I#####I#.#",
      "#.....#.G.........#",
      "#m#.X.I.I.X#Ig#FX.#",
      "#.I.#...#.....#.I.#",
      "###.#.I##.###.#X#.#",
      "###.Im..g.#.......#",
      "#PP.####I.#.I#X.AI#",
      "#PP...g.....S.g...#",
      "###################"
    ] },
  { name: "The garden of the Hesperides", difficulty: "Medium", time: 210, gold: { secs: 32 }, apples: { regrow: 8 }, peacock: { every: 22, reach: 4 }, map: [
      "#######################",
      "#@..#.g...S...#.......#",
      "#A#.#.#IX.###.#.#.##X.#",
      "#.#.....#.#...#.#.#gI.#",
      "#.#I###.#.#.#I#.I.#.#.#",
      "#...S...#g#...#...#..m#",
      "#.#####.I.###m#.X.#.###",
      "#...g.....G.....#g....#",
      "#.AI#.#.X.####I###X.I.#",
      "#.X...#.#m.g........#.#",
      "#.I.#.#.####A.X###A##g#",
      "###.#.#.#.............#",
      "#PP.#.AgI.#I#F####I#X.#",
      "#PP.I.................#",
      "#######################"
    ] },
  { name: "The peacock's court", difficulty: "Hard", time: 240, gold: { secs: 26 }, apples: { regrow: 10 }, peacock: { every: 18, reach: 4.5 }, map: [
      "###########################",
      "#@#.........#...#.g.m.....#",
      "#.#.#.#A###.#.#.#.A####I#.#",
      "#...#.#...#.#.#.#.#.....#.#",
      "#.##X.I.#.#.I.X.#.#.#.#.#.#",
      "#.g...#.#.#.#m#...#.#.#.#.#",
      "#IA.#.#.#.#g#.##AI#.#FX.#.#",
      "#...#.....#.#.#...#.....#.#",
      "#.#.#.##X.#.#.#.###S#gI.#g#",
      "#.#.X...#...#.g.#...#.#...#",
      "#.#.###.##I.###G#.###.###.#",
      "#.....X.......#.....#.....#",
      "#mI##.#.#####.#.X##.I.##I##",
      "#.g...#.#.....#...#...#...#",
      "#.####AX#.X##.###.#.#.###.#",
      "###.....I.....S...#.#.g...#",
      "#PP.#I#.X#####A####.I.###.#",
      "#PP......g....g...........#",
      "###########################"
    ] }
];
// ============================================================
//  STORY (Dec 27) — Persephone's story treatment on the shared engine: the words of this level's opening and of the lines
//  you meet in play. ../ph/engine.js runs it only for levels that define window.STORY.
//  Kelly's premise for the whole game (her words): "Goats are dumb. The world is dangerous. Get them home."
//  Kelly: Hera's goats are Boer goats; the goats got out to eat Hera's apples. AI assumption: every other word here,
//  Hera's line, the one pause (the peacock, the first time you come near it) and the timings.
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Boer goats", line: "These are Boer goats. They don't faint, but they spook and run!" },
  food: { name: "golden apples", color: "#e8b830" },
  god: { name: "Hera", says: "My golden apples! You greedy goats! Now my peacock guards your pen, and nobody gets past all those eyes!" },
  lines: {
    smell: "Sniff, sniff... golden apples! The goats shove the gate open and run off after them!",
    goal: "Find your goats and lead them home to the pen!",
    god: "Hera, queen of the gods. She's still cross about her apples!",
    rock: "A marble column. Nobody gets past it.",
    tree: "Hera's golden apple tree! Lead your goats past it and each one eats an apple and turns gold.",
    gold: "Gold and brave! A gold goat walks right past the peacock. Hurry: the gold wears off.",
    wear: "The gold wore off. Lead that goat past another apple tree.",
    bare: "This tree is picked bare. Its apples grow back soon.",
    balk: "That goat won't walk past the peacock. Feed it a golden apple first!",
    scream: "SCREE! The peacock's giant eye! Plain goats run from it. Gold goats stand firm.",
    shrine: "A shrine. Gold goats that step on it with you go straight to the pen."
  },
  pause: {
    focus: "peacock", r: 3.5, title: "Hera's peacock!",
    text: "It has the hundred eyes of Argus on its tail, and it never stops watching. Plain goats won't walk past it. Feed a goat a golden apple and it turns gold and brave: gold goats walk right by.",
    icon: { shape: "circle", fill: "#2f6fb0", name: "peacock" }
  }
};
