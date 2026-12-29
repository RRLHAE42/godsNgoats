(() => {
    const D = "hades/art/", P = "../persephone/art/clean/", one = (...f) => ({
        f: f
    }), W = n => D + "walls/" + n + ".png", C = n => D + "cerberus/" + n + ".png", G = n => D + "goats/" + n + ".png";
    PENS.use(D + "pens/");
    FLOORS.F["purple-mud"] = [ 2, "#6b4e7f", "#1a1024", "#7a5c90" ];
    FLOORS.F["purple-ash"] = [ 3, "#5b4a6e" ];
    const BOX = {
        wall: [ -7, -7, 206, 206 ],
        "wall-carving": [ -7, -7, 206, 206 ],
        "wall-torch-out": [ -8, -8, 208, 208 ],
        "wall-torch-lit": [ -7, -7, 206, 206 ],
        "niche-wilted": [ -7, -7, 206, 206 ],
        "niche-bloom": [ -59, -59, 310, 310 ],
        "column-wilted": [ -2, -13, 212, 212 ],
        "column-bloom": [ -43, -24, 279, 240 ],
        "flame-column-out": [ 0, 0, 192, 192 ],
        "flame-column-lit": [ -3, -4, 195, 216 ]
    };
    const PALACE = "BTCNWLKD,SO", palace = (B, x, y) => x > 5 && x < B.W - 6 && PALACE.includes(B.sym[y * B.W + x]);
    const block = (ctx, art, n, x, y, T) => {
        const im = art(W(n)), b = BOX[n];
        if (im) ctx.drawImage(im, (x + b[0] / 192) * T, (y + b[1] / 192) * T, b[2] / 192 * T, b[3] / 192 * T);
    };
    let lit = 0, ghosts = null, lakes = null;
    const isLake = B => (x, y) => x >= 0 && y >= 0 && x < B.W && y < B.H && B.at(x, y) === "pond", isHedge = B => (x, y) => x < 0 || y < 0 || x >= B.W || y >= B.H || B.sym[y * B.W + x] === "#";
    const dark = B => B.state === "count" && !B.last;
    const each = (B, f) => {
        for (let y = 0; y < B.H; y++) for (let x = 0; x < B.W; x++) f(B.sym[y * B.W + x], x, y);
    };
    window.ART = {
        page: {
            bg: "#2b2440",
            deep: "#171226"
        },
        summer: {
            ground: {
                path: "purple-ash",
                on: {
                    mud: "purple-mud"
                }
            },
            hedge: [],
            hedgeBase: "#262331",
            shrine: W("shrine"),
            back: "#262331"
        },
        goatTall: .84,
        goatLying: .55,
        inPenSize: .74,
        treat: "../persephone/art/treats/carrot.png",
        crown: "../persephone/art/treats/flower-crown.png",
        gifts: {
            crown: "../persephone/art/treats/flower-crown.png",
            cake: D + "items/honey-cake.png"
        },
        more: [ ...Object.keys(BOX).map(W), W("throne"), D + "floors/palace-floor.png", D + "items/doghouse.png", D + "items/flowers.png" ],
        sprites: {
            shepWalk: {
                f: [ P + "shep-walk-1.png", P + "shep-walk-2.png" ],
                fps: 6
            },
            shepBack: {
                f: [ P + "shep-back-a.png", P + "shep-back-b.png" ],
                fps: 6
            },
            shepStand: one(P + "shep-front.png"),
            bonesIdle: one(G("bones-stand")),
            bonesWalk: {
                f: [ G("bones-walk-1"), G("bones-walk-2") ],
                fps: 7
            },
            bonesScared: one(G("bones-scared")),
            bonesFaint: one(G("bones-faint")),
            rustIdle: one(G("rust-stand")),
            rustWalk: {
                f: [ G("rust-walk-1"), G("rust-walk-2") ],
                fps: 7
            },
            rustScared: one(G("rust-scared")),
            rustFaint: one(G("rust-faint")),
            dogSit: one(C("sit")),
            dogGuard: one(C("guard")),
            dogRun: {
                f: [ 1, 2, 3, 4 ].map(i => C("run-" + i)),
                fps: 9
            },
            dogCake: one(C("cake")),
            dogSleep: {
                f: [ C("sleep-2"), C("sleep-3") ],
                fps: 1.2
            },
            dogSleepy: one(C("sleep-1")),
            dogWake: one(C("wake-1")),
            dogStretch: one(C("wake-2")),
            dogShake: one(C("wake-3")),
            persephoneWalk: {
                f: [ P + "persephone-walk-a.png", P + "persephone-walk-b.png" ],
                fps: 4
            },
            power: one(D + "hades/power.png"),
            stand: one(D + "hades/stand.png"),
            hug: one(D + "hades/hug.png")
        },
        faces: {
            shepherd: P + "shep-front.png",
            hound: C("sit")
        },
        crop: {
            shepherd: [ .25, 0, .5, .5 ],
            hound: [ .02, 0, .96, .64 ]
        },
        title: C("sit"),
        goatKind: (g, B) => B.safeRing(g) ? "rust" : "bones",
        key: B => dark(B) ? "out" : "lit",
        walls(ctx, B, T, {art: art}) {
            const fl = art(D + "floors/palace-floor.png"), S = 64, hedge = isHedge(B), out = dark(B);
            each(B, (c, x, y) => {
                if (palace(B, x, y)) {
                    if (fl) ctx.drawImage(fl, (x + 9) * S, (y + .5) * S, S, S, x * T, y * T, T + .5, T + .5); else {
                        ctx.fillStyle = "#1d2733";
                        ctx.fillRect(x * T, y * T, T + .5, T + .5);
                    }
                }
            });
            each(B, (c, x, y) => {
                if (c === "#" && !B.pens.some(b => PENS.onRing(b, x, y))) HEDGE.draw(ctx, hedge, x, y, T);
            });
            each(B, (c, x, y) => {
                const n = {
                    B: "wall",
                    C: "wall-carving",
                    T: out ? "wall-torch-out" : "wall-torch-lit",
                    N: "niche-wilted",
                    W: "column-wilted",
                    L: out ? "flame-column-out" : "flame-column-lit"
                }[c];
                if (n) block(ctx, art, n, x, y, T);
            });
            const k = B.sym.indexOf("K"), th = art(W("throne"));
            if (th) ctx.drawImage(th, (k % B.W - .1) * T, ((k / B.W | 0) - .16) * T, T * 2.2, T * 2.2);
        },
        drawPonds: true,
        stillExtra(ctx, B, T) {
            const is = isLake(B);
            for (let y = 0; y < B.H; y++) for (let x = 0; x < B.W; x++) if (is(x, y)) SOULS.draw(ctx, is, x, y, T);
        },
        inPen(ctx, B, i, T, {art: art}) {
            if (B.roles[i] !== "hound") return;
            const b = B.pens[i], im = art(D + "items/doghouse.png");
            if (!im) return;
            const s = T * 1.34, x = (b.x + (i ? 2.02 : -.02)) * T - (i ? s : 0);
            ctx.drawImage(im, x, (b.y - .2) * T, s, s);
        },
        over(ctx, B, T, {art: art, time: time}) {
            if (lakes !== B) {
                lakes = B;
                ghosts = SOULS.place(isLake(B), B.W, B.H);
            }
            SOULS.drawGhosts(ctx, ghosts, T, time);
            const o = B.per;
            if (o && !o.gone && !o.scene) {
                each(B, (c, x, y) => {
                    if ((c === "N" || c === "W") && Math.hypot(x + .5 - o.x, y + .5 - o.y) < o.radius + 1.6) block(ctx, art, c === "N" ? "niche-bloom" : "column-bloom", x, y, T);
                });
                const f = art(D + "items/flowers.png");
                if (f) for (const [a, b] of [ [ -1, .5 ], [ .9, .75 ], [ 0, 1.1 ], [ -.4, -.7 ], [ 1.1, -.3 ] ]) {
                    const x = Math.floor(o.x + a) + .5, y = Math.floor(o.y + b) + .5;
                    if (B.open(x, y)) ctx.drawImage(f, (x - .3) * T, (y - .3) * T, T * .6, T * .6);
                }
            }
        },
        visitor(ctx, o, B, T, {sprite: sprite, feet: feet, time: time}) {
            const x = o.x * T, y = (o.y + .45) * T, s = o.scene;
            if (s) {
                const k = s.k === "leave" ? 1 - s.t / 2.2 : s.t / 1.4;
                feet(sprite("hug"), x, y, T * 1.75, false, Math.max(0, Math.min(1, k * 2.5)));
            } else feet(sprite("persephoneWalk", time), x, y, T * 1.35, o.dir < 0);
        },
        hound(ctx, p, B, T, {sprite: sprite, feet: feet, shadow: shadow, tag: tag, dial: dial, time: time, color: color}) {
            const x = p.x * T, y = (p.y + .45) * T, S = B.T.hound;
            let k = "dogSit", h = 1.42, flip = false;
            if (p.sleep > 0) {
                const t = S.sleep - p.sleep;
                if (t < .7) k = "dogCake"; else if (t < 1.3) k = "dogSleepy"; else if (p.sleep < .35) k = "dogShake"; else if (p.sleep < .8) {
                    k = "dogStretch";
                    h = 1.3;
                } else if (p.sleep < 1.1) {
                    k = "dogWake";
                    h = 1.05;
                } else {
                    k = "dogSleep";
                    h = 1.05;
                }
            } else if (p.howl > 0) k = "dogGuard"; else if (p.walk > 0) {
                k = "dogRun";
                h = 1.16;
                flip = p.face < 0;
            } else if (B.mayPen(p, p.x < B.W / 2 ? 0 : 1) && Math.hypot(p.x - B.pens[p.i].door.x - .5, p.y - B.pens[p.i].door.y - .5) < 2.2) k = "dogGuard";
            shadow(x, y - T * .07, T * .42);
            const big = p.howl > 0 ? 1 + .1 * Math.sin(p.howl * 30) : 1;
            feet(sprite(k, k === "dogRun" ? p.walk : time), x, y, T * h * big, flip, 1, color);
            if (p.sleep > 0) dial(x + T * .62, y - T * .3, T * .2, 1 - p.sleep / S.sleep, "#7fe3d6"); else if (p.howlT > 0) dial(x + T * .62, y - T * .3, T * .17, 1 - p.howlT / S.howlEvery, "#3fd1bf");
            tag(p, x, y - T * h);
        },
        dark(ctx, B, T, dt) {
            lit = dark(B) ? 0 : Math.min(1, lit + dt * 1.1);
            if (lit < 1) {
                ctx.fillStyle = `rgba(8,6,18,${.6 * (1 - lit)})`;
                ctx.fillRect(0, 0, B.W * T, B.H * T);
            }
        },
        others(B, T, all, {sprite: sprite, feet: feet}) {
            const pow = dark(B) ? B.count < 1.2 : B.t < 5.2 || B.players.some(p => p.sleep > 4.5);
            if (pow || B.per && B.per.gone) all.push({
                y: 2.6,
                f: () => feet(sprite(pow ? "power" : "stand"), B.W / 2 * T, 2.86 * T, T * (pow ? 1.75 : 1.5))
            });
        },
        goal: {
            shepherds: {
                same: "Shepherd against shepherd. Each has a pen. Get the most goats into yours.",
                you: "Get the most goats into the pen with your flag."
            },
            shepherd: {
                vs: "Each has a pen. The shepherd leads goats home, Cerberus chases them into his. Most goats wins.",
                you: "Lead goats into your pen. Bring Cerberus the honey cake and his goats walk out."
            },
            monsters: {
                same: "Cerberus against Cerberus. Each chases goats into his own pen.",
                you: "Chase the most goats into your own pen."
            },
            monster: {
                you: "Chase goats into your pen with the doghouse. Stay off the honey cake."
            }
        },
        tip: {
            shepherd: "A goat follows for a carrot. The cake puts Cerberus to sleep.",
            hound: "Goats run from you to your pen. A howl breaks up the shepherd's herd."
        },
        did: {
            shepherd: "home",
            hound: "in the doghouse pen"
        },
        rules: [ "A round is 90 seconds. The most goats in your pen wins. In a tie, one last goat decides it.", "Shepherd: pick up carrots. Touch a goat with a carrot and it follows you, three at a time. Walk them into the pen with your flag, or onto the shrine and they poof home.", "Cerberus: get close to a goat and it runs for your pen, the one with the doghouse. Goats behind the shepherd only leave for a howl.", "Honey cake: it turns up in the middle. If the shepherd takes it, Cerberus eats, falls asleep, and his goats walk out one at a time. If Cerberus runs into it, he eats it himself.", "Two of Cerberus: whoever grabs the cake puts the other one to sleep.", "Shepherds can walk past Cerberus and hop fences. Goats can't do either.", "Persephone visits the hall: goats in her circle turn back into live goats, and Cerberus leaves them alone.", "Two shepherds: a carrot wins over a goat that's following the other one, and the flower crown makes goats follow for free." ],
        words: {
            steal: "Mine now!",
            fence: "Goats can't jump fences!",
            need: "Needs a",
            crown: "Flower crown! Goats follow free",
            cake: "Honey cake!",
            sleep: "Zzz",
            wake: "He's awake!",
            free: "Out!",
            arrive: "Persephone is here",
            shrine: "Poof! Home",
            last: "It's a tie! Last goat wins"
        }
    };
})();