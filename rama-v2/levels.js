// ============================================================
//  RAMA, version 2: the Dandaka forest. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Rama
//    M  mysterious tree
//    t  mysterious tree
//    k  your monkey friend
//    r  a forest creature
//    d  the golden deer
//    v  Ravana
//    n  river (ground or wall)
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "Dandaka forest", difficulty: "Easy", time: 180,
    map: [
      "##############################################",
      "####..X...k.....#E....F....#...n......#g....v#",
      "#PP.@..##.#####.###..I###..##.##.#..#I###.##.#",
      "#PP.....#nmmmS...........g.#S....#g.....X....#",
      "######.###I.##t##.I#.##.##.###X.####.##.###I.#",
      "####...g....#.g.#.......r..d....M.....#..g...#",
      "##############################################"
    ] },
  { n: 1, name: "The river of floating stones", difficulty: "Medium", time: 210,
    map: [
      "####################################################################",
      "####...#.g...X...n.........#...g#.....d..#......n..mmm#.....#g....v#",
      "#PP.@..##.##.##.##.##.###.####.###..####.#I.##.##.##.##.###X##.##.##",
      "#PP....#....k..S..r.#......F.g.....S.#....tM...X...g...r.t..#......#",
      "######.#I.##.###.##.#.###.##I..####.###.##.##.###.##.####..###.I#.##",
      "####......mmm#...g.......E....n.#...X........g.#.S....#.........g..#",
      "####################################################################"
    ] },
  { n: 2, name: "The shore of Lanka", difficulty: "Hard", time: 240,
    map: [
      "####################################################################################",
      "####....#..........k..#..r#...X....g..tF.g....t..g#mmmF.mmm#g.....#.g..........#..g#",
      "#PP.@..##I.#####.X##.####.##.##.####.####.###.##.###.###..###.###X#.###I.#.##.##.###",
      "#PP..........#........#.n........#........d#......#......................#.....#...#",
      "######.##.##.#.##.#.#####.#.####.#.##.###.###I.##X#.###.##.###.##.#.###.###X##.###.#",
      "####........g...S.#.g..g..#.E....S.....#.n....S......M.....#n....S......r.t...v...g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Black Bengal goats" }, food: { name: "forest berries" }, halves: [{"label":"Daylight","secs":32},{"label":"The forest wakes","secs":18}], ring: 1.4 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/rama.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/mysterious-trees.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff.","Is that... FOREST BERRIES?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Black Bengal goats.","They follow anything shiny. That is how we got here."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Walk with us.","The forest is long."],"when":"the view runs ahead and meets Rama"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Creeeak."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["They grab goats that pass too close.","Your monkey friend can clear them."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Stay close. The trees are listening."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Morning. On we go."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["A tree held my hoof. We're friends now."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
