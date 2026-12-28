// ============================================================
//  INANNA, version 2: the seven gates of Kur. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Inanna
//    G  gate
//    T  Ereshkigal's throne
//    D  galla
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The road down", difficulty: "Easy", time: 150,
    map: [
      "##################################################",
      "####...#..E....g..S.X.g.....G######G..S......##.X#",
      "#PP.@..##I#.#I#.#I#.#F##.GI###########I#I#.GI##.##",
      "#PP....................I.....g..#####......mmm.TX#",
      "######.####.#I#.G##.#IG#.######D###G#.####.#I##.##",
      "####...####....X###g.....######.......####.g..g..#",
      "##################################################"
    ] },
  { n: 1, name: "The seven gates", difficulty: "Medium", time: 180,
    map: [
      "##################################################################",
      "####...###..g....##.......#####.....####...X..####mmm....#g..D...#",
      "#PP.@..###F##.##I##.G##I#.#####.###.####g#I#G.####.##G##.#I##.##.#",
      "#PP.........E...S.......G.......##G..g....mmm..g.....X##......##g#",
      "######.######.#I###g#####.#F###X###I###G.##I#.#I##S######G###X##.#",
      "####...######...........XXg...............D.I.S....##########T...#",
      "##################################################################"
    ] },
  { n: 2, name: "Ereshkigal's house", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...####X..E...gX.....X##.....####G......g###..S..####.....g..#####.S...D#..g..X#",
      "#PP.@..#####F####.##F##.G###.#I#.#####.#I###.###.###.G###S##G###D#####.####.##I##.##",
      "#PP..........####....mmm......S#..........##.....###.####.######.##.g....XX....##..#",
      "######.#####.####.#####.##I#X###.##G##X##I##.#I#F###.####.######.###I#.#G##.##I###.#",
      "####...#####......#####..g..g###.......g...X.....##G..g..D######.......####g..Tmmm.#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Iraqi black goats" }, food: { name: "date syrup cakes" } };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/god.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#f3dfe6","line":"#5a1428","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/seven-gates.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff.","Is that... DATE SYRUP CAKES?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["Iraqi black goats.","They go down stairs without asking why."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["I went down there once.","It cost me my crown."],"when":"the view runs ahead and meets Inanna"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Leave something at the gate."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Each gate takes something, and the light goes with","it. Goats get more nervous the deeper they are."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Do you hear them waking?"],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Quiet again. Move."],"when":"the first time it ends"},
    open: {"who":"storyteller","text":["The throne! Now climb back up."],"when":"the pen opens"},
    shut: {"who":"storyteller","text":["Go down to the throne first."],"when":"you bring goats to a shut pen"},
    far: {"who":"goat","face":"blank","text":["I'd like my light back, please."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
