// ============================================================
//  SET  —  Egyptian pack, placeholder level on the shared engine (../ph/engine.js).
//  Three mazes made for Set: the red desert, where his sandstorms blow and the dunes move.
//    #  hedge (maze kit)   .  sand path (desert land)   q  quicksand (slow ground)   P  pen, 2 x 2, gate on the right
//    @  shepherd start   g  goat   G  Set   d  a dune now, blown away by the next storm   u  open sand now, a dune after the next storm
//
//  AI assumption (spec, Figma "Egyptian" pack): "Sandstorms that hide the map and push the dunes around. Red desert with
//  moving dunes. Goats get lost in sandstorms. Standing still in a storm makes the goats huddle to you. The sandstorm
//  itself [is the foe]. Pen the goats between storms." That the pen shuts during a storm, that Set's presence frightens
//  goats near him, and every number below are AI assumptions too.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//    #  hedge (Kelly's hedge art, toned to the land: AI assumption)   X  obstacle: a PLACEHOLDER labeled rock
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen;
//       AI assumption: while the pen still waits for its clear rule, the shrine only calms them)   q  quicksand (slow ground)
//  AI assumption: each maze is generated from a seed (/home/user/egy/set.py), then checked by phcheck.js (in both dune
//  states) and kitcheck.js.
// ============================================================
window.GOD = {
  id: "set", name: "Set", realm: "the red desert",
  blurb: "Set, god of storms, the desert and chaos, rival of Osiris and Horus, who also defended Ra's barque against the serpent Apep.",
  rule: "AI assumption (spec): pen your goats between Set's sandstorms.",
  goalText: "The pen is shut while a sandstorm blows.",
  search: "A placeholder test level from a browser game about a shepherd herding fainting goats through the realms of gods. Set's red desert: sandstorms hide the map, push everyone and move the dunes; goats get lost in the storm unless the shepherd stands still so they huddle; the pen takes goats only between storms. Placeholder shapes, easy, medium and hard maps.",
  rules: [
    { src: "AI assumption", text: "Every 30 or so seconds Set's sandstorm blows for 9 seconds: you see only a little way around you, the mini-map goes, and the wind pushes everyone." },
    { src: "AI assumption", text: "Each storm moves the dunes: the dunes standing now blow away and new ones rise on open sand. They never close over anyone." },
    { src: "AI assumption", text: "In a storm, goats following more than 2 tiles behind you can get lost. Stand still for a moment and every goat within 4 tiles huddles to you and calms down." },
    { src: "AI assumption", text: "Pen the goats between storms: the pen is shut while a storm blows." },
    { src: "AI assumption", text: "Set walks the desert. Goats near him get frightened (he is the god of chaos)." },
    { src: "AI assumption", text: "Ground from the shared terrain pack: sand paths, quicksand as the slow ground. 6, 8 and 10 goats; 3, 3½ and 4 minutes." }
  ],
  land: "desert", hedge: "dry",
  look: { wall: "#a8643a", mini: "#e8b884", god: "#b03a2a", godFill: "#f6dcc8", bg: "#4a2a1a" },
  legend: { d: { tile: "wall", group: "duneA" }, u: { tile: "floor", group: "duneB" } },
  groups: {
    // AI assumption: each storm swaps the two sets of dunes; a ghost outline shows where a dune will rise
    duneA: { closed: "wall", open: "floor", look: "dune", ghost: true },
    duneB: { closed: "wall", open: "floor", look: "dune", ghost: true }
  },
  // AI assumption: Set walks the desert; goats near him are frightened
  god: { label: "Set", speed: 0.5, range: 5, aura: { radius: 1.8, fear: 25 }, mark: "storm" },
  storm: { keep: 2, lose: .45, still: .8, huddle: 4, calm: 30 },
  penText: "It is shut while a sandstorm blows: pen them between storms (AI assumption, from the spec).", penSrc: "AI assumption",
  penOpenSay: "The storm has passed. The pen is open until the next one.",
  intro: [
    { focus: "god", title: "Set", src: "AI assumption (spec)", text: "God of storms, the desert and chaos. Goats near him get frightened." },
    { focus: "group:duneB", title: "Sandstorms and moving dunes", src: "AI assumption (spec)", text: "Every storm hides the map, pushes everyone and moves the dunes. A faint outline shows where the next dune will rise." },
    { focus: "hero", title: "Stand still in the storm", src: "AI assumption (spec)", text: "Goats following too far behind get lost in a storm. Stand still and the goats near you huddle to you. The pen is shut while the storm blows." }
  ]
};
// AI assumption: the storm, its wind and the dune swap come together
const STORMS = (first, every, dur, force) => [
  { type: "hook", name: "sandstorm", first, every, dur, pop: "Sandstorm!", say: "Set's sandstorm! Stand still to keep your goats close. The pen is shut until it passes." },
  { type: "wind", name: "storm wind", first, every, dur, force, label: "sandstorm" },
  { type: "shift", name: "dunes", a: "duneA", b: "duneB", first, every }
];
window.LEVELS = [
  {
    name: "The red land", difficulty: "Easy", time: 180,
    events: STORMS(14, 32, 8, .7),
    map: [
      "###################",
      "#.g....g......X..q#",
      "###.###d###d#.#.#q#",
      "#PP.#.#...g.#.#.#.#",
      "#PP.#g#.#.#.#.#.#.#",
      "###.....#.#.#.#.Fq#",
      "#####.###.###.#.#q#",
      "#...#.#.XGX...u.#q#",
      "#.#.#.#.#.#.###.#.#",
      "#g#.u...#.#.#...u.#",
      "#.#d###.#.#.#####.#",
      "#.Sg....#........@#",
      "###################"
    ]
  },
  {
    name: "The shifting dunes", difficulty: "Medium", time: 210,
    events: STORMS(12, 30, 9, .85),
    map: [
      "#######################",
      "#@#.......X........g..#",
      "#.###.#####.#####d###.#",
      "#...#.....#.#...#.....#",
      "###.#.###.#.#.#.#.###g#",
      "#qu.....F.....#Gg...#.#",
      "#q#.#######d###q###.#.#",
      "#q#.u.....X....q....u.#",
      "#.#.#.###.#########.#.#",
      "#...#.............#g#.#",
      "#.###.#.#####d###.#.#S#",
      "#.#...#.#PP...gX#.#.u.#",
      "#.###d#.#PP.#####.###g#",
      "#.......###g....S.g...#",
      "#######################"
    ]
  },
  {
    name: "The eye of the storm", difficulty: "Hard", time: 240,
    god: { speed: 0.6 },
    events: STORMS(10, 28, 10, 1.0),
    map: [
      "###########################",
      "#X...g.S#.......#...#.#PP.#",
      "#######.#g#####.#.#.#.#PP.#",
      "#.g.....#.#...#.F.#g..###g#",
      "#.#####d#.#.#.#.#.#####.#.#",
      "#S..g...g.#.#.#.#.......#.#",
      "###d#########.#.#.###d###.#",
      "#...........#.u.#.#..g....#",
      "#.#####.###.#.#.#.#####.#g#",
      "#@u.....#.#.#G#.X.....#.#.#",
      "#.#.#.#.#.#.#.#.#####.#.#.#",
      "#.#.#.#...u...qq#...#.u.#.#",
      "#.#.#.#.#.###.#.#.#.#.#.#.#",
      "#.#.#.Xq#...#.#.#.#...#...#",
      "#.#.#.#q#.###.#.#.###.#.#g#",
      "#.#...#qu.....#.........#.#",
      "#.###.#.###d###.#########.#",
      "#.....d...................#",
      "###########################"
    ]
  }
];
