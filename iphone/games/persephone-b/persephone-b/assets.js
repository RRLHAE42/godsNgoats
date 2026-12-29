if (window.FLOORS) FLOORS.preload([ "meadow-path", "snow-path", "mud", "ice" ]);

if (window.PENS) PENS.use("art/pens/");

window.WALLS = {
    summer: "art/walls/movable.png",
    moved: "art/walls/movable-snowy.png",
    frozen: "art/walls/movable-frozen.png"
};

const GOATS = {
    first: {
        tall: .82,
        lying: .6,
        eats: false,
        sprites: {
            goatIdle: {
                frames: [ "art/clean/goat-idle.png" ]
            },
            goatWalk: {
                frames: [ "art/clean/goat-walk-a.png", "art/clean/goat-walk-b.png" ],
                fps: 7
            },
            goatScared: {
                frames: [ "art/clean/goat-scared.png" ]
            },
            goatFaint: {
                frames: [ "art/clean/goat-faint.png" ]
            }
        },
        faces: {
            blank: [ "art/clean/goat-idle.png", .292, .017, .721, .667 ],
            scared: [ "art/clean/goat-scared.png", .308, .017, .687, .667 ]
        }
    },
    new: {
        tall: .86,
        lying: .47,
        eats: true,
        sprites: {
            goatIdle: {
                frames: [ "art/goat-2/stand.png" ]
            },
            goatWalk: {
                frames: [ "art/goat-2/walk-1.png", "art/goat-2/walk-2.png" ],
                fps: 7
            },
            goatScared: {
                frames: [ "art/goat-2/scared.png" ]
            },
            goatFaint: {
                frames: [ "art/goat-2/faint.png" ]
            },
            goatStiff: {
                frames: [ "art/goat-2/stiff.png" ]
            },
            goatCarrot: {
                frames: [ "art/goat-2/carrot.png" ]
            },
            goatPom: {
                frames: [ "art/goat-2/pomegranate.png" ]
            }
        },
        faces: {
            blank: [ "art/goat-2/stand.png", .36, .05, .64, .585 ],
            scared: [ "art/goat-2/scared.png", .36, .08, .62, .545 ]
        }
    }
};

window.GOAT = GOATS[(/[?&]goat=(new|first)\b/.exec(typeof location === "object" && location.search || "") || [])[1] || "first"];

const recolor = name => ({
    name: name,
    swap: f => f.replace(/siren-(idle|wander-a|wander-b|sing|chomp|eat)\.png/, `siren-${name}/$1.png`)
});

window.SIRENS = [ {
    name: "gold"
}, recolor("violet"), recolor("blue") ];

window.ASSETS = {
    summer: {
        land: "meadow",
        ground: {
            path: "meadow-path",
            on: {
                mud: "mud"
            }
        },
        hedge: [ "art/hedge.png" ],
        hedgeBloom: "art/hedge-magic.png",
        shrine: "art/shrine-big/shrine.png",
        pen: "art/pens/summer/14-whole-pen-shut.png",
        icon: "art/sun.svg",
        hedgeBase: "#4f7f35",
        tint: "rgba(255,230,120,0)"
    },
    winter: {
        land: "winter-meadow",
        ground: {
            path: "snow-path",
            on: {
                mud: "ice"
            }
        },
        hedge: [ "art/hedge-winter-2.png" ],
        shrine: "art/shrine-big/shrine-winter.png",
        pen: "art/pens/winter/14-whole-pen-shut.png",
        icon: "art/snow.svg",
        hedgeBase: "#5a4636",
        tint: "rgba(190,225,245,0.10)"
    },
    sprites: {
        shepWalk: {
            frames: [ "art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png" ],
            fps: 6
        },
        shepBack: {
            frames: [ "art/clean/shep-back-a.png", "art/clean/shep-back-b.png" ],
            fps: 6
        },
        shepStand: {
            frames: [ "art/clean/shep-front.png" ]
        },
        ...window.GOAT.sprites,
        sirenIdle: {
            frames: [ "art/clean/siren-idle.png" ]
        },
        sirenWander: {
            frames: [ "art/clean/siren-wander-a.png", "art/clean/siren-wander-b.png" ],
            fps: 3
        },
        sirenSing: {
            frames: [ "art/clean/siren-sing.png" ]
        },
        sirenChomp: {
            frames: [ "art/clean/siren-chomp.png" ]
        },
        sirenEat: {
            frames: [ "art/clean/siren-eat.png" ]
        },
        persephone: {
            frames: [ "art/clean/persephone.png" ]
        },
        persephoneWalk: {
            frames: [ "art/clean/persephone-walk-a.png", "art/clean/persephone-walk-b.png" ],
            fps: 4
        },
        hadesStand: {
            frames: [ "art/clean/hades-stand.png" ]
        },
        hadesKiss: {
            frames: [ "art/clean/hades-kiss.png" ]
        },
        hadesHug: {
            frames: [ "art/clean/hades-hug.png" ]
        },
        hadesPoof: {
            frames: [ "art/clean/hades-poof.png" ]
        },
        comesBack: {
            frames: [ "art/clean/comes-back.png" ]
        },
        spawnGoats: {
            frames: [ "art/clean/spawn-goats.png" ]
        }
    }
};