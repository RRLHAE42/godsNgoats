(() => {
    const IMG = {}, load = s => {
        if (!s || IMG[s]) return IMG[s];
        const im = new Image;
        im.onload = () => {
            im.ok = true;
            VIEW.fresh++;
        };
        im.src = s;
        return IMG[s] = im;
    }, art = s => {
        const im = load(s);
        return im && im.ok ? im : null;
    };
    const COLORS = [ "#ffb000", "#a259ff" ], INK = "#0b0805", hash = (x, y) => (x * 73856093 ^ y * 19349663) >>> 0;
    let ctx, T = 40, B, A, time = 0, pops = [], thoughts = [], flash = 0, shake = 0, gate = [ 0, 0 ], still = null, stillKey = "", petals = [];
    function sprite(k, t = 0) {
        const a = A.sprites[k];
        if (!a) return null;
        return art(a.f[a.f.length > 1 ? Math.floor(t * (a.fps || 6)) % a.f.length : 0]);
    }
    const lined = new Map;
    function outline(im, color, h) {
        const key = im.src + color + Math.round(h);
        if (lined.has(key)) return lined.get(key);
        const k = 2, w = h * im.width / im.height, r = Math.max(2.2, h * .042), c = document.createElement("canvas"), m = document.createElement("canvas"), pad = Math.ceil(r + 2);
        c.width = m.width = Math.ceil((w + pad * 2) * k);
        c.height = m.height = Math.ceil((h + pad * 2) * k);
        const x = c.getContext("2d"), y = m.getContext("2d");
        y.scale(k, k);
        y.drawImage(im, pad, pad, w, h);
        y.globalCompositeOperation = "source-in";
        y.fillStyle = color;
        y.fillRect(0, 0, m.width, m.height);
        x.scale(k, k);
        for (let i = 0; i < 16; i++) {
            const a = i / 16 * 6.283;
            x.drawImage(m, Math.cos(a) * r, Math.sin(a) * r, m.width / k, m.height / k);
        }
        x.drawImage(im, pad, pad, w, h);
        const o = {
            c: c,
            w: c.width / k,
            h: c.height / k,
            pad: pad
        };
        if (lined.size > 80) lined.clear();
        lined.set(key, o);
        return o;
    }
    function feet(im, x, y, h, flip, alpha = 1, color) {
        if (!im) return false;
        ctx.save();
        ctx.globalAlpha *= alpha;
        ctx.translate(x, y);
        if (flip) ctx.scale(-1, 1);
        if (color) {
            const o = outline(im, color, h);
            ctx.drawImage(o.c, -o.w / 2, -h - o.pad, o.w, o.h);
        } else {
            const w = h * im.width / im.height;
            ctx.drawImage(im, -w / 2, -h, w, h);
        }
        ctx.restore();
        return true;
    }
    const fit = (im, x, y, w, h) => {
        if (!im) return;
        const k = Math.min(w / im.width, h / im.height), a = im.width * k, b = im.height * k;
        ctx.drawImage(im, x + (w - a) / 2, y + (h - b) / 2, a, b);
    };
    const shadow = (x, y, r) => {
        ctx.fillStyle = "rgba(0,0,0,.18)";
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * .35, 0, 0, 7);
        ctx.fill();
    };
    const mono = (s, w = 700) => `${w} ${s}px Inter, system-ui, sans-serif`;
    function drawStill() {
        const S = A[B.season], main = ctx, pond = B.season === "winter" ? "frozen" : B.god.winter && B.seasonT <= 5 && B.state === "play" ? "freezing" : "summer";
        const floors = [ S.ground.path, ...Object.values(S.ground.on) ].flatMap(n => Array.isArray(n) ? n : FLOORS.files(n)).filter(f => FLOORS.get(f)).length, d = VIEW.dpr, key = [ B.season, pond, T, d, VIEW.fresh, floors, A.key ? A.key(B) : "" ].join();
        if (key !== stillKey) {
            stillKey = key;
            still = still || document.createElement("canvas");
            const w = Math.ceil(B.W * T * d), h = Math.ceil(B.H * T * d);
            if (still.width !== w || still.height !== h) {
                still.width = w;
                still.height = h;
            }
            ctx = still.getContext("2d");
            ctx.setTransform(d, 0, 0, d, 0, 0);
            ctx.fillStyle = S.back;
            ctx.fillRect(0, 0, B.W * T, B.H * T);
            FLOORS.paint(ctx, {
                T: T,
                W: B.W,
                H: B.H,
                path: S.ground.path,
                on: S.ground.on,
                kind: (x, y) => B.grid[y * B.W + x],
                wall: (x, y) => B.at(x, y) === "wall"
            });
            if (A.walls) A.walls(ctx, B, T, {
                art: art,
                fit: fit,
                time: time
            }); else for (let y = 0; y < B.H; y++) for (let x = 0; x < B.W; x++) if (B.at(x, y) === "wall" && !B.pens.some(b => PENS.onRing(b, x, y))) {
                ctx.fillStyle = S.hedgeBase;
                ctx.fillRect(x * T, y * T + T * .15, T + .5, T * .75);
                fit(art(S.hedge[hash(Math.min(x, B.W - 1 - x), y) % S.hedge.length]), x * T - T * .04, y * T - T * .02, T * 1.08, T * 1.04);
            }
            const isPond = (x, y) => B.at(x, y) === "pond";
            if (!A.drawPonds) for (let y = 0; y < B.H; y++) for (let x = 0; x < B.W; x++) if (isPond(x, y)) PONDS.draw(ctx, isPond, x, y, T, pond);
            if (A.stillExtra) A.stillExtra(ctx, B, T, {
                art: art,
                fit: fit
            });
            for (let y = 0; y < B.H; y++) for (let x = 0; x < B.W; x++) if (B.at(x, y) === "fence") PENS.drawFence(ctx, art, B.season, x, y, T, [ "wall", "pond" ].includes(B.at(x, y - 1)) || [ "wall", "pond" ].includes(B.at(x, y + 1)));
            ctx = main;
        }
        ctx.drawImage(still, 0, 0, B.W * T, B.H * T);
    }
    function drawPens(dt) {
        B.pens.forEach((b, i) => {
            const near = B.players.some(p => B.mayPen(p, i) && Math.hypot(p.x - b.door.x - .5, p.y - b.door.y - .5) < 1.5) || B.goats.some(g => g.st === "exit" && g.door === i || B.roles[i] === "hound" && B.players[i].sleep > 0 || (g.st === "homing" || g.st === "herded") && g.door === i && Math.hypot(g.x - b.door.x - .5, g.y - b.door.y - .5) < 1.3);
            gate[i] += ((near ? 1 : 0) - gate[i]) * Math.min(1, dt * 9);
            ctx.save();
            if (i) {
                ctx.translate(B.W * T, 0);
                ctx.scale(-1, 1);
            }
            PENS.drawPen(ctx, art, B.season, B.pens[0], T, gate[i]);
            ctx.restore();
            if (A.inPen) A.inPen(ctx, B, i, T, {
                art: art,
                fit: fit,
                feet: feet,
                shadow: shadow,
                time: time
            });
            const mine = B.players.find(p => B.mayPen(p, i));
            if (!mine) return;
            const x = (b.x + (i ? 2.42 : -.42)) * T, y = (b.y - .62) * T, w = T * .62 * (i ? -1 : 1);
            ctx.save();
            ctx.strokeStyle = INK;
            ctx.lineWidth = Math.max(2, T / 14);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(x, y + T * .5);
            ctx.lineTo(x, y - T * .42);
            ctx.stroke();
            ctx.fillStyle = COLORS[mine.i];
            ctx.lineJoin = "round";
            const f = Math.sin(time * 3 + i) * T * .04;
            ctx.beginPath();
            ctx.moveTo(x, y - T * .42);
            ctx.lineTo(x + w, y - T * .22 + f);
            ctx.lineTo(x, y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        });
    }
    function drawShrine() {
        const i = B.grid.indexOf("shrine");
        if (i < 0) return;
        const x = i % B.W, y = i / B.W | 0, ready = !B.shrineT;
        ctx.save();
        if (ready) {
            ctx.fillStyle = `rgba(255,205,40,${.5 + .22 * Math.sin(time * 3)})`;
            ctx.beginPath();
            ctx.ellipse((x + 1) * T, (y + 1.8) * T, T * 1.02, T * .32, 0, 0, 7);
            ctx.fill();
        } else shadow((x + 1) * T, (y + 1.84) * T, T * .94);
        if (!ready) ctx.globalAlpha = .72;
        fit(art(A[B.season].shrine), x * T - T * .04, y * T - T * .1, T * 2.08, T * 2.1);
        ctx.restore();
        if (!ready) dial((x + 1) * T, (y + 1) * T, T * .42, 1 - B.shrineT / B.T.shrineRest, "#f2c230");
    }
    function dial(x, y, r, k, color) {
        ctx.save();
        ctx.fillStyle = "rgba(11,8,5,.62)";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = r * .34;
        ctx.beginPath();
        ctx.arc(x, y, r * .72, -Math.PI / 2, -Math.PI / 2 + k * 6.283);
        ctx.stroke();
        ctx.restore();
    }
    function ring(x, y, r, line, fill, dash = true) {
        ctx.save();
        if (fill) {
            ctx.fillStyle = fill;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, 7);
            ctx.fill();
        }
        if (dash) {
            ctx.setLineDash([ T * .25, T * .18 ]);
            ctx.lineDashOffset = -time * T * .9;
        }
        ctx.strokeStyle = line;
        ctx.lineWidth = Math.max(2, T / 14);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.stroke();
        ctx.restore();
    }
    function under() {
        const o = B.per;
        if (o && !o.gone && !o.scene) {
            ring(o.x * T, o.y * T, o.radius * T, "rgba(60,130,40,.75)", "rgba(120,190,70,.16)");
            ctx.fillStyle = "#d9577a";
            ctx.font = mono(T * .4);
            ctx.textAlign = "center";
            for (let i = 0; i < 3; i++) {
                const a = -time * .6 + i * 2.09;
                ctx.fillText("✿", (o.x + Math.cos(a) * o.radius * .82) * T, (o.y + Math.sin(a) * o.radius * .82) * T);
            }
        }
        for (const p of B.players) {
            if (p.role === "siren" && p.sing && !p.chomp) {
                const r = B.T.siren.hear * (p.loud > 0 ? 1.6 : 1) * T;
                ring(p.x * T, p.y * T, r, "rgba(170,30,90,.8)", "rgba(214,40,110,.13)");
                ctx.fillStyle = "#1d1b18";
                ctx.font = mono(T * .46);
                ctx.textAlign = "center";
                for (let i = 0; i < 4; i++) {
                    const a = time * .9 + i * 1.57, q = r * (.45 + .4 * ((time * .5 + i * .25) % 1));
                    ctx.fillText(i % 2 ? "♪" : "♫", p.x * T + Math.cos(a) * q, p.y * T + Math.sin(a) * q);
                }
            }
            if (p.role === "hound" && p.howl > 0) {
                const k = 1 - p.howl / .8;
                ring(p.x * T, p.y * T, B.T.hound.howl * T * (.3 + k * .7), `rgba(20,140,130,${1 - k})`, `rgba(60,220,200,${.2 * (1 - k)})`, false);
            }
            ctx.save();
            ctx.globalAlpha = .9;
            ctx.strokeStyle = COLORS[p.i];
            ctx.lineWidth = Math.max(3, T / 10);
            ctx.beginPath();
            ctx.ellipse(p.x * T, (p.y + .34) * T, T * .42, T * .17, 0, 0, 7);
            ctx.stroke();
            ctx.restore();
        }
        for (const g of B.goats) if (g.st === "lured") {
            const p = B.players[g.to], x = p.x * T, y = p.y * T, a = g.x * T, b = g.y * T, d = Math.hypot(a - x, b - y) || 1, n = 12;
            ctx.save();
            ctx.strokeStyle = "rgba(194,24,91,.8)";
            ctx.lineWidth = Math.max(2, T / 12);
            ctx.setLineDash([ T * .18, T * .12 ]);
            ctx.lineDashOffset = time * T * 2;
            ctx.beginPath();
            for (let i = 0; i <= n; i++) {
                const k = i / n, w = Math.sin(k * 9 - time * 10) * T * .12 * Math.sin(k * Math.PI);
                ctx[i ? "lineTo" : "moveTo"](x + (a - x) * k - (b - y) / d * w, y - T * .3 * (1 - k) + (b - y) * k + (a - x) / d * w);
            }
            ctx.stroke();
            ctx.restore();
        }
    }
    function goat(g) {
        if (g.st === "eaten") return;
        if (g.st === "gold") return A.goldGoat(ctx, g, B, T, {
            sprite: sprite,
            feet: feet,
            time: time,
            color: COLORS[g.by]
        });
        const x = g.x * T, y = (g.y + .3) * T, down = g.st === "faint", scared = [ "lured", "bolt", "herded" ].includes(g.st) || g.fear > 55, hop = g.hopT > 0 ? Math.abs(Math.sin(g.hopT * 12)) * T * .2 : 0;
        const small = g.st === "in" ? A.inPenSize || .92 : 1;
        shadow(x, y, T * .3 * small);
        if (g.st === "follow") {
            ctx.save();
            ctx.strokeStyle = COLORS[g.of];
            ctx.lineWidth = Math.max(2, T / 14);
            ctx.beginPath();
            ctx.ellipse(x, y + T * .02, T * .34, T * .13, 0, 0, 7);
            ctx.stroke();
            ctx.restore();
        }
        const k = A.goatKind ? A.goatKind(g, B) : "goat", im = down ? sprite(k + "Faint") : scared ? sprite(k + "Scared") : g.moving > 0 ? sprite(k + "Walk", time + g.id * .13) : sprite(k + "Idle"), h = T * (down ? A.goatLying : A.goatTall) * small;
        feet(im, x + (scared ? Math.sin(time * 60) * T * .025 : 0), y - hop, h, g.face < 0);
        if (g.st === "idle") {
            const c = art(A.treat);
            if (c && g.won < 0 && B.roles.includes("shepherd")) {
                const b = y - h - T * .02 - Math.abs(Math.sin(time * 3 + g.id)) * T * .04;
                ctx.save();
                ctx.globalAlpha = .92;
                ctx.fillStyle = "#fbf6e6";
                ctx.strokeStyle = INK;
                ctx.lineWidth = Math.max(1.5, T / 26);
                ctx.beginPath();
                ctx.arc(x, b - T * .14, T * .2, 0, 7);
                ctx.fill();
                ctx.stroke();
                ctx.drawImage(c, x - T * .14, b - T * .28, T * .28, T * .28);
                ctx.restore();
            }
        }
        if (down) {
            ctx.strokeStyle = "#2f7d3a";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(x, y - h * .45, T * .42, -Math.PI / 2, -Math.PI / 2 + (1 - g.t / g.tMax) * 6.283);
            ctx.stroke();
        }
        if (g.fear > 4 && g.st === "follow") {
            const w = T * .6, b = Math.max(3, T / 10);
            ctx.fillStyle = "rgba(0,0,0,.35)";
            ctx.fillRect(x - w / 2, y - h - b - 2, w, b);
            ctx.fillStyle = g.fear > 60 ? "#d2452b" : "#e3b23c";
            ctx.fillRect(x - w / 2, y - h - b - 2, w * g.fear / 100, b);
        }
    }
    function tag(p, x, top) {
        thoughts.push([ p, x, top ]);
        ctx.save();
        ctx.font = mono(T * .34, 800);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const r = T * .23;
        top -= r * 1.1;
        ctx.fillStyle = COLORS[p.i];
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(2, T / 18);
        ctx.beginPath();
        ctx.arc(x, top, r, 0, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = p.i ? "#fff" : "#1d1b18";
        ctx.fillText(p.i + 1, x, top + T * .015);
        ctx.restore();
    }
    function thought(p, x, top) {
        const m = p.mind;
        if (!B.cpu || p.i !== 1 || !m || B.state !== "play" || p.sleep > 0) return;
        const r = T * .3, side = x + r * 3.4 > B.W * T ? -1 : 1, cx = x + side * T * .62, cy = Math.max(r + 2, top - T * .32);
        ctx.save();
        ctx.fillStyle = "#fbf6e6";
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.5, T / 24);
        ctx.beginPath();
        ctx.arc(x + side * T * .29, cy + r * .62, r * .2, 0, 7);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, 7);
        ctx.fill();
        ctx.stroke();
        if (m.k === "home" || m.k === "guard") {
            const a = cx - r * .3, b = cy - r * .55;
            ctx.fillStyle = COLORS[p.i];
            ctx.beginPath();
            ctx.moveTo(a, b);
            ctx.lineTo(a + r * .95, b + r * .35);
            ctx.lineTo(a, b + r * .7);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(a, b);
            ctx.lineTo(a, b + r * 1.2);
            ctx.stroke();
        } else {
            const im = m.k === "carrot" ? art(A.treat) : m.k === "gift" ? art(A.gifts[m.o && m.o.kind] || A.treat) : m.k === "spring" ? art(A.carry && A.carry.jug) : sprite(m.k === "gold" ? "gold" : (A.goatKind ? A.goatKind(m.o, B) : "goat") + "Idle");
            fit(im, cx - r * .74, cy - r * .74, r * 1.48, r * 1.48);
        }
        ctx.restore();
    }
    function player(p) {
        const x = p.x * T, c = COLORS[p.i];
        if (p.role === "shepherd") {
            const y = (p.y + .32) * T - p.lift * T * .38, h = T * 1.18, up = p.walk > 0 && p.vy < -.3 && -p.vy > Math.abs(p.vx) * .8;
            shadow(x, (p.y + .32) * T, T * .32);
            feet(p.walk > 0 ? sprite(up ? "shepBack" : "shepWalk", p.walk) : sprite("shepStand"), x, y, h, !up && p.face < 0 && p.walk > 0, 1, c);
            if (p.crown > 0 && A.crown && (p.crown > 2 || Math.sin(time * 14) > -.4)) {
                const im = art(A.crown), w = T * .7;
                if (im) ctx.drawImage(im, x - w / 2, y - T * 1.32, w, w * .7);
            }
            if (p.jug && A.carry) {
                const im = art(A.carry.jug);
                if (im) ctx.drawImage(im, x + (p.face < 0 ? -.72 : .18) * T, y - T * .62, T * .54, T * .54);
            }
            tag(p, x, y - h - (p.crown > 0 ? T * .16 : 0));
            return;
        }
        if (A[p.role]) return A[p.role](ctx, p, B, T, {
            art: art,
            sprite: sprite,
            feet: feet,
            shadow: shadow,
            tag: tag,
            dial: dial,
            time: time,
            color: c
        });
        const y = (p.y + .45) * T, busy = p.chomp > 0, near = B.goats.some(g => g.st === "lured" && g.to === p.i && Math.hypot(g.x - p.x, g.y - p.y) < 1.5), pose = p.stare > 0 ? "sirenIdle" : busy ? "sirenEat" : near ? "sirenChomp" : p.sing ? "sirenSing" : p.walk > 0 ? "sirenWander" : "sirenIdle";
        shadow(x, y - T * .07, T * .4);
        const big = busy ? 1 + .14 * Math.sin(p.chomp * 12) : 1, h = T * 1.5;
        ctx.save();
        ctx.translate(x, y + (p.sing ? Math.sin(time * 5) * T * .04 : 0));
        ctx.scale(big, big);
        feet(sprite(pose + (A.sprites2 && p.i && B.duel === "siren-siren" ? "2" : ""), time), 0, 0, h, pose === "sirenWander" && p.face < 0, 1, c);
        ctx.restore();
        if (p.full > 0 && !busy) {
            dial(x + T * .55, y - T * .5, T * .21, 1 - p.full / B.T.siren.full, "#ff7ba8");
        }
        if (p.stare > 0) {
            const n = art(A.narcissus);
            if (n) ctx.drawImage(n, x + T * .22, y - T * .5, T * .6, T * .6);
            ctx.fillStyle = "#e8335f";
            ctx.font = mono(T * .34);
            ctx.textAlign = "center";
            for (let i = 0; i < 3; i++) {
                const q = (time * .6 + i / 3) % 1;
                ctx.globalAlpha = 1 - q;
                ctx.fillText("♥", x + Math.sin(i * 2 + time) * T * .3, y - T * (1.2 + q * .6));
            }
            ctx.globalAlpha = 1;
        }
        tag(p, x, y - h);
    }
    function persephone(o) {
        const x = o.x * T, y = (o.y + .45) * T, s = o.scene;
        if (o.gone && !s) return;
        if (!s || s.t > .3) shadow(x, y - T * .07, T * .38);
        if (A.visitor) return A.visitor(ctx, o, B, T, {
            sprite: sprite,
            feet: feet,
            time: time
        });
        if (s && s.k === "leave") {
            if (s.t < 1.3) feet(sprite("hadesKiss"), x, y, T * 1.75); else feet(sprite("hadesPoof"), x, y, T * 1.7 * (1 + (s.t - 1.3) * .3), false, Math.max(0, 1 - (s.t - 1.3) / .9));
            return;
        }
        if (s && s.k === "back") {
            feet(sprite(s.t < .5 ? "hadesPoof" : "comesBack"), x, y, T * 1.7, false, Math.min(1, s.t * 4));
            return;
        }
        if (o.poseT > 0) feet(sprite("spawnGoats"), x, y, T * 1.6); else feet(sprite("persephoneWalk", time), x, y, T * 1.35, o.dir < 0);
    }
    function drawPops(dt) {
        for (const p of pops) {
            p.t += dt;
            const k = Math.min(1, p.t * 9), a = Math.max(0, Math.min(1, (p.life - p.t) * 3)), s = T * (p.big ? .42 : .33);
            ctx.save();
            ctx.globalAlpha = a;
            ctx.font = mono(s, 800);
            const w = ctx.measureText(p.text).width + s * (p.im ? 1.75 : .9), h = s * 1.55;
            let x = p.x * T, y = (p.y - .75 - p.t * .35) * T;
            x = Math.max(w / 2 + 3, Math.min(B.W * T - w / 2 - 3, x));
            y = Math.max(h / 2 + 2, y);
            ctx.translate(x, y);
            ctx.scale(k, k);
            ctx.fillStyle = p.bg || "#fbf6e6";
            ctx.strokeStyle = INK;
            ctx.lineWidth = Math.max(2, T / 20);
            ctx.beginPath();
            ctx.roundRect(-w / 2, -h / 2, w, h, h / 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = p.fg || "#1d1b18";
            ctx.textBaseline = "middle";
            ctx.textAlign = "left";
            ctx.fillText(p.text, -w / 2 + s * .45, s * .04);
            if (p.im && art(p.im)) ctx.drawImage(art(p.im), w / 2 - s * 1.35, -s * .5, s, s);
            ctx.restore();
        }
        pops = pops.filter(p => p.t < p.life);
    }
    const pop = (x, y, text, o = {}) => {
        pops.push({
            x: x,
            y: y,
            text: text,
            t: 0,
            life: 1.1,
            ...o
        });
        if (pops.length > 14) pops.shift();
    };
    function events() {
        const W = A.words;
        for (const e of B.events) {
            const c = e.p != null ? {
                bg: COLORS[e.p],
                fg: e.p ? "#fff" : "#1d1b18"
            } : {};
            if (e.k === "gild") {
                pop(e.x, e.y, "+1", {
                    ...c,
                    big: true
                });
            } else if (e.k === "rage") {
                pop(e.x, e.y - .6, W.rage, {
                    bg: "#2f8f2a",
                    fg: "#fff",
                    big: true,
                    life: 1.5
                });
                shake = .35;
            } else if (e.k === "fill" || e.k === "splash") pop(e.x, e.y, W[e.k], {
                ...c,
                life: 1.5
            }); else if (e.k === "scream" || e.k === "smash") pop(e.x, e.y - .9, W[e.k], {
                life: 1.1
            }); else if (e.k === "eat") {
                pop(e.x, e.y, "+1", {
                    ...c,
                    big: true
                });
                shake = .25;
            } else if (e.k === "home") pop(e.x, e.y, "+1", {
                ...c,
                big: true
            }); else if (e.k === "spend") pop(e.x, e.y, "-1", {
                im: A.treat
            }); else if (e.k === "carrot") pop(e.x, e.y, "+1", {
                im: A.treat
            }); else if (e.k === "steal") pop(e.x, e.y - .5, W.steal, c); else if (e.k === "fence") pop(e.x, e.y, W.fence, {
                life: 1.9
            }); else if (e.k === "need") pop(e.x, e.y, W.need, {
                im: A.treat,
                life: 1.3
            }); else if (e.k === "faint") {
                if (pops.length < 6) pop(e.x, e.y, "faint!", {
                    life: .8
                });
            } else if (e.k === "gift") pop(e.x, e.y, W[e.what], {
                ...c,
                big: true,
                life: 1.8
            }); else if (e.k === "winter" || e.k === "thaw") {
                flash = 1.2;
                pop(B.W / 2, B.H / 2, W[e.k], {
                    big: true,
                    life: 1.8
                });
            } else if (e.k === "shrine") pop(e.x, e.y, W.shrine, {
                ...c,
                life: 1.4
            }); else if (e.k === "last") pop(B.W / 2, B.H / 2 - 1, W.last, {
                big: true,
                life: 2.6
            }); else if (e.k === "born") pop(e.x, e.y, W.born, {
                life: 1
            }); else if (e.k === "more") pop(B.W / 2, 1.6, W.more, {
                life: 1.4
            }); else if (e.k === "wake" || e.k === "sleep" || e.k === "free" || e.k === "arrive") pop(e.x, e.y, W[e.k], {
                life: 1.6
            });
            if (VIEW.sound) VIEW.sound(e);
        }
        B.events.length = 0;
    }
    function draw(c, b, tile, dt) {
        ctx = c;
        B = b;
        T = tile;
        time += dt;
        flash = Math.max(0, flash - dt);
        shake = Math.max(0, shake - dt);
        events();
        ctx.save();
        if (shake > 0) ctx.translate(Math.sin(time * 90) * shake * 6, Math.cos(time * 70) * shake * 4);
        drawStill();
        drawPens(dt);
        drawShrine();
        if (A.over) A.over(ctx, B, T, {
            art: art,
            fit: fit,
            time: time
        });
        for (const k of B.carrots) {
            const x = k.x * T, y = k.y * T;
            if (!B.roles.includes("shepherd")) break;
            if (k.t) {
                if (k.t < 1.5) {
                    ctx.save();
                    ctx.globalAlpha = 1 - k.t / 1.5;
                    fit(art(A.treat), x - T * .28, y - T * .28, T * .56, T * .56);
                    ctx.restore();
                }
                continue;
            }
            shadow(x, y + T * .24, T * .22);
            fit(art(A.treat), x - T * .3, y - T * .34 + Math.sin(time * 3 + k.x) * T * .03, T * .6, T * .6);
        }
        if (B.gift) {
            const x = B.gift.x * T, y = B.gift.y * T, r = T * (.5 + .06 * Math.sin(time * 5));
            ctx.save();
            ctx.fillStyle = "rgba(255,225,90,.55)";
            ctx.strokeStyle = "#b07a00";
            ctx.lineWidth = Math.max(2, T / 18);
            ctx.beginPath();
            ctx.arc(x, y, r, 0, 7);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
            fit(art(A.gifts[B.gift.kind]), x - T * .4, y - T * .42, T * .8, T * .8);
        }
        under();
        const all = [ ...B.goats.map(g => ({
            y: g.y,
            f: () => goat(g)
        })), ...B.players.map(p => ({
            y: p.y + .1,
            f: () => player(p)
        })) ];
        if (A.others) A.others(B, T, all, {
            sprite: sprite,
            feet: feet,
            shadow: shadow,
            time: time,
            ctx: ctx,
            art: art
        });
        if (B.per) all.push({
            y: B.per.y,
            f: () => persephone(B.per)
        });
        all.sort((a, b) => a.y - b.y).forEach(o => o.f());
        for (const q of thoughts) thought(...q);
        thoughts = [];
        if (flash > 0) {
            ctx.fillStyle = B.season === "winter" ? `rgba(225,240,250,${.5 * flash})` : `rgba(255,235,150,${.4 * flash})`;
            ctx.fillRect(0, 0, B.W * T, B.H * T);
        }
        if (A.dark) A.dark(ctx, B, T, dt);
        drawPops(dt);
        ctx.restore();
    }
    function use(a) {
        A = a;
        stillKey = "";
        pops = [];
        for (const s of [ "summer", "winter" ]) if (A[s]) {
            A[s].hedge.forEach(load);
            load(A[s].shrine);
            [ A[s].ground.path, ...Object.values(A[s].ground.on) ].forEach(n => Array.isArray(n) ? n.forEach(FLOORS.get) : FLOORS.preload([ n ]));
        }
        for (const s of Object.values(A.sprites)) s.f.forEach(load);
        [ A.treat, A.crown, A.narcissus, ...Object.values(A.gifts), ...A.more || [] ].forEach(load);
        PENS.files.filter(f => !/whole-pen/.test(f) && (A.winter || !/winter/.test(f))).forEach(load);
        if (A.page) for (const [k, v] of Object.entries(A.page)) document.documentElement.style.setProperty("--" + k, v);
    }
    function warm(god) {
        if (!window.PONDS || !god.winter || A.drawPonds) return;
        const b = BATTLE.make(god, [ "shepherd", "shepherd" ], 1), c = document.createElement("canvas");
        c.width = c.height = 8;
        const x = c.getContext("2d"), is = (u, v) => b.at(u, v) === "pond", l = [ "summer", "freezing", "frozen" ].flatMap(s => b.grid.map((k, i) => k === "pond" ? [ i % b.W, i / b.W | 0, s ] : 0).filter(Boolean));
        const next = () => {
            const q = l.shift();
            if (!q) return;
            PONDS.draw(x, is, q[0], q[1], 40, q[2]);
            setTimeout(next, 30);
        };
        setTimeout(next, 400);
    }
    const face = (src, box) => new Promise(ok => {
        const im = load(src), go = () => {
            const c = document.createElement("canvas");
            c.width = c.height = 96;
            const i = im, w = box[2] * i.width, h = box[3] * i.height, s = Math.max(w, h);
            c.getContext("2d").drawImage(i, box[0] * i.width - (s - w) / 2, box[1] * i.height - (s - h) / 2, s, s, 0, 0, 96, 96);
            try {
                ok(c.toDataURL());
            } catch (_) {
                ok(src);
            }
        };
        im.complete && im.naturalWidth ? go() : im.addEventListener("load", go);
    });
    window.VIEW = {
        warm: warm,
        face: face,
        draw: draw,
        use: use,
        art: art,
        load: load,
        COLORS: COLORS,
        IMG: IMG,
        fresh: 0,
        dpr: 1,
        sound: null,
        reset() {
            pops = [];
            gate = [ 0, 0 ];
            flash = 0;
            stillKey = "";
        }
    };
})();