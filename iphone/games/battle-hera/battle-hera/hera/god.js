(root => {
    const wall = "wall";
    root.GOD = {
        id: "hera",
        name: "Hera's orchard",
        monster: "hera",
        time: 90,
        winter: 0,
        summer: 999,
        kinds: {
            T: wall,
            b: wall,
            t: wall,
            n: wall,
            a: wall,
            h: wall,
            p: wall,
            k: wall,
            C: wall,
            c: wall,
            K: wall,
            Q: wall,
            W: wall,
            V: "vase",
            I: "crate"
        },
        map: [ "TTTTTTbtnhp", "T.....D,V,K", "TTTT.Tk,,,K", "TPPG.TaC,,,", "TPPf..D,,,Q", "TTTT.Tac,,,", "TWW..mI,,,S", "TWWF..b,V,S", "TTTTTTbtnhp" ],
        goats: [ [ 5, 1 ], [ 7, 2 ], [ 9, 3 ], [ 8, 5 ], [ 9, 6 ], [ 4, 6 ], [ 9, 1 ] ],
        carrots: [ [ 1, 1 ], [ 3, 1 ], [ 5, 7 ], [ 4, 4 ], [ 8, 3 ], [ 7, 7 ] ],
        persephone: null,
        peacock: {
            y: 4,
            first: 11,
            every: 13,
            reach: 3.2
        },
        power: {
            first: 12,
            every: 18
        },
        giftRow: 3,
        lastGoat: 5,
        more: {
            first: 12,
            every: 12,
            times: 3,
            mid: true
        }
    };
})(typeof window === "object" ? window : globalThis);