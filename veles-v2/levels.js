// ============================================================
//  VELES, version 2: the roots of the world tree. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Veles
//    M  the serpent
//    k  hiding stones
//    r  roots
//    l  lightning
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short wet forest", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...#..g.........F...#g..#...#......#.k..g#",
      "#PP.@.X#.##.r#.I###.###.#.###.###.##.r##.###.#",
      "#PP....#.k...#S...g.....X...l..S#............#",
      "######.#.##I.##.###.##I.###.###.#.##I.I#.###X#",
      "####........mmm..E..#.....M.#...g......#.g...#",
      "##############################################"
    ] },
  { n: 1, name: "The wet forest", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####..g.......#.k..#.E.#....F.........k...#g.....g......#...#l..g..#",
      "#PP.@..##.##.I###.##.#####..##.##.##.##.I####.##.###.##.#.####.##.##",
      "#PP........mmm#S.......#.l.......X........#......#S.........#.k...X#",
      "######.##.##X##.#r.###.#.##.##.I#.####.##.##.###.##.r##.##I.#.##.###",
      "####....#...mmm....#g......g....S..#g........M..X................g.#",
      "####################################################################"
    ] },
  { n: 2, name: "The long wet forest", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#............#......#....l....F..........#..X......g..#.X..g.......#..g.....#",
      "#PP.@..##.##.###.##.##r.##.##..##.##.##I.##.##.r##.##.#.##.###.###.##r.##.#.####.#.#",
      "#PP....#.....#..g..k........E..S#....k....#g......S..g#..k......S...#mmm.l#.mmmk...#",
      "######.##.##.##.#I#.##.##.###.###..###.##.##.##.##.##.##.###.##.##.##.##I.#X###.####",
      "####...g.......X..S.#....g...X......g#..........#.......M....F....................g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Carpathian goats" }, food: { name: "mushrooms" }, halves: [{"label":"Still water","secs":32},{"label":"The storm","secs":18}], ring: 1.6 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/god.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/veles-serpent.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... MUSHROOMS?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Carpathian goats.","They go where it is damp. Nobody knows why."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Everything that grazes is","a little bit mine."],"when":"the view runs ahead and meets Veles"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Ssss. One of yoursss looks bored."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["It takes a goat and hides it under stones.","Walk with the herd and it stays down."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["He is looking for me. Say nothing."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["He missed. He always misses."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["Something wriggled."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
