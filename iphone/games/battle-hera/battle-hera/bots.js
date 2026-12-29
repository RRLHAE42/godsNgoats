(root => {
    const DIRS = [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ], hyp = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    function go(B, p, to, pass, M) {
        const D = B.flood(to.x, to.y, pass), i = (p.y | 0) * B.W + (p.x | 0);
        if (hyp(p, to) < .9 && D[i] <= 1) return [ to.x - p.x, to.y - p.y ];
        if (D[i] < 0) return null;
        let best = null, top = D[i];
        for (const [a, b] of DIRS) {
            const n = i + b * B.W + a;
            if (D[n] >= 0 && D[n] < top) {
                top = D[n];
                best = [ a, b ];
            }
        }
        if (!best) return [ to.x - p.x, to.y - p.y ];
        const tx = (p.x | 0) + best[0] + .5, ty = (p.y | 0) + best[1] + .5;
        return best[0] ? [ tx - p.x, (ty - p.y) * 2 ] : [ (tx - p.x) * 2, ty - p.y ];
    }
    const near = (B, p, list, pass) => {
        const D = B.flood(p.x, p.y, pass);
        let best = null, d = 1e9;
        for (const o of list) {
            const v = D[(o.y | 0) * B.W + (o.x | 0)];
            if (v >= 0 && v < d) {
                d = v;
                best = o;
            }
        }
        return best && {
            o: best,
            d: d
        };
    };
    function bot(i, skill = 1, R = Math.random) {
        const M = {
            until: 0,
            out: {
                x: 0,
                y: 0,
                act: false
            }
        };
        return B => {
            const p = B.players[i], foe = B.players[1 - i], mind = (k, o) => {
                p.mind = {
                    k: k,
                    o: o
                };
            };
            if (B.t < M.until) return M.out;
            M.until = B.t + (.1 + R() * .12) / skill;
            const pass = B.pass(p), free = B.goats.filter(g => [ "idle", "lured", "faint", "bolt", "herded" ].includes(g.st));
            let v = null, act = false;
            if (p.role === "shepherd") {
                const herd = B.herdOf(p), solo = B.roles.filter(r => r === "shepherd").length === 1, goatPass = (x, y) => pass(x, y) && ![ "fence", "ring" ].includes(B.at(x, y));
                const doors = B.pens.map((b, s) => ({
                    s: s,
                    x: b.x + (s ? .5 : 1.5),
                    y: b.y + .5
                })).filter(d => solo || d.s === i);
                const open = free.length + (solo ? 0 : B.herdOf(foe).length);
                if (herd.length && (herd.length >= B.T.herd || !open || B.left < 14 || !p.bag && !free.some(g => g.won === i) || M.home)) {
                    M.home = true;
                    const spots = doors.slice();
                    if (!B.shrineT) spots.push({
                        x: B.W / 2 + (i ? .5 : -.5),
                        y: 2.5
                    });
                    const D = B.flood(p.x, p.y, goatPass);
                    const cost = d => {
                        const n = D[(d.y | 0) * B.W + (d.x | 0)];
                        return n < 0 ? 999 : n + (foe.role !== "shepherd" && hyp(foe, d) < 3 ? 8 : 0);
                    };
                    spots.sort((a, b) => cost(a) - cost(b));
                    const kept = spots.find(d => M.spot && d.x === M.spot.x);
                    M.spot = kept && cost(kept) < cost(spots[0]) + 5 ? kept : spots[0];
                    v = go(B, p, M.spot, goatPass);
                    mind("home", M.spot);
                } else {
                    M.home = false;
                    const want = p.bag || p.crown ? free.concat(solo ? [] : B.herdOf(foe)) : free.filter(g => g.won === i);
                    const a = near(B, p, want, pass), c = p.bag < 4 && near(B, p, B.carrots.filter(c => !c.t), pass);
                    const g = B.gift && near(B, p, [ B.gift ], pass);
                    let t = g && (g.d < 7 || B.gift.kind === "cake" && B.score[1 - i] > 2) ? g : a && (!c || a.d <= c.d + 2 || p.bag > 2) ? a : c || a;
                    if (t && M.t && M.t !== t.o && B.t < M.tUntil) {
                        const k = near(B, p, [ M.t ].filter(o => want.includes(o) || o.t === 0 && B.carrots.includes(o)), pass);
                        if (k && k.d < t.d + 4) t = k;
                    }
                    if (t && M.t !== t.o) {
                        M.t = t.o;
                        M.tUntil = B.t + 4;
                    }
                    if (t) {
                        mind(t.o === B.gift ? "gift" : B.carrots.includes(t.o) ? "carrot" : "goat", t.o);
                        v = go(B, p, t.o, herd.length ? goatPass : pass) || go(B, p, t.o, pass);
                        act = !herd.length && t.d > 4;
                    }
                }
                if (!herd.length) M.home = false;
                const gold = foe.role === "hera" && B.goats.filter(g => g.st === "gold");
                if (gold && gold.length && !herd.length && (p.power || p.jug)) {
                    const all = (x, y) => true, t = p.jug ? near(B, p, gold, pass) : near(B, p, B.springs.map(q => ({
                        x: q.x + (q.x < B.W / 2 ? 1.5 : -1.5),
                        y: q.y - .5
                    })), pass);
                    if (t && t.d < 14) {
                        mind(p.jug ? "gold" : "spring", p.jug ? t.o : B.springs);
                        v = go(B, p, t.o, pass) || v;
                        act = t.d > 4;
                    }
                }
            } else if (p.role === "hera") {
                const prey = B.goats.filter(g => [ "idle", "faint", "bolt", "follow", "exit" ].includes(g.st));
                let t = near(B, p, prey, pass);
                if (t && M.t !== t.o && prey.includes(M.t)) {
                    const k = near(B, p, [ M.t ], pass);
                    if (k && k.d < t.d + 2) t = k;
                }
                if (t) {
                    M.t = t.o;
                    mind("goat", t.o);
                    v = go(B, p, t.o, pass);
                }
                act = !!p.power && (foe.role !== "shepherd" ? R() < .02 : B.goats.filter(g => g.st === "in").length >= 2 || B.herdOf(foe).length > 1 && hyp(foe, p) < 3);
            } else if (p.role === "siren") {
                const prey = B.goats.filter(g => [ "idle", "lured", "faint", "bolt", "follow" ].includes(g.st) && !B.safeRing(g));
                let t = near(B, p, prey, pass);
                if (t && M.t !== t.o && prey.includes(M.t)) {
                    const k = near(B, p, [ M.t ], pass);
                    if (k && k.d < t.d + 2) t = k;
                }
                if (t) M.t = t.o;
                const g = B.gift && near(B, p, [ B.gift ], pass);
                const singable = prey.filter(o => [ "idle", "follow", "lured" ].includes(o.st) && hyp(o, p) < 2.7).length;
                if (g && g.d < 6) {
                    mind("gift", g.o);
                    v = go(B, p, g.o, pass);
                } else if (t) {
                    mind("goat", t.o);
                    v = go(B, p, t.o, pass);
                    act = singable > 0 && t.o.st !== "faint" && (p.full > 0 || singable > 1 || t.d > 1);
                }
            } else {
                const prey = B.goats.filter(g => [ "idle", "follow", "lured", "herded", "faint" ].includes(g.st));
                let t = near(B, p, prey, pass);
                if (t && M.t !== t.o && prey.includes(M.t)) {
                    const k = near(B, p, [ M.t ], pass);
                    if (k && k.d < t.d + 1.5) t = k;
                }
                if (t) M.t = t.o;
                const c = B.gift && near(B, p, [ B.gift ], pass);
                if (c && foe.role === "hound" && c.d < 8) {
                    mind("gift", c.o);
                    v = go(B, p, c.o, pass);
                } else if (t) {
                    mind("goat", t.o);
                    v = go(B, p, t.o, pass);
                } else if (!B.last) {
                    const d = B.pens[i].door;
                    if (hyp(p, {
                        x: d.x + .5,
                        y: d.y + .5
                    }) > 2) {
                        mind("guard", d);
                        v = go(B, p, {
                            x: d.x + (i ? -.5 : 1.5),
                            y: d.y + .5
                        }, pass);
                    }
                }
                act = p.howlT <= 0 && B.goats.some(g => [ "idle", "follow" ].includes(g.st) && hyp(g, p) < 2.8);
            }
            const d = v ? Math.hypot(...v) : 0;
            return M.out = d > .04 ? {
                x: v[0] / d,
                y: v[1] / d,
                act: act
            } : {
                x: 0,
                y: 0,
                act: act
            };
        };
    }
    const LEVELS = {
        easy: {
            pace: .7,
            think: .75,
            react: 1.6,
            look: 7
        },
        medium: {
            pace: .84,
            think: .4,
            react: .7,
            look: 12
        },
        hard: {
            pace: 1,
            think: .12,
            react: .15,
            look: 0
        }
    };
    function cpu(i, level = "easy", R = Math.random) {
        const L = LEVELS[level], inner = bot(i, 1, R);
        let was = null, kind = "", stop = 0, want = 0, look = L.look ? L.look * (.7 + R() * .6) : 1e9;
        return B => {
            const o = inner(B), p = B.players[i], m = p.mind;
            if (B.state !== "play") {
                stop = B.t + L.think;
                return o;
            }
            const id = m && (m.k === "goat" || m.k === "gold" ? m.o : m.k === "spring" ? "spring" : m.o.x + "," + m.o.y);
            if (m && (m.k !== kind || id !== was && (m.k !== "goat" || [ "in", "eaten", "gold", "herded", "follow" ].includes(was.st)))) {
                kind = m.k;
                was = id;
                stop = B.t + L.think * (.7 + R() * .6);
            }
            if (B.t > look) {
                look = B.t + L.look * (.7 + R() * .6);
                stop = B.t + .8;
            }
            want = o.act ? want || B.t : 0;
            const act = !!want && B.t - want >= L.react && !(level === "easy" && p.role === "shepherd"), k = B.t < stop ? 0 : L.pace;
            return {
                x: o.x * k,
                y: o.y * k,
                act: act
            };
        };
    }
    root.BOTS = {
        bot: bot,
        cpu: cpu,
        LEVELS: LEVELS,
        go: go,
        near: near
    };
})(typeof window === "object" ? window : globalThis);