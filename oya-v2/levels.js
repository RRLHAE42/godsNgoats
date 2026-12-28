// ============================================================
//  OYA, version 2: the road of nine streams. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Oya
//    M  the buffalo
//    w  whirlwind
//    v  whirlwind
//    s  stream (ground or wall)
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short river road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....#...#..E..g....g...F.g.#.......g.....#",
      "#PP.@.X##.I##I.##.###.I##.####.##..##I##.##I.#",
      "#PP.....g...#....mmm...#.......S......#.w....#",
      "######.####.##.####.##.###.##X####.##.##.##.##",
      "####....#w.....S#.........M#...........X...g.#",
      "##############################################"
    ] },
  { n: 1, name: "The river road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####..........#.....#E..F......g...#......#.....g..mmm.#.....X#...g#",
      "#PP.@..##.##.###.##.#.###.##.I##.###.##.#####..####.##.#.##.I###.#.#",
      "#PP....#......w....S#......g..X...........#..g..#.S...........#....#",
      "######.##.##.I###.#####.##.###.#.####.##.##.I##.##.###.###.##.#..###",
      "####...g.......X....g...#....#....S......M......X......#w.mmm...g..#",
      "####################################################################"
    ] },
  { n: 2, name: "The long river road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####......g..#...g...w...#...F....g.....g......#..g.......#....X..#........#......g#",
      "#PP.@..#.##.####.##.###.##.###.##.##.##.##.I##.#.##.#.###.###.###.##.####X.#I..##.##",
      "#PP....#.....#.S..#.....g#.E...S....mmm..#..w..#..........F.......#...#............#",
      "######.#I#..##..###.###.##.####.##.#.##.##.##.##..####.##.##.####.##.##.##.#.###.###",
      "####........mmm...X...........X....#.......X..S.....#M......g.#S..g....w...#.....g.#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Red Sokoto goats" }, food: { name: "fried plantain" }, halves: [{"label":"Low wind","secs":32},{"label":"Whirlwinds","secs":18}], ring: 1.8 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/god.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/buffalo.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff.","Is that... FRIED PLANTAIN?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Red Sokoto goats.","They lean into the wind. Even when there is none."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Everything changes here.","Keep up."],"when":"the view runs ahead and meets Oya"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Hrrrmph."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["It charges in a straight line.","Step behind a rock and it goes past."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Now it turns."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["New road. Same river."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["My ears are inside out."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
