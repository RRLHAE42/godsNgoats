(() => {
    const D = "hera/art/", P = "../persephone/art/clean/", one = (...f) => ({
        f: f
    }), W = n => D + "walls/" + n, I = n => D + "items/" + n + ".png", G = n => D + "goats/" + n + ".png", H = n => D + "hera/" + n + ".png";
    PENS.use(D + "pens/");
    const WALL = {
        b: "wall-plain-brick",
        t: "wall-torch",
        n: "wall-crown-niche",
        a: "wall-apple-niche",
        h: "wall-feather-band",
        p: "wall-peacock",
        k: "wall-gold-key-band"
    }, VASES = [ "vase-1-peacock", "vase-5-lily", "vase-3-crown" ], hash = (x, y) => (x * 73856093 ^ y * 19349663) >>> 0;
    const hedges = [];
    for (let m = 0; m < 16; m++) for (const v of "abc") hedges.push(D + "hedge/apple-hedge-" + m.toString(2).padStart(4, "0") + "-" + v + ".png");
    const each = (B, f) => {
        for (let y = 0; y < B.H; y++) for (let x = 0; x < B.W; x++) f(B.sym[y * B.W + x], x, y);
    }, inHall = (B, x, y) => x > 5 && x < B.W - 6 && y > 0 && y < B.H - 1;
    const isHedge = (B, x, y) => x < 0 || y < 0 || x >= B.W || y >= B.H || B.sym[y * B.W + x] === "T";
    const raging = B => Math.max(0, ...B.players.map(p => p.rage));
    const stand = (ctx, im, x, y, T, h) => {
        if (im) {
            const w = h * im.width / im.height;
            ctx.drawImage(im, x * T - w * T / 2, (y - h) * T, w * T, h * T);
        }
    };
    window.ART = {
        page: {
            bg: "#17324a",
            deep: "#0f2233"
        },
        summer: {
            ground: {
                path: "orchard-path",
                on: {
                    mud: "mud"
                }
            },
            hedge: [],
            hedgeBase: "#1f4a24",
            shrine: I("shrine"),
            back: "#1f3a24"
        },
        goatTall: .92,
        goatLying: .92,
        inPenSize: .86,
        treat: "../persephone/art/treats/carrot.png",
        crown: "../persephone/art/treats/flower-crown.png",
        gifts: {
            crown: "../persephone/art/treats/flower-crown.png"
        },
        more: [ ...hedges, W("palace-floor.jpg"), ...Object.values(WALL).map(n => W(n + ".png")), W("column-flames.png"), W("column-flowers.png"), ...VASES.map(I), ...[ "jealous-flame-1", "jealous-flame-2", "jealous-flame-3", "jug-full", "jug-empty", "moving-wall", "moving-wall-smashed", "peacock-perch", "spring", "throne-facing-right", "vase-broken-pile-and-pedestal", "vase-burst-overlay", "peacock-eyes-open", "peacock-eyes-half", "peacock-eyes-shut", "peacock-screaming" ].map(I) ],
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
            boerIdle: one(G("boer-stand")),
            boerWalk: {
                f: [ G("boer-walk-1"), G("boer-walk-2") ],
                fps: 7
            },
            boerScared: one(G("boer-bolting")),
            boerFaint: one(G("boer-dazed")),
            gold: one(G("boer-golden-statue")),
            turning: one(G("boer-turning-gold")),
            boerStart: one(G("boer-startled")),
            heraStand: one(H("hera-stand")),
            heraWalk: {
                f: [ H("hera-walk-1"), H("hera-walk-2") ],
                fps: 5
            },
            heraTouch: one(H("hera-jealous-4")),
            heraRage: {
                f: [ H("hera-jealous-2"), H("hera-jealous-3") ],
                fps: 7
            },
            heraGlare: one(H("hera-jealous-5"))
        },
        faces: {
            shepherd: P + "shep-front.png",
            hera: H("hera-stand")
        },
        crop: {
            shepherd: [ .25, 0, .5, .5 ],
            hera: [ .12, 0, .72, .4 ]
        },
        title: H("hera-stand"),
        goatKind: () => "boer",
        key: B => B.broken.length,
        walls(ctx, B, T, {art: art}) {
            const fl = art(W("palace-floor.jpg"));
            if (fl) ctx.drawImage(fl, 6 * T, T, (B.W - 12) * T, (B.H - 2) * T); else {
                ctx.fillStyle = "#dfe6f0";
                ctx.fillRect(6 * T, T, (B.W - 12) * T, (B.H - 2) * T);
            }
            each(B, (c, x, y) => {
                if (c === "T") {
                    if (B.pens.some(b => PENS.onRing(b, x, y))) return;
                    const m = [ [ 0, -1 ], [ 1, 0 ], [ 0, 1 ], [ -1, 0 ] ].map(([a, b]) => isHedge(B, x + a, y + b) && !B.pens.some(q => PENS.onRing(q, x + a, y + b)) ? 1 : 0).join(""), im = art(D + "hedge/apple-hedge-" + m + "-" + "abc"[hash(x, y) % 3] + ".png");
                    if (im) ctx.drawImage(im, x * T, y * T, T + .5, T + .5);
                    return;
                }
                if (WALL[c]) {
                    const im = art(W(WALL[c] + ".png"));
                    if (!im) return;
                    if (x < B.W / 2) ctx.drawImage(im, x * T, y * T, T + .5, T + .5); else {
                        ctx.save();
                        ctx.translate((x + 1) * T, y * T);
                        ctx.scale(-1, 1);
                        ctx.drawImage(im, -.5, 0, T + .5, T + .5);
                        ctx.restore();
                    }
                }
            });
            for (const s of B.springs) {
                const im = art(I("spring"));
                if (im) ctx.drawImage(im, (s.x - 1.04) * T, (s.y - 1.06) * T, T * 2.08, T * 2.08);
            }
            for (const q of B.broken) {
                const im = art(I(q.k === "crate" ? "moving-wall-smashed" : "vase-broken-pile-and-pedestal"));
                if (im) {
                    const w = q.k === "crate" ? .95 : 1.05, h = w * im.height / im.width;
                    ctx.globalAlpha = .9;
                    ctx.drawImage(im, (q.x + .5 - w / 2) * T, (q.y + 1 - h) * T, w * T, h * T);
                    ctx.globalAlpha = 1;
                }
            }
        },
        drawPonds: true,
        over(ctx, B, T, {art: art, time: time}) {
            const r = raging(B);
            if (r > 0) each(B, (c, x, y) => {
                if (c === "t") flame(ctx, art, (x + .5) * T, (y + .36) * T, T, time + x, 1.1);
            });
            if (B.players.some(p => p.role === "shepherd") && B.roles.includes("hera")) {
                const ready = B.players.some(p => p.role === "shepherd" && p.power);
                for (const s of B.springs) {
                    const im = art(I(ready ? "jug-full" : "jug-empty")), side = s.x < B.W / 2 ? 1 : -1, b = ready ? Math.abs(Math.sin(time * 4)) * .06 : 0;
                    if (im) {
                        ctx.save();
                        if (!ready) ctx.globalAlpha = .55;
                        ctx.drawImage(im, (s.x + side * .78 - .36) * T, (s.y + .22 - b) * T, T * .72, T * .72);
                        ctx.restore();
                    }
                }
            }
        },
        others(B, T, all, {sprite: sprite, shadow: shadow, time: time, ctx: ctx, art: art}) {
            each(B, (c, x, y) => {
                if (c === "C" || c === "c") all.push({
                    y: y + .7,
                    f: () => {
                        stand(ctx, art(W(c === "C" ? "column-flames.png" : "column-flowers.png")), x + .5, y + 1, T, 1.3);
                        if (c === "C" && raging(B) > 0) for (const a of [ -.34, .34 ]) flame(ctx, art, (x + .5 + a) * T, (y - .06) * T, T, time + x + a, .7);
                    }
                }); else if (c === "V" && B.at(x, y) === "vase") all.push({
                    y: y + .7,
                    f: () => {
                        shadow((x + .5) * T, (y + .92) * T, T * .3);
                        stand(ctx, art(I(VASES[y > 4 ? 0 : 1])), x + .5, y + .98, T, 1.34);
                    }
                }); else if (c === "I" && B.at(x, y) === "crate") all.push({
                    y: y + .5,
                    f: () => {
                        const im = art(I("moving-wall"));
                        if (im) ctx.drawImage(im, x * T, y * T, T, T);
                    }
                });
            });
            const k = B.sym.indexOf("K"), th = art(I("throne-facing-right"));
            all.push({
                y: (k / B.W | 0) + 1.7,
                f: () => th && ctx.drawImage(th, (k % B.W - .1) * T, ((k / B.W | 0) - .14) * T, T * 2.2, T * 2.2)
            });
            const o = B.peacock;
            if (o) all.push({
                y: o.y + .3,
                f: () => {
                    const cry = o.cry > 0, t = o.t;
                    shadow(o.x * T, (o.y + .5) * T, T * .5);
                    stand(ctx, art(I("peacock-perch")), o.x, o.y + .56, T, 1.05);
                    const blink = !cry && t < 1.2 ? t > .8 || t < .3 ? "half" : "shut" : time % 5 < .14 ? "half" : "open";
                    const w = cry ? Math.sin(time * 40) * .03 : 0;
                    stand(ctx, art(I(cry ? "peacock-screaming" : "peacock-eyes-" + blink)), o.x + w, o.y - .02, T, 1.35);
                }
            });
            for (const q of B.broken) if (B.t - q.t < .5) all.push({
                y: q.y + 1.2,
                f: () => {
                    const im = art(I("vase-burst-overlay")), s = 1 + (B.t - q.t) * 1.2;
                    if (im) {
                        ctx.save();
                        ctx.globalAlpha = 1 - (B.t - q.t) * 2;
                        ctx.drawImage(im, (q.x + .5 - s / 2) * T, (q.y + .1 - s / 2) * T, s * T, s * T);
                        ctx.restore();
                    }
                }
            });
        },
        goldGoat(ctx, g, B, T, {sprite: sprite, feet: feet, color: color, time: time}) {
            const x = g.x * T, y = (g.y + .3) * T, h = T * .96;
            ctx.save();
            ctx.strokeStyle = color;
            ctx.lineWidth = Math.max(2.5, T / 12);
            ctx.beginPath();
            ctx.ellipse(x, y + T * .02, T * .38, T * .15, 0, 0, 7);
            ctx.stroke();
            ctx.restore();
            feet(sprite(g.t < .35 ? "turning" : "gold"), x, y, h, g.face < 0);
            const k = (time * .7 + g.id * .37) % 1.6;
            if (k < .5) {
                const s = Math.sin(k / .5 * Math.PI) * T * .16, a = x + T * .16, b = y - h * .72;
                ctx.fillStyle = "#fffbe0";
                ctx.beginPath();
                for (let i = 0; i < 8; i++) {
                    const q = i * Math.PI / 4, r = i % 2 ? s * .3 : s;
                    ctx.lineTo(a + Math.cos(q) * r, b + Math.sin(q) * r);
                }
                ctx.fill();
            }
        },
        hera(ctx, p, B, T, {sprite: sprite, feet: feet, shadow: shadow, tag: tag, dial: dial, time: time, color: color}) {
            const x = p.x * T, y = (p.y + .42) * T, rage = p.rage > 0;
            let k = "heraStand", h = 1.45;
            if (p.stare > 0) k = "heraStand"; else if (rage) {
                k = "heraRage";
                h = 1.75;
            } else if (p.chomp > 0) {
                k = "heraTouch";
                h = 1.6;
            } else if (p.walk > 0) k = "heraWalk";
            if (rage) {
                const r = B.T.hera.rage * T * Math.min(1, (1.6 - p.rage) * 2.4), a = Math.min(1, p.rage);
                ctx.save();
                ctx.fillStyle = `rgba(90,220,60,${.16 * a})`;
                ctx.strokeStyle = `rgba(190,240,60,${.9 * a})`;
                ctx.lineWidth = Math.max(3, T / 10);
                ctx.beginPath();
                ctx.arc(x, p.y * T, r, 0, 7);
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            }
            shadow(x, y - T * .04, T * .36);
            feet(sprite(k, k === "heraWalk" ? p.walk : time), x + (rage ? Math.sin(time * 50) * T * .03 : 0), y, T * h, k === "heraWalk" && p.face < 0, 1, color);
            if (p.full > 0) dial(x + T * .56, y - T * .3, T * .2, 1 - p.full / B.T.hera.again, "#f2c230");
            tag(p, x, y - T * h);
        },
        power: p => p.role === "shepherd" ? {
            im: I(p.jug || p.power ? "jug-full" : "jug-empty"),
            on: p.jug ? "full" : p.power ? "at a spring" : ""
        } : {
            im: I("jealous-flame-3"),
            on: p.power ? "ready" : "",
            box: [ .12, .1, .76, .74 ]
        },
        carry: {
            jug: I("jug-full")
        },
        goal: {
            shepherds: {
                same: "Shepherd against shepherd. Each has a pen. Get the most goats into yours.",
                you: "Get the most goats into the pen with your flag."
            },
            shepherd: {
                vs: "The shepherd wants the goats home, in either pen. Hera wants them gold. Most goats wins.",
                you: "Get goats home, into either pen. Spring water washes the gold off."
            },
            monsters: {
                same: "Hera against Hera. Turn the most goats to gold.",
                you: "Touch goats with your apple. Turn more to gold than the other Hera."
            },
            monster: {
                you: "Touch goats with your apple to turn them to gold."
            }
        },
        tip: {
            shepherd: "Fill your jug at a spring, then touch a golden goat.",
            hera: "Your rage scares goats, and some break out of the pen."
        },
        did: {
            shepherd: "home",
            hera: "gold"
        },
        rules: [ "A round is 90 seconds. The most goats wins. In a tie, one last goat decides it.", "Shepherd: pick up carrots. Touch a goat with a carrot and it follows you, three at a time. Walk them in through a gate, or onto the shrine and they poof home.", "Hera: she carries one golden apple. Touch a goat and it turns into a golden statue. The apple needs a moment to shine again.", "One clock for both, every 18 seconds. The shepherd can fill his jug at a spring once, and splash a golden goat back to life. Hera can rage once: goats near her bolt, and two break out of the fuller pen.", "Scared goats smash vases and moving walls. A smashed one opens a new way through.", "The peacock's tail blinks, and then he screams and scares a goat.", "Shepherds can walk past Hera and hop fences. Goats can't do either.", "Two of Hera: more goats keep coming out of the pens until they run out.", "Two shepherds: a carrot wins over a goat that's following the other one, and the flower crown makes goats follow for free." ],
        words: {
            steal: "Mine now!",
            fence: "Goats can't jump fences!",
            need: "Needs a",
            crown: "Flower crown! Goats follow free",
            shrine: "Poof! Home",
            last: "It's a tie! Last goat wins",
            more: "More goats got out!",
            rage: "How dare you!",
            free: "Out!",
            fill: "Jug's full!",
            splash: "Splash! It's a goat again",
            scream: "SCREEE!",
            smash: "Crash!"
        }
    };
    function flame(ctx, art, x, y, T, t, k) {
        const im = art(I("jealous-flame-" + (1 + Math.floor(t * 9) % 3)));
        if (im) {
            const s = T / 192 * k;
            ctx.drawImage(im, x - 145 * s, y - 239 * s, 288 * s, 372 * s);
        }
    }
})();