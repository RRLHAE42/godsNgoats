window.TERRAIN.treats = function(env) {
    const C = env.cfg, G = env.god, W = env.W, off = typeof location === "object" && /[?&]treats=off\b/.test(location.search || "");
    if (!C || !G || off) return null;
    const at = (x, y) => y * W + x, mid = i => ({
        x: i % W + .5,
        y: (i / W | 0) + .5
    });
    const openSpots = (C.open || []).map(([x, y]) => at(x, y)), hidden = new Map(Object.entries(C.hide || {}).map(([k, v]) => {
        const [x, y] = k.split(",").map(Number);
        return [ at(x, y), v ];
    }));
    const items = new Map;
    const held = [], live = {};
    const fly = [];
    const S = C.sniff ? {
        wall: at(...C.sniff.wall),
        goatAt: at(...C.sniff.goat),
        push: C.sniff.push || [ 1, 0 ],
        done: false,
        t: 0
    } : null;
    let bag = 0, grow = null, bump = 0, empty = 0, snubT = 0;
    for (const i of openSpots) items.set(i, {
        kind: "treat",
        n: 1,
        age: 9
    });
    const isPower = k => !!(G.powers && G.powers[k]);
    const stat = {
        found: 0,
        eaten: 0,
        free: 0,
        regrown: 0,
        used: []
    };
    const TR = {
        items: items,
        hidden: hidden,
        held: held,
        live: live,
        stat: stat,
        sniff: S,
        get bag() {
            return bag;
        },
        set bag(v) {
            bag = v;
        },
        get grow() {
            return grow;
        },
        keys: () => [ ...new Set([ ...openSpots, ...items.keys() ]) ],
        moved(from) {
            if (S && from === S.wall) S.done = true;
            const v = hidden.get(from);
            if (!v) return;
            hidden.delete(from);
            const m = /^treat(\d*)$/.exec(v);
            items.set(from, m ? {
                kind: "treat",
                n: +(m[1] || 1),
                age: 0
            } : {
                kind: v,
                n: 1,
                age: 0
            });
            const c = mid(from);
            env.burst(c.x, c.y);
            if (env.sound) env.sound("found");
        },
        wants: g => !g.won && g.st !== "saved" && g.st !== "dead",
        feed(g) {
            if (g.won) return true;
            if (TR.free()) {
                g.won = true;
                stat.free++;
                env.pop(g.x, g.y, "ooh, flowers!");
                return true;
            }
            if (bag > 0) {
                bag--;
                g.won = true;
                g.eatT = 1.4;
                bump = .5;
                stat.eaten++;
                fly.push({
                    g: g,
                    t: 0,
                    x: env.hero().x,
                    y: env.hero().y - .5
                });
                env.pop(g.x, g.y, "−1");
                env.pop(g.x, g.y - .5, "crunch!");
                if (env.sound) env.sound("eat");
                return true;
            }
            if (S && !S.done && g.sniffs) return false;
            if ([ ...items ].some(([i, o]) => o.kind === "treat" && Math.hypot(mid(i).x - g.x, mid(i).y - g.y) < 2.5)) return false;
            g.face = Math.sign(g.x - env.hero().x) || -g.face;
            empty = .8;
            if (snubT <= 0) {
                snubT = 3;
                env.pop(g.x, g.y, "hmph");
                if (env.snub) env.snub(g);
            }
            return false;
        },
        free: () => Object.keys(live).some(id => live[id] > 0 && G.powers[id].free),
        has: id => held.includes(id),
        on: id => (live[id] || 0) > 0,
        left: id => live[id] || 0,
        use(id, x, y) {
            if (TR.on(id)) return true;
            const k = held.indexOf(id);
            if (k < 0) return false;
            held.splice(k, 1);
            const P = G.powers[id];
            if (P.secs) live[id] = P.secs;
            stat.used.push(id);
            bump = .5;
            env.popBig(x, y, P.tag || P.name + "!");
            env.burst(x, y);
            if (env.sound) env.sound("power");
            return true;
        },
        step(dt) {
            bump = Math.max(0, bump - dt);
            empty = Math.max(0, empty - dt);
            snubT -= dt;
            for (const id in live) live[id] = Math.max(0, live[id] - dt);
            for (const f of fly) f.t += dt / .28;
            while (fly.length && fly[0].t >= 1) fly.shift();
            const h = env.hero();
            for (const [i, it] of items) {
                it.age += dt;
                const c = mid(i);
                if (it.age > .4 && Math.hypot(h.x - c.x, h.y - c.y) < .6) {
                    items.delete(i);
                    bump = .5;
                    stat.found++;
                    if (it.kind === "treat") {
                        bag += it.n;
                        env.pop(c.x, c.y, "+" + it.n);
                        if (env.sound) env.sound("treat");
                    } else if (G.powers[it.kind].wear) {
                        live[it.kind] = 0;
                        held.push(it.kind);
                        TR.use(it.kind, h.x, h.y - .3);
                        if (env.gotPower) env.gotPower(it.kind, G.powers[it.kind]);
                    } else {
                        held.push(it.kind);
                        const P = G.powers[it.kind];
                        env.pop(c.x, c.y, P.name);
                        if (env.sound) env.sound("power");
                        if (env.gotPower) env.gotPower(it.kind, P);
                    }
                }
            }
            const want = env.goats().some(g => TR.wants(g)), showing = [ ...items.values() ].some(o => o.kind === "treat");
            if (want && !bag && !showing && openSpots.length) {
                if (!grow) {
                    let best = openSpots[0], bd = 1e9;
                    for (const i of openSpots) {
                        const c = mid(i), d = Math.hypot(c.x - h.x, c.y - h.y);
                        if (d > 1 && d < bd) {
                            bd = d;
                            best = i;
                        }
                    }
                    grow = {
                        i: best,
                        t: 0
                    };
                }
                if ((grow.t += dt) >= (C.regrow || 10)) {
                    items.set(grow.i, {
                        kind: "treat",
                        n: 1,
                        age: .2
                    });
                    const c = mid(grow.i);
                    env.burst(c.x, c.y);
                    stat.regrown++;
                    grow = null;
                }
            } else grow = null;
            if (S && !S.done) S.t += dt;
        },
        butt() {
            if (!S || S.done) return 0;
            const k = S.t % 2.6 - 2;
            return k > 0 && k < .5 ? Math.sin(k / .5 * Math.PI) : 0;
        },
        icon(ctx, kind, x, y, s) {
            const im = env.art(kind === "treat" ? G.art : G.powers[kind].art);
            if (!im) {
                ctx.fillStyle = "#c62839";
                ctx.beginPath();
                ctx.arc(x, y, s * .35, 0, 7);
                ctx.fill();
                return;
            }
            const w = s * im.width / im.height;
            ctx.drawImage(im, x - w / 2, y - s / 2, w, s);
        },
        draw(ctx, T, time) {
            for (const [i, it] of items) {
                const c = mid(i), k = Math.min(1, it.age / .35), up = it.age < .6 ? Math.sin(Math.min(1, it.age / .6) * Math.PI) * .55 : 0, bob = Math.sin(time * 3 + i) * .04, x = c.x * T, y = (c.y - up + bob) * T;
                ctx.fillStyle = "rgba(0,0,0,.2)";
                ctx.beginPath();
                ctx.ellipse(x, (c.y + .3) * T, T * .22, T * .08, 0, 0, 7);
                ctx.fill();
                const power = isPower(it.kind);
                if (power) {
                    ctx.save();
                    ctx.fillStyle = "rgba(255,250,220,.75)";
                    ctx.strokeStyle = "#8b5fc7";
                    ctx.lineWidth = Math.max(1.5, T / 28);
                    ctx.setLineDash([ T * .12, T * .08 ]);
                    ctx.lineDashOffset = -time * T * .3;
                    ctx.beginPath();
                    ctx.arc(x, y, T * .46 * k, 0, 7);
                    ctx.fill();
                    if (!G.drawn) ctx.stroke();
                    ctx.restore();
                    TR.icon(ctx, it.kind, x, y, T * .72 * k);
                    const fs = Math.max(9, T * .2);
                    ctx.save();
                    ctx.font = `700 ${fs}px Inter, system-ui, sans-serif`;
                    ctx.textAlign = "center";
                    ctx.textBaseline = "middle";
                    const n = G.powers[it.kind].name, w = ctx.measureText(n).width + fs, ty = (c.y + .62) * T;
                    ctx.fillStyle = "#fbf6e6";
                    ctx.strokeStyle = "#0b0805";
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.roundRect(x - w / 2, ty - fs * .75, w, fs * 1.5, fs * .75);
                    ctx.fill();
                    ctx.stroke();
                    ctx.fillStyle = "#1d1b18";
                    ctx.fillText(n, x, ty);
                    ctx.restore();
                } else for (const [dx, dy] of it.n > 1 ? [ [ -.16, -.04 ], [ .16, .06 ] ] : [ [ 0, 0 ] ]) TR.icon(ctx, "treat", x + dx * T, y + dy * T, T * .56 * k);
            }
            if (grow) {
                const c = mid(grow.i), k = grow.t / (C.regrow || 10);
                if (k > .5) {
                    ctx.save();
                    ctx.globalAlpha = .75;
                    TR.icon(ctx, "treat", c.x * T, c.y * T + T * .1, T * .4 * (k - .4));
                    ctx.restore();
                }
            }
            if (S && !S.done) {
                const w = mid(S.wall);
                ctx.save();
                ctx.strokeStyle = G.scent || "#e8862a";
                ctx.lineWidth = Math.max(2, T / 18);
                ctx.lineCap = "round";
                for (let n = 0; n < 3; n++) {
                    const p = (time * .5 + n / 3) % 1, y0 = w.y + (n - 1) * .24;
                    ctx.globalAlpha = Math.sin(p * Math.PI) * .85;
                    ctx.beginPath();
                    for (let j = 0; j <= 8; j++) {
                        const u = j / 8 * .55 + p * .55, x = (w.x - S.push[0] * (.3 + u)) * T, y = (y0 - S.push[1] * (.3 + u) - p * .25 + Math.sin(u * 13 + time * 4) * .05) * T;
                        j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
                    }
                    ctx.stroke();
                }
                ctx.restore();
            }
        },
        drawOver(ctx, T) {
            for (const f of fly) {
                const x = f.x + (f.g.x - f.x) * f.t, y = f.y + (f.g.y - .3 - f.y) * f.t - Math.sin(f.t * Math.PI) * .4;
                TR.icon(ctx, "treat", x * T, y * T, T * .42 * (1 - f.t * .4));
            }
        },
        drawWant(ctx, T, x, y, time) {
            const r = T * .23, yy = y - r + Math.sin(time * 3 + x) * T * .02;
            ctx.save();
            ctx.fillStyle = "#fff";
            ctx.strokeStyle = "#0b0805";
            ctx.lineWidth = Math.max(1.3, T / 34);
            ctx.beginPath();
            ctx.arc(x - r * .5, yy + r * 1.25, r * .2, 0, 7);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(x, yy, r, 0, 7);
            ctx.fill();
            ctx.stroke();
            TR.icon(ctx, "treat", x, yy, r * 1.45);
            ctx.restore();
        },
        drawBar(ctx, x, y, h, fs) {
            const x0 = x, big = 1 + bump * .5, txt = String(bag);
            ctx.save();
            ctx.font = `800 ${fs * 1.12}px Inter, system-ui, sans-serif`;
            const w = h * 1.15 + ctx.measureText(txt).width + h * .35;
            ctx.fillStyle = empty > 0 ? "#e8335f" : bump > 0 ? "#f2c230" : "#fbf6e6";
            ctx.strokeStyle = "#0b0805";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, h / 2);
            ctx.fill();
            ctx.stroke();
            ctx.globalAlpha = bag ? 1 : .55;
            TR.icon(ctx, "treat", x + h * .6, y + h / 2, h * .86 * big);
            ctx.globalAlpha = 1;
            ctx.fillStyle = empty > 0 ? "#fff" : "#1d1b18";
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.fillText(txt, x + h * 1.12, y + h / 2 + .5);
            x += w + 5;
            for (const [id, run] of [ ...Object.keys(live).filter(id => live[id] > 0).map(id => [ id, live[id] / G.powers[id].secs ]), ...held.map(id => [ id, null ]) ]) {
                const r = h * .54, cx = x + r, cy = y + h / 2;
                ctx.fillStyle = run != null ? "#f2c230" : "#fbf6e6";
                ctx.strokeStyle = "#0b0805";
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(cx, cy, r, 0, 7);
                ctx.fill();
                ctx.stroke();
                TR.icon(ctx, id, cx, cy, h * .88);
                if (run != null) {
                    ctx.strokeStyle = "#e8335f";
                    ctx.lineWidth = Math.max(2.5, h * .13);
                    ctx.beginPath();
                    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + run * 6.283);
                    ctx.stroke();
                }
                x += r * 2 + 4;
            }
            ctx.restore();
            return x - x0;
        }
    };
    return TR;
};