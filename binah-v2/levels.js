// ============================================================
//  BINAH, version 2: Binah, Demeter's dark sea. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Demeter
//    M  the tide
//    r  quiet corner
//    b  the echo
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short dark sea path", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...g.mmm#.g......X...g#....#g....#.g...r.#",
      "#PP.@..###.I#F.##I.#I.#.###..####.##.#.####.##",
      "#PP...X...r.#.....E...#....M........X#.......#",
      "#######.##.####.#.###.#.####..##.##I.#.####.I#",
      "####....#......S#......b..#....S.........#g..#",
      "##############################################"
    ] },
  { n: 1, name: "The dark sea path", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#.....r..g..#...g.........F....#..mmm...X..g.......#......g#",
      "#PP.@..##.##.#####.##.#.###I.##.#.#.##.#.##I.###.##.##.##.I##.##.###",
      "#PP...............b.#E...#..mmm...#.....r....#...S.........#.X.....#",
      "######..#I.###.#..###.##.#X###.##.#.##.###.###.####.#.###.##..####.#",
      "####....#...g..#X..S.........#.g...S...#.M...g......#b......r.....g#",
      "####################################################################"
    ] },
  { n: 2, name: "The long dark sea path", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####....#.....g#...#....b..........F...#........g....#..r......#X..g......#...X..g.#",
      "#PP.@..###I.##.##.###.##.#.###.##.####.#.####.###.##.#.##.##.###.##.#.###.##.####..#",
      "#PP............S..r#.....#...E..X..#.g..g......S.....M.....#..S.....#.....#........#",
      "######.##.####.##.####.###.###.###.##.###.##.I##.###.##.##.#.###.##.#.##.I#.##.###.#",
      "####..g.#.....X...mmm.mmm..g...#.S..r.........#....X.#..g......F.b........r...g....#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Skopelos goats" }, food: { name: "barley bread" }, halves: [{"label":"Silence","secs":32},{"label":"High tide","secs":16}], ring: 1.2 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/demeter-in-mourning.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/dark-sea.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["(sniff) (sniff) is that...","barley bread?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Skopelos goats.","Whispering now. It will not last."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Hush.","Come and sit with me."],"when":"the view runs ahead and meets Binah"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Shhhhh."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["It comes in after every noise.","Three bleats and the path goes under."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["The sea remembers. Wait with me."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["There now."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["(baa.) Sorry."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
