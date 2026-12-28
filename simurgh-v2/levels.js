// ============================================================
//  SIMURGH, version 2: the ridge under the great nest. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Simurgh
//    M  the div
//    d  a div
//    f  her feather
//    w  mountain wall
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short high ridge", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...#..X#...#.E.........#X....g......#...g#",
      "#PP.@..##.##I.w#I.###.#.##.##I.##.#.##.###w..#",
      "#PP...f#.....S.F.....fmmmg.#...M.......X.....#",
      "######.##.##.###.###.###.####I.##.#.##.##.#I.#",
      "####......g#...g......#....S..f...#.....g....#",
      "##############################################"
    ] },
  { n: 1, name: "The high ridge", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####...........#......E..g..#...f..#........X...............#X...g.#",
      "#PP.@..###.I##.#.##.w##.##.I###.##.###.I##.##.##.###.##.##.I##.##.##",
      "#PP.....#.f....S..X...#.......X....#.mmm..M#....f....#.............#",
      "#######.#.##.###.###.##.##.##.###.##.###.###w.##.###.##.##.##.##.w##",
      "####........g....g.........mmm..S..g...F.g....S..#..g.......#..g...#",
      "####################################################################"
    ] },
  { n: 2, name: "The long high ridge", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####..g#.....#..g.....#.g........#g..#.....#....X...g.......#...X..............#..g#",
      "#PP.@..#.##.###.#.##.##.##.#.##.###.###..#w#.I##.##.###.###.##.##.##.##.##.##.w#.I##",
      "#PP....#...f...S..#............E...S.#.g.......F.........g..#fmmm.S......#.....#...#",
      "######.#I.##.#.##X#.##w.##.#.##.####.#.##.##.#####.###.####.#.#w.####.##.#X###.#.###",
      "####.........#.............#..X..#..f...mmm#......S..F..M........g.#...........g...#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Markhoz goats" }, food: { name: "saffron rice" }, halves: [{"label":"Still air","secs":35},{"label":"The divs come down","secs":18}], ring: 1.6 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/simurgh.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/divs.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... SAFFRON RICE?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Markhoz goats.","They think they can fly. Nobody has told them."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["I raised a hero once.","I can manage goats."],"when":"the view runs ahead and meets Simurgh"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Everything backwards!"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["They do the opposite of what you want. Walk","away and they follow. Turn and they flee."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["I hear claws on the rocks."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Settled. Back to the nest."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I flew. For a second. It counts."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
