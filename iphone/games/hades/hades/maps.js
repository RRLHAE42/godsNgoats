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
        K: "throne, 2 by 2",
        C: "plant column (wilted, in flower inside the circle)",
        B: "flame column, out at the start, lit once Hades uses his power",
        I: "movable wall",
        L: "lake of souls",
        D: "big doors, open",
        H: "Hades alone",
        M: "Cerberus, where he guards and sleeps",
        h: "honey cake",
        Q: "ground inside Cerberus's pen",
        Y: "Cerberus's doghouse, 2 by 2, solid"
    },
    maps: {
        Easy: [ "#####################TTTTTTTTTTTTTTTTTTTTTTTTT", "#..BKKB..#.......g..#,g,,QQYYT,,g,,,,,,,,,PPPP", "#...KK...#.C..LL..C.D,,,,MQYYT,TT,I,T,,,,@PPPP", "#....H........SS....D,,,,QQQQT,,,T,,,,L,,,PPPP", "#..C..C..#.C..SS..C.D,,,,,,,,,,SSTT,,LL,,,PPPP", "#h.....g.I..........#,,g,,,,,T,SSF,,~~g,,,TTTT", "#####################TTTTTTTTTTTTTTTTTTTTTTTTT" ],
        Medium: [ "############################TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "#...BKKB...#....g...#......#,,g,,QQQYYT,,,,,,,,LLLL,,,,,,g,,T,,,PPPP", "#....KK....#.C.LL.C...C..C.D,,,,MQQQYYT,TT,T,T,,,,L,T,TT,,T,T,,@PPPP", "#....H.........SS...#......D,,,,,QQQQQT,T,,,,I,,T,L,,g,,T,,,,,,,PPPP", "#...C..C...#.C.SS.C.#.C..C.D,,,,,,,,,,,,T,SS,T,,T,,,TT,,T,SS,T,,PPPP", "#h.......g.I........I...g..#,g,,,,,,,,,,,,SS,LLL,,~~,,g,F,SS,,,,TTTT", "############################TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT" ],
        Hard: [ "####################################TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "#....BKKB....#.....g....#..........#,,g,,,QQQYYT,,,T,,,,,T,,LLLL,,,,,,g,,,,,T,,,PPPP", "#.....KK.....#.C..LL..C...LLC..CLL.D,,,,,MQQQYYT,T,T,TT,,,T,,L,,T,,T,TT,,T,T,,,@PPPP", "#.....H...........SS....#..........D,,,,,,QQQQQT,T,,g,,T,,,,,L,,,,,F,,g,,T,,,,,,PPPP", "#....C..C....#.C..SS..C.#.LLC..CLL.D,,,,,,,,,,,,,TT,SS,TIT,,,L,,SS,T,,TT,TSS,T,,PPPP", "#h.........g.I..........I.......g..#,g,g,,,~~~,,,,,,SS,,,F,,g,,,SS,T,,LLLLSS,I,,TTTT", "####################################TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT" ]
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
            "9,5": "carrot",
            "34,2": "carrot"
        },
        Medium: {
            "11,5": "carrot",
            "20,5": "carrot",
            "45,3": "carrot"
        },
        Hard: {
            "13,5": "carrot",
            "24,5": "carrot",
            "56,4": "carrot",
            "77,5": "carrot"
        }
    },
    persephoneThenHades: {
        Easy: [ [ 19, 3 ], [ 5, 3 ] ],
        Medium: [ [ 6, 3 ], [ 5, 3 ] ],
        Hard: [ [ 60, 3 ], [ 6, 3 ] ]
    },
    time: {
        Easy: "2:30",
        Medium: "3:30",
        Hard: "4:30"
    },
    alone: 35,
    together: 25
};