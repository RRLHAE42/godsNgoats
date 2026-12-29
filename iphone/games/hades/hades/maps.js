window.HADES_MAPS = {
    key: {
        "#": "palace wall",
        T: "hedge (thorny, in bloom inside the circle)",
        ".": "palace floor",
        ",": "ground outside",
        "~": "mud, slow, blocks nobody",
        P: "pen, 4 by 4, gate on its left side, second row",
        F: "fence",
        "@": "shepherd, start",
        g: "goat",
        S: "shrine, 2 by 2",
        K: "Hades' throne, 2 by 2",
        C: "plant column (wilted, in flower inside the circle)",
        B: "flame column, out at the start, lit once Hades uses his power",
        I: "movable wall",
        L: "lake of souls",
        D: "big doors, open",
        H: "Hades alone",
        M: "Cerberus, where he guards and sleeps",
        h: "honey cake",
        Q: "ground inside Cerberus's pen",
        Y: "Cerberus's doghouse, 2 by 2, solid",
        X: "furniture that blocks, named in furniture",
        W: "Persephone's throne, 2 by 2, in bloom when she is near"
    },
    maps: {
        Easy: [ "#####################TTTTTTTTTTTTTTTTTTTTTTTTT", "#XXX..#SSXLL#BKKWWB.#,g,,QQYYT,,g,,,,,,,,,PPPP", "#.XX..#SS.LL#.KKWW..D,,,,MQYYT,TT,I,T,,,,@PPPP", "#.............H.....D,,,,QQQQT,,,T,,,,L,,,PPPP", "#...g.#.....#.......D,,,,,,,,,,SSTT,,LL,,,PPPP", "#h....I..XXX#XXgX.X.#,,g,,,,,T,SSF,,~~g,,,TTTT", "#####################TTTTTTTTTTTTTTTTTTTTTTTTT" ],
        Medium: [ "############################TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "#XXXX.#XXXX..#LLXSS#BKKWWB.#,,g,,QQQYYT,,,,,,,,LLLL,,,,,,g,,T,,,PPPP", "#.....#..XX..#LL.SS#.KKWW..D,,,,MQQQYYT,TT,T,T,,,,L,T,TT,,T,T,,@PPPP", "#............#.......H.....D,,,,,QQQQQT,T,,,,I,,T,L,,g,,T,,,,,,,PPPP", "#...g.#..g.........#.......D,,,,,,,,,,,,T,SS,T,,T,,,TT,,T,SS,T,,PPPP", "#h....I...X..#.XXX.I..XgXC.#,g,,,,,,,,,,,,SS,LLL,,~~,,g,F,SS,,,,TTTT", "############################TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT" ],
        Hard: [ "####################################TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "#SSXLL#..XXXX#BKKCWWB#XXXX.#XX.XXC.#,,g,,,QQQYYT,,,T,,,,,T,,LLLL,,,,,,g,,,,,T,,,PPPP", "#SS.LL#..XX..#.KK.WW.#.....#.......D,,,,,MQQQYYT,T,T,TT,,,T,,L,,T,,T,TT,,T,T,,,@PPPP", "#............#..H..........#XXXXXX.D,,,,,,QQQQQT,T,,g,,T,,,,,L,,,,,F,,g,,T,,,,,,PPPP", "#.....#..g...........#..g..........D,,,,,,,,,,,,,TT,SS,TIT,,,L,,SS,T,,TT,TSS,T,,PPPP", "#hXXX.I...X..#C.X.X..I.....#.C.g.C.#,g,g,,,~~~,,,,,,SS,,,F,,g,,,SS,T,,LLLLSS,I,,TTTT", "####################################TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT" ]
    },
    dogPen: {
        Easy: {
            squares: {
                x: 25,
                y: 1,
                w: 4,
                h: 3
            },
            doghouse: {
                x: 27,
                y: 1,
                w: 2,
                h: 2
            },
            guard: [ 25, 2 ],
            openSide: "left",
            fence: [ {
                from: [ 25, 1 ],
                to: [ 29, 1 ]
            }, {
                from: [ 29, 1 ],
                to: [ 29, 4 ]
            }, {
                from: [ 29, 4 ],
                to: [ 25, 4 ]
            } ],
            holds: 6
        },
        Medium: {
            squares: {
                x: 33,
                y: 1,
                w: 5,
                h: 3
            },
            doghouse: {
                x: 36,
                y: 1,
                w: 2,
                h: 2
            },
            guard: [ 32, 2 ],
            openSide: "left",
            fence: [ {
                from: [ 33, 1 ],
                to: [ 38, 1 ]
            }, {
                from: [ 38, 1 ],
                to: [ 38, 4 ]
            }, {
                from: [ 38, 4 ],
                to: [ 33, 4 ]
            } ],
            holds: 10
        },
        Hard: {
            squares: {
                x: 42,
                y: 1,
                w: 5,
                h: 3
            },
            doghouse: {
                x: 45,
                y: 1,
                w: 2,
                h: 2
            },
            guard: [ 41, 2 ],
            openSide: "left",
            fence: [ {
                from: [ 42, 1 ],
                to: [ 47, 1 ]
            }, {
                from: [ 47, 1 ],
                to: [ 47, 4 ]
            }, {
                from: [ 47, 4 ],
                to: [ 42, 4 ]
            } ],
            holds: 10
        }
    },
    hidden: {
        Easy: {
            "34,2": "carrot",
            "6,5": "carrot"
        },
        Medium: {
            "45,3": "carrot",
            "6,5": "carrot",
            "19,5": "carrot"
        },
        Hard: {
            "56,4": "carrot",
            "77,5": "carrot",
            "6,5": "carrot",
            "21,5": "carrot"
        }
    },
    persephoneThenHades: {
        Easy: [ [ 16, 3 ], [ 14, 3 ] ],
        Medium: [ [ 23, 3 ], [ 21, 3 ] ],
        Hard: [ [ 60, 3 ], [ 16, 3 ] ]
    },
    time: {
        Easy: "2:30",
        Medium: "3:30",
        Hard: "4:30"
    },
    alone: 35,
    together: 25,
    furniture: {
        Easy: [ {
            piece: "Wardrobe",
            x: 1,
            y: 1,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "14-wardrobe" ]
        }, {
            piece: "Royal bed",
            x: 2,
            y: 1,
            w: 2,
            h: 2,
            kind: "blocks",
            pictures: [ "13-royal-bed" ]
        }, {
            piece: "Fireplace",
            x: 4,
            y: 0,
            w: 2,
            h: 1,
            kind: "walk past",
            pictures: [ "17-fireplace-out", "17-fireplace-lit" ]
        }, {
            piece: "Fur rug",
            x: 4,
            y: 1,
            w: 2,
            h: 2,
            kind: "walk past",
            pictures: [ "18-fur-rug" ]
        }, {
            piece: "Shrine",
            x: 7,
            y: 1,
            w: 2,
            h: 2,
            kind: "blocks",
            pictures: [ "../tiles/08-shrine" ]
        }, {
            piece: "Towel rack",
            x: 9,
            y: 1,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "19-towel-rack" ]
        }, {
            piece: "Soul pool",
            x: 10,
            y: 1,
            w: 2,
            h: 2,
            kind: "blocks",
            pictures: [ "four lake squares" ]
        }, {
            piece: "Bath mat",
            x: 10,
            y: 3,
            w: 2,
            h: 1,
            kind: "walk past",
            pictures: [ "22-bath-mat" ]
        }, {
            piece: "Bath screen",
            x: 9,
            y: 5,
            w: 2,
            h: 1,
            kind: "blocks",
            pictures: [ "20-bath-screen" ]
        }, {
            piece: "Bath oils",
            x: 11,
            y: 5,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "21-bath-oils" ]
        }, {
            piece: "Portrait",
            x: 15,
            y: 0,
            w: 2,
            h: 1,
            kind: "walk past",
            pictures: [ "09-portrait-of-persephone" ]
        }, {
            piece: "His throne",
            x: 14,
            y: 1,
            w: 2,
            h: 2,
            kind: "blocks",
            pictures: [ "01-his-throne" ]
        }, {
            piece: "Her throne",
            x: 16,
            y: 1,
            w: 2,
            h: 2,
            kind: "blocks",
            pictures: [ "03-persephones-throne-bare", "02-persephones-throne-in-bloom" ]
        }, {
            piece: "Throne rug",
            x: 14,
            y: 3,
            w: 4,
            h: 2,
            kind: "walk past",
            pictures: [ "10-throne-rug" ]
        }, {
            piece: "Cerberus bed",
            x: 13,
            y: 5,
            w: 2,
            h: 1,
            kind: "blocks",
            pictures: [ "04-cerberus-bed" ]
        }, {
            piece: "Three bowls",
            x: 16,
            y: 5,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "05-three-bowls" ]
        }, {
            piece: "Chewed bone",
            x: 17,
            y: 5,
            w: 1,
            h: 1,
            kind: "walk past",
            pictures: [ "06-chewed-bone" ]
        }, {
            piece: "Treasure heap",
            x: 18,
            y: 5,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "11-treasure-heap" ]
        } ],
        Medium: [ {
            piece: "Cerberus bed",
            x: 1,
            y: 1,
            w: 2,
            h: 1,
            kind: "blocks",
            pictures: [ "04-cerberus-bed" ]
        }, {
            piece: "Toy basket",
            x: 3,
            y: 1,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "07-toy-basket" ]
        }, {
            piece: "Three bowls",
            x: 4,
            y: 1,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "05-three-bowls" ]
        }, {
            piece: "Three leads",
            x: 4,
            y: 0,
            w: 2,
            h: 1,
            kind: "walk past",
            pictures: [ "08-three-leads" ]
        }, {
            piece: "Chewed bone",
            x: 3,
            y: 3,
            w: 1,
            h: 1,
            kind: "walk past",
            pictures: [ "06-chewed-bone" ]
        }, {
            piece: "Wardrobe",
            x: 7,
            y: 1,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "14-wardrobe" ]
        }, {
            piece: "Nightstand",
            x: 8,
            y: 1,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "15-nightstand-lamp-out", "15-nightstand-lamp-lit" ]
        }, {
            piece: "Royal bed",
            x: 9,
            y: 1,
            w: 2,
            h: 2,
            kind: "blocks",
            pictures: [ "13-royal-bed" ]
        }, {
            piece: "Fireplace",
            x: 11,
            y: 0,
            w: 2,
            h: 1,
            kind: "walk past",
            pictures: [ "17-fireplace-out", "17-fireplace-lit" ]
        }, {
            piece: "Fur rug",
            x: 11,
            y: 1,
            w: 2,
            h: 2,
            kind: "walk past",
            pictures: [ "18-fur-rug" ]
        }, {
            piece: "Royal trunk",
            x: 10,
            y: 5,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "16-royal-trunk" ]
        }, {
            piece: "Soul pool",
            x: 14,
            y: 1,
            w: 2,
            h: 2,
            kind: "blocks",
            pictures: [ "four lake squares" ]
        }, {
            piece: "Towel rack",
            x: 16,
            y: 1,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "19-towel-rack" ]
        }, {
            piece: "Shrine",
            x: 17,
            y: 1,
            w: 2,
            h: 2,
            kind: "blocks",
            pictures: [ "../tiles/08-shrine" ]
        }, {
            piece: "Bath mat",
            x: 14,
            y: 3,
            w: 2,
            h: 1,
            kind: "walk past",
            pictures: [ "22-bath-mat" ]
        }, {
            piece: "Bath screen",
            x: 15,
            y: 5,
            w: 2,
            h: 1,
            kind: "blocks",
            pictures: [ "20-bath-screen" ]
        }, {
            piece: "Bath oils",
            x: 17,
            y: 5,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "21-bath-oils" ]
        }, {
            piece: "Portrait",
            x: 22,
            y: 0,
            w: 2,
            h: 1,
            kind: "walk past",
            pictures: [ "09-portrait-of-persephone" ]
        }, {
            piece: "His throne",
            x: 21,
            y: 1,
            w: 2,
            h: 2,
            kind: "blocks",
            pictures: [ "01-his-throne" ]
        }, {
            piece: "Her throne",
            x: 23,
            y: 1,
            w: 2,
            h: 2,
            kind: "blocks",
            pictures: [ "03-persephones-throne-bare", "02-persephones-throne-in-bloom" ]
        }, {
            piece: "Throne rug",
            x: 21,
            y: 3,
            w: 4,
            h: 2,
            kind: "walk past",
            pictures: [ "10-throne-rug" ]
        }, {
            piece: "Spilled coins",
            x: 21,
            y: 5,
            w: 1,
            h: 1,
            kind: "walk past",
            pictures: [ "12-spilled-coins" ]
        }, {
            piece: "Treasure heap",
            x: 22,
            y: 5,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "11-treasure-heap" ]
        }, {
            piece: "Treasure heap",
            x: 24,
            y: 5,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "11-treasure-heap" ]
        } ],
        Hard: [ {
            piece: "Shrine",
            x: 1,
            y: 1,
            w: 2,
            h: 2,
            kind: "blocks",
            pictures: [ "../tiles/08-shrine" ]
        }, {
            piece: "Towel rack",
            x: 3,
            y: 1,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "19-towel-rack" ]
        }, {
            piece: "Soul pool",
            x: 4,
            y: 1,
            w: 2,
            h: 2,
            kind: "blocks",
            pictures: [ "four lake squares" ]
        }, {
            piece: "Bath mat",
            x: 4,
            y: 3,
            w: 2,
            h: 1,
            kind: "walk past",
            pictures: [ "22-bath-mat" ]
        }, {
            piece: "Bath screen",
            x: 2,
            y: 5,
            w: 2,
            h: 1,
            kind: "blocks",
            pictures: [ "20-bath-screen" ]
        }, {
            piece: "Bath oils",
            x: 4,
            y: 5,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "21-bath-oils" ]
        }, {
            piece: "Fireplace",
            x: 7,
            y: 0,
            w: 2,
            h: 1,
            kind: "walk past",
            pictures: [ "17-fireplace-out", "17-fireplace-lit" ]
        }, {
            piece: "Fur rug",
            x: 7,
            y: 1,
            w: 2,
            h: 2,
            kind: "walk past",
            pictures: [ "18-fur-rug" ]
        }, {
            piece: "Royal bed",
            x: 9,
            y: 1,
            w: 2,
            h: 2,
            kind: "blocks",
            pictures: [ "13-royal-bed" ]
        }, {
            piece: "Nightstand",
            x: 11,
            y: 1,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "15-nightstand-lamp-out", "15-nightstand-lamp-lit" ]
        }, {
            piece: "Wardrobe",
            x: 12,
            y: 1,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "14-wardrobe" ]
        }, {
            piece: "Royal trunk",
            x: 10,
            y: 5,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "16-royal-trunk" ]
        }, {
            piece: "Portrait",
            x: 16.5,
            y: 0,
            w: 2,
            h: 1,
            kind: "walk past",
            pictures: [ "09-portrait-of-persephone" ]
        }, {
            piece: "His throne",
            x: 15,
            y: 1,
            w: 2,
            h: 2,
            kind: "blocks",
            pictures: [ "01-his-throne" ]
        }, {
            piece: "Her throne",
            x: 18,
            y: 1,
            w: 2,
            h: 2,
            kind: "blocks",
            pictures: [ "03-persephones-throne-bare", "02-persephones-throne-in-bloom" ]
        }, {
            piece: "Throne rug",
            x: 15.5,
            y: 3,
            w: 4,
            h: 2,
            kind: "walk past",
            pictures: [ "10-throne-rug" ]
        }, {
            piece: "Treasure heap",
            x: 16,
            y: 5,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "11-treasure-heap" ]
        }, {
            piece: "Spilled coins",
            x: 17,
            y: 5,
            w: 1,
            h: 1,
            kind: "walk past",
            pictures: [ "12-spilled-coins" ]
        }, {
            piece: "Treasure heap",
            x: 18,
            y: 5,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "11-treasure-heap" ]
        }, {
            piece: "Cerberus bed",
            x: 22,
            y: 1,
            w: 2,
            h: 1,
            kind: "blocks",
            pictures: [ "04-cerberus-bed" ]
        }, {
            piece: "Toy basket",
            x: 24,
            y: 1,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "07-toy-basket" ]
        }, {
            piece: "Three bowls",
            x: 25,
            y: 1,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "05-three-bowls" ]
        }, {
            piece: "Three leads",
            x: 25,
            y: 0,
            w: 2,
            h: 1,
            kind: "walk past",
            pictures: [ "08-three-leads" ]
        }, {
            piece: "Chewed bone",
            x: 25,
            y: 3,
            w: 1,
            h: 1,
            kind: "walk past",
            pictures: [ "06-chewed-bone" ]
        }, {
            piece: "Sideboard",
            x: 28,
            y: 1,
            w: 2,
            h: 1,
            kind: "blocks",
            pictures: [ "27-sideboard-candles-out", "27-sideboard-candles-lit" ]
        }, {
            piece: "Wine jars",
            x: 31,
            y: 1,
            w: 2,
            h: 1,
            kind: "blocks",
            pictures: [ "28-wine-jars" ]
        }, {
            piece: "Dining rug",
            x: 28,
            y: 2,
            w: 6,
            h: 3,
            kind: "walk past",
            pictures: [ "26-dining-rug" ]
        }, {
            piece: "His chair",
            x: 28,
            y: 3,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "24-dining-chair-his" ]
        }, {
            piece: "Dining table",
            x: 29,
            y: 3,
            w: 4,
            h: 1,
            kind: "blocks",
            pictures: [ "23-dining-table-candles-out", "23-dining-table-candles-lit" ]
        }, {
            piece: "Her chair",
            x: 33,
            y: 3,
            w: 1,
            h: 1,
            kind: "blocks",
            pictures: [ "25-dining-chair-hers" ],
            flip: true
        } ]
    },
    pictureSizes: {
        "01-his-throne": [ 2, 2 ],
        "02-persephones-throne-in-bloom": [ 2, 2 ],
        "03-persephones-throne-bare": [ 2, 2 ],
        "04-cerberus-bed": [ 2, 1.375 ],
        "05-three-bowls": [ 1, 1 ],
        "06-chewed-bone": [ 1, 1 ],
        "07-toy-basket": [ 1, 1.375 ],
        "08-three-leads": [ 2, 1 ],
        "09-portrait-of-persephone": [ 2, 1 ],
        "10-throne-rug": [ 4, 2 ],
        "11-treasure-heap": [ 1, 1 ],
        "12-spilled-coins": [ 1, 1 ],
        "13-royal-bed": [ 2, 2.625 ],
        "14-wardrobe": [ 1, 1.75 ],
        "15-nightstand-lamp-lit": [ 1, 1.375 ],
        "15-nightstand-lamp-out": [ 1, 1.375 ],
        "16-royal-trunk": [ 1, 1 ],
        "17-fireplace-lit": [ 2, 1.1875 ],
        "17-fireplace-out": [ 2, 1.1875 ],
        "18-fur-rug": [ 2, 1.40625 ],
        "19-towel-rack": [ 1, 1.375 ],
        "20-bath-screen": [ 2, 1.4375 ],
        "21-bath-oils": [ 1, 1 ],
        "22-bath-mat": [ 2, 1 ],
        "23-dining-table-candles-lit": [ 4, 1.625 ],
        "23-dining-table-candles-out": [ 4, 1.625 ],
        "24-dining-chair-his": [ 1, 1.375 ],
        "25-dining-chair-hers": [ 1, 1.375 ],
        "26-dining-rug": [ 6, 3 ],
        "27-sideboard-candles-lit": [ 2, 1.375 ],
        "27-sideboard-candles-out": [ 2, 1.375 ],
        "28-wine-jars": [ 2, 1.375 ]
    },
    wallPieces: {
        torches: {
            Easy: [ 7, 11, 14, 17 ],
            Medium: [ 1, 8, 14, 18, 21, 24 ],
            Hard: [ 2, 5, 11, 15, 19, 22, 30, 33 ]
        },
        niches: {
            Easy: [ 8, 10, 19 ],
            Medium: [ 2, 15, 17, 20, 25 ],
            Hard: [ 1, 4, 14, 20, 23, 28, 31 ]
        }
    },
    rooms: {
        Easy: [ [ 1, 5, "Bedroom" ], [ 7, 11, "His private bath and shrine" ], [ 13, 19, "Throne room, with Cerberus’ bed" ] ],
        Medium: [ [ 1, 5, "Cerberus’ room" ], [ 7, 12, "Bedroom" ], [ 14, 18, "His private bath and shrine" ], [ 20, 26, "Throne room" ] ],
        Hard: [ [ 1, 5, "His private bath and shrine" ], [ 7, 12, "Bedroom" ], [ 14, 20, "Throne room" ], [ 22, 26, "Cerberus’ room" ], [ 28, 34, "Dining hall" ] ]
    }
};