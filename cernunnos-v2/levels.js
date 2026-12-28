// ============================================================
//  CERNUNNOS, version 2: the deep wood. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Cernunnos
//    H  ghost hound
//    h  ghost hound
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The acorn wood", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####........X.......Ig.........gI....#g..X...#",
      "#PP.@..##.###S##.##.####.##I#.#I#.##.###.###.#",
      "#PP.......#.............E#........H.....S....#",
      "######.#.##.##.##X####.##.#I##.##F#.##X##.##I#",
      "####.........g.Ig......X.........mmm...X....g#",
      "##############################################"
    ] },
  { n: 1, name: "Under the antlers", difficulty: "Medium", time: 180,
    map: [
      "################################################################",
      "####......#X.....X#S......X...Xg............S...#X.gX....Xg....#",
      "#PP.@..#.##g##.###.#I#.###.##.##.####.##.###X##.##.##.##.#I##.##",
      "#PP.....................#E........g#...g...Ig..........Smmm....#",
      "######.#F#.##I#.#I##g#I#X###.##.####.###.####.###.##F#.###.###.#",
      "####.........................#...........H...........#....#.mmm#",
      "################################################################"
    ] },
  { n: 2, name: "The hound's round", difficulty: "Hard", time: 210,
    map: [
      "##################################################################################",
      "####.....X#..........X#....X.....g......#g..EX#.........H.........H..X..g..XXg...#",
      "#PP.@..###X#I##.###.####.##.#I#.##I#X####X##.###.##.###.####.##.####.##.##.####.##",
      "#PP.....X.........X.........g..S...S.........mmm.g....#.......S.....#............#",
      "######.##.#F#.###.###g##I#.####.##.#F#.##.###.###.#I##.###.##.####.##F#.####.##.##",
      "####.......................#......#.....g...mmm........g.....#....g..S.....#.....#",
      "##################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Old Irish goats" }, food: { name: "acorns" } };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#e4f0d6","line":"#2f5a22","faceBg":"#ffffff","pace":{"word":0.34,"gap":0.9},"sound":"low","faces":{"plain":["art/cern.png",0.15,0,0.7,0.42]}},
    foe: {"row":"top","bg":"#dff3f4","line":"#1f5a66","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/ghost-dog.png",0.45,0.05,0.55,0.7]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["art/goat-idle.png",0.45,0.04,0.55,0.5],"scared":["art/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... ACORNS?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["Forest goats.","They'd follow anyone with a snack."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Walk softly.","The wood is listening."],"when":"the view runs ahead and meets Cernunnos"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Softly."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Awooo."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["When it howls, it splits in three.","Stand close and it gives up the chase."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["The hunt is up."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Hush now. All is well."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["It's very tree in here."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
