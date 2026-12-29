window.LEVELS = [ {
    name: "Persephone's garden",
    difficulty: "Easy",
    summer: 35,
    winter: 25,
    time: 210,
    siren: {
        radius: 1.6,
        speed: .5,
        range: 3
    },
    persephone: {
        radius: 2,
        speed: .7,
        range: 5,
        every: 2,
        max: 4
    },
    poms: [ [ 23, 1 ], [ 33, 5 ] ],
    first: {
        goat: [ 13, 5 ],
        from: [ 10, 1 ],
        pom: [ 8, 1 ]
    },
    treats: {
        open: [ [ 12, 1 ], [ 33, 1 ] ],
        regrow: 10,
        sniff: {
            goat: [ 8, 3 ],
            wall: [ 9, 3 ],
            push: [ 1, 0 ]
        },
        hide: {
            "9,3": "treat",
            "18,4": "treat",
            "25,4": "crown",
            "28,2": "treat2",
            "37,4": "narcissus",
            "42,2": "treat"
        }
    },
    map: [ "##############################################", "####...#.....#....#...mmm.#...#......OOOO...g#", "#PP.@..#.###.#.#SS#.#.###.#.I.#.#SS#.O.O..I..#", "#PPF.#..gI...#..SS..#..E....#..g#SS....O..#.##", "####.#.#.###.#.O..I.###.#I#.#OO.#.#.#I...##.##", "####...#.....g....g...#...#...F.....#..#M...g#", "##############################################" ]
}, {
    name: "Persephone's garden",
    difficulty: "Medium",
    summer: 35,
    winter: 25,
    time: 270,
    siren: {
        radius: 1.6,
        speed: .6,
        range: [ 5, 4 ]
    },
    persephone: {
        radius: 2,
        speed: .7,
        range: 5,
        every: 2.5,
        max: 4
    },
    poms: [ [ 23, 1 ], [ 34, 5 ], [ 46, 1 ] ],
    first: {
        goat: [ 13, 5 ],
        from: [ 10, 1 ],
        pom: [ 8, 1 ]
    },
    treats: {
        open: [ [ 12, 1 ], [ 33, 1 ] ],
        regrow: 10,
        sniff: {
            goat: [ 8, 3 ],
            wall: [ 9, 3 ],
            push: [ 1, 0 ]
        },
        hide: {
            "9,3": "treat",
            "18,4": "treat",
            "25,4": "crown",
            "28,2": "treat2",
            "37,3": "narcissus",
            "47,4": "treat",
            "54,2": "wheat",
            "61,2": "treat",
            "65,3": "treat"
        }
    },
    map: [ "####################################################################", "####...#.....#....#...mmm.#...#........g...#.....#....#...mm...#.g.#", "#PP.@..#.###.#.#SS#.#.###.#.I.#.#SS#.##OOO.#.###.#SS#.I.OOOO.I.#.#.#", "#PPF.#..gI...#..SS..#..E....#..g#SS..I...M...#....SS#......O.....I.#", "####.#.#.###.#.O..I.###.#I#.#OO.#..#.#.###.#.#.I##..#.#..OOO#.##.O.#", "####...#.....g....g...#...#...F........#...#..g.......#...#.M..#.g.#", "####################################################################" ]
}, {
    name: "Persephone's garden",
    difficulty: "Hard",
    summer: 35,
    winter: 25,
    time: 300,
    siren: {
        radius: 1.6,
        speed: .75,
        range: [ 6, 4, 3 ]
    },
    persephone: {
        radius: 2,
        speed: .75,
        range: 5,
        every: 3,
        max: 4
    },
    poms: [ [ 23, 1 ], [ 34, 5 ], [ 46, 1 ], [ 56, 5 ] ],
    first: {
        goat: [ 13, 5 ],
        from: [ 10, 1 ],
        pom: [ 8, 1 ]
    },
    treats: {
        open: [ [ 12, 1 ], [ 33, 1 ], [ 70, 1 ] ],
        regrow: 10,
        sniff: {
            goat: [ 8, 3 ],
            wall: [ 9, 3 ],
            push: [ 1, 0 ]
        },
        hide: {
            "9,3": "treat",
            "18,4": "treat",
            "25,4": "crown",
            "28,2": "treat2",
            "37,3": "narcissus",
            "47,4": "treat",
            "54,2": "wheat",
            "61,2": "treat",
            "65,3": "treat",
            "73,2": "crown",
            "78,3": "treat2"
        }
    },
    map: [ "####################################################################################", "####...#.....#....#...mmm.#...#........g...#.....#....#...mm...#.g.....#....#...mmm#", "#PP.@..#.###.#.#SS#.#.###.#.I.#.#SS#.##OOO.#.###.#SS#.I..O...I.#.#.OOOM#.I..#.#.####", "#PPF.#..gI...#..SS..#..E....#..g#SS..I...M...#....SS#...OOOO.....I.O...#..F...I....#", "####.#.#.###.#.O..I.###.#I#.#OO.#..#.#.###.#.#.I##..#.#..O..#.##.#.OOO.#.#..#.#OO.##", "####...#.....g....g...#...#...F........#...#..g.......#...#.M..#.g..g....#..g...O..#", "####################################################################################" ]
} ];

window.STORY = {
    premise: "Goats are dumb. The world is dangerous. Get them home.",
    goat: {
        name: "fainting goats"
    },
    food: {
        name: "pomegranates",
        icon: "pomegranate"
    }
};

window.TREATS = {
    name: "carrot",
    drawn: true,
    art: "art/treats/carrot.png",
    scent: "#e8862a",
    powers: {
        crown: {
            name: "Flower crown",
            art: "art/treats/flower-crown.png",
            secs: 12,
            tag: "Flower crown!",
            wear: true,
            free: true
        },
        narcissus: {
            name: "Narcissus",
            art: "art/treats/narcissus.png",
            secs: 12,
            tag: "Ooh, pretty!"
        },
        wheat: {
            name: "Demeter's wheat",
            art: "art/treats/wheat.png",
            secs: 0,
            tag: "Still standing!"
        }
    }
};

window.SPEECH = {
    voices: {
        storyteller: {
            row: "bottom",
            bg: "#f2e3a6",
            line: "#0b0805",
            pace: {
                word: .2,
                gap: .6
            },
            sound: null
        },
        persephone: {
            row: "top",
            bg: "#ddefc4",
            line: "#3e7a32",
            faceBg: "#ddefc4",
            pace: {
                word: .15,
                gap: .6
            },
            sound: "harp",
            faces: {
                glad: [ "art/clean/persephone.png", .228, .084, .532, .344 ],
                plain: [ "art/clean/persephone-walk-a.png", .263, .084, .521, .344 ]
            }
        },
        siren: {
            row: "top",
            bg: "#fbd5e3",
            line: "#961e46",
            faceBg: "#fbd5e3",
            pace: {
                word: .42,
                gap: .7
            },
            sound: "sung",
            faces: {
                sing: [ "art/clean/siren-sing.png", .32, .121, .396, .393 ],
                sweet: [ "art/clean/siren-idle.png", .202, .055, .656, .407 ],
                chomp: [ "art/clean/siren-chomp.png", .312, .135, .413, .407 ]
            }
        },
        goat: {
            row: "top",
            bg: "#ffffff",
            line: "#0b0805",
            faceBg: "#fbf6e6",
            pace: {
                word: .07,
                think: .7,
                gap: .5
            },
            sound: "bleat",
            faces: window.GOAT.faces
        }
    },
    lines: {
        introLand: {
            who: "storyteller",
            text: [ "Long ago, in Greece, there was", "a garden where it was always summer." ]
        },
        introGod: {
            who: "storyteller",
            text: [ "It belongs to Persephone.", "Whatever she walks past, grows." ]
        },
        introGrow: {
            who: "persephone",
            face: "glad",
            text: [ "Flowers! Carrots!", "Oops. More carrots." ]
        },
        introHades: {
            who: "storyteller",
            text: [ "But every year her husband Hades", "takes her down to the underworld." ]
        },
        introWinter: {
            who: "storyteller",
            text: [ "Her mother, Demeter, misses her", "so much that winter comes." ]
        },
        introSpring: {
            who: "persephone",
            face: "glad",
            text: [ "I'm back! Mother,", "you can stop the snow." ]
        },
        introPen: {
            who: "storyteller",
            text: [ "Your goats live here too,", "safe and sound in their pen." ]
        },
        sniff: {
            who: "goat",
            face: "blank",
            text: [ "Sniff. Sniff.", "Is that... carrots?" ]
        },
        fainting: {
            who: "storyteller",
            text: [ "These are fainting goats.", "One fright and over they go." ]
        },
        premise: {
            who: "storyteller",
            text: [ "Goats are dumb. The world is dangerous.", "Get them home." ]
        },
        goal: {
            who: "storyteller",
            text: [ "Find your goats. Bring carrots." ]
        },
        napping: {
            who: "persephone",
            face: "plain",
            text: [ "Is he... napping?" ]
        },
        shrine: {
            who: "goat",
            face: "scared",
            text: [ "Wheeeee!" ]
        },
        grow: {
            who: "persephone",
            face: "glad",
            text: [ "Want another goat?", "Too late, I made one." ]
        },
        hungry: {
            who: "siren",
            face: "sing",
            text: [ "La la laaa...", "who's hungry?" ]
        },
        snacks: {
            who: "siren",
            face: "sweet",
            text: [ "Come here, little snacks." ]
        },
        rule: {
            who: "storyteller",
            text: [ "Keep your goats out of her ring.", "A narcissus distracts her." ]
        },
        salad: {
            who: "siren",
            face: "chomp",
            text: [ "Fine. I'll have a salad." ]
        },
        ride: {
            who: "persephone",
            face: "plain",
            text: [ "My ride's here.", "Mind the goats!" ]
        },
        winterPlain: {
            who: "storyteller",
            text: [ "Winter! The cold makes goats faint." ]
        },
        winter: {
            who: "storyteller",
            text: [ "Winter! The cold makes goats faint.", "Demeter's wheat keeps them standing." ]
        },
        ice: {
            who: "storyteller",
            text: [ "That one's frozen till summer.", "Walls you've moved still slide." ]
        },
        fence: {
            who: "storyteller",
            text: [ "Goats can't jump fences." ]
        },
        wet: {
            who: "goat",
            face: "blank",
            text: [ "Is this floor... wet?" ]
        },
        spring: {
            who: "persephone",
            face: "glad",
            text: [ "Back in spring!", "Miss me?" ]
        },
        home: {
            who: "goat",
            face: "blank",
            text: [ "Home! What's for dinner?" ]
        },
        wall: {
            who: "goat",
            face: "blank",
            text: [ "Sniff. Sniff.", "Lunch is in the wall." ]
        },
        snub: {
            who: "goat",
            face: "blank",
            text: [ "No snack?", "Then no goat." ]
        },
        crown: {
            who: "storyteller",
            text: [ "Persephone's flower crown.", "Goats follow you, no carrots needed." ]
        },
        narcissus: {
            who: "storyteller",
            text: [ "A narcissus! It goes off", "when the Siren comes near." ]
        },
        warn: {
            who: "persephone",
            face: "plain",
            text: [ "Not the pomegranates!", "Trust me on this one." ]
        },
        pom: {
            who: "storyteller",
            text: [ "Watch out for pomegranates!", "Hades captures goats that eat them." ]
        },
        myth1: {
            who: "storyteller",
            text: [ "Persephone once ate pomegranate seeds", "down in the underworld." ]
        },
        myth2: {
            who: "storyteller",
            text: [ "So part of every year she's Hades' queen.", "Now he gets your goat, too." ]
        },
        math: {
            who: "storyteller",
            text: [ "You started with {goal} goats.", "{Short} [is|are] missing." ]
        },
        fill: {
            who: "storyteller",
            text: [ "Take one to Persephone", "to fill the [gap|gaps]." ]
        },
        fillWinter: {
            who: "storyteller",
            text: [ "Persephone's back in spring. Then", "take one to her to fill the [gap|gaps]." ]
        },
        toHer: {
            who: "storyteller",
            text: [ "You're {short} short. Follow the", "arrow and take them to Persephone." ]
        },
        toHerWait: {
            who: "storyteller",
            text: [ "Persephone's away till spring.", "Keep a goat with you." ]
        },
        grab: {
            who: "storyteller",
            text: [ "You're {short} short. Grab a goat", "and take it to Persephone." ]
        },
        fetch: {
            who: "storyteller",
            text: [ "You're {short} short. Go stand still", "in the pen and a goat comes out." ]
        },
        again: {
            who: "storyteller",
            text: [ "That's {goal} again.", "Now bring them home." ]
        },
        find: {
            who: "storyteller",
            text: [ "{Out} [goat is|goats are] still out there.", "Follow the arrow." ]
        },
        wheat: {
            who: "storyteller",
            text: [ "Demeter's wheat! It goes off", "when the season turns." ]
        },
        end: {
            who: "storyteller",
            text: [ "Goats are still dumb.", "But they're home." ]
        }
    }
};

