// ============================================================
//  THOR, version 2: the road to Jotunheim. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Thor
//    M  the frost giant
//    h  Mjolnir
//    i  ice wall (ground or wall)
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short ice road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...#...X..#g..E.F.....#...........X.#...g#",
      "#PP.@..#I.##.##.##.##.##.I#.###.##.#.##.#.##.#",
      "#PP....#........S..h......#S..X....#....#....#",
      "######.#.i#.I##.##.##.###.###.#I#.##.#i.#..#I#",
      "####.......gmmm.....#g.......g#.M..........g.#",
      "##############################################"
    ] },
  { n: 1, name: "The ice road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#.....#.....g..E.......F....g....#......g.........#..X#...g#",
      "#PP.@..##.###X##.##.##I.####..####X#.##.####.##.##.##.###.#I.##.#.##",
      "#PP.....#..mmm.......#.....h...#.........#...#......X.........#....#",
      "######I.##.##.#.i#.###.##.#.##.##.##i.##.##.###.#I.##.###.##.i###.##",
      "####....g.....#..S.mmm..g.#....S...#......M..g....S.#.....#....g...#",
      "####################################################################"
    ] },
  { n: 2, name: "The long ice road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...........#..........#...#....g.#......#....g.#...#...X..g...F...........X..g.#",
      "#PP.@..##.##.###X#####.##.###.##.###.#.##.###.####.#.#i###.##.###.##.##.#i#.##.I##.#",
      "#PP...g.#.........S#....g...E.#.hmmm........#..........#.......S..#...#............#",
      "######.##.##.###.I###.i##.###.#.###.##.##i.I###.##.#.#####.##.###.#.###.##.##.####.#",
      "####.....mmm..g............X...S.....F.g.......S..X#....M..#.........g......#..g...#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Norwegian goats" }, food: { name: "honey cake" }, halves: [{"label":"Clear sky","secs":35},{"label":"Thunder","secs":15}], ring: 1.8 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/god.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/frost-giants.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... HONEY CAKE?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Norwegian goats.","They met his two goats once. They talk about it a lot."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["GOATS!","I have two. Yours are smaller."],"when":"the view runs ahead and meets Thor"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Small. Woolly. Crunchy?"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Where a giant walks, lanes freeze shut.","Walk straight at one and it backs off."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Stand back. No. Further."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["That felt GOOD."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["Was that thunder, or him?"],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
