// ============================================================
//  LOKI, version 2: Loki's crooked meadow. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Loki
//    M  a goat?
//    n  net
//    s  salmon
//    f  fire
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short fjord shore", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....#g....n#.g.......f...F..X...#....#..g#",
      "#PP.@..###.##.##.##I.#.###.###.###.###.###I.##",
      "#PP............S.....#.g....s#.M.........#...#",
      "######I.#.##.###.##.##.#I###.#.##.###.I#X###.#",
      "####....#X.......E.......#.S.....g..#..mmm..g#",
      "##############################################"
    ] },
  { n: 1, name: "The fjord shore", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#g..#...#.g...n.........g.#X.....g.#...#g.........#.......g#",
      "#PP.@..##.###.I###.##.###.##.####.#.####I..###.##.###.##.####.#I.###",
      "#PP.............#..S.....E....#S..#..mmm....M..#..S.....mmm.X.#....#",
      "#######.###.###.##.##.####.##.##I.#.###.##.#.###.####.#.#####.#.##.#",
      "####....#....X.........#f...g.....s...F..X.#..........#.......f..g.#",
      "####################################################################"
    ] },
  { n: 2, name: "The long fjord shore", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#.......g.#...#.....E....#g..X....#..mmm..g.#.....#.....#...#.g....X...#.g..#",
      "#PP.@..##.###.##.##.##.##.##.##.#.####..##.###.#.####.##.#.###.#.####.####.##.###.##",
      "#PP....#..........n..#.......g..#...F...g....s.#..S..f...g.....F.......#...........#",
      "######.#I.###.##X##.##.##.##..####.###I.##.###.#.###.##.##.##.###.###.###.###.##I.##",
      "####.......#g....#.S....mmm#f..S.......n.#.......X....M..#X......S........f....g...#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Göinge goats" }, food: { name: "smoked fish" }, halves: [{"label":"Fair play","secs":30},{"label":"Tricks","secs":18}], ring: 1.5 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/loki.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/fake-goat.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... SMOKED FISH?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Göinge goats.","Count them. Then count them again."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Me?","I am only a humble goatherd."],"when":"the view runs ahead and meets Loki"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Baa. Baa? I am a goat."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["One goat is Loki.","He never faints. Real ones follow him off."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Watch closely. Or do not."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["You should have seen your face."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["Hang on. Who's THAT goat?"],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
