window.LEVELS = [ {
    name: "Persephone's garden",
    difficulty: "Easy",
    summer: 45,
    winter: 30,
    time: 150,
    siren: {
        radius: 2.5,
        speed: .6,
        range: 5
    },
    pond: "medium",
    persephone: {
        radius: 2,
        speed: .7,
        range: 5,
        every: 4,
        max: 4
    },
    map: [ "#################", "#@....g.I......##", "#.##I#I.#.###I..#", "#.#g......#..M#.#", "#.#.##I.###.###.#", "#...IS...mmm#...#", "##I.#.#.OOOO#.#.#", "#g....#.OOOOF.#.#", "#.I#I.I...X.###.#", "#...g...X.g.#PP.#", "#.I###I.S.#I#PP.#", "#.E.I.mm..g..##X#", "#################" ]
}, {
    name: "Persephone's garden",
    difficulty: "Medium",
    summer: 35,
    winter: 25,
    time: 180,
    siren: {
        radius: 3,
        speed: .8,
        range: 5
    },
    pond: "large",
    persephone: {
        radius: 2,
        speed: .7,
        range: 6,
        every: 5,
        max: 4
    },
    map: [ "#####################", "#@....gI.mmm.......##", "#.###.##.###.#I###..#", "#.Ig.......#.....M#.#", "#.#.#I#.#I.#.###.##.#", "#...#S.mmm.....#....#", "###.#.#XOOOO.#.#.#I.#", "#g...g#OOOOOO#...#..#", "#.I##.#.OOOO.F.#.##.#", "#..X#....g..S..##PP.#", "#.###.####Ig#I.##PP.#", "#.g...I.E...g..F.##X#", "#####################" ]
}, {
    name: "Persephone's garden",
    difficulty: "Hard",
    summer: 28,
    winter: 22,
    time: 210,
    siren: {
        radius: 3.3,
        speed: 1,
        range: 8
    },
    pond: "large",
    persephone: {
        radius: 2,
        speed: .75,
        range: 6,
        every: 6,
        max: 4
    },
    map: [ "#########################", "#@....#...........#.....#", "#.#I#.#.#I#.#####.I.###.#", "#.#g.....S#.....M.#...I.#", "#.#.####.##.###.###.#.#.#", "#...#.mmm....#......#...#", "###.#.##F###.#.##I#.###.#", "#g..g.##OOOOX#....#....g#", "#.I##.#OOOOOOF.#.##.###.#", "#...#.#XOOOO.###....#.I.#", "#.#.#mmm........#.#.#...#", "#.#.#I###.##F##.#.#.##X##", "#...g...#.g.#.S.I..g.####", "#.#####.#.###.#####.#PP.#", "#g......#.....F.....#PP.#", "#.#Ig####.#I#.###.#####.#", "#.......E....mmm......g.#", "#########################" ]
} ];

window.STORY = {
    premise: "Goats are dumb. The world is dangerous. Get them home.",
    goat: {
        name: "fainting goats",
        line: "These are fainting goats. One fright and they keel right over!"
    },
    food: {
        name: "pomegranates",
        icon: "pomegranate"
    },
    god: {
        name: "Persephone",
        says: "Oh, goats! Hello, goats! Bring them to my flowers and I'll grow you more!"
    },
    lines: {
        smell: "Sniff, sniff... pomegranates! The goats shove the gate open and run off after them!",
        goal: "Find your goats and lead them home to the pen!"
    },
    pause: {
        monster: "siren",
        title: "The Siren!",
        text: "Her song lures goats away, and then she eats them. Keep your herd out of her circle!"
    },
    winter: "Winter is coming! When the season clock runs out, any goat outside the pen faints."
};