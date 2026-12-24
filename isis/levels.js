// ============================================================
//  ISIS  —  Egyptian pack, placeholder level on the shared engine (../ph/engine.js).
//  Three mazes made for Isis: the papyrus marshes of the Nile, where she hid baby Horus in a nest no one could find.
//    #  hedge (maze kit)   .  sand path (marsh land)   s  marsh water (stagnant; slow ground)   m  mud (slow ground)
//    P  pen, 2 x 2, gate on the right   @  shepherd start   g  goat   G  Isis   k  where her kite (bird form) waits
//    n  the hidden marsh nest   c  one of Set's scorpions
//
//  AI assumption (spec, Figma "Egyptian" pack): "Her wings shelter and heal: once per level she revives a fainted goat...
//  Nile papyrus marshes with a hidden nest. Goats regain courage under her wings. Follows her kite (bird) form to the nest.
//  Set's scorpions and his storms hunting the marsh. Find the hidden marsh nest and pen the goats." In this engine a
//  fainted goat gets up again by itself, so her once-a-level healing brings back the first goat that is lost (AI
//  assumption), and fainted goats under her wings get up at once. How the kite leads, how near the nest shows, and every
//  number below are AI assumptions too.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//    #  hedge (Kelly's hedge art, toned to the land: AI assumption)   X  obstacle: a PLACEHOLDER labeled papyrus
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen;
//       AI assumption: while the pen still waits for its clear rule, the shrine only calms them)   s, m  slow ground
//  AI assumption: each maze is generated from a seed (/home/user/egy/isis.py), then checked by phcheck.js and kitcheck.js.
// ============================================================
window.GOD = {
  id: "isis", name: "Isis", realm: "the papyrus marshes of the Nile",
  blurb: "Isis, great goddess of magic and healing, gathered Osiris back together and hid baby Horus in the papyrus marshes.",
  rule: "AI assumption (spec): follow her kite to the hidden marsh nest, then pen your goats.",
  goalText: "The pen opens once you find the hidden nest.",
  search: "A placeholder test level from a browser game about a shepherd herding fainting goats through the realms of gods. Isis's papyrus marshes on the Nile: follow her kite to the hidden nest to open the pen; goats take courage under her wings and she heals one lost goat a level; Set's scorpions and storms hunt the marsh. Placeholder shapes, easy, medium and hard maps.",
  rules: [
    { src: "AI assumption", text: "Her kite (Isis in bird form) waits near the start. Walk up to it and it flies a few tiles on toward the hidden nest, then waits for you again." },
    { src: "AI assumption", text: "The nest is hidden in the papyrus: you see it only from 2 tiles away, or once the kite reaches it. Step on it and the pen opens." },
    { src: "AI assumption", text: "Under her wings goats take courage: goats near Isis calm down, and a fainted goat near her gets up at once." },
    { src: "AI assumption", text: "Once a level her wings heal: the first goat you lose comes back to life at her side." },
    { src: "AI assumption", text: "Set's scorpions hunt the marsh and take goats inside their red ring; walk straight at one to drive it back. Now and then Set's storm blows across the marsh and pushes everyone." },
    { src: "AI assumption", text: "Ground from the shared terrain pack: sand paths, marsh water and mud as the slow ground. 6, 8 and 10 goats; 3, 3½ and 4 minutes." }
  ],
  land: "marsh", obstLabel: "papyrus",
  look: { wall: "#5a7a3a", mini: "#d8c890", god: "#3a6ad0", godFill: "#e6ecff", bg: "#1f2c1a" },
  legend: {
    k: { tile: "floor" }, n: { tile: "floor" }, c: { tile: "floor", mob: "scorpion" }
  },
  // AI assumption: Isis walks the marsh; under her wings goats calm down
  god: { label: "Isis", speed: 0.4, range: 4, aura: { radius: 2.2, fear: -35 }, mark: "wings" },
  // AI assumption: the kite flies `hop` tiles on along the way to the nest each time you come within `near` tiles
  kite: { near: 2.2, hop: 4, speed: 3.2 },
  nest: { show: 2, find: .8 },
  mobs: {
    scorpion: { role: "chaser", label: "scorpion", shape: "tri", fill: "#8a3a1a", color: "#8a3a1a", speed: 1.1, sight: 4, post: 5, strike: 0.85, scare: 1.8, fright: 18, shoo: 1.1, rest: 7, eatSay: "was stung by one of Set's scorpions" }
  },
  penText: "It opens once you find the hidden marsh nest (AI assumption, from the spec).", penSrc: "AI assumption",
  penOpenSay: "You found the hidden nest. The pen is open: bring your goats home.",
  intro: [
    { focus: "god", title: "Isis", src: "AI assumption (spec)", text: "Goddess of magic and healing. Under her wings goats calm down, and once a level she brings back the first goat you lose." },
    { focus: "kite", title: "Her kite", src: "AI assumption (spec)", text: "Isis in bird form. Walk up to the kite and it flies on toward the hidden nest. Follow it." },
    { focus: "mob:scorpion", title: "Set's scorpions", src: "AI assumption (spec)", text: "They hunt the marsh and take goats inside their red ring. Walk straight at one to drive it back. Set's storms blow through now and then." }
  ]
};
// AI assumption: Set's storm blows across the marsh for 5 seconds, every 34 or so seconds
const STORMS = (first, every, force) => [{ type: "wind", name: "Set's storm", first, every, dur: 5, force, label: "Set's storm", say: "Set's storm blows across the marsh!" }];
window.LEVELS = [
  {
    name: "Papyrus shallows", difficulty: "Easy", time: 180,
    events: STORMS(30, 36, .7),
    map: [
      "###################",
      "#@.k......#...X...#",
      "#########.#.#.#.#.#",
      "#.......F.X.#.#c#.#",
      "#.###.###.###.#.#.#",
      "#.#.X....G#.ssX...#",
      "###.###.#.#.###.#g#",
      "#PP..g#.#.#..gss#m#",
      "#PP.#.#.#.#######m#",
      "###.#...#.#.......#",
      "#...#.#c#.#.#####g#",
      "#g#...#.....#ngS..#",
      "###################"
    ]
  },
  {
    name: "Chemmis, the floating isle", difficulty: "Medium", time: 210,
    events: STORMS(26, 34, .85),
    map: [
      "#######################",
      "#sgmmm.S....g....g#PP.#",
      "#s#######.#########PP.#",
      "#.......X.........X##.#",
      "#######.#c###########g#",
      "#.....#.#.X..sss..g.F.#",
      "#c#####.#.###.###.#.#.#",
      "#..........GX.....#.#.#",
      "#####.#.###.###.#g#.#.#",
      "#.....#...#.....#.#...#",
      "#k#####.#.#.#####.#g#.#",
      "#.....#.#c......S.#n#.#",
      "#.###.#.#############.#",
      "#@..#................g#",
      "#######################"
    ]
  },
  {
    name: "The deep papyrus", difficulty: "Hard", time: 240,
    mobs: { scorpion: { speed: 1.2 } },
    events: STORMS(24, 32, 1.0),
    map: [
      "###########################",
      "#...#...#...mmm..c........#",
      "###.#.#.#.###########.###.#",
      "#.#...#X#.#.......ss#.#...#",
      "#c#.#.###.#.#.#####.#.#.###",
      "#.#.#..G....#.X...#...#..g#",
      "#.#.#.#.###.#k#.###.#.###.#",
      "#.#.F.#...#.#.#.....#.#...#",
      "#.#.#.#.#.#.#.#.#.###.#g###",
      "#.#.#...#sss#@#.#.#c..#.#.#",
      "#.#.#.#######.#.#.#.###.#.#",
      "#...#.X.......#...#.....#g#",
      "#####.#.#.#########.###.#.#",
      "#PP.#.#.#.#.S...g.#.......#",
      "#PP.#.#.###.#####.#.#c#####",
      "###.....#.g.X...#...#.....#",
      "#n#######.###.###.#######.#",
      "#..g...Sg...g.....g......g#",
      "###########################"
    ]
  }
];
