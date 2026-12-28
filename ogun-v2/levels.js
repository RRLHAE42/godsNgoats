// ============================================================
//  OGUN, version 2: the bush road. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Ogun
//    M  the bush
//    s  the smithy
//    b  bush (ground or wall)
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short bush road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...g#...X..E..F....X#......g..#....#g....#",
      "#PP.@..##I..###.###.#I.####.#.###.#.##.##I.#b#",
      "#PP.....#....m..S.......#.M.#..........#mmm..#",
      "######.b###..##.###.##.I#b.##I.##.##.###.##.##",
      "####..........#g..#..g.....s..S...#......g..X#",
      "##############################################"
    ] },
  { n: 1, name: "The bush road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####.......X...#.g.....E.F......g...#...#.........X.......mmmX...g.#",
      "#PP.@..#I.##.####.##.###.#.##I.###b.##.###.##.I#.##.###.##.#..###.##",
      "#PP..........m..S....#...#.....X...S....#.M..g.#...........#.......#",
      "#######.##.b##.#.##.###.##.####.##.##.####.###.##b.##.##.I###.###.b#",
      "####..g.#......#.........g...#mmm...#....s......S..g#.........g....#",
      "####################################################################"
    ] },
  { n: 2, name: "The long bush road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#.........#.g......#....E..#..g..#....#.....g#....#X....#...g..F...X.#.....g#",
      "#PP.@..###.#I.b#.###.#.##.##.###.###.##.#.##.#b.##.###..##.##.###.##.##.###.##.##.##",
      "#PP....#...#...S.#m..X....#.....S.......F........S..#s..M......#..S.........#......#",
      "######.#.###.###.###.##..##.###.###b.##.##.I####.##.#.##.#..#####b.##.#.##.I#.b###.#",
      "####....mmm.g...mmm..#....g...#..X.......g...#X............g..........#.........g..#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Borno White goats" }, food: { name: "palm nuts" }, halves: [{"label":"Open road","secs":32},{"label":"The bush grows","secs":18}], ring: 1.2 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/ogun.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/bush-walls.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... PALM NUTS?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Borno White goats.","They ate half the road. They say it was in the way."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["The road is work.","Take this."],"when":"the view runs ahead and meets Ogun"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Rustle."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["It grows in behind you.","Keep the last goat close."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["It is growing. Back to work."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Good road."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I helped. I ate a tree."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
