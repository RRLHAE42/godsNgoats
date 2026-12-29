{
    const TUNE = {
        accel: 26,
        maxSpeed: 4.4,
        friction: 7,
        heroR: .3,
        thudSpeed: 2.9,
        thudFear: 48,
        thudRange: 3.2,
        followGap: .72,
        goatSpeed: 6.5,
        pickup: 1,
        scareRange: 2.6,
        scareRate: 85,
        touch: .62,
        calmRate: 14,
        shrineRate: 90,
        faintTime: 3,
        startle: 26,
        startleRange: 1.3,
        tiltMax: 22,
        tiltDead: 3
    };
    const cv = document.getElementById("game"), ctx = cv.getContext("2d");
    const $ = id => document.getElementById(id);
    const hud = {
        saved: $("saved"),
        alive: $("alive"),
        need: $("need"),
        msg: $("msg")
    };
    const overlay = $("overlay"), ovTitle = $("ovTitle"), ovText = $("ovText"), ovBtn = $("ovBtn");
    const IMG = {};
    function loadArt() {
        const all = {
            ...ASSETS.tiles,
            ...ASSETS.sprites
        };
        for (const k in all) {
            if (!all[k].src) continue;
            const im = new Image;
            im.onload = () => {
                IMG[k] = im;
            };
            im.src = all[k].src;
        }
    }
    loadArt();
    let L, grid, W, H, T = 40, hero, goats, monsters, trail, flock, state = "ready";
    let shake = 0, time = 0, popups = [];
    const keys = new Set;
    const input = {
        kx: 0,
        ky: 0,
        tx: 0,
        ty: 0,
        sx: 0,
        sy: 0
    };
    const KIND = {
        "#": "wall",
        ".": "floor",
        "~": "ledge",
        S: "shrine",
        P: "pen",
        "@": "floor",
        g: "floor"
    };
    function loadLevel(i) {
        L = LEVELS[i];
        H = L.map.length;
        W = L.map[0].length;
        grid = [];
        goats = [];
        trail = [];
        flock = [];
        popups = [];
        L.map.forEach((row, y) => [ ...row ].forEach((c, x) => {
            grid[y * W + x] = KIND[c] || "floor";
            if (c === "@") hero = {
                x: x + .5,
                y: y + .5,
                vx: 0,
                vy: 0,
                face: 0
            };
            if (c === "g") goats.push({
                x: x + .5,
                y: y + .5,
                fear: 0,
                st: "idle",
                t: 0,
                face: Math.random() * 6
            });
        }));
        monsters = L.monsters.map(m => ({
            ...m,
            x: m.path[0][0] + .5,
            y: m.path[0][1] + .5,
            seg: 0,
            dir: 1
        }));
        hud.need.textContent = L.need;
        $("levelName").textContent = L.name;
        if (state === "ready") ovText.textContent = L.blurb;
        resize();
        updateHud();
    }
    const tileAt = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? "wall" : grid[(y | 0) * W + (x | 0)];
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    function canSee(a, b) {
        const n = Math.ceil(dist(a, b) / .2);
        for (let i = 1; i < n; i++) if (tileAt(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n) === "wall") return false;
        return true;
    }
    const KEYMAP = {
        ArrowLeft: [ -1, 0 ],
        a: [ -1, 0 ],
        ArrowRight: [ 1, 0 ],
        d: [ 1, 0 ],
        ArrowUp: [ 0, -1 ],
        w: [ 0, -1 ],
        ArrowDown: [ 0, 1 ],
        s: [ 0, 1 ]
    };
    addEventListener("keydown", e => {
        const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (KEYMAP[k]) {
            keys.add(k);
            e.preventDefault();
        }
        if (state !== "play" && (k === "Enter" || k === " ")) {
            e.preventDefault();
            ovBtn.click();
        }
        if (k === "r" && state === "play") start();
    });
    addEventListener("keyup", e => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));
    let tiltBase = null, tiltSeen = false, tiltOn = false;
    function onTilt(e) {
        if (e.beta == null || e.gamma == null) return;
        tiltSeen = true;
        let b = e.beta, g = e.gamma;
        const ang = screen.orientation && screen.orientation.angle || window.orientation || 0;
        if (ang === 90) [b, g] = [ -g, b ]; else if (ang === -90 || ang === 270) [b, g] = [ g, -b ];
        if (rot) [b, g] = [ -g, b ];
        if (!tiltBase) tiltBase = {
            b: b,
            g: g
        };
        const f = v => {
            const a = Math.abs(v) < TUNE.tiltDead ? 0 : v - Math.sign(v) * TUNE.tiltDead;
            return Math.max(-1, Math.min(1, a / TUNE.tiltMax));
        };
        input.tx = f(g - tiltBase.g);
        input.ty = f(b - tiltBase.b);
    }
    addEventListener("gng-moved", () => {
        tiltBase = null;
        tiltSeen = false;
        input.tx = input.ty = input.sx = input.sy = 0;
    });
    async function askTilt() {
        if (tiltOn || !("DeviceOrientationEvent" in window)) return;
        try {
            if (typeof DeviceOrientationEvent.requestPermission === "function") {
                if (await DeviceOrientationEvent.requestPermission() !== "granted") return;
            }
            addEventListener("deviceorientation", onTilt);
            tiltOn = true;
        } catch (_) {}
    }
    function toLocal(x, y) {
        const r = cv.getBoundingClientRect(), sx = x - (r.left + r.width / 2), sy = y - (r.top + r.height / 2);
        const [lx, ly] = rot ? [ sy, -sx ] : [ sx, sy ];
        return {
            x: lx + W * T / 2,
            y: ly + H * T / 2
        };
    }
    let stick = null;
    cv.addEventListener("pointerdown", e => {
        if (e.pointerType === "mouse" || state !== "play") return;
        const p = toLocal(e.clientX, e.clientY);
        stick = {
            id: e.pointerId,
            x: p.x,
            y: p.y,
            cx: p.x,
            cy: p.y
        };
        cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener("pointermove", e => {
        if (!stick || e.pointerId !== stick.id) return;
        const p = toLocal(e.clientX, e.clientY);
        stick.cx = p.x;
        stick.cy = p.y;
        const dx = stick.cx - stick.x, dy = stick.cy - stick.y, r = 50, m = Math.hypot(dx, dy);
        const k = m > r ? r / m : 1;
        input.sx = dx * k / r;
        input.sy = dy * k / r;
    });
    const endStick = e => {
        if (stick && e.pointerId === stick.id) {
            stick = null;
            input.sx = input.sy = 0;
        }
    };
    cv.addEventListener("pointerup", endStick);
    cv.addEventListener("pointercancel", endStick);
    addEventListener("levelresume", () => {
        tiltBase = null;
    });
    window.GNG_RAW = {
        stick(x, y) {
            input.sx = x;
            input.sy = y;
        }
    };
    function moveInput() {
        let x = 0, y = 0;
        for (const k of keys) {
            x += KEYMAP[k][0];
            y += KEYMAP[k][1];
        }
        x += input.tx + input.sx;
        y += input.ty + input.sy;
        const m = Math.hypot(x, y);
        return m > 1 ? [ x / m, y / m ] : [ x, y ];
    }
    let rot = false;
    const isPhone = () => matchMedia("(pointer: coarse)").matches;
    function layout() {
        const was = rot;
        rot = isPhone() && innerHeight > innerWidth && overlay.hidden;
        document.body.classList.toggle("rot", rot);
        document.body.classList.toggle("phone", isPhone());
        if (was !== rot) tiltBase = null;
        if (L) resize();
    }
    function lockLandscape() {
        if (!isPhone()) return;
        const el = document.documentElement;
        try {
            const go = el.requestFullscreen ? el.requestFullscreen({
                navigationUI: "hide"
            }) : null;
            if (go && go.then) go.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape")).catch(() => {});
        } catch (_) {}
    }
    addEventListener("orientationchange", () => setTimeout(layout, 150));
    if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener("change", layout);
    function start() {
        loadLevel(0);
        state = "play";
        overlay.hidden = true;
        tiltBase = null;
        layout();
        say("Walk up to a goat to gather it.");
    }
    ovBtn.addEventListener("click", () => {
        askTilt();
        lockLandscape();
        start();
        setTimeout(() => {
            const touch = matchMedia("(pointer: coarse)").matches;
            $("controlsNote").textContent = tiltSeen ? "Tilt is on. Hold the phone the way you started to stand still." : touch ? "Tilt isn't available here, so drag anywhere on the maze to steer." : "Arrow keys or WASD to move. R restarts.";
        }, 1200);
    });
    function finish(won) {
        state = won ? "won" : "lost";
        const s = goats.filter(g => g.st === "saved").length;
        ovTitle.textContent = won ? "The herd is safe" : "Too many goats lost";
        ovText.textContent = won ? `You saved ${s} of ${goats.length} goats.` : `You needed ${L.need}. Keep the flock calm near the cliffs and the cyclops.`;
        ovBtn.textContent = "Play again";
        overlay.hidden = false;
    }
    let msgTimer = 0;
    function say(t) {
        hud.msg.textContent = t;
        msgTimer = 3.5;
    }
    function pop(x, y, t) {
        popups.push({
            x: x,
            y: y,
            t: t,
            life: 1.2
        });
    }
    function step(dt) {
        time += dt;
        if (msgTimer > 0 && (msgTimer -= dt) <= 0) hud.msg.textContent = "";
        const [ix, iy] = moveInput();
        hero.vx += ix * TUNE.accel * dt;
        hero.vy += iy * TUNE.accel * dt;
        const fr = Math.max(0, 1 - TUNE.friction * dt * (ix || iy ? .35 : 1));
        hero.vx *= fr;
        hero.vy *= fr;
        const sp = Math.hypot(hero.vx, hero.vy);
        if (sp > TUNE.maxSpeed) {
            hero.vx *= TUNE.maxSpeed / sp;
            hero.vy *= TUNE.maxSpeed / sp;
        }
        if (sp > .2) hero.face = Math.atan2(hero.vy, hero.vx);
        const hitX = moveAxis(hero, "x", hero.vx * dt), hitY = moveAxis(hero, "y", hero.vy * dt);
        const impact = Math.max(hitX, hitY);
        if (impact > TUNE.thudSpeed) thud();
        const last = trail[trail.length - 1];
        if (!last || Math.hypot(last.x - hero.x, last.y - hero.y) > .06) {
            trail.push({
                x: hero.x,
                y: hero.y
            });
            if (trail.length > 600) trail.shift();
        }
        for (const m of monsters) moveMonster(m, dt);
        for (const g of goats) {
            if (g.st === "dead" || g.st === "saved") continue;
            let scared = false;
            for (const m of monsters) {
                const d = dist(g, m);
                if (d < TUNE.scareRange && canSee(m, g)) {
                    g.fear += TUNE.scareRate * (1.15 - d / TUNE.scareRange) * dt;
                    scared = true;
                }
                if (d < TUNE.touch) {
                    if (g.st === "fainted") {
                        kill(g, "eaten by the cyclops");
                        break;
                    }
                    g.fear = 100;
                    scared = true;
                }
            }
            if (g.st === "dead") continue;
            const tile = tileAt(g.x, g.y);
            if (!scared) g.fear -= (tile === "shrine" ? TUNE.shrineRate : TUNE.calmRate) * dt;
            g.fear = Math.max(0, Math.min(100, g.fear));
            if (g.st === "fainted") {
                if ((g.t -= dt) <= 0) {
                    g.st = "idle";
                    g.fear = 25;
                }
                continue;
            }
            if (g.fear >= 100) {
                faint(g);
                continue;
            }
            if (g.st === "idle" && dist(g, hero) < TUNE.pickup) {
                g.st = "follow";
                flock.push(g);
                pop(g.x, g.y, "baa");
            }
            if (g.st === "follow") {
                const home = tileAt(hero.x, hero.y) === "pen";
                const tgt = home ? hero : trailPoint((flock.indexOf(g) + 1) * TUNE.followGap);
                const dx = tgt.x - g.x, dy = tgt.y - g.y, d = Math.hypot(dx, dy);
                if (d > .01) {
                    const mv = Math.min(d, TUNE.goatSpeed * dt * Math.min(1, d * 2));
                    g.x += dx / d * mv;
                    g.y += dy / d * mv;
                    g.face = Math.atan2(dy, dx);
                }
                if (tileAt(g.x, g.y) === "pen") {
                    g.st = "saved";
                    flock.splice(flock.indexOf(g), 1);
                    pop(g.x, g.y, "safe!");
                }
            }
        }
        updateHud();
        const saved = goats.filter(g => g.st === "saved").length, dead = goats.filter(g => g.st === "dead").length;
        if (goats.length - dead < L.need) finish(false); else if (saved + dead === goats.length) finish(true);
    }
    function moveAxis(o, ax, d) {
        o[ax] += d;
        const r = TUNE.heroR, x0 = Math.floor(o.x - r), x1 = Math.floor(o.x + r), y0 = Math.floor(o.y - r), y1 = Math.floor(o.y + r);
        for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
            if (tileAt(tx, ty) !== "wall") continue;
            const v = ax === "x" ? o.vx : o.vy;
            if (ax === "x") o.x = d > 0 ? tx - r - 1e-4 : tx + 1 + r + 1e-4; else o.y = d > 0 ? ty - r - 1e-4 : ty + 1 + r + 1e-4;
            if (ax === "x") o.vx = -o.vx * .15; else o.vy = -o.vy * .15;
            return Math.abs(v);
        }
        return 0;
    }
    function trailPoint(back) {
        let acc = 0;
        for (let i = trail.length - 1; i > 0; i--) {
            const a = trail[i], b = trail[i - 1], s = Math.hypot(a.x - b.x, a.y - b.y);
            if (acc + s >= back) {
                const k = (back - acc) / s;
                return {
                    x: a.x + (b.x - a.x) * k,
                    y: a.y + (b.y - a.y) * k
                };
            }
            acc += s;
        }
        return trail[0] || hero;
    }
    function moveMonster(m, dt) {
        const nxt = m.seg + m.dir;
        if (nxt < 0 || nxt >= m.path.length) {
            m.dir *= -1;
            return;
        }
        const tx = m.path[nxt][0] + .5, ty = m.path[nxt][1] + .5, dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy), mv = m.speed * dt;
        if (d <= mv) {
            m.x = tx;
            m.y = ty;
            m.seg = nxt;
        } else {
            m.x += dx / d * mv;
            m.y += dy / d * mv;
        }
        const hd = dist(m, hero);
        if (hd < .8) {
            hero.vx += (hero.x - m.x) / hd * 6;
            hero.vy += (hero.y - m.y) / hd * 6;
        }
    }
    function thud() {
        shake = .25;
        say("Thud! Easy on the walls.");
        for (const g of flock) if (dist(g, hero) < TUNE.thudRange) g.fear += TUNE.thudFear * (1 - dist(g, hero) / TUNE.thudRange / 1.5);
    }
    function faint(g) {
        g.st = "fainted";
        g.t = TUNE.faintTime;
        g.fear = 100;
        const i = flock.indexOf(g);
        if (i >= 0) flock.splice(i, 1);
        pop(g.x, g.y, "faint!");
        if (tileAt(g.x, g.y) === "ledge") {
            kill(g, "fainted off the cliff");
            return;
        }
        say("A goat fainted. It'll get back up in a moment.");
        for (const o of goats) if (o !== g && (o.st === "follow" || o.st === "idle") && dist(o, g) < TUNE.startleRange) o.fear += TUNE.startle;
    }
    function kill(g, why) {
        g.st = "dead";
        g.t = 0;
        say(`Oh no, a goat ${why}.`);
        shake = .35;
    }
    function updateHud() {
        hud.saved.textContent = goats.filter(g => g.st === "saved").length;
        hud.alive.textContent = goats.filter(g => g.st !== "dead").length;
    }
    function resize() {
        const st = $("stage"), dpr = Math.min(devicePixelRatio || 1, 2);
        const availW = st.clientWidth - 22, availH = (rot ? innerWidth : innerHeight) - st.offsetTop - (isPhone() ? 44 : 70);
        T = Math.max(10, Math.floor(Math.min(availW / W, availH / H)));
        cv.style.width = W * T + "px";
        cv.style.height = H * T + "px";
        cv.width = W * T * dpr;
        cv.height = H * T * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    addEventListener("resize", layout);
    function drawImg(key, x, y, size, rot = 0) {
        const im = IMG[key];
        if (!im) return false;
        const a = ASSETS.sprites[key] || ASSETS.tiles[key], fw = im.width / (a.frames || 1), f = Math.floor(time * 8) % (a.frames || 1);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.drawImage(im, f * fw, 0, fw, im.height, -size / 2, -size / 2, size, size);
        ctx.restore();
        return true;
    }
    function drawTiles() {
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const k = grid[y * W + x], a = ASSETS.tiles[k], px = x * T, py = y * T;
            if (IMG[k]) {
                ctx.drawImage(IMG[k], px, py, T, T);
                continue;
            }
            ctx.fillStyle = a.fill;
            ctx.fillRect(px, py, T, T);
            if (k === "wall") {
                ctx.fillStyle = a.edge;
                ctx.fillRect(px, py + T * .78, T, T * .22);
            } else if (k === "floor") {
                ctx.strokeStyle = a.edge;
                ctx.lineWidth = 1;
                ctx.strokeRect(px + .5, py + .5, T - 1, T - 1);
            } else if (k === "ledge") {
                ctx.strokeStyle = a.hatch;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                for (let i = -T; i < T; i += T / 4) {
                    ctx.moveTo(px + i, py + T);
                    ctx.lineTo(px + i + T, py);
                }
                ctx.save();
                ctx.clip(new Path2D(`M${px} ${py}h${T}v${T}h-${T}z`));
                ctx.stroke();
                ctx.restore();
            } else if (k === "shrine") {
                ctx.fillStyle = a.mark;
                ctx.fillRect(px + T * .3, py + T * .2, T * .1, T * .6);
                ctx.fillRect(px + T * .6, py + T * .2, T * .1, T * .6);
                ctx.fillRect(px + T * .22, py + T * .16, T * .56, T * .1);
            } else if (k === "pen") {
                ctx.strokeStyle = a.mark;
                ctx.lineWidth = Math.max(1, T / 16);
                for (let i = 1; i < 4; i++) {
                    ctx.beginPath();
                    ctx.moveTo(px + i * T / 4, py + T * .15);
                    ctx.lineTo(px + i * T / 4, py + T * .85);
                    ctx.stroke();
                }
            }
        }
    }
    function shadow(x, y, r) {
        ctx.fillStyle = ASSETS.ui.shadow;
        ctx.beginPath();
        ctx.ellipse(x, y + r * .7, r * .9, r * .35, 0, 0, 7);
        ctx.fill();
    }
    function drawGoat(g) {
        const x = g.x * T, y = g.y * T, s = ASSETS.sprites.goat.size * T;
        const key = g.st === "dead" ? "goatLost" : g.st === "fainted" ? "goatFainted" : g.fear > 55 ? "goatScared" : "goat";
        const a = ASSETS.sprites[key];
        const jit = key === "goatScared" ? Math.sin(time * 60) * T * .03 : 0;
        if (g.st !== "dead") shadow(x, y, s / 2);
        if (!drawImg(key, x + jit, y, s)) {
            ctx.save();
            ctx.translate(x + jit, y);
            if (g.st === "dead") ctx.translate(0, -Math.min(1, -g.t) * T * .3), g.t -= 1 / 60;
            ctx.fillStyle = a.fill;
            ctx.strokeStyle = a.trim;
            ctx.lineWidth = Math.max(1, T / 22);
            if (g.st === "fainted") {
                for (const lx of [ -.25, -.08, .08, .25 ]) {
                    ctx.beginPath();
                    ctx.moveTo(lx * s, -s * .05);
                    ctx.lineTo(lx * s, -s * .45);
                    ctx.stroke();
                }
                ctx.beginPath();
                ctx.ellipse(0, 0, s * .42, s * .26, 0, 0, 7);
                ctx.fill();
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(s * .42, s * .05, s * .14, 0, 7);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = a.trim;
                ctx.font = `bold ${s * .22}px sans-serif`;
                ctx.fillText("x", s * .36, s * .12);
            } else {
                const dir = Math.cos(g.face) < 0 ? -1 : 1;
                ctx.scale(dir, 1);
                ctx.beginPath();
                ctx.ellipse(0, 0, s * .4, s * .28, 0, 0, 7);
                ctx.fill();
                ctx.stroke();
                ctx.beginPath();
                ctx.ellipse(s * .38, -s * .18, s * .15, s * .12, 0, 0, 7);
                ctx.fill();
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(s * .36, -s * .28);
                ctx.lineTo(s * .3, -s * .44);
                ctx.stroke();
                if (g.st === "idle") {
                    ctx.fillStyle = a.trim;
                    ctx.globalAlpha = .5 + .5 * Math.sin(time * 4);
                    ctx.font = `bold ${s * .4}px sans-serif`;
                    ctx.fillText("?", -s * .1, -s * .4);
                }
            }
            ctx.restore();
        }
        if (g.fear > 2 && g.st !== "dead" && g.st !== "fainted") {
            const w = s * .9, f = g.fear / 100;
            ctx.fillStyle = "rgba(0,0,0,.25)";
            ctx.fillRect(x - w / 2, y - s * .75, w, Math.max(3, T / 10));
            ctx.fillStyle = f > .6 ? ASSETS.ui.fearHigh : ASSETS.ui.fearLow;
            ctx.fillRect(x - w / 2, y - s * .75, w * f, Math.max(3, T / 10));
        }
        if (g.st === "fainted") {
            ctx.strokeStyle = ASSETS.ui.calm;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(x, y, s * .6, -Math.PI / 2, -Math.PI / 2 + (1 - g.t / TUNE.faintTime) * 6.283);
            ctx.stroke();
        }
    }
    function drawHero() {
        const a = ASSETS.sprites.hero, s = a.size * T, x = hero.x * T, y = hero.y * T;
        shadow(x, y, s / 2);
        if (drawImg("hero", x, y, s)) return;
        ctx.fillStyle = a.fill;
        ctx.beginPath();
        ctx.arc(x, y, s / 2, 0, 7);
        ctx.fill();
        ctx.fillStyle = a.trim;
        ctx.beginPath();
        ctx.arc(x + Math.cos(hero.face) * s * .25, y + Math.sin(hero.face) * s * .25, s * .13, 0, 7);
        ctx.fill();
        ctx.strokeStyle = a.trim;
        ctx.lineWidth = Math.max(1.5, T / 16);
        ctx.beginPath();
        ctx.moveTo(x - s * .55, y + s * .4);
        ctx.lineTo(x - s * .4, y - s * .6);
        ctx.arc(x - s * .3, y - s * .6, s * .1, Math.PI, 0);
        ctx.stroke();
    }
    function drawMonster(m) {
        const a = ASSETS.sprites[m.kind] || ASSETS.sprites.cyclops, s = a.size * T, x = m.x * T, y = m.y * T;
        ctx.fillStyle = ASSETS.ui.scareRing;
        ctx.beginPath();
        ctx.arc(x, y, TUNE.scareRange * T, 0, 7);
        ctx.fill();
        shadow(x, y, s / 2);
        if (drawImg(m.kind, x, y, s)) return;
        ctx.fillStyle = a.fill;
        ctx.beginPath();
        ctx.arc(x, y, s / 2, 0, 7);
        ctx.fill();
        const look = Math.atan2(hero.y - m.y, hero.x - m.x);
        ctx.fillStyle = a.trim;
        ctx.beginPath();
        ctx.arc(x, y - s * .08, s * .2, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#111";
        ctx.beginPath();
        ctx.arc(x + Math.cos(look) * s * .08, y - s * .08 + Math.sin(look) * s * .08, s * .09, 0, 7);
        ctx.fill();
    }
    function draw() {
        ctx.save();
        if (shake > 0) ctx.translate((Math.random() - .5) * T * .25, (Math.random() - .5) * T * .25);
        drawTiles();
        for (const m of monsters) drawMonster(m);
        const order = goats.filter(g => g.st !== "saved").sort((a, b) => a.y - b.y);
        for (const g of order) if (g.y <= hero.y) drawGoat(g);
        drawHero();
        for (const g of order) if (g.y > hero.y) drawGoat(g);
        for (const g of goats) if (g.st === "saved") {
            ctx.globalAlpha = .55;
            drawGoat({
                ...g,
                st: "follow"
            });
            ctx.globalAlpha = 1;
        }
        ctx.font = `600 ${Math.max(11, T * .36)}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        for (const p of popups) {
            ctx.globalAlpha = Math.min(1, p.life);
            ctx.fillStyle = "#1d1b18";
            ctx.fillText(p.t, p.x * T, (p.y - .6 - (1.2 - p.life) * .6) * T);
        }
        ctx.globalAlpha = 1;
        ctx.textAlign = "start";
        if (stick) {
            ctx.restore();
            ctx.save();
            ctx.strokeStyle = "rgba(0,0,0,.35)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(stick.x, stick.y, 40, 0, 7);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(stick.cx, stick.cy, 14, 0, 7);
            ctx.stroke();
        }
        ctx.restore();
    }
    let prev = performance.now();
    function frame(now) {
        const dt = Math.min(.05, (now - prev) / 1e3);
        prev = now;
        if (state === "play" && !window.levelPaused) step(dt);
        shake = Math.max(0, shake - dt);
        for (const p of popups) p.life -= dt;
        popups = popups.filter(p => p.life > 0);
        draw();
        requestAnimationFrame(frame);
    }
    layout();
    loadLevel(0);
    requestAnimationFrame(frame);
    window.GAME = {
        get state() {
            return state;
        },
        get hero() {
            return hero;
        },
        get goats() {
            return goats;
        },
        get flock() {
            return flock;
        }
    };
}