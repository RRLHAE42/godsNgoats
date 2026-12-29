(root => {
    const TUNE = {
        walk: 2.9,
        run: 4.5,
        accel: 15,
        heroR: .26,
        goatR: .2,
        mud: .55,
        ice: 1.25,
        hop: .6,
        herd: 3,
        gap: .7,
        pick: .72,
        bag: 4,
        bagStart: 1,
        regrow: 9,
        rushFear: 42,
        calm: 24,
        steal: 1.3,
        siren: {
            speed: 2.75,
            sing: 1.25,
            hear: 2.9,
            scare: 1.35,
            eat: .62,
            chomp: 1,
            full: 4.2,
            slow: .8
        },
        hound: {
            speed: 3.2,
            chase: 1.6,
            guard: 1.6,
            howl: 3.2,
            howlEvery: 6,
            sleep: 6,
            leak: 1
        },
        hera: {
            speed: 2.75,
            touch: .62,
            again: 3.2,
            rage: 3.4,
            out: 2,
            splash: 1.2
        },
        lured: 2.3,
        bolt: 3.5,
        boltFor: 1,
        faint: 2.4,
        brave: 3,
        graceSong: 1.6,
        shock: 2.6,
        gift: {
            first: 12,
            every: 16,
            last: 6,
            stare: 4,
            loud: 6
        },
        shrineRest: 20,
        last: 25
    };
    const DIRS = [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ];
    const rnd = seed => {
        let s = seed >>> 0 || 1;
        return () => {
            s += 1831565813;
            let t = s;
            t = Math.imul(t ^ t >>> 15, t | 1);
            t ^= t + Math.imul(t ^ t >>> 7, t | 61);
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    };
    const hyp = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    function make(god, roles, seed = 1) {
        const T = {
            ...TUNE,
            ...god.tune || {}
        }, R = rnd(seed), W = god.map[0].length * 2, H = god.map.length;
        const rows = god.map.map(r => r + [ ...r ].reverse().join(""));
        const K = {
            "#": "wall",
            ".": "floor",
            m: "mud",
            F: "fence",
            O: "pond",
            S: "shrine",
            P: "pen",
            G: "gate",
            f: "ring"
        };
        Object.assign(K, god.kinds || {});
        const sym = [], grid = [];
        for (const r of rows) for (const c of r) {
            sym.push(c);
            grid.push(K[c] || "floor");
        }
        const stop = k => k === "wall" || k === "vase" || k === "crate";
        const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? "wall" : grid[(y | 0) * W + (x | 0)];
        const penOf = x => x < W / 2 ? 0 : 1;
        let py = 99;
        grid.forEach((k, i) => {
            if (k === "pen") py = Math.min(py, i / W | 0);
        });
        const px = grid.indexOf("pen") % W, pens = [ {
            x: px,
            y: py,
            w: 2,
            h: 2,
            door: {
                x: px + 2,
                y: py
            }
        }, {
            x: W - px - 2,
            y: py,
            w: 2,
            h: 2,
            door: {
                x: W - px - 3,
                y: py
            }
        } ];
        const duel = roles.join("-"), shepherds = roles.filter(r => r === "shepherd").length;
        const B = {
            W: W,
            H: H,
            grid: grid,
            sym: sym,
            at: at,
            pens: pens,
            roles: roles,
            god: god,
            T: T,
            t: 0,
            state: "count",
            count: 3,
            left: god.time,
            season: "summer",
            seasonT: god.summer,
            goats: [],
            events: [],
            score: [ 0, 0 ],
            carrots: [],
            gift: null,
            giftT: T.gift.first,
            shrineT: 0,
            per: null,
            made: 0,
            sent: 0,
            last: false,
            winner: null,
            tiles: {
                penOf: penOf
            }
        };
        const ev = (k, o = {}) => B.events.push({
            k: k,
            ...o
        });
        const both = l => l.flatMap(([x, y]) => [ [ x, y ], [ W - 1 - x, y ] ]);
        const hounds = roles.includes("hound"), mayPen = B.mayPen = (p, side) => p.role === "shepherd" && (shepherds === 1 && !hounds || side === p.i) || p.role === "hound" && side === p.i;
        const isIce = () => B.season === "winter";
        const heroBlocks = p => (x, y) => {
            const k = at(x, y);
            if (stop(k)) return true;
            if (k === "pond") return !isIce();
            if (p.role === "shepherd") return (k === "gate" || k === "pen" || k === "ring") && !mayPen(p, penOf(x));
            return k === "fence" || k === "shrine" || (k === "gate" || k === "pen" || k === "ring") && !(p.role === "hound" && penOf(x) === p.i);
        };
        const goatBlocks = g => (x, y) => {
            const k = at(x, y);
            return (g.st === "bolt" ? k === "wall" : stop(k)) || k === "fence" || k === "ring" || k === "pond" && !isIce() || (k === "gate" || k === "pen") && g.door !== penOf(x);
        };
        const open = (x, y) => {
            const k = at(x, y);
            return !(stop(k) || k === "fence" || k === "ring" || k === "gate" || k === "pen" || k === "shrine" || k === "pond" && !isIce());
        };
        function moveAxis(o, ax, d, r, blocks) {
            const a0 = Math.floor(o.x - r), a1 = Math.floor(o.x + r), b0 = Math.floor(o.y - r), b1 = Math.floor(o.y + r);
            o[ax] += d;
            const x0 = Math.floor(o.x - r), x1 = Math.floor(o.x + r), y0 = Math.floor(o.y - r), y1 = Math.floor(o.y + r);
            for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
                if (!blocks(x, y) || x >= a0 && x <= a1 && y >= b0 && y <= b1) continue;
                if (ax === "x") o.x = d > 0 ? x - r - 1e-4 : x + 1 + r + 1e-4; else o.y = d > 0 ? y - r - 1e-4 : y + 1 + r + 1e-4;
                return true;
            }
            return false;
        }
        function flood(sx, sy, pass, most = 99) {
            const D = new Int16Array(W * H).fill(-1);
            const q = [ (sy | 0) * W + (sx | 0) ];
            D[q[0]] = 0;
            for (let h = 0; h < q.length; h++) {
                const i = q[h], x = i % W, y = i / W | 0;
                if (D[i] >= most) continue;
                for (const [a, b] of DIRS) {
                    const n = (y + b) * W + x + a;
                    if (x + a >= 0 && x + a < W && y + b >= 0 && y + b < H && D[n] < 0 && pass(x + a, y + b)) {
                        D[n] = D[i] + 1;
                        q.push(n);
                    }
                }
            }
            return D;
        }
        B.flood = flood;
        B.open = open;
        B.pass = p => {
            const b = heroBlocks(p);
            return (x, y) => !b(x, y);
        };
        const newGoat = (x, y, o = {}) => {
            const g = {
                id: B.goats.length,
                x: x,
                y: y,
                st: "idle",
                t: 0,
                fear: 0,
                won: -1,
                of: -1,
                face: x < W / 2 ? 1 : -1,
                brave: 0,
                deaf: 0,
                held: 0,
                nx: -1,
                ny: -1,
                wait: R() * 2,
                door: -1,
                ...o
            };
            B.goats.push(g);
            return g;
        };
        for (const [x, y] of both(god.goats)) newGoat(x + .5, y + .5);
        for (const [x, y] of both(god.carrots)) B.carrots.push({
            x: x + .5,
            y: y + .5,
            t: 0
        });
        B.players = roles.map((role, i) => {
            const d = pens[i].door, x = i ? d.x - 1 : d.x + 1;
            return {
                i: i,
                role: role,
                x: x + .5,
                y: d.y + .5,
                sx: x + .5,
                sy: d.y + .5,
                vx: 0,
                vy: 0,
                face: i ? -1 : 1,
                walk: 0,
                lift: 0,
                trail: [],
                bag: role === "shepherd" ? T.bagStart : 0,
                crown: 0,
                stare: 0,
                loud: 0,
                chomp: 0,
                full: 0,
                power: 0,
                jug: 0,
                rage: 0,
                sing: false,
                sleep: 0,
                howl: 0,
                howlT: 0,
                told: false
            };
        });
        if (god.persephone) B.per = {
            ...god.persephone,
            x: W / 2,
            y: god.persephone.y + .5,
            dir: R() < .5 ? 1 : -1,
            gone: false,
            wait: god.persephone.every,
            scene: null
        };
        const herdOf = p => B.goats.filter(g => g.st === "follow" && g.of === p.i).sort((a, b) => a.rank - b.rank);
        B.herdOf = herdOf;
        const out = g => g.st === "in" || g.st === "eaten" || g.st === "gold";
        B.loose = () => B.goats.filter(g => !out(g)).length;
        const drop = (g, st = "idle") => {
            g.st = st;
            g.of = -1;
            g.nx = -1;
            g.wait = .6;
        };
        const faint = (g, s) => {
            drop(g, "faint");
            g.t = g.tMax = s;
            g.fear = 0;
            ev("faint", {
                x: g.x,
                y: g.y
            });
        };
        function join(g, p, free) {
            if (!free) {
                p.bag--;
                ev("spend", {
                    x: g.x,
                    y: g.y,
                    p: p.i
                });
            }
            if (g.st === "follow" && g.of !== p.i) ev("steal", {
                x: g.x,
                y: g.y,
                p: p.i
            });
            g.won = p.i;
            g.st = "follow";
            g.of = p.i;
            g.rank = ++B.sent;
            g.held = T.steal;
            g.deaf = T.graceSong;
            g.fear = 0;
            g.t = 0;
            ev("join", {
                x: g.x,
                y: g.y,
                p: p.i
            });
        }
        const spots = [ [ .5, .55 ], [ 1.5, .55 ], [ .5, 1.45 ], [ 1.5, 1.45 ], [ 1, 1 ], [ 1, .35 ], [ 1, 1.75 ], [ .25, 1 ], [ 1.75, 1 ] ];
        const kennel = [ [ 1.6, .5 ], [ 1.6, 1.35 ], [ 1.05, 1.75 ], [ .4, 1.75 ], [ 1.1, .95 ], [ 1.7, .9 ], [ .7, 1.45 ], [ 1.35, 1.75 ], [ .1, 1.45 ], [ 1.35, .55 ], [ 1.3, 1.2 ], [ .75, 1.85 ] ];
        function home(g, side, p) {
            const b = pens[side], dog = p.role === "hound", list = dog ? kennel : spots;
            g.st = "in";
            g.pen = side;
            g.slot = [ 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15 ].find(q => !B.goats.some(o => o !== g && o.st === "in" && o.pen === side && o.slot === q)) ?? 0;
            const s = list[g.slot % list.length];
            g.of = -1;
            g.by = p.i;
            g.tx = b.x + (side ? 2 - s[0] : s[0]);
            g.ty = b.y + s[1];
            g.t = 0;
            g.hopT = .5;
            g.door = side;
            B.score[p.i]++;
            ev("home", {
                x: g.x,
                y: g.y,
                p: p.i
            });
        }
        const safeRing = g => B.per && !B.per.gone && !B.per.scene && hyp(g, B.per) < B.per.radius;
        B.safeRing = safeRing;
        function eat(g, p) {
            g.st = "eaten";
            g.t = 0;
            g.of = -1;
            p.chomp = T.siren.chomp;
            p.full = T.siren.full;
            p.vx = p.vy = 0;
            B.score[p.i]++;
            ev("eat", {
                x: g.x,
                y: g.y,
                p: p.i
            });
        }
        function toward(g, tx, ty, speed, dt) {
            const dx = tx - g.x, dy = ty - g.y, d = Math.hypot(dx, dy);
            if (d < .001) return 0;
            const k = Math.min(1, speed * dt / d), b = goatBlocks(g);
            if (Math.abs(dx) > .02) g.face = Math.sign(dx);
            moveAxis(g, "x", dx * k, T.goatR, b);
            moveAxis(g, "y", dy * k, T.goatR, b);
            g.moving = .12;
            return d;
        }
        const ground = o => {
            const k = at(o.x, o.y);
            return k === "mud" ? isIce() ? T.ice : T.mud : k === "pond" ? T.ice : 1;
        };
        function stroll(g, speed, dt, score) {
            const cx = g.x | 0, cy = g.y | 0;
            if (g.nx < 0 || Math.abs(g.nx + .5 - g.x) + Math.abs(g.ny + .5 - g.y) < .08 || Math.abs(g.nx - cx) + Math.abs(g.ny - cy) > 1) {
                const b = goatBlocks(g);
                let best = null, top = score(cx, cy);
                for (const [a, c] of DIRS) if (!b(cx + a, cy + c)) {
                    const s = score(cx + a, cy + c);
                    if (s > top) {
                        top = s;
                        best = [ cx + a, cy + c ];
                    }
                }
                if (!best) {
                    g.nx = cx;
                    g.ny = cy;
                    toward(g, cx + .5, cy + .5, speed, dt);
                    return false;
                }
                [g.nx, g.ny] = best;
            }
            toward(g, g.nx + .5, g.ny + .5, speed * ground(g), dt);
            return true;
        }
        function stepHero(p, inp, dt) {
            let {x: x = 0, y: y = 0, act: act = false} = inp || {};
            const m = Math.hypot(x, y);
            if (m > 1) {
                x /= m;
                y /= m;
            }
            for (const k of [ "crown", "stare", "loud", "chomp", "full", "sleep", "howl", "howlT", "rage" ]) p[k] = Math.max(0, p[k] - dt);
            const stuck = p.chomp > 0 || p.stare > 0 || p.sleep > 0;
            if (stuck) {
                x = y = 0;
                act = false;
            }
            let v = T.walk;
            p.sing = false;
            p.running = false;
            if (p.role === "shepherd") {
                p.running = act && m > .2;
                v = p.running ? T.run : T.walk;
            } else if (p.role === "siren") {
                p.sing = act && p.full <= 0;
                v = p.sing ? T.siren.sing : T.siren.speed * (p.full > 0 ? T.siren.slow : 1);
            } else v = p.role === "hera" ? T.hera.speed : T.hound.speed;
            const k = at(p.x, p.y);
            v *= ground(p);
            if (k === "fence" || k === "ring") v *= T.hop;
            let ax = x * v, ay = y * v;
            const b = heroBlocks(p), cx = Math.floor(p.x) + .5, cy = Math.floor(p.y) + .5;
            if (Math.abs(x) > Math.abs(y) * 1.2) {
                const s = Math.sign(x);
                if (b(Math.floor(p.x + s * .5), Math.floor(p.y)) ? 0 : b(Math.floor(p.x + s * .6), Math.floor(p.y - T.heroR - .02)) || b(Math.floor(p.x + s * .6), Math.floor(p.y + T.heroR + .02))) ay += (cy - p.y) * 9;
            } else if (Math.abs(y) > Math.abs(x) * 1.2) {
                const s = Math.sign(y);
                if (b(Math.floor(p.x), Math.floor(p.y + s * .5)) ? 0 : b(Math.floor(p.x - T.heroR - .02), Math.floor(p.y + s * .6)) || b(Math.floor(p.x + T.heroR + .02), Math.floor(p.y + s * .6))) ax += (cx - p.x) * 9;
            }
            const f = Math.min(1, T.accel * dt * (k === "pond" ? .25 : 1));
            p.vx += (ax - p.vx) * f;
            p.vy += (ay - p.vy) * f;
            if (stuck) p.vx = p.vy = 0;
            if (moveAxis(p, "x", p.vx * dt, T.heroR, b)) p.vx = 0;
            if (moveAxis(p, "y", p.vy * dt, T.heroR, b)) p.vy = 0;
            const sp = Math.hypot(p.vx, p.vy);
            if (sp > .25) {
                p.walk += dt * (sp / T.walk);
                if (Math.abs(p.vx) > .15) p.face = Math.sign(p.vx);
            } else p.walk = 0;
            const over = [ "fence", "ring" ].includes(at(p.x, p.y));
            if (over && !p.over && p.role === "shepherd") {
                ev("hop", {
                    x: p.x,
                    y: p.y,
                    p: p.i
                });
            }
            p.over = over;
            p.lift += ((over ? 1 : 0) - p.lift) * Math.min(1, dt * 14);
            const tr = p.trail, l = tr[tr.length - 1];
            if (!l || Math.hypot(l.x - p.x, l.y - p.y) > .05) {
                tr.push({
                    x: p.x,
                    y: p.y
                });
                if (tr.length > 160) tr.shift();
            }
            if (p.role === "shepherd") stepShepherd(p, dt); else if (p.role === "siren") stepSiren(p); else if (p.role === "hera") stepHera(p, act); else stepHound(p, act);
            if (B.gift && hyp(p, B.gift) < .75) takeGift(p);
        }
        function back(p, d) {
            const tr = p.trail;
            let acc = 0;
            for (let i = tr.length - 1; i > 0; i--) {
                const a = tr[i], b = tr[i - 1], s = Math.hypot(a.x - b.x, a.y - b.y);
                if (acc + s >= d) {
                    const k = (d - acc) / s;
                    return {
                        x: a.x + (b.x - a.x) * k,
                        y: a.y + (b.y - a.y) * k
                    };
                }
                acc += s;
            }
            return tr[0] || p;
        }
        function stepShepherd(p, dt) {
            if (springs.length) stepJug(p);
            for (const c of B.carrots) if (!c.t && p.bag < T.bag && hyp(c, p) < .6) {
                c.t = T.regrow;
                p.bag++;
                ev("carrot", {
                    x: c.x,
                    y: c.y,
                    p: p.i
                });
            }
            let herd = herdOf(p);
            const here = at(p.x, p.y), side = penOf(p.x);
            if ((here === "pen" || here === "gate") && mayPen(p, side)) for (const g of herd) if (hyp(g, p) < 3.4) {
                g.st = "homing";
                g.door = side;
                g.nx = -1;
            }
            if (here === "shrine" && !B.shrineT && herd.length) {
                B.shrineT = T.shrineRest;
                ev("shrine", {
                    x: W / 2,
                    y: p.y,
                    p: p.i
                });
                for (const g of herd) home(g, p.i, p);
                herd = [];
            }
            if (herd.length < T.herd) {
                const free = p.crown > 0, near = B.goats.filter(g => [ "idle", "lured", "faint", "bolt", "follow" ].includes(g.st) && !(g.st === "follow" && (g.of === p.i || g.held > 0)) && hyp(g, p) < T.pick && !(g.st === "faint" && g.won !== p.i && false)).sort((a, b) => hyp(a, p) - hyp(b, p))[0];
                if (near && near.st !== "faint") {
                    const mine = near.won === p.i && near.st !== "follow";
                    if (mine || free || p.bag > 0) {
                        if (at(near.x, near.y) !== "shrine") join(near, p, mine || free);
                    } else if (!(p.askT > B.t)) {
                        p.askT = B.t + 2.5;
                        ev("need", {
                            x: near.x,
                            y: near.y,
                            p: p.i
                        });
                    }
                }
            }
        }
        const springs = [];
        sym.forEach((c, i) => {
            const x = i % W, y = i / W | 0;
            if (c === "W" && sym[i + 1] === "W" && (y + 1) * W + x < sym.length && sym[(y + 1) * W + x] === "W" && !springs.some(q => Math.abs(q.x - x - 1) < 1 && Math.abs(q.y - y - 1) < 1)) springs.push({
                x: x + 1,
                y: y + 1
            });
        });
        B.springs = springs;
        B.broken = [];
        const scare = (g, from) => {
            g.door = -1;
            drop(g, "bolt");
            g.src = {
                x: from.x,
                y: from.y
            };
            g.t = T.boltFor;
            ev("bolt", {
                x: g.x,
                y: g.y
            });
        };
        function smash(x, y) {
            const i = y * W + x, k = grid[i];
            grid[i] = "floor";
            B.broken.push({
                x: x,
                y: y,
                k: k,
                t: B.t
            });
            ev("smash", {
                x: x + .5,
                y: y + .5,
                what: k
            });
        }
        function stepHera(p, act) {
            const S = T.hera;
            if (p.stare > 0) return;
            if (p.full <= 0) {
                const g = B.goats.filter(g => [ "idle", "faint", "bolt", "follow", "exit" ].includes(g.st) && g.held <= 0 && hyp(g, p) < S.touch && at(g.x, g.y) !== "shrine" && at(g.x, g.y) !== "gate").sort((a, b) => hyp(a, p) - hyp(b, p))[0];
                if (g) {
                    g.st = "gold";
                    g.t = 0;
                    g.of = g.won = -1;
                    g.by = p.i;
                    g.door = -1;
                    p.full = S.again;
                    p.chomp = .3;
                    B.score[p.i]++;
                    ev("gild", {
                        x: g.x,
                        y: g.y,
                        p: p.i
                    });
                }
            }
            if (act && p.power) {
                p.power = 0;
                p.rage = 1.6;
                ev("rage", {
                    x: p.x,
                    y: p.y,
                    p: p.i
                });
                const D = flood(p.x, p.y, open, 7);
                for (const g of B.goats) if ([ "idle", "follow", "homing" ].includes(g.st) && hyp(g, p) < S.rage && D[(g.y | 0) * W + (g.x | 0)] >= 0) scare(g, p);
                const f = B.players[1 - p.i];
                if (f.role === "shepherd") {
                    const inside = B.goats.filter(g => g.st === "in"), side = [ 0, 1 ].sort((a, b) => inside.filter(g => g.pen === b).length - inside.filter(g => g.pen === a).length)[0];
                    inside.filter(g => g.pen === side).slice(-S.out).forEach(g => {
                        g.st = "exit";
                        g.door = side;
                        g.held = 1.2;
                        B.score[f.i]--;
                        ev("free", {
                            x: g.x,
                            y: g.y
                        });
                    });
                }
            }
        }
        function stepJug(p) {
            if (p.power && springs.some(q => hyp(q, p) < 1.85)) {
                p.power = 0;
                p.jug = 1;
                ev("fill", {
                    x: p.x,
                    y: p.y,
                    p: p.i
                });
            }
            if (!p.jug) return;
            const hit = B.goats.filter(g => g.st === "gold" && hyp(g, p) < T.pick + .1);
            if (!hit.length) return;
            p.jug = 0;
            ev("splash", {
                x: hit[0].x,
                y: hit[0].y,
                p: p.i
            });
            for (const g of B.goats) if (g.st === "gold" && hyp(g, hit[0]) < T.hera.splash) {
                B.score[g.by]--;
                drop(g);
                g.won = p.i;
                g.held = 1.5;
                g.wet = 1;
                if (herdOf(p).length < T.herd) join(g, p, true);
                g.held = 1.5;
            }
        }
        function stepPeacock(dt) {
            const o = B.peacock;
            if (!o) return;
            o.cry = Math.max(0, o.cry - dt);
            o.t -= dt;
            if (o.t > 0) return;
            o.t = god.peacock.every;
            o.cry = 1.3;
            ev("scream", {
                x: o.x,
                y: o.y
            });
            const g = B.goats.filter(g => [ "idle", "follow" ].includes(g.st) && hyp(g, o) < god.peacock.reach).sort((a, b) => hyp(a, o) - hyp(b, o))[0];
            if (g) scare(g, o);
        }
        function stepSiren(p) {
            const S = T.siren;
            if (p.chomp > 0 || p.stare > 0) return;
            if (p.full <= 0) {
                const g = B.goats.filter(g => [ "idle", "lured", "faint", "bolt", "follow" ].includes(g.st) && hyp(g, p) < S.eat && !safeRing(g) && at(g.x, g.y) !== "shrine").sort((a, b) => hyp(a, p) - hyp(b, p))[0];
                if (g) return eat(g, p);
            }
            const hear = p.loud > 0 ? S.hear * 1.6 : S.hear, D = flood(p.x, p.y, (x, y) => open(x, y), 7);
            p.D = D;
            for (const g of B.goats) {
                const d = hyp(g, p), n = D[(g.y | 0) * W + (g.x | 0)];
                if (n < 0 || safeRing(g)) continue;
                if (p.sing) {
                    if (d < hear && n <= Math.ceil(hear) + 1 && g.deaf <= 0 && [ "idle", "follow" ].includes(g.st)) {
                        drop(g, "lured");
                        g.to = p.i;
                        g.t = 0;
                        ev("lure", {
                            x: g.x,
                            y: g.y
                        });
                    }
                } else if (d < S.scare && n <= 2 && g.brave <= 0) {
                    if (g.st === "idle") {
                        g.st = "bolt";
                        g.t = T.boltFor;
                        g.nx = -1;
                        g.from = p.i;
                        g.src = null;
                        ev("bolt", {
                            x: g.x,
                            y: g.y
                        });
                    }
                }
            }
        }
        function stepHound(p, act) {
            const S = T.hound;
            if (p.sleep > 0) {
                p.leak -= 1 / 60;
                if (p.leak <= 0) {
                    p.leak = S.leak;
                    const g = B.goats.filter(g => g.st === "in" && g.pen === p.i).pop();
                    if (g) {
                        g.st = "exit";
                        g.door = p.i;
                        g.won = shepherds ? 1 - p.i : -1;
                        g.held = 1;
                        g.tell = 1;
                        B.score[p.i]--;
                        ev("free", {
                            x: g.x,
                            y: g.y
                        });
                    }
                }
                p.was = true;
                return;
            }
            if (p.was) {
                p.was = false;
                ev("wake", {
                    x: p.x,
                    y: p.y
                });
            }
            const D = p.D = flood(p.x, p.y, (x, y) => open(x, y), 7);
            if (act && p.howlT <= 0) {
                p.howlT = S.howlEvery;
                p.howl = .8;
                ev("howl", {
                    x: p.x,
                    y: p.y,
                    p: p.i
                });
            }
            const reach = p.howl > 0 ? S.howl : S.chase;
            for (const g of B.goats) {
                const n = D[(g.y | 0) * W + (g.x | 0)];
                if (n < 0 || n > Math.ceil(reach) || hyp(g, p) > reach || safeRing(g)) continue;
                if ([ "idle", "lured" ].includes(g.st) && g.held <= 0 || g.st === "follow" && g.held <= 0 && p.howl > 0 || g.st === "herded" && g.from !== p.i && hyp(g, p) < hyp(g, B.players[g.from]) - .3) {
                    drop(g, "herded");
                    g.from = p.i;
                    g.t = 1.1;
                    g.door = p.i;
                } else if (g.st === "herded" && g.from === p.i) g.t = 1.1;
            }
        }
        function takeGift(p) {
            const G = T.gift, o = B.players[1 - p.i], g = B.gift;
            B.gift = null;
            B.giftT = G.every;
            let what = "";
            if (g.kind === "crown") {
                p.crown = G.last;
                what = "crown";
            } else if (g.kind === "cake") {
                const d = o.role === "hound" ? o : p;
                d.sleep = T.hound.sleep;
                d.leak = .5;
                what = "cake";
                ev("sleep", {
                    x: d.x,
                    y: d.y
                });
            } else if (o.role !== "shepherd") {
                o.stare = G.stare;
                what = "stare";
            } else {
                p.loud = G.loud;
                what = "loud";
            }
            ev("gift", {
                x: g.x,
                y: g.y,
                p: p.i,
                what: what
            });
        }
        function stepGoat(g, dt) {
            g.brave = Math.max(0, g.brave - dt);
            g.deaf = Math.max(0, g.deaf - dt);
            g.held = Math.max(0, g.held - dt);
            g.moving = Math.max(0, (g.moving || 0) - dt);
            if (g.st === "in") {
                g.hopT = Math.max(0, g.hopT - dt);
                const d = Math.hypot(g.tx - g.x, g.ty - g.y);
                if (d > .03) {
                    const k = Math.min(1, Math.max(3, d * 5) * dt / d);
                    g.x += (g.tx - g.x) * k;
                    g.y += (g.ty - g.y) * k;
                }
                return;
            }
            if (g.st === "eaten" || g.st === "gold") {
                g.t += dt;
                return;
            }
            if (g.st === "faint") {
                g.t -= dt;
                if (g.t <= 0) {
                    drop(g);
                    g.brave = T.brave;
                }
                return;
            }
            if (g.st === "exit") {
                const b = pens[g.door], d = b.door, tx = g.door ? d.x - .5 : d.x + 1.5, ty = d.y + .5;
                if (Math.abs(g.y - ty) > .1 && at(g.x, g.y) === "pen") toward(g, g.x, ty, 2, dt); else if (toward(g, tx, ty, 2, dt) < .1) {
                    g.door = -1;
                    drop(g);
                }
                return;
            }
            if (g.st === "follow") {
                const p = B.players[g.of], herd = herdOf(p), n = herd.indexOf(g), to = back(p, T.gap * (n + 1)), d = hyp(g, to);
                if ([ "fence", "ring" ].includes(at(to.x, to.y))) {
                    drop(g);
                    if (!p.told || B.t - p.told > 4) {
                        p.told = B.t;
                        ev("fence", {
                            x: g.x,
                            y: g.y,
                            p: p.i
                        });
                    }
                    return;
                }
                if (hyp(g, p) > 3.4) {
                    drop(g);
                    ev("lost", {
                        x: g.x,
                        y: g.y,
                        p: p.i
                    });
                    return;
                }
                if (d > .04) toward(g, to.x, to.y, Math.min(6.2, .4 + d * 9), dt);
                g.fear = Math.max(0, Math.min(100, g.fear + (p.running && p.crown <= 0 ? T.rushFear : -T.calm) * dt));
                for (const m of B.players) if (m.role === "siren" && !m.sing && !m.stare && hyp(m, g) < T.siren.scare && !safeRing(g)) g.fear += T.siren.fear * dt;
                if (g.fear >= 100) faint(g, T.faint);
                return;
            }
            if (g.st === "homing") {
                const b = pens[g.door], d = b.door, inX = g.door ? d.x + 1 : d.x;
                if (at(g.x, g.y) === "pen") {
                    home(g, g.door, B.players.find(p => mayPen(p, g.door)) || B.players[g.won]);
                    return;
                }
                const D = g.D || (g.D = flood(d.x, d.y, (x, y) => !goatBlocks(g)(x, y)));
                const cx = g.x | 0, cy = g.y | 0;
                if (cx === d.x && cy === d.y) {
                    if (Math.abs(g.y - d.y - .5) > .12 && Math.abs(g.x - d.x - .5) > .3) toward(g, g.x, d.y + .5, 4, dt); else toward(g, g.door ? inX + .5 : inX - .5, d.y + .5, 4, dt);
                } else stroll(g, 4, dt, (x, y) => {
                    const v = D[y * W + x];
                    return v < 0 ? -99 : -v;
                });
                return;
            }
            if (g.st === "lured") {
                const p = B.players[g.to];
                g.t += dt;
                if (!p.sing || p.stare > 0 || hyp(g, p) > T.siren.hear * 2.2 || g.deaf > 0 || safeRing(g)) {
                    drop(g);
                    g.brave = 1;
                    return;
                }
                const D = p.D || flood(p.x, p.y, open, 7);
                if (hyp(g, p) < .9) toward(g, p.x, p.y, hyp(g, p) > .4 ? T.lured : 0, dt); else stroll(g, T.lured, dt, (x, y) => {
                    const v = D[y * W + x];
                    return v < 0 ? -99 : -v;
                });
                return;
            }
            if (g.st === "bolt") {
                g.t -= dt;
                const s = g.src || B.players[g.from], D = flood(s.x, s.y, open, 12);
                stroll(g, T.bolt, dt, (x, y) => {
                    const v = D[y * W + x];
                    return v < 0 ? [ "vase", "crate" ].includes(at(x, y)) ? 50 : -1 : v;
                });
                if ([ "vase", "crate" ].includes(at(g.x, g.y))) {
                    smash(g.x | 0, g.y | 0);
                    g.src = null;
                    faint(g, T.faint);
                    g.brave = T.faint + T.brave;
                    return;
                }
                if (g.t <= 0) {
                    faint(g, T.faint);
                    g.brave = T.faint + T.brave;
                }
                return;
            }
            if (g.st === "herded") {
                g.t -= dt;
                if (at(g.x, g.y) === "pen") return home(g, g.from, B.players[g.from]);
                const b = pens[g.from], d = b.door;
                if (g.t <= 0) {
                    g.door = -1;
                    drop(g);
                    return;
                }
                const D = B.penD[g.from], cx = g.x | 0, cy = g.y | 0;
                if (cx === d.x && cy === d.y) toward(g, g.from ? d.x + 1.5 : d.x - .5, d.y + .5, 3.6, dt); else stroll(g, 3.6, dt, (x, y) => {
                    const v = D[y * W + x];
                    return v < 0 ? -99 : -v;
                });
                return;
            }
            g.wait -= dt;
            if (g.wait <= 0) {
                if (g.nx < 0 || g.wait < -2.2) {
                    const o = DIRS.map(([a, c]) => [ (g.x | 0) + a, (g.y | 0) + c ]).filter(([x, y]) => open(x, y));
                    if (o.length) [g.nx, g.ny] = o[R() * o.length | 0];
                    g.wait = -.01;
                }
                if (g.nx >= 0 && toward(g, g.nx + .5, g.ny + .5, .8, dt) < .08) {
                    g.nx = -1;
                    g.wait = 1.4 + R() * 2.4;
                }
            }
        }
        function stepPer(dt) {
            const o = B.per;
            if (!o) return;
            if (o.scene) {
                o.scene.t += dt;
                if (o.scene.t > (o.scene.k === "leave" ? 2.2 : 1.4)) {
                    o.gone = o.scene.k === "leave";
                    o.scene = null;
                }
                return;
            }
            if (o.gone) return;
            o.x += o.dir * o.speed * dt;
            if (o.x > W / 2 + o.range) o.dir = -1; else if (o.x < W / 2 - o.range) o.dir = 1;
            o.poseT = Math.max(0, (o.poseT || 0) - dt);
            const guest = B.goats.find(g => [ "idle", "follow", "lured" ].includes(g.st) && safeRing(g));
            if (guest && B.made < o.max && !B.last) {
                o.wait -= dt;
                if (o.wait <= 0) {
                    o.wait = o.every;
                    B.made++;
                    o.poseT = 1.1;
                    const s = DIRS.map(([a, c]) => [ (o.x | 0) + a, (o.y | 0) + c ]).filter(([x, y]) => open(x, y));
                    const [x, y] = s[R() * s.length | 0] || [ o.x | 0, o.y | 0 ];
                    newGoat(x + .5, y + .5, {
                        brave: 1.5,
                        wait: 1
                    });
                    ev("born", {
                        x: x + .5,
                        y: y + .5
                    });
                }
            }
        }
        function flip() {
            const winter = B.season === "summer";
            B.season = winter ? "winter" : "summer";
            B.seasonT = winter ? god.winter : god.summer;
            ev(winter ? "winter" : "thaw");
            if (B.per) {
                B.per.scene = {
                    k: winter ? "leave" : "back",
                    t: 0
                };
                B.per.gone = false;
            }
            if (winter) {
                for (const g of B.goats) if ([ "idle", "follow", "lured", "bolt", "herded" ].includes(g.st) && at(g.x, g.y) !== "shrine") {
                    g.door = -1;
                    faint(g, T.shock);
                }
            } else for (const o of [ ...B.players, ...B.goats.filter(g => !out(g)) ]) if ([ [ 0, 0 ], [ .27, 0 ], [ -.27, 0 ], [ 0, .27 ], [ 0, -.27 ] ].some(([a, b]) => at(o.x + a, o.y + b) === "pond")) {
                let best = null;
                for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (open(x, y)) {
                    const d = Math.hypot(x + .5 - o.x, y + .5 - o.y);
                    if (!best || d < best.d) best = {
                        x: x + .5,
                        y: y + .5,
                        d: d
                    };
                }
                o.x = best.x;
                o.y = best.y;
                o.nx = -1;
                if (o.trail) o.trail = [];
            }
        }
        B.penD = [ 0, 1 ].map(i => flood(pens[i].door.x, pens[i].door.y, (x, y) => open(x, y)));
        function finish() {
            if (B.score[0] === B.score[1] && !B.last) {
                B.last = true;
                B.left = T.last;
                ev("last");
                B.gift = null;
                for (const g of B.goats) if (!out(g)) {
                    g.st = "eaten";
                    g.t = 9;
                }
                const s = god.lastGoat;
                newGoat(W / 2, s + .5, {
                    wait: 99,
                    last: true
                });
                B.players.forEach(p => Object.assign(p, {
                    x: p.sx,
                    y: p.sy,
                    vx: 0,
                    vy: 0,
                    trail: [],
                    bag: p.role === "shepherd" ? Math.max(1, p.bag) : 0,
                    chomp: 0,
                    full: 0,
                    stare: 0,
                    sleep: 0,
                    power: 0,
                    jug: 0,
                    rage: 0
                }));
                B.state = "count";
                B.count = 2;
                return;
            }
            B.state = "over";
            B.winner = B.score[0] === B.score[1] ? -1 : B.score[0] > B.score[1] ? 0 : 1;
            ev("over");
        }
        B.step = (dt, inputs) => {
            B.t += dt;
            if (B.state === "count") {
                const c = Math.ceil(B.count);
                B.count -= dt;
                if (B.count <= 0) {
                    B.state = "play";
                    ev("go");
                } else if (Math.ceil(B.count) !== c) ev("tick");
                return;
            }
            if (B.state !== "play") {
                for (const g of B.goats) if (g.st === "in" || g.st === "eaten") stepGoat(g, dt);
                return;
            }
            B.left -= dt;
            if (god.winter) {
                B.seasonT -= dt;
                if (B.seasonT <= 0 && B.left > 3) flip();
            }
            if (god.visit && B.per) {
                B.visitT -= dt;
                if (B.visitT <= 0 && !B.last) {
                    const here = !B.per.gone;
                    B.per.scene = {
                        k: here ? "leave" : "back",
                        t: 0
                    };
                    if (!here) {
                        B.per.gone = false;
                        ev("arrive", {
                            x: B.per.x,
                            y: B.per.y
                        });
                    }
                    B.visitT = here ? god.visit.away : god.visit.stay;
                }
            }
            for (const c of B.carrots) if (c.t > 0) c.t = Math.max(0, c.t - dt);
            B.shrineT = Math.max(0, B.shrineT - dt);
            if (!B.gift && !B.last && (shepherds === 2 || !roles.includes("hera"))) {
                B.giftT -= dt;
                if (!shepherds && hounds && B.giftT > 3 && !B.loose()) B.giftT = 3;
                if (B.giftT <= 0) B.gift = {
                    x: W / 2,
                    y: god.giftRow + .5,
                    kind: shepherds === 2 ? "crown" : god.gift || "narcissus"
                };
            }
            const one = R() < .5 ? 0 : 1;
            for (const i of [ one, 1 - one ]) stepHero(B.players[i], inputs[i], dt);
            stepPer(dt);
            stepPeacock(dt);
            if (god.power && roles.includes(god.monster) && !B.last) {
                B.powerT -= dt;
                if (B.powerT <= 0) {
                    B.powerT = god.power.every;
                    for (const p of B.players) p.power = 1;
                    ev("power");
                }
            }
            for (const g of B.goats.slice()) stepGoat(g, dt);
            if (!shepherds && !B.last && god.more && B.more < god.more.times) {
                B.moreT -= dt;
                if (B.moreT <= 0) {
                    B.more++;
                    B.moreT = god.more.every;
                    pens.forEach((b, i) => newGoat(b.x + (i ? .5 : 1.5), b.y + .5, {
                        st: "exit",
                        door: i,
                        brave: 3
                    }));
                    if (god.more.mid) newGoat(W / 2, god.giftRow + .5, {
                        brave: 2
                    });
                    ev("more");
                }
            }
            if (B.last && B.goats.some(g => g.last && out(g))) return finish();
            if (B.left <= 0) {
                B.left = 0;
                return finish();
            }
            const duelers = shepherds === 1 && roles.includes("hera");
            if (!B.loose() && !(!shepherds && god.more && B.more < god.more.times) && !B.last && !hounds && !duelers) finish();
        };
        B.visitT = god.visit ? god.visit.first : 0;
        if (god.visit && B.per) B.per.gone = true;
        B.powerT = god.power ? god.power.first : 0;
        B.peacock = god.peacock ? {
            x: W / 2,
            y: god.peacock.y + .5,
            t: god.peacock.first,
            cry: 0
        } : null;
        B.more = 0;
        B.moreT = god.more ? god.more.first : 0;
        B.duel = duel;
        return B;
    }
    TUNE.siren.fear = 55;
    root.BATTLE = {
        make: make,
        TUNE: TUNE
    };
})(typeof window === "object" ? window : globalThis);