// ============================================================
//  DURGA  —  Hindu pack, placeholder level on the shared engine (../ph/engine.js), plus god.js (the nine nights).
//  Three mazes made for Durga: Himalayan passes.
//    #  hedge (maze kit; it stood in for rock)   .  mountain path   ,  snow   P  pen, 2 x 2, gate on the right   @  shepherd start   g  goat
//    G  Durga, with her lion   B  Mahishasura, the buffalo demon   a  asura   x  a rock her trident can open
//
//  Everything here is an AI assumption, grounded in the Devi Mahatmya (spec, Figma "Hindu" pack): the level runs
//  through the nine nights of Navaratri; each night is dark, with a small light around the shepherd, and goats
//  outside it get uneasy; each night one of her ten weapons helps, in turn: the trident opens rocks, the conch calms
//  every goat, the bow pins Mahishasura in place; Mahishasura changes form each night (buffalo, lion, elephant, man);
//  goats are calm near her lion; the pen opens on the tenth day, Vijayadashami. Every number is an AI assumption.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//    #  hedge (Kelly's hedge art, toned to the land: AI assumption)   X  obstacle: a PLACEHOLDER labeled rock
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen;
//       AI assumption: while the pen still waits for its clear rule, the shrine only calms them)   m  mud (slow ground)
//  AI assumption: the counts and where each piece sits (kitcheck.js); stray one-tile walls joined or made rocks,
//  open 2 x 2 plazas closed with a hedge or a rock.
// ============================================================
window.GOD = {
  id: "durga", name: "Durga", realm: "the Himalayan passes",
  blurb: "Durga, the warrior goddess, rides her lion through the Himalayan passes. Formed from the power of all the gods, she holds a weapon in each of her ten arms.",
  rule: "AI assumption: keep your goats safe through the nine nights. The pen opens on the tenth day, Vijayadashami.",
  goalText: "The pen opens on the tenth day, after the nine nights.",
  search: "A placeholder test level from a browser game about a shepherd herding fainting goats through the realms of gods. Durga's Himalayan passes: nine dark nights with a light around the shepherd, a new weapon helping each night (trident, conch, bow), Mahishasura the shape-shifting buffalo demon, and the pen opening on the tenth day. Placeholder shapes, easy, medium and hard maps.",
  rules: [
    { src: "AI assumption", text: "The level runs through the nine nights of Navaratri. Each night is dark, with a small light around you; goats outside it slowly get uneasy. A short dawn comes between nights." },
    { src: "AI assumption", text: "Each night one of her ten weapons helps, in turn: the trident opens the three marked rocks nearest you, the conch calms every goat, the bow pins Mahishasura in place for 6 seconds." },
    { src: "AI assumption", text: "Mahishasura changes form each night: buffalo, lion, elephant, then man, each with its own speed and reach. Asuras roam too. Walk at one to drive it back." },
    { src: "AI assumption", text: "Goats near Durga and her lion stay calm. The pen opens on the tenth day, Vijayadashami." },
    { src: "AI assumption", text: "Ground from the shared terrain pack: mountain paths and snow. 6, 8 and 10 goats; about 3, 3½ and 4 minutes, with nine nights of 8, 9 and 10 seconds." }
  ],
  land: "highland", alt: "snow-path-1", floorKind: "path",
  look: { wall: "#6a6a78", mini: "#cdb88e", altMini: "#f0f4f8", god: "#d02a2a", godFill: "#ffe0d8", bg: "#26262e" },
  legend: { B: { tile: "floor", mob: "mahisha" }, a: { tile: "floor", mob: "asura" }, x: { tile: "wall", group: "trident" } },
  groups: { trident: { closed: "wall", open: "floor", look: "crack" } },
  gifts: ["trident", "conch", "bow"],
  // AI assumption: Mahishasura's four forms
  forms: [
    { label: "Mahishasura: buffalo", shape: "square", speed: 1.4, strike: 1.0 },
    { label: "Mahishasura: lion", shape: "tri", speed: 1.9, strike: 0.85 },
    { label: "Mahishasura: elephant", shape: "hex", speed: 0.9, strike: 1.4 },
    { label: "Mahishasura: man", shape: "diamond", speed: 1.3, strike: 0.95 }
  ],
  god: { label: "Durga", speed: 0.4, range: 5, mark: "lion", aura: { radius: 2.6, fear: -35 } },
  mobs: {
    mahisha: { role: "chaser", label: "Mahishasura: buffalo", shape: "square", fill: "#5a3020", color: "#5a3020", size: .38, speed: 1.4, sight: 4.5, post: 7, strike: 1.0, scare: 2, fright: 20, shoo: 1.2, rest: 6, eatSay: "was taken by Mahishasura" },
    asura: { role: "chaser", label: "asura", shape: "diamond", fill: "#7a4a3a", color: "#7a4a3a", speed: 1.1, sight: 3.5, post: 4, strike: 0.85, scare: 1.6, fright: 15, shoo: 1.1, rest: 8, eatSay: "was taken by an asura" }
  },
  penText: "It opens on the tenth day, Vijayadashami (AI assumption).", penSrc: "AI assumption",
  penOpenSay: "Vijayadashami, the tenth day! The pen is open.",
  intro: [
    { focus: "god", title: "Durga", src: "AI assumption", text: "The warrior goddess rides her lion through the passes. Goats near her stay calm. Each of the nine nights, one of her weapons helps you: the trident opens rocks, the conch calms your goats, the bow pins Mahishasura." },
    { focus: "mob:mahisha", title: "Mahishasura", src: "AI assumption", text: "The shape-shifting buffalo demon. Each night he takes a new form: buffalo, lion, elephant, then man. Keep your goats out of his ring." },
    { focus: "hero", title: "The nine nights", src: "AI assumption", text: "Each night is dark, with a small light around you. Keep your goats close. The pen opens on the tenth day, Vijayadashami." }
  ]
};
window.LEVELS = [
  {
    name: "The first pass", difficulty: "Easy", time: 170,
    nights: { count: 9, night: 8, dawn: 3, light: 3.4, fear: 4, pin: 6 },
    map: [
      "###################",
      "#@...I.....,,,#X.g#",
      "#.##.#.##I.#,###I.#",
      "#..I...#G..I,..x..#",
      "##.##I.#.I##,I###.#",
      "#g...x.m.am...#PP.#",
      "#.#ISI##X#I.#.#PP.#",
      "#...#...#...I.###F#",
      "##I.#.#.I.###.....#",
      "#...x.#...B.#.##.##",
      "#.#I###.##I.#.X#.##",
      "#g..,,,.g...x.Ig.g#",
      "###################"
    ]
  },
  {
    name: "The snow road", difficulty: "Medium", time: 200,
    nights: { count: 9, night: 9, dawn: 3, light: 3.2, fear: 5, pin: 6 },
    map: [
      "#######################",
      "#@..I.......,,,,#S...g#",
      "#.#.#.##I##.I#,I###.I.#",
      "#.#...#..g#..x,.X#..#.#",
      "#.#I#.#.#.####,###.##.#",
      "#mm.#...I..G...,,#....#",
      "###.##I.####.##I.####.#",
      "#PP.#.F...x...a..#S..g#",
      "#PP...#I#.I.#.###X#.#.#",
      "###.I.#...#.#...#.#.#.#",
      "#g..#.#.###.###.x.I...#",
      "#.###.#...#..X#.###.#.#",
      "#.#.x.#I#.IB###.###.I.#",
      "#g....,,,,...g#.a.g..g#",
      "#######################"
    ]
  },
  {
    name: "The demon's peak", difficulty: "Hard", time: 230,
    nights: { count: 9, night: 10, dawn: 3, light: 3.0, fear: 6, pin: 5 },
    mobs: { mahisha: { post: 8 } },
    map: [
      "###########################",
      "#@XXX.#.........#,,,,,#..g#",
      "#.###.I.####I##.#,###.#.#.#",
      "#...#...#...g.#.I,.S#...I.#",
      "###.#####.###.#.##,##.###.#",
      "#.....x...#G..#...,,#....g#",
      "#.###.###.I.###.###.###.I.#",
      "#...#...#.#...a.#...#S..#.#",
      "###.###.#.#####.#.#####.#.#",
      "#g#...#.#.....#.#..g..I...#",
      "#.###.#.###.#.I.##I##.#####",
      "#.....#...#.#.m.x.m...#PP.#",
      "#I###.#I#.#.#####.#I#.#PP.#",
      "#...#.g.#.#B....#...#.###.#",
      "#.#.###.#.#####.#.#.#.....#",
      "#.#...x.#..g..#.#.#.###.#.#",
      "#.###.#F###I#.#.I.#...#.#.#",
      "#g....#,,,,,,...a.x.#g..#g#",
      "###########################"
    ]
  }
];
