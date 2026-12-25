// ============================================================
//  DUMUZI  —  Mesopotamian pack, placeholder level on the shared engine (../ph/engine.js).
//  Three mazes made for Dumuzi: the grass steppe of Uruk with its sheepfold (the pen). Halfway through, the galla come
//  for Dumuzi and the level flips to the underworld: the ground turns to ash, dusk falls, and his sister Geshtinanna
//  takes his place.
//    #  hedge (maze kit)   .  grass path (steppe land; ash after the flip)   m  mud (slow ground)
//    P  pen (the sheepfold), 2 x 2, gate on the right   @  shepherd start   g  goat   G  Dumuzi (Geshtinanna after the flip)
//    k  where a galla rises at the flip
//
//  AI assumption (spec, Figma "Mesopotamian and Levantine" pack): "His shepherd's song: the flock sings back and gathers.
//  Sheepfolds on the steppe of Uruk. Halfway through, the level flips to the underworld. Goats follow his song. The
//  shepherd works alongside him, a fellow shepherd. The galla demons come for him and scatter goats as they pass. Pen half
//  the herd in spring with Dumuzi and half below with Geshtinanna." That the spring fold takes only half the herd, that the
//  flip comes early once that half is in, what the song does, and every number below are AI assumptions too. Dumuzi
//  being taken below is shown without harm: his token fades and Geshtinanna's takes its place.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//    #  hedge (Kelly's hedge art, toned to the land: AI assumption)   X  obstacle: a PLACEHOLDER labeled reed bundle
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen;
//       AI assumption: while the fold is full, the shrine only calms them)   m  mud (slow ground)
//  AI assumption: each maze is generated from a seed (/home/user/meso/dumuzi.py), then checked by phcheck.js and kitcheck.js.
// ============================================================
window.GOD = {
  id: "dumuzi", name: "Dumuzi", realm: "the sheepfolds on the steppe of Uruk, and below",
  blurb: "Dumuzi, the shepherd god of Sumer and Inanna's husband, is taken to the underworld for half the year; his sister Geshtinanna takes the other half.",
  rule: "AI assumption (spec): pen half the herd in spring with Dumuzi, then the other half below with Geshtinanna.",
  goalText: "In spring the sheepfold takes half the herd. After the flip to the underworld, it takes the rest.",
  search: "A placeholder test level from a browser game about a shepherd herding fainting goats through the realms of gods. Dumuzi, the Sumerian shepherd god, on the steppe of Uruk: his shepherd's song gathers the flock, the sheepfold takes half the herd in spring, then the galla come for him, the level flips to the underworld and his sister Geshtinanna takes his place while the galla scatter goats. Placeholder shapes, easy, medium and hard maps.",
  rules: [
    { src: "AI assumption", text: "Dumuzi walks the steppe, a fellow shepherd. Every 18 seconds he sings his shepherd's song: goats within 8 tiles sing back and walk to him, and goats following you calm down. Goats near him stay calm." },
    { src: "AI assumption", text: "In spring the sheepfold (the pen) takes half the herd: 3, 4 or 5 goats. Then it is full until the flip." },
    { src: "AI assumption", text: "Halfway through the clock (or 8 seconds after the spring half is in) the galla come for Dumuzi and the level flips to the underworld: ash ground, dusk, and his sister Geshtinanna takes his place. She keeps his song going." },
    { src: "AI assumption", text: "Below, the fold takes the rest of the herd. The galla roam and scatter goats as they pass: a goat they touch runs off. Walk straight at a galla to drive it back." },
    { src: "AI assumption", text: "Ground from the shared terrain pack: grass paths on the steppe, ash below, mud as the slow ground. 6, 8 and 10 goats; 3, 3½ and 4 minutes." }
  ],
  land: "steppe", alt: "ash-floor-v2", altKind: "path", obstLabel: "reed bundle",
  look: { wall: "#9a7a4a", mini: "#b9cf86", altMini: "#8a8278", god: "#3a8a5a", godFill: "#eef6e4", bg: "#2a3020" },
  legend: { k: { tile: "floor" } },
  // AI assumption: Dumuzi walks the steppe, a little slower than you; goats near him calm down
  god: { label: "Dumuzi", speed: 0.6, range: 7, aura: { radius: 1.8, fear: -30 }, mark: "shepherd" },
  sister: { label: "Geshtinanna", mark: "his sister", aura: { radius: 1.8, fear: -30 } },
  // AI assumption: the song. radius: goats this close walk to the singer; secs: for how long; calm: fear off goats following you
  song: { radius: 8, secs: 6, calm: 35 },
  // AI assumption: the flip. dusk: the light radius below; early: seconds after the spring half is in; warn: seconds of warning
  flip: { dusk: 5.5, early: 8, warn: 8 },
  mobs: {
    galla: { role: "chaser", label: "galla", shape: "hex", fill: "#3e2f52", color: "#3e2f52", size: .34, speed: 1.3, sight: 5, strike: 0, scare: 1.6, fright: 18, shoo: 1.1, demon: true, scatter: .85 }
  },
  penText: "In spring it takes half the herd; after the flip to the underworld, it takes the rest (AI assumption, from the spec).", penSrc: "AI assumption",
  penOpenSay: "Below with Geshtinanna: the fold takes the rest of your herd.",
  startSay: "Spring on the steppe. Pen half your herd with Dumuzi before the galla come.",
  intro: [
    { focus: "god", title: "Dumuzi", src: "AI assumption (spec)", text: "The shepherd god, a fellow shepherd. His song calls the goats near him to gather around him, and goats near him stay calm." },
    { focus: "pen", title: "The sheepfold", src: "AI assumption (spec)", text: "In spring it takes half your herd. Halfway through, the level flips to the underworld and the fold takes the rest." },
    { focus: "galla", title: "The galla", src: "AI assumption (spec)", text: "At the flip they rise here and come for Dumuzi. Geshtinanna takes his place. The galla scatter your goats as they pass: walk straight at one to drive it back." }
  ]
};
// AI assumption: the song every 18 seconds
const SONG = first => [{ type: "hook", name: "song", first, every: 18, dur: .5 }];
window.LEVELS = [
  { name: "Spring pasture", difficulty: "Easy", time: 180, events: SONG(6), map: [
      "###################",
      "#PP.g.#...........#",
      "#PP.###g#######.#.#",
      "###...k.F.....#.#g#",
      "#.#.#########.#.###",
      "#.X.g...XG........#",
      "#g#####.#m#######.#",
      "#.#.S...#m......#.#",
      "#k#g#####m#m###.#.#",
      "#.X.......#m#.#.#.#",
      "#.#########m#.#.#.#",
      "#...........X....@#",
      "###################"
    ] },
  { name: "The sheepfold of Uruk", difficulty: "Medium", time: 210, events: SONG(6), map: [
      "#######################",
      "#@#m...........k...Sg.#",
      "#.#m#######.#########.#",
      "#.#.#.............X...#",
      "#.#.#.###########.#.###",
      "#...X...........F.#g..#",
      "#.#.###########.#.###k#",
      "#.#........G....#...X.#",
      "#.#########.#######.#g#",
      "#...........#....g..#.#",
      "#.#########.#.#######.#",
      "#.........Xmmm....#PP.#",
      "#########.###.#.###PP.#",
      "#gS.........g.#.kg.##g#",
      "#######################"
    ] },
  { name: "The steppe, and below", difficulty: "Hard", time: 240, events: SONG(6), mobs: { galla: { speed: 1.45 } }, map: [
      "###########################",
      "#..g#...k......mmm........#",
      "###S#.###############.#.#.#",
      "#.#.#.#...g.....X.....#.#.#",
      "#.#.#g###.###.#.#.###.###.#",
      "#.k.#...#.#.#.#.#...#.....#",
      "#g#.#.#.#.#.#.#.#.#.###.#.#",
      "#X#.#.#g#.....#.#.#...#.#.#",
      "###g#.#.###.#.#.#.###.#.#.#",
      "#PP.#.#.....#G#.#.....#.#.#",
      "#PP.#g###.###.#.#.###.#.#.#",
      "###.#k#.X.F.......#...#.#.#",
      "#.#.#.#.#.#.###.###.#.#.#.#",
      "#g#.....#.#.#.#.....#.#.#.#",
      "#k#.###.#.#.#.###.#####.#.#",
      "#.#.S.#X#.#m#.............#",
      "#.###g###.#m#######.#####.#",
      "#.g.......#m.............@#",
      "###########################"
    ] }
];
