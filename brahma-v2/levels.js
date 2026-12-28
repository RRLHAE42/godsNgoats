// ============================================================
//  BRAHMA, version 2: the lotus pond. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Brahma
//    M  Madhu and Kaitabha
//    v  Veda scroll
//    h  the hamsa
//    l  lotus
//    i  maya (ground or wall)
//    q  bloom (ground or wall)
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The first lotus", difficulty: "Easy", time: 180,
    map: [
      "##############################################",
      "####.....g....#g......#.g.#....v.....#...g..v#",
      "#PP.@..###.##X##.###.##.###I.##.###.##.#####.#",
      "#PP....#.........E...v...M#..i...X...#..X..l.#",
      "######.#.I#I#.###.#.#####.##.###I.##.#.I##.###",
      "####....l...v.F.S.#...hmmmg...#S.........#g..#",
      "##############################################"
    ] },
  { n: 1, name: "The four faces", difficulty: "Medium", time: 210,
    map: [
      "####################################################################",
      "####..g.......#..g.....#...g.....#h.....#.....#.g..mmm.i......X#.g.#",
      "#PP.@..#.##.####.###.####.##.I##X#.####.##..I###.##.##.##.#..#####.#",
      "#PP....#...v...S..#.....E..#.....#...g....X..g#...v.......#.l...v..#",
      "######.##I.##.###.#.##.###.#.###.#.###F.#.##.##.##.####.#I##..####.#",
      "####........l.....X......i...v.....S...l#..M.....S...#mmm......#.g.#",
      "####################################################################"
    ] },
  { n: 2, name: "The cosmic lotus", difficulty: "Hard", time: 240,
    map: [
      "####################################################################################",
      "####..g#...#..g................h..g#.l...v..g...#..g....l..g.#.X....F.....i......g.#",
      "#PP.@..##.##.##.###.##.###.##.##.###.##.###.###.###.#.##.##.##.##.####.##.###.##.###",
      "#PP....#.........mmml...#g...E...i.#X.mmm.....X.......M......#....S..........X..v..#",
      "######.##.##.##.I##.###.#.###.####.##.##I.#.##.##.##.##.##.#####.##.##.##I.###.##.##",
      "####..........v..S#..X......F......S......#.....#.S...#..h....v..g.........#..l...g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Jamnapari goats" }, food: { name: "jasmine rice" }, halves: [{"label":"Paths bloom","secs":35},{"label":"Maya","secs":16}], ring: 1.6 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/brahma.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/madhu-and-kaitabha.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... JASMINE RICE?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Jamnapari goats.","Long ears. They step on them."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Look, a new path.","I thought of it just now."],"when":"the view runs ahead and meets Brahma"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["We found these scrolls.","Honest."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["They fly off with a scroll each.","Walk under one and it drops it."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Not everything you see is there."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["And here is another path."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I walked on a path that wasn't. Splash."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
