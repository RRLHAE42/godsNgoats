(() => {
    const U = 128;
    class P {
        constructor(name, px = 128) {
            this.name = name;
            const c = this.c = document.createElement("canvas");
            c.width = c.height = px;
            this.x = c.getContext("2d");
            this.x.scale(px / U, px / U);
        }
        wrap(f) {
            const x = this.x;
            x.save();
            f(x);
            x.restore();
            return this;
        }
        fill(p, col) {
            return this.wrap(x => {
                x.fillStyle = col;
                x.fill(p);
            });
        }
        ink(p, fill, lw = 3, ink = "#2b2118") {
            return this.wrap(x => {
                x.lineJoin = x.lineCap = "round";
                if (fill) {
                    x.fillStyle = fill;
                    x.fill(p);
                }
                x.strokeStyle = ink;
                x.lineWidth = lw;
                x.stroke(p);
            });
        }
        clipped(p, f) {
            return this.wrap(x => {
                x.clip(p);
                f(x);
            });
        }
        line(pts, w, col) {
            const p = smooth(pts, false);
            return this.wrap(x => {
                x.lineJoin = x.lineCap = "round";
                x.strokeStyle = col;
                x.lineWidth = w;
                x.stroke(p);
            });
        }
        cut(pts, w, col, a = .12, b = .12) {
            return this.fill(cutPath(pts, w, a, b), col);
        }
    }
    function rng(seed) {
        let h = 2166136261;
        for (const c of String(seed)) {
            h ^= c.charCodeAt(0);
            h = Math.imul(h, 16777619);
        }
        return () => {
            h += 1831565813;
            let t = h;
            t = Math.imul(t ^ t >>> 15, t | 1);
            t ^= t + Math.imul(t ^ t >>> 7, t | 61);
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    }
    function smooth(pts, closed = true) {
        const p = new Path2D, n = pts.length, g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
        p.moveTo(...pts[0]);
        for (let i = 0; i < (closed ? n : n - 1); i++) {
            const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
            p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
        }
        if (closed) p.closePath();
        return p;
    }
    function poly(pts) {
        const p = new Path2D;
        pts.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q));
        p.closePath();
        return p;
    }
    function cutPath(pts, w, a = .12, b = .12) {
        const S = [], n = pts.length, g = i => pts[Math.max(0, Math.min(n - 1, i))];
        for (let i = 0; i < n - 1; i++) for (let k = 0; k < 10; k++) {
            const t = k / 10, P0 = g(i - 1), P1 = g(i), P2 = g(i + 1), P3 = g(i + 2);
            const f = j => .5 * (2 * P1[j] + (-P0[j] + P2[j]) * t + (2 * P0[j] - 5 * P1[j] + 4 * P2[j] - P3[j]) * t * t + (-P0[j] + 3 * P1[j] - 3 * P2[j] + P3[j]) * t * t * t);
            S.push([ f(0), f(1) ]);
        }
        S.push(pts[n - 1]);
        const L = [], R = [], m = S.length;
        for (let i = 0; i < m; i++) {
            const t = i / (m - 1), p = S[Math.max(0, i - 1)], q = S[Math.min(m - 1, i + 1)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d;
            const k = w / 2 * (Math.max(a, 0) + (1 - Math.max(a, 0)) * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t))), .65));
            L.push([ S[i][0] + nx * k, S[i][1] + ny * k ]);
            R.unshift([ S[i][0] - nx * k, S[i][1] - ny * k ]);
        }
        return poly([ ...L, ...R ]);
    }
    const C = 15, H = 10, R = 27, INK = "#2b2118";
    const LOOK = {
        summer: {
            base: "#3da5cf",
            lite: "#55b6db",
            deep: "#2585b0",
            edge: "#1f749d",
            stone: [ "#dcbf92", "#d4b485", "#e3caa2" ],
            hi: "#f6e8cb",
            lo: "#a98458",
            dot: "#b5926a",
            ink: INK
        },
        freezing: {
            base: "#3d9fc9",
            lite: "#5cb4d6",
            deep: "#2b86ae",
            edge: "#236f97",
            stone: [ "#d7c09c", "#cfb68f", "#ddc8a8" ],
            hi: "#f7efe0",
            lo: "#a08262",
            dot: "#ad9172",
            ink: "#2c2620",
            frost: 5
        },
        frozen: {
            base: "#8fcbe8",
            lite: "#b0dff2",
            deep: "#76b9db",
            edge: "#6aa9cd",
            stone: [ "#cfbda0", "#c6b293", "#d6c7ad" ],
            hi: "#efe6d6",
            lo: "#94806a",
            dot: "#a5927a",
            ink: "#2f3038",
            frost: 9
        }
    };
    function chains(m) {
        const o = [ m & 1, m & 2, m & 4, m & 8 ], dg = [ m & 128, m & 16, m & 32, m & 64 ], out = [];
        const rot = (x, y, k) => {
            for (let i = 0; i < k; i++) [x, y] = [ 128 - y, x ];
            return [ x, y ];
        };
        const side = (k, a, b) => {
            const p = [];
            for (let x = a; x < b; x += 3) p.push(rot(x, C, k));
            p.push(rot(b, C, k));
            return p;
        };
        const arc = k => {
            const p = [];
            for (let i = 1; i < 12; i++) {
                const t = i / 12 * Math.PI / 2;
                p.push(rot(128 - C - R + Math.sin(t) * R, C + R - Math.cos(t) * R, k));
            }
            return p;
        };
        const closed = k => !o[(k + 4) % 4], all = [ 0, 1, 2, 3 ].every(closed);
        for (let s = 0; s < 4; s++) if (closed(s) && (all ? s === 0 : !closed(s + 3))) {
            let k = s, pts = [], corner = [], n = 0;
            while (closed(k) && n++ < 4) {
                const st = closed(k + 3), en = closed(k + 1);
                pts.push(...side(k % 4, st ? C + R : 0, en ? 128 - C - R : 128));
                if (en && !(all && n === 4 && false)) {
                    corner.push(pts.length + 5);
                    pts.push(...arc(k % 4));
                }
                k++;
            }
            out.push({
                pts: pts,
                corner: corner,
                loop: all,
                a: s % 4 < 2 ? 18 : 26,
                b: (k + 3) % 4 < 2 ? 26 : 18
            });
        }
        for (let k = 0; k < 4; k++) if (o[(k + 3) % 4] && o[k] && !dg[k]) {
            const p = [];
            for (let i = 0; i <= 10; i++) {
                const t = i / 10 * Math.PI / 2;
                p.push(rot(Math.sin(t) * C, Math.cos(t) * C, k));
            }
            out.push({
                pts: p,
                inner: 1,
                corner: [],
                a: 0,
                b: 0
            });
        }
        return out;
    }
    function inside(m) {
        const o = [ m & 1, m & 2, m & 4, m & 8 ], dg = [ m & 128, m & 16, m & 32, m & 64 ], p = [];
        const rot = (x, y, k) => {
            for (let i = 0; i < k; i++) [x, y] = [ 128 - y, x ];
            return [ x, y ];
        };
        for (let k = 0; k < 4; k++) {
            const l = o[(k + 3) % 4], t = o[k];
            if (!l && !t) for (let i = 0; i <= 10; i++) {
                const a = i / 10 * Math.PI / 2;
                p.push(rot(C + R - Math.cos(a) * R, C + R - Math.sin(a) * R, k));
            } else if (l && !t) p.push(rot(0, C, k)); else if (!l && t) p.push(rot(C, 0, k)); else if (dg[k]) p.push(rot(0, 0, k)); else for (let i = 0; i <= 8; i++) {
                const a = i / 8 * Math.PI / 2;
                p.push(rot(Math.sin(a) * C, Math.cos(a) * C, k));
            }
        }
        return poly(p);
    }
    function ruler(ch) {
        let q = ch.pts.slice();
        if (!ch.loop) {
            const n = q.length, u = (a, b, d) => {
                const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
                return [ a[0] + (a[0] - b[0]) / l * d, a[1] + (a[1] - b[1]) / l * d ];
            };
            const e0 = ch.inner ? [ q[0][0] - 1, q[0][1] ] : 0;
            if (ch.inner) {
                const s = q[0], t = q[n - 1], out = p => {
                    const d = [ p[0], 128 - p[0], p[1], 128 - p[1] ], i = d.indexOf(Math.min(...d));
                    return i === 0 ? [ -30, p[1] ] : i === 1 ? [ 158, p[1] ] : i === 2 ? [ p[0], -30 ] : [ p[0], 158 ];
                };
                q = [ out(s), ...q, out(t) ];
            } else q = [ u(q[0], q[1], 30), ...q, u(q[n - 1], q[n - 2], 30) ];
        } else q.push(q[0]);
        const L = [ 0 ];
        for (let i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
        const T = L[L.length - 1], at = s => {
            if (ch.loop) s = (s % T + T) % T;
            let i = 1;
            while (i < L.length - 1 && L[i] < s) i++;
            const k = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), a = q[i - 1], b = q[i];
            return [ a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k ];
        };
        const nor = s => {
            const a = at(s - 1.5), b = at(s + 1.5), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
            return [ (b[1] - a[1]) / l, -(b[0] - a[0]) / l ];
        };
        return {
            T: T,
            at: at,
            nor: nor,
            L: L,
            off: ch.loop ? 0 : 1
        };
    }
    function stones(ch, r) {
        const g = ruler(ch), cuts = [], T = g.T;
        if (ch.inner) {
            const m = T / 2;
            return {
                g: g,
                list: [ [ 0, m, 1 ], [ m, T, 1 ] ]
            };
        }
        const cs = ch.corner.map(i => g.L[i + g.off]), J = [];
        const fill = (a, b) => {
            const n = Math.max(1, Math.round((b - a) / 37));
            for (let i = 1; i < n; i++) J.push(a + (b - a) * (i + (r() - .5) * .3) / n);
        };
        if (ch.loop) {
            cs.forEach((c, i) => {
                const n = i < 3 ? cs[i + 1] : cs[0] + T;
                J.push(c - 21, c + 21);
                fill(c + 21, n - 21);
            });
            J.sort((a, b) => a - b);
            return {
                g: g,
                list: J.map((a, i) => [ a, i < J.length - 1 ? J[i + 1] : J[0] + T, 0 ])
            };
        }
        const a0 = 30 + ch.a, b0 = T - 30 - ch.b;
        let p = a0;
        J.push(a0);
        for (const c of cs) {
            if (c - 21 - p > 12) {
                fill(p, c - 21);
                J.push(c - 21);
            }
            J.push(c + 21);
            p = c + 21;
        }
        if (b0 - p > 12) {
            fill(p, b0);
            J.push(b0);
        } else J[J.length - 1] = b0;
        J.sort((a, b) => a - b);
        const l = [ [ a0 - 44, a0, 1 ] ];
        for (let i = 1; i < J.length; i++) l.push([ J[i - 1], J[i], 0 ]);
        l.push([ J[J.length - 1], J[J.length - 1] + 44, 1 ]);
        return {
            g: g,
            list: l
        };
    }
    function stonePath(g, a, b, h, r = 5, dx = 0, dy = 0, wob) {
        a += 1.5;
        b -= 1.5;
        const O = [], I = [], n = Math.max(6, Math.round((b - a) / 3));
        const S = [ 0, .8, 2.2 ];
        for (let i = 1; i < n; i++) {
            const v = (b - a) * i / n;
            if (v > 4 && v < b - a - 4) S.push(v);
        }
        S.push(b - a - 2.2, b - a - .8, b - a);
        for (const v of S) {
            const e = Math.min(v, b - a - v), w = e < r ? h - r + Math.sqrt(Math.max(0, r * r - (r - e) ** 2)) : h, q = g.at(a + v), m = g.nor(a + v), k = wob ? wob(v / (b - a)) : 0;
            O.push([ q[0] + m[0] * (w + k) + dx, q[1] + m[1] * (w + k) + dy ]);
            I.unshift([ q[0] - m[0] * w + dx, q[1] - m[1] * w + dy ]);
        }
        return poly([ ...O, ...I ]);
    }
    const band = (g, w) => {
        const n = Math.ceil(g.T / 3), O = [], I = [];
        for (let i = 0; i <= n; i++) {
            const s = g.T * i / n, q = g.at(Math.min(s, g.T - .01)), m = g.nor(s);
            O.push([ q[0] + m[0] * w, q[1] + m[1] * w ]);
            I.unshift([ q[0] - m[0] * w, q[1] - m[1] * w ]);
        }
        return [ O, I ];
    };
    function ring(g, a, b, loop) {
        const n = Math.ceil(g.T / 3), O = [], I = [];
        for (let i = 0; i <= n; i++) {
            const s = loop ? g.T * i / n : Math.min(g.T * i / n, g.T - .01), q = g.at(s), m = g.nor(s), f = typeof b === "function" ? b(q) : b;
            O.push([ q[0] + m[0] * a, q[1] + m[1] * a ]);
            I.unshift([ q[0] - m[0] * f, q[1] - m[1] * f ]);
        }
        return poly([ ...O, ...I ]);
    }
    function wave(t, x, y, k, col, w = 3.4) {
        const p = [];
        for (let i = 0; i <= 10; i++) {
            const u = i / 10;
            p.push([ x + (u - .5) * 42 * k, y + Math.sin(u * Math.PI * 2 + .3) * 3 * k ]);
        }
        t.cut(p, w, col, .02, .02);
    }
    function shine(t, x, y, k) {
        t.cut([ [ x, y - 7 * k ], [ x, y + 7 * k ] ], 3 * k, "#fff", 0, 0);
        t.cut([ [ x - 5 * k, y ], [ x + 5 * k, y ] ], 2.8 * k, "#fff", 0, 0);
    }
    function pond(m, state = "summer", take = 0, K = P) {
        const L = LOOK[state], t = new K("pond-" + m + "-" + take), r = rng("p" + m + "|" + take), IN = inside(m), ch = chains(m).map(c => ({
            c: c,
            ...stones(c, r)
        }));
        const up = m & 1, ri = m & 2, dn = m & 4, le = m & 8;
        t.clipped(IN, x => {
            x.fillStyle = L.base;
            const f = p => x.fill(p), box = new Path2D;
            box.moveTo(-1, -1);
            box.lineTo(129, -1);
            box.lineTo(129, 129);
            box.lineTo(-1, 129);
            box.closePath();
            f(box);
            for (const [q, c] of [ [ take === 1 ? [ 70, 88, 27, 11 ] : take ? [ 52, 46, 24, 9 ] : [ 76, 44, 26, 10 ], L.lite ], [ take === 1 ? [ 50, 48, 22, 9 ] : take ? [ 78, 88, 24, 9 ] : [ 48, 90, 25, 10 ], L.deep ] ]) {
                x.fillStyle = c;
                const p = [];
                for (let i = 0; i < 8; i++) {
                    const u = i / 8 * 6.283, z = i % 2 ? .8 : 1.1;
                    p.push([ q[0] + Math.cos(u) * q[2] * z, q[1] + Math.sin(u) * q[3] * z ]);
                }
                f(smooth(p));
            }
            for (const {c: c, g: g} of ch) {
                x.fillStyle = L.edge;
                f(ring(g, H, q => H + 8 + (g.nor ? 0 : 0) + (q[1] < 50 ? 4 : 0), c.loop));
            }
        });
        if (state === "summer") {
            t.clipped(IN, x => {
                x.fillStyle = L.deep;
                for (const {c: c, g: g} of ch) x.fill(ring(g, H, q => H + 11 + (q[1] < 50 ? 4 : 0), c.loop));
                x.fillStyle = L.edge;
                for (const {c: c, g: g} of ch) x.fill(ring(g, H, q => H + 4 + (q[1] < 50 ? 5 : 0), c.loop));
            });
            const W = "#d9f3fb", w = "#8fd3ea", s = take ? -1 : 1;
            wave(t, 62 + 8 * s, 52 + (take ? 4 : 0), .95, W, 4.2);
            wave(t, 60 - 11 * s, 74, .62, w, 3.2);
            wave(t, 66 + 9 * s, 88, .7, W, 3.6);
            if (le) wave(t, 0, 66, .8, W, 3.6);
            if (ri) wave(t, 128, 66, .8, W, 3.6);
            if (up) wave(t, 78, 14, .6, w, 3.2);
            if (dn) wave(t, 46, 113, .75, W, 3.6);
            if (m & 128 && up && le) wave(t, 0, 20, .5, w, 3);
            if (m & 16 && up && ri) wave(t, 128, 20, .5, w, 3);
        } else if (state === "freezing") {
            wave(t, 64, 64, .8, "#d9f3fb", 3.8);
            if (le) wave(t, 0, 66, .7, "#d9f3fb", 3.4);
            if (ri) wave(t, 128, 66, .7, "#d9f3fb", 3.4);
            if (up) wave(t, 78, 14, .6, "#8fd3ea", 3.2);
            if (dn) wave(t, 46, 113, .7, "#d9f3fb", 3.4);
            const plate = (x, y, a, b, k) => {
                const q = rng("pl" + k), p = [];
                for (let i = 0; i < 7; i++) {
                    const u = i / 7 * 6.283, z = 1 + (q() - .5) * .34;
                    p.push([ x + Math.cos(u) * a * z, y + Math.sin(u) * b * z ]);
                }
                t.ink(poly(p), "#c9e9f6", 2.8, "#f7fdff");
                t.cut([ [ x - a * .4, y + b * .2 ], [ x + a * .2, y - b * .4 ] ], 2.8, "#fff", .1, .1);
            };
            if (take) {
                plate(50, 46, 13, 9, 1);
                plate(82, 84, 16, 10, 2);
            } else {
                plate(80, 48, 15, 10, 3);
                plate(46, 84, 13, 9, 4);
            }
            const wob = q => H + 8.5 + 3.2 * Math.sin((q[0] + q[1]) * 6.2832 * 3 / 128) + 1.3 * Math.sin((q[0] - q[1]) * 6.2832 * 5 / 128);
            t.clipped(IN, x => {
                for (const {c: c, g: g} of ch) {
                    x.fillStyle = "#1f6f98";
                    x.fill(ring(g, H, q => wob(q) + 4, c.loop));
                    x.fillStyle = "#f7fdff";
                    x.fill(ring(g, H, q => wob(q) + 1, c.loop));
                    x.fillStyle = "#bfe4f4";
                    x.fill(ring(g, H, q => wob(q) - 2, c.loop));
                }
            });
        } else {
            const crack = pts => {
                const p = new Path2D;
                pts.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q));
                t.clipped(IN, x => {
                    x.lineCap = x.lineJoin = "round";
                    x.strokeStyle = "#74b4d6";
                    x.lineWidth = 5.6;
                    x.stroke(p);
                    x.strokeStyle = "#f4fcff";
                    x.lineWidth = 2.8;
                    x.stroke(p);
                });
            };
            t.clipped(IN, x => {
                x.fillStyle = "rgba(255,255,255,.55)";
                const b = (a, y, w, h) => x.fill(poly([ [ a, y ], [ a + w, y ], [ a + w - h * .6, y + h ], [ a - h * .6, y + h ] ]));
                if (take) {
                    b(82, 70, 9, 28);
                    b(95, 70, 3.4, 28);
                } else {
                    b(52, 30, 9, 26);
                    b(65, 30, 3.4, 26);
                }
            });
            const n = take ? [ 70, 60 ] : [ 58, 70 ];
            crack([ n, le ? [ 26, 78 ] : [ 30, 78 ], le ? [ 0, 58 ] : [ 22, 70 ] ]);
            crack([ n, [ 92, take ? 76 : 58 ], ri ? [ 128, 58 ] : [ 106, take ? 70 : 64 ] ]);
            crack([ n, take ? [ 62, 34 ] : [ 74, 40 ], up ? [ 58, 0 ] : [ take ? 54 : 70, 22 ] ]);
            crack([ n, take ? [ 54, 92 ] : [ 70, 96 ], dn ? [ 58, 128 ] : [ take ? 60 : 62, 108 ] ]);
            t.cut([ [ 92, take ? 76 : 58 ], [ 100, take ? 90 : 78 ] ], 2.4, "#f4fcff", .6, .1);
            shine(t, take ? 38 : 94, take ? 44 : 92, .8);
            const q4 = [ [ 1, 8, 0 ], [ 1, 2, 1 ], [ 4, 2, 2 ], [ 4, 8, 3 ] ], rot = (x, y, k) => {
                for (let i = 0; i < k; i++) [x, y] = [ 128 - y, x ];
                return [ x, y ];
            };
            for (const [a, b, k] of q4) if (!(m & a) && !(m & b)) {
                const puff = (x, y, z) => {
                    const p = new Path2D;
                    p.ellipse(...rot(x, y, k), z, z * .8, 0, 0, 7);
                    return p;
                };
                const l = [ puff(28, 36, 9), puff(36, 28, 10), puff(48, 24, 7), puff(24, 48, 7) ];
                t.clipped(IN, x => {
                    x.fillStyle = "#a9cfe4";
                    x.translate(0, 2.6);
                    l.forEach(p => x.fill(p));
                });
                t.clipped(IN, x => {
                    x.fillStyle = "#fbfeff";
                    l.forEach(p => x.fill(p));
                });
            }
        }
        for (const {c: c, g: g} of ch) t.fill(ring(g, H + 2.6, H + 2.6, c.loop), L.ink);
        for (const {g: g, list: list} of ch) list.forEach(([a, b, join], i) => {
            const q = join ? 0 : i, tone = L.stone[join ? 0 : Math.floor(r() * 3)], p = stonePath(g, a, b, H - .4);
            t.fill(p, L.lo);
            t.clipped(p, x => {
                x.fillStyle = L.hi;
                x.fill(stonePath(g, a, b, H - .4, 5, -1.6, -3.6));
                x.fillStyle = tone;
                x.fill(stonePath(g, a + 1.6, b - 1.6, H - 2.7, 4, -.2, -.9));
            });
            if (!join) {
                const s = a + (b - a) * (.3 + r() * .4), z = g.at(s), n = g.nor(s), k = (r() - .5) * 8;
                for (const [u, v, w] of [ [ 0, 0, 1.5 ], [ 5, 3, 1 ] ]) {
                    const d = new Path2D;
                    d.ellipse(z[0] + n[0] * k + u, z[1] + n[1] * k + v, w * 1.2, w, 0, 0, 7);
                    t.clipped(p, x => {
                        x.fillStyle = L.dot;
                        x.fill(d);
                    });
                }
                if (state !== "frozen" && r() < .3) {
                    const s2 = a + (b - a) * (.2 + r() * .6), y = g.at(s2), o = g.nor(s2), d = smooth([ [ -7, 1 ], [ -3, -3 ], [ 2, -2 ], [ 7, 0 ], [ 4, 3 ], [ -2, 3 ] ].map(([u, v]) => [ y[0] + o[0] * 6 + u, y[1] + o[1] * 6 + v ]));
                    t.clipped(p, x => {
                        x.fillStyle = state === "summer" ? "#7fa83a" : "#8fae6a";
                        x.fill(d);
                    });
                }
            }
            if (L.frost) {
                const e = 14, pts = [];
                for (let k = 0; k <= e; k++) {
                    const v = a + (b - a) * k / e, q = g.at(v), n = g.nor(v);
                    pts.push([ q[0] + n[0] * H, q[1] + n[1] * H ], [ q[0] - n[0] * H, q[1] - n[1] * H ]);
                }
                const y0 = Math.min(...pts.map(q => q[1])), x0 = Math.min(...pts.map(q => q[0])) - 2, x1 = Math.max(...pts.map(q => q[0])) + 2, cap = d => {
                    const l = [ [ x0, y0 - 4 ], [ x1, y0 - 4 ] ];
                    for (let k = 0; k <= 8; k++) {
                        const X = x1 + (x0 - x1) * k / 8;
                        l.push([ X, y0 + L.frost + d + (k % 2 ? 1.8 : -1.2) ]);
                    }
                    return smooth(l);
                };
                t.clipped(p, x => {
                    x.fillStyle = "#a9c4d6";
                    x.fill(cap(2.2));
                    x.fillStyle = "#fcfeff";
                    x.fill(cap(0));
                });
            }
        });
        return t;
    }
    const E = (x, y, a, b = a, r = 0) => {
        const p = new Path2D;
        p.ellipse(x, y, a, b, r, 0, 7);
        return p;
    };
    const COL = {
        summer: {
            pad: "#8fc13c",
            dk: "#5f9427",
            vein: "#6da030",
            pet: "#f2909c",
            pd: "#d9667a",
            eye: "#f7c948",
            reed: "#6fa836",
            rk: "#a3a097",
            rl: "#c9c6bb",
            cat: "#8a5327",
            ink: "#1f2a16"
        },
        frozen: {
            pad: "#a8cfa4",
            dk: "#7fae8c",
            vein: "#8dbb95",
            pet: "#eec0ca",
            pd: "#cf98a8",
            eye: "#e6c983",
            reed: "#8fae86",
            rk: "#a9adb2",
            rl: "#dfe6ec",
            cat: "#94745c",
            ink: "#34414a"
        }
    };
    function pad(t, c, x, y, r, a, fr) {
        const p = new Path2D, n = 22, q = [ [ x, y ] ];
        for (let i = 0; i <= n; i++) {
            const u = a + .32 + i / n * 5.64, z = 1 + .03 * Math.sin(u * 5);
            q.push([ x + Math.cos(u) * r * z, y + Math.sin(u) * r * .74 * z ]);
        }
        const s = poly(q);
        t.fill(poly(q.map(([u, v]) => [ u + 1.5, v + 5 ])), "rgba(12,60,90,.4)");
        t.ink(s, c.dk, 3.4, c.ink);
        t.clipped(s, k => {
            k.fillStyle = c.pad;
            k.fill(poly(q.map(([u, v]) => [ x + (u - x) * .97 - .6, y + (v - y) * .94 - 2.2 ])));
        });
        for (const u of [ 1.2, 2.2, 3.2, 4.2, 5.1 ]) t.cut([ [ x, y ], [ x + Math.cos(a + u) * r * .66, y + Math.sin(a + u) * r * .46 ] ], 1.9, c.vein, .5, .1);
        if (fr) {
            t.clipped(s, k => {
                k.strokeStyle = "#f4fbff";
                k.lineWidth = 4.4;
                k.setLineDash && k.setLineDash([ 5, 2.6 ]);
                k.stroke(s);
            });
            t.ink(s, null, 2.6, c.ink);
        } else t.cut([ [ x - r * .62, y - r * .18 ], [ x - r * .4, y - r * .42 ], [ x - r * .05, y - r * .54 ] ], 2.6, "rgba(255,255,220,.65)", .1, .1);
    }
    function flower(t, c, x, y, r, fr) {
        t.fill(E(x + 1, y + r * .62, r * .95, r * .5), "rgba(12,60,90,.4)");
        const pts = [];
        for (let i = 0; i < 5; i++) {
            const a = -1.57 + i * 1.2566;
            pts.push([ x + Math.cos(a) * r * .56, y + Math.sin(a) * r * .5, a ]);
        }
        for (const [u, v, a] of pts) t.ink(E(u, v, r * .46, r * .36, a), c.pet, 4.4, c.ink);
        for (const [u, v, a] of pts) {
            t.fill(E(u, v, r * .46, r * .36, a), c.pet);
            t.cut([ [ x, y ], [ x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .64 ] ], 2.2, c.pd, .5, .1);
            if (fr) t.fill(E(u + Math.cos(a) * r * .28, v + Math.sin(a) * r * .22, r * .14, r * .09, a + 1.57), "#fff"); else t.fill(E(u - 1 + Math.cos(a) * r * .16, v - 2 + Math.sin(a) * r * .1, r * .12, r * .08, a), "rgba(255,255,255,.6)");
        }
        t.ink(E(x, y, r * .24, r * .21), c.eye, 2.6, c.ink);
    }
    function reeds(t, c, fr) {
        t.fill(E(62, 88, 27, 7), "rgba(12,60,90,.4)");
        const bl = (x, y, dx, h, w) => {
            const q = [ [ x - w, y ], [ x + dx * .35 - w * .8, y - h * .55 ], [ x + dx, y - h ], [ x + dx * .5 + w * .8, y - h * .5 ], [ x + w, y ] ];
            const s = smooth(q);
            t.ink(s, c.reed, 3, c.ink);
            t.cut([ [ x, y - 3 ], [ x + dx * .42, y - h * .5 ], [ x + dx * .8, y - h * .82 ] ], 1.8, fr ? "#eef8ff" : "#b4d86a", .3, .1);
        };
        t.line([ [ 72, 84 ], [ 71, 58 ], [ 68, 34 ] ], 5.4, c.ink);
        t.line([ [ 72, 84 ], [ 71, 58 ], [ 68, 34 ] ], 2.4, c.reed);
        t.line([ [ 84, 84 ], [ 87, 62 ], [ 91, 44 ] ], 5.2, c.ink);
        t.line([ [ 84, 84 ], [ 87, 62 ], [ 91, 44 ] ], 2.4, c.reed);
        for (const [x, y, a] of [ [ 67.6, 34, -.08 ], [ 91.6, 44, .2 ] ]) {
            const s = E(x, y, 5.6, 12.5, a);
            t.ink(s, c.cat, 3, c.ink);
            t.cut([ [ x - 2, y - 7 ], [ x - 2.4, y + 4 ] ], 2.2, fr ? "#fff" : "#c98a4e", .1, .1);
        }
        bl(76, 88, -26, 36, 4.4);
        bl(80, 88, 24, 34, 4.4);
        bl(77, 89, -8, 46, 4.6);
        bl(82, 89, 10, 40, 4.2);
        bl(74, 89, -34, 18, 3.8);
        bl(86, 89, 28, 16, 3.6);
        const s = smooth([ [ 32, 90 ], [ 35, 78 ], [ 47, 72 ], [ 60, 77 ], [ 65, 90 ], [ 48, 94 ] ]);
        t.ink(s, c.rk, 3.2, c.ink);
        t.clipped(s, k => {
            k.fillStyle = c.rl;
            k.fill(E(45, 77, 12, fr ? 7 : 5, -.2));
        });
    }
    const BITS = {
        lily: (t, c, f) => {
            pad(t, c, 62, 66, 24, -.5, f);
        },
        lilies: (t, c, f) => {
            pad(t, c, 52, 60, 21, -.6, f);
            pad(t, c, 82, 80, 13, -.9, f);
        },
        flower: (t, c, f) => flower(t, c, 64, 63, 24, f),
        "lily-flower": (t, c, f) => {
            pad(t, c, 52, 72, 21, .3, f);
            flower(t, c, 78, 54, 18, f);
        },
        reeds: (t, c, f) => reeds(t, c, f)
    };
    const bit = (n, state, K = P) => {
        const t = new K("bit-" + n), f = state === "frozen";
        BITS[n](t, COL[f ? "frozen" : "summer"], f);
        return t;
    };
    const AROUND = [ [ 0, -1 ], [ 1, 0 ], [ 0, 1 ], [ -1, 0 ], [ 1, -1 ], [ 1, 1 ], [ -1, 1 ], [ -1, -1 ] ], kept = {}, hash = (x, y) => (x * 73856093 ^ y * 19349663 ^ (x + y) * 83492791) >>> 0;
    const size = px => Math.max(32, Math.min(256, Math.ceil(px / 16) * 16));
    const make = (id, px, f) => {
        px = size(px);
        const k = id + "|" + px;
        if (!kept[k]) {
            const K = class extends P {
                constructor(n) {
                    super(n, px);
                }
            };
            kept[k] = f(K).c;
        }
        return kept[k];
    };
    const tidy = m => {
        for (const [c, a, b] of [ [ 16, 1, 2 ], [ 32, 2, 4 ], [ 64, 4, 8 ], [ 128, 8, 1 ] ]) if (!(m & a && m & b)) m &= ~c;
        return m;
    };
    const maskAt = (is, x, y) => tidy(AROUND.reduce((m, [a, b], i) => m | (is(x + a, y + b) ? 1 << i : 0), 0));
    const square = (m, state = "summer", take = 0, px = 128) => make("p" + tidy(m) + state + take % 3, px, K => pond(tidy(m), state, take % 3, K));
    const extra = (n, state = "summer", px = 128) => {
        const s = state === "summer" ? "summer" : "frozen";
        return make("b" + n + s, px, K => bit(n, s, K));
    };
    const LIST = [ "lily", "flower", "reeds", "lily-flower", "lilies" ];
    const wants = (x, y) => hash(x, y) % 97 < 58 ? hash(x, y) % 97 + 1 : 0;
    const extraAt = (is, x, y) => {
        const w = wants(x, y);
        if (!w) return null;
        for (const [a, b] of AROUND.slice(0, 4)) if (is(x + a, y + b) && (wants(x + a, y + b) > w || wants(x + a, y + b) === w && (a > 0 || b > 0))) return null;
        return LIST[(hash(y, x) >>> 5) % LIST.length];
    };
    function draw(ctx, is, x, y, T, state = "summer", o = {}) {
        const px = T * (o.dpr || Math.min(globalThis.devicePixelRatio || 1, 2)), n = o.extra === undefined ? extraAt(is, x, y) : o.extra;
        ctx.drawImage(square(maskAt(is, x, y), state, hash(x, y) >>> 3, px), x * T, y * T, T + .5, T + .5);
        if (n) ctx.drawImage(extra(n, state, px), x * T, y * T, T, T);
    }
    globalThis.PONDS = {
        draw: draw,
        square: square,
        extra: extra,
        extraAt: extraAt,
        maskAt: maskAt,
        tidy: tidy,
        EXTRAS: LIST
    };
})();