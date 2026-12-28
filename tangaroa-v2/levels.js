// ============================================================
//  TANGAROA, version 2: the tidal flats. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Tangaroa
//    M  the tide mark
//    p  rock pool
//    k  kelp (ground or wall)
//    s  something in the tide
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short tide flat", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####..g.#p....g..#...#...X..#.g...#mmmX..g...#",
      "#PP.@..####.#.##.#.#####.##.##.##.#.#I.#I##.##",
      "#PP.....#...#..E.#....g.....F..S..........p..#",
      "#######.##I.##.####.I##.##.##I.##.###.##.##.##",
      "####.........X..S...p#.k...M......#......#.g.#",
      "##############################################"
    ] },
  { n: 1, name: "The tide flat", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#..........g.#...#.....#.....g.......g....g#........p.#...g#",
      "#PP.@..###.##X####..####.###.###.##.##.##.#####X##.##.##.#.##.##..##",
      "#PP.....#..g......S..#.....X......S.......M.#............#k...#X...#",
      "######.##I.###.#.###.#.I##.##.##.##.###.###.#.I##.####.###.#.I#.##.#",
      "####.....mmmp..#.k...E..g#.p.........F..mmm....S...#.......p.....g.#",
      "####################################################################"
    ] },
  { n: 2, name: "The long tide flat", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#...#........g..#.....E#...g..F...mmm#k......g.......#...X.#...gmmm.....#g..#",
      "#PP.@..##.##.##.###.##.#.####.#.####.##.##.##.####..##.##.###.###.#.###.#.###.####.#",
      "#PP....#........#....X........#..S.........p#.S..X...F...M..#....S......k....p.....#",
      "######.##.##.#I.#.##.###.###.###.###.###.##.#I.##.##.##.##.##.###.###..##.##.###.I##",
      "####......g....p..S....#.g..kp.......#X..g......#......p....g...........#X.....g...#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Arapawa goats" }, food: { name: "seaweed" }, halves: [{"label":"Tide out","secs":30},{"label":"Tide in","secs":20}], ring: 1.2 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/god.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/tide-tiles.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... SEAWEED?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Arapawa goats.","Island goats. They have seen boats."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["I breathe in.","I breathe out."],"when":"the view runs ahead and meets Tangaroa"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Shhhhh... whoosh."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["When it comes in, low lanes fill.","Get to a rock and wait."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Breathe in."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["And out."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["My hooves are full of sand."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
