(() => {
    const P = "../persephone/art/", C = P + "clean/", one = (...f) => ({
        f: f.map(x => C + x + ".png")
    });
    PENS.use(P + "pens/");
    window.ART = {
        summer: {
            ground: {
                path: "meadow-path",
                on: {
                    mud: "mud"
                }
            },
            hedge: [ P + "hedge.png" ],
            hedgeBase: "#4f7f35",
            shrine: P + "shrine-big/shrine.png",
            back: "#2f4a22"
        },
        winter: {
            ground: {
                path: "snow-path",
                on: {
                    mud: "ice"
                }
            },
            hedge: [ P + "hedge-winter-2.png" ],
            hedgeBase: "#5a4636",
            shrine: P + "shrine-big/shrine-winter.png",
            back: "#3c5a73"
        },
        goatTall: .82,
        goatLying: .6,
        treat: P + "treats/carrot.png",
        crown: P + "treats/flower-crown.png",
        narcissus: P + "treats/narcissus.png",
        gifts: {
            crown: P + "treats/flower-crown.png",
            narcissus: P + "treats/narcissus.png"
        },
        sprites: {
            shepWalk: {
                ...one("shep-walk-1", "shep-walk-2"),
                fps: 6
            },
            shepBack: {
                ...one("shep-back-a", "shep-back-b"),
                fps: 6
            },
            shepStand: one("shep-front"),
            goatIdle: one("goat-idle"),
            goatWalk: {
                ...one("goat-walk-a", "goat-walk-b"),
                fps: 7
            },
            goatScared: one("goat-scared"),
            goatFaint: one("goat-faint"),
            sirenIdle: one("siren-idle"),
            sirenWander: {
                ...one("siren-wander-a", "siren-wander-b"),
                fps: 3
            },
            sirenSing: one("siren-sing"),
            sirenChomp: one("siren-chomp"),
            sirenEat: one("siren-eat"),
            persephoneWalk: {
                ...one("persephone-walk-a", "persephone-walk-b"),
                fps: 4
            },
            spawnGoats: one("spawn-goats"),
            comesBack: one("comes-back"),
            hadesKiss: one("hades-kiss"),
            hadesPoof: one("hades-poof"),
            sirenIdle2: one("siren-violet/idle"),
            sirenWander2: {
                ...one("siren-violet/wander-a", "siren-violet/wander-b"),
                fps: 3
            },
            sirenSing2: one("siren-violet/sing"),
            sirenChomp2: one("siren-violet/chomp"),
            sirenEat2: one("siren-violet/eat")
        },
        sprites2: true,
        faces2: {
            siren: C + "siren-violet/sing.png"
        },
        faces: {
            shepherd: C + "shep-front.png",
            siren: C + "siren-sing.png"
        },
        crop: {
            shepherd: [ .25, 0, .5, .5 ],
            siren: [ .32, .121, .396, .393 ]
        },
        title: C + "persephone.png",
        goal: {
            shepherds: {
                same: "Shepherd against shepherd. Each has a pen. Get the most goats into yours.",
                you: "Get the most goats into the pen with your flag."
            },
            shepherd: {
                vs: "The shepherd wants the goats home, in either pen. The Siren wants to eat them. Most goats wins.",
                you: "Get goats home, into either pen, before she eats them."
            },
            monsters: {
                same: "Siren against Siren. Eat the most goats.",
                you: "Eat more goats than the other Siren."
            },
            monster: {
                you: "Eat more goats than the shepherd gets home."
            }
        },
        tip: {
            shepherd: "A goat follows for a carrot. Running too long makes them faint.",
            siren: "Your song pulls goats in, even the shepherd's."
        },
        did: {
            shepherd: "home",
            siren: "eaten"
        },
        rules: [ "A round is 90 seconds at most. The most goats wins. In a tie, one last goat decides it.", "Shepherd: pick up carrots. Touch a goat with a carrot and it follows you, three at a time. Walk them in through a gate, or onto the shrine and they poof home.", "Two shepherds: a carrot wins a goat over, even one that's following the other shepherd.", "Siren: walk into a goat to eat it. Hold Sing and goats come to you. After each goat she's too full to eat or sing for a moment.", "Shepherds can walk past a Siren and hop fences. Goats can't do either.", "Persephone: goats in her circle are safe, and she makes more of them.", "Winter: every goat faints from the shock, Persephone leaves, and the ponds freeze so you can cross.", "The flower in the middle: two shepherds get a crown, and goats follow for free. A narcissus stops the Siren in her tracks, or makes a lone Siren louder." ],
        words: {
            steal: "Mine now!",
            fence: "Goats can't jump fences!",
            need: "Needs a",
            crown: "Flower crown! Goats follow free",
            stare: "Ooh, pretty! She can't look away",
            loud: "Louder song!",
            winter: "Winter! The goats faint from the shock",
            thaw: "Summer again!",
            shrine: "Poof! Home",
            last: "It's a tie! Last goat wins",
            born: "A new goat!",
            more: "More goats got out!"
        }
    };
})();