// ============================================================
//  PELE, version 2: Pele's mountain. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Pele
//    M  the vent
//    v  steam vent
//    w  Namaka's waves
//    r  lava rock
//    L  lava (ground or wall)
//    n  newstone (ground or wall)
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short lava slope", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####..X..r........E....F.......#.g.#....#g...#",
      "#PP.@..###.#.###.##I..####.##.###.##I..I###.X#",
      "#PP....#..v..S....#mmm.#...#S..w...#......r..#",
      "######.#I.##.###.###I..##.####.##.##.##.#.##.#",
      "####..g....#......g.....g.....X..M.....g#..v.#",
      "##############################################"
    ] },
  { n: 1, name: "The lava slope", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####.........#...X.#.........#..g..F...g#...w....#...#..mmm#...#g..#",
      "#PP.@..#.###.#.###.###.#####.##.##.#.##.###..#I#.##.##.###.###.##I.#",
      "#PP....#....v#.S.....E...#...#X.........#....#.S.#......r...v..#...#",
      "######.#.I#.###.##.#.#.I###.##.##.###.###.##.##.###.###.##.###.#.###",
      "####....g.......g..#r.......g....S.#...v...M..X...g..#..mmm..X....g#",
      "####################################################################"
    ] },
  { n: 2, name: "The long lava slope", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####....#.....#.g...#...#..E#...F.w....g...X#.....#......#.g...#...#....#X.....g...#",
      "#PP.@..##.##.I#.###.##.###.##.###.###.##.##.#.##I.##.###.#.###.#.####..I##.##.####.#",
      "#PP.....#.........v.#X..r.......#..v...#....#r.........M..mmm..F...w..g.#....v.....#",
      "######..#.#.####.##.###.###.##.##.##.###.##.##.##.#.##.###.##.##.####.#.###.#.###.##",
      "####...g......#S........#.g....g..S..X........mmmS#..g..v...X.....S#...r....#.....g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Island goats" }, food: { name: "sweet potato" }, halves: [{"label":"Cooling","secs":32},{"label":"Eruption","secs":18}], ring: 1.3 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/god.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/lava.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... SWEET POTATO?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Island goats.","Warm feet. Quick feet."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["You are on my mountain.","Walk kindly."],"when":"the view runs ahead and meets Pele"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Rrrrrumble."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["It moves one square at a time.","Wait for it to turn dark."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Stand back. I am making land."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["There. Something new."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["My feet are toasty."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
