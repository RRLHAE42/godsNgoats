// ============================================================
//  ENKI, version 2: the canals of Eridu. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Enki
//    B  the me boat
//    t  me tablet
//    M  enkum
//    R  canal (ground or wall)
//    a  sluiceA (ground or wall)
//    b  sluiceB (ground or wall)
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The sweet water", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####......g#.......a.#t....Smmm.....R.S..#g..#",
      "#PP.@..#I#####E###.M.##.###F###.#I#.R.###.##.#",
      "#PP................b...g....XX#.....a........#",
      "######.#I#I##.####.R.##.#I#I#g#####.R.#.###I##",
      "####....B......gXX.R..........Xt....b.g......#",
      "##############################################"
    ] },
  { n: 1, name: "The sluice gates", difficulty: "Medium", time: 180,
    map: [
      "################################################################",
      "####..........mmm...gX.R.....Ig......a...............R..g.....g#",
      "#PP.@..#F##g#######.##.M.#.#######I#.R.###.######.##.R.####.####",
      "#PP........#....S......a..E......Xg..b.Smmm...#t.....a.t#.....X#",
      "######.###I###.#I###X#.R.####X####I#.M.#I######.####.R.##F######",
      "####....B...X........#.b.........t...R......gX....gX.b......S..#",
      "################################################################"
    ] },
  { n: 2, name: "The boat of heaven", difficulty: "Hard", time: 210,
    map: [
      "##################################################################################",
      "####..............X.......a..........t#..a.X..S.........a.t.....#..S...a..g....g.#",
      "#PP.@..#####I##.#######S#.M.#.####I#.###.R.##.######S##.R.###.#F######.M.###F#I#.#",
      "#PP........#.B....g.......R.#............R....XX.....#..R...Xg.........b.XX......#",
      "######.#######.#######.##.R.#######X####.M.#####I###.##.R.##X#####F###.R.###.#I###",
      "####......X........#..g...b.g.X..E.mmm.g.b.t.#.gmmm...g.b........g.....R...#....t#",
      "##################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Meriz goats" }, food: { name: "carp and onions" } };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/enki.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl"},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff.","Is that... CARP AND ONIONS?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["Meriz goats.","They think water is a wall. They're right."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["I keep the rules of the world.","They're over there. And over there."],"when":"the view runs ahead and meets Enki"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Blub."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["The gates swap on the clock.","If one is shut, wait, or use the other."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["And... switch."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Back they go."],"when":"the first time it ends"},
    open: {"who":"storyteller","text":["She's sailing! The pen is open!"],"when":"the pen opens"},
    shut: {"who":"storyteller","text":["The boat needs more tablets first."],"when":"you bring goats to a shut pen"},
    far: {"who":"goat","face":"blank","text":["Is this the same canal?"],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
