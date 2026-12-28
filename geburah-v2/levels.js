// ============================================================
//  GEBURAH, version 2: Geburah, the red fortress of Ares. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Ares
//    M  the basilisk
//    o  gate
//    s  the one-cut sword
//    h  Ares
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short red fortress", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...g#..X..#...E.......#..o...#.......g..o#",
      "#PP.@..##I.##.#.##.##I.##.##.##.I##..####.#I.#",
      "#PP.....#...s...S......X......S..F....#......#",
      "######.###.##.##..####.#I.###.##.##.#####.##.#",
      "####.....o....g....#g....M#.g.....mmm...X...g#",
      "##############################################"
    ] },
  { n: 1, name: "The red fortress", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#..o...g.......E..#.......o..#...#...#....X..g....mmm#....g#",
      "#PP.@..##.I##.##.#.###.##.#.###.###.##.####.###.##.##.##.##.####.###",
      "#PP.........X..#...s......#...#..S...g....M..#...#..........X#.....#",
      "######.##.##.###.##.#.I#.###.####.##.##.I###.###.#.##.#.###I.##.##.#",
      "####.....g..mmm..S..#....g.....X.....F...g....S....o..#.......o...g#",
      "####################################################################"
    ] },
  { n: 2, name: "The long red fortress", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####..........g....#..s..#..g..g.......#.....#....g.#.....#..g...........#..X.....g#",
      "#PP.@..#.###.##.##.##.##.##.###.##.##.##.##.##.##.#####..###.##.#.#####..#.##I.###.#",
      "#PP....#.........S..o....#.E....S......F..X.....o...#.........S.#........#.........#",
      "######.#.##.##I.##.#.###.#.####.#.##.###.##.###I.##.#.#.###X###.##.####.###..##.####",
      "####.....g...#mmm.X#.........X..#...o.......g#....S.....M.F..ommm..g#..........g..o#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Murcia goats" }, food: { name: "snacks" }, halves: [{"label":"Gates open","secs":35},{"label":"The chariot","secs":14}], ring: 1.7 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/ares-in-his-chariot.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/basilisk.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. IS THAT PEPPER, SIR?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Murcia goats.","They march in a line. The line goes nowhere."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Five gates.","No second chances."],"when":"the view runs ahead and meets Geburah"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Look at me."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["One look and a goat drops.","Cross while its eyes are shut."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Clear the road."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Good. Again."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I saluted. Then I fainted.","In that order."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
