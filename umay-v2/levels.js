// ============================================================
//  UMAY, version 2: the summer pasture. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Umay
//    M  Erlik's envoy
//    n  Erlik's envoy
//    w  her wings
//    h  the hearth
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short summer pasture", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...#.g........E#.g..#.....g.....#....g..w#",
      "#PP.@..#.#I.###.##.#.##.#.###.##.##.#.###.#I.#",
      "#PP....#.....#S.........#...S.F....mmm..#....#",
      "######.#.###.#.I##.##.I###.##.#.##.I#.###.##.#",
      "####.....w...X.....g.......X....M...#X..g...h#",
      "##############################################"
    ] },
  { n: 1, name: "The summer pasture", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####.......#.....g.......E#.g...X........#.g...X#..g#....#....g..h.#",
      "#PP.@..#.###I.###.###.##I.#.###.##.###.I##.##.#####.#.##.#.##I#.##.#",
      "#PP....#...#....#.X....mmm#.......S..#mmmF.......S.......#.w.......#",
      "######.###.##.###.###.#.###.##.###.###.###.####.##.##.##.##..#####.#",
      "####....g.......S..w..#..........#.g.........M..#...........X..g...#",
      "####################################################################"
    ] },
  { n: 2, name: "The long summer pasture", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####....g....#..g........#..g....#...g......#..X..#.g......g....X...#g.....#X.....g#",
      "#PP.@..##.##.#.##.#.##.####.####.#.##.###I.###.##.#.###.##.##.#.###.##.##.####.##..#",
      "#PP...............S....mmm...#.E.F.S.............S#...........#............#...h...#",
      "######.##.##.#I.###.##.#####X#.#####.##.###.##.##.##.##.#.##.###..####.###.##I.###.#",
      "####...#.....#...X#.....w#mmm..........g#...#...w.....M.#.........S.F.......w....g.#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Altai Mountain goats" }, food: { name: "warm milk" }, halves: [{"label":"Warm evening","secs":35},{"label":"Cold shadows","secs":18}], ring: 1.6 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/umay.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/erliks-envoys.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... WARM MILK?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Altai Mountain goats.","Mothers and kids. The kids are in charge."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Come in, little ones.","Mind the step."],"when":"the view runs ahead and meets Umay"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Cold hands. Cold hands."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["They go for a kid on its own.","Keep it beside its mother."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Close to me. All of you."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Warm again."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["Mine is the one eating my scarf."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
