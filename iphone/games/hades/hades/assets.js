if (window.FLOORS) {
    FLOORS.F["purple-mud"] = [ 2, "#6b4e7f", "#1a1024", "#7a5c90" ];
    FLOORS.preload([ "purple-mud" ]);
}

window.ASSETS = {
    ground: {
        path: [ "art/floors/purple-ash-1.png", "art/floors/purple-ash-2.png", "art/floors/purple-ash-3.png" ],
        on: {
            mud: "purple-mud"
        }
    },
    palaceFloor: "art/floors/palace-floor.png",
    behind: "#262331",
    walls: {
        brick: "art/walls/wall.png",
        carving: "art/walls/wall-carving.png",
        lampOut: "art/walls/wall-torch-out.png",
        lampLit: "art/walls/wall-torch-lit.png",
        niche: "art/walls/niche-wilted.png",
        nicheBloom: "art/walls/niche-bloom.png",
        column: "art/walls/column-wilted.png",
        columnBloom: "art/walls/column-bloom.png",
        flameOut: "art/walls/flame-column-out.png",
        flameLit: "art/walls/flame-column-lit.png",
        hedgeTeal: "art/walls/hedge-teal.png",
        throne: "art/walls/throne.png",
        shrine: "art/walls/shrine.png",
        doors: "art/walls/doors.png",
        movablePalace: "art/walls/movable-palace.png",
        movableGarden: "art/walls/movable-garden.png"
    },
    wallBox: {
        brick: [ -7, -7, 206, 206 ],
        carving: [ -7, -7, 206, 206 ],
        lampOut: [ -8, -8, 208, 208 ],
        lampLit: [ -7, -7, 206, 206 ],
        niche: [ -7, -7, 206, 206 ],
        nicheBloom: [ -59, -59, 310, 310 ],
        column: [ -2, -13, 212, 212 ],
        columnBloom: [ -43, -24, 279, 240 ],
        flameOut: [ 0, 0, 192, 192 ],
        flameLit: [ -3, -4, 195, 216 ]
    },
    pen: {
        floor: "art/pen/floor.png",
        across: "art/pen/fence-across.png",
        up: "art/pen/fence-up.png",
        cornerTop: "art/pen/corner-top.png",
        cornerBottom: "art/pen/corner-bottom.png",
        gate: [ "art/pen/gate-1.png", "art/pen/gate-2.png", "art/pen/gate-3.png" ]
    },
    dogPen: {
        house: "art/dogpen/doghouse.png",
        rail: "art/dogpen/rail.png",
        post: "art/dogpen/post.png",
        end: "art/dogpen/fence-end.png"
    },
    items: {
        cake: "art/items/honey-cake.png",
        flowers: "art/items/flowers.png"
    },
    sprites: {
        shepWalk: {
            frames: [ "art/shepherd/shep-walk-1.png", "art/shepherd/shep-walk-2.png" ],
            fps: 6
        },
        shepBack: {
            frames: [ "art/shepherd/shep-back-a.png", "art/shepherd/shep-back-b.png" ],
            fps: 6
        },
        shepStand: {
            frames: [ "art/shepherd/shep-front.png" ]
        },
        bonesIdle: {
            frames: [ "art/goats/bones-stand.png" ]
        },
        bonesWalk: {
            frames: [ "art/goats/bones-walk-1.png", "art/goats/bones-walk-2.png" ],
            fps: 7
        },
        bonesScared: {
            frames: [ "art/goats/bones-scared.png" ]
        },
        bonesFaint: {
            frames: [ "art/goats/bones-faint.png" ]
        },
        rustIdle: {
            frames: [ "art/goats/rust-stand.png" ]
        },
        rustWalk: {
            frames: [ "art/goats/rust-walk-1.png", "art/goats/rust-walk-2.png" ],
            fps: 7
        },
        rustScared: {
            frames: [ "art/goats/rust-scared.png" ]
        },
        rustFaint: {
            frames: [ "art/goats/rust-faint.png" ]
        },
        hadesStand: {
            frames: [ "art/hades/stand.png" ]
        },
        hadesPower: {
            frames: [ "art/hades/power.png" ]
        },
        hadesSad: {
            frames: [ "art/hades/heartbroken.png" ]
        },
        hadesHug: {
            frames: [ "art/hades/hug.png" ]
        },
        hadesKiss: {
            frames: [ "art/hades/kiss.png" ]
        },
        persephone: {
            frames: [ "art/persephone/persephone.png" ]
        },
        persephoneWalk: {
            frames: [ "art/persephone/persephone-walk-a.png", "art/persephone/persephone-walk-b.png" ],
            fps: 4
        },
        cerbSit: {
            frames: [ "art/cerberus/sit.png" ]
        },
        cerbWalk: {
            frames: [ "art/cerberus/walk-1.png", "art/cerberus/walk-2.png" ],
            fps: 6
        },
        cerbRun: {
            frames: [ "art/cerberus/run-1.png", "art/cerberus/run-2.png", "art/cerberus/run-3.png", "art/cerberus/run-4.png" ],
            fps: 9
        },
        cerbGuard: {
            frames: [ "art/cerberus/guard.png" ]
        },
        cerbCake: {
            frames: [ "art/cerberus/cake.png" ]
        },
        cerbSleep: {
            frames: [ "art/cerberus/sleep-1.png", "art/cerberus/sleep-2.png", "art/cerberus/sleep-3.png" ]
        },
        cerbWake: {
            frames: [ "art/cerberus/wake-1.png", "art/cerberus/wake-2.png", "art/cerberus/wake-3.png", "art/cerberus/wake-4.png" ]
        }
    },
    tall: {
        goat: .84,
        goatLying: .55,
        hades: 1.6,
        persephone: 1.35,
        cerberus: 1.6,
        cerberusLying: 1.05
    }
};

if (window.FLOORS) ASSETS.ground.path.forEach(f => FLOORS.get(f));