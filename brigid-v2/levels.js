// ============================================================
//  BRIGID, version 2: the hill road at Imbolc. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Brigid
//    M  the Cailleach
//    f  her flame
//    h  the hearth
//    w  holy well
//    q  drift (ground or wall)
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short hill road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....g..#......g..#g...#...g.#....#..g....#",
      "#PP.@..###.###.###.#I#f.###.##.####..#X#####.#",
      "#PP....#...#.X...#........F.S............#..h#",
      "######.#.I##.##I.#.#####..##.I#X#.##.#.###.I##",
      "####..........S..E...#.w........#M..mmm...g..#",
      "##############################################"
    ] },
  { n: 1, name: "The hill road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####..........#.g....#........f...#...#........#.....#.....X..g....#",
      "#PP.@..##.##.###.##.##.##.###.##.##.###..####.##.##.####.##.#.##I.##",
      "#PP.....#..X..#..S...E....g#....g.....F....#.g....S.........#......#",
      "######.##.##.I##.###.##.##.##.I##.###.#.##.#.####I.###.####.##.###.#",
      "####...g..........w...mmm..X.mmm.S#........X..M#...g.....w..g...h..#",
      "####################################################################"
    ] },
  { n: 2, name: "The long hill road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####..g#.....#......#.......E......fg#....g.mmm.............Fmmm#...g.#...#...h#.g.#",
      "#PP.@..#.###.#.##.####.##.##.###.##.###.I#.###.##.##.##.###.##.##.##.###.####..#I.##",
      "#PP....#........S..X...w...#.....S...#......F.....S...#.....#.....S...#..w.....X...#",
      "######.#.I##.##.##.##.####.#.###.##.####.##.##.##.###.##.##.##.##.##.##.###.##.##.##",
      "####.........#......g.......g..#X...........X...#..g..M...X..g..#.........#.......g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Bilberry goats" }, food: { name: "oatcakes" }, halves: [{"label":"Thaw","secs":35},{"label":"Frost","secs":20}], ring: 1.8 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/brigid.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/the-cailleach.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... OATCAKES?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Bilberry goats.","It is lambing season. Nobody told them they are goats."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["In you come!","Mind the fire."],"when":"the view runs ahead and meets Brigid"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Winter isn't done yet."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Frost follows her.","Carry the flame and it melts."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["She is early. Keep the flame close."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["There now. Spring."],"when":"the first time it ends"},
    open: {"who":"storyteller","text":["The fire is lit. The pen is open!"],"when":"the pen opens"},
    shut: {"who":"storyteller","text":["The hearth is cold. Bring the flame."],"when":"you bring goats to a shut pen"},
    far: {"who":"goat","face":"blank","text":["My hooves are cold."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
