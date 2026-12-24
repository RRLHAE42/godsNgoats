// ============================================================
//  ANUBIS  —  Egyptian pack, placeholder level on the shared engine (../ph/engine.js).
//  Three mazes made for Anubis: the necropolis, tomb corridors around the Hall of Two Truths, where the great scale stands.
//    #  hedge (maze kit)   .  sand path (desert land)   q  quicksand (slow ground)   P  pen, 2 x 2, gate on the right
//    @  shepherd start   g  goat   G  Anubis (in the Hall of Two Truths)   A  Ammit the devourer   j  jackal
//    f  a feather of Ma'at
//
//  AI assumption (spec, Figma "Egyptian" pack): "The weighing: three times a level a great scale appears and every goat is
//  weighed. Calm goats pass the weighing. Scared ones (fear over half) are claimed by Ammit unless the shepherd stands
//  beside them. Picks up Ma'at's feathers that lower goat fear. Ammit the devourer... Jackals patrol the tombs. Keep the
//  herd calm through three weighings and pen them." The countdown, the guard radius, that Anubis calms goats near him,
//  that Ammit keeps to the hall and every number below are AI assumptions too.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//    #  hedge (Kelly's hedge art, toned to the land: AI assumption)   X  obstacle: a PLACEHOLDER labeled tomb
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen;
//       AI assumption: while the pen still waits for its clear rule, the shrine only calms them)   q  quicksand (slow ground)
//  AI assumption: each maze is generated from a seed (/home/user/egy/anubis.py), then checked by phcheck.js and kitcheck.js.
//  The hall is an open room on purpose (L.glades).
// ============================================================
window.GOD = {
  id: "anubis", name: "Anubis", realm: "the necropolis and the Hall of Two Truths",
  blurb: "Anubis, the jackal god of embalming, guards the necropolis. In the Hall of Two Truths he weighs the heart against Ma'at's feather of truth.",
  rule: "AI assumption (spec): three times a level the great scale weighs every goat. Keep the herd calm through three weighings, then pen them.",
  goalText: "The pen opens after the third weighing.",
  search: "A placeholder test level from a browser game about a shepherd herding fainting goats through the realms of gods. Anubis's necropolis: sand paths and tombs around the Hall of Two Truths. Three times a level a great scale weighs every goat; scared goats are claimed by Ammit unless the shepherd stands beside them. Feathers of Ma'at calm the herd, jackals patrol the tombs. Placeholder shapes, easy, medium and hard maps. Like a top-down maze or herding arcade game.",
  rules: [
    { src: "AI assumption", text: "Three times a level the great scale appears in the Hall of Two Truths. It counts down 5 seconds, then every goat on the map is weighed." },
    { src: "AI assumption", text: "Calm goats pass. A goat more than half scared is claimed by Ammit, unless you stand beside it (within 2 tiles) when the scale comes down." },
    { src: "AI assumption", text: "The pen opens after the third weighing. Until then the shrines only calm your goats." },
    { src: "AI assumption", text: "Feathers of Ma'at calm every goat near you at once, and for 8 seconds after. Goats near Anubis calm down." },
    { src: "AI assumption", text: "Ammit the devourer keeps to the hall and jackals patrol the tombs. Each has a red strike ring; a goat inside it is taken. Walk straight at one to drive it back." },
    { src: "AI assumption", text: "Ground from the shared terrain pack: sand paths, quicksand as the slow ground. 6, 8 and 10 goats; 3, 3½ and 4 minutes." }
  ],
  land: "desert", hedge: "dry", obstLabel: "tomb",
  look: { wall: "#9a7a4a", mini: "#e4c98e", god: "#2a2a3a", godFill: "#e8e2d2", bg: "#3a2e1e" },
  legend: {
    A: { tile: "floor", mob: "ammit" }, j: { tile: "floor", mob: "jackal" }, f: { tile: "floor", pickup: "feather" }
  },
  // AI assumption: Anubis keeps to the hall; goats near him calm down
  god: { label: "Anubis", speed: 0.35, range: 2, aura: { radius: 1.8, fear: -25 }, mark: "the scale" },
  // AI assumption (spec): the weighing. fear: a goat above this is "scared"; guard: stand this close to save it
  weigh: { fear: 50, guard: 2 },
  feather: { secs: 8, radius: 3, calm: 35 },
  mobs: {
    ammit: { role: "chaser", label: "Ammit", shape: "hex", fill: "#6a7a3a", color: "#6a7a3a", size: .4, speed: 0.75, sight: 3, post: 2, strike: 0.95, scare: 2, fright: 16, shoo: 1.1, rest: 8, eatSay: "was devoured by Ammit" },
    jackal: { role: "chaser", label: "jackal", shape: "tri", fill: "#3a3226", color: "#3a3226", speed: 1.3, sight: 4.5, post: 5, strike: 0.9, scare: 1.8, fright: 18, shoo: 1.1, rest: 7, eatSay: "was taken by a jackal" }
  },
  pickups: { feather: { label: "Ma'at's feather", short: "feather", plural: "feathers", effect: "calm", radius: 3, color: "#f4f1e4", shape: "diamond", size: .2, pop: "feather!", say: "A feather of Ma'at: your goats calm down." } },
  penText: "It opens after the third weighing (AI assumption, from the spec).", penSrc: "AI assumption",
  penOpenSay: "Three weighings done. The pen is open: bring your goats home.",
  intro: [
    { focus: "god", title: "Anubis and the great scale", src: "AI assumption (spec)", text: "Three times a level the scale appears in the Hall of Two Truths and weighs every goat. Calm goats pass. Goats near Anubis calm down." },
    { focus: "mob:ammit", title: "Ammit the devourer", src: "AI assumption (spec)", text: "A goat more than half scared when the scale comes down is claimed by Ammit, unless you stand beside it. Ammit keeps to the hall: keep your goats out of the red ring." },
    { focus: "pickup:feather", title: "Feathers of Ma'at", src: "AI assumption (spec)", text: "Pick up a feather and every goat near you calms at once, and for a few seconds after." },
    { focus: "mob:jackal", title: "Jackals", src: "AI assumption (spec)", text: "Jackals patrol the tombs and take goats inside their red ring. Walk straight at one to drive it back." }
  ]
};
// AI assumption: the scale counts down 5 seconds before each weighing
const WEIGHINGS = (first, every) => [
  { type: "hook", name: "weighing", first, every, dur: 5, pop: "The scale!", say: "The great scale appears. In 5 seconds every goat is weighed: calm them, or stand beside the scared ones." }
];
window.LEVELS = [
  {
    name: "The tomb road", difficulty: "Easy", time: 180,
    mobs: { jackal: { post: 3, sight: 3.5, speed: 1.15 } },
    events: WEIGHINGS(20, 22), glades: [[7, 5, 5, 3]],
    map: [
      "###################",
      "#@.............j#X#",
      "#.#########.###.#.#",
      "#...........qq#...#",
      "#########.###.###.#",
      "#f....j.....#...X.#",
      "#.###.#..G..#.###.#",
      "#.#g#.#....AF....g#",
      "###.#.#######g#####",
      "#PP.....f..X#.X...#",
      "#PP.#.#######.###f#",
      "###.#g....g.Sqqg..#",
      "###################"
    ]
  },
  {
    name: "The Hall of Two Truths", difficulty: "Medium", time: 210,
    events: WEIGHINGS(20, 23), glades: [[9, 3, 5, 5]],
    map: [
      "#######################",
      "#@............qqq.....#",
      "#############.#####.#.#",
      "#.......X.........X.#j#",
      "#######.#.....###.#.#.#",
      "#....j#.#..G..#...#X#.#",
      "#S###.#.#.....#.#####.#",
      "#.#..........Aqqq.....#",
      "#.###################.#",
      "#f..g...g...g.....f.X.#",
      "#.#######.#.#####.#.#j#",
      "#......f#.#.#PP.g.#.#.#",
      "#.#####.#.###PP.#.###.#",
      "#.g.S.g.F.g..##f#..g..#",
      "#######################"
    ]
  },
  {
    name: "The deep necropolis", difficulty: "Hard", time: 240,
    mobs: { jackal: { speed: 1.4 } },
    events: WEIGHINGS(20, 24), glades: [[11, 7, 5, 5]],
    map: [
      "###########################",
      "#X.....j.................@#",
      "#########################.#",
      "#.g.S.......g.S.#.........#",
      "#.#.#####g###.###.###.#.#.#",
      "#.#f#........f#...X...#.#.#",
      "#.###g#.#.#####.###.#.###.#",
      "#g....#.#f#.........#.....#",
      "###.###g#.#.....###.#.#.###",
      "#PP..f#.#.#..G......#.#.#.#",
      "#PP.###.#g#.....#.###.#.#.#",
      "###.F...#.#....A#.#.Xq#...#",
      "#.###.###########.#.#q###.#",
      "#.....#....j....#...#q....#",
      "###.#.#.#######.###.#######",
      "#...#.X.......#.....#...jq#",
      "#.###########.#.###.#.###q#",
      "#.g..f..g...g.#..j........#",
      "###########################"
    ]
  }
];
