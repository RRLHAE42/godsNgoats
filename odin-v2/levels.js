// ============================================================
//  ODIN, version 2: the roots of Yggdrasil. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Odin
//    M  the Wild Hunt
//    R  the Wild Hunt
//    r  ravens
//    n  runestone
//    w  Mimir's well
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short root road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####........#...E..g#.g..X....wmmm.#....g....#",
      "#PP.@.X####.##.I##.##.##.#I#.##.##.#I.##.##n.#",
      "#PP.....#.......#........#..S....g.....#.....#",
      "######.I###.#.n###.##..####.###.##.#I.##.##.##",
      "####.......g#....S..#..r.....F....M#..X.....g#",
      "##############################################"
    ] },
  { n: 1, name: "The root road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####...#......mmm.#...E#.g....X..g#...#w...........g..#.r.#...X#..g#",
      "#PP.@..##.I##.##.n#.##.#I.##.##.###.####.###.#.###.##.###.#I#..#n#.#",
      "#PP....#...#....S......#......F...S...#...M....#.X........#........#",
      "######.#.###.##.#####..#.####.##.####.#n.I#.##.#.####.###.#.##.###.#",
      "####....g..X..r...g...............#.......#g...S..mmm.#........#.g.#",
      "####################################################################"
    ] },
  { n: 2, name: "The long root road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#....#..........#.........g.F........#Xmmm#......#......X.#....r....#..g....#",
      "#PP.@..#I..##.###.##.####.##.###.#.#.##.n#.I##.#####.##.##..n###.###..####.#.##I..n#",
      "#PP....#...g....#..S...#...E..X.............#.S.....M........#S..#.g...#.....X.....#",
      "######.#.#.###X##.n###.###.##.#.##.###.####.##..##.##.#####.##.###.##.####.#..####.#",
      "####........#...g...r...gmmm..#..S.#....#..g...w...g....F..g...............#...g...#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Jämtland goats" }, food: { name: "apples" }, halves: [{"label":"Quiet roots","secs":35},{"label":"The Wild Hunt","secs":15}], ring: 1.6 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/odin.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/wild-hunt-riders.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... APPLES?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Jämtland goats.","They know one rune. It says"],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["I gave an eye for wisdom.","You may have it free."],"when":"the view runs ahead and meets Odin"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["HO! What's this in the lane?"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["They sweep up any goat in a lane.","Stand behind a runestone."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["They ride tonight. Hide."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Gone. Until the next storm."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["The birds keep looking at us."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
