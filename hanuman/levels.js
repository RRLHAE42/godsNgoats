// ============================================================
//  HANUMAN  —  Hindu pack, placeholder level on the shared engine (../ph/engine.js), plus god.js (his leaps).
//  Three mazes made for Hanuman: hill country that changes when he moves a hill.
//    #  hedge (maze kit)   .  mountain path   ,  grassland   P  pen, 2 x 2, gate on the right
//    @  shepherd start   g  goat   G  Hanuman   d  demon
//    Y  the radio that plays Rama's name   Z  the cane with Rama's name written all over it   J  sanjeevani herb
//    h  where the hill stands at the start (blocks)   u  where he sets it down (open at the start; they swap)
//
//  Kelly's rule (Dec 23, her words): "think about going through demons. The only way you can clear is by playing Rama,
//  chanting recitation in your radio or something, or have a sticker cane that has Rama written all over it."
//    -> the radio or the cane is a pickup that repels demons: they can't come inside its circle. On foot you can't
//       drive a demon back, it knocks you away, so you only get through the demons with it. The pen opens once you
//       hold one of them.
//  AI assumption (spec, Figma "Hindu" pack): Hanuman leaps across the maze and moves a hill; the wind of his father
//  Vayu blows now and then; the sanjeevani herb wakes fainted goats; demons frighten goats (they faint) and chase the
//  shepherd but don't eat goats; goats near Hanuman take courage (calm). Every number below is an AI assumption.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//    #  hedge (Kelly's hedge art, toned to the land: AI assumption)   X  obstacle: a PLACEHOLDER labeled rock
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen;
//       AI assumption: while the pen still waits for its clear rule, the shrine only calms them)   m  mud (slow ground)
//  AI assumption: the counts and where each piece sits (kitcheck.js); stray one-tile walls joined or made rocks,
//  open 2 x 2 plazas closed with a hedge or a rock.
// ============================================================
window.GOD = {
  id: "hanuman", name: "Hanuman", realm: "Hanuman's hill country",
  blurb: "Hanuman, the great devotee of Rama and son of the wind, leaps across his hill country and moves whole hills. Demons stand in the passes.",
  rule: "Kelly's rule: you only get through the demons by playing Rama's name on the radio, or holding the cane with Rama's name written all over it.",
  goalText: "The pen opens once you hold the radio or the cane.",
  search: "A placeholder test level from a browser game about a shepherd herding fainting goats through the realms of gods. Hanuman's hill country: he leaps across the maze and moves a hill, the wind blows, and demons stand in the passes. Pick up a radio playing Rama's name or a cane with Rama's name written on it to drive the demons back. Placeholder shapes, easy, medium and hard maps.",
  kelly: '"think about going through demons. The only way you can clear is by playing Rama, chanting recitation in your radio or something, or have a sticker cane that has Rama written all over it."',
  rules: [
    { src: "Kelly's rule", text: "Demons stand in the way. The only way through is Rama's name: a radio that plays it being chanted, or a cane with Rama's name written all over it." },
    { src: "AI assumption", text: "Either one works as a charm: demons can't come inside its golden circle and run from it. On foot you can't drive a demon back; it knocks you away. The pen opens once you hold one." },
    { src: "AI assumption", text: "Demons frighten goats (they can faint) and chase the shepherd, but they don't eat goats." },
    { src: "AI assumption", text: "Hanuman leaps to a new spot every 14 to 18 seconds; goats near him take courage. Every 20 or so seconds he moves the hill: one set of tiles closes and another opens. The wind of Vayu pushes everyone for 5 seconds now and then." },
    { src: "AI assumption", text: "The sanjeevani herb wakes every fainted goat and brings back up to two that were lost." },
    { src: "AI assumption", text: "Ground from the shared terrain pack: mountain paths and grassland. 6, 8 and 10 goats; about 2½, 3 and 3½ minutes." }
  ],
  land: "highland", alt: "grassland", altKind: "grassland",
  look: { wall: "#7a6a50", mini: "#cdb88e", altMini: "#9fc26a", god: "#e07a20", godFill: "#ffe3c2", bg: "#3a3324" },
  legend: {
    d: { tile: "floor", mob: "demon" },
    Y: { tile: "floor", pickup: "radio" }, Z: { tile: "alt", pickup: "cane" }, J: { tile: "floor", pickup: "herb" },
    h: { tile: "wall", group: "hillA" }, u: { tile: "floor", group: "hillB" }
  },
  groups: { hillA: { closed: "wall", open: "floor", look: "hill", ghost: true }, hillB: { closed: "wall", open: "floor", look: "hill", ghost: true } },
  // AI assumption: he leaps (god.js, leap seconds), and goats near him take courage
  god: { label: "Hanuman", speed: 0.5, range: 5, leap: 16, aura: { radius: 2.2, fear: -30 } },
  mobs: {
    // Kelly's rule: demons. AI assumption: they guard a pass (post), chase the shepherd (huntHero) and knock him back (stunHero),
    // can't be shooed on foot (shoo 0), frighten goats (scare, fright) but take none (strike 0); a charm repels them (demon)
    demon: { role: "chaser", demon: true, label: "demon", shape: "diamond", fill: "#a0302a", color: "#a0302a", speed: 1.5, post: 4, huntHero: 4, stunHero: 1.2,
      stunSay: "A demon knocked you back! Only Rama's name gets you past them: find the radio or the cane.", strike: 0, scare: 2.2, fright: 30, shoo: 0 }
  },
  // Kelly's rule: the radio or the cane. AI assumption: a charm with a circle of 2.6 tiles
  pickups: {
    radio: { label: "radio: Rama", short: "radio", plural: "radio", effect: "charm", radius: 2.6, color: "#f2c230", shape: "square", size: .22,
      say: "The radio plays Rama's name. The demons can't come near you now." },
    cane: { label: "cane: Rama", short: "cane", plural: "cane", effect: "charm", radius: 2.6, color: "#f6e7b0", shape: "tri", size: .24,
      say: "The cane with Rama's name written all over it. The demons can't come near you now." },
    herb: { label: "sanjeevani", short: "herb", effect: "herb", revive: 2, color: "#5ac85a", shape: "hex", size: .2, say: "The sanjeevani herb! Your fainted goats wake up." }
  },
  clear: { charm: "Kelly's rule: the only way through the demons is Rama's name. Pick up the radio or the cane first." },
  penText: "It opens once you hold the radio or the cane (Kelly's rule).", penSrc: "Kelly's rule",
  penOpenSay: "Rama's name is with you: the pen is open.",
  intro: [
    { focus: "god", title: "Hanuman", src: "AI assumption", text: "Son of the wind. He leaps from place to place, and every so often he lifts the hill and sets it down somewhere else, so the paths change. Goats near him take courage. Now and then the wind blows everyone along." },
    { focus: "mob:demon", title: "Demons", src: "Kelly's rule (how they move is an AI assumption)", text: "Demons stand in the passes. They chase you and knock you back, and they frighten your goats. You can't get past them on your own." },
    { focus: "pickup:radio", title: "Rama's name", src: "Kelly's rule", text: "The only way through is Rama's name: the radio that plays it being chanted, or the cane with Rama's name written all over it. Either one keeps the demons out of its golden circle." },
    { focus: "pickup:herb", title: "Sanjeevani herb", src: "AI assumption", text: "The healing herb Hanuman carried a mountain to bring. It wakes fainted goats and brings back two that were lost." }
  ]
};
const HANUMAN_EVENTS = (hill, wind) => [
  // AI assumption: he moves the hill: the h tiles open and the u tiles close, then back
  { type: "shift", name: "hill", a: "hillA", b: "hillB", first: hill, every: hill, pop: "He lifts the hill!", say: "Hanuman lifted the hill and set it down somewhere else. The paths have changed." },
  // AI assumption: Vayu's wind
  { type: "wind", name: "wind", first: wind, every: wind + 8, dur: 5, force: .9, label: "wind", say: "The wind of Vayu! It pushes you and your goats along." }
];
window.LEVELS = [
  {
    name: "The foothills", difficulty: "Easy", time: 150,
    god: { leap: 18 }, mobs: { demon: { speed: 1.3 } },
    events: HANUMAN_EVENTS(20, 22),
    map: [
      "###################",
      "#@XXY#....,,,,#..g#",
      "#.##.I.I#.#.#.I.#I#",
      "#....#.d..I.#..d..#",
      "##I.###.###.#I###.#",
      "#g..hhh....G..#PP.#",
      "#.#.uuu.I#.##.#PP.#",
      "#.I...#..m.dm.###F#",
      "#.###.I.##I.#.....#",
      "#...d...IJ..I.##.##",
      "#.I##I#.#.I##..#X##",
      "#g..,,,Z..g.S#g.,g#",
      "###################"
    ]
  },
  {
    name: "The herb mountain", difficulty: "Medium", time: 180,
    god: { leap: 16 },
    events: HANUMAN_EVENTS(20, 20),
    map: [
      "#######################",
      "#gX..#...,,,,,...#...g#",
      "#.##.#.#.I####.I.#.#.##",
      "#..#...#...d...#...#.g#",
      "#I.###I#.###I#.#####F##",
      "#...hhhh...G.......d..#",
      "#.#.uuuu.#####.##I.#I.#",
      "#.#......#PP...Ig..#S.#",
      "#.#I##.#.#PP.#.#.####.#",
      "#@.Y.#.#.###.I...#....#",
      "#.I#.#.I..d..#.#.I.##.#",
      "#..#...###mI##.#...#X.#",
      "##.#I#...m.,,,,.d#I##.#",
      "#g...S#Z###g#J##..g#Xg#",
      "#######################"
    ]
  },
  {
    name: "The road to Lanka", difficulty: "Hard", time: 210,
    god: { leap: 14 }, mobs: { demon: { speed: 1.6, huntHero: 4.5 } },
    events: HANUMAN_EVENTS(18, 18),
    map: [
      "###########################",
      "#@..I.......#g....,,,,#S.g#",
      "#.#.#.#####.#.###.##.##I#.#",
      "#.#Y..#...#...#...#X.d....#",
      "#.#####.#.###I#.#.#####.#.#",
      "#.....#.Ig..d...#.....#.#.#",
      "##I.#.#.###.###.##I##.#.#.#",
      "#g..#.....#hhhh.......#...#",
      "#.###.###.#uuuu.###.#I#.###",
      "#...#.#X#.......#G..#.....#",
      "#.I.#.#X#.#####.#.#.#.###.#",
      "#.#.g.#...#PP.#.I.#...#d..#",
      "#.#####.#I#PP.#...###.#.#.#",
      "#...dmm...###.#.#.g.#...#.#",
      "#I#.###.#.....#.#.#.###.I.#",
      "#g..#...#.###dI...#...#.#g#",
      "#.#.#.###.#J#F#.###.#.#.#.#",
      "#S#..Z..,,,,..,,,,..Ig..#g#",
      "###########################"
    ]
  }
];
