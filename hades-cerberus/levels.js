// ============================================================
//  HADES  —  Cerberus boss (Dec 29), a copy of the skeleton goats level (hades-bones/, kept). Kelly (Dec 29, voice): "change
//   Cerberus from eating the goats to herding the goats"; "he's like your final boss"; "feed him the cake so he passes out. And
//   then you get the [goats] back." The maps are unchanged; Cerberus' numbers and his lines are new (marked below).
//  HADES  —  skeleton goats (Dec 29), a copy of version 2 (hades-v2/, kept). The maps and numbers are version 2's, unchanged.
//  Kelly (Dec 29, voice): "in Hades' world they should just all be skeletons. And then when Persephone shows up, they toggle
//   back to the other style of goat." Changed lines (Dec 29, AI assumption): "breed" (the goats are bones in the opening).
//  Version 2 (Dec 28): one long, thin underworld you walk down and back. Three maps: easy, medium and hard.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), pages "Hades · Maze, version 2" (A to E, marked READY TO BUILD
//  Dec 28 11:35 AM) and "Hades · Pieces", in the same format as Persephone version 2.
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?"
//  Kelly's Hades rules (Dec 23, her words): "when he's alone, his heart breaks, he poofs out of the frame"; thorns when
//   Persephone's gone; lava "bright pink when they first show up, and then... hardened over"; Cerberus "walks around and eats
//   goats. When he howls, the goats scatter... just like the siren"; power-up "all the goats turn to skeletons for 10 seconds".
//  Kelly (Dec 28): "Use the new walls and columns throughout." (her underworld walls and columns, Figma "Hades · Pieces")
//  The maps are the design's, square for square ("The maps, square by square"; AI assumption in that design). The design
//  checked that you and every goat can reach every shrine and the pen with the lava hot, without pushing a wall.
//  One row of letters per maze row.
//    #  underworld wall (Kelly's new walls; a wall standing alone in a lane, rows 1, 3 and 5 from column 5 on, is a thorn
//       hedge while Hades is alone and a leaf hedge while Persephone is here)
//    .  path      P  pen, 2 x 2, gate on the right      @  shepherd start      g  goat
//    S  shrine (goats brought here are sent to the pen)
//    L  lava: blocks everyone while Hades is alone; with Persephone it glows bright pink for 4 seconds, then hardens over
//       and you can walk across it
//    O  river (blocks everyone; 2 x 2 is Kelly's small river, 4 x 2 her medium one)
//    m  underworld mud (half speed for everyone; the picture is still to make, so a labeled stand-in shows)
//    X  column (Kelly's nine underworld columns take turns; they block everyone)
//    I  pushable wall (lean on it and it slides one tile)       F  fence (you hop it, goats can't)
//    E  where Hades starts       M  where Cerberus starts
//  AI assumptions (from the design, not said yes to yet): the maps, goat counts, shrines, the clock, Cerberus' numbers, the
//  35 s alone and 25 s together, the skeleton power once each half.
//  alone, together: seconds each half lasts, round and round.  time: the level clock, seconds.
//  cerberus: radius (his ring, squares), speed (squares a second), range (how many steps from his start he patrols),
//   howlEvery (seconds), howl (how far a howl reaches, squares), scatter (how long a scattered goat runs, seconds).
//   Since the Cerberus boss (Dec 29, AI assumptions): speed is how fast he walks while he collects goats (was 0.7, 0.8, 0.9;
//   now 1.6, 1.8, 2.0, against your walk of 3); range is how far he strolls around his den (the far end, away from the pen);
//   sleep is how long he stays asleep after the honey cake (30, 28, 25 s); cake is the honey cake's square [column, row],
//   a side pocket away from the start that you can reach with the lava hot (Easy 35,3; Medium 62,3; Hard 77,1).
//  hades: range (steps he strolls), speed, bonesAt (seconds into each half when he uses his power; since Dec 29 only the
//   together time is used, see god.js POWER_UP_IN), bones (how long the power-up lasts), pink (seconds the lava glows pink).
// ============================================================
window.LEVELS = [
  {
    name: "The gates of the underworld", difficulty: "Easy",
    alone: 35, together: 25, time: 150,
    cerberus: { radius: 1.6, speed: 1.6, range: 4, howlEvery: 12, howl: 4.5, scatter: 4, sleep: 30, cake: [35, 3] },
    hades: { range: 3, speed: 0.6, bonesAt: { alone: 14, together: 8 }, bones: 10, pink: 4 },
    map: [
      "##############################################",
      "####...g#....X..g#..g...X...L...............g#",
      "#PP.@..###..##.###.###.I#.#####.#####.OO..L#.#",
      "#PP.....#......E.F...#...M..#g.mmm#...OO.....#",
      "######..#L..I#.####I.#.L##.##.###.###I..I##.##",
      "####.........#..S.............S.......X.....g#",
      "##############################################"
    ]
  },
  {
    name: "The river of the dead", difficulty: "Medium",
    alone: 35, together: 25, time: 180,
    cerberus: { radius: 1.6, speed: 1.8, range: 4, howlEvery: 12, howl: 4.5, scatter: 4, sleep: 28, cake: [62, 3] },
    hades: { range: 3, speed: 0.6, bonesAt: { alone: 14, together: 8 }, bones: 10, pink: 4 },
    map: [
      "####################################################################",
      "####..g#.....L.....#.E....#..mmm..X...F.......#..........#...#....g#",
      "#PP.@..#.L#.##.I#X###.##.##I..###.##.###.###.I#.##.OOOO..##.##L.##.#",
      "#PP....#...........S...........S......#M..........XOOOO......#.....#",
      "######.#.###.#.###.###.##.##L..#.##.###.#####.#.L##....####.###X#I.#",
      "####.........#......g....g#.mmm#.g......g.#...#..S....g..L........g#",
      "####################################################################"
    ]
  },
  {
    name: "Hades' palace", difficulty: "Hard",
    alone: 35, together: 25, time: 210,
    cerberus: { radius: 1.6, speed: 2.0, range: 4, howlEvery: 12, howl: 4.5, scatter: 4, sleep: 25, cake: [77, 1] },
    hades: { range: 3, speed: 0.6, bonesAt: { alone: 14, together: 8 }, bones: 10, pink: 4 },
    map: [
      "####################################################################################",
      "####...g......g#...#...#..........F..g...#......g#...........F.......g....#X..#.g..#",
      "#PP.@..###.##.###I.#.#####.#L.###.#.##.#####.###.###.###.##.###.OOOO.##.####.##.##.#",
      "#PP....#...mmm....S....L........S.#.....g....#X..Smmm.......X#.SOOOO...............#",
      "######.###.#.####L.##.##.##.###.###X###.###I.###.#L#.###.###.###....L##.I##.##L.##.#",
      "####.......#..X....#........g.#E.........L...........M#..g................L......g.#",
      "####################################################################################"
    ]
  }
];
//  Numbers (design page E, "The numbers"): clock 2:30, 3:00, 3:30; Cerberus' ring 1.6 squares on every map ("his old one would
//  block the whole strip"); his speed 0.7, 0.8, 0.9; a howl every 12 s; skeletons for 10 s (Kelly's 10 seconds); pink 4 s.
//  The design reads version 1's howl 4.5 as "for 4.5 seconds"; version 1 used it as how far the howl reaches, and so does
//  this build (AI assumption). Cerberus' patrol range 6 and Hades' stroll range 3 are AI assumptions.

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  AI assumptions (the design's): Black Bengal goats; a pomegranate pie cooling in the underworld.
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Black Bengal goats" },
  food: { name: "a pomegranate pie", icon: "pie" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices:
//   - characters talk on the top wall row, the storyteller on the bottom one, never over the path or under your thumb;
//   - one voice at a time, two short lines at most; each line plays once a game; lines leave by themselves, a tap finishes one;
//   - Hades: "Low and a bit lonely. Fast and happy when she is there. A deep plucked string on each word."
//   - Cerberus: "Each word comes from a different head, big to small."
//   - the goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - the storyteller: "Even and plain, with no sound and no face."
//  AI assumptions: every line except Kelly's premise, the paces and the sounds, and when each line shows (the "when" notes).
//  Faces: [Kelly's drawing, left, top, width, height], the crop as parts of the picture (0 to 1), cut while the game runs.
//  Pace (seconds): word = between words; gap = the beat before the second line; think = the goats' long think.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    hades: { row: "top", bg: "#ddefc4", line: "#3e7a32", faceBg: "#ddefc4", sound: "pluck",
      pace: half => half === "together" ? { word: 0.13, gap: 0.45 } : { word: 0.34, gap: 0.75 },
      faces: { plain: ["art/clean/hades.png", 0.2, 0.02, 0.6, 0.33], glad: ["art/clean/hades-and-p-appear.png", 0.355, 0.025, 0.175, 0.21] } },
    cerberus: { row: "top", bg: "#fbd5e3", line: "#961e46", faceBg: "#fbd5e3", pace: { word: 0.32, gap: 0.6 }, sound: "bark3",
      faces: { growl: ["art/clean/dog.png", 0.33, 0.04, 0.36, 0.37] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      // Dec 29 (skeleton goats): the goat's face is a skeleton's while the goats are skeletons and the regular goat's (assets.js,
      // REGULAR_GOAT) once Persephone is here. The same crop fits both, since the two sets are drawn alike.
      faces: (() => {
        const A = window.GOAT_ART, crop = [0.45, 0.02, 0.55, 0.51];
        const fur = { blank: [A.goat.stand, ...crop], scared: [A.goat.scared, ...crop] };
        const bone = { blank: [A.skeleton.stand, ...crop], scared: [A.skeleton.scared, ...crop] };
        const f = { furBlank: fur.blank, furScared: fur.scared, boneBlank: bone.blank, boneScared: bone.scared };
        const bonesNow = () => !window.GOD || !GOD.bonesNow || GOD.bonesNow();
        for (const k of ["blank", "scared"]) Object.defineProperty(f, k, { enumerable: true, get: () => (bonesNow() ? bone : fur)[k] });
        return f;
      })() }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... PIE?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["Black Bengals. Down here, all bones.", "They like the dark. They love the dog."], when: "the gate loses; one faints at the bang (Dec 29, Cerberus boss: was \"Not the dog.\", AI assumption)" },
    hello: { who: "hades", face: "plain", text: ["Oh. Visitors.", "Have you seen my wife?"], when: "the view runs ahead and meets Hades" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "hades", face: "plain", text: ["No running.", "He loves running."], when: "the first time you run (kept for the Cerberus boss: he still loves a run)" },
    shrine: { who: "goat", face: "scared", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    thin: { who: "hades", face: "plain", text: ["You look a little thin.", "Better?"], when: "the first time he makes the goats glowing skeletons (since Dec 29 only while Persephone is here, when they have fur; Cerberus can't herd glowing goats)" },
    woof: { who: "cerberus", face: "growl", text: ["WOOF. Woof. (woof?)"], when: "THE ONE STOP: the first time you meet Cerberus (the game waits)" },
    rule: { who: "storyteller", text: ["Three heads, one job: herding your goats.", "Find the honey cake. Feed him."], when: "right after, in the same stop (Dec 29, Cerberus boss, AI assumption; was \"Three heads, all hungry. Keep goats out of his ring.\")" },
    // Dec 29, Cerberus boss (AI assumptions: every line below and when it shows)
    herd: { who: "cerberus", face: "growl", text: ["Good goat. Walkies."], when: "the first goat he herds" },
    nocake: { who: "storyteller", text: ["He barks at goats.", "Bring the cake, not the goats."], when: "the first time he barks your goats away" },
    cake: { who: "hades", face: "plain", text: ["Ah, her honey cake.", "He always naps after."], when: "you pick up the honey cake" },
    nap: { who: "cerberus", face: "growl", text: ["Nom. Nom. Nom.", "Zzz."], when: "you feed him the honey cake and he passes out" },
    wake: { who: "cerberus", face: "growl", text: ["WOOF! Who wants walkies?"], when: "the first time he wakes up" },
    here: { who: "hades", face: "glad", text: ["She's here! She's HERE!"], when: "together comes for the first time (the view slides to him)" },
    cooling: { who: "storyteller", text: ["Persephone is home. The lava is cooling."], when: "together is everywhere, right after" },
    toasty: { who: "goat", face: "blank", text: ["My feet are toasty."], when: "near the far end, with a goat following you" },
    back: { who: "hades", face: "plain", text: ["She'll be back.", "Winter always comes."], when: "the first time together ends" },
    home: { who: "goat", face: "blank", text: ["Home! What's for dinner?"], when: "the first goat you walk into the pen" },
    end: { who: "storyteller", text: ["Goats are still dumb.", "But they're home."], when: "the end card, when every goat is home" }
  }
};

// ============================================================
//  HOOKS FOR THE iPHONE TV APP (the same as Persephone version 2; the engine is ../v2/engine.js):
//   window.GNG.setStick(dx, dy)   push the thumb stick: dx, dy from -1 to 1 along the maze's across and down. How far it is
//                                 pushed is the speed: up to about 0.9 walks, 0.9 or more runs. Keeps steering until the next call.
//   window.GNG.releaseStick()     let go: the shepherd stops.
//   window.GNG.showStick(false)   hide the on-screen stick; showStick(true) brings it back.
//   window.GNG.tap()              the same as a tap on the screen: skips the opening, finishes a line, or ends the one stop.
//   window.GNG.state              "ready", "open" (the opening), "play", "won" or "lost".
//  From a parent page, for an <iframe>:  frame.contentWindow.postMessage({ type: "gng-stick", dx, dy }, "*"),
//   { type: "gng-stick-release" }, { type: "gng-show-stick", on: false }, { type: "gng-tap" }.
//  URL: ?stick=off  starts with the on-screen stick hidden.
//  The TV's tilt steering (Menu > Steer: Tilt, with "Playing on a TV?" on) works as in Persephone version 2.
// ============================================================
