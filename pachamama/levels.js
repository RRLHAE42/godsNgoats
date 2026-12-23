// ============================================================
//  PACHAMAMA  —  three mazes of the high Andes: easy, medium and hard.
//    #  hedge   .  path   P  pen, 2 x 2, gate on the right
//    Q  where Pachamama starts   @  shepherd start   g  llama
//    W  Kelly's water feature: blocks everyone when full   A  where the Amaru sleeps
//  Kelly's rules: Pachamama conjures potatoes that rain from the sky and fill the
//  paths with something that blocks your way; the llamas mow it; when the potatoes
//  fall everybody is pummeled and stunned; scared llamas spit.
//  AI assumption: the layouts; when the rain comes (first, every); how much of the
//  path it covers (drops); how long the stun lasts (stun); how long each growth stage
//  takes (grow) and a llama takes to mow a tile (mow); llama counts and the clock.
//  Kelly's rules (Dec 23): the Amaru flaps in place, lies coiled and sleeping, or slithers
//  around and swallows llamas like a snake. The water blocks the way; when potatoes rain it
//  goes down (full flood, partial flood you can wade, dry) and then comes back up.
//  AI assumption: where the water and the Amaru sit; the Amaru's timings (sleep, flap, hunt),
//  speed, how far it looks for a llama (sight), its scare circle (scare), and that the
//  shepherd shoos it back to sleep from close by (shoo); how long each flood beat lasts (flood).
//  Kelly (Dec 23): about every 20 seconds she casts potato rain or water rain, at random; the rain floods
//  the map. AI assumption: it floods bare paths within 2 tiles of her water (wet: reach, rise, deep, fall).
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//  Every map has the shared kit (terrain/terrain.js TERRAIN.kit, checked by kitcheck.js):
//    #  hedge: every wall and the border
//    X  obstacle: Kelly's full potato field, with one of her maze obstacles standing in it on about two tiles in three
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen)
//    m  mud (AI assumption) (slow ground)
//  AI assumption: how many of each (3+ obstacles, 1+ fence, 1 shrine on Easy and 2 on Medium and Hard, 1+ slow patch),
//  and where each sits. Dec 23 cleanup (AI assumption): one-tile hedge blobs joined to a hedge run or made obstacles,
//  open 2 x 2 plazas closed with a hedge or an obstacle.
// ============================================================
window.LEVELS = [
  {
    name: "The potato terraces", difficulty: "Easy",
    seasons: false, time: 150,
    pacha: { speed: 0.6, range: 7, first: 12, every: 20, drops: 0.15, stun: 2.5, grow: 5, mow: 1 },
    amaru: { sleep: 16, flap: 2.5, hunt: 9, speed: 2.0, sight: 7, scare: 3, shoo: 1.3 },
    flood: { partial: 3, dry: 7, rising: 3 },
    wet: { reach: 2, rise: 2, deep: 7, fall: 3 },
    map: [
      "###################",
      "#@#S....WW..#...g.#",
      "#.###.#####.#.###.#",
      "#..W..#....g..XX#.#",
      "#.#W###.#########.#",
      "#.#........mm.....#",
      "#.###.###Q###.###F#",
      "#.g...#......g#PP.#",
      "#####.#.#####.#PP.#",
      "#......g......###.#",
      "#.###.#####.#####.#",
      "#...g.XXXX#...A...#",
      "###################"
    ]
  },
  {
    name: "The high valley", difficulty: "Medium",
    seasons: false, time: 180,
    pacha: { speed: 0.6, range: 7, first: 12, every: 20, drops: 0.18, stun: 2.5, grow: 5, mow: 1 },
    amaru: { sleep: 14, flap: 2.5, hunt: 9, speed: 2.3, sight: 7, scare: 3, shoo: 1.3 },
    flood: { partial: 3, dry: 7, rising: 3 },
    wet: { reach: 2, rise: 2, deep: 7, fall: 3 },
    map: [
      "#######################",
      "#@.............mm..gF.#",
      "#######.###.#####.###.#",
      "#S#XXX#.....g...#g#PP.#",
      "#.#X###.#####.#.#.#PP.#",
      "#...........#.#...###.#",
      "#.###.#.###.#.###.#g#.#",
      "#.#...#.XX#Q......#...#",
      "#.#W#.#.#######.#.#.#.#",
      "#g#W#..g......#g#...#.#",
      "#.#W#.#X#.###W#.###.#.#",
      "#.#...#X#..S#W#.......#",
      "#.#.#.###.###W###.###.#",
      "#..g#.....WW#........A#",
      "#######################"
    ]
  },
  {
    name: "Pachamama's fields", difficulty: "Hard",
    seasons: false, time: 210,
    pacha: { speed: 0.6, range: 7, first: 12, every: 20, drops: 0.2, stun: 2.5, grow: 5, mow: 1 },
    amaru: { sleep: 12, flap: 2.5, hunt: 9, speed: 2.6, sight: 7, scare: 3, shoo: 1.3 },
    flood: { partial: 3, dry: 7, rising: 3 },
    wet: { reach: 2, rise: 2, deep: 7, fall: 3 },
    map: [
      "###########################",
      "#@...S#...#...#..W..#...XX#",
      "###.###.#.#.#.#.#W#.#.#.###",
      "#...WWW.#...#...#W#...#.gX#",
      "#.#####.#######g#W#####F###",
      "#.#...#.#g......#...#A....#",
      "#g#.#.#.#.###.#####.#.###W#",
      "#.#.#.........#.....#....W#",
      "#.#.#######.#.#.#.#.#####W#",
      "#.....#.g...#.#.#.#W#XX...#",
      "#.###.#.###.#Q#.#.#W###.###",
      "#...#.....#...#...........#",
      "###g#.###.#.###m#####g###.#",
      "#.....#...#...m.......#PP.#",
      "#.#####.#.#g#######.###PP.#",
      "#.....#.#...........gX###.#",
      "#.###.#.###.#.#####.###X#.#",
      "#...........#.XX#.....#X..#",
      "###.#######.#.###.###.###.#",
      "#g.................S#.....#",
      "###########################"
    ]
  }
];
