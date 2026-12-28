// ============================================================
//  NETZACH, version 2: Netzach, Aphrodite's emerald garden. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Aphrodite
//    M  the iynx
//    r  rose arch
//    l  love-struck goat
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short emerald garden", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####..r.#...g..g......X...#r....g#....#...g..#",
      "#PP.@..##I.##.###.##.####.#.####.##..##.I##.##",
      "#PP....X#mmm..E..S....F......S...#..........r#",
      "######..#.##.I###.##I.##.##.##.####..I###.##.#",
      "####...........#.........g#.l....M.....X..g..#",
      "##############################################"
    ] },
  { n: 1, name: "The emerald garden", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#g....#...mmm.......g.....#.g....g....#......#......#..g...#",
      "#PP.@..##.###.#.##.###.###.##I.##.#.##.##.##.##.##.###.##I.###.###.#",
      "#PP.....#..X.....S...r.....F....S.#...l....X...S......g.......X...r#",
      "######.##.I##.#.##.###.###.##.##.###.##.#I.##.###.##.##.##.###.##.##",
      "####....r.....#.g....#E.....X........r..#.M.....mmm.r#.........g...#",
      "####################################################################"
    ] },
  { n: 2, name: "The long emerald garden", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####....#..g..g....#...g.#....g...#..l...#...F..g.....#..mmmg....#......r......g...#",
      "#PP.@..##I#.#.##.###.##.###.##.##.####..###.##.##I..###.##.####.##.##.####.##.I##.##",
      "#PP.........#.....S......#.....E..#...r........r...X..F.M.....S..#l.........#.....r#",
      "######..###.#.##.###.##.####.#.##.###.##.#.####.##.##.###.##X###.#.##.####.##.##.###",
      "####.......r.....X.........r.#X...S......#...g...#Smmm...r...#..g.......#X......g..#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Angora goats" }, food: { name: "love" }, halves: [{"label":"In bud","secs":32},{"label":"Full bloom","secs":16}], ring: 1.5 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/aphrodite.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/iynx.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... LOVE?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Angora goats.","In love already. With a bush."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Oh, look at them.","They are smitten."],"when":"the view runs ahead and meets Netzach"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Tweedle tweedle twist!"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Goats that see it dance after it.","Step between them and it stops."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Oh, let them have a moment."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["It never lasts. Lovely, though."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["We're getting married.","The bush said yes."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
