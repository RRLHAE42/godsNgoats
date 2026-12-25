// ============================================================
//  SHIVA  —  Hindu pack, placeholder level on the shared engine (../ph/engine.js).
//  Three mazes made for Shiva: snowy Kailash above, cremation grounds below, the Ganga running down as a river.
//    #  hedge (maze kit)   .  snow path   ,  ash ground (cremation grounds)   R  the Ganga (too deep to cross)
//    P  pen, 2 x 2, gate on the right   @  shepherd start   g  goat   G  Shiva   N  Nandi the bull
//    c  snake   k  gana (one of Shiva's creatures)   b  bhuta (skeleton)
//    x  a wall that cracks open on the drum beat   y  a path that closes on the drum beat (they swap)
//
//  Kelly's rule (Dec 23, her words): "think about going through snakes, caricatures [creatures], skeletons. The only
//  way you can clear is if you take the ride on a bull. So you have to find a bull to clear the level."
//    -> snakes, ganas and bhutas roam the maze; the pen only takes goats while you ride Nandi.
//  AI assumption (spec, Figma "Hindu" pack): the tandava drum beat that swaps the x and y walls, the third eye
//  that burns a lane through the walls for a few seconds, the river, that riding Nandi calms your goats and keeps
//  the creatures back (Shiva is Pashupati, lord of animals). Every number below is an AI assumption.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//    #  hedge (Kelly's hedge art, toned to the land: AI assumption)   X  obstacle: a PLACEHOLDER labeled rock
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen;
//       AI assumption: while the pen still waits for its clear rule, the shrine only calms them)   m  mud (slow ground)
//  AI assumption: the counts and where each piece sits (kitcheck.js); stray one-tile walls joined or made rocks,
//  open 2 x 2 plazas closed with a hedge or a rock.
// ============================================================
window.GOD = {
  id: "shiva", name: "Shiva", realm: "Mount Kailash and the cremation grounds below it",
  blurb: "Shiva, lord of the cosmic dance and of animals, keeps Mount Kailash. His drum reshapes the maze, and snakes, creatures and skeletons roam it.",
  rule: "Kelly's rule: the only way to clear is on the back of Nandi the bull. Find him and ride him.",
  goalText: "The pen opens only while you ride Nandi.",
  search: "A placeholder test level from a browser game about a shepherd herding fainting goats through the realms of gods. Shiva's realm: snowy Mount Kailash and the cremation grounds, with the Ganga as a river. Snakes, creatures and skeletons roam the maze; find Nandi the bull and ride him to open the pen. Placeholder shapes, easy, medium and hard maps. Like a top-down maze or herding arcade game.",
  kelly: '"think about going through snakes, caricatures [creatures], skeletons. The only way you can clear is if you take the ride on a bull. So you have to find a bull to clear the level."',
  rules: [
    { src: "Kelly's rule", text: "Snakes, creatures (ganas) and skeletons (bhutas) roam the maze." },
    { src: "Kelly's rule", text: "The only way to clear is to find the bull Nandi and ride him: the pen takes goats only while you ride." },
    { src: "AI assumption", text: "Each creature has a red strike ring; a goat inside it is taken. Walk straight at one to drive it back. They keep to their own part of the maze." },
    { src: "AI assumption", text: "Riding Nandi is a little slower, calms goats near you, and the creatures keep away from him (Shiva is Pashupati, lord of animals)." },
    { src: "AI assumption", text: "Shiva's drum (the tandava) swaps two sets of walls every 10 to 12 seconds; his third eye burns a row or column of walls open for 7 seconds; goats near Shiva calm down." },
    { src: "AI assumption", text: "Ground from the shared terrain pack: snow paths on Kailash, ash on the cremation grounds, the Ganga as deep water. 6, 8 and 10 goats; about 2½, 3 and 3½ minutes." }
  ],
  land: "winter-meadow", alt: "ash-floor", altKind: "path",
  look: { wall: "#5d6270", mini: "#eef3f7", altMini: "#8d8a86", god: "#3a7bd5", godFill: "#dce8ff", bg: "#2a3240" },
  legend: {
    N: { tile: "floor", mount: true },
    c: { tile: "floor", mob: "snake" }, k: { tile: "floor", mob: "gana" }, b: { tile: "alt", mob: "bhuta" },
    x: { tile: "wall", group: "danceA" }, y: { tile: "floor", group: "danceB" }
  },
  groups: {
    danceA: { closed: "wall", open: "floor", look: "crack" },   // AI assumption: the tandava swaps these two sets
    danceB: { closed: "wall", open: "floor", look: "crack" }
  },
  // AI assumption: Shiva walks Kailash; goats near him calm down (Pashupati, lord of animals)
  god: { label: "Shiva", speed: 0.4, range: 5, aura: { radius: 2, fear: -25 } },
  mobs: {
    // Kelly's rule: snakes, creatures, skeletons. AI assumption: chasers with a red strike ring; walk at one to drive it back
    snake: { role: "chaser", label: "snake", shape: "tri", fill: "#6b8f2a", color: "#6b8f2a", speed: 1.0, sight: 4, post: 5, strike: 0.95, scare: 1.8, fright: 18, shoo: 1.1, rest: 7, eatSay: "was taken by a snake" },
    gana:  { role: "chaser", label: "gana", shape: "hex", fill: "#7a5ab0", color: "#7a5ab0", speed: 1.35, sight: 4.5, post: 6, strike: 1.0, scare: 2, fright: 20, shoo: 1.1, rest: 7, eatSay: "was carried off by a gana" },
    bhuta: { role: "chaser", label: "skeleton", shape: "diamond", fill: "#e0d8c6", color: "#c8c0b0", speed: 0.9, sight: 5, post: 5, strike: 1.1, scare: 2.2, fright: 22, shoo: 1.1, rest: 8, eatSay: "was taken by a skeleton" }
  },
  // Kelly's rule: "you have to find a bull". AI assumption: riding is a little slower, calms goats near you, and the creatures keep 2.4 tiles away
  mount: { label: "Nandi", fill: "#f4f0e6", color: "#f4f0e6", shape: "square", speed: 0.92, calm: 3, calmRate: 40, scare: 2.4,
    mountPop: "Nandi!", mountSay: "You are riding Nandi. Your goats calm down, the creatures keep back, and the pen will take your goats now." },
  // Kelly's rule: "The only way you can clear is if you take the ride on a bull."
  clear: { mount: "Kelly's rule: the only way to clear is on Nandi's back. Find the bull and ride him, then the pen opens." },
  penText: "It opens only while you ride Nandi (Kelly's rule).", penSrc: "Kelly's rule",
  penOpenSay: "You ride Nandi: the pen is open. Lead your goats in.",
  intro: [
    { focus: "god", title: "Shiva", src: "AI assumption", text: "Lord of the cosmic dance and of animals. On each beat of his drum, parts of the maze crack open and others close. Now and then his third eye burns a lane through the walls for a few seconds." },
    { focus: "mob:snake", title: "Snakes, creatures and skeletons", src: "Kelly's rule (the rings and speeds are an AI assumption)", text: "Snakes, ganas and bhutas (skeletons) roam the maze. Each has a red ring: a goat inside it is taken. Walk straight at one to drive it back." },
    { focus: "mount", title: "Nandi the bull", src: "Kelly's rule: find the bull and ride him", text: "The only way to clear this level is on Nandi's back. Find him and ride him. While you ride, your goats stay calm and the creatures keep away (AI assumption)." }
  ]
};
const SHIVA_EVENTS = (beat, eye) => [
  // AI assumption: the tandava drum beat swaps the x and y walls; nobody is ever shut inside a wall
  { type: "shift", name: "tandava", a: "danceA", b: "danceB", first: beat, every: beat, pop: "Drum beat!", say: "Shiva's drum: the maze cracks open here and closes there." },
  // AI assumption: the third eye burns one row or column of walls open for `dur` seconds (never the border or the pen)
  { type: "beam", name: "third eye", first: eye, every: eye + 10, dur: 7, pop: "Third eye!", say: "Shiva's third eye burned a lane through the walls. It closes again soon." }
];
window.LEVELS = [
  {
    name: "The foot of Kailash", difficulty: "Easy", time: 160,
    mobs: { gana: { speed: 1.2 } },
    events: SHIVA_EVENTS(12, 25),
    map: [
      "###################",
      "#@.....#..mm.,,,,g#",
      "#.####.#.##I.#I##,#",
      "#....#...#G..x.X#,#",
      "###I.###I#.X.###.,#",
      "#g...y...R...#PP.,#",
      "#.I##FI#.R.#.#PP.,#",
      "#...#..N.R.#.###.,#",
      "#I#.I.##I#...x...I#",
      "#c....IbSR.I##I#.,#",
      "#.#I.##.XR.,,,,,kI#",
      "#g.....y.R.Ig#g#.g#",
      "###################"
    ]
  },
  {
    name: "Where the Ganga falls", difficulty: "Medium", time: 190,
    events: SHIVA_EVENTS(11, 22),
    map: [
      "#######################",
      "#g..I.......#@......Ig#",
      "#.#.#.###I#.#.###I#.#.#",
      "#.#...I...#...#.b.#.g.#",
      "#S###.#.#m##I##.#.##I.#",
      "####X.x.#.F.G...I..y..#",
      "#PP.#I###m#R#I#.###X###",
      "#PP...#...#R#k.....#Sc#",
      "###.#.I.###R#.###.I##.#",
      "#...I...#gXR..#N#..x..#",
      "#.I####.#.#R#.#.#.##I.#",
      "#..b..y.#.#R#...#.#...#",
      "#.###.#I#.#R###.I.#.#.#",
      "#g......,,,,,,g.#g..#g#",
      "#######################"
    ]
  },
  {
    name: "The burning grounds", difficulty: "Hard", time: 220,
    mobs: { gana: { speed: 1.5 }, bhuta: { speed: 1.0 } },
    events: SHIVA_EVENTS(10, 20),
    map: [
      "###########################",
      "#@...S#X......,,,,,,IS...g#",
      "####.#.I.#####,###,####.I.#",
      "#g...#.#...#g.,..#,..#..#.#",
      "#.I###.###.I.##I.#,###.##.#",
      "#....x...#...#G..I,,,,y...#",
      "#.##.###.###.#.###R####.#.#",
      "#..#...#..b#...#.XR..kI.#.#",
      "##.###.#.#.###.#.#R#.##.#.#",
      "#...m..I.#g....#.#R#g...#.#",
      "#.###y##.#####.#.#R#I#.#..#",
      "#.#...m..F...N...#R#.c.#.##",
      "#.#.###.#####.####R#.#.#..#",
      "#...#g#.#..cI...x.R..#.##.#",
      "###.#.#.#.###.###.R###.##.#",
      "#.....#...#PP.#...,,,,..Ig#",
      "#.#I#.#####PP.#.###I#.###.#",
      "#g.......b###.........gX#g#",
      "###########################"
    ]
  }
];
