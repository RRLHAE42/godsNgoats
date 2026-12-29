(function(root) {
    const C = 14, R = 22, U = 128;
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
        return p;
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
    function ring(g, a, b, loop) {
        const n = Math.ceil(g.T / 3), O = [], I = [];
        for (let i = 0; i <= n; i++) {
            const s = loop ? g.T * i / n : Math.min(g.T * i / n, g.T - .01), q = g.at(s), m = g.nor(s), f = typeof b === "function" ? b(q) : b;
            O.push([ q[0] + m[0] * a, q[1] + m[1] * a ]);
            I.unshift([ q[0] - m[0] * f, q[1] - m[1] * f ]);
        }
        return [ ...O, ...I ];
    }
    const N8 = 5, K_ = {
        ink: "#14060c",
        back: "#2a0d16",
        back2: "#3a121b",
        dim: "#6a1f2a",
        br: "#ab2a33",
        hi: "#e2675c",
        lo: "#6d1a27"
    };
    function run(p) {
        const n = p.length, g = i => p[Math.max(0, Math.min(n - 1, i))], S = [];
        for (let i = 0; i < n - 1; i++) for (let k = 0; k < N8; k++) {
            const t = k / N8, A = g(i - 1), B = g(i), D = g(i + 1), F = g(i + 2), f = j => .5 * (2 * B[j] + (D[j] - A[j]) * t + (2 * A[j] - 5 * B[j] + 4 * D[j] - F[j]) * t * t + (3 * B[j] - A[j] - 3 * D[j] + F[j]) * t * t * t);
            S.push([ f(0), f(1) ]);
        }
        S.push(p[n - 1]);
        return S;
    }
    const nrm = (S, i) => {
        const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [ (b[1] - a[1]) / l, -(b[0] - a[0]) / l ];
    };
    function limb(S, w, ex = 0, a = 1, b = 1) {
        const L = [], Q = [], n = S.length - 1;
        S.forEach((q, i) => {
            const m = nrm(S, i), h = w(i / n) / 2;
            L.push([ q[0] + m[0] * (h * a + ex), q[1] + m[1] * (h * a + ex) ]);
            Q.unshift([ q[0] - m[0] * (h * b + ex), q[1] - m[1] * (h * b + ex) ]);
        });
        const e = S[n], m = nrm(S, n), h = w(1) / 2 * Math.min(a, b) + ex, d = [ -m[1], m[0] ], cap = [ .5, 0, -.5 ].map(k => [ e[0] + d[0] * h * Math.cos(k * 1.8) + m[0] * h * Math.sin(k * 1.8), e[1] + d[1] * h * Math.cos(k * 1.8) + m[1] * h * Math.sin(k * 1.8) ]);
        const e0 = S[0], m0 = nrm(S, 0), h0 = w(0) / 2 * Math.min(a, b) + ex, d0 = [ m0[1], -m0[0] ], c0 = [ -.5, 0, .5 ].map(k => [ e0[0] + d0[0] * h0 * .7 * Math.cos(k * 1.8) + m0[0] * h0 * Math.sin(k * 1.8), e0[1] + d0[1] * h0 * .7 * Math.cos(k * 1.8) + m0[1] * h0 * Math.sin(k * 1.8) ]);
        return [ ...L, ...cap, ...Q, ...c0 ];
    }
    const BUSH = [ [ [ [ 190, 262 ], [ 186, 190 ], [ 192, 130 ], [ 222, 62 ] ], 34, 18 ], [ [ [ 186, 185 ], [ 150, 160 ], [ 118, 112 ] ], 24, 16 ], [ [ [ 190, 135 ], [ 172, 92 ], [ 176, 40 ] ], 22, 15 ], [ [ [ 204, 100 ], [ 250, 70 ], [ 262, 34 ] ], 20, 14 ], 0, [ [ [ 318, 270 ], [ 316, 190 ], [ 330, 140 ], [ 372, 84 ] ], 32, 18 ], [ [ [ 317, 180 ], [ 296, 128 ], [ 304, 58 ] ], 24, 15 ], [ [ [ 345, 118 ], [ 352, 70 ], [ 340, 32 ] ], 20, 14 ], [ [ [ 318, 215 ], [ 276, 186 ], [ 262, 130 ] ], 22, 14 ], 0, [ [ [ 118, 330 ], [ 130, 262 ], [ 84, 224 ], [ 30, 196 ] ], 32, 16 ], [ [ [ 128, 262 ], [ 148, 212 ], [ 140, 176 ] ], 24, 15 ], [ [ [ 96, 234 ], [ 98, 176 ], [ 60, 118 ] ], 24, 15 ], [ [ [ 84, 158 ], [ 92, 104 ], [ 82, 48 ] ], 19, 14 ], [ [ [ 74, 140 ], [ 36, 112 ], [ 24, 72 ] ], 18, 13 ], 0, [ [ [ 604, 330 ], [ 596, 250 ], [ 612, 218 ], [ 668, 192 ] ], 30, 16 ], [ [ [ 596, 246 ], [ 574, 210 ], [ 584, 172 ] ], 24, 15 ], [ [ [ 640, 205 ], [ 664, 150 ], [ 656, 92 ] ], 20, 14 ], 0, [ [ [ 402, 470 ], [ 446, 402 ], [ 470, 326 ], [ 500, 250 ], [ 548, 196 ], [ 596, 128 ], [ 612, 54 ] ], 50, 17 ], [ [ [ 498, 252 ], [ 496, 190 ], [ 474, 132 ], [ 436, 104 ] ], 34, 16 ], [ [ [ 548, 198 ], [ 604, 176 ], [ 664, 150 ] ], 28, 15 ], [ [ [ 472, 312 ], [ 430, 256 ], [ 392, 214 ] ], 32, 17 ], [ [ [ 436, 262 ], [ 440, 214 ], [ 462, 196 ] ], 22, 15 ], [ [ [ 492, 176 ], [ 520, 130 ], [ 516, 62 ] ], 24, 15 ], [ [ [ 478, 138 ], [ 470, 88 ], [ 448, 44 ] ], 20, 14 ], [ [ [ 440, 412 ], [ 500, 392 ], [ 534, 350 ] ], 28, 16 ], [ [ [ 400, 224 ], [ 402, 170 ], [ 420, 134 ] ], 20, 14 ], [ [ [ 560, 180 ], [ 560, 120 ], [ 566, 70 ] ], 20, 14 ], 0, [ [ [ 256, 440 ], [ 240, 352 ], [ 250, 292 ], [ 292, 246 ] ], 44, 18 ], [ [ [ 240, 350 ], [ 200, 316 ], [ 146, 306 ] ], 30, 16 ], [ [ [ 196, 314 ], [ 190, 268 ], [ 168, 240 ] ], 24, 15 ], [ [ [ 247, 300 ], [ 232, 254 ], [ 240, 214 ] ], 22, 15 ], [ [ [ 282, 256 ], [ 326, 246 ], [ 352, 216 ] ], 20, 14 ], 0, [ [ [ 286, 456 ], [ 308, 378 ], [ 340, 330 ], [ 384, 300 ] ], 30, 16 ], [ [ [ 302, 392 ], [ 278, 350 ], [ 288, 318 ] ], 22, 15 ], [ [ [ 338, 334 ], [ 342, 292 ], [ 328, 268 ] ], 20, 14 ], 0, [ [ [ 120, 470 ], [ 98, 366 ], [ 58, 322 ], [ 20, 300 ] ], 36, 16 ], [ [ [ 96, 364 ], [ 106, 322 ], [ 96, 286 ] ], 24, 15 ], [ [ [ 108, 408 ], [ 66, 376 ], [ 22, 364 ] ], 26, 15 ], 0, [ [ [ 410, 520 ], [ 386, 392 ], [ 352, 366 ] ], 34, 16 ], [ [ [ 388, 396 ], [ 394, 344 ], [ 412, 320 ] ], 24, 15 ], 0, [ [ [ 588, 540 ], [ 622, 408 ], [ 614, 344 ], [ 636, 288 ] ], 38, 16 ], [ [ [ 622, 408 ], [ 662, 386 ], [ 686, 352 ] ], 26, 15 ], [ [ [ 617, 350 ], [ 588, 312 ], [ 566, 300 ] ], 22, 14 ], [ [ [ 604, 470 ], [ 560, 420 ], [ 538, 360 ] ], 26, 15 ], 0, [ [ [ 60, 650 ], [ 52, 600 ], [ 30, 556 ] ], 30, 16 ], [ [ [ 54, 606 ], [ 78, 566 ], [ 70, 530 ] ], 22, 14 ], 0, [ [ [ 172, 668 ], [ 166, 566 ], [ 134, 526 ], [ 104, 470 ], [ 70, 432 ] ], 46, 17 ], [ [ [ 134, 528 ], [ 86, 510 ], [ 36, 486 ] ], 28, 16 ], [ [ [ 152, 548 ], [ 158, 508 ], [ 174, 480 ] ], 24, 15 ], [ [ [ 106, 474 ], [ 110, 440 ], [ 130, 418 ] ], 20, 14 ], 0, [ [ [ 200, 676 ], [ 218, 574 ], [ 206, 516 ], [ 180, 452 ], [ 186, 402 ] ], 46, 17 ], [ [ [ 206, 516 ], [ 222, 462 ], [ 214, 420 ] ], 26, 15 ], [ [ [ 216, 560 ], [ 252, 520 ], [ 264, 476 ] ], 26, 15 ], 0, [ [ [ 278, 652 ], [ 274, 578 ], [ 288, 536 ], [ 322, 490 ] ], 36, 16 ], [ [ [ 275, 606 ], [ 318, 588 ], [ 340, 552 ] ], 24, 15 ], [ [ [ 284, 546 ], [ 270, 506 ], [ 282, 470 ] ], 22, 14 ], 0, [ [ [ 390, 672 ], [ 384, 580 ], [ 356, 526 ], [ 336, 456 ] ], 54, 17 ], [ [ [ 386, 590 ], [ 412, 546 ], [ 420, 486 ] ], 36, 16 ], [ [ [ 414, 536 ], [ 452, 510 ], [ 462, 470 ] ], 24, 14 ], [ [ [ 352, 516 ], [ 372, 470 ], [ 368, 440 ] ], 22, 14 ], 0, [ [ [ 504, 660 ], [ 510, 572 ], [ 550, 500 ], [ 602, 454 ] ], 50, 18 ], [ [ [ 552, 498 ], [ 544, 430 ], [ 520, 396 ] ], 30, 16 ], [ [ [ 510, 582 ], [ 478, 520 ], [ 484, 440 ] ], 30, 16 ], [ [ [ 480, 508 ], [ 450, 470 ], [ 444, 440 ] ], 20, 14 ], [ [ [ 484, 470 ], [ 512, 446 ], [ 512, 420 ] ], 20, 14 ], 0, [ [ [ 556, 678 ], [ 584, 580 ], [ 640, 536 ], [ 682, 506 ] ], 34, 16 ], [ [ [ 584, 578 ], [ 572, 524 ], [ 590, 492 ] ], 26, 15 ], [ [ [ 572, 622 ], [ 630, 594 ], [ 680, 590 ] ], 26, 15 ], [ [ [ 628, 546 ], [ 636, 496 ], [ 660, 462 ] ], 22, 14 ], 0, [ [ [ 644, 654 ], [ 650, 630 ], [ 672, 600 ] ], 26, 15 ] ];
    const SIDE = [ [ [ [ 4, 676 ], [ 6, 590 ], [ -22, 530 ], [ -20, 480 ] ], 40, 16 ], [ [ [ 4, 590 ], [ 34, 540 ], [ 28, 478 ] ], 28, 15 ], 0, [ [ [ -4, 480 ], [ 2, 400 ], [ 28, 352 ], [ 22, 296 ] ], 36, 16 ], [ [ [ 2, 410 ], [ -28, 366 ], [ -34, 310 ] ], 28, 15 ], 0, [ [ [ 2, 300 ], [ -4, 212 ], [ -34, 164 ], [ -26, 110 ] ], 34, 16 ], [ [ [ -3, 216 ], [ 28, 170 ], [ 18, 100 ] ], 28, 15 ], [ [ [ 20, 140 ], [ 44, 90 ], [ 36, 40 ] ], 20, 14 ], [ [ [ -28, 130 ], [ -50, 84 ], [ -44, 38 ] ], 20, 14 ] ];
    const LOW = BUSH.lastIndexOf(0, BUSH.findIndex(b => b && b[0][0][0] === 60 && b[0][0][1] > 600)) + 1, FOOT = BUSH.slice(LOW);
    const Q7 = 128 / 700, group = (l, f) => {
        const out = [ [] ];
        for (const b of l) if (!b) out.push([]); else out[out.length - 1].push([ b[0].map(f), b[1] * Q7 * 1.06, b[2] * Q7 * 1.12 ]);
        return out.filter(g => g.length);
    };
    const near = ([p]) => {
        const X = p.map(q => q[0]), Y = p.map(q => q[1]);
        return Math.max(...X) > -7 && Math.min(...X) < 135 && Math.max(...Y) > -7 && Math.min(...Y) < 135;
    };
    function paint(out, list, dim) {
        const l = list.filter(near);
        if (!l.length) return;
        const P_ = l.map(([p, a, b]) => [ run(p), u => a + (b - a) * u ]), lay = (c, f) => out.push([ P_.map(([S, w]) => f(S, w)), c ]);
        lay(K_.ink, (S, w) => limb(S, w, dim ? 2 : 2.9));
        lay(dim ? K_.dim : K_.lo, (S, w) => limb(S, w));
        if (dim) return;
        lay(K_.br, (S, w) => limb(S, w, 0, 1, .4));
        lay(K_.hi, (S, w) => {
            const n = S.length - 1;
            return limb(S.map((q, i) => {
                const m = nrm(S, i), h = w(i / n) * .2, f = m[1] < -.15 || Math.abs(m[1]) <= .15 && m[0] < 0 ? 1 : -1;
                return [ q[0] + m[0] * h * f, q[1] + m[1] * h * f ];
            }).slice(1, -1), u => w(u) * .2 + .2);
        });
    }
    const AR = [ [ 0, -1 ], [ 1, 0 ], [ 0, 1 ], [ -1, 0 ], [ 1, -1 ], [ 1, 1 ], [ -1, 1 ], [ -1, -1 ] ];
    function shapes(m, turned) {
        const out = [], has = (x, y) => hasN(m, x, y), takes = (x, y) => y ? !turned : turned;
        for (const c of chains(m)) {
            const g = ruler(c);
            out.push([ [ ring(g, 4.5, 6, c.loop) ], K_.ink ]);
        }
        out.push([ [ inside(m) ], K_.back2 ]);
        const back = [], front = [];
        for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (has(x, y)) {
            const flip = takes(x, y) ? 1 : 0, at = (mir, sx = 0, sy = 0) => ([a, b]) => [ (mir ? 700 - a : a) * Q7 + x * 128 + sx, b * Q7 + y * 128 + sy ], dn = hasN(m, x, y + 1), top = hasN(m, x, y - 1), rt = hasN(m, x + 1, y);
            back.push(...group(BUSH, ([a, b]) => at(!flip)([ rt || hasN(m, x - 1, y) ? a : 350 + (a - 350) * .95, 16 + b * .95 - (top ? 22 : 0) ])));
            if (rt) back.push(...group(SIDE, ([a, b]) => [ 128 + a * (flip ? 1.6 : -1.6) * Q7 + x * 128, (16 + b * .95 - (top ? 22 : 0)) * Q7 + y * 128 ]));
            if (dn) back.push(...group(FOOT, ([a, b]) => [ a * Q7 + x * 128, b * Q7 + y * 128 + 8 ]));
            for (const g of group(BUSH, at(flip))) front.push([ g[0][0][0][1], g ]);
            if (rt) for (const g of group(SIDE, ([a, b]) => [ 128 + a * (flip ? -1.45 : 1.45) * Q7 + x * 128, b * Q7 + y * 128 ])) front.push([ g[0][0][0][1] + 1, g ]);
            if (dn) for (const g of group(FOOT, ([a, b]) => at(!flip)([ a, b + 112 + Math.sin(a / 60) * 5 ]))) front.push([ g[0][0][0][1], g ]);
        }
        for (const g of back) paint(out, g, 1);
        front.sort((a, b) => a[0] - b[0]);
        for (const [, g] of front) paint(out, g, 0);
        return out;
    }
    const hasN = (m, x, y) => !x && !y || AR.some(([a, b], i) => a === x && b === y && m & 1 << i);
    const tidy = m => {
        for (const [c, a, b] of [ [ 16, 1, 2 ], [ 32, 2, 4 ], [ 64, 4, 8 ], [ 128, 8, 1 ] ]) if (!(m & a && m & b)) m &= ~c;
        return m;
    };
    const store = {};
    function square(m, turned, px) {
        const k = m + (turned ? "t" : "s") + px;
        if (store[k]) return store[k];
        const c = document.createElement("canvas");
        c.width = c.height = px;
        const x = c.getContext("2d");
        x.scale(px / U, px / U);
        for (const [l, col] of shapes(m, turned)) {
            x.fillStyle = col;
            x.beginPath();
            for (const p of l) {
                p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]));
                x.closePath();
            }
            x.fill();
        }
        return store[k] = c;
    }
    const maskAt = (is, x, y) => tidy(AR.reduce((m, [a, b], i) => m | (is(x + a, y + b) ? 1 << i : 0), 0));
    function draw(ctx, is, x, y, T) {
        const px = Math.min(512, Math.ceil(T * (root.devicePixelRatio || 1)));
        ctx.drawImage(square(maskAt(is, x, y), y & 1, px), x * T, y * T, T, T);
    }
    root.HEDGE = {
        draw: draw,
        square: square,
        shapes: shapes,
        maskAt: maskAt,
        tidy: tidy
    };
})(typeof window !== "undefined" ? window : globalThis);