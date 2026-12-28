// ============================================================
//  MAUI, version 2: the islands Maui fished up. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Maui
//    M  the racing sun
//    r  sun rope
//    h  Maui's hook
//    n  island
//    q  isle2 (ground or wall)
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short island chain", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....#.n...#h.......g..#..gmmmr..#...#g..r#",
      "#PP.@.X##I..I##.##.##.##.##I.##.###.###.##I..#",
      "#PP.....#.....S..E..#.......S..........n#....#",
      "######..##.##.##.##.##.##.#.##.####.#.I##X##.#",
      "####....r..g..F.g..r...X..#.....#..M.......g.#",
      "##############################################"
    ] },
  { n: 1, name: "The island chain", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####...#r.....n.#...h#..g...........g....#....#....g.....#...#n..g.#",
      "#PP.@..#.I##.##.##.####.###.##.##.#.###.###..###.#.#.###.###.##.##.#",
      "#PP....#...#...g#..S.....E..r..S..#..n...#...g...S.#.....#..mmm...r#",
      "######.##.##.##.#.##.#.I##.##.##.###.##.I##..##.##.###..###.##I.##.#",
      "####.....g..X...............Fmmm.X.......M..r.#...X.........X#.g...#",
      "####################################################################"
    ] },
  { n: 2, name: "The long island chain", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####.....g...#......g......X#.mmm..g..#...g......n......#r..X...F.......#........g.#",
      "#PP.@..##.##.###.##.##.####.##.##.###.##.##I.#.###.##.#####.##.###.####.##.##.###.##",
      "#PP..........#r......#....h......r#..........#S.........#.....S.....#mmm.....n..r..#",
      "######.##.##X##.I#.####.##.###.##.###.##.##.###..###.##.##.###.####.#.###.##.####I.#",
      "####...#.........#S..n...g..F..E...S..#.....X....g.#.M......#g......g...#.....X#..g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Kiko goats" }, food: { name: "coconut" }, halves: [{"label":"Slow sun","secs":32},{"label":"Racing sun","secs":16}], ring: 1.2 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/maui.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/sun-ropes.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... COCONUT?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Kiko goats.","They followed a boat. It was not going anywhere."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Need an island?","I can get you an island."],"when":"the view runs ahead and meets Maui"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Can't stop! Can't stop!"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["While it races, the heat worries your goats.","Snare it at the four ropes."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Oh no you don't. Come back here!"],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Easy, big light. Easy."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["It was morning a minute ago."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
