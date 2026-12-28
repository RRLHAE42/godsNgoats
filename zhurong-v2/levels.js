// ============================================================
//  ZHURONG, version 2: the foot of Mount Buzhou. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Zhurong
//    M  Gonggong
//    h  fire hedge
//    s  sky stone
//    p  the pillar
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short fire road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...s...#..s...g....F.s..#...mmm...s..#..g#",
      "#PP.@..#I.####.##.#.##.#.##.#I.##.#.###.##h.##",
      "#PP...X#...#.....E....p#...X..S...#..........#",
      "######.#.h###.I##.#..####.###.##I.###.##.#I.##",
      "####...g.....S....#.g.....M....g.....X..g#.s.#",
      "##############################################"
    ] },
  { n: 1, name: "The fire road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....g.....#g.......#s..#g...g....#....g#...X.#..........#.s...g#",
      "#PP.@..###.I#.#.##.#.#####.##.##.###.###..###.##.##.##.###.##.##.###",
      "#PP.....#.......S..#........mmm#.S...#..s.....S..#.s....#..........#",
      "#######.#.##.##h.####.I##.####.###.#h##.##.###.I##.###.####X#I.h##.#",
      "####.....s....#..X...E.F..X.......p.......M#..........gmmm..#....g.#",
      "####################################################################"
    ] },
  { n: 2, name: "The long fire road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#...g.#......g........E.F..g#mmm..........X#..g...#.....F.s.#.....mmm.#....g#",
      "#PP.@..#.##.I##.###.##.#h#.###.#.###h.##.##I.###.##.###.###.h#.###.###.##..###.h##.#",
      "#PP....#.........S#.......X...s#..............#S.........#.............#...X.#.....#",
      "######.#.##.##.##.##.##.#.##.#####.#.##.###.####.####.##.#.##X###.####.#.I##.#.###.#",
      "####.........s.....X....#g.........S......#g..s..p#.M.....g....#..S..g.......g..s..#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Chengdu Brown goats" }, food: { name: "chili" }, halves: [{"label":"Level","secs":32},{"label":"The tilt","secs":16}], ring: 1.8 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/god.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/gonggong.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... CHILI?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Chengdu Brown goats.","They like it spicy. They are wrong."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Warm enough?","It can be warmer."],"when":"the view runs ahead and meets Zhurong"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["I'll knock the whole sky down!"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["When he strikes the pillar, all slides.","Hold on to a wall."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["He has hit it AGAIN. Lean!"],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Better. Slightly crooked."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["Why is everything leaning?"],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
