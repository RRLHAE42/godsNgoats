// ============================================================
//  BAAL  —  three mazes of fields and storms, made for this level: easy, medium and hard.
//    #  wall or obstacle   .  grass path   m  mud   P  pen, 2 x 2, gate on the right
//    Q  where Baal starts   @  shepherd start   g  goat
//  Kelly's rules (Dec 23): Baal "has got like a bunch of taunts that basically change the weather and give you
//  effects throughout where it'll flood, there'll be drought, the wheat'll die". She drew six: rainmaker, storm,
//  drought curse, goat charge, lightning strike and thunder voice. Goats borrowed from Pan for now.
//  AI assumption: what each taunt does (rain: shallow flood; storm: deep flood with islands; drought: cracked
//  ground, dead wheat, heat slows everyone; charge: he runs at you in a straight line; lightning: strikes marked
//  rings near goats; thunder voice: scatters goats near him), and every number: first/every (seconds between
//  taunts), rain, hold, drought (seconds), heat (speed in drought), charge (speed), bolts, warn, voice (tiles).
// ============================================================
window.LEVELS = [
  {
    name: "Baal's wheat fields", difficulty: "Easy",
    seasons: false, time: 150,
    god: { speed: 0.6, range: 7, first: 12, every: 20, rain: 7, hold: 6, drought: 10, heat: 0.8, charge: 6, bolts: 2, warn: 1.4, voice: 4 },
    croc: { flood: 0 },
    map: [
      "###################",
      "#@#...#mm.#g......#",
      "#.#.#.#.#.#.#.#g#.#",
      "#...#.g...#.......#",
      "#.#.#.###.#.#.#####",
      "#...#....g.mmmm...#",
      "#.#.#.###Q#.#.###.#",
      "#...g.....#...#PP.#",
      "#.###.#####.###PP.#",
      "#.....#.......###.#",
      "#.#####.###.####..#",
      "#..g........#.....#",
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
      "#@#...............#...#",
      "#.###.###.#######.#.#.#",
      "#.....#...#...........#",
      "#.#.#.#####.#g#######.#",
      "#...........#.mm..#PP.#",
      "#.#g#.#.###g###.#.#PP.#",
      "#...#......Q..#...###.#",
      "#.#.#g#.#g###.#.#.#...#",
      "#mm.#.........g.#...#.#",
      "#.#.###.#.###.###.###.#",
      "#.........#.........#.#",
      "#####.#.###.#.#.#.#.#.#",
      "#g......#...#g....mm..#",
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
      "#@..#...................#.#",
      "###.###.#.#######.#.#.#.#.#",
      "#........g.m....#.........#",
      "#.###.#.#.#m#.#.#####.#.#.#",
      "#...#g#...#......g....#...#",
      "#.#.#.#.#.#.#g#.#.###.#.#.#",
      "#.#.#...#...#...#.....#..m#",
      "#g#.###.###.###.#.###.###m#",
      "#.#.....g.#.g.#.#.........#",
      "#.###.#.#.###Q#.###.#.###.#",
      "#.......#.....#...g.#.#PP.#",
      "#.#.#.#.###.#######.#.#PP.#",
      "#...#mm.#....g#...#...###.#",
      "#.###.###.#.#.#.#.#.#.#...#",
      "#.....#...#.#...#...#.....#",
      "###.#.#.#.#.###.#.#.#.#.###",
      "#...#...#.#...............#",
      "#.#######.###.#.#.#.#####.#",
      "#.g.........#.............#",
      "###########################"
    ]
  }
];
