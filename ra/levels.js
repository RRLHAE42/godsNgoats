// ============================================================
//  RA  —  Egyptian pack, placeholder level on the shared engine (../ph/engine.js).
//  Three mazes made for Ra: desert by day; by night the Duat, the underworld, with its twelve gates, one for each hour.
//    #  hedge (maze kit)   .  sand path (desert land)   q  quicksand (slow ground)   P  pen, 2 x 2, gate on the right
//    @  shepherd start   g  goat   G  Ra's sun barque   a  Apep, the chaos serpent   o  a gate of the Duat (twelve a map)
//
//  AI assumption (spec, Figma "Egyptian" pack): "Day and night. By day the sun barque lights the whole map. By night the
//  light shrinks to the barque... Goats wander off in the dark and follow the barque's light... Stays close to the barque
//  at night... Apep, the chaos serpent, tries to swallow the barque and its light... Pass all 12 night gates and pen the
//  goats at dawn." That the gates open only at night and in any order, the eclipse, the small light on the shepherd and
//  every number below are AI assumptions too.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//    #  hedge (Kelly's hedge art, toned to the land: AI assumption)   X  obstacle: a PLACEHOLDER labeled rock
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen;
//       AI assumption: while the pen still waits for its clear rule, the shrine only calms them)   q  quicksand (slow ground)
//  AI assumption: each maze is generated from a seed (/home/user/egy/ra.py), then checked by phcheck.js and kitcheck.js.
// ============================================================
window.GOD = {
  id: "ra", name: "Ra", realm: "the desert by day and the Duat by night",
  blurb: "Ra, the sun god, sails his barque across the sky by day and through the Duat, the underworld, by night, fighting the serpent Apep every night.",
  rule: "AI assumption (spec): pass all twelve gates of the night, then pen your goats at dawn.",
  goalText: "The pen opens at dawn, once you have passed all twelve night gates.",
  search: "A placeholder test level from a browser game about a shepherd herding fainting goats through the realms of gods. Ra's desert by day and the Duat by night: at night the light shrinks to the sun barque, goats wander off in the dark and follow its light, the serpent Apep tries to swallow the light, and the shepherd passes the twelve gates of the night to bring the dawn and open the pen. Placeholder shapes, easy, medium and hard maps.",
  rules: [
    { src: "AI assumption", text: "Day and night take turns. By day the whole map is lit. By night it goes dark except around Ra's barque, with a small light around you." },
    { src: "AI assumption", text: "Twelve gates of the Duat stand in the maze, one for each hour of the night. They open only at night; walk through each one, in any order." },
    { src: "AI assumption", text: "Once you have passed all twelve, dawn comes for good and the pen opens." },
    { src: "AI assumption", text: "At night, goats out of the light get uneasy and following goats can lose you in the dark. Goats within 6 tiles of the barque walk toward its light." },
    { src: "AI assumption", text: "Apep, the chaos serpent, hunts goats and at night goes for the barque. If he reaches it, the light goes out for 5 seconds. Walk straight at him to drive him back." },
    { src: "AI assumption", text: "Ground from the shared terrain pack: sand paths, quicksand as the slow ground. 6, 8 and 10 goats; 3, 3½ and 4 minutes." }
  ],
  land: "desert", hedge: "dry",
  look: { wall: "#9a7a4a", mini: "#e4c98e", god: "#e8a020", godFill: "#fff0c0", bg: "#3a2e1e" },
  legend: {
    a: { tile: "floor", mob: "apep" }, o: { tile: "floor", pickup: "gate" }
  },
  // AI assumption: the barque sails a part of the maze, a little slower than you walk
  god: { label: "Ra's barque", speed: 0.6, range: 7, mark: "sun barque" },
  // AI assumption: the night. light: the barque's light radius; heroLight: yours; fear: goats out of the light, a second;
  // lose: the chance a second that a goat following you out of the light loses you; call: goats this close walk to the light
  night: { light: 3.2, heroLight: 1.5, fear: 18, lose: .25, call: 6, eclipse: 5 },
  mobs: {
    apep: { role: "chaser", label: "Apep", shape: "diamond", fill: "#5a2a6a", color: "#5a2a6a", size: .38, speed: 1.05, sight: 3.5, post: 6, strike: 0.9, scare: 1.8, fright: 18, shoo: 1.2, rest: 7, eatSay: "was swallowed by Apep" }
  },
  pickups: { gate: { label: "gate of the night", short: "", plural: "gates of the night", color: "#f2c230", shape: "square", size: .12, pop: "gate!", say: "You passed a gate of the Duat ({n} of 12)." } },
  clear: { pickups: { gate: 12 }, pickupsWhy: "Pass {n} more {what}. The pen opens at dawn." },
  penText: "It opens at dawn, after you pass all twelve night gates (AI assumption, from the spec).", penSrc: "AI assumption",
  penOpenSay: "Dawn! Ra's barque rises and the pen is open.",
  startSay: "Day in the desert. Find your goats before night comes.",
  intro: [
    { focus: "god", title: "Ra's sun barque", src: "AI assumption (spec)", text: "By day the whole map is lit. By night the light shrinks to the barque, and goats near it walk toward its light. Stay close to it at night." },
    { focus: "pickup:gate", title: "The twelve gates of the night", src: "AI assumption (spec)", text: "One gate for each hour of the night. They open only at night: walk through all twelve, in any order, and dawn opens the pen." },
    { focus: "mob:apep", title: "Apep, the chaos serpent", src: "AI assumption (spec)", text: "He hunts your goats and at night tries to swallow the barque's light. Walk straight at him to drive him back." }
  ]
};
// AI assumption: day 14 seconds, night 24 seconds
const NIGHTS = (first, every, dur) => [{ type: "hook", name: "night", first, every, dur }];
window.LEVELS = [
  {
    name: "The western desert", difficulty: "Easy", time: 180,
    events: NIGHTS(8, 38, 24),
    map: [
      "###################",
      "#@I....qqq....o.#X#",
      "#.#q####I##I#.I.#g#",
      "#..q#.....Xo..#..o#",
      "#.#qI.#I#I#.#####.#",
      "#.I...X..o....#PP.#",
      "#.#####.####Io#PP.#",
      "#.......FGo....##g#",
      "#I#I#.I.I.####I####",
      "#a..#.#.#.#o..g..o#",
      "#oI##.#.Ig#.I###I.#",
      "#..o....o.S.go..g.#",
      "###################"
    ]
  },
  {
    name: "The gates of the Duat", difficulty: "Medium", time: 210,
    events: NIGHTS(8, 38, 24),
    map: [
      "#######################",
      "#PP.og..og.o..X.qqq...#",
      "#PP.#####I###gI.###.#.#",
      "###o#Xo.....#.#...#.I.#",
      "#######.###o#.#.I.#.#.#",
      "#.g.oqI.#gI.F...#.#...#",
      "#o###q#.#S#.#.#.#.#.###",
      "#.Xogq.o...G#.I.#.#...#",
      "#g########I##.#.#.##I.#",
      "#.S....a..............#",
      "#o#.I######I######I##.#",
      "#.#.g.................#",
      "#.#.##I###I.##I####I#.#",
      "#o...................@#",
      "#######################"
    ]
  },
  {
    name: "Apep's coils", difficulty: "Hard", time: 240,
    mobs: { apep: { speed: 1.15 } },
    events: NIGHTS(8, 36, 24),
    map: [
      "###########################",
      "#o#g..S.#.qqq..o.g....o...#",
      "#.#.###.#I#####.#########g#",
      "#.o.Ig.o.g......Xo..g.#o..#",
      "#.#.#############.I.#.#.#.#",
      "#S#..o........g..G#.#.o.I.#",
      "#.#####I###g###.#.#.#####.#",
      "#o.go..g.o..F...#.X..a..X.#",
      "##I##############.#####.#.#",
      "#...........#PP.........#.#",
      "#.#######I###PP.###I###.#.#",
      "#.#qqq..#....##.......#..a#",
      "#.#.#.###.###.#.#####.#.I.#",
      "#...#.....#.#.I.#...#...#.#",
      "#.####I##.I.#.#.###.###.#.#",
      "#...........#.#...........#",
      "#I#####.#####.###.#I#####.#",
      "#@........................#",
      "###########################"
    ]
  }
];
