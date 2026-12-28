// ============================================================
//  BABA YAGA, version 2: Baba Yaga's forest. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Baba Yaga
//    M  the flying mortar
//    u  chicken-leg hut
//    b  bone fence
//    s  skull lantern
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short birch forest", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....#..X.......g.#X...#g.........#...#..g#",
      "#PP.@..##.I##I.b##..##.##.##.I##.###.##I.#.###",
      "#PP....g#.mmm....S..g#..u......S.........#...#",
      "######..###.##.#.##.##F.#.I##..#.##.###.##b.##",
      "####..........E#...........M...#s....#..g...X#",
      "##############################################"
    ] },
  { n: 1, name: "The birch forest", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####...#....#......mmm#.E..X.......#...g..#...X..#...g......#.g....#",
      "#PP.@..###..##I.#.b##.##.###..###.##.###.##.###.##.##.####.###.I#.##",
      "#PP....#..g....S#...g.....#.......g#....u.mmm...S#......#..........#",
      "######.#.##.#.####.##.##I.#.##.###.#.####.#.##I.##.##.###.###.#b.###",
      "####........#.X.......F......g.#.S........#.M.......s........X....g#",
      "####################################################################"
    ] },
  { n: 2, name: "The long birch forest", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####............#.mmm......#...E..g...#...#.u....g...F......g.....#..g#.......g....#",
      "#PP.@..#.##.###.##.###.##.b###.###.##.#I.##.##b.###.##.##.##.##.####.##.##.##.###.##",
      "#PP.........#X..#..S...#...#.......X..Fmmmg.....S..........#....s.#..............X.#",
      "######.###.####.#.I#.#####.#.##.###..####.##.##.##.###.###.##.##.##.####..I##.b###.#",
      "####...#..g......g.....g........S#........#..X...#...#.M..X....S......#.....#...g..#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Don goats" }, food: { name: "pirozhki" }, halves: [{"label":"The hut sits","secs":30},{"label":"The hut walks","secs":20}], ring: 1.8 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/baba-yaga.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/mortar-and-broom.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... PIROZHKI?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Don goats.","They heard the stories. They came anyway."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Fee, foo.","I smell goat. Many goat."],"when":"the view runs ahead and meets Baba Yaga"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["I smell somebody's goat!"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["She sweeps the path away behind her.","Wait until she has flown past."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Up! Up, you lazy house!"],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["My knees. Its knees."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["That house has feet."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
