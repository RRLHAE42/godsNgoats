// ============================================================
//  CERNUNNOS  —  three forest mazes: easy, medium and hard.
//    #  hedge     .  path     m  mud (slows you and your goats)
//    O  pond (2 x 2 small, 3 x 2 medium, 5 x 3 large)
//    P  pen, 2 x 2, gate on the right
//    K  where Cernunnos starts   G  where a ghost hound starts
//    @  shepherd start           g  goat
//  Kelly named the art; she gave no rules for this level, so every rule and number
//  here is AI assumption: the layouts, Cernunnos's calm circle and magic, how the
//  ghost hounds howl and chase, goat counts and the clock (time, in seconds).
//  cern:  radius, speed, range, first/every (seconds to his magic), calm (seconds the hounds stay quiet)
//  dog:   speed (walking), chase (running), chaseTime, sight (tiles), howl (tiles), fright, shoo (how close you
//         must get to chase it off), first/every (seconds between hunts)
// ============================================================
window.LEVELS = [
  {
    name: "The edge of the forest", difficulty: "Easy",
    seasons: false, time: 150,
    cern: { radius: 2.5, speed: 0.6, range: 7, first: 12, every: 20, calm: 6 },
    dog: { speed: 0.7, range: 7, chase: 3.0, chaseTime: 6, sight: 6, howl: 3, fright: 45, shoo: 1.0, first: 8, every: 18 },
    map: [
      "###################",
      "#@....#...........#",
      "#.###g###.#####.#.#",
      "#...#...#......m..#",
      "###.###.#.#.#.###m#",
      "#...#..g.G..#.#PP.#",
      "#.#g#.#.OO..###PP.#",
      "#.#.#.#.OO....###.#",
      "#.#.#.#.....#.#...#",
      "#.gK..#g..#.#.#.#.#",
      "#.#####.###.###.#m#",
      "#.......#....g...m#",
      "###################"
    ]
  },
  {
    name: "The deep green wood", difficulty: "Medium",
    seasons: false, time: 180,
    cern: { radius: 2.5, speed: 0.6, range: 7, first: 12, every: 20, calm: 6 },
    dog: { speed: 0.7, range: 7, chase: 3.3, chaseTime: 6, sight: 6, howl: 3, fright: 45, shoo: 1.0, first: 8, every: 16 },
    map: [
      "#######################",
      "#@....#.........#...g.#",
      "###.#.#.#.#####.#.#.#.#",
      "#......m#.....#...#m#.#",
      "#.#.###.###.#.#####.#.#",
      "#.#.#.m.#...g.........#",
      "#.#.#.###.###########G#",
      "#.#g#m#.g..G#...#.....#",
      "#.###m#.###.#.#.#.###.#",
      "#.......#.....#..g#PP.#",
      "#..OOO..#g#########PP.#",
      "#..OOO....#.......###.#",
      "#......##.#.###.#.##..#",
      "#....g.K.....g......m.#",
      "#######################"
    ]
  },
  {
    name: "Cernunnos's hunting ground", difficulty: "Hard",
    seasons: false, time: 210,
    cern: { radius: 2.5, speed: 0.6, range: 7, first: 12, every: 20, calm: 6 },
    dog: { speed: 0.7, range: 7, chase: 3.6, chaseTime: 6, sight: 6, howl: 3, fright: 45, shoo: 1.0, first: 8, every: 14 },
    map: [
      "###########################",
      "#@....#.gm......#.......#.#",
      "###.#.###.#.......###.#.#.#",
      "#.......#.#.OOOOO.#.#....g#",
      "#.###.#.#.#.OOOOO.#.#.###m#",
      "#.......g...OOOOO...#.m.#.#",
      "###m#.#.OO....g...#.#.#.###",
      "#..m#.#.OOm...#.#.....#...#",
      "#.###.#....####.#.###m###.#",
      "#.....#...#..G.g#..g#.#PPm#",
      "#.#####.#.#######.#.###PP.#",
      "#.#.....#.#..........g###.#",
      "#.#####.#.#.#####.#.#.#...#",
      "#...#...#.#g#...#.#G..#.#.#",
      "###.#K#.#.#.#.#.###.#.#.#.#",
      "#...#.......#.....#.#.....#",
      "#.###.###.###g#.#.#.#####.#",
      "#.#...#.........#.#m..#...#",
      "#.###.#.#######.#.###.#.###",
      "#.......#.............#g..#",
      "###########################"
    ]
  }
];
