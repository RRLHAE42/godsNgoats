// ============================================================
//  AH PUCH  —  three mazes of Xibalba, the Maya underworld, made for this level: easy, medium and hard.
//    #  hedge   .  stone path   q  quicksand   P  pen, 2 x 2, gate on the right
//    Q  where Ah Puch starts   @  shepherd start   g  goat
//  Kelly's rules (Dec 23): Ah Puch walks; "the owl picks up goats and flies them around to other places on the map".
//  AI assumption: goats inside his circle grow afraid (radius, dread); the owl's timing (first, every), speeds
//  (speed, carry), how far it carries a goat (far, tiles) and how close you must stand to stop it (guard).
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//  Every map has the shared kit (terrain/terrain.js TERRAIN.kit, checked by kitcheck.js):
//    #  hedge: every wall and the border
//    X  obstacle: a PLACEHOLDER carved stone (AI-drafted, until Kelly draws Ah Puch's props)
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen)
//    q  quicksand (slow ground)
//  AI assumption: how many of each (3+ obstacles, 1+ fence, 1 shrine on Easy and 2 on Medium and Hard, 1+ slow patch),
//  and where each sits. Dec 23 cleanup (AI assumption): one-tile hedge blobs joined to a hedge run or made obstacles,
//  open 2 x 2 plazas closed with a hedge or an obstacle.
// ============================================================
window.LEVELS = [
  {
    name: "The bone road", difficulty: "Easy",
    seasons: false, time: 150,
    god: { speed: 0.55, range: 7, radius: 2.2, dread: 14 },
    croc: { flood: 0 },
    owl: { first: 10, every: 18, speed: 4, carry: 3, far: 8, guard: 1.2 },
    map: [
      "###################",
      "#@...........g..#g#",
      "###.#.#####.###.#.#",
      "#X..#........X#...#",
      "###g#############.#",
      "#.............#PP.#",
      "#.###.###Q#.###PP.#",
      "#...#.#Sg.#qq.###F#",
      "#.#.#.###.#.#g##X.#",
      "#.#.#...#...#...#.#",
      "#.#.###.#.###.#.#.#",
      "#...g......qq.#...#",
      "###################"
    ]
  },
  {
    name: "The house of bats", difficulty: "Medium",
    seasons: false, time: 180,
    god: { speed: 0.6, range: 7, radius: 2.4, dread: 16 },
    croc: { flood: 0 },
    owl: { first: 10, every: 15, speed: 4.3, carry: 3.2, far: 9, guard: 1.2 },
    map: [
      "#######################",
      "#@#.......g......qq..q#",
      "#.#.###.###.###.#.###q#",
      "#...#S#.....#X#g#.....#",
      "#.###g###.###X#.#.#.#.#",
      "#...........#.#...#.#.#",
      "#.#####.###.#.###g#.#.#",
      "#.....#....Q..........#",
      "#.###.#########g#.###F#",
      "#...#.....#.....#.#PP.#",
      "#.#.#.###g#.###.#.#PP.#",
      "#.#.....#...g...#.###.#",
      "#.###.#.#.###.#.#.#X#.#",
      "#.....#S#.....#......g#",
      "#######################"
    ]
  },
  {
    name: "The halls of Xibalba", difficulty: "Hard",
    seasons: false, time: 210,
    god: { speed: 0.65, range: 7, radius: 2.6, dread: 18 },
    croc: { flood: 0 },
    owl: { first: 10, every: 12, speed: 4.6, carry: 3.4, far: 10, guard: 1.1 },
    map: [
      "###########################",
      "#@.S#.......#............X#",
      "#.###.#####g#.###.###.#####",
      "#...#g..#.................#",
      "#.###.###.###.#####.###.###",
      "#........q......#.....#...#",
      "#########q###.#.#.#######.#",
      "#.............#.#...#.#PP.#",
      "#.#####.###.#.#.#.###.#PP.#",
      "#...#.......#Q..#g....###.#",
      "###.###.#.#########.#.#...#",
      "#......g#......q....#...#.#",
      "#.###.#######g#q#####.###g#",
      "#......S#.....#.#g..F.....#",
      "#.#g#####.###.#.###.#.###.#",
      "#.#.#X......#.#.....#.....#",
      "#.#.#####.#.#.#.#.#.###.###",
      "#...#.....#.....#.#.g.#...#",
      "#.###.#.###.#####.###.#.###",
      "#.....#.g.............#..X#",
      "###########################"
    ]
  }
];
