// ============================================================
//  RAPHAEL, version 2: the river road. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Raphael
//    M  Asmodeus
//    t  Tobias
//    f  fish
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short river road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....#...F...E...g.#..g.#..........#....g.#",
      "#PP.@..I###.##.##.###.###.###.###.I##.#.####.#",
      "#PP.....X...#S.....t..#.......S...mmm.X......#",
      "######.###.I#.###.##.##.##.##I.##.##.###.##.I#",
      "####...g..........#...f..M..X....g#.......g..#",
      "##############################################"
    ] },
  { n: 1, name: "The river road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####..g......#f..#..g...g..#.....X..g.F...#....X...f...#mmm#....g..#",
      "#PP.@..###.#.##.###.###.##.##I..#.##.###.##.###.###.##.#I.###.##.###",
      "#PP.....#.......X....#.........t#.S...#g...M....#..............#...#",
      "######..#.##.#I.####.#.##.##.##.#.##.##.#####.I##.##.###.####X##.###",
      "####.........#...S......E..#..............#....S..mmm.g....#...g...#",
      "####################################################################"
    ] },
  { n: 2, name: "The long river road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####....#.g...#.f.......g#...E.#...g#.....F.g.#....g............#.....F...#X......g#",
      "#PP.@..##.##.##.##X##..#####.###.##.#.##.##.###I#.##.###..##.##.###.####.###..###.##",
      "#PP...........#....#...........#S...........mmm.S....#..M.....S.#.X...f...#...mmm..#",
      "######..#.##.I#.##.#.###.#.##.##.##.##.##.###.###.##.##.##.#.##.#.###.#.I###..###.##",
      "####....#......g...S.....#..X.........t...#........X.....g.#.........g#.......g....#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Ardi goats" }, food: { name: "grilled fish" }, halves: [{"label":"Easy road","secs":35},{"label":"Asmodeus","secs":18}], ring: 1.7 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/raphael.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/asmodeus.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... GRILLED FISH?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Ardi goats.","Nothing wrong with them. They like the bandages."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Traveling?","I know this road."],"when":"the view runs ahead and meets Raphael"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Ugh. What is that smell?"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["He blocks the road and won't move.","Bring the fish and he runs."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Someone unpleasant is ahead."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Everyone well? Then on we go."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I'm cured! I wasn't sick!"],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
