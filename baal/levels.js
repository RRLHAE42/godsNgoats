// ============================================================
//  BAAL  —  three mazes of fields and storms, made for this level: easy, medium and hard.
//    #  hedge   .  grass path   m  mud   P  pen, 2 x 2, gate on the right
//    Q  where Baal starts   @  shepherd start   g  goat
//  Kelly's rules (Dec 23): Baal "has got like a bunch of taunts that basically change the weather and give you
//  effects throughout where it'll flood, there'll be drought, the wheat'll die". She drew six: rainmaker, storm,
//  drought curse, goat charge, lightning strike and thunder voice. Goats borrowed from Pan for now.
//  AI assumption: what each taunt does (rain: shallow flood; storm: deep flood with islands; drought: cracked
//  ground, dead wheat, heat slows everyone; charge: he runs at you in a straight line; lightning: strikes marked
//  rings near goats; thunder voice: scatters goats near him), and every number: first/every (seconds between
//  taunts), rain, hold, drought (seconds), heat (speed in drought), charge (speed), bolts, warn, voice (tiles).
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//  Every map has the shared kit (terrain/terrain.js TERRAIN.kit, checked by kitcheck.js):
//    #  hedge: every wall and the border
//    X  obstacle: one of Kelly's Baal props (altar, amphora, bull, wheat, brazier, ram pillar, boulders, pit, bramble, ruin, post)
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen)
//    m  mud (slow ground)
//  AI assumption: how many of each (3+ obstacles, 1+ fence, 1 shrine on Easy and 2 on Medium and Hard, 1+ slow patch),
//  and where each sits. Dec 23 cleanup (AI assumption): one-tile hedge blobs joined to a hedge run or made obstacles,
//  open 2 x 2 plazas closed with a hedge or an obstacle.
// ============================================================
window.LEVELS = [
  {
    name: "Baal's wheat fields", difficulty: "Easy",
    seasons: false, time: 150,
    god: { speed: 0.6, range: 7, first: 12, every: 20, rain: 7, hold: 6, drought: 10, heat: 0.8, charge: 6, bolts: 2, warn: 1.4, voice: 4 },
    croc: { flood: 0 },
    map: [
      "###################",
      "#@I...#mmX#g.....X#",
      "#.I.I.I.###F###gI##",
      "#...#.g...I......X#",
      "#.#I#.I##.#.#######",
      "#..SI....g.mmmm...#",
      "#.I##.#I#QI.I####.#",
      "#...g.....#..X#PP.#",
      "#.###.##I##.###PP.#",
      "#.....I......X###.#",
      "#.I####.I#I.#####.#",
      "#..g........#X....#",
      "###################"
    ]
  },
  {
    name: "The storm terraces", difficulty: "Medium",
    seasons: false, time: 180,
    god: { speed: 0.6, range: 7, first: 12, every: 18, rain: 8, hold: 7, drought: 11, heat: 0.75, charge: 6.5, bolts: 3, warn: 1.3, voice: 4.5 },
    croc: { flood: 0 },
    map: [
      "#######################",
      "#@#XX.............#..X#",
      "#.###.###.#I###I#.#.I##",
      "#.....#X..#.......F...#",
      "#.##I.#####.#g#######.#",
      "#...........I.mm.X#PP.#",
      "##Ig#.###I#g###.###PP.#",
      "#...#......Q..#...###.#",
      "#.###gI##gI##.#.I.#...#",
      "#mmS#.........g.#...#.#",
      "#.I##I#.#####.I##.###.#",
      "#........X#........X#.#",
      "####I.#####.I.###.I##.#",
      "#g.....S#X..#g....mm..#",
      "#######################"
    ]
  },
  {
    name: "The high place of Baal", difficulty: "Hard",
    seasons: false, time: 210,
    god: { speed: 0.6, range: 7, first: 12, every: 16, rain: 9, hold: 8, drought: 12, heat: 0.7, charge: 7, bolts: 4, warn: 1.2, voice: 5 },
    croc: { flood: 0 },
    map: [
      "###########################",
      "#@..#XX...............XX#X#",
      "###.###.####I####.###.###X#",
      "#........g.m....#.........#",
      "#.I##.#.###m###.#####.#.###",
      "#...#g#...I......g....I..X#",
      "#.#.#.I.#.#.#g###.###.#.###",
      "#.#.#...#...#...#.....#..m#",
      "#gI.###.###.###.#.###.###m#",
      "#.#.....g.I.g.#.#.........#",
      "#.###.I##.###Q#.##I.#.###F#",
      "#......X#.....#...g.#.#PP.#",
      "#.###.#####.#######.I.#PP.#",
      "#..S#mmX#....g#...#...###.#",
      "#.###.###.#.I.#.#.#.#.#X#.#",
      "#.....#...#.#...#...#.....#",
      "###.#.#.#.#.###.I.###.#####",
      "#...I...#.#...............#",
      "#.#######.#I#.###.######I.#",
      "#.g........S#.............#",
      "###########################"
    ]
  }
];
