// ============================================================
//  ANANSI, version 2: Anansi's village road. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Anansi
//    M  the leopard
//    w  web (ground or wall)
//    y  the python
//    h  hornets
//    s  the story box
//    N  Nyame
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short forest village road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####..g....mmm#.......w..#.....g#...#..w...g.#",
      "#PP.@..##.##.I###..#.I#.##.##.#####.#I###.##.#",
      "#PP....w...X..S..g.F...y...S..h.#........X...#",
      "######.##.##I.#..###.##.###.###.#.###I.####.##",
      "####....#.....#...E...X...g....M....#..g..s..#",
      "##############################################"
    ] },
  { n: 1, name: "The forest village road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####...#........#....#.......g#....F.mmm.X#....w.....g.#.......g...#",
      "#PP.@..##.###..I##.####.##..#####.###.###.###.##.##.##.#.##X#.##.I##",
      "#PP....#..g#.w...S...#.E..X............y..#.g....#S....h....#......#",
      "######.###.#.##.###.###.###.#I###.###.##I.###.##.#.###.##..####.##.#",
      "####.......X..g.#.......h#.w...S..g#...mmm...M............g..w..s..#",
      "####################################################################"
    ] },
  { n: 2, name: "The long forest village road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#.....#...#............#...h.#X...#..g#.....g.....#y..g..g....#.....#..s#.g.#",
      "#PP.@..##.##X##I.###..##.###.###.##.##..###.###..I##.###.##.##.###..####..####.#.###",
      "#PP....#......g..#..w..#..y..w.....S#..........S..#...M.........#....h.....#X......#",
      "######.##.##.###.##.##.#.##.###.##.##.##.##.##.##.##.##.##.###X####.##.##.##.####I.#",
      "####.....gmmm#.S........g.....#E.....g...F......w..X........w.....S..F.mmmw....g...#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "West African Dwarf goats" }, food: { name: "groundnut stew" }, halves: [{"label":"Quiet webs","secs":32},{"label":"Story time","secs":16}], ring: 1.7 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/god.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/leopard.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff.","Is that... GROUNDNUT STEW?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are West African Dwarf goats.","Small. Round. Will not stop asking why."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Sit, sit!","Have you heard this one?"],"when":"the view runs ahead and meets Anansi"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["I heard goats like stories."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["It follows whoever is last in line.","Turn round and it pretends to nap."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Once, and this is true..."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Ask me tomorrow for the rest."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I didn't get the ending."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
