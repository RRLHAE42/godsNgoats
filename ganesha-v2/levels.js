// ============================================================
//  GANESHA, version 2: Ganesha's temple court. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Ganesha
//    M  the growing wall
//    k  Mushika the mouse
//    o  modaks
//    h  mouse gap (ground or wall)
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The temple gate", difficulty: "Easy", time: 180,
    map: [
      "##############################################",
      "####..g.#...g..X..E..g..F.....g.#........#.g.#",
      "#PP.@..I#h..####.###.##.##.I##.##.###.#h.#.###",
      "#PP..........#...........M..X...#...#....#..o#",
      "######..#.##.##.I#.###.##.#####.#.I##X#I.##.##",
      "####..o.#k...Smmm#........o.#S..........g....#",
      "##############################################"
    ] },
  { n: 1, name: "The hall of offerings", difficulty: "Medium", time: 210,
    map: [
      "####################################################################",
      "####....#......o.#..g#...#..o.#...g..mmm.X...g..g....mmm..#g......o#",
      "#PP.@..I##X###.###h.##.###.##.#.##.##h.##.###.I#.##.###..###.#h#.###",
      "#PP.........k....#......g#......S...F.....M....#..........#....#X..#",
      "######.##.##.###.###.##I.#.##.#.##.##.###.####.#.##.##.#I.#..####.##",
      "####.......g.#..S....#...E....#..X......#....o....S..#............g#",
      "####################################################################"
    ] },
  { n: 2, name: "The inner sanctum", difficulty: "Hard", time: 240,
    map: [
      "####################################################################################",
      "####........#......k.....#....E#.g.......#g.....o...#........#...#..X.F........#..g#",
      "#PP.@..###.I##X###.#.h##.#.##.###.##.h##.#.####.##.##..####h.###.#.##.##..###I.#h.##",
      "#PP.........g.....S#..mmm#........X............S#....g...#mmmo...#S.......X....#...#",
      "#######.#.####.###.#.###.###.#.##.##.##.I#.###.###.##.##.##.####.##.###.#.####.##.##",
      "####....#...#..o...g.....g.....S...o.F.....X........#....M..g#......g.#....#..g...o#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Sirohi goats" }, food: { name: "laddu" }, halves: [{"label":"The way is clear","secs":35},{"label":"The walls grow back","secs":16}], ring: 1.2 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/god.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/temple-walls.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... LADDU?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Sirohi goats.","They came for the sweets. They stayed for the sweets."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Welcome, little ones.","Let us begin."],"when":"the view runs ahead and meets Ganesha"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Rumble."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["It grows back after he has passed.","Stay close behind him."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Obstacles again. We know what to do."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["There. The way is clear."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I may have eaten an offering."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
