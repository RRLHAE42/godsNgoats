// ============================================================
//  QUETZALCOATL, version 2: the wind's road to the temple. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Quetzalcoatl
//    z  maize
//    M  smoking mirror
//    a  ant form
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short plaza road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...#.mmm..#g.......g.a....#.g.....X...g..#",
      "#PP.@.X#.I###.#.###..####.I#.###.##.I#.#####.#",
      "#PP..........S#...E....#X......S.....#.......#",
      "######.##.###.#I.##.##.##.##.####.##.##.#I..##",
      "####..z.....g.....#........M..F.........g..z.#",
      "##############################################"
    ] },
  { n: 1, name: "The plaza road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#.mmm...g....#E..#......a...F.....#.g...Xa....#........X..g#",
      "#PP.@..I###.##.#.###.#.####.#I.###.####..I###.##.#.#.##.I##.##.##.##",
      "#PP.........g..#.S.....g.#.........S#..mmm.M.....#........#........#",
      "######.##.##.###.##.###.####X##.##.##.##.###.###.#.##.#.###.####..##",
      "####.......z...X.....#.........g#......z..#....S..g...#......g..z..#",
      "####################################################################"
    ] },
  { n: 2, name: "The long plaza road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####........g.#....g.....mmm.E.#.g..z....a...X#.g....#.......g..F.gmmm.a...#X..g...#",
      "#PP.@..##.##.###.##.##.##.#.##.#.##.##..##.##.##.###.#.##.#####.#.###.###..#.####..#",
      "#PP...........#..S........#.....S........#..g........#....z.#.S.#..........#.......#",
      "######.#.###.##I.###.###.###..####.##.#I.#.##.##.##.###.##.####.#.##.###.###.##..I##",
      "####...#......z.....X#.g....X..#....#.........F.S.......M....X........#.....g..z...#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Criollo goats" }, food: { name: "maize" }, halves: [{"label":"Wind from behind","secs":30},{"label":"Wind in your face","secs":20}], ring: 1.2 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/god.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"reed","faces":{"plain":["art/mirror-tile.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... MAIZE?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Criollo goats.","They weigh nothing. It matters here."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Hold on to your hat."],"when":"the view runs ahead and meets Quetzalcoatl"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Left? Right? Are you sure?"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Step on one and left is right.","It wears off in 4 seconds."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["And... the other way."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["I like it both ways."],"when":"the first time it ends"},
    open: {"who":"storyteller","text":["That's all the maize. The pen is open!"],"when":"the pen opens"},
    shut: {"who":"storyteller","text":["He's still waiting for his maize."],"when":"you bring goats to a shut pen"},
    far: {"who":"goat","face":"blank","text":["It's breezy."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
