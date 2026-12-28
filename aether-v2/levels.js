// ============================================================
//  AETHER, version 2: the cloud road. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Aether
//    M  Night's veil
//    c  cloud step
//    v  weather vane
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short cloud road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...#...g.#..mmm.F....#....g......#X..#g..#",
      "#PP.@..#.I##.#.#I#.I#.##.#.##.####..I##.####.#",
      "#PP....#c....S...g..#...g..S....#........#..v#",
      "######.#.##.##.####.###.####.##.#.#I.#.#####.#",
      "####...v..X...E..............X..M....#.g..c..#",
      "##############################################"
    ] },
  { n: 1, name: "The cloud road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####...v#..g......mmm..E....#g....#mmm.#g..........#......X#.....g.#",
      "#PP.@..###.##X##.##.##.##.#####..###..##.##.###.##X#.###.#####I.##.#",
      "#PP.....#........S...#..........S.F......M....#.g..#.......#...c...#",
      "######.I##.##.##.##.####.#I.###.####..###.I##.#.##.##.####.#.##..###",
      "####.........c#.....g.......X.....c..g.#..........S....#......g...v#",
      "####################################################################"
    ] },
  { n: 2, name: "The long cloud road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####........g..#.....#.....g...g..#.c.F............g#....g...#..g#....#....X.....g.#",
      "#PP.@..###.###.#.###.#.##.####.##.#.###.I##.####.##.##.#####.###.#.##.##.##.##.###.#",
      "#PP........#..c#.S..X.......mmm..S....#...#.v..S....#.....c......#..........#......#",
      "######.##.###I.###.#.###.##.##.##.##.##.#####.#.##.####X.###.#.###.##.#.I##.#.####.#",
      "####...#....v.....g..mmm...E#.....X.......g..X#....M.....F...#..S.....#...g..c..v..#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Nigerian Dwarf goats" }, food: { name: "fresh air" }, halves: [{"label":"Bright air","secs":30},{"label":"Night's veil","secs":16}], ring: 1.2 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/aether.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/nights-veil.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... FRESH AIR?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Nigerian Dwarf goats.","Tiny. Fearless. Have not looked down yet."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Lovely day.","Don't look down."],"when":"the view runs ahead and meets Aether"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Hushhhh."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["It hides the clouds, not the way.","Follow the weather vanes."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["My mother's here. Remember the way."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["There you are! Still up here!"],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I looked down."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
