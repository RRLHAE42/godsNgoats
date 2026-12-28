// ============================================================
//  RA, version 2: the twelve hours of the Duat. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Ra
//    B  sun barque
//    P  Apep
//    G  gate
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "Six hours of night", difficulty: "Easy", time: 150,
    map: [
      "################################################",
      "####....g.X#........#g.g.....#.S..X#..X.P....g.#",
      "#PP.@..#I#.######.###I##.#IG##.##I##.G###.#I##F#",
      "#PP..............E......B...............X......#",
      "######.###.#G#I##.##GI##.##I##g###G#.####.#G#.##",
      "####.......#........#.......SImmm.X#...g...#...#",
      "################################################"
    ] },
  { n: 1, name: "Nine hours of night", difficulty: "Medium", time: 180,
    map: [
      "##################################################################",
      "####......X#Xg..SXG.mmm....Ig......G....S...#...g.#X....X#S..g...#",
      "#PP.@..######.####.##F#.######.##F#.#####.######.###G#.G##I#I#.###",
      "#PP.................B...g.....E..................................#",
      "######.###I##.###G.####.##I###.##IG.#####g######.##I##g####G##.###",
      "####.......#......#........GX......#..g.....G.....I.P.mmm#X......#",
      "##################################################################"
    ] },
  { n: 2, name: "The twelve gates", difficulty: "Hard", time: 210,
    map: [
      "######################################################################################",
      "####.......#........I...S....I..E..X#......S.#g.....#Xg.....G.....X#XX....X#S....P..g#",
      "#PP.@..###X#####.#I####.#####G.#######.G#####.####.#####I#.##F#G#.#####G.###I##X####.#",
      "#PP.....X...........................B....g.........S........................mmm......#",
      "######.###.#####.#G####.G#####g##G####.####F#.##G#.###I#G#.######.####F#.######.G###.#",
      "####.......#........#g......g#......#.....mmm#......#......g#.....g#.......G.g.......#",
      "######################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Barki goats" }, food: { name: "sun cakes" } };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/ra.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/apep.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... SUN CAKES?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["Barki goats.","Desert goats. Not fans of the dark."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["By day I shine.","By night I sail."],"when":"the view runs ahead and meets Ra"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Sssso much light. Let me help."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Apep eats goats in the dark.","He also goes for the barque, and puts it out."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Into the night. Mind the gates."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Morning already?"],"when":"the first time it ends"},
    open: {"who":"storyteller","text":["The night is done. The pen is open!"],"when":"the pen opens"},
    shut: {"who":"storyteller","text":["Not until every gate is passed."],"when":"you bring goats to a shut pen"},
    far: {"who":"goat","face":"blank","text":["It's very dark over here."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
