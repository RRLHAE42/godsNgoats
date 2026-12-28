// ============================================================
//  NUWA, version 2: the world with a hole in its sky. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Nuwa
//    M  the falling sky
//    c  clay figures
//    s  colored stones
//    p  pillar
//    q  hole (ground or wall)
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short clay road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...X....#smmm.#.....g..#g..#p......g..c..#",
      "#PP.@..###.I#.##.##.###.##.##.##.##.##I.###.##",
      "#PP...p.#...g..S......#X.......F.M......X...p#",
      "######..#.####.##.#I.I##.####.##.##.I####.##.#",
      "####...g...c#.E.....p......S..........#g...s.#",
      "##############################################"
    ] },
  { n: 1, name: "The clay road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#..X......s.#.E.#.g....F......#...#..g..p....#.....#c.....g#",
      "#PP.@..##.###.##.##.###.#.##.I####.##.###.##.####.##.#.##I.#.####.##",
      "#PP...g.#..mmm.S....g.......mmm#...S....s.#...X............#.X...p.#",
      "######..#I.###.##..####.##.###X#.##.###I#.##.####.##.###.#.#.#####.#",
      "####...p...c...#........#..p....g.....#....M..#..S..g.......s..#g..#",
      "####################################################################"
    ] },
  { n: 2, name: "The long clay road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####.......p.#.c..#...#g.....E...F...#...g.......#...#.....g........F......#..p..g.#",
      "#PP.@..#.##.##.#I.#.###.##.#.##.##.###.##.##.###.###.#.#####.###.##.##.###.#.#####.#",
      "#PP....#......mmmS....#....#...S..p..s...mmm..X......#.M..s...S#.........c.#.s..X..#",
      "######.#.###.##..####.###..#.##.###.##.##.###.#I.##.###.##.###.##..####.##.#I.###.##",
      "####....g....#..g..X...s........g#..X....c#......#S..g...#..p..X....#.g........#..g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Zhongwei goats" }, food: { name: "bao" }, halves: [{"label":"Quiet sky","secs":35},{"label":"Falling sky","secs":18}], ring: 1.3 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/nuwa.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/five-stones.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... BAO?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Zhongwei goats.","Curly all over. Even their thoughts."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Hello, little one.","I made your great-great..."],"when":"the view runs ahead and meets Nuwa"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Look out above!"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["A shadow shows where a piece will land.","Move the goats off it."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Oh dear. It is coming loose."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["There. You can hardly see the join."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["Bits of blue keep landing on me."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
