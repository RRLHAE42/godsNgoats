// ============================================================
//  PERSEPHONE  —  three maps: easy, medium and hard.
//  One row of letters per maze row.
//    #  hedge wall      .  path          F  fence (shepherd hops it, goats can't)
//    O  pond (water in summer, ice in winter)
//    S  shrine (goats brought here are sent to the pen)
//    P  pen, 2 x 2 (goats here are saved). Kelly's pen art has its gate on
//       the right, so only the column to the right of the pen is open; keep
//       hedges on its other three sides.
//    m  mud in summer, ice in winter (mud slows everyone, ice speeds them up)
//    M  where the Siren starts (she wanders from there)
//    E  where Persephone starts (she strolls the paths near there in summer;
//       goats in her circle multiply)
//    @  shepherd start      g  goat
//  Every path joins up, so you can walk the whole maze.
//  Layouts, goat counts, timings and Siren settings are AI assumption.
//  siren: radius in tiles, speed in tiles a second, range = how many
//  steps from her start she patrols. persephone: the same, plus every =
//  seconds between new goats while goats stand in her circle, max = the
//  most new goats she makes in a level (AI assumption).
//  time: seconds on the level clock; save as many goats as you can before it
//  runs out (Kelly's rule; the lengths are AI assumption).
//  pond: which of Kelly's pond pictures covers the pond ("medium" is
//  her rectangle, "large" her stepped pond; the map's O tiles follow it).
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//  Every map has the shared kit (terrain/terrain.js TERRAIN.kit, checked by kitcheck.js):
//    #  hedge: every wall and the border
//    X  obstacle: a boulder (Kelly's Tapio boulder, borrowed until Persephone's own props are drawn)
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen)
//    m  mud (ice in winter) (slow ground)
//  AI assumption: how many of each (3+ obstacles, 1+ fence, 1 shrine on Easy and 2 on Medium and Hard, 1+ slow patch),
//  and where each sits. Dec 23 cleanup (AI assumption): one-tile hedge blobs joined to a hedge run or made obstacles,
//  open 2 x 2 plazas closed with a hedge or an obstacle.
// ============================================================
window.LEVELS = [
  {
    name: "Persephone's garden", difficulty: "Easy",
    summer: 45, winter: 30, time: 150,
    siren: { radius: 2.5, speed: 0.6, range: 5 }, pond: "medium",
    persephone: { radius: 2, speed: 0.7, range: 5, every: 4, max: 4 },
    map: [
      "#################",
      "#@....g.#......##",
      "#.#####.#.####..#",
      "#.#g......#..M#.#",
      "#.#.###.###.###.#",
      "#...#S...mmm#...#",
      "###.#.#.OOOO#.#.#",
      "#g....#.OOOOF.#.#",
      "#.###.#...X.###.#",
      "#...g...X.g.#PP.#",
      "#.#####.S.###PP.#",
      "#.E.#.mm..g..##X#",
      "#################"
    ]
  },
  {
    name: "Persephone's garden", difficulty: "Medium",
    summer: 35, winter: 25, time: 180,
    siren: { radius: 3, speed: 0.8, range: 5 }, pond: "large",
    persephone: { radius: 2, speed: 0.7, range: 6, every: 5, max: 4 },
    map: [
      "#####################",
      "#@....g#.mmm.......##",
      "#.###.##.###.#####..#",
      "#.#g.......#.....M#.#",
      "#.#.###.##.#.###.##.#",
      "#...#S.mmm.....#....#",
      "###.#.#XOOOO.#.#.##.#",
      "#g...g#OOOOOO#...#..#",
      "#.###.#.OOOO.F.#.##.#",
      "#..X#....g..S..##PP.#",
      "#.###.#####g##.##PP.#",
      "#.g...#.E...g..F.##X#",
      "#####################"
    ]
  },
  {
    name: "Persephone's garden", difficulty: "Hard",
    summer: 28, winter: 22, time: 210,
    siren: { radius: 3.3, speed: 1.0, range: 8 }, pond: "large",
    persephone: { radius: 2, speed: 0.75, range: 6, every: 6, max: 4 },
    map: [
      "#########################",
      "#@....#...........#.....#",
      "#.###.#.###.#####.#.###.#",
      "#.#g.....S#.....M.#...#.#",
      "#.#.####.##.###.###.#.#.#",
      "#...#.mmm....#......#...#",
      "###.#.##F###.#.####.###.#",
      "#g..g.##OOOOX#....#....g#",
      "#.###.#OOOOOOF.#.##.###.#",
      "#...#.#XOOOO.###....#.#.#",
      "#.#.#mmm........#.#.#...#",
      "#.#.#####.##F##.#.#.##X##",
      "#...g...#.g.#.S.#..g.####",
      "#.#####.#.###.#####.#PP.#",
      "#g......#.....F.....#PP.#",
      "#.##g####.###.###.#####.#",
      "#.......E....mmm......g.#",
      "#########################"
    ]
  }
];
