// ============================================================
//  DURGA, version 2: the high pass. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Durga
//    L  her lion
//    M  Mahishasura
//    a  an asura
//    n  the night
//    x  trident rock (ground or wall)
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The first pass", difficulty: "Easy", time: 170,
    map: [
      "##############################################",
      "####....#mmm.....g#..g.......#..g....#.....g.#",
      "#PP.@..####.##.x#.##.##.###.####.#.#I#.#x.##.#",
      "#PP....g#...X...S.F.n..X.....#S.......X......#",
      "######.###I.#.I##.#.#I##.###.#.#####.##.##I.##",
      "####........#.....E...#...M....a.#.........g.#",
      "##############################################"
    ] },
  { n: 1, name: "The snow road", difficulty: "Medium", time: 200,
    map: [
      "####################################################################",
      "####...#..mmm.#...#g........X#....g......F.........g..mmm..#....g..#",
      "#PP.@..#.I###.#x.###.###.###.#..###.##x.###.##.####..###..####.##..#",
      "#PP....#g...X.....#...#...a..#..S............X....S..#...........X.#",
      "######.#.####.#.####.##I.###.#.##.#.##.I##.###.##.##.#.##I.##x.##..#",
      "####.......n..#S.........E..g.....#.....g#..M...#....n..a.......g..#",
      "####################################################################"
    ] },
  { n: 2, name: "The demon's peak", difficulty: "Hard", time: 230,
    map: [
      "####################################################################################",
      "####.....g.#........g....#...E..F...#.............g........#....X#....g.......#.g..#",
      "#PP.@..#.###.###.I#.###x.#.###.###.##x.##.####.##.##..###.###x..##.##.##.##X#I#.##.#",
      "#PP....#........S.#......#.X......S..............S#.....M........#....Fmmm....#....#",
      "######.##.##.##.#####X##.#.##.###.###.###.##.##.I###.####.###.##.#.##.###.###.#x#..#",
      "####.......#.....n.mmm.g.....a..#..g......g#..X........#..g#..S...n....a..#......g.#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Changthangi goats" }, food: { name: "semolina halwa" }, halves: [{"label":"Daylight","secs":30},{"label":"Night","secs":20}], ring: 1.8 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/god.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/mahishasura-forms.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff.","Is that... SEMOLINA HALWA?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Changthangi goats.","They sit next to the lion. They think it is a big cat."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Come close to my lion.","You are under my care."],"when":"the view runs ahead and meets Durga"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["I was a buffalo","a moment ago."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["He changes shape and charges.","Stay beside the lion."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Night is here. I do not sleep."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Dawn. Stand tall."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I petted the lion. It let me."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
