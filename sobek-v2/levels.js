// ============================================================
//  SOBEK, version 2: the marsh canals of the Nile. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Sobek
//    C  crocodile
//    D  crocodile
//    c  crocodile
//    R  river (ground or wall)
//    s  ford (ground or wall)
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The low canal", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####......mmm...sX.S.....Xg......XRS#........#",
      "#PP.@..#####.###R#F###.####I##.###R.###D#I####",
      "#PP......X......s..............XXgs.........g#",
      "######.###I#I#.#C.###.########.###R#.##I#I#.##",
      "####......g#...gR..I..E....g#.....s..........#",
      "##############################################"
    ] },
  { n: 1, name: "The temple landing", difficulty: "Medium", time: 180,
    map: [
      "##################################################################",
      "####.......#....g...s.........I...E.s..........S...gR.D.........g#",
      "#PP.@..######I#.####R#g####I#.#F####R.#.######I##X##R##.######.###",
      "#PP.......XXX.......s.#......SX.....sg#...mmm.......s.....S..#mmm#",
      "######.#######.##I##C##.#########.##C###.#I####I#.##R####X######F#",
      "####................R..D........g..XRX....g..#......s.g..........#",
      "##################################################################"
    ] },
  { n: 2, name: "The crocodile mile", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####......X#.............ss..........#.RRg........E...gCRg......#....ss.mmm........#",
      "#PP.@..######.##I##I##.##CR###.#####.#.RR#####.######.#RR#####.##S#I#RR###I###S###.#",
      "#PP...............#.....gRR#...SXXg..S.CRX...g..#XX....ss...........gRR.#Xg.mmmX#g.#",
      "######.########.######I##RR####.#######RR######.#######RR####.#####F#RRD####F#.##F##",
      "####....X.............gXXRRD...........ss............D.RR#...........RR............#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Zaraibi goats" }, food: { name: "lotus bread" } };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#e2f0d2","line":"#2c5a24","faceBg":"#ffffff","pace":{"word":0.3,"gap":0.8},"sound":"low","faces":{"plain":["art/sobek.png",0.2,0,0.6,0.4]}},
    foe: {"row":"top","bg":"#e6efc9","line":"#3a5a1a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/croc-swim-1.png",0.4,0.1,0.6,0.8]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["art/goat-idle.png",0.45,0.04,0.55,0.5],"scared":["art/goat-scared-2.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... BREAD?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Zaraibi goats.","When they're scared, they jump and quiver."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["This is my river.","All of it."],"when":"the view runs ahead and meets Sobek"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["No splashing."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Snap."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Keep your goats out of its ring.","In the water it's bolder."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Rise, water."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["There. Clean."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I don't like the logs here."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
