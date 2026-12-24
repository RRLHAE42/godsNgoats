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
//  Dec 23 (Kelly): the wolves move as a pack, howl, split into three, chase down a goat and eat it; Cernunnos
//  poofs, the animals appear, and the goats come to him. AI assumption: call (steps goats come from), guard
//  (stand this close to the hunted goat to protect it), and the numbers below.
//  dog:   speed (walking), chase (running), chaseTime, sight (tiles), howl (tiles), fright, shoo (how close you
//         must get to chase it off), first/every (seconds between hunts)
//         spread (Dec 24): how far apart, in tiles, the wolves keep while they run around. Kelly (Dec 23): "it seems
//         like the dogs are a little on top of each other. So can you spread them out when they run around?" AI assumption: 1 tile.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//  Every map has the shared kit (terrain/terrain.js TERRAIN.kit, checked by kitcheck.js):
//    #  hedge: every wall and the border
//    X  obstacle: a boulder (Kelly's Tapio boulder, borrowed until Cernunnos's own props are drawn)
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen)
//    m  mud (slow ground)
//  AI assumption: how many of each (3+ obstacles, 1+ fence, 1 shrine on Easy and 2 on Medium and Hard, 1+ slow patch),
//  and where each sits. Dec 23 cleanup (AI assumption): one-tile hedge blobs joined to a hedge run or made obstacles,
//  open 2 x 2 plazas closed with a hedge or an obstacle.
// ============================================================
window.LEVELS = [
  {
    name: "The edge of the forest", difficulty: "Easy",
    seasons: false, time: 150,
    cern: { radius: 2.5, speed: 0.6, range: 7, first: 12, every: 20, calm: 6, call: 10 },
    dog: { speed: 0.7, range: 7, chase: 2.6, chaseTime: 7, sight: 6, howl: 3, fright: 45, shoo: 1.0, guard: 1.2, spread: 1.0, first: 10, every: 22 },
    map: [
      "###################",
      "#@....#X.........X#",
      "#.###g###.#####.###",
      "#...#...#......mF.#",
      "###.###.#.###.###m#",
      "#...#..g.G..#.#PP.#",
      "#.#g#.#.OO.####PP.#",
      "#.#.#.#.OO....###.#",
      "#.#.#.#...#.#.#...#",
      "#.gK..#g#S#.#X#.#.#",
      "#.#####.###.###.#m#",
      "#.......#....g...m#",
      "###################"
    ]
  },
  {
    name: "The deep green wood", difficulty: "Medium",
    seasons: false, time: 180,
    cern: { radius: 2.5, speed: 0.6, range: 7, first: 12, every: 20, calm: 6, call: 10 },
    dog: { speed: 0.7, range: 7, chase: 2.8, chaseTime: 7, sight: 6, howl: 3, fright: 45, shoo: 1.0, guard: 1.2, spread: 1.0, first: 10, every: 20 },
    map: [
      "#######################",
      "#@...S#.........#...g.#",
      "###.###.#.#####.#.#.#.#",
      "#......m#...XX#...#m#.#",
      "#.#.###.###.#######.#.#",
      "#.#.#.m.#...g.........#",
      "#.#.#.###.###########G#",
      "#.#g#m#.g..G#...#.....#",
      "#.###m#.###.#.#.#.###.#",
      "#.......#.....#..g#PP.#",
      "##.OOO.##g#########PP.#",
      "#..OOO....#......S###F#",
      "#.X...###.#.###.#####.#",
      "#...#g.K.....g......m.#",
      "#######################"
    ]
  },
  {
    name: "Cernunnos's hunting ground", difficulty: "Hard",
    seasons: false, time: 210,
    cern: { radius: 2.5, speed: 0.6, range: 7, first: 12, every: 20, calm: 6, call: 10 },
    dog: { speed: 0.7, range: 7, chase: 3.0, chaseTime: 7, sight: 6, howl: 3, fright: 45, shoo: 1.0, guard: 1.2, spread: 1.0, first: 10, every: 18 },
    map: [
      "###########################",
      "#@...S#.gm..#.#.#.......#.#",
      "###.#####.#.......###.###.#",
      "#.......#.#.OOOOO.#.#....g#",
      "#.###.###.#.OOOOO.#.#.###m#",
      "#.......g...OOOOO...#.m.#.#",
      "###m#.#.OO.X..g.F.###.#.###",
      "#..m#.#.OOm..##.#.....#...#",
      "#.###.#....####.#.###m###.#",
      "#.....#.#.#..G.g#..g#.#PPm#",
      "#.#####.#.#######.#####PP.#",
      "#.#.....#.#..........g###.#",
      "#.#####.#.#.#####.#.###...#",
      "#...#...#.#g#..S#.#G..#.#.#",
      "###.#K###.#.#.#####.#.#.#.#",
      "#...#.......#.....#.#.....#",
      "#.###.###.###g###.#.#####.#",
      "#.#X..#.........#.#m..#...#",
      "#.###.#.#######.#.###.#.###",
      "#.......#.............#g.X#",
      "###########################"
    ]
  }
];
