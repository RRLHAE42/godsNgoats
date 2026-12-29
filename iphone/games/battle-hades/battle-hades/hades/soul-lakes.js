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
        souls: {
            base: "#12736f",
            lite: "#178a83",
            deep: "#0d5961",
            stone: [ "#5d5a69", "#545160", "#686575" ],
            hi: "#8d8a9b",
            lo: "#35323e",
            dot: "#3d3a47",
            ink: "#0c0a10",
            glow: "#5cf5cd",
            mid: "#2fcdb0",
            soft: "#1fa99b"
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
    function pond(m, state = "souls", take = 0, K = P) {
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
        });
        const wob = q => 1.6 * Math.sin((q[0] + q[1]) * 6.2832 * 3 / 128) + .9 * Math.sin((q[0] - q[1]) * 6.2832 * 5 / 128);
        t.clipped(IN, x => {
            for (const [col, d, k] of [ [ L.soft, 14.5, 1.3 ], [ L.mid, 8.5, 1 ], [ L.glow, 5.2, .7 ] ]) {
                x.fillStyle = col;
                for (const {c: c, g: g} of ch) x.fill(ring(g, H, q => H + d + wob(q) * k, c.loop));
            }
        });
        const curl = (x, y, k, a, b) => {
            wave(t, x, y + 3.2 * k, k, a, 5.2 * k + 1);
            wave(t, x, y, k, b, 3.6 * k + .6);
        }, s = take ? -1 : 1;
        curl(62 + 9 * s, 50 + (take ? 6 : 0), .95, "#0b525a", L.glow);
        curl(58 - 10 * s, 76, .62, "#0b525a", L.mid);
        curl(68 + 6 * s, 92, .72, "#0b525a", L.glow);
        if (le) curl(0, 66, .8, "#0b525a", L.mid);
        if (ri) curl(128, 66, .8, "#0b525a", L.mid);
        if (up) curl(80, 14, .6, "#0b525a", L.mid);
        if (dn) curl(46, 113, .75, "#0b525a", L.glow);
        for (const [a, b, z] of take === 1 ? [ [ 42, 62, 1.7 ], [ 88, 72, 1.3 ] ] : take ? [ [ 84, 60, 1.8 ], [ 44, 92, 1.3 ] ] : [ [ 40, 58, 1.5 ], [ 90, 70, 1.8 ] ]) {
            const d = new Path2D;
            d.ellipse(a, b, z * 2, z * 2, 0, 0, 7);
            t.fill(d, "rgba(92,245,205,.35)");
            const e = new Path2D;
            e.ellipse(a, b, z, z, 0, 0, 7);
            t.fill(e, "#d9fff2");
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
                const cx = a + (b - a) / 2, M = g.at(cx);
                for (const u of [ -9, 1, 10 ]) if (r() < .75) {
                    const v = (r() - .5) * 6;
                    t.clipped(p, x => {
                        x.fillStyle = "rgba(28,25,36,.5)";
                        x.fill(cutPath([ [ M[0] + u + v - 4, M[1] + 6 ], [ M[0] + u + v + 4, M[1] - 5 ] ], 1.5, 0, 0));
                    });
                }
                if (r() < .24) {
                    const s2 = a + (b - a) * (.3 + r() * .4), y = g.at(s2), o = g.nor(s2), q = r() < .5 ? [ [ -H, -1 ], [ -4, 2.2 ], [ 0, -.6 ], [ 5, 2.6 ], [ H, .5 ] ] : [ [ -H, 2 ], [ -5, -1.4 ], [ -1, 1.6 ], [ 3.5, -2 ], [ H, -.6 ] ].map(([n, u]) => [ y[0] + o[0] * n - o[1] * u, y[1] + o[1] * n + o[0] * u ]), w = new Path2D;
                    q.forEach((z, i) => i ? w.lineTo(...z) : w.moveTo(...z));
                    t.clipped(p, x => {
                        x.lineJoin = x.lineCap = "round";
                        x.strokeStyle = "#14111a";
                        x.lineWidth = 4.2;
                        x.stroke(w);
                        x.strokeStyle = L.glow;
                        x.lineWidth = 1.7;
                        x.stroke(w);
                    });
                }
            }
        });
        return t;
    }
    const E = (x, y, a, b = a, r = 0) => {
        const p = new Path2D;
        p.ellipse(x, y, a, b, r, 0, 7);
        return p;
    };
    const G = {
        ink: "#0a2a30",
        body: "#a9f7e0",
        hi: "#ecfff8",
        lo: "#5cd9c0",
        deep: "#36b8a6",
        eye: "#0b3a40",
        cheek: "#ffb3b0"
    };
    const at = (pts, x, y, s, f = 1) => pts.map(([u, v]) => [ x + u * s * f, y + v * s ]);
    const BODY = {
        drift: [ [ -20, -24 ], [ -8, -35 ], [ 8, -35 ], [ 20, -24 ], [ 22, -8 ], [ 24, 6 ], [ 33, 15 ], [ 42, 13 ], [ 38, 24 ], [ 26, 31 ], [ 15, 26 ], [ 6, 33 ], [ -4, 25 ], [ -13, 31 ], [ -21, 21 ], [ -22, 0 ] ],
        wave: [ [ -20, -24 ], [ -8, -35 ], [ 8, -35 ], [ 20, -24 ], [ 22, -8 ], [ 22, 12 ], [ 25, 30 ], [ 15, 24 ], [ 8, 34 ], [ 0, 24 ], [ -8, 34 ], [ -15, 24 ], [ -25, 30 ], [ -22, 12 ], [ -22, -4 ] ],
        small: [ [ -17, -14 ], [ -8, -25 ], [ 6, -25 ], [ 17, -14 ], [ 18, 0 ], [ 22, 12 ], [ 30, 14 ], [ 25, 24 ], [ 13, 24 ], [ 4, 19 ], [ -5, 26 ], [ -13, 19 ], [ -19, 22 ], [ -18, 4 ] ],
        curl: [ [ -21, -20 ], [ -9, -33 ], [ 8, -34 ], [ 21, -23 ], [ 23, -6 ], [ 20, 9 ], [ 10, 21 ], [ -2, 28 ], [ -16, 33 ], [ -29, 28 ], [ -32, 18 ], [ -22, 19 ], [ -17, 10 ], [ -21, -2 ] ]
    };
    function body(t, pts, cx, cy, s) {
        const q = smooth(pts), lo = smooth(pts.map(([x, y]) => [ x + 2.4 * s, y + 3.4 * s ]));
        t.ink(q, G.lo, 6.4 * s, G.ink);
        t.clipped(q, x => {
            x.fillStyle = G.body;
            x.fill(smooth(pts.map(([x, y]) => [ cx + (x - cx) * .9 - 2.6 * s, cy + (y - cy) * .92 - 3.4 * s ])));
            x.fillStyle = G.hi;
            x.fill(E(cx - 11 * s, cy - 23 * s, 6.4 * s, 4 * s, -.7));
            x.fill(E(cx - 17.4 * s, cy - 12 * s, 2.2 * s, 3.4 * s, .1));
        });
        for (const [u, a, b] of [ [ -9, 14, 23 ], [ 4, 15, 25 ] ]) t.clipped(q, x => {
            x.lineCap = "round";
            x.strokeStyle = G.deep;
            x.lineWidth = 2.2 * s;
            const l = new Path2D;
            l.moveTo(cx + u * s, cy + a * s);
            l.lineTo(cx + (u - 1.5) * s, cy + b * s);
            x.stroke(l);
        });
    }
    const arm = (t, pts, s) => {
        const q = smooth(pts);
        t.ink(q, G.body, 5 * s, G.ink);
        t.fill(q, G.body);
    };
    function face(t, x, y, s, kind) {
        const e = (u, v, a, b) => {
            t.fill(E(x + u * s, y + v * s, a * s, b * s, u < 0 ? .08 : -.08), G.eye);
            t.fill(E(x + (u - 1.3) * s, y + (v - 2.6) * s, 1.6 * s, 1.9 * s), "#fff");
        };
        if (kind === "sleep") {
            for (const u of [ -8, 8 ]) t.line(at([ [ u - 4.4, -1 ], [ u, 2.4 ], [ u + 4.4, -1 ] ], x, y, s), 3 * s, G.eye);
            t.fill(E(x, y + 9 * s, 2.4 * s, 2 * s), G.eye);
        } else {
            e(-8, 0, 4.4, 6.2);
            e(8, 0, 4.4, 6.2);
            if (kind === "smile") {
                t.line(at([ [ -4, 8.4 ], [ 0, 11.4 ], [ 4, 8.4 ] ], x, y, s), 2.8 * s, G.eye);
            } else t.fill(E(x, y + 11 * s, (kind === "ooh" ? 3.4 : 2.6) * s, (kind === "ooh" ? 4.4 : 2.8) * s), G.eye);
        }
        for (const u of [ -14.5, 14.5 ]) t.fill(E(x + u * s, y + 7 * s, 3.4 * s, 2.1 * s), "rgba(255,160,170,.6)");
    }
    const GHOSTS = {
        drifting: t => {
            body(t, at(BODY.drift, 60, 64, .92), 60, 64, .92);
            face(t, 60, 51, .92, "ooh");
        },
        waving: t => {
            arm(t, at([ [ 17, -8 ], [ 25, -19 ], [ 33, -24 ], [ 38, -18 ], [ 32, -9 ], [ 22, 2 ] ], 62, 64, .92), .92);
            body(t, at(BODY.wave, 62, 64, .92), 62, 64, .92);
            face(t, 62, 51, .92, "smile");
        },
        sleepy: t => {
            body(t, at(BODY.curl, 67, 66, .92), 67, 66, .92);
            face(t, 67, 54, .92, "sleep");
        },
        little: t => {
            body(t, at(BODY.small, 62, 66, .92), 62, 71, .8);
            face(t, 62, 60, .84, "smile");
        },
        peeking: t => {
            const c = [ 62, 74 ], pts = [ [ -22, 10 ], [ -21, -12 ], [ -9, -26 ], [ 9, -26 ], [ 21, -12 ], [ 22, 10 ] ], q = at(pts, ...c, .95), top = smooth(q);
            t.ink(top, G.lo, 6, G.ink);
            t.clipped(top, x => {
                x.fillStyle = G.body;
                x.fill(smooth(q.map(([x, y]) => [ 62 + (x - 62) * .9 - 2.2, y - 3 ])));
                x.fillStyle = G.hi;
                x.fill(E(52, 57, 5.6, 3.6, -.7));
            });
            face(t, 62, 66, .92, "none");
            const w = [ [ -34, 84 ], [ -24, 79 ], [ -12, 84 ], [ 0, 79 ], [ 12, 84 ], [ 24, 79 ], [ 34, 84 ], [ 30, 92 ], [ 14, 96 ], [ -14, 96 ], [ -30, 92 ] ].map(([x, y]) => [ 62 + x, y ]);
            t.fill(smooth(w), "#12736f");
            t.line(w.slice(0, 7), 4.6, "#5cf5cd");
            for (const u of [ -13, 13 ]) {
                const h = E(62 + u, 81, 5.4, 4.4);
                t.ink(h, G.body, 4.6, G.ink);
                t.fill(h, G.body);
            }
        }
    };
    function glow(t, name) {
        const [x, y, a, b] = {
            drifting: [ 64, 92, 30, 8 ],
            waving: [ 62, 94, 27, 7.5 ],
            sleepy: [ 62, 95, 29, 8 ],
            little: [ 64, 90, 23, 6.5 ],
            peeking: [ 62, 88, 38, 10 ]
        }[name];
        t.fill(E(x, y, a * 1.18, b * 1.3), "rgba(92,245,205,.28)");
        t.fill(E(x, y, a * .86, b * .86), "rgba(140,255,222,.4)");
    }
    const ghost = (n, K = P) => {
        const t = new K("ghost-" + n);
        GHOSTS[n](t);
        return t;
    }, under = (n, K = P) => {
        const t = new K("under-" + n);
        glow(t, n);
        return t;
    };
    const AROUND = [ [ 0, -1 ], [ 1, 0 ], [ 0, 1 ], [ -1, 0 ], [ 1, -1 ], [ 1, 1 ], [ -1, 1 ], [ -1, -1 ] ], kept = {}, hash = (x, y) => (x * 73856093 ^ y * 19349663 ^ (x + y) * 83492791) >>> 0;
    const size = px => Math.max(32, Math.min(512, Math.ceil(px / 16) * 16));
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
    const square = (m, take = 0, px = 128) => make("l" + tidy(m) + "-" + take % 3, px, K => pond(tidy(m), "souls", take % 3, K));
    const pic = (n, px = 128) => make("g" + n, px, K => ghost(n, K)), lit = (n, px = 128) => make("u" + n, px, K => under(n, K));
    const dens = o => o || Math.min(globalThis.devicePixelRatio || 1, 2);
    function draw(ctx, is, x, y, T, o = {}) {
        ctx.drawImage(square(maskAt(is, x, y), hash(x, y) >>> 3, T * dens(o.dpr)), x * T, y * T, T + .5, T + .5);
    }
    const NAMES = [ "peeking", "drifting", "waving", "little", "sleepy" ];
    function place(is, W, H) {
        const seen = new Set, out = [];
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            if (!is(x, y) || seen.has(x + "," + y)) continue;
            const lake = [], q = [ [ x, y ] ];
            seen.add(x + "," + y);
            while (q.length) {
                const [a, b] = q.pop();
                lake.push([ a, b ]);
                for (const [u, v] of AROUND.slice(0, 4)) {
                    const k = a + u + "," + (b + v);
                    if (is(a + u, b + v) && !seen.has(k)) {
                        seen.add(k);
                        q.push([ a + u, b + v ]);
                    }
                }
            }
            lake.sort((p, q) => hash(...p) % 997 - hash(...q) % 997 || p[0] - q[0]);
            const mine = [], want = Math.max(1, Math.round(lake.length / 4));
            for (const [a, b] of lake) {
                if (mine.length >= want) break;
                if (mine.some(m => Math.abs(m.x - a) + Math.abs(m.y - b) < 2)) continue;
                mine.push({
                    x: a,
                    y: b,
                    name: NAMES[(hash(x, y) + mine.length) % NAMES.length],
                    face: hash(b, a) & 1 ? 1 : -1,
                    l: is(a - 1, b) ? .3 : .05,
                    r: is(a + 1, b) ? .3 : .05,
                    u: is(a, b - 1) ? .14 : .02,
                    d: is(a, b + 1) ? .14 : .02,
                    p: hash(a, b) % 628 / 100
                });
            }
            out.push(...mine);
        }
        return out;
    }
    function drawGhosts(ctx, list, T, time = 0, o = {}) {
        const px = T * dens(o.dpr);
        for (const g of list) {
            const s = Math.sin(time * .5 + (g.p || 0)), c = Math.cos(time * .37 + (g.p || 0) * 1.7), k = time ? 1 : 0;
            const x = (g.x + .5 + k * (s > 0 ? s * (g.r || .04) : s * (g.l || .04))) * T, y = (g.y + .5 + k * (c > 0 ? c * (g.d || .02) : c * (g.u || .02))) * T, bob = k * Math.sin(time * 2 + (g.p || 0)) * T * (g.name === "peeking" ? .012 : .035), z = T * (g.size || .8);
            ctx.save();
            ctx.translate(x, y);
            if ((g.face || 1) < 0) ctx.scale(-1, 1);
            ctx.drawImage(lit(g.name, px), -z / 2, -z / 2, z, z);
            ctx.drawImage(pic(g.name, px), -z / 2, -z / 2 + bob, z, z);
            ctx.restore();
        }
    }
    globalThis.SOULS = {
        draw: draw,
        place: place,
        drawGhosts: drawGhosts,
        square: square,
        ghost: pic,
        glow: lit,
        maskAt: maskAt,
        tidy: tidy,
        GHOSTS: NAMES
    };
})();