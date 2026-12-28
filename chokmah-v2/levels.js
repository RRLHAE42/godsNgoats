// ============================================================
//  CHOKMAH, version 2: Chokmah, the zodiac road of Uranus. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Uranus
//    M  the falling stars
//    s  stopping stone
//    w  star wheel
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short zodiac road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...#..g#.X......g.F....X#....#.....#s...g#",
      "#PP.@..#.###.###.##..####.####..##.##.##.#I#.#",
      "#PP....#w......S.#g.......s.#S...g.....#.w...#",
      "######.#.I##.I##.###.##.I##.#..###.##I.#.###.#",
      "####......s#....E.....#..M....mmm#......g...X#",
      "##############################################"
    ] },
  { n: 1, name: "The zodiac road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####........#..mmm....F...#mmm#..X#..g.......#X..#.......#........g#",
      "#PP.@..I###.###.###.####.###.##.#####.##.#.#####.###.#.###.###.I##.#",
      "#PP........s#.g.#X.......E#....S....w........#.s..S..#.....X.....s.#",
      "#######.##.##.####.##.#.I##.#####.##.###.##.I###.##.####.#.##.###.##",
      "####...g#....w..S.....#g.....s#..........#g..M..g#.......#....g#..w#",
      "####################################################################"
    ] },
  { n: 2, name: "The long zodiac road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#...g#..X..s.....#...g......#..mmm...g....#.g.......#..X....g.F....Xmmm....g#",
      "#PP.@..#.##.#.##.I##.##.##.##.##.####.##.###.##I.#.##.#.##.##.##.##.###.##.###.##..#",
      "#PP....#..w........S....#..E...#..S...w..F...s...#S...#.M...s..S.....#........s....#",
      "######.#..###.##.#.####.###.##.##.##.###.###.#.###.##.#.##.#.###.##.##.##.I###.##.##",
      "####............g#............X..s..g.......X#............w#..g#...........#g....w.#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Pygora goats" }, food: { name: "stardust" }, halves: [{"label":"The wheel rests","secs":30},{"label":"The wheel turns","secs":14}], ring: 1.2 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/uranus.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/falling-star.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... STARDUST?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Pygora goats.","They cannot stop. They never could."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Pick a direction.","I will do the rest."],"when":"the view runs ahead and meets Chokmah"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Wheeeee. Thunk."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["They knock the stopping stones loose.","Watch the shadow, then aim again."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Next sign."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["There. Hold still, sky."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I have passed the same star four times."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
