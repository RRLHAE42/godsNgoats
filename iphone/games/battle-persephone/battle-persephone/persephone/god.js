(root => {
    root.GOD = {
        id: "persephone",
        name: "Persephone's garden",
        monster: "siren",
        time: 90,
        summer: 24,
        winter: 12,
        map: [ "###########", "#.........S", "####.#.#.#S", "#PPG..F....", "#PPf.#.OOO.", "####.#.....", "####m..#.##", "########...", "###########" ],
        goats: [ [ 6, 1 ], [ 9, 1 ], [ 8, 3 ], [ 9, 5 ], [ 6, 6 ], [ 8, 7 ] ],
        carrots: [ [ 2, 1 ], [ 5, 3 ], [ 7, 1 ], [ 6, 4 ], [ 9, 7 ] ],
        persephone: {
            y: 5,
            radius: 1.7,
            speed: .6,
            range: 2.6,
            every: 4,
            max: 7
        },
        giftRow: 3,
        lastGoat: 7,
        more: {
            first: 10,
            every: 11,
            times: 4
        }
    };
})(typeof window === "object" ? window : globalThis);