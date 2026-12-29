const HM = window.HADES_MAPS;

const hide = d => Object.fromEntries(Object.entries(HM.hidden[d]).map(([k, v]) => [ k, v === "carrot" ? "treat3" : v ]));

window.LEVELS = [ {
    name: "Hades' palace",
    difficulty: "Easy",
    alone: HM.alone || 35,
    together: HM.together || 25,
    time: 90,
    hades: {
        speed: .5,
        range: 3
    },
    persephone: {
        at: HM.persephoneThenHades.Easy[0],
        radius: 4.3,
        speed: .75,
        range: 7
    },
    cerberus: {
        radius: 1.6,
        speed: 1.6,
        reach: 16,
        scatter: 3.5,
        sleep: 30
    },
    dogPen: HM.dogPen.Easy,
    treats: {
        hide: hide("Easy")
    },
    decor: {
        lamp: [ [ 2, 0 ], [ 7, 0 ] ],
        niche: [ [ 12, 0 ], [ 17, 0 ] ],
        carving: [ [ 20, 1 ], [ 20, 5 ], [ 9, 2 ], [ 9, 4 ] ],
        doors: [ 19, 1 ]
    },
    map: HM.maps.Easy
} ];

window.LEVELS_HELD = [ {
    name: "Hades' palace",
    difficulty: "Medium",
    palace: "held",
    alone: HM.alone || 35,
    together: HM.together || 25,
    time: 180,
    hades: {
        speed: .5,
        range: 3
    },
    persephone: {
        at: HM.persephoneThenHades.Medium[0],
        radius: 4.3,
        speed: .75,
        range: 7
    },
    cerberus: {
        radius: 1.6,
        speed: 1.7,
        reach: 14,
        scatter: 3.5,
        sleep: 32
    },
    dogPen: HM.dogPen.Medium,
    treats: {
        hide: hide("Medium")
    },
    decor: {
        lamp: [ [ 13, 0 ], [ 18, 0 ] ],
        niche: [ [ 3, 0 ], [ 8, 0 ], [ 22, 0 ], [ 25, 0 ] ],
        carving: [ [ 27, 1 ], [ 27, 5 ], [ 11, 2 ], [ 11, 4 ], [ 20, 1 ], [ 20, 3 ] ],
        doors: [ 26, 1 ]
    },
    map: HM.maps.Medium
}, {
    name: "Hades' palace",
    difficulty: "Hard",
    palace: "held",
    alone: HM.alone || 35,
    together: HM.together || 25,
    time: 240,
    hades: {
        speed: .5,
        range: 3
    },
    persephone: {
        at: HM.persephoneThenHades.Hard[0],
        radius: 4.3,
        speed: .75,
        range: 7
    },
    cerberus: {
        radius: 1.6,
        speed: 1.8,
        reach: 16,
        scatter: 3.5,
        sleep: 34
    },
    dogPen: HM.dogPen.Hard,
    treats: {
        hide: hide("Hard")
    },
    decor: {
        lamp: [ [ 16, 0 ], [ 21, 0 ] ],
        niche: [ [ 4, 0 ], [ 9, 0 ], [ 27, 0 ], [ 32, 0 ] ],
        carving: [ [ 35, 1 ], [ 35, 5 ], [ 13, 2 ], [ 13, 4 ], [ 24, 1 ], [ 24, 3 ] ],
        doors: [ 34, 1 ]
    },
    map: HM.maps.Hard
} ];

window.PIECES = {
    "#": {
        pass: "block",
        look: "brick"
    },
    T: {
        pass: "block",
        look: "hedge"
    },
    K: {
        pass: "block",
        look: "throne",
        art: "throne",
        size: [ 2, 2 ]
    },
    C: {
        pass: "block",
        look: "column"
    },
    B: {
        pass: "block",
        look: "flame"
    },
    I: {
        pass: "push"
    },
    ".": {
        pass: "walk"
    },
    ",": {
        pass: "walk"
    },
    D: {
        pass: "walk"
    },
    "~": {
        pass: "mud"
    },
    F: {
        pass: "hop",
        keep: true
    },
    L: {
        pass: "lake"
    },
    S: {
        pass: "shrine",
        keep: true
    },
    P: {
        pass: "pen",
        keep: true
    },
    Q: {
        pass: "walk",
        look: "dogpen"
    },
    Y: {
        pass: "block",
        look: "doghouse"
    },
    "@": {
        pass: "walk",
        who: "shepherd"
    },
    g: {
        pass: "walk",
        who: "goat"
    },
    H: {
        pass: "walk",
        who: "hades"
    },
    M: {
        pass: "walk",
        who: "cerberus"
    },
    h: {
        pass: "walk",
        who: "cake",
        keep: true
    }
};

window.TIPS = {
    fence: "Goats can't jump fences."
};

window.RULES = {};

window.TREATS = {
    name: "carrot",
    drawn: true,
    art: "art/items/carrot.png",
    scent: "#e8862a",
    powers: {}
};

window.SPEECH = {
    voices: {
        storyteller: {
            row: "bottom",
            bg: "#e3d6f2",
            line: "#0b0805",
            pace: {
                word: .2,
                gap: .6
            },
            sound: null
        },
        hades: {
            row: "top",
            bg: "#dcd6ea",
            line: "#3b2b52",
            faceBg: "#dcd6ea",
            pace: {
                word: .22,
                gap: .7
            },
            sound: "deep",
            faces: {
                plain: [ "art/hades/stand.png", .244, .123, .508, .273 ],
                sad: [ "art/hades/heartbroken.png", .164, .23, .373, .25 ]
            }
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
                glad: [ "art/persephone/persephone.png", .228, .084, .532, .344 ]
            }
        },
        cerberus: {
            row: "top",
            bg: "#f7dcc0",
            line: "#7a3a12",
            faceBg: "#f7dcc0",
            pace: {
                word: .14,
                gap: .5
            },
            sound: "woof",
            faces: {
                plain: [ "art/cerberus/sit.png", .31, .075, .381, .417 ]
            }
        },
        shepherd: {
            row: "top",
            bg: "#e4ecfa",
            line: "#1f3a7a",
            faceBg: "#e4ecfa",
            pace: {
                word: .16,
                gap: .5
            },
            sound: null,
            faces: {
                plain: [ "art/shepherd/shep-front.png", .25, 0, .5, .5 ]
            }
        },
        goat: {
            row: "top",
            bg: "#ffffff",
            line: "#0b0805",
            faceBg: "#dff7f0",
            pace: {
                word: .07,
                think: .7,
                gap: .5
            },
            sound: "bleat",
            faces: {
                blank: [ "art/goats/bones-stand.png", .543, .083, .396, .367 ],
                scared: [ "art/goats/bones-scared.png", .573, .133, .412, .367 ],
                rust: [ "art/goats/rust-stand.png", .584, .167, .394, .367 ]
            }
        }
    },
    lines: {
        introLand: {
            who: "storyteller",
            text: [ "Deep down in the underworld,", "every torch has gone out." ]
        },
        introGod: {
            who: "hades",
            face: "plain",
            text: [ "Who turned out the lights?" ]
        },
        introPower: {
            who: "storyteller",
            text: [ "So Hades used his power.", "Every torch lit at once." ]
        },
        introSad: {
            who: "hades",
            face: "sad",
            text: [ "Persephone's up top again.", "Nothing grows without her." ]
        },
        introGoats: {
            who: "storyteller",
            text: [ "Your goats wandered down here.", "In his world, they're all bones." ]
        },
        premise: {
            who: "storyteller",
            text: [ "Goats are dumb. The world is dangerous.", "Get them home." ]
        },
        pomShep: {
            who: "shepherd",
            face: "plain",
            text: [ "So this is where all the goats", "that ate pomegranates went." ]
        },
        goal: {
            who: "storyteller",
            text: [ "Find your goats. Walls that", "move hide carrots." ]
        },
        snub: {
            who: "goat",
            face: "blank",
            text: [ "No carrot?", "Then no goat." ]
        },
        home: {
            who: "goat",
            face: "blank",
            text: [ "Home! Do bones", "need dinner?" ]
        },
        shrine: {
            who: "goat",
            face: "scared",
            text: [ "Wheeeee!" ]
        },
        hear: {
            who: "cerberus",
            face: "plain",
            text: [ "Woof? Woof woof?" ]
        },
        woof: {
            who: "cerberus",
            face: "plain",
            text: [ "WOOF! Walkies?" ]
        },
        rule: {
            who: "storyteller",
            text: [ "Cerberus chases goats into his pen.", "Feed him the honey cake." ]
        },
        herd: {
            who: "cerberus",
            face: "plain",
            text: [ "Into the pen.", "Good goat. My goat." ]
        },
        mine: {
            who: "cerberus",
            face: "plain",
            text: [ "Grrr. Mine.", "My pen, my goats." ]
        },
        nocake: {
            who: "storyteller",
            text: [ "He barks at goats.", "Bring the cake, not the goats." ]
        },
        cakeWhere: {
            who: "storyteller",
            text: [ "His honey cake is in the corner", "of Hades' house." ]
        },
        cake: {
            who: "hades",
            face: "plain",
            text: [ "My honey cake! Fine.", "He always naps after." ]
        },
        nap: {
            who: "cerberus",
            face: "plain",
            text: [ "Nom. Nom. Nom.", "Zzz." ]
        },
        napOut: {
            who: "storyteller",
            text: [ "He's asleep! Lead your goats", "out of his pen, past him." ]
        },
        cakeAgain: {
            who: "storyteller",
            text: [ "A new honey cake waits", "in Hades' house." ]
        },
        wakeHerd: {
            who: "cerberus",
            face: "plain",
            text: [ "WOOF! Who's still", "in my pen? Mine again." ]
        },
        heartbreak: {
            who: "hades",
            face: "sad",
            text: [ "Gone again.", "My poor heart." ]
        },
        fetch: {
            who: "hades",
            face: "sad",
            text: [ "I can't stand it.", "I'm going to get her." ]
        },
        back: {
            who: "persephone",
            face: "glad",
            text: [ "I'm home, dear!", "Oh, look at the goats!" ]
        },
        bloom: {
            who: "storyteller",
            text: [ "Near Persephone, things grow.", "Even bones grow fur." ]
        },
        find: {
            who: "storyteller",
            text: [ "{Out} [goat is|goats are] still out there.", "Follow the arrow." ]
        },
        fetchCake: {
            who: "storyteller",
            text: [ "Cerberus has {held} in his pen. Get the", "honey cake from Hades' house." ]
        },
        feed: {
            who: "storyteller",
            text: [ "Now walk into Cerberus", "with the honey cake." ]
        },
        home2: {
            who: "storyteller",
            text: [ "Bring them home to the pen." ]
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
        wait: .4,
        act: "dark",
        title: [ "The Underworld", "Hades' palace, in Greece" ]
    }, {
        id: "god",
        see: "god",
        act: "dark",
        secs: 2.6,
        title: [ "Hades", "king of the underworld" ]
    }, {
        id: "lights",
        see: "god",
        line: "introGod",
        wait: .1,
        act: "dark"
    }, {
        id: "power",
        see: "god",
        line: "introPower",
        wait: .2,
        act: "power",
        secs: 4.2
    }, {
        id: "sad",
        see: "god",
        line: "introSad",
        wait: .2,
        act: "sad"
    }, {
        id: "goats",
        see: "goats",
        line: "introGoats",
        wait: .3
    }, {
        id: "home",
        see: "hero",
        line: "premise",
        wait: .3
    } ],
    replay: "land"
};

window.ENDING = {
    count: "{N} of {goal} goats.",
    none: "none of {goal} goats.",
    good: "Good job!",
    more: "Even better!",
    bad: "Better luck next time.",
    line: "end",
    button: "Keep going",
    time: "The clock ran out.",
    out: "{N} [is|are] still out there.",
    cerberus: "Cerberus has {n}. He thinks he did a great job."
};