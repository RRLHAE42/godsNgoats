// ============================================================
//  TENGRI, version 2: the open steppe. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Tengri
//    M  the wolves
//    o  ovoo
//    y  yurt
//    c  cairn (ground or wall)
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short open steppe", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...#....X.#..g...#....o#..g....#......g..#",
      "#PP.@..#.I###.##.###.#.##.##.####.##.#I.#.##.#",
      "#PP....g..y...#E...mmm.....#S..#...#.......y.#",
      "######.##.##.##.I##.I##.##.#.###.###.#I.#..###",
      "####...#.....S.......F....g..X..M......X#...g#",
      "##############################################"
    ] },
  { n: 1, name: "The open steppe", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#......X...#...E....g.#.mmm......X...#..............#g.....#",
      "#PP.@..###.##I.###.#.##.##.##.#.###.##.#.##.###.###.##.##..##.##.###",
      "#PP.....#y......g........F........#....y...o..M...#.g.........X....#",
      "######..#.##.#.##.###..I###.###.####.###I.##.##.#.###..##I.###.###.#",
      "####.......g.#...S...........X#..S...g.#.....g....S....#mmm.#g..y..#",
      "####################################################################"
    ] },
  { n: 2, name: "The long open steppe", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####....#....y...#.......g.#......g..#....F......#......#y..F.....#..........g.#...#",
      "#PP.@..###..###I.##..#####.##..####.###..##.##.#I#.##.###.####X##.#.##.##.##.####I.#",
      "#PP.....#..g.#..S......#.....E...Xmmm#.o......S..#g..............o#...........y#...#",
      "######.###.#.###.###..###.##.##.####.#.##.###.##.###.##.##.##.##.##.##.####.##.###.#",
      "####..........X....g............S#..y...g...X..........M#...g...S..gmmm.#...X....g.#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Mongolian cashmere goats" }, food: { name: "dried curd" }, halves: [{"label":"Blue sky","secs":32},{"label":"Hard winter","secs":20}], ring: 1.6 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/god.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/wolves.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... DRIED CURD?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Mongolian cashmere goats.","So much wool. Still cold."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["You are small.","The sky is not."],"when":"the view runs ahead and meets Tengri"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Aroooo."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["They run down the long lanes in the snow.","Inside a yurt ring they lose interest."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Winter. Go in to the fire."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Clear. Go on."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I can see forever.","There's nothing there."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
