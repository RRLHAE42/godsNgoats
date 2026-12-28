// ============================================================
//  ADONIS, version 2: the anemone road. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Adonis
//    M  the wild boar
//    a  anemones
//    w  flower wall (ground or wall)
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short anemone road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####..g#mmm..g....#......F....g.......#g.....#",
      "#PP.@..##.##I.##w.##.###.##.##.##.###.###.w#.#",
      "#PP....#...#...S..#...g.....X..S......#.....a#",
      "######.#.###I.###.#.#I#.##.###.##.#I.##.#I.###",
      "####..a...X.....E........#.M...#........X..g.#",
      "##############################################"
    ] },
  { n: 1, name: "The anemone road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#...X....#....#...#..g..g......#..g...#...#.....#....g#....#",
      "#PP.@..###.I##..####.w##.##.##I.##.##.####.#w.##.####..####.I###.#w#",
      "#PP.....#..mmm..S#........F.X....S.......X.....S...g....#..........#",
      "#######.##.##..####..####.##.##.###.##.#.#I.#####.#.###.#.###X#.##.#",
      "####..g.....#a.....g..#E...mmm...#..a..#...M......#.......a...#...g#",
      "####################################################################"
    ] },
  { n: 2, name: "The long anemone road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####..g#...#.....g.....#...E....Xmmm......#...X..g....a.#..X.......#.g.......X...g.#",
      "#PP.@..###.##I.####.##.#.##.##.###.#.##.###.I###.##.##.##.###.####.#.##.##I.##.##.##",
      "#PP.............S....X.........Smmm#a.........F.S.......M......#S...........a..#...#",
      "######.###.#.##.###..####.#w.##.##.#.##.###.###.###.w##.##.###.##.###.##.#.###.##.w#",
      "####.......#.....#..a..#g....#..g........g#.......#.........g......F.....#......g..#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Damascus goats" }, food: { name: "their own shampoo" }, halves: [{"label":"Bare road","secs":32},{"label":"The boar","secs":14}], ring: 1.6 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/adonis.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/wild-boar.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff.","Is that... my own shampoo?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Damascus goats.","They win beauty contests. They will tell you."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Oh, hello.","Is this my good side?"],"when":"the view runs ahead and meets Adonis"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["SNORT."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["It charges in straight lines.","Use it to get a faint where you need one."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Not him again."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Look at that. Red suits this road."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I fainted, but gracefully."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
