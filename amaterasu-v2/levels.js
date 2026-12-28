// ============================================================
//  AMATERASU, version 2: the High Plain of Heaven. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Amaterasu
//    M  the dark
//    v  the cave
//    r  mirror
//    k  rooster
//    d  the dancer
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short high plain", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...g#...mmm.#....F..g..g.........#......g#",
      "#PP.@..###.I#.####.#####.#.###.##.##.#I.##X###",
      "#PP.........#....S...#...#..v..d.....#.k.....#",
      "######.####X##.###..I#X###.I##.#.###.###.I##.#",
      "####...k#....r..E..g....M.....S#............g#",
      "##############################################"
    ] },
  { n: 1, name: "The high plain", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####.........#..g........#...g......g..#...#...v.....mmm...#...#g..#",
      "#PP.@..###..##.I#.#.##.####.##.I##.##.####.##.##.##.##.#.###.I####.#",
      "#PP........k......#S...E.#......F..S...#..M.....S#....g.....k..#...#",
      "######.#.###.#.##.##.###.##.###.##.##.##.###.##I.#.##.####.#.#####.#",
      "####...#.g...#...X......r...X..........k...g..d..X.mmm.#X..#...g...#",
      "####################################################################"
    ] },
  { n: 2, name: "The long high plain", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#g.......#..g.........#..r#.X...g......#....#v.......g.#...g.#......#...#.g.#",
      "#PP.@..#.###.#I.###.####.##.##.###.##.##.##.###..###.##.##.##.#.##.####.##.###.###.#",
      "#PP....#.......S#...X........#E........F....mmm....#.d..M#....S.....#.........k#...#",
      "######.#.#####..#.##.##.##.####.##.##.###.#I.###.#X#.##.##.##.##.##.#.##.###.###.I##",
      "####.......#......k...#......g..S#...g.......k#.S...g.........F...X....mmmX.......g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Shiba goats" }, food: { name: "plum" }, halves: [{"label":"Sunlight","secs":35},{"label":"The dark","secs":20}], ring: 1.2 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/amaterasu.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/cave.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... PLUM?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Shiba goats.","They wake at sunrise. Loudly."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Good morning.","It is always morning here."],"when":"the view runs ahead and meets Amaterasu"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["..."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Goats wander off in the dark.","Stay near the roosters."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["I need a little time alone."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["All that noise, for me?"],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["Is it bedtime?"],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
