// ============================================================
//  RHEA, version 2: the cradle road. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Rhea
//    M  Cronus's hand
//    s  stone in a blanket
//    d  shield dancers
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short cradle road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...#.......#..g#.g.F...#..g.#......#..g..#",
      "#PP.@..#.###I.##.###.###I#.###..##.###.#.###.#",
      "#PP.......s#..E...mmm..#.M.....S#........X...#",
      "######.###.#.#####.I##.##.##.##.#I.##.####.#I#",
      "####...#X..g...#.S........X#.d.......s.#...g.#",
      "##############################################"
    ] },
  { n: 1, name: "The cradle road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#........g......#mmm.g.F.........#...g.#g.........#.....g..#",
      "#PP.@..####..#.I##.####.##X##.###.##.##.I##.##.##.##.#.##.#.##I#.#.#",
      "#PP..........#....S............#.S.......#..d....S...#......X......#",
      "######.##.##X###.##.###.##I.##.#.###.##.##.###.#.##.##.##.##.##.##.#",
      "####....#g......s...#.E...........g#...smmmM..X#.......s..#.....g..#",
      "####################################################################"
    ] },
  { n: 2, name: "The long cradle road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####..........g....#.X.......#E..F..g..g#......X.......F..X......d..#......#..g#...#",
      "#PP.@..####.###.##.#.###.#.###.#####.##.###.##.###.##.##.####.#.###.#.###.##.####.##",
      "#PP..........#...S.......#......S....X..#..s.#S........#.M.........g.......#.......#",
      "######.##.##.#.I##.##.##.#.####.##.###.##.##.##I.##.##.###.##.#.###.##.#I.####X###.#",
      "####..g.#.....s....#.......g.#.....d........mmm..#..g...g.....#S....s.........mmmg.#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Toggenburg goats" }, food: { name: "warm milk" }, halves: [{"label":"Nap time","secs":32},{"label":"The hand","secs":16}], ring: 1.7 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/rhea.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/cronuss-hand.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... WARM MILK?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Toggenburg goats.","They saw a blanket. It was over."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Quick, dear.","Hold this blanket."],"when":"the view runs ahead and meets Rhea"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Hungry."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["It feels for anything wrapped up.","Make sure that isn't a goat."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Shields, boys! Make some noise!"],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["He's gone. Who was that he took?"],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I'm a baby now. Goodnight."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
