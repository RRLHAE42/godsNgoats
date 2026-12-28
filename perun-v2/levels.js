// ============================================================
//  PERUN, version 2: the oak hill. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Perun
//    M  the lightning
//    k  oak
//    t  serpent tracks
//    a  Perun's axe
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short oak hill", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....#......E...#k..g..#..g.......#.k..g..#",
      "#PP.@..###.##k.###.#.####.##I.##.##.I##.##.#k#",
      "#PP........X..S...g#......M...F......#...X...#",
      "######I.##.##.##.###.I##.####X##.###.#I.##.###",
      "####....#g..#.mmma..t.....#....S.....t......g#",
      "##############################################"
    ] },
  { n: 1, name: "The oak hill", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####........mmm.....#E..gmmm.F..g...#......g.....g#k......#X...#..g#",
      "#PP.@..###.##.#.##k.#.##.I#.###.###.#.###k.###.##.#.###.####.#####.#",
      "#PP...........#X...S#.....X..#..k.S.....#.......S.#....t..#........#",
      "######.#I.###.#.##.##.##.##.####.##.##.###.I##.##.##.##.###I.#.#.k##",
      "####...#..g.......g....a.#..t.......#....M..#..X......#......g.#...#",
      "####################################################################"
    ] },
  { n: 2, name: "The long oak hill", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####....#...............a#.....#..X..g......X..g......#...#....#.....F.........#g..#",
      "#PP.@..##I.###.##.##.##.##.##.###.##..###.k###.##.##.###.####kk###.###.##.##I..##.k#",
      "#PP.........#...S........#.E..k.t..S.mmm#.k...........#.g.......S...t.....#X...#...#",
      "#######.###.###.##.#X##.k###.#####.#.##.##.##.##I.##.###.##.##.#.###.#.##.#.##.##.##",
      "####.......g..g....#.........g.#...F....g.....S#.t...mmm.M#...X....g.#...........g.#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Bulgarian Screw-horned goats" }, food: { name: "acorn bread" }, halves: [{"label":"Fair weather","secs":35},{"label":"Thunder","secs":18}], ring: 1.4 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/perun.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/lightning.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... ACORN BREAD?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Bulgarian Screw-horned goats.","Their horns point up. This worries them."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Stand tall!","Not under the tree."],"when":"the view runs ahead and meets Perun"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Rrrrumble."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["It hits the oaks, never the open.","Keep goats away from trees."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["I see him! Mind the trees."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Missed him. Got a tree."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I like that tree.","Can we stop under that tree?"],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
