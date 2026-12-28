// ============================================================
//  CYBELE, version 2: the parade road. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Cybele
//    M  the cymbals
//    l  parade lion
//    d  drum dancers
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short parade road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####.....g..#...g....#...g...X#.......#.....g#",
      "#PP.@..###.###.##..I##.##.##.##.###.###.##.###",
      "#PP....X..d..S..#E...#..l..S...g..#...X....d.#",
      "######.##I.I##.##.##.#..####I.###.##.##.I###.#",
      "####....#...F.............#.mmm.M...........g#",
      "##############################################"
    ] },
  { n: 1, name: "The parade road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####...#......#..g....#..mmm.........g#..g#......X....g......d#..g.#",
      "#PP.@..#.####.#I.####.#.#####.###.##.###I.#.###.##.###.##I.##.#.##.#",
      "#PP......mmmd.#....l..F...#....S..X.......#.........#..............#",
      "######.##X##.##.####.###.I#.##.#.####.#.####.###.##.#.####.##.###..#",
      "####..g#.......S..#...E....g...#.........M....#.S....l..#....X...g.#",
      "####################################################################"
    ] },
  { n: 2, name: "The long parade road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#.mmm.#...#.....#..g...E....#........d...#............g...#..g..F........g..#",
      "#PP.@..#.##I.###.#.##.###..####.##.##.#.#I.##.###.###.###.###.##.##.##.#.###.##.##.#",
      "#PP...g#.......S...d...#...........#...g#.......#S........X#....l......#...X.......#",
      "######.##.##.#.####.##.#.##.#X####.##..####X###.#.###.###.###.##.##.##.#.##.###.I#.#",
      "####............X#..g...l...#..S.....g......F.....g...M#.........#Smmm......d#.g...#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Turkish hair goats" }, food: { name: "street food" }, halves: [{"label":"The parade passes","secs":32},{"label":"Cymbals","secs":12}], ring: 1.6 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/cybele.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/cymbals.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... STREET FOOD?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Turkish hair goats.","They joined a parade. They don't know what for."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Fall in!","Mind the lions!"],"when":"the view runs ahead and meets Cybele"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["KSSSHHHH!"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["One crash and every goat near it faints.","Count four beats, then cross."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Big finish!"],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["From the top!"],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I got a garland. I ate it."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
