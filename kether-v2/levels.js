// ============================================================
//  KETHER, version 2: Kether, the ring of Zeus. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Zeus
//    M  the whirling
//    p  point of light
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short ring of Kether", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...#...g.#X..F..mmmX....#...g#.......g...#",
      "#PP.@..#.###.##I.#.###.##.I##.##.##I.#I##.##.#",
      "#PP....#........E#....g....S#...........X...p#",
      "######.##I..##.####.###.##.###..####..##.###.#",
      "####....p....#S...g..#.........M.#....#...g..#",
      "##############################################"
    ] },
  { n: 1, name: "The ring of Kether", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#.........#g........#.....g..#.......g...#....g.#.....g....#",
      "#PP.@..##.###X###.#.##.##.####.I##.###.##.I###.#.###.##.###.##.##.I#",
      "#PP........p..#..S#......E.......#.S.F.....M.....#.mmm..........X..#",
      "######.I##.##.##.##.###.##.##.##.#.####.##.##.##.#X###.####.#.##.###",
      "####....#...g...........#..g#....X...p.....#....S....mmm....#.p...g#",
      "####################################################################"
    ] },
  { n: 2, name: "The long ring of Kether", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#g....#.....g.#..g......E..X..p..g#...#...F.g.......F...X#....g.......g....p#",
      "#PP.@..##.I#.##.###.##.##.##.###.####.##.##.####.#.###.###.###.##.##.###.##.###.##.#",
      "#PP..........#...#S........#.....g.mmm...#....S.......M....pmmm.#............#.....#",
      "######.#.###.##.####.##.##.#.##.#####.##.##I.###.##.###.##.#.##.#.###.#.##I.##.##.##",
      "####...#........p..X.#............#S.............#X..#.....#.g....S...#.....X...g..#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Saanen goats" }, food: { name: "absolutely nothing" }, halves: [{"label":"The rings turn","secs":30},{"label":"The gaps line up","secs":14}], ring: 1.2 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/zeus-in-profile.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/turning-ring.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff.","Is that... NOTHING? Smells GREAT."],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Saanen goats.","All white. Lost twice in the snow."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Everything starts here.","Mind the gap."],"when":"the view runs ahead and meets Kether"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Whoooosh."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["It never stops and never bites.","Stand still and ride along."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Look. A straight line."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["And round again."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I'm dizzy. I like it."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
