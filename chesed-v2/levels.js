// ============================================================
//  CHESED, version 2: Chesed, Poseidon's blue courts. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Poseidon
//    M  the full bowls
//    b  overflowing bowl
//    u  the unicorn
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short blue courts", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...#.g.....g...F..gmmm..#..g.#....#..g...#",
      "#PP.@..#I..####.##.#.##.##I.#I..##.##.###.##.#",
      "#PP....#....#.....E#....#b..S....#..........X#",
      "######.#.##.#I#.##.##..####.###..#.##.#I.##.##",
      "####......X......S.....X...u#...M.....#....g.#",
      "##############################################"
    ] },
  { n: 1, name: "The blue courts", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#...X#..g#....b.#....#...X...#u..mmm#g............#.....g..#",
      "#PP.@..##.##.##I.#.##.###I#..##.##.#####.##.#.##.####.##.##.I##.##X#",
      "#PP.....#mmm......S.....#....g..S#..g.....M.#.....X...#...#...#....#",
      "######.##.##.#.####.###.#.##.##.##.###.####.#.I##.#.####.##.###.##.#",
      "####.......g.....#.....E.....#.......F.........S..#g...........b..g#",
      "####################################################################"
    ] },
  { n: 2, name: "The long blue courts", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####....#...#........#......E......#....#....mmm..X#.b.#...#............#.......g..#",
      "#PP.@..###.####.###.###.##.##.####.#..###.##.I###.###.####.#.##.###.###.#.I##.##.###",
      "#PP......g..#...#.S..#...b.#...S...#.mmm.g....u..S.#......g#....S.......F..b...X...#",
      "######.##.###X#I#..###.###.###.##.##.##.###.##.##.##.####.##.###.###.##.###.##.##.##",
      "####............g......g....X..F....g...#......#....g...M.....X...#.g..........#.g.#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Oberhasli goats" }, food: { name: "everything" }, halves: [{"label":"Plenty","secs":32},{"label":"The wave","secs":14}], ring: 1.3 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/poseidon-enthroned.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/overflowing-bowl.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... EVERYTHING?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Oberhasli goats.","They had breakfast. Twice. Ask again later."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Eat!","Eat! There is always more."],"when":"the view runs ahead and meets Chesed"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Glorp."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["They refill as fast as goats can eat.","Keep the herd moving."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Too heavy to walk? Allow me."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["More? There is more."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I need to be rolled."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
