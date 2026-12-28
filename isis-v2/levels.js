// ============================================================
//  ISIS, version 2: the papyrus marshes of Chemmis. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Isis
//    K  her kite
//    N  the nest
//    s  scorpions
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The reed path", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####.........mmmm.......g#X....#.............#",
      "#PP.@..#.###X#F#X###.##.####.##g###g####X#I#.#",
      "#PP.......KX.....Ig........Xs.............g..#",
      "######.#.##.##.#I##.#I#.##I#.#I#.####.###.####",
      "####......I..g..S...E..............N#......S.#",
      "##############################################"
    ] },
  { n: 1, name: "The kite's marsh", difficulty: "Medium", time: 180,
    map: [
      "################################################################",
      "####......#X.....#....g......#....#mmm..S#.......I....X.......X#",
      "#PP.@..#.###.#I#.####.##.#F##.#I#.##.##.###g##I#.####S##.###.###",
      "#PP.......K...g....S......E...g..........X.......s......#N....g#",
      "######.#I#.####.###.##.###X#F#.##I#.##X####.###.##.####.###.####",
      "####......X.....X.......#...mmmm...g...s......g....Xg..........#",
      "################################################################"
    ] },
  { n: 2, name: "The hidden nest", difficulty: "Hard", time: 210,
    map: [
      "##################################################################################",
      "####...........mmm..........E..........g.#g..s........mmm...g......s.............#",
      "#PP.@..#.#F#.##.####S##.##.####.#I#.#I##.####.###.##.####.###.##.###.####X##.#I#.#",
      "#PP...........K....X...#.mmm..X...XX.......X....X.....g#...S.XXN...g...Xg..#.....#",
      "######.#F#.####.###.##.##.##.##.###s###.##I#.####.##.####.##.####.##.####.##F#.###",
      "####......#XX...#g.........g#..g..#............#.S...........I......#S..........g#",
      "##################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Saidi goats" }, food: { name: "lotus root" } };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/isis.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/scorpions.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... LOTUS ROOT?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["Saidi goats.","They'll follow anything with wings."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["I'm hiding something precious.","My bird knows where."],"when":"the view runs ahead and meets Isis"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Click. Click."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Scorpions sting goats inside their ring.","Walk right up to one and it backs off."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Set's storm. Hold on!"],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["He tires quickly."],"when":"the first time it ends"},
    open: {"who":"storyteller","text":["The nest! The pen is open!"],"when":"the pen opens"},
    shut: {"who":"storyteller","text":["Follow the kite to the nest first."],"when":"you bring goats to a shut pen"},
    far: {"who":"goat","face":"blank","text":["That bird went this way."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
