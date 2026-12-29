(function() {
    const NUM = {
        COLLECT_RANGE: .75,
        PICK_PAUSE: .6,
        RETHINK: .5,
        CHASE_PACE: 1.15,
        CHASE_BEHIND: .85,
        CHASE_GIVEUP: 12,
        KEPT_PACE: 1.1,
        GROWL: 1,
        GROWL_EVERY: 3,
        BARK_EVERY: 3,
        BARK_REACH: 3.5,
        EAT_SECS: 1.6,
        SLEEP_FRAMES: [ .7, .7 ],
        WAKE_FRAMES: [ .8, 1, .9, .6 ],
        CAKE_BACK: 4
    };
    const N4 = [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ];
    function pen(d, W) {
        if (!d) return null;
        const sq = d.squares, hs = d.doghouse || {
            x: -9,
            y: -9,
            w: 0,
            h: 0
        }, g = {
            x: d.guard[0],
            y: d.guard[1]
        }, open = d.openSide || "right";
        const hEdges = [], vEdges = [];
        for (const s of d.fence || []) {
            const [ax, ay] = s.from, [bx, by] = s.to;
            if (ay === by) hEdges.push({
                y: ay,
                x0: Math.min(ax, bx),
                x1: Math.max(ax, bx)
            }); else vEdges.push({
                x: ax,
                y0: Math.min(ay, by),
                y1: Math.max(ay, by)
            });
        }
        const inSq = (x, y) => x >= sq.x && x < sq.x + sq.w && y >= sq.y && y < sq.y + sq.h, inHouse = (x, y) => x >= hs.x && x < hs.x + hs.w && y >= hs.y && y < hs.y + hs.h;
        const step = {
            right: [ 1, 0 ],
            left: [ -1, 0 ],
            top: [ 0, -1 ],
            bottom: [ 0, 1 ]
        }[open], front = {
            x: g.x - step[0],
            y: g.y - step[1]
        };
        const spots = [];
        for (let y = sq.y; y < sq.y + sq.h; y++) for (let x = sq.x; x < sq.x + sq.w; x++) if (!inHouse(x, y) && !(x === front.x && y === front.y) && !(x === g.x && y === g.y)) spots.push({
            x: x + .5,
            y: y + .5
        });
        const lie = step[0] ? [ [ g.x - 1, g.y ], [ g.x, g.y ], [ g.x + 1, g.y ] ] : [ [ g.x, g.y - 1 ], [ g.x, g.y ], [ g.x, g.y + 1 ] ];
        return {
            sq: sq,
            house: hs,
            guard: g,
            open: open,
            step: step,
            front: front,
            hEdges: hEdges,
            vEdges: vEdges,
            spots: spots,
            holds: d.holds || spots.length,
            inSq: inSq,
            inHouse: inHouse,
            lie: lie,
            W: W,
            inside: o => inSq(Math.floor(o.x), Math.floor(o.y)),
            guardI: g.y * W + g.x
        };
    }
    function edgeBlocked(P, a, b) {
        if (!P) return false;
        const W = P.W, ax = a % W, ay = a / W | 0, bx = b % W, by = b / W | 0;
        if (ax === bx) {
            const y = Math.max(ay, by);
            return P.hEdges.some(e => e.y === y && ax >= e.x0 && ax < e.x1);
        }
        if (ay === by) {
            const x = Math.max(ax, bx);
            return P.vEdges.some(e => e.x === x && ay >= e.y0 && ay < e.y1);
        }
        return false;
    }
    function clamp(P, o, ax, old, r) {
        if (!P) return false;
        let hit = false;
        const lines = ax === "y" ? P.hEdges.map(e => [ e.y, e.x0, e.x1 ]) : P.vEdges.map(e => [ e.x, e.y0, e.y1 ]), along = ax === "y" ? o.x : o.y;
        for (const [at, a, b] of lines) {
            if (!(along > a - r * .5 && along < b + r * .5)) continue;
            const s0 = old - at, s1 = o[ax] - at;
            if (s0 <= -r && s1 > -r) {
                o[ax] = at - r - 1e-4;
                hit = true;
            } else if (s0 >= r && s1 < r) {
                o[ax] = at + r + 1e-4;
                hit = true;
            } else if (s0 * s1 < 0) {
                o[ax] = old;
                hit = true;
            }
        }
        return hit;
    }
    function crossed(P, a, b) {
        if (!P) return false;
        for (const e of P.hEdges) if ((a.y - e.y) * (b.y - e.y) < 0) {
            const x = (a.x + b.x) / 2;
            if (x > e.x0 && x < e.x1) return true;
        }
        for (const e of P.vEdges) if ((a.x - e.x) * (b.x - e.x) < 0) {
            const y = (a.y + b.y) / 2;
            if (y > e.y0 && y < e.y1) return true;
        }
        return false;
    }
    function create(h) {
        const P = h.pen, cfg = h.cfg, K = Object.assign({}, NUM, h.num || {}), W = () => h.W();
        const c = {
            x: P.guard.x + .5,
            y: P.guard.y + .5,
            face: P.step[0] ? -P.step[0] : 1,
            mode: "guard",
            target: null,
            chase: null,
            chaseT: 0,
            pause: 0,
            thinkT: 0,
            growlT: 0,
            growlCool: 0,
            barkT: 0,
            barkAt: null,
            eatT: 0,
            sleepT: 0,
            slept: 0,
            wakeT: -1,
            cakeT: 0,
            moving: false,
            met: false
        };
        let homeField = null, homeKey = "", fieldCache = {
            key: "",
            f: null
        }, penField = null, penKey = "";
        const at = o => (o.y | 0) * W() + (o.x | 0), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
        function bfs(from, ok) {
            const w = W(), n = w * h.H(), d = new Array(n).fill(1e9), q = [].concat(from).filter(i => i >= 0);
            for (const i of q) d[i] = 0;
            for (let k = 0; k < q.length; k++) {
                const cur = q[k], cx = cur % w, cy = cur / w | 0;
                for (const [dx, dy] of N4) {
                    const nx = cx + dx, ny = cy + dy, m = ny * w + nx;
                    if (nx < 0 || ny < 0 || nx >= w || ny >= h.H() || d[m] <= d[cur] + 1 || !ok(m) || edgeBlocked(P, cur, m)) continue;
                    d[m] = d[cur] + 1;
                    q.push(m);
                }
            }
            return d;
        }
        function downhill(o, f, to) {
            const w = W(), cur = at(o), cx = cur % w, cy = cur / w | 0;
            let best = null, bd = f[cur];
            for (const [dx, dy] of N4) {
                const m = (cy + dy) * w + cx + dx;
                if (f[m] < bd && !edgeBlocked(P, cur, m)) {
                    bd = f[m];
                    best = {
                        x: cx + dx + .5,
                        y: cy + dy + .5
                    };
                }
            }
            if (best && (Math.abs(o.x - (cx + .5)) > .15 && best.y !== cy + .5 || Math.abs(o.y - (cy + .5)) > .15 && best.x !== cx + .5)) return {
                x: cx + .5,
                y: cy + .5
            };
            return best || to;
        }
        const home = () => {
            const k = h.mapVer();
            if (homeKey !== k) {
                homeKey = k;
                homeField = bfs(P.guardI, h.dogTile);
            }
            return homeField;
        };
        const fieldTo = i => {
            const key = h.mapVer() + ":" + i;
            if (fieldCache.key !== key) fieldCache = {
                key: key,
                f: bfs(i, h.dogTile)
            };
            return fieldCache.f;
        };
        const toPen = () => {
            const k = h.mapVer();
            if (penKey !== k) {
                penKey = k;
                penField = bfs(P.spots.map(s => (s.y | 0) * W() + (s.x | 0)), h.goatPass);
            }
            return penField;
        };
        function go(i, speed, dt) {
            const f = fieldTo(i), here = at(c), w = W(), to = {
                x: i % w + .5,
                y: (i / w | 0) + .5
            };
            if (f[here] >= 1e9) return true;
            const tg = f[here] === 0 ? to : downhill(c, f, to), dx = tg.x - c.x, dy = tg.y - c.y, d = Math.hypot(dx, dy), mv = speed * dt * h.pace(c);
            if (d <= mv) {
                c.x = tg.x;
                c.y = tg.y;
            } else {
                c.x += dx / d * mv;
                c.y += dy / d * mv;
            }
            if (Math.abs(dx) > .02) c.face = Math.sign(dx);
            return f[here] === 0 && d <= mv;
        }
        function standFor(g) {
            const i = at(g), w = W();
            if (h.dogTile(i)) return i;
            let best = -1, bd = 9;
            for (const [dx, dy] of N4) {
                const m = i + dy * w + dx, d = Math.hypot(m % w + .5 - g.x, (m / w | 0) + .5 - g.y);
                if (h.dogTile(m) && !edgeBlocked(P, i, m) && d < bd) {
                    bd = d;
                    best = m;
                }
            }
            return best;
        }
        const loose = g => (g.st === "idle" || g.st === "scatter") && !g.shove && !h.safe(at(g)) && !P.inside(g);
        function nextGoat() {
            const mine = bfs(at(c), h.dogTile), hf = home();
            let best = null, bd = 1e9;
            for (const g of h.goats()) {
                if (!loose(g)) continue;
                const s = standFor(g);
                if (s < 0 || mine[s] >= bd || !(hf[s] <= cfg.reach)) continue;
                bd = mine[s];
                best = {
                    g: g,
                    s: s
                };
            }
            return best;
        }
        const kept = () => h.goats().filter(g => g.st === "kept" || g.st === "chased");
        const freeSpot = g => {
            const used = new Set(h.goats().filter(o => o !== g && o.st === "kept").map(o => o.slot));
            let n = 0;
            while (used.has(n)) n++;
            g.slot = n;
            const s = P.spots[n % P.spots.length], k = n / P.spots.length | 0;
            return {
                x: s.x + [ 0, -.22, .22, 0 ][k % 4],
                y: s.y + [ 0, .18, .18, -.2 ][k % 4]
            };
        };
        const unflock = g => {
            const f = h.flock(), i = f.indexOf(g);
            if (i >= 0) f.splice(i, 1);
        };
        function keep(g, poof) {
            unflock(g);
            g.st = "kept";
            g.fear = 0;
            g.spot = freeSpot(g);
            if (poof) {
                g.x = g.spot.x;
                g.y = g.spot.y;
            }
            h.on("kept", g, poof, kept().length);
        }
        function take(g) {
            unflock(g);
            g.st = "chased";
            g.fear = 60;
            c.chase = g;
            c.chaseT = 0;
            c.target = null;
            c.pause = K.PICK_PAUSE;
            c.mode = "drive";
            h.on("took", g, kept().length);
        }
        function release(why) {
            let n = 0;
            for (const g of h.goats()) if (g.st === "kept" || g.st === "chased") {
                g.st = "idle";
                g.won = true;
                g.met = true;
                g.fear = 0;
                g.slot = null;
                n++;
            }
            c.chase = null;
            return n;
        }
        function retrap() {
            let n = 0;
            for (const g of h.goats()) if ([ "idle", "follow", "scatter", "fainted" ].includes(g.st) && P.inside(g)) {
                keep(g, false);
                n++;
            }
            return n;
        }
        function feed() {
            h.eatCake();
            const n = release();
            c.eatT = K.EAT_SECS;
            c.growlT = 0;
            c.target = null;
            c.mode = "eat";
            c.x = P.guard.x + .5;
            c.y = P.guard.y + .5;
            h.on("fed", n);
        }
        function bark() {
            let n = 0;
            const hero = h.hero();
            for (const g of [ ...h.flock() ]) {
                if (dist(g, hero) > K.BARK_REACH || h.safe(at(g))) continue;
                unflock(g);
                h.scatter(g, c);
                n++;
            }
            h.on("bark", n);
            return n;
        }
        const asleep = () => c.sleepT > 0, eating = () => c.eatT > 0, waking = () => c.wakeT >= 0;
        const busy = () => asleep() || eating() || waking();
        function step(dt) {
            const hero = h.hero(), near = dist(hero, c) < cfg.radius;
            c.barkT = Math.max(0, c.barkT - dt);
            c.growlCool = Math.max(0, c.growlCool - dt);
            c.moving = false;
            if (eating()) {
                if ((c.eatT -= dt) <= 0) {
                    c.eatT = 0;
                    c.sleepT = cfg.sleep;
                    c.slept = 0;
                    c.mode = "sleep";
                    h.on("sleep");
                }
                return;
            }
            if (asleep()) {
                c.slept += dt;
                if ((c.sleepT -= dt) <= 0) {
                    c.sleepT = 0;
                    c.wakeT = 0;
                    c.mode = "wake";
                    h.on("waking");
                }
                return;
            }
            if (waking()) {
                c.wakeT += dt;
                if (c.wakeT < K.WAKE_FRAMES.reduce((a, b) => a + b, 0)) return;
                c.wakeT = -1;
                const n = retrap();
                c.mode = "guard";
                c.thinkT = 0;
                c.cakeT = 0;
                h.on("wake", n);
                return;
            }
            if (h.cakeHeld() && near) {
                feed();
                return;
            }
            if (kept().length && !h.cakeExists() && !h.cakeHeld()) {
                if ((c.cakeT += dt) >= K.CAKE_BACK) {
                    c.cakeT = 0;
                    h.respawnCake();
                }
            } else c.cakeT = 0;
            if (near && c.growlT <= 0 && c.growlCool <= 0) {
                c.growlT = K.GROWL;
                c.growlCool = K.GROWL_EVERY;
                c.barkAt = c.barkT <= 0 && h.flock().length ? K.GROWL * .5 : null;
                if (c.barkAt != null) c.barkT = K.BARK_EVERY;
                h.on("growl");
            }
            if (c.growlT > 0) {
                const g0 = c.growlT;
                c.growlT -= dt;
                if (c.barkAt != null && g0 > c.barkAt && c.growlT <= c.barkAt) {
                    c.barkAt = null;
                    bark();
                }
                c.face = Math.sign(hero.x - c.x) || c.face;
                c.show = "growl";
                return;
            }
            c.show = null;
            if (c.pause > 0) {
                c.pause -= dt;
                return;
            }
            if (c.mode === "drive") {
                const g = c.chase;
                if (!g || g.st !== "chased") {
                    c.chase = null;
                    c.mode = "return";
                    return;
                }
                c.chaseT += dt;
                if (c.chaseT > K.CHASE_GIVEUP) {
                    keep(g, true);
                    c.chase = null;
                    c.mode = "return";
                    return;
                }
                if (dist(c, g) > K.CHASE_BEHIND) {
                    go(at(g), cfg.speed * 1.1, dt);
                    c.moving = true;
                }
                if (P.inside(g)) {
                    keep(g, false);
                    c.chase = null;
                    c.mode = "return";
                }
                return;
            }
            if (c.mode === "fetch") {
                const tg = c.target;
                if (!tg || !loose(tg.g)) {
                    c.target = null;
                    c.mode = "return";
                    return;
                }
                if ((c.thinkT -= dt) <= 0) {
                    c.thinkT = K.RETHINK;
                    const nx = nextGoat();
                    if (!nx) {
                        c.target = null;
                        c.mode = "return";
                        return;
                    }
                    c.target = nx;
                }
                const t2 = c.target;
                t2.s = standFor(t2.g);
                const arrived = t2.s < 0 || go(t2.s, cfg.speed, dt);
                c.moving = true;
                if (dist(c, t2.g) < K.COLLECT_RANGE || arrived && dist(c, t2.g) < 1.05) take(t2.g); else if (arrived) {
                    c.target = null;
                    c.mode = "return";
                }
                return;
            }
            if ((c.thinkT -= dt) <= 0) {
                c.thinkT = K.RETHINK;
                const nx = nextGoat();
                if (nx) {
                    c.target = nx;
                    c.mode = "fetch";
                    return;
                }
            }
            if (c.mode === "return" || Math.hypot(c.x - P.guard.x - .5, c.y - P.guard.y - .5) > .05) {
                c.mode = "return";
                c.moving = true;
                if (go(P.guardI, cfg.speed, dt)) {
                    c.mode = "guard";
                    c.face = P.step[0] ? -P.step[0] : c.face;
                }
            } else c.mode = "guard";
        }
        function stepGoat(g, dt) {
            if (g.st === "chased") {
                if (c.pause > 0 || c.growlT > 0) return;
                const f = toPen(), i = at(g), tg = f[i] >= 1e9 ? null : f[i] === 0 ? P.spots[0] : downhill(g, f, P.spots[0]);
                if (!tg) return;
                const dx = tg.x - g.x, dy = tg.y - g.y, d = Math.hypot(dx, dy);
                if (d > .01) {
                    const mv = Math.min(d, cfg.speed * K.CHASE_PACE * dt * h.pace(g));
                    h.goatMove(g, dx / d * mv, dy / d * mv);
                    if (Math.abs(dx) > .05) g.face = Math.sign(dx);
                }
                return;
            }
            if (g.st === "kept") {
                g.fear = 0;
                const s = g.spot, dx = s.x - g.x, dy = s.y - g.y, d = Math.hypot(dx, dy);
                if (d > .03) {
                    const mv = Math.min(d, K.KEPT_PACE * dt);
                    const x0 = g.x, y0 = g.y;
                    h.goatMove(g, dx / d * mv, dy / d * mv);
                    if (Math.hypot(g.x - x0, g.y - y0) < mv * .2) {
                        g.x += dx / d * mv;
                        g.y += dy / d * mv;
                    }
                    if (Math.abs(dx) > .05) g.face = Math.sign(dx);
                }
                return;
            }
        }
        function blocksGoat(x, y) {
            if (asleep() || eating() || waking()) return P.lie.some(([lx, ly]) => lx === x && ly === y);
            return false;
        }
        return {
            c: c,
            P: P,
            K: K,
            step: step,
            stepGoat: stepGoat,
            feed: feed,
            kept: kept,
            keptCount: () => kept().length,
            busy: busy,
            asleep: asleep,
            blocksGoat: blocksGoat,
            release: release,
            retrap: retrap,
            bark: bark,
            edge: (a, b) => edgeBlocked(P, a, b)
        };
    }
    function drawPen(ctx, P, T, pic) {
        if (!P) return;
        const s = P.sq, fl = pic.floor;
        if (fl) for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) ctx.drawImage(fl, x * T, y * T, T + .5, T + .5);
        const rail = pic.rail, post = pic.post, ph = T * .5, pw = post ? ph * post.width / post.height : ph * .3, rh = T * .5;
        const posts = [];
        for (const e of P.hEdges) {
            if (rail) ctx.drawImage(rail, e.x0 * T, e.y * T - rh * .55, (e.x1 - e.x0) * T, rh);
            for (let x = e.x0; x <= e.x1 + 1e-6; x += .5) posts.push([ x, e.y ]);
        }
        for (const e of P.vEdges) {
            if (rail) {
                ctx.save();
                ctx.translate(e.x * T, e.y0 * T);
                ctx.rotate(Math.PI / 2);
                ctx.drawImage(rail, 0, -rh * .5, (e.y1 - e.y0) * T, rh);
                ctx.restore();
            }
            for (let y = e.y0; y <= e.y1 + 1e-6; y += .5) posts.push([ e.x, y ]);
        }
        const ends = new Set, oe = P.open === "left" ? P.hEdges.map(e => [ e.x0, e.y ]) : P.open === "right" ? P.hEdges.map(e => [ e.x1, e.y ]) : [];
        for (const [x, y] of oe) ends.add(x + "," + y);
        const seen = new Set;
        for (const [x, y] of posts.sort((a, b) => a[1] - b[1])) {
            const k = x + "," + y;
            if (seen.has(k)) continue;
            seen.add(k);
            if (ends.has(k) && pic.end) {
                const eh = ph * 256 / 225, ew = eh, flipX = P.open === "left";
                ctx.save();
                ctx.translate(x * T, y * T - ph * .62 + ph - eh * 248 / 256);
                if (flipX) ctx.scale(-1, 1);
                ctx.drawImage(pic.end, -ew * 122 / 256, 0, ew, eh);
                ctx.restore();
            } else if (post) ctx.drawImage(post, x * T - pw / 2, y * T - ph * .62, pw, ph);
        }
        const hs = P.house;
        if (pic.house && hs.w) ctx.drawImage(pic.house, hs.x * T - T * .04, hs.y * T - T * .12, hs.w * T + T * .08, hs.h * T + T * .1);
    }
    window.CERBERUS = {
        NUM: NUM,
        pen: pen,
        create: create,
        drawPen: drawPen,
        edgeBlocked: edgeBlocked,
        clamp: clamp,
        crossed: crossed
    };
})();