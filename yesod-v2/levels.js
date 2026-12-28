// ============================================================
//  YESOD, version 2: Yesod, the moonlit clockwork of Artemis. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Artemis
//    M  a dream goat
//    d  a dream goat
//    p  moon pool
//    t  the moon tortoise
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short moonlit clockwork", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....#......#..g..#.........F.g....#.....g#",
      "#PP.@..##I.##X####..##.##.#.##.#.##.I####.I#.#",
      "#PP....g#mmm...........g..#t..S#.............#",
      "######.##.###.##.##I.#I..##.##.##.##.####.##.#",
      "####......p..S....E..#....M..X........X..g..p#",
      "##############################################"
    ] },
  { n: 1, name: "The moonlit clockwork", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#....#........#..........mmm..F......#...#..g...#...#.....g#",
      "#PP.@..###.I####.#..###.##I.##.#####.##.##.####.##.##.###.#I#.##.###",
      "#PP.....#...p....#S.........X#.....S..p..t...#X...S.....#.....X....#",
      "######.###..###X####..##.##.##.###.##.#.##.I####.##.##.###.##.####.#",
      "####.....g...#.....g...E..g.....g#.....g.....M...#..mmm......p...g.#",
      "####################################################################"
    ] },
  { n: 2, name: "The long moonlit clockwork", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####........#...#.mmmmmm...#...E#.p..#....#.....#...g........g.F...#.g..#...X.....g#",
      "#PP.@..#.##.#.I####..##..###..###.##.##.####.##.##.##.##.###.#####.#.##.##.##.##I..#",
      "#PP....#.......S#..p.#....t.....#.........F.......S....#p.....S#....t.........#p...#",
      "######.#.##.###.#.##.#.##.##.##.##X.####.##.#.#I##.##.###.####.##.##.##.##.##.##..##",
      "####....g...#.....g..X..g..#....S...g#.....g.......X..M....#X...........#....g.....#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Alpine goats" }, food: { name: "or am i dreaming" }, halves: [{"label":"The moon shines","secs":30},{"label":"The clockwork turns","secs":14}], ring: 1.4 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/artemis-with-the-moon.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/dream-goat.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff.","Is that... or am I dreaming?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Alpine goats.","One of each is real. They are not sure which."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Look down.","That is the true one."],"when":"the view runs ahead and meets Yesod"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Baa. (No reflection.)"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["They lead real goats off the path.","Check the water for a reflection."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["The moon is turning. Hold still."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Next."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I fainted in the dream too."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
