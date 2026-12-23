// ============================================================
//  PACHAMAMA  —  three mazes of the high Andes: easy, medium and hard.
//    #  wall   .  path   P  pen, 2 x 2, gate on the right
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
      "#@#.....WW..#...g.#",
      "#.###.#####.#.###.#",
      "#..W..#....g....#.#",
      "#.#W###.#.#######.#",
      "#.#...............#",
      "#.###.#.#Q#.#.###.#",
      "#.g...#......g#PP.#",
      "#####.#.#.###.#PP.#",
      "#......g......###.#",
      "#.###.#.###.####..#",
      "#...g.....#...A...#",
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
      "#@.................g..#",
      "#######.#.#.#.###.###.#",
      "#.#...#.....g...#g#PP.#",
      "#.#.#.#.#.###.#.#.#PP.#",
      "#...........#.#...###.#",
      "#.###.#.#.#.#.###.#g..#",
      "#.#...#...#Q......#...#",
      "#.#W#.#.#.#####.#.#.#.#",
      "#g#W#..g......#g#...#.#",
      "#.#W#.#.#.#.#W#.###.#.#",
      "#.#...#.#...#W#.......#",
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
      "#@....#...#...#..W..#.....#",
      "###.#.#.#.#.#.#.#W#.#.#.#.#",
      "#...WWW.#...#...#W#...#.g.#",
      "#.#####.#####.#g#W#####.#.#",
      "#.#...#.#g......#...#A....#",
      "#g#.#.#.#.###.#####.#.#.#W#",
      "#.#.#.........#.....#....W#",
      "#.#.#######.#.#.#.#.###.#W#",
      "#.....#.g...#.#.#.#W#.....#",
      "#.#.#.#.#.#.#Q#.#.#W###.#.#",
      "#...#.....#...#...........#",
      "#.#g#.###.#.#.#.#####g###.#",
      "#.....#...#...........#PP.#",
      "#.#####.#.#g#.#####.###PP.#",
      "#.....#.#...........g.###.#",
      "#.#.#.#.###.#.#####.###...#",
      "#...........#...#.....#...#",
      "###.#.#####.#.#.#.###.###.#",
      "#g..................#.....#",
      "###########################"
    ]
  }
];
