// ============================================================
//  KRISHNA  —  Hindu pack, placeholder level on the shared engine (../ph/engine.js), plus god.js (flute and storm).
//  Three mazes made for Krishna: Vrindavan's forests and the Yamuna river.
//    #  hedge (maze kit; it stood in for trees)   .  grove path   R  the Yamuna (too deep; fords are paths)   P  pen, 2 x 2, gate on the right
//    @  shepherd start   g  goat   G  Krishna   U  under Govardhan hill (shelter)   o  butter pot
//    K  Kaliya, the serpent   k  the stretch of the Yamuna that Kaliya poisoned
//
//  Everything here is an AI assumption, grounded in the Bhagavata Purana (spec, Figma "Hindu" pack): Krishna is
//  Govinda, the protector of cows, so this god helps. His flute plays every so often and every goat nearby walks toward
//  the music. Indra's storm floods the map (the terrain pack's flood beats); under Govardhan hill, which Krishna lifts
//  as an umbrella, goats are sheltered and never flooded; goats left out in the deep storm get frightened. Kaliya
//  poisons a stretch of the Yamuna: goats near it get uneasy, and he takes goats inside his ring from the water. Butter
//  pots calm goats nearby. Gather your goats under the hill while the storm passes; the pen opens after the first
//  storm. Every number below is an AI assumption.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//    #  hedge (Kelly's hedge art, toned to the land: AI assumption)   X  obstacle: a PLACEHOLDER labeled rock
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen;
//       AI assumption: while the pen still waits for its clear rule, the shrine only calms them)   m  mud (slow ground)
//  AI assumption: the counts and where each piece sits (kitcheck.js); stray one-tile walls joined or made rocks,
//  open 2 x 2 plazas closed with a hedge or a rock.
// ============================================================
window.GOD = {
  id: "krishna", name: "Krishna", realm: "Vrindavan and the Yamuna",
  blurb: "Krishna, the cowherd of Vrindavan, plays his flute in the forests by the Yamuna. When Indra sends a storm, he lifts Govardhan hill to shelter the herds.",
  rule: "AI assumption: gather your goats under Govardhan hill while Indra's storm passes. The pen opens after the storm.",
  goalText: "The pen opens once Indra's storm has passed.",
  search: "A placeholder test level from a browser game about a shepherd herding fainting goats through the realms of gods. Krishna's Vrindavan: his flute calls the goats, Indra's storm floods the map, Govardhan hill shelters the herd, the serpent Kaliya poisons the river, and butter pots calm the goats. Placeholder shapes, easy, medium and hard maps.",
  rules: [
    { src: "AI assumption", text: "Every 22 seconds Krishna plays his flute and every goat within 9 tiles walks toward the music for 6 seconds. Goats near him stay calm." },
    { src: "AI assumption", text: "Indra's storm comes 40 seconds in, then every 70: the map floods (shallow, deep, shallow, gone). Under Govardhan hill nothing floods. Goats left out in the deep storm get frightened." },
    { src: "AI assumption", text: "Gather your goats under Govardhan hill while the storm passes. The pen opens once the first storm is over." },
    { src: "AI assumption", text: "Kaliya poisoned a stretch of the Yamuna: goats near it get uneasy, and he takes goats inside his ring from the water. Walk at him to drive him back. Butter pots calm goats nearby." },
    { src: "AI assumption", text: "Ground from the shared terrain pack: grove paths, the Yamuna as deep water with fords. 6, 8 and 10 goats; about 3, 3½ and 4 minutes." }
  ],
  land: "grove",
  look: { wall: "#3a5a2a", mini: "#c8c09a", god: "#2a3ab0", godFill: "#dde4ff", bg: "#1a2a14" },
  legend: {
    U: { tile: "floor", zone: "hill" }, o: { tile: "floor", pickup: "butter" },
    K: { tile: "river", mob: "kaliya" }, k: { tile: "river", group: "poison" }
  },
  zones: { hill: { safe: true, tint: "rgba(120,90,50,.32)" } },
  groups: { poison: { closed: "river", open: "river", look: "poison", never: true, near: { range: 1.3, fear: 25 } } },
  // AI assumption: he walks the forest; goats near him calm down
  god: { label: "Krishna", speed: 0.45, range: 5, mark: "flute", aura: { radius: 2.2, fear: -30 } },
  flute: { reach: 9, secs: 6 },
  mobs: {
    kaliya: { role: "chaser", walk: "water", label: "Kaliya", shape: "tri", fill: "#2a6a5a", color: "#2a6a5a", size: .34, speed: 1.2, sight: 3.5, post: 3, strike: 1.0, scare: 1.8, fright: 15, shoo: 1.3, rest: 7, eatSay: "was pulled into the water by Kaliya" }
  },
  pickups: { butter: { label: "butter", short: null, effect: "calm", radius: 3.5, color: "#fff2c0", shape: "circle", size: .17, say: "A pot of butter. The goats near you calm down." } },
  penText: "It opens once Indra's storm has passed (AI assumption).", penSrc: "AI assumption",
  penOpenSay: "The storm has passed. The pen is open.",
  intro: [
    { focus: "god", title: "Krishna", src: "AI assumption", text: "Govinda, protector of cows. Every so often he plays his flute and every goat nearby walks toward the music. Goats near him stay calm." },
    { focus: "zone:hill", title: "Govardhan hill", src: "AI assumption", text: "When Indra's storm floods the map, Krishna lifts Govardhan hill as an umbrella. Nothing floods under it. Gather your goats here while the storm passes; the pen opens after it." },
    { focus: "mob:kaliya", title: "Kaliya", src: "AI assumption", text: "The serpent who poisoned a stretch of the Yamuna. Goats near the green water get uneasy, and he takes goats inside his ring. Walk at him to drive him back." },
    { focus: "pickup:butter", title: "Butter pots", src: "AI assumption", text: "Krishna's favourite. Pick one up and the goats near you calm down." }
  ]
};
const KRISHNA_EVENTS = (deep) => [
  { type: "hook", name: "flute", first: 10, every: 22, dur: 6 },
  { type: "flood", name: "Indra's storm", first: 40, every: 70, rise: 2, hold: deep, fall: 3, rain: true, fear: 18,
    say: "Indra's storm! The map is flooding. Bring your goats under Govardhan hill.", fullSay: "The storm is at its height. Goats out in it are frightened.", endSay: "Indra's storm has passed." }
];
window.LEVELS = [
  {
    name: "The cowherds' grove", difficulty: "Easy", time: 180,
    events: KRISHNA_EVENTS(10),
    map: [
      "###################",
      "#@...#...o#...#..g#",
      "#.##.#.##.#.###.###",
      "#...o...FGm.UUU...#",
      "#X#####.###.UUUX.##",
      "#RRkKkR.RRRRRRRR.R#",
      "#.....#.#.....#...#",
      "#.###.#.#.###.#.#.#",
      "#g..o......g#..##.#",
      "#.#####.#X###.#PP.#",
      "#...#...##....#PP.#",
      "#g#..o#...g##.S##g#",
      "###################"
    ]
  },
  {
    name: "The banks of the Yamuna", difficulty: "Medium", time: 210,
    events: KRISHNA_EVENTS(12),
    map: [
      "#######################",
      "#@...#..o.RR..S#....#g#",
      "#.##.#.##.RR.###.##.#.#",
      "#.m.....#.RR..g...#...#",
      "###m###.#....#.##.#.#.#",
      "###.......RR.#......#.#",
      "#PP.#####.kk.###UUUU#.#",
      "#PP..X#G..Kk....UUUU.g#",
      "###F#####.kk.#.#UUUU#.#",
      "#g........RR.#.##.###.#",
      "#.#######.............#",
      "#..o..#XX.RR.###.###.##",
      "#.###.###.RR.#o#.#S#.##",
      "#g......g.RR.....g...g#",
      "#######################"
    ]
  },
  {
    name: "Govardhan", difficulty: "Hard", time: 240,
    events: KRISHNA_EVENTS(14),
    map: [
      "###########################",
      "#@....#.....o...X#.....#Sg#",
      "#.###.#.###.###.###.#####.#",
      "#...#...#..g..#...#...#...#",
      "#.#.#.#.#.###.#.#.#.#.#.###",
      "#.#...#...#G.o..#.g.#.....#",
      "#.###.###.#.###.#.###.###.#",
      "#..g..#X......#.m.m.......#",
      "#RRRR.RRkkKkkRRRRRRR.RRRRR#",
      "#RRRR.RRRRRRRRRRRRRR.RRRRR#",
      "#.....#.....g.#.......F...#",
      "#.###.#.###.#.#.###.#.###.#",
      "#..S#...#...#...#...#.###.#",
      "#.###.###.UUUUU.###.#.#PP.#",
      "#g........UUUUU.......#PP.#",
      "#.###.###.UUUUU.###.#####.#",
      "#.#o..#g.........g..#o..#g#",
      "#g..#...##X#.#.#.##...#...#",
      "###########################"
    ]
  }
];
