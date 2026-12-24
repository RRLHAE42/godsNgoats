// ============================================================
//  HADES  —  three mazes of the underworld: easy, medium and hard.
//    #  hedge (thorns when Hades is alone, leaves when Persephone is there)
//    .  path          L  lava       O  river water (2 x 2 small, 4 x 2 medium, 6 x 3 large)
//    F  fence  V  corner fence (the shepherd hops them, goats can't)
//    S  shrine (sends goats to the pen)      P  pen, 2 x 2, gate on the right
//    C  where Cerberus starts   E  where Hades and Persephone start
//    @  shepherd start          g  goat
//  Kelly's rules: when Hades is alone his heart breaks and he poofs out of the frame;
//  he comes back with Persephone and the realm changes (thorns to leaves, lava glows
//  bright pink, then hardens over, the water and shrine change). Cerberus wanders and
//  eats goats like the Siren; when he howls, goats scatter. Hades' power turns every
//  goat into a skeleton for 10 seconds.
//  AI assumption: the layouts (lava sits on short cuts, so the long way round is always
//  open), how long each half lasts (together, alone), hardened lava is walkable and
//  molten lava is not, what skeleton goats do, the howl timing, circle sizes, speeds,
//  goat counts and the clock (time, in seconds).
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//  Every map has the shared kit (terrain/terrain.js TERRAIN.kit, checked by kitcheck.js):
//    #  hedge: every wall and the border
//    X  obstacle: a boulder (Kelly's Tapio boulder, greyed for the ash; borrowed until Hades' own props are drawn)
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen)
//    m  mud (AI assumption: underworld mud) (slow ground)
//  AI assumption: how many of each (3+ obstacles, 1+ fence, 1 shrine on Easy and 2 on Medium and Hard, 1+ slow patch),
//  and where each sits. Dec 23 cleanup (AI assumption): one-tile hedge blobs joined to a hedge run or made obstacles,
//  open 2 x 2 plazas closed with a hedge or an obstacle.
// ============================================================
window.LEVELS = [
  {
    name: "The gates of the underworld", difficulty: "Easy",
    time: 150, summer: 40, winter: 30,
    cerberus: { radius: 2.2, speed: 0.7, range: 7, howlEvery: 12, howl: 4.5 },
    hades: { speed: 0.6, range: 6, first: 10, every: 22, bones: 10, pink: 4 },
    map: [
      "###################",
      "#@....#X...mm....X#",
      "#L###g###.#####.###",
      "#L..#...#.L.......#",
      "###.###.#.###.###.#",
      "#...#....C..#.#PP.#",
      "#g#.#.#gOO.F###PP.#",
      "#.#.#.#.OO...g###g#",
      "#.###.#...#.#.#E..#",
      "#.....#.#.#.#X#.#.#",
      "#.#####.###.###.#.#",
      "#g......#S........#",
      "###################"
    ]
  },
  {
    name: "The river of the dead", difficulty: "Medium",
    time: 180, summer: 35, winter: 25,
    cerberus: { radius: 2.5, speed: 0.8, range: 7, howlEvery: 12, howl: 4.5 },
    hades: { speed: 0.6, range: 6, first: 10, every: 22, bones: 10, pink: 4 },
    map: [
      "#######################",
      "#@....#L........#.....#",
      "###LX.#L#.#####.#.#g#.#",
      "#...Vg..#S#..X#...#.#.#",
      "#.#.###.###.#######E#.#",
      "#.#.#...#..g........F.#",
      "#.#.#.###.###########.#",
      "#.#g#.#...#C#...#.....#",
      "#.###.#.###.#.#.#.###.#",
      "#.......#.....#...#PPg#",
      "##.OOOOg#.#########PP.#",
      "#..OOOO...#.....LL###.#",
      "#gX.....###.###.#####.#",
      "#...#S#..gm.m.........#",
      "#######################"
    ]
  },
  {
    name: "Hades' palace", difficulty: "Hard",
    time: 210, summer: 30, winter: 25,
    cerberus: { radius: 2.8, speed: 0.9, range: 7, howlEvery: 12, howl: 4.5 },
    hades: { speed: 0.6, range: 6, first: 10, every: 22, bones: 10, pink: 4 },
    map: [
      "###########################",
      "#@....#X....F.#.##.mm...#.#",
      "###L#.###.#........##.#.#.#",
      "#...#...#.#.OOOOOO..#.#...#",
      "#.###L#.#.#.OOOOOO.##.###.#",
      "#...F.#.V...OOOOOO..#...#S#",
      "###.#.#.OO.L......g##.#.###",
      "#.g.#.#.OO...##.#.#...#...#",
      "#.###.#....####.#.###.###.#",
      "#....g#.#.#..C.g#..g#.#PP.#",
      "#.#####.#.#######L#####PP.#",
      "#.#.....#.#.........#.###.#",
      "#.#####.#.#.#####.#.#.#..g#",
      "#g..#E..#.#.#...#.#...#.#.#",
      "###.#.###.#.#.#####.###.#.#",
      "#...#.......#.....#.#X....#",
      "#.###.###.#####L#.#.#####.#",
      "#.#X..#.........#.#...#g..#",
      "#.###.#.#######.#.###.#.###",
      "#.......#..g.......g..#..S#",
      "###########################"
    ]
  }
];
