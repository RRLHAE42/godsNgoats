// ============================================================
//  VISHNU, version 2: the shore of the ocean of milk. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Vishnu
//    M  the churning sea
//    f  Matsya
//    k  kurma (ground or wall)
//    u  sunken (ground or wall)
//    v  stride (ground or wall)
//    z  blockade (ground or wall)
//    d  the discus
//    w  Garuda
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The milk ocean shore", difficulty: "Easy", time: 180,
    map: [
      "##############################################",
      "####..g.#X....E...f.F...g........g#...#....g.#",
      "#PP.@..###.I#.##.##.#..I##.#v.###.##.I##X###.#",
      "#PP.....#...........#.k....S..#...w...#......#",
      "#######.##.##.#.##.I##..###.#.#z.####.##I.##.#",
      "####...d.....S#...gmmm..X#..u...M.#.......g..#",
      "##############################################"
    ] },
  { n: 1, name: "Shesha's coils", difficulty: "Medium", time: 210,
    map: [
      "####################################################################",
      "####...#.....d...#..g...#g.......X..g...g...#...g..#....#..X..#g...#",
      "#PP.@..##.###.I#.#.###.###I.##.#.###.##.##.###v.##.###.##.###.##.#I#",
      "#PP....#...#...k.#S..E......f..#..S........M.....S.#.........u#....#",
      "######.###.#.##.##.###.z#.####.##.###.#.##.###I.##.#.##.#.##.###z..#",
      "####....g..X..mmm.......F..u.....mmm..#.X...#...w.......#k........g#",
      "####################################################################"
    ] },
  { n: 2, name: "The churning of the ocean", difficulty: "Hard", time: 240,
    map: [
      "####################################################################################",
      "####...#....g#.....d....g..#..X...#..g.#.....#...#.g...#..g.......#.k...#..u#.....g#",
      "#PP.@..#.##.###.##.##.####.#z.##.##.##.##..I###.###.##.#.###X##.####.##.#.z###I.##.#",
      "#PP....#........S.....X....u........f........F...mmm.u..M...............#..........#",
      "######.###..##I.##.####.##.#.##.###..###.###.##.###..###.v##.####.#.###.##.####.##.#",
      "####......mmm#.g..k.#......#E..S.......#g..X.....S.....#....w.F...S...g.....#X....g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Beetal goats" }, food: { name: "coconut sweets" }, halves: [{"label":"Calm ocean","secs":32},{"label":"The churning","secs":18}], ring: 1.6 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/vishnu.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/shesha-coils.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff.","Is that... COCONUT SWEETS?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Beetal goats.","They sleep through anything. Except snacks."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Rest a moment.","All is well here."],"when":"the view runs ahead and meets Vishnu"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Round and round and round."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["It turns everything in a slow spiral.","Stand still and hold on to a wall."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["The sea is waking. Hold on to me."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["There. Breathe out."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I was a boat for a minute."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