window.INTRO = {
    beats: [ {
        id: "land",
        see: "map",
        line: "introLand",
        wait: .5,
        title: [ "The Meadow", "Persephone's garden, in Greece" ]
    }, {
        id: "god",
        see: "god",
        line: "introGod",
        wait: .3,
        act: "stroll",
        title: [ "Persephone", "goddess of spring" ]
    }, {
        id: "grow",
        see: "god",
        line: "introGrow",
        act: "grow"
    }, {
        id: "hades",
        see: "god",
        line: "introHades",
        act: "taken"
    }, {
        id: "winter",
        see: "pen",
        line: "introWinter",
        wait: 1.2,
        act: "snow",
        cue: "winter"
    }, {
        id: "spring",
        see: "god",
        line: "introSpring",
        wait: 2,
        act: "back",
        after: 1.2
    }, {
        id: "pen",
        see: "pen",
        line: "introPen",
        wait: 1.1
    }, {
        id: "smell",
        see: "pen",
        line: "sniff",
        wait: .4,
        act: "smell"
    }, {
        id: "bang",
        see: "run",
        line: "fainting",
        wait: .5,
        act: "bang"
    }, {
        id: "home",
        see: "hero",
        line: "premise",
        wait: .4
    } ],
    replay: "smell"
};

window.ENDING = {
    count: "{N} of {goal} goats.",
    none: "none of {goal} goats.",
    good: "Good job!",
    more: "Even better!",
    bad: "Better luck next time.",
    line: "end",
    button: "Keep going",
    made: "{N} [was|were] Persephone's idea.",
    time: "The clock ran out.",
    out: "{N} [is|are] still out there.",
    siren: "The Siren ate {n}.",
    hades: "Hades has {n}.",
    ice: "The ice got {n}."
};