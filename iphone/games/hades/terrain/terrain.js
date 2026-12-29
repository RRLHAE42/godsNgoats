(function() {
    const B = "blocks";
    const lanes = {
        path: {
            hero: 1,
            herd: 1
        },
        grassland: {
            hero: 1,
            herd: 1
        },
        "forest-floor": {
            hero: 1,
            herd: 1
        },
        "mountain-path": {
            hero: .85,
            herd: .85
        },
        mud: {
            hero: .5,
            herd: .5
        },
        ice: {
            hero: 1.5,
            herd: 1.5
        },
        "frozen-pond": {
            hero: 1,
            herd: 1,
            slide: true
        },
        quicksand: {
            hero: .3,
            herd: .3
        },
        "hardened-lava": {
            hero: 1,
            herd: 1
        },
        "potato-bare": {
            hero: 1,
            herd: 1
        },
        "potato-planted": {
            hero: 1,
            herd: 1
        },
        "potato-sprouting": {
            hero: 1,
            herd: 1
        },
        "potato-grown": {
            hero: .6,
            herd: .6
        },
        "potato-overgrown": {
            hero: .3,
            herd: B
        },
        "water-partial": {
            hero: .5,
            herd: .5
        },
        "water-dry": {
            hero: 1,
            herd: 1
        },
        "water-stagnant": {
            hero: .45,
            herd: .45
        },
        wine: {
            hero: 1.2,
            herd: 1.2,
            slide: .8
        },
        web: {
            hero: .4,
            herd: .4
        }
    };
    const obstacles = {
        wall: "hedges, thorns, rocks, trees, stone walls and the border (K)",
        fence: "herd only: the shepherd hops it, the herd can't (K)",
        pond: "walled water, blocks everyone unless frozen over (K)",
        "water-full": "full flood, blocks everyone (K)",
        lava: "molten or freshly pink lava, blocks everyone (K: pink when it first shows, then hardens)"
    };
    const kit = {
        hedge: {
            letter: "#",
            art: {
                default: "kit/hedge.png",
                winter: [ "kit/hedge-winter-1.png", "kit/hedge-winter-2.png" ],
                dry: "kit/hedge-dry.png",
                marsh: "kit/hedge-marsh.png",
                night: "kit/hedge-night.png",
                forest: "kit/hedge-forest.png"
            },
            byLand: {
                "winter-meadow": "winter",
                marsh: "marsh",
                highland: "dry",
                andes: "dry",
                "deep-forest": "forest",
                "pine-forest": "forest",
                underworld: "night",
                "underworld-stone": "night",
                desert: "dry",
                steppe: "dry"
            }
        },
        obstacle: {
            letter: "X",
            min: 3
        },
        fence: {
            letter: "F",
            min: 1,
            art: {
                default: "kit/fence-v2.png",
                winter: "kit/fence-winter-v2.png"
            },
            along: {
                default: "kit/fence-v2-along.png",
                winter: "kit/fence-winter-v2-along.png"
            },
            v1: {
                default: "kit/fence.png",
                winter: "kit/fence-winter.png"
            }
        },
        shrine: {
            letter: "S",
            min: {
                Easy: 1,
                Medium: 2,
                Hard: 2
            },
            art: {
                default: "kit/shrine.png",
                winter: "kit/shrine-winter.png"
            }
        },
        slow: {
            letters: [ "m", "q", "s" ],
            min: 1
        },
        pen: {
            letter: "P"
        },
        pond: {
            letters: [ "O", "R", "W" ]
        },
        glade: {},
        push: {
            letter: "I",
            art: "kit/push-wall.png",
            share: {
                Easy: .25,
                Medium: .15,
                Hard: .08
            },
            hold: .22,
            slide: .28
        }
    };
    const fenceHero = {
        fence: false
    };
    function rule(kind) {
        return lanes[kind] || lanes.path;
    }
    window.TERRAIN = {
        lanes: lanes,
        obstacles: obstacles,
        kit: kit,
        slip(kind) {
            const r = lanes[kind];
            return !r || !r.slide ? 0 : r.slide === true ? .8 : r.slide;
        },
        pace(kind, who) {
            const r = rule(kind)[who === "hero" ? "hero" : "herd"];
            return r === B ? .3 : r;
        },
        blocks(kind, who) {
            if (kind in obstacles) return !(who === "hero" && kind in fenceHero);
            return rule(kind)[who === "hero" ? "hero" : "herd"] === B;
        },
        lands: {
            meadow: {
                path: [ "meadow-path-1", "meadow-path-2", "meadow-path-3" ],
                mud: "mud"
            },
            "winter-meadow": {
                path: [ "snow-path-1", "snow-path-2", "snow-path-3" ],
                mud: "ice"
            },
            grove: {
                path: [ "grove-path-1", "grove-path-2", "grove-path-3" ],
                mud: "grove-mud"
            },
            underworld: {
                path: [ "ash-floor-v2" ],
                "hardened-lava": "hardened-lava",
                lava: "lava",
                "pink-lava": "pink-lava"
            },
            "deep-forest": {
                path: [ "forest-floor" ],
                mud: "forest-mud"
            },
            "pine-forest": {
                path: [ "pine-floor-v2" ]
            },
            andes: {
                path: [ "potato-bare" ],
                potato: [ "potato-bare", "potato-planted", "potato-sprouting", "potato-grown", "potato-overgrown" ],
                water: [ "water-full", "water-partial", "water-dry" ]
            },
            marsh: {
                path: [ "sand-path" ],
                mud: "mud",
                water: [ "water-full", "water-partial", "water-dry" ],
                stagnant: "water-stagnant",
                still: "water-still",
                quicksand: "quicksand"
            },
            highland: {
                path: [ "mountain-path" ],
                grass: "grassland",
                quicksand: "quicksand"
            },
            desert: {
                path: [ "sand-path" ],
                quicksand: "quicksand"
            },
            steppe: {
                path: [ "grassland" ],
                mud: "mud"
            },
            vineyard: {
                path: [ "vineyard-path-1", "vineyard-path-2" ],
                mud: "mud",
                wine: "wine-puddle"
            }
        },
        art: name => "../terrain/art/" + name + ".png",
        kitArt: file => "../terrain/art/" + file,
        fenceAlong(tileAt, x, y) {
            const b = (dx, dy) => {
                const t = tileAt(x + dx, y + dy);
                return t === "wall" || t === "fence" || t === "pond";
            };
            return b(0, -1) && b(0, 1) && !(b(-1, 0) && b(1, 0));
        },
        drawFence(ctx, across, along, px, py, T, isAlong) {
            const fit = (im, x, y, w, h) => {
                const k = Math.min(w / im.width, h / im.height), dw = im.width * k, dh = im.height * k;
                ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
            };
            if (isAlong && along) {
                fit(along, px + T * .25, py - T * .55, T * .5, T * 1.55);
                return true;
            }
            if (across) {
                fit(across, px - T * .08, py - T * .1, T * 1.16, T * 1.1);
                return true;
            }
            return false;
        },
        hedgeFor(land, pick) {
            const h = kit.hedge.art, k = pick || kit.hedge.byLand[land] || "default";
            return [].concat(h[k] || h.default).map(f => "../terrain/art/" + f);
        }
    };
    window.TERRAIN.pushWalls = function(env) {
        const K = kit.push, W = env.W, H = env.H, N4 = [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ];
        const at = new Map;
        const slides = [];
        let hold = 0, holdI = -1, holdD = null, saidT = -9, clock = 0, pushes = 0, refused = 0, miss = 0, wait = -1, shakeI = -1, shakeT = 0;
        const P = {
            at: at,
            slides: slides,
            get pushes() {
                return pushes;
            },
            get refused() {
                return refused;
            },
            add(i, under) {
                at.set(i, {
                    under: under || "floor"
                });
            },
            has: i => at.has(i) || slides.some(s => s.from === i),
            list: () => [ ...at.keys() ],
            under(i) {
                const b = at.get(i);
                if (b && !slides.some(s => s.to === i)) return b.under;
                const s = slides.find(s => s.from === i);
                return s ? s.under : b ? b.under : "floor";
            },
            remap(fn) {
                for (const b of at.values()) b.under = fn(b.under);
                for (const s of slides) s.under = fn(s.under);
            },
            drop(i) {
                const b = at.get(i);
                at.delete(i);
                return b;
            },
            sync() {
                const g = env.grid();
                for (const i of [ ...at.keys() ]) if (g[i] !== "wall" && !slides.some(s => s.to === i)) at.delete(i);
            },
            state() {
                const homes = new Set(env.homes()), dyn = i => !!(env.maybeOpen && env.maybeOpen(i));
                const views = {
                    now: [ i => homes.has(i) || env.heroPass(i), i => homes.has(i) || env.goatPass(i) ],
                    open: [ i => homes.has(i) || env.heroPass(i) || dyn(i), i => homes.has(i) || env.goatPass(i) || dyn(i) ],
                    shut: [ i => homes.has(i) || env.heroPass(i) && !dyn(i), i => homes.has(i) || env.goatPass(i) && !dyn(i) ]
                };
                const bfs = (starts, pass) => {
                    const seen = new Set(starts), q = [ ...starts ];
                    for (let k = 0; k < q.length; k++) {
                        const c = q[k], x = c % W, y = c / W | 0;
                        for (const [dx, dy] of N4) {
                            const nx = x + dx, ny = y + dy, n = ny * W + nx;
                            if (nx >= 0 && ny >= 0 && nx < W && ny < H && !seen.has(n) && pass(n)) {
                                seen.add(n);
                                q.push(n);
                            }
                        }
                    }
                    return seen;
                };
                const h = env.hero(), hi = (h.y | 0) * W + (h.x | 0), out = {};
                const edge = R => {
                    const F = new Set;
                    for (const c of R) {
                        const x = c % W, y = c / W | 0;
                        for (const [dx, dy] of N4) {
                            const n = (y + dy) * W + x + dx;
                            if (x + dx >= 0 && y + dy >= 0 && x + dx < W && y + dy < H && !R.has(n) && dyn(n)) F.add(n);
                        }
                    }
                    return F;
                };
                for (const v in views) {
                    const R = bfs([ hi ], views[v][0]);
                    out[v] = {
                        R: R,
                        G: bfs([ ...homes ], views[v][1]),
                        F: edge(R)
                    };
                }
                if (env.dynGroup) {
                    const names = new Set;
                    for (let i = 0; i < W * H; i++) {
                        const n = env.dynGroup(i);
                        if (n) names.add(n);
                    }
                    for (const n of names) {
                        const hp = i => homes.has(i) || env.heroPass(i) && !dyn(i) || env.dynGroup(i) === n, gp = i => homes.has(i) || env.goatPass(i) && !dyn(i) || env.dynGroup(i) === n;
                        const R = bfs([ hi ], hp);
                        out["g:" + n] = {
                            R: R,
                            G: bfs([ ...homes ], gp),
                            F: new Set
                        };
                    }
                }
                return {
                    views: out,
                    keys: new Set([ ...env.keys(), ...homes, ...env.goatTiles() ]),
                    goats: env.goatTiles()
                };
            },
            safe(from, to) {
                const g = env.grid(), a = g[from], b = g[to], before = P.state();
                g[from] = (at.get(from) || {}).under || "floor";
                g[to] = "wall";
                const after = P.state();
                g[from] = a;
                g[to] = b;
                for (const v in before.views) {
                    const B = before.views[v], A = after.views[v] || {
                        R: new Set,
                        G: new Set,
                        F: new Set
                    };
                    for (const k of before.keys) if (k !== to && B.R.has(k) && !A.R.has(k)) return false;
                    for (const t of before.goats) if (B.G.has(t) && !A.G.has(t)) return false;
                    for (const t of B.F) if (t !== to && !A.F.has(t) && !A.R.has(t)) return false;
                }
                return true;
            },
            free(to, noBodies) {
                if (to < 0 || to >= W * H || P.has(to) || !env.floorOK(to) || env.keys().includes(to)) return false;
                if (noBodies) return true;
                const x = to % W, y = to / W | 0;
                for (const o of env.bodies()) {
                    if (!o) continue;
                    const r = (o.r || .25) + .02;
                    if (o.x + r > x && o.x - r < x + 1 && o.y + r > y && o.y - r < y + 1) return false;
                }
                return true;
            },
            tryPush(i, dx, dy) {
                if (!at.has(i)) return "blocked";
                if (slides.some(s => s.from === i || s.to === i)) return "busy";
                const x = i % W, y = i / W | 0, tx = x + dx, ty = y + dy, to = ty * W + tx;
                if (tx <= 0 || ty <= 0 || tx >= W - 1 || ty >= H - 1) return "blocked";
                if (!P.free(to)) return P.free(to, true) ? "body" : "blocked";
                if (env.allow && !env.allow(i, to) || !P.safe(i, to)) {
                    refused++;
                    return "refused";
                }
                const g = env.grid(), b = at.get(i);
                at.delete(i);
                at.set(to, {
                    under: g[to]
                });
                g[to] = "wall";
                slides.push({
                    from: i,
                    to: to,
                    t: 0,
                    under: b.under
                });
                pushes++;
                if (env.moved) env.moved(i, to);
                return "moved";
            },
            _dyn: i => !P._ice && !!(env.maybeOpen && env.maybeOpen(i)),
            _fill(starts, pass) {
                const seen = new Uint8Array(W * H), q = [];
                for (const s of starts) if (!seen[s]) {
                    seen[s] = 1;
                    q.push(s);
                }
                while (q.length) {
                    const c = q.pop(), x = c % W;
                    for (const n of [ x ? c - 1 : -1, x < W - 1 ? c + 1 : -1, c - W, c + W ]) if (n >= 0 && n < W * H && !seen[n] && pass(n)) {
                        seen[n] = 1;
                        q.push(n);
                    }
                }
                return seen;
            },
            _put(from, to) {
                const g = env.grid(), b = at.get(from);
                at.delete(from);
                g[from] = b.under;
                at.set(to, {
                    under: g[to],
                    moved: b.moved
                });
                g[to] = "wall";
            },
            _ways(hi, some) {
                const homes = env.homes(), hs = new Set(homes), dyn = P._dyn;
                const w = {
                    R: P._fill([ hi ], i => hs.has(i) || env.heroPass(i) && !dyn(i))
                };
                if (some && !some(w)) return null;
                w.G = P._fill(homes, i => hs.has(i) || env.goatPass(i) && !dyn(i));
                w.L = env.link ? env.link() : true;
                return w;
            },
            _plan0(hi) {
                const g = env.grid(), ws = [ ...at ];
                for (const [i, b] of ws) g[i] = b.under;
                const base = P._ways(hi);
                for (const [i] of ws) g[i] = "wall";
                return {
                    base: base,
                    keys: [ ...new Set([ ...env.keys(), ...env.homes() ]) ],
                    goats: env.goatTiles()
                };
            },
            _good(hi, C) {
                const w = P._ways(hi, w => C.keys.every(k => !C.base.R[k] || w.R[k]) && C.goats.every(t => !C.base.R[t] || w.R[t]));
                return !!w && C.goats.every(t => !C.base.G[t] || w.G[t]) && (!C.base.L || w.L);
            },
            _spots(i, dx, dy, hi, busy) {
                const d = dy * W + dx, s = dx ? W : 1, y = hi / W | 0, x = hi % W, side = env.lean && env.lean(dx, dy) < 0 ? [ -s, s ] : [ s, -s ];
                return [ {
                    to: i + d
                }, {
                    to: i + side[0]
                }, {
                    to: i + side[1]
                }, {
                    to: hi,
                    hop: true
                } ].filter(o => {
                    const tx = o.to % W, ty = o.to / W | 0;
                    return tx > 0 && ty > 0 && tx < W - 1 && ty < H - 1 && !at.has(o.to) && env.floorOK(o.to) && !busy(o.to, o.hop);
                });
            },
            rescue(hi, C) {
                const w0 = P._good(hi, C);
                if (w0) return [];
                const goats = new Set(C.goats), keys = new Set(env.keys()), busy = (t, hop) => keys.has(t) || goats.has(t) && !hop;
                const last = P._last, order = [ ...at.keys() ].filter(w => !env.icy || at.get(w).moved || w === last || P._any && !P.stuck(w)).sort((a, b) => (b === last) - (a === last));
                for (const w of order) {
                    const seen = new Set, q = [ {
                        pos: w,
                        hi: hi,
                        path: []
                    } ];
                    let tries = 0;
                    for (let k = 0; k < q.length && tries < 160; k++) {
                        const n = q[k];
                        if (n.pos !== w) P._put(w, n.pos);
                        const hs = P._hs || (P._hs = new Set(env.homes())), R = P._fill([ n.hi ], i => hs.has(i) || env.heroPass(i) && !P._dyn(i)), next = [];
                        let found = null, id = n.pos + ":";
                        const faces = N4.filter(([dx, dy]) => {
                            const f = n.pos - dx - dy * W;
                            return R[f] && f >= 0;
                        });
                        id += faces.map(f => f.join()).join("|");
                        if (!seen.has(id)) {
                            seen.add(id);
                            for (const [dx, dy] of faces) {
                                const f = n.pos - dx - dy * W;
                                if (at.has(f) || !env.heroPass(f)) continue;
                                const o = P._spots(n.pos, dx, dy, f, busy)[0];
                                if (!o) continue;
                                tries++;
                                const nh = o.hop ? n.pos : f;
                                P._put(n.pos, o.to);
                                if (P._good(nh, C)) found = [ ...n.path, {
                                    wall: n.pos,
                                    from: f,
                                    d: [ dx, dy ]
                                } ];
                                P._put(o.to, n.pos);
                                if (found) break;
                                next.push({
                                    pos: o.to,
                                    hi: nh,
                                    path: [ ...n.path, {
                                        wall: n.pos,
                                        from: f,
                                        d: [ dx, dy ]
                                    } ]
                                });
                            }
                        }
                        if (n.pos !== w) P._put(n.pos, w);
                        if (found) return found;
                        q.push(...next);
                    }
                }
                return null;
            },
            stuck: i => !!(env.icy && env.icy() && at.has(i) && !at.get(i).moved),
            plan() {
                P._any = true;
                P._last = null;
                try {
                    const r = P._plan();
                    if (r || !(env.icy && env.icy())) return r;
                    P._ice = true;
                    return P._plan();
                } finally {
                    P._any = P._ice = false;
                }
            },
            _plan() {
                const h = env.hero(), hi = (h.y | 0) * W + (h.x | 0);
                if (slides.length) return null;
                const C = P._plan0(hi), r = P.rescue(hi, C);
                if (r) return r;
                const R = P._ways(hi).R, keys = new Set(env.keys()), gs = new Set(C.goats);
                for (const w of [ ...at.keys() ]) if (!P.stuck(w)) for (const [ex, ey] of N4) {
                    const f = w - ex - ey * W;
                    if (!R[f] || at.has(f) || !env.heroPass(f)) continue;
                    const o = P._spots(w, ex, ey, f, (t, hop) => keys.has(t) || gs.has(t) && !hop)[0];
                    if (!o) continue;
                    P._put(w, o.to);
                    const q = P.rescue(o.hop ? w : f, C);
                    P._put(o.to, w);
                    if (q) return [ {
                        wall: w,
                        from: f,
                        d: [ ex, ey ]
                    }, ...q ];
                }
                return null;
            },
            tryBump(i, dx, dy) {
                if (slides.length) return "busy";
                if (P.stuck(i)) return "frozen";
                const h = env.hero(), hi = (h.y | 0) * W + (h.x | 0), keys = new Set(env.keys());
                let body = false;
                const spots = P._spots(i, dx, dy, hi, (t, hop) => {
                    if (keys.has(t)) return true;
                    if (hop) return !(env.canClear ? env.canClear(t, dx, dy) : true);
                    if (!P.free(t)) {
                        body = body || P.free(t, true);
                        return true;
                    }
                    return false;
                });
                const C = spots.length && P._plan0(hi), was = !!at.get(i).moved;
                P._last = null;
                at.get(i).moved = true;
                const again = (w, nh) => {
                    const R = P._ways(nh).R, gs = new Set(C.goats);
                    for (const [ex, ey] of N4) {
                        const f = w - ex - ey * W;
                        if (!R[f] || at.has(f) || !env.heroPass(f)) continue;
                        const o = P._spots(w, ex, ey, f, (t, hop) => keys.has(t) || gs.has(t) && !hop)[0];
                        if (!o) continue;
                        P._put(w, o.to);
                        const ok = !!P.rescue(o.hop ? w : f, C);
                        P._put(o.to, w);
                        if (ok) return true;
                    }
                    return false;
                };
                const go = o => {
                    const g = env.grid(), b = at.get(i);
                    if (o.hop && env.clear) env.clear(o.to, dx, dy);
                    at.delete(i);
                    at.set(o.to, {
                        under: g[o.to],
                        moved: true
                    });
                    g[o.to] = "wall";
                    slides.push({
                        from: i,
                        to: o.to,
                        t: 0,
                        under: b.under
                    });
                    pushes++;
                    P.how[o.hop ? "hop" : o.to === i + dy * W + dx ? "on" : "side"]++;
                    if (o.hop && env.hop) env.hop(i % W + .5, (i / W | 0) + .5);
                    if (env.moved) env.moved(i, o.to);
                    return "moved";
                };
                if (C && !P._good(hi, C)) {
                    let best = null;
                    for (const o of spots) {
                        P._put(i, o.to);
                        P._last = o.to;
                        const r = P.rescue(o.hop ? i : hi, C);
                        P._put(o.to, i);
                        if (r && (!best || r.length < best.n)) best = {
                            o: o,
                            n: r.length
                        };
                        if (best && !best.n) break;
                    }
                    if (best) return go(best.o);
                }
                for (const deep of [ false, true ]) for (const o of spots) {
                    const nh = o.hop ? i : hi;
                    P._put(i, o.to);
                    P._last = o.to;
                    const ok = deep ? again(o.to, nh) : !!P.rescue(nh, C);
                    P._put(o.to, i);
                    if (ok) return go(o);
                }
                if (C) {
                    at.get(i).moved = was;
                    if (!P.plan()) {
                        at.get(i).moved = true;
                        const room = nh => P._ways(nh).R.reduce((a, b) => a + b, 0), r0 = room(hi);
                        for (const o of spots) {
                            const nh = o.hop ? i : hi;
                            P._put(i, o.to);
                            const ok = room(nh) > r0;
                            P._put(o.to, i);
                            if (ok) return go(o);
                        }
                    }
                }
                at.get(i).moved = was;
                P.how.stuck++;
                if (spots.length) {
                    refused++;
                    return "refused";
                }
                return body ? "body" : "blocked";
            },
            how: {
                on: 0,
                side: 0,
                hop: 0,
                stuck: 0
            },
            settle() {
                while (slides.length) {
                    const s = slides.shift(), g = env.grid();
                    if (!s.open && g[s.from] === "wall" && !at.has(s.from)) g[s.from] = s.under;
                }
            },
            step(dt) {
                clock += dt;
                shakeT = Math.max(0, shakeT - dt);
                for (const s of slides) s.t += dt / K.slide;
                for (const s of slides) if (s.t >= .7 && !s.open) {
                    s.open = true;
                    const g = env.grid();
                    if (g[s.from] === "wall" && !at.has(s.from)) g[s.from] = s.under;
                }
                while (slides.length && slides[0].t >= 1) slides.shift();
            },
            press(dt, ix, iy) {
                const h = env.hero(), r = env.heroR || .26, ax = Math.abs(ix), ay = Math.abs(iy);
                let dx = 0, dy = 0;
                if (ax >= .2 && ax >= ay * 1.7) dx = Math.sign(ix); else if (ay >= .2 && ay >= ax * 1.7) dy = Math.sign(iy);
                const hx = Math.floor(h.x), hy = Math.floor(h.y), i = (hy + dy) * W + hx + dx;
                const gap = dx > 0 ? hx + 1 - (h.x + r) : dx < 0 ? h.x - r - hx : dy > 0 ? hy + 1 - (h.y + r) : h.y - r - hy;
                const touch = (dx || dy) && at.has(i) && gap <= .1;
                if (!touch) {
                    miss += dt;
                    if (miss > .15 || !dx && !dy && miss > .05) {
                        hold = 0;
                        holdI = -1;
                        holdD = null;
                        wait = -1;
                    }
                    return;
                }
                miss = 0;
                if (holdI !== i || !holdD || holdD[0] !== dx || holdD[1] !== dy) {
                    holdI = i;
                    hold = 0;
                    holdD = [ dx, dy ];
                    wait = -1;
                }
                if (wait === i) return;
                if ((dx ? Math.abs(iy) : Math.abs(ix)) < .25) {
                    const k = Math.min(1, 12 * dt);
                    if (dx) {
                        h.y += (hy + .5 - h.y) * k;
                        h.vy *= 1 - k;
                    } else {
                        h.x += (hx + .5 - h.x) * k;
                        h.vx *= 1 - k;
                    }
                }
                hold += dt;
                if (hold < K.hold) return;
                const res = env.bump ? P.tryBump(i, dx, dy) : P.tryPush(i, dx, dy);
                if (res === "moved") {
                    hold = 0;
                    holdI = -1;
                    if (env.pop) env.pop(h.x + dx * .6, h.y + dy * .6, "push!");
                    return;
                }
                if (res === "busy") {
                    hold = K.hold * .5;
                    return;
                }
                if (res === "frozen" && env.ice) env.ice(i);
                if (res === "body") {
                    hold = K.hold * .4;
                } else {
                    wait = i;
                    shakeI = i;
                    shakeT = .35;
                }
                if (clock - saidT > 2.5) {
                    saidT = clock;
                    if (env.say) env.say(res === "frozen" ? "This wall is frozen until summer." : res === "refused" ? "This wall won't slide that way: it would shut off a goat or the pen." : res === "body" ? "Something is in the way on the other side. Wait for it to move." : "This wall won't slide: something is on the other side.");
                }
            },
            draw(ctx, T, img) {
                const lean = holdI >= 0 && hold > 0 && wait !== holdI ? Math.min(1, hold / K.hold) * .06 : 0;
                const pick = typeof img === "function" ? img : null;
                const one = (x, y, i) => {
                    if (pick) {
                        const im = pick(i);
                        if (im) {
                            ctx.fillStyle = "rgba(0,0,0,.2)";
                            ctx.fillRect(x * T + T * .05, y * T + T * .5, T * .93, T * .52);
                            ctx.drawImage(im, x * T, y * T, T, T);
                            return;
                        }
                    }
                    ctx.fillStyle = "rgba(0,0,0,.22)";
                    ctx.fillRect(x * T + T * .06, y * T + T * .12, T * .92, T * .9);
                    if (!pick && img && img.ok !== false && img.width) ctx.drawImage(img, x * T - T * .02, y * T - T * .02, T * 1.04, T * 1.04); else {
                        ctx.fillStyle = "#ffd75e";
                        ctx.strokeStyle = "#0b0805";
                        ctx.lineWidth = Math.max(2, T / 14);
                        ctx.fillRect(x * T + T * .08, y * T + T * .08, T * .84, T * .84);
                        ctx.strokeRect(x * T + T * .08, y * T + T * .08, T * .84, T * .84);
                    }
                };
                const moving = new Set(slides.map(s => s.to));
                for (const i of at.keys()) if (!moving.has(i)) {
                    let x = i % W, y = i / W | 0;
                    if (i === holdI && holdD) {
                        x += holdD[0] * lean;
                        y += holdD[1] * lean;
                    }
                    if (i === shakeI && shakeT > 0 && holdD) {
                        const w = Math.sin(shakeT * 55) * .05 * (shakeT / .35);
                        x += holdD[1] * w;
                        y += holdD[0] * w;
                    }
                    if (P.nudge && i === P.nudge.i) {
                        x += P.nudge.d[0] * P.nudge.k * .12;
                        y += P.nudge.d[1] * P.nudge.k * .12;
                    }
                    one(x, y, i);
                }
                for (const s of slides) {
                    const e = 1 - Math.pow(1 - Math.min(1, s.t), 2), fx = s.from % W, fy = s.from / W | 0, tx = s.to % W, ty = s.to / W | 0;
                    one(fx + (tx - fx) * e, fy + (ty - fy) * e, s.to);
                }
            },
            miniColor: "#ffd75e"
        };
        return P;
    };
    const STEER = window.TERRAIN.steer = {
        MARBLE: {
            gravity: 7,
            damp: 1.5,
            drag: 1.2,
            dead: .06,
            iceGrip: .4,
            iceDamp: .2
        },
        DRONE: {
            dead: .15,
            walkAt: .85,
            response: 10,
            iceResponse: 2.5
        },
        TVTILT: {
            full: 12,
            jolt: 25
        },
        tv() {
            try {
                return localStorage.getItem("gngTV") === "1";
            } catch (_) {
                return !!STEER._tv;
            }
        },
        setTV(on) {
            STEER._tv = !!on;
            try {
                if (on) localStorage.setItem("gngTV", "1"); else localStorage.removeItem("gngTV");
            } catch (_) {}
            try {
                window.dispatchEvent(new Event("gngtv"));
            } catch (_) {}
        },
        mode() {
            return STEER.tv() ? "drone" : "marble";
        },
        how: () => STEER.tv() ? "Tilt phone to steer, like flying a drone. Hold it sideways, tipped toward you a little, and tilt gently: a small tilt is full speed. Hold still to stop. Too fast scares your herd." : "Tilt phone to steer. The shepherd rolls like a marble: tilt gently, and hold the phone level to slow down. Too fast scares your herd.",
        on: () => STEER.tv() ? "Tilt is on, in TV mode: tilt gently to fly (a small tilt is full speed), hold the phone the way you started to stop." : "Tilt is on: the shepherd rolls like a marble. Hold the phone the way you started to slow down and stop.",
        tilt(b, g, rot, T) {
            const now = Date.now(), J = STEER.TVTILT;
            if (STEER._held || now < STEER._quiet) {
                STEER._last = {
                    b: b,
                    g: g
                };
                return [ 0, 0 ];
            }
            const wrap = d => (d % 360 + 540) % 360 - 180;
            if (STEER._last && Math.hypot(wrap(b - STEER._last.b), wrap(g - STEER._last.g)) > J.jolt && !STEER._jolted) {
                STEER._jolted = true;
                return STEER._out || [ 0, 0 ];
            }
            STEER._jolted = false;
            STEER._last = {
                b: b,
                g: g
            };
            if (!STEER._base) STEER._base = {
                b: b,
                g: g
            };
            let db = wrap(b - STEER._base.b), dg = wrap(g - STEER._base.g);
            const ang = screen.orientation && screen.orientation.angle || window.orientation || 0;
            if (ang === 90) [db, dg] = [ -dg, db ]; else if (ang === -90 || ang === 270) [db, dg] = [ dg, -db ];
            if (rot) [db, dg] = [ -dg, db ];
            let out;
            if (STEER.tv()) {
                const m = Math.hypot(dg, db), k = m > J.full ? J.full / m : 1;
                out = [ dg * k / J.full, db * k / J.full ];
            } else {
                const f = v => {
                    const a = Math.abs(v) < T.tiltDead ? 0 : v - Math.sign(v) * T.tiltDead;
                    return Math.max(-1, Math.min(1, a / T.tiltMax));
                };
                out = [ f(dg), f(db) ];
            }
            STEER._out = out;
            return out;
        },
        zero() {
            STEER._base = null;
            STEER._last = null;
            STEER._out = null;
        },
        hush(ms) {
            STEER._quiet = Math.max(STEER._quiet || 0, Date.now() + (ms || 350));
        },
        held: () => !!STEER._held,
        calm(fn) {
            let w = innerWidth, h = innerHeight, t = 0;
            return e => {
                clearTimeout(t);
                const land = innerWidth > innerHeight, same = land === w > h && innerWidth === w;
                if (!e || !e.isTrusted || !same || !STEER.playing()) {
                    w = innerWidth;
                    h = innerHeight;
                    fn();
                    return;
                }
                if (innerHeight === h) return;
                if (STEER.tv() && innerHeight > h) return;
                t = setTimeout(() => {
                    w = innerWidth;
                    h = innerHeight;
                    fn();
                }, 300);
            };
        },
        playing() {
            const c = document.body && document.body.classList;
            return !!c && c.contains("phone") && !c.contains("paged") && !c.contains("navopen");
        },
        move(h, ix, iy, dt, o) {
            const ice = Math.max(0, Math.min(1, o.ice || 0)), m = Math.hypot(ix, iy);
            if (STEER.mode() === "drone") {
                const D = STEER.DRONE, s = m <= D.dead ? 0 : Math.min(1, (m - D.dead) / (1 - D.dead));
                const want = s <= D.walkAt ? s / D.walkAt * o.walk : o.walk + (s - D.walkAt) / (1 - D.walkAt) * (o.run - o.walk);
                const tx = m ? ix / m * want : 0, ty = m ? iy / m * want : 0, k = Math.min(1, (D.response + (D.iceResponse - D.response) * ice) * dt);
                h.vx += (tx - h.vx) * k;
                h.vy += (ty - h.vy) * k;
            } else {
                const M = STEER.MARBLE, s = m <= M.dead ? 0 : Math.min(1, (m - M.dead) / (1 - M.dead)), grip = 1 - (1 - M.iceGrip) * ice;
                const ax = m ? ix / m * s : 0, ay = m ? iy / m * s : 0, pace = o.pace == null ? 1 : o.pace;
                h.vx += ax * M.gravity * grip * pace * dt;
                h.vy += ay * M.gravity * grip * pace * dt;
                const f = Math.max(0, 1 - M.damp * (1 - (1 - M.iceDamp) * ice) * dt);
                h.vx *= f;
                h.vy *= f;
                if (!s) {
                    const v = Math.hypot(h.vx, h.vy), d = M.drag * (1 - .8 * ice) * dt;
                    if (v <= d) h.vx = h.vy = 0; else {
                        h.vx *= (v - d) / v;
                        h.vy *= (v - d) / v;
                    }
                }
            }
            let v = Math.hypot(h.vx, h.vy);
            if (v > o.run) {
                h.vx *= o.run / v;
                h.vy *= o.run / v;
                v = o.run;
            }
            return v;
        }
    };
    window.addEventListener("levelresume", () => STEER.zero());
    try {
        const st = document.createElement("style");
        st.textContent = "body.phone #msg{line-height:1.3}";
        document.head.append(st);
    } catch (_) {}
    const coarse = () => {
        try {
            return matchMedia("(pointer: coarse)").matches;
        } catch (_) {
            return false;
        }
    };
    let wasLand = innerWidth > innerHeight, back = 0, note = null, menuPaused = false;
    const css = () => {
        const st = document.createElement("style");
        st.textContent = `\n.gngturn{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;background:rgba(11,8,5,.72)}\n.gngturn[hidden]{display:none}\n.gngturn div{max-width:340px;padding:18px 20px;border:3px solid #0b0805;border-radius:18px;background:#fbf6e6;color:#1d1b18;text-align:center;font:600 16px/1.4 Inter,system-ui,sans-serif}\n.gngturn b{display:block;font-size:22px;line-height:1.25;margin-bottom:6px}\n.gngturn button{min-height:44px;margin-top:12px;padding:4px 18px;border:2px solid #0b0805;border-radius:999px;background:#f2c230;color:#1d1b18;font:700 15px/1.2 Inter,system-ui,sans-serif}\n.gngturn button:focus-visible{outline:3px solid #2c5424;outline-offset:2px}`;
        document.head.append(st);
    };
    const make = () => {
        if (note) return note;
        css();
        note = document.createElement("div");
        note.className = "gngturn";
        note.hidden = true;
        note.setAttribute("role", "status");
        const box = document.createElement("div"), b = document.createElement("b"), p = document.createElement("span"), k = document.createElement("button");
        b.textContent = "Turn your phone back sideways";
        p.textContent = "The maze waits for you. Tilt gently: a small tilt is full speed.";
        k.type = "button";
        k.textContent = "Keep playing upright";
        k.addEventListener("click", () => release(true));
        note.addEventListener("pointerdown", e => e.stopPropagation());
        box.append(b, p, k);
        note.append(box);
        document.body.append(note);
        return note;
    };
    function hold() {
        STEER._held = true;
        menuPaused = !!window.levelPaused;
        window.levelPaused = true;
        make().hidden = false;
    }
    function release(upright) {
        clearTimeout(back);
        back = 0;
        if (!STEER._held) return;
        STEER._held = false;
        window.levelPaused = menuPaused;
        if (note) note.hidden = true;
        STEER.zero();
        STEER.hush(250);
        wasLand = innerWidth > innerHeight;
        window.dispatchEvent(new Event("resize"));
        if (upright) wasLand = false;
    }
    function turned() {
        const land = innerWidth > innerHeight;
        if (land !== wasLand) STEER.hush(400);
        if (STEER._held) {
            clearTimeout(back);
            back = 0;
            if (land) back = setTimeout(() => {
                if (innerWidth > innerHeight) release(false);
            }, 600);
            return;
        }
        if (wasLand && !land && STEER.tv() && coarse() && STEER.playing() && document.getElementById("stage")) hold();
        wasLand = land;
    }
    window.addEventListener("resize", e => {
        if (e.isTrusted) turned();
    });
    window.addEventListener("orientationchange", turned);
    try {
        if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener("change", turned);
    } catch (_) {}
    window.addEventListener("gngtv", () => {
        if (!STEER.tv() && STEER._held) release(true);
    });
})();