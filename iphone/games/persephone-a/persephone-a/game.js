{
    const TUNE = {
        accel: 16,
        maxSpeed: 3,
        runSpeed: 4.6,
        friction: 7,
        iceFriction: .9,
        heroR: .26,
        goatR: .22,
        rushFear: 32,
        assist: 6,
        thudSpeed: 3.7,
        thudFear: 48,
        thudRange: 3.2,
        followGap: .72,
        goatSpeed: 6.5,
        pickup: 1,
        loseTrail: 3.4,
        calmRate: 14,
        shrineRate: 90,
        faintTime: 3,
        seasonFaint: 3.5,
        startle: 26,
        startleRange: 1.3,
        lureSpeed: 3.4,
        eatRange: .55,
        chompRange: 1.5,
        grabRange: .8,
        grace: 1.5,
        tiltMax: 22,
        tiltDead: 3
    };
    const cv = document.getElementById("game"), ctx = cv.getContext("2d");
    const $ = id => document.getElementById(id);
    const hud = {
        saved: $("saved"),
        total: $("total"),
        alive: $("alive"),
        msg: $("msg")
    };
    const overlay = $("overlay"), ovTitle = $("ovTitle"), ovText = $("ovText"), ovRule = $("ovRule"), ovImg = $("ovImg"), ovIcons = $("ovIcons");
    const IMG = {};
    function load(src) {
        if (!src || IMG[src]) return;
        const im = new Image;
        im.onload = () => {
            im.ok = true;
        };
        im.src = src;
        IMG[src] = im;
    }
    for (const s of [ "summer", "winter" ]) for (const k in ASSETS[s]) [].concat(ASSETS[s][k]).forEach(v => {
        if (/\.(png|svg)$/.test(v)) load(v);
    });
    for (const k in ASSETS.sprites) ASSETS.sprites[k].frames.forEach(load);
    const PUSH_ART = TERRAIN.kitArt(TERRAIN.kit.push.art);
    load(PUSH_ART);
    const tileHash = (x, y) => (x * 73856093 ^ y * 19349663) >>> 0;
    const art = src => {
        const im = IMG[src];
        return im && im.ok ? im : null;
    };
    const sprite = (k, t = 0) => {
        const a = ASSETS.sprites[k], f = a.frames.length > 1 ? Math.floor(t * (a.fps || 6)) % a.frames.length : 0;
        return art(a.frames[f]);
    };
    let level = 1, L, grid, W, H, T = 40, hero, goats, siren, trail, flock, state = "ready";
    let levelT = 0, per = null, perHome = new Set, puffs = [], hintedPen = false, season, seasonT, flipFx = 0, shake = 0, time = 0, popups = [], lastCause = "", heroTile = -1;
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
        I: "wall",
        "#": "wall",
        ".": "floor",
        m: "mud",
        F: "fence",
        O: "pond",
        S: "shrine",
        P: "pen",
        M: "floor",
        E: "floor",
        "@": "floor",
        g: "floor",
        X: "wall"
    };
    let penBox = null, pondBox = null;
    function box(ch) {
        let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
        L.map.forEach((r, y) => [ ...r ].forEach((c, x) => {
            if (c === ch) {
                x0 = Math.min(x0, x);
                y0 = Math.min(y0, y);
                x1 = Math.max(x1, x);
                y1 = Math.max(y1, y);
            }
        }));
        return x1 < 0 ? null : {
            x: x0,
            y: y0,
            w: x1 - x0 + 1,
            h: y1 - y0 + 1
        };
    }
    let PUSHW = null;
    const PUSH_PLAIN = "#.I@gmqsXTBp";
    function makePush() {
        const keyStatic = [];
        L.map.forEach((row, y) => [ ...row ].forEach((c, x) => {
            if (!PUSH_PLAIN.includes(c)) keyStatic.push(y * W + x);
        }));
        const live = () => goats.filter(g => g.st !== "dead" && g.st !== "saved");
        PUSHW = TERRAIN.pushWalls({
            W: W,
            H: H,
            grid: () => grid,
            heroR: TUNE.heroR,
            hero: () => hero,
            bodies: () => [ {
                x: hero.x,
                y: hero.y,
                r: TUNE.heroR
            }, ...live().map(g => ({
                x: g.x,
                y: g.y,
                r: TUNE.goatR
            })), ...pushBodies() ],
            heroPass: i => !heroBlocks(grid[i]),
            goatPass: i => !goatBlocks(grid[i]),
            maybeOpen: i => pushMaybeOpen(i),
            dynGroup: i => pushMaybeOpen(i) ? pushFieldGroup(i) || grid[i] : null,
            floorOK: i => pushFloorOK(i),
            goatTiles: () => live().map(g => idx(g.x, g.y)),
            homes: () => {
                const o = [];
                for (let i = 0; i < W * H; i++) if (grid[i] === "pen" || grid[i] === "shrine") o.push(i);
                return o;
            },
            keys: () => keyStatic,
            say: say,
            pop: pop,
            moved: (a, b) => pushMoved(a, b)
        });
        L.map.forEach((row, y) => [ ...row ].forEach((c, x) => {
            if (c === "I") PUSHW.add(y * W + x, "floor");
        }));
    }
    const pushBodies = () => [ siren, per && !per.gone && per ].filter(o => o && o.x != null).map(o => ({
        x: o.x,
        y: o.y,
        r: .32
    }));
    const pushMaybeOpen = i => grid[i] === "pond";
    const pushFloorOK = i => [ "floor", "mud" ].includes(grid[i]);
    const pushFieldGroup = i => null;
    const pushMoved = (a, b) => {};
    function loadLevel(i) {
        L = LEVELS[i];
        H = L.map.length;
        W = L.map[0].length;
        grid = [];
        goats = [];
        trail = [];
        flock = [];
        popups = [];
        puffs = [];
        siren = null;
        per = null;
        L.map.forEach((row, y) => [ ...row ].forEach((c, x) => {
            grid[y * W + x] = KIND[c] || "floor";
            if (c === "@") hero = {
                x: x + .5,
                y: y + .5,
                vx: 0,
                vy: 0,
                face: 1,
                walk: 0,
                lift: 0
            };
            if (c === "g") goats.push({
                x: x + .5,
                y: y + .5,
                fear: 0,
                st: "idle",
                t: 0,
                face: Math.random() < .5 ? -1 : 1,
                grace: 0,
                stuck: 0
            });
            if (c === "M") siren = {
                x: x + .5,
                y: y + .5,
                mode: "sing",
                eatT: 0,
                tx: x,
                ty: y,
                px: -1,
                py: -1
            };
            if (c === "E") per = {
                x: x + .5,
                y: y + .5,
                sx: x,
                sy: y,
                tx: x,
                ty: y,
                px: -1,
                py: -1,
                gone: false,
                scene: null,
                poseT: 0,
                born: 0,
                spawnT: 0
            };
        }));
        penBox = box("P");
        makePush();
        pondBox = box("O");
        season = "summer";
        seasonT = L.summer;
        levelT = L.time;
        flipFx = 0;
        heroTile = -1;
        hintedPen = false;
        document.body.classList.remove("winter");
        if (siren) {
            mapSirenHome();
            pickSirenStep();
        }
        if (per) {
            perHome = homeAround(per, L.persephone.range);
            per.spawnT = L.persephone.every;
            pickPerStep();
        }
        mapSiren();
        $("levelName").textContent = `${L.name} · ${L.difficulty}`;
        resize();
        updateHud();
    }
    const tileAt = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? "wall" : grid[(y | 0) * W + (x | 0)];
    const idx = (x, y) => (y | 0) * W + (x | 0);
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const safeTile = t => t === "pen" || t === "shrine";
    const heroInSong = () => siren && dist(hero, siren) < L.siren.radius;
    const kindOf = t => t === "mud" ? season === "summer" ? "mud" : "ice" : t === "pond" ? season === "summer" ? "pond" : "frozen-pond" : t;
    const groundPace = o => TERRAIN.pace(kindOf(tileAt(o.x, o.y)), o === hero ? "hero" : "herd");
    function canHear(a, b) {
        const n = Math.ceil(dist(a, b) / .2);
        for (let i = 1; i < n; i++) if (tileAt(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n) === "wall") return false;
        return true;
    }
    let sirenDist = [];
    function mapSiren() {
        sirenDist = new Array(W * H).fill(1e9);
        if (!siren) return;
        const q = [ idx(siren.x, siren.y) ];
        sirenDist[q[0]] = 0;
        while (q.length) {
            const c = q.shift(), cx = c % W, cy = c / W | 0;
            for (const [dx, dy] of [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ]) {
                const nx = cx + dx, ny = cy + dy, n = ny * W + nx;
                if (nx < 0 || ny < 0 || nx >= W || ny >= H || goatBlocks(grid[n]) || sirenDist[n] <= sirenDist[c] + 1) continue;
                sirenDist[n] = sirenDist[c] + 1;
                q.push(n);
            }
        }
    }
    let sirenHome = new Set;
    function mapSirenHome() {
        sirenHome = new Set;
        if (!siren) return;
        const s0 = idx(siren.x, siren.y), d = {
            [s0]: 0
        }, q = [ s0 ];
        sirenHome.add(s0);
        while (q.length) {
            const c = q.shift(), cx = c % W, cy = c / W | 0;
            if (d[c] >= L.siren.range) continue;
            for (const [dx, dy] of [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ]) {
                const n = (cy + dy) * W + cx + dx;
                if (!(n in d) && sirenWalks(tileAt(cx + dx, cy + dy))) {
                    d[n] = d[c] + 1;
                    sirenHome.add(n);
                    q.push(n);
                }
            }
        }
    }
    const sirenWalks = t => t === "floor" || t === "mud";
    function homeAround(w, range) {
        const home = new Set, s0 = idx(w.x, w.y), d = {
            [s0]: 0
        }, q = [ s0 ];
        home.add(s0);
        while (q.length) {
            const c = q.shift(), cx = c % W, cy = c / W | 0;
            if (d[c] >= range) continue;
            for (const [dx, dy] of [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ]) {
                const n = (cy + dy) * W + cx + dx;
                if (!(n in d) && sirenWalks(tileAt(cx + dx, cy + dy))) {
                    d[n] = d[c] + 1;
                    home.add(n);
                    q.push(n);
                }
            }
        }
        return home;
    }
    function pickPerStep() {
        const cx = per.tx, cy = per.ty, opts = [];
        for (const [dx, dy] of [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ]) {
            const nx = cx + dx, ny = cy + dy;
            if (sirenWalks(tileAt(nx, ny)) && perHome.has(ny * W + nx) && !(nx === per.px && ny === per.py)) opts.push([ nx, ny ]);
        }
        const pick = opts.length ? opts[Math.random() * opts.length | 0] : per.px >= 0 ? [ per.px, per.py ] : [ cx, cy ];
        per.px = cx;
        per.py = cy;
        per.tx = pick[0];
        per.ty = pick[1];
    }
    function spotNear(o, lo, hi) {
        const s0 = idx(o.x, o.y), d = {
            [s0]: 0
        }, q = [ s0 ];
        let best = null;
        while (q.length) {
            const c = q.shift(), cx = c % W, cy = c / W | 0;
            if (d[c] >= lo && sirenWalks(grid[c]) && (!siren || Math.hypot(cx + .5 - siren.x, cy + .5 - siren.y) > L.siren.radius + 1)) {
                best = {
                    x: cx,
                    y: cy
                };
                if (d[c] >= hi - 1) break;
            }
            if (d[c] >= hi) continue;
            for (const [dx, dy] of [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ]) {
                const n = (cy + dy) * W + cx + dx;
                if (!(n in d) && sirenWalks(tileAt(cx + dx, cy + dy))) {
                    d[n] = d[c] + 1;
                    q.push(n);
                }
            }
        }
        return best;
    }
    function stepScene(dt) {
        const sc = per.scene, t0 = sc.t;
        sc.t += dt;
        if (sc.k === "leave" && t0 < 2 && sc.t >= 2) flipSeason();
        if (sc.k === "leave" && sc.t > 2.9) {
            per.scene = null;
            per.gone = true;
        } else if (sc.k === "back" && sc.t > 2) per.scene = null;
    }
    function popBig(x, y, t) {
        popups.push({
            x: x,
            y: y,
            t: t,
            life: 1.8,
            big: true
        });
    }
    function pickSirenStep() {
        const cx = siren.tx, cy = siren.ty, opts = [];
        for (const [dx, dy] of [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ]) {
            const nx = cx + dx, ny = cy + dy;
            if (sirenWalks(tileAt(nx, ny)) && sirenHome.has(ny * W + nx) && !(nx === siren.px && ny === siren.py)) opts.push([ nx, ny ]);
        }
        const pick = opts.length ? opts[Math.random() * opts.length | 0] : [ siren.px, siren.py ];
        siren.px = cx;
        siren.py = cy;
        siren.tx = pick[0];
        siren.ty = pick[1];
    }
    function lureTarget(g) {
        const c = idx(g.x, g.y), cx = c % W, cy = c / W | 0;
        if (sirenDist[c] <= 1) return siren;
        let best = null, bd = sirenDist[c];
        for (const [dx, dy] of [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ]) {
            const n = (cy + dy) * W + cx + dx;
            if (sirenDist[n] < bd) {
                bd = sirenDist[n];
                best = {
                    x: cx + dx + .5,
                    y: cy + dy + .5
                };
            }
        }
        if (best && (Math.abs(g.x - (cx + .5)) > .15 && best.y !== cy + .5 || Math.abs(g.y - (cy + .5)) > .15 && best.x !== cx + .5)) return {
            x: cx + .5,
            y: cy + .5
        };
        return best || siren;
    }
    const heroBlocks = t => TERRAIN.blocks(kindOf(t), "hero");
    const goatBlocks = t => TERRAIN.blocks(kindOf(t), "herd");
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
        if (window.levelPaused) return;
        if (state === "open") {
            if (!e.repeat) {
                e.preventDefault();
                skipOpen();
            }
            return;
        }
        if (pauseCard) {
            if (!e.repeat) {
                e.preventDefault();
                closePause();
            }
            return;
        }
        if (state !== "play" && (k === "Enter" || k === " ")) {
            e.preventDefault();
            go(level);
        }
        if (state !== "play" && "123".includes(k)) go(+k - 1);
        if (k === "r" && state === "play") start();
    });
    addEventListener("keyup", e => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));
    let tiltBase = null, tiltSeen = false, tiltOn = false;
    addEventListener("levelresume", () => {
        tiltBase = null;
    });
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
            x: lx + VW / 2,
            y: ly + VH / 2
        };
    }
    let stick = null;
    cv.addEventListener("pointerdown", e => {
        if (window.levelPaused) return;
        if (state === "open") {
            skipOpen();
            e.stopImmediatePropagation();
            return;
        }
        if (pauseCard) {
            closePause();
            e.stopImmediatePropagation();
        }
    });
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
        const dx = stick.cx - stick.x, dy = stick.cy - stick.y, r = 70, m = Math.hypot(dx, dy);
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
    let shiftDown = false;
    addEventListener("keydown", e => {
        shiftDown = e.shiftKey;
    });
    addEventListener("keyup", e => {
        shiftDown = e.shiftKey;
    });
    function moveInput() {
        let x = 0, y = 0;
        for (const k of keys) {
            x += KEYMAP[k][0];
            y += KEYMAP[k][1];
        }
        const ax = input.tx + input.sx, ay = input.ty + input.sy;
        x += ax;
        y += ay;
        const m = Math.hypot(x, y), run = shiftDown || Math.hypot(ax, ay) > .96;
        const tilted = tiltSeen && !keys.size && !stick;
        return m > 1 ? [ x / m, y / m, run, tilted ] : [ x, y, run, tilted ];
    }
    let rot = false;
    const isPhone = () => matchMedia("(pointer: coarse)").matches;
    function layout() {
        const was = rot;
        const pg = isPhone() && !overlay.hidden;
        rot = isPhone() && innerHeight > innerWidth && !pg && !document.body.classList.contains("navopen");
        document.body.classList.toggle("paged", pg);
        document.body.classList.toggle("rot", rot);
        document.body.classList.toggle("phone", isPhone());
        if (was !== rot) tiltBase = null;
        if (rot && !was && window.scrollTo) scrollTo(0, 0);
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
    function unturn() {
        try {
            if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
        } catch (_) {}
        try {
            if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
        } catch (_) {}
        overlay.scrollTop = 0;
        layout();
        if (window.scrollTo) scrollTo(0, 0);
    }
    addEventListener("orientationchange", () => setTimeout(layout, 150));
    if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener("change", layout);
    function start(withIntro) {
        loadLevel(level);
        overlay.hidden = true;
        layout();
        tiltBase = null;
        $("ovGoal").hidden = false;
        pauseCard = null;
        floats = [];
        floatQ = [];
        opn = null;
        if (withIntro) {
            beginOpen();
            return;
        }
        state = "play";
        say("Find the goats and get every one into the pen.");
    }
    const HEADLESS = typeof process === "object" && !!(process && process.versions && process.versions.node);
    const STORY = window.STORY || {};
    const OPEN = {
        len: 9.6,
        perIn: .5,
        scent: [ 1, 5.2 ],
        press: [ 2.9, 4.9 ],
        sniff: 3.1,
        gate: [ 4.9, 5.4 ],
        bolt: [ 5.2, 8.2 ],
        caption: [ [ 0, 2.7, STORY.premise ], [ 2.7, 4.9, STORY.goat && STORY.goat.line ], [ 4.9, 7.6, STORY.lines && STORY.lines.smell ], [ 7.6, 99, STORY.lines && STORY.lines.goal ] ].filter(c => c[2]),
        says: [ 5.6, 8.8, STORY.god && STORY.god.says ]
    };
    let opn = null, perBack = null;
    function beginOpen() {
        state = "open";
        opn = {
            t: 0,
            gate: 0,
            food: null
        };
        const gx = penBox.x + penBox.w, n = goats.length;
        goats.forEach((g, i) => {
            g.home = {
                x: g.x,
                y: g.y
            };
            g.x = penBox.x + .35 + i % 4 * .43;
            g.y = penBox.y + .5 + (i / 4 | 0) * .5;
            g.face = 1;
            g.rest = {
                x: g.x,
                y: g.y
            };
            g.press = {
                x: gx - .22 - i % 4 * .17,
                y: g.y
            };
            const s = idx(g.home.x, g.home.y), prev = new Map([ [ s, -1 ] ]), q = [ s ];
            let end = -1;
            for (let k = 0; k < q.length && end < 0; k++) {
                const c = q[k];
                if (grid[c] === "pen") {
                    end = c;
                    break;
                }
                const cx = c % W, cy = c / W | 0;
                for (const [dx, dy] of [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ]) {
                    const nx = cx + dx, ny = cy + dy, m = ny * W + nx;
                    if (nx >= 0 && ny >= 0 && nx < W && ny < H && !prev.has(m) && !goatBlocks(grid[m])) {
                        prev.set(m, c);
                        q.push(m);
                    }
                }
            }
            const pts = [ {
                x: g.press.x,
                y: g.press.y
            } ];
            if (end >= 0) for (let c = end; c !== -1; c = prev.get(c)) if (grid[c] !== "pen") pts.push({
                x: c % W + .5,
                y: (c / W | 0) + .5
            });
            pts.push({
                x: g.home.x,
                y: g.home.y
            });
            let len = 0;
            const cum = [ 0 ];
            for (let k = 1; k < pts.length; k++) {
                len += dist(pts[k], pts[k - 1]);
                cum.push(len);
            }
            const d0 = OPEN.bolt[0] + i * Math.min(.14, 1.2 / n);
            g.bolt = {
                pts: pts,
                cum: cum,
                len: len,
                t0: d0,
                t1: OPEN.bolt[1]
            };
            g.st = "penned";
        });
        if (per) {
            perBack = {
                x: per.x,
                y: per.y,
                tx: per.tx,
                ty: per.ty
            };
            const sp = spotNear({
                x: gx + .5,
                y: penBox.y + 1
            }, 1, 2) || {
                x: gx,
                y: penBox.y
            };
            Object.assign(per, {
                x: sp.x + .5,
                y: sp.y + .5,
                tx: sp.x,
                ty: sp.y,
                hide: true
            });
            opn.food = {
                x: per.x + .42,
                y: per.y + .28
            };
        }
        const v = openView();
        cam.x = v.x;
        cam.y = v.y;
        cam.z = v.z;
    }
    function boltAt(g, t) {
        const b = g.bolt, k = Math.max(0, Math.min(1, (t - b.t0) / (b.t1 - b.t0))), e = 1 - Math.pow(1 - k, 2), want = e * b.len;
        let j = 1;
        while (j < b.cum.length - 1 && b.cum[j] < want) j++;
        const a = b.pts[j - 1], c = b.pts[j], s = b.cum[j] - b.cum[j - 1] || 1, f = Math.max(0, Math.min(1, (want - b.cum[j - 1]) / s));
        return {
            x: a.x + (c.x - a.x) * f,
            y: a.y + (c.y - a.y) * f
        };
    }
    function stepOpen(dt) {
        const t0 = opn.t;
        opn.t += dt;
        const t = opn.t, at = k => t0 < k && t >= k;
        opn.gate = Math.max(0, Math.min(1, (t - OPEN.gate[0]) / (OPEN.gate[1] - OPEN.gate[0])));
        const petals = (x, y) => {
            for (let k = 0; k < 8; k++) puffs.push({
                x: x,
                y: y,
                vx: Math.cos(k * .785) * 1.3,
                vy: Math.sin(k * .785) * 1.3 - .7,
                life: .8
            });
        };
        if (per && at(OPEN.perIn)) {
            per.hide = false;
            petals(per.x, per.y);
        }
        if (at(OPEN.sniff)) goats.forEach((g, i) => {
            if (i % 2 === 0) pop(g.x, g.y, "sniff!");
        });
        if (at(OPEN.gate[0])) {
            shake = .25;
            pop(penBox.x + penBox.w, penBox.y + .6, "SHOVE!");
        }
        const k = Math.max(0, Math.min(1, (t - OPEN.press[0]) / (OPEN.press[1] - OPEN.press[0]))), e = k * k * (3 - 2 * k);
        for (const g of goats) if (g.bolt) {
            if (t >= g.bolt.t0) {
                g.st = "bolt";
                const p = boltAt(g, t);
                if (Math.abs(p.x - g.x) > .01) g.face = Math.sign(p.x - g.x);
                g.x = p.x;
                g.y = p.y;
            } else {
                const w = k > 0 && k < 1 ? Math.sin(t * 22 + g.rest.y * 7) * .03 : t >= OPEN.press[1] ? Math.sin(t * 30 + g.rest.y * 5) * .04 : 0;
                g.x = g.rest.x + (g.press.x - g.rest.x) * e + w;
                g.y = g.rest.y;
                g.face = 1;
            }
        }
        if (t >= OPEN.len) endOpen();
    }
    function endOpen() {
        if (state !== "open") return;
        for (const g of goats) {
            if (g.home) {
                g.x = g.home.x;
                g.y = g.home.y;
            }
            g.st = "idle";
            g.fear = 0;
            delete g.bolt;
            delete g.home;
            delete g.rest;
            delete g.press;
        }
        if (per) {
            Object.assign(per, perBack, {
                px: -1,
                py: -1
            });
            per.hide = false;
            pickPerStep();
        }
        opn = null;
        state = "play";
        tiltBase = null;
        input.tx = input.ty = 0;
        say("Find the goats and get every one into the pen.");
        floatLine("start", hero, STORY.lines && STORY.lines.goal || "Find your goats and lead them into the pen!");
    }
    function skipOpen() {
        if (state === "open") endOpen();
    }
    const openView = () => {
        const t = opn ? opn.t : 0, pen = {
            x: penBox.x + penBox.w * .5 + .5,
            y: penBox.y + penBox.h * .5
        };
        const cl = (v, view, world) => world <= view ? world / 2 : Math.max(view / 2, Math.min(world - view / 2, v));
        const at = o => ({
            x: cl(o.x * T, VW, W * T),
            y: cl(o.y * T, VH, H * T),
            z: 1
        });
        if (t < OPEN.bolt[0]) return at(pen);
        if (t < OPEN.bolt[1] - .3) return overview();
        return at(hero);
    };
    let floats = [], floatQ = [], floatClock = 0;
    const seen = new Set;
    function floatLine(key, at, text) {
        if (seen.has(key)) return;
        seen.add(key);
        floatQ.push({
            at: at,
            text: text,
            t: 0,
            life: Math.max(3.6, 1.6 + text.split(" ").length * .22)
        });
    }
    const near = (o, r) => o && dist(o, hero) < r && canHear(hero, o);
    const nearTile = (test, r) => {
        let best = null, bd = r;
        const x0 = Math.max(0, hero.x - r | 0), x1 = Math.min(W - 1, hero.x + r | 0), y0 = Math.max(0, hero.y - r | 0), y1 = Math.min(H - 1, hero.y + r | 0);
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (test(y * W + x, x, y)) {
            const o = {
                x: x + .5,
                y: y + .5
            }, d = dist(o, hero);
            if (d < bd && canHear(hero, o)) {
                bd = d;
                best = o;
            }
        }
        return best;
    };
    function discover(dt) {
        if ((floatClock -= dt) > 0) return;
        floatClock = .2;
        const winter = season === "winter";
        const g = goats.filter(o => o.st === "idle").sort((a, b) => dist(a, hero) - dist(b, hero))[0];
        if (near(g, 2.6)) floatLine("goat", g, "A " + (STORY.goat && STORY.goat.name || "goats").replace(/s$/, "") + "! Walk up to it and it follows you. Don't spook it.");
        if (penBox && near({
            x: penBox.x + penBox.w + .5,
            y: penBox.y + 1
        }, 3.2)) floatLine("pen", {
            x: penBox.x + 1,
            y: penBox.y + .3
        }, "The pen! Lead your goats in through the gate. Every goat inside is saved.");
        let o;
        if (o = nearTile(i => grid[i] === "shrine", 2.6)) floatLine("shrine", o, "A shrine. Step on it and the goats with you go straight to the pen.");
        if (o = nearTile(i => grid[i] === "pond", 2.6)) winter ? floatLine("ice", o, "The pond froze! You can cross it now. Be off it before the thaw.") : floatLine("pond", o, "The pond. Goats can't swim, so lead them around it.");
        if (o = nearTile(i => grid[i] === "mud", 2.4)) winter ? floatLine("slide", o, "Ice! Everyone slides along faster on it.") : floatLine("mud", o, "Mud. Everyone slows down in it.");
        if (o = nearTile(i => grid[i] === "fence", 2.4)) floatLine("fence", o, "A fence. You can hop it, but your goats can't follow.");
        if (o = nearTile(i => PUSHW.has(i), 2.2)) floatLine("push", o, "See the push sign? Walk into this wall and it slides one tile.");
        if (o = nearTile((i, x, y) => L.map[y][x] === "X", 1.8)) floatLine("rock", o, "A boulder. Nobody gets past it.");
        if (per && !per.gone && !per.scene && dist(per, hero) < L.persephone.radius + 2.2) floatLine("persephone", per, "Persephone's flower circle. Bring goats into it and she gives you new ones.");
        if (season === "summer" && seasonT < L.summer - 7) floatLine("clock", hero, "Up top, the season clock counts down to winter.");
        if (season === "summer" && seasonT <= 8 && !(per && per.scene) && !seen.has("winter")) {
            floatLine("winter", hero, STORY.winter || "Winter is coming!");
            floatQ.unshift(floatQ.pop());
        }
    }
    function stepFloats(dt) {
        for (const f of floats) f.t += dt;
        floats = floats.filter(f => f.t < f.life);
        if (!floats.length && floatQ.length) floats.push(floatQ.shift());
    }
    let pauseCard = null, pauseShown = 0;
    function checkPause() {
        const P = STORY.pause;
        if (!P || seen.has("pause") || !siren || per && per.scene) return;
        const R = L.siren.radius, meet = dist(siren, hero) < R + 2 && canHear(hero, siren) || goats.some(g => g.st === "follow" && dist(g, siren) < R + 1);
        if (!meet) return;
        seen.add("pause");
        seen.add("siren");
        pauseShown++;
        pauseCard = {
            t: 0,
            title: P.title,
            text: P.text,
            icon: "sirenSing"
        };
        if (HEADLESS) pauseCard = null;
    }
    function closePause() {
        if (!pauseCard || pauseCard.t < .35) return false;
        pauseCard = null;
        tiltBase = null;
        return true;
    }
    const toScreen = (x, y) => ({
        x: (x * T - cam.x) * cam.z + VW / 2,
        y: (y * T - cam.y) * cam.z + VH / 2
    });
    function wrap(text, width) {
        const words = text.split(" "), lines = [];
        let ln = "";
        for (const w of words) {
            const t = ln ? ln + " " + w : w;
            if (ctx.measureText(t).width > width && ln) {
                lines.push(ln);
                ln = w;
            } else ln = t;
        }
        lines.push(ln);
        return lines;
    }
    function bubble(text, sx, sy, maxW, fs, alpha, tail) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = `600 ${fs}px Inter, system-ui, sans-serif`;
        const lines = wrap(text, maxW), lh = fs * 1.3, pad = fs * .6, w = Math.max(...lines.map(l => ctx.measureText(l).width)) + pad * 2, h = lines.length * lh + pad * 1.4;
        let bx = Math.max(6, Math.min(VW - w - 6, sx - w / 2)), by = sy - h - (tail ? fs * .7 : 0);
        if (by < 6) by = 6;
        if (by + h > VH - 6) by = VH - h - 6;
        ctx.fillStyle = "#fbf6e6";
        ctx.strokeStyle = "#0b0805";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(bx, by, w, h, fs * .7);
        ctx.fill();
        ctx.stroke();
        if (tail && sy > by + h) {
            const tx = Math.max(bx + 14, Math.min(bx + w - 14, sx));
            ctx.beginPath();
            ctx.moveTo(tx - 8, by + h - 1);
            ctx.lineTo(tx, Math.min(sy, by + h + fs * .7));
            ctx.lineTo(tx + 8, by + h - 1);
            ctx.fill();
            ctx.stroke();
            ctx.fillRect(tx - 7, by + h - 3, 14, 4);
        }
        ctx.fillStyle = "#1d1b18";
        ctx.textBaseline = "top";
        lines.forEach((l, i) => ctx.fillText(l, bx + pad, by + pad * .7 + i * lh));
        ctx.restore();
    }
    const uiFont = () => Math.max(13, Math.min(18, VW / 46));
    function drawStory() {
        const fs = uiFont();
        if (state === "open" && opn) {
            const t = opn.t;
            const [a0, a1, words] = OPEN.says;
            if (words && per && !per.hide && t >= a0 && t < a1) {
                const p = toScreen(per.x, per.y - 1.1);
                bubble(words, p.x, p.y, Math.min(VW * .5, 360), fs * 1.05, Math.min(1, (t - a0) * 5, (a1 - t) * 4), true);
            }
            const cap = OPEN.caption.find(c => t >= c[0] && t < c[1]);
            if (cap) {
                ctx.save();
                ctx.font = `600 ${fs * 1.1}px Inter, system-ui, sans-serif`;
                const lines = wrap(cap[2], Math.min(VW - 40, 640)), lh = fs * 1.4, h = lines.length * lh + fs * 1.2;
                ctx.globalAlpha = Math.min(1, (t - cap[0]) * 4) * .9;
                ctx.fillStyle = "#0b0805";
                ctx.fillRect(0, VH - h, VW, h);
                ctx.globalAlpha = Math.min(1, (t - cap[0]) * 4);
                ctx.fillStyle = "#fbf6e6";
                ctx.textAlign = "center";
                ctx.textBaseline = "top";
                lines.forEach((l, i) => ctx.fillText(l, VW / 2, VH - h + fs * .6 + i * lh));
                ctx.restore();
            }
            ctx.save();
            ctx.font = `600 ${fs * .78}px Inter, system-ui, sans-serif`;
            ctx.textAlign = "right";
            ctx.textBaseline = "top";
            const sk = isPhone() ? "Tap to skip" : "Any key skips", sw = ctx.measureText(sk).width + fs;
            ctx.fillStyle = "rgba(11,8,5,.55)";
            ctx.beginPath();
            ctx.roundRect(VW - sw - 8, 8, sw, fs * 1.5, fs * .75);
            ctx.fill();
            ctx.fillStyle = "#fbf6e6";
            ctx.fillText(sk, VW - 8 - fs / 2, 8 + fs * .33);
            ctx.restore();
            return;
        }
        for (const f of floats) {
            const p = toScreen(f.at.x, f.at.y - .9 - Math.min(.35, f.t * .3)), al = Math.min(1, f.t * 4, (f.life - f.t) / .6);
            bubble(f.text, p.x, p.y, Math.min(VW * .55, 380), fs, al, true);
        }
        if (pauseCard) {
            const c = pauseCard, w = Math.min(VW - 40, 520);
            ctx.save();
            ctx.fillStyle = "rgba(20,30,40,.55)";
            ctx.fillRect(0, 0, VW, VH);
            ctx.font = `500 ${fs * 1.05}px Inter, system-ui, sans-serif`;
            const lines = wrap(c.text, w - fs * 2.4), lh = fs * 1.4;
            const h = fs * 2.4 + fs * 1.6 + lines.length * lh + fs * 2.2, x = (VW - w) / 2, y = (VH - h) / 2, im = c.icon ? sprite(c.icon) : art(ASSETS.winter.icon);
            ctx.fillStyle = "#fbf6e6";
            ctx.strokeStyle = "#0b0805";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, 16);
            ctx.fill();
            ctx.stroke();
            if (im) drawFit(im, x + w - fs * 3.4, y + fs * .8, fs * 2.4, fs * 2.4);
            ctx.fillStyle = "#1d1b18";
            ctx.textBaseline = "top";
            ctx.font = `800 ${fs * 1.5}px Inter, system-ui, sans-serif`;
            ctx.fillText(c.title, x + fs * 1.2, y + fs * 1.2);
            ctx.font = `500 ${fs * 1.05}px Inter, system-ui, sans-serif`;
            lines.forEach((l, i) => ctx.fillText(l, x + fs * 1.2, y + fs * 3.4 + i * lh));
            ctx.fillStyle = "#6b6153";
            ctx.font = `700 ${fs * .9}px Inter, system-ui, sans-serif`;
            ctx.textAlign = "center";
            ctx.fillText(isPhone() ? "Tap to keep playing" : "Click or press any key to keep playing", VW / 2, y + h - fs * 1.7);
            ctx.restore();
        }
    }
    function drawFood() {
        const f = opn.food, t = opn.t;
        if (!f || !per || per.hide) return;
        if (t >= OPEN.scent[0] && t < OPEN.scent[1]) {
            ctx.save();
            ctx.strokeStyle = "rgba(200,40,70,.55)";
            ctx.lineWidth = Math.max(1.5, T / 18);
            ctx.lineCap = "round";
            for (let k = 0; k < 3; k++) {
                const ph = (t * .45 + k / 3) % 1, x0 = f.x * T, x1 = (penBox.x + penBox.w * .5) * T, y0 = f.y * T - T * .2, yy = y0 + (penBox.y + 1 - f.y) * T * ph;
                ctx.globalAlpha = Math.sin(ph * Math.PI) * .9;
                ctx.beginPath();
                for (let j = 0; j <= 10; j++) {
                    const u = j / 10, x = x0 + (x1 - x0) * Math.min(1, ph * 1.3) * u, y = yy + Math.sin(u * 9 + t * 4 + k) * T * .12 - T * .3 * k * u;
                    j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
                }
                ctx.stroke();
            }
            ctx.restore();
        }
        for (const [dx, dy] of [ [ -.14, .04 ], [ .14, .04 ], [ 0, -.1 ] ]) {
            const x = (f.x + dx) * T, y = (f.y + dy) * T, r = T * .13;
            ctx.fillStyle = "#c62839";
            ctx.strokeStyle = "#0b0805";
            ctx.lineWidth = Math.max(1.2, T / 30);
            ctx.beginPath();
            ctx.arc(x, y, r, 0, 7);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#7a1424";
            ctx.beginPath();
            ctx.moveTo(x - r * .35, y - r * .85);
            ctx.lineTo(x, y - r * 1.35);
            ctx.lineTo(x + r * .35, y - r * .85);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
    }
    function drawGate() {
        if (state !== "open" || !opn || !penBox) return;
        drawFood();
        const hx = (penBox.x + penBox.w) * T - T * .06, hy = penBox.y * T + T * .18, len = penBox.h * T - T * .36, a = opn.gate * Math.PI * .55;
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(-a);
        ctx.fillStyle = "#a5642c";
        ctx.strokeStyle = "#0b0805";
        ctx.lineWidth = Math.max(1.5, T / 26);
        const bw = T * .16;
        ctx.beginPath();
        ctx.roundRect(-bw / 2, 0, bw, len, bw / 3);
        ctx.fill();
        ctx.stroke();
        for (const k of [ .18, .5, .82 ]) {
            ctx.beginPath();
            ctx.roundRect(-bw * .9, len * k - bw * .3, bw * 1.8, bw * .6, bw / 4);
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
    }
    function go(i) {
        level = i;
        askTilt();
        lockLandscape();
        start(true);
        setTimeout(() => {
            $("controlsNote").textContent = tiltSeen ? TERRAIN.steer ? TERRAIN.steer.on() : "Tilt is on. Hold the phone the way you started to stand still." : isPhone() ? "Tilt phone to steer. If it doesn't move you, drag on the maze." : "Arrow keys or WASD to move. R restarts.";
        }, 1200);
    }
    document.querySelectorAll("[data-level]").forEach(b => b.addEventListener("click", () => go(+b.dataset.level)));
    function markLevel() {
        document.querySelectorAll("[data-level]").forEach(b => b.classList.toggle("on", +b.dataset.level === level));
    }
    function finish(won, timeUp) {
        state = won ? "won" : "lost";
        const s = goats.filter(g => g.st === "saved").length, all = s === goats.length;
        ovImg.src = all || won ? "art/pen.png" : lastCause === "siren" ? "art/clean/siren-eat.png" : "art/clean/goat-faint.png";
        ovTitle.textContent = timeUp ? "Time's up!" : all ? "Every goat saved!" : won ? "Level complete" : lastCause === "siren" ? "The Siren ate the herd" : "Winter caught the herd";
        ovText.textContent = `You saved ${s} of ${goats.length} goats.`;
        ovRule.textContent = all ? "" : "Try again to save them all.";
        ovIcons.hidden = true;
        $("ovGoal").hidden = true;
        $("pickLabel").textContent = all ? "Play again, or try another map:" : "Try again, or pick another map:";
        markLevel();
        overlay.hidden = false;
        unturn();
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
    function flipSeason() {
        const thaw = season === "winter";
        season = thaw ? "summer" : "winter";
        seasonT = L[season];
        flipFx = 1.4;
        shake = .3;
        if (per) {
            if (thaw) {
                const sp = spotNear(hero, 2, 4) || {
                    x: per.sx,
                    y: per.sy
                };
                Object.assign(per, {
                    x: sp.x + .5,
                    y: sp.y + .5,
                    tx: sp.x,
                    ty: sp.y,
                    px: -1,
                    py: -1,
                    gone: false,
                    scene: {
                        k: "back",
                        t: 0
                    },
                    spawnT: L.persephone.every
                });
                perHome = homeAround(per, L.persephone.range);
                popBig(per.x, per.y, "Persephone is back!");
                pickPerStep();
            }
        }
        document.body.classList.toggle("winter", season === "winter");
        let fainted = 0;
        for (const g of goats) {
            if (g.st === "dead" || g.st === "saved" || g.st === "shrine") continue;
            if (thaw && tileAt(g.x, g.y) === "pond") {
                kill(g, "fell through the thawing ice", "season");
                continue;
            }
            if (safeTile(tileAt(g.x, g.y))) continue;
            faint(g, TUNE.seasonFaint, true);
            fainted++;
        }
        if (thaw && tileAt(hero.x, hero.y) === "pond") pushOffPond();
        mapSiren();
        say(thaw ? `The thaw! ${fainted} goat${fainted === 1 ? "" : "s"} fainted. The pond is water again.` : `Winter! ${fainted} goat${fainted === 1 ? "" : "s"} fainted. The pond froze over.`);
    }
    function pushOffPond() {
        let best = null, bd = 1e9;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const t = grid[y * W + x];
            if (t === "wall" || t === "pond") continue;
            const d = Math.hypot(x + .5 - hero.x, y + .5 - hero.y);
            if (d < bd) {
                bd = d;
                best = {
                    x: x + .5,
                    y: y + .5
                };
            }
        }
        if (best) {
            hero.x = best.x;
            hero.y = best.y;
            hero.vx = hero.vy = 0;
            trail = [];
        }
    }
    function step(dt) {
        time += dt;
        if (msgTimer > 0 && (msgTimer -= dt) <= 0) hud.msg.textContent = "";
        if ((levelT -= dt) <= 0) {
            levelT = 0;
            updateHud();
            finish(goats.some(g => g.st === "saved"), true);
            return;
        }
        if (per && per.scene) {
            stepScene(dt);
            return;
        }
        if ((seasonT -= dt) <= 0) {
            if (per && season === "summer" && !per.gone) {
                per.scene = {
                    k: "leave",
                    t: 0
                };
                popBig(per.x, per.y, "Hades comes for Persephone!");
                return;
            }
            flipSeason();
        }
        flipFx = Math.max(0, flipFx - dt);
        const [ix, iy, run, tilted] = moveInput();
        const onIce = season === "winter" && tileAt(hero.x, hero.y) === "pond";
        let sp;
        if (tilted && TERRAIN.steer) {
            const pace = groundPace(hero);
            sp = TERRAIN.steer.move(hero, ix, iy, dt, {
                walk: TUNE.maxSpeed * pace,
                run: TUNE.runSpeed * pace,
                pace: pace,
                ice: onIce ? 1 : 0
            });
        } else {
            hero.vx += ix * TUNE.accel * dt * (onIce ? .45 : 1);
            hero.vy += iy * TUNE.accel * dt * (onIce ? .45 : 1);
            const fk = onIce ? TUNE.iceFriction : TUNE.friction;
            const fr = Math.max(0, 1 - fk * dt * (ix || iy ? .35 : 1));
            hero.vx *= fr;
            hero.vy *= fr;
            sp = Math.hypot(hero.vx, hero.vy);
            const top = (run ? TUNE.runSpeed : TUNE.maxSpeed) * groundPace(hero);
            if (sp > top) {
                hero.vx *= top / sp;
                hero.vy *= top / sp;
            }
        }
        if (Math.abs(hero.vx) > .3) hero.face = Math.sign(hero.vx);
        hero.walk = sp > .5 ? hero.walk + dt : 0;
        const cx = Math.floor(hero.x) + .5, cy = Math.floor(hero.y) + .5, ea = Math.min(1, TUNE.assist * dt);
        if (Math.abs(ix) > Math.abs(iy) && !heroBlocks(tileAt(hero.x + Math.sign(ix) * .6, cy))) hero.y += (cy - hero.y) * ea;
        if (Math.abs(iy) > Math.abs(ix) && !heroBlocks(tileAt(cx, hero.y + Math.sign(iy) * .6))) hero.x += (cx - hero.x) * ea;
        const hitX = moveAxis(hero, "x", hero.vx * dt, TUNE.heroR, heroBlocks, true), hitY = moveAxis(hero, "y", hero.vy * dt, TUNE.heroR, heroBlocks, true);
        PUSHW.press(dt, ix, iy);
        PUSHW.step(dt);
        if (Math.max(hitX, hitY) > TUNE.thudSpeed) thud();
        if (sp > TUNE.maxSpeed * 1.15) for (const g of flock) if (dist(g, hero) < 3.5) g.fear += TUNE.rushFear * dt;
        const onFence = tileAt(hero.x, hero.y) === "fence";
        hero.lift += ((onFence ? 1 : 0) - hero.lift) * Math.min(1, dt * 14);
        const last = trail[trail.length - 1];
        if (!last || Math.hypot(last.x - hero.x, last.y - hero.y) > .06) {
            trail.push({
                x: hero.x,
                y: hero.y
            });
            if (trail.length > 600) trail.shift();
        }
        const ht = idx(hero.x, hero.y);
        if (ht !== heroTile) {
            heroTile = ht;
            if (grid[ht] === "shrine") {
                const near = flock.filter(g => dist(g, hero) < 3);
                near.forEach(teleport);
                if (near.length) say(`The shrine sent ${near.length} goat${near.length === 1 ? "" : "s"} to the pen!`);
            }
        }
        if (siren) {
            siren.eatT = Math.max(0, siren.eatT - dt);
            if (siren.eatT <= 0) {
                const gx = siren.tx + .5, gy = siren.ty + .5, dx = gx - siren.x, dy = gy - siren.y, d = Math.hypot(dx, dy), mv = L.siren.speed * dt * groundPace(siren);
                if (d <= mv) {
                    siren.x = gx;
                    siren.y = gy;
                    pickSirenStep();
                    mapSiren();
                } else {
                    siren.x += dx / d * mv;
                    siren.y += dy / d * mv;
                }
            }
            if (flock.length && heroInSong() && !safeTile(tileAt(hero.x, hero.y))) {
                const n = flock.length;
                if (n) {
                    for (const g of [ ...flock ]) {
                        g.st = "lured";
                        g.grace = 0;
                        flock.splice(flock.indexOf(g), 1);
                        pop(g.x, g.y, "♪");
                    }
                    say(`You walked into the Siren's song and ${n} goat${n === 1 ? "" : "s"} left you for her! Get out of her circle, then touch them to pull them back.`);
                }
            }
            const hd = dist(siren, hero);
            if (hd < .8) {
                hero.vx += (hero.x - siren.x) / hd * 6;
                hero.vy += (hero.y - siren.y) / hd * 6;
            }
        }
        if (per) {
            per.poseT = Math.max(0, per.poseT - dt);
            if (!per.gone) {
                if (per.poseT <= 0) {
                    const gx = per.tx + .5, gy = per.ty + .5, dx = gx - per.x, dy = gy - per.y, d = Math.hypot(dx, dy), mv = L.persephone.speed * dt * groundPace(per);
                    if (d <= mv) {
                        per.x = gx;
                        per.y = gy;
                        pickPerStep();
                    } else {
                        per.x += dx / d * mv;
                        per.y += dy / d * mv;
                    }
                }
                const P = L.persephone, near = flock.filter(g => dist(g, per) < P.radius && canHear(per, g));
                if (near.length && per.born < P.max && (per.spawnT -= dt) <= 0) {
                    per.spawnT = P.every;
                    per.born++;
                    per.poseT = 1.2;
                    const m = near[Math.random() * near.length | 0], a = Math.random() * 6.28;
                    const kid = {
                        x: m.x,
                        y: m.y,
                        fear: 0,
                        st: "follow",
                        t: 0,
                        face: -m.face || 1,
                        grace: 1.2,
                        stuck: 0
                    };
                    goatMove(kid, Math.cos(a) * .3, Math.sin(a) * .3);
                    goats.push(kid);
                    flock.push(kid);
                    for (let k = 0; k < 6; k++) puffs.push({
                        x: kid.x,
                        y: kid.y,
                        vx: Math.cos(k * 1.05) * 1.2,
                        vy: Math.sin(k * 1.05) * 1.2 - .8,
                        life: .7
                    });
                    pop(kid.x, kid.y, "+1 goat!");
                    say("Persephone blessed your herd with a new goat!");
                    updateHud();
                }
            }
        }
        for (const g of goats) {
            if (g.st === "dead") continue;
            if (g.st === "saved") {
                const dx = g.spot.x - g.x, dy = g.spot.y - g.y, d = Math.hypot(dx, dy);
                if (d > .02) {
                    const mv = Math.min(d, 2.5 * dt);
                    g.x += dx / d * mv;
                    g.y += dy / d * mv;
                }
                continue;
            }
            g.grace = Math.max(0, g.grace - dt);
            const tile = tileAt(g.x, g.y);
            if (g.st === "shrine") {
                const dx = g.spot.x - g.x, dy = g.spot.y - g.y, d = Math.hypot(dx, dy);
                if (d > .02) {
                    const mv = Math.min(d, 3 * dt);
                    g.x += dx / d * mv;
                    g.y += dy / d * mv;
                    g.face = Math.sign(dx) || g.face;
                }
                g.fear = Math.max(0, g.fear - TUNE.shrineRate * dt);
                continue;
            }
            if (siren && (g.st === "follow" || g.st === "idle") && g.grace <= 0 && !safeTile(tile) && dist(g, siren) < L.siren.radius) {
                g.st = "lured";
                const i = flock.indexOf(g);
                if (i >= 0) flock.splice(i, 1);
                pop(g.x, g.y, "♪");
                say("A goat is running to the Siren! Touch it to pull it back.");
            }
            if (g.st !== "lured" && g.st !== "fainted") g.fear = Math.max(0, Math.min(100, g.fear - (tile === "shrine" ? TUNE.shrineRate : TUNE.calmRate) * dt));
            if (g.st === "fainted") {
                if ((g.t -= dt) <= 0) {
                    g.st = "idle";
                    g.fear = 25;
                }
                continue;
            }
            if (g.fear >= 100) {
                faint(g, TUNE.faintTime);
                continue;
            }
            if (g.st === "lured") {
                const tg = lureTarget(g), dx = tg.x - g.x, dy = tg.y - g.y, d = Math.hypot(dx, dy) || 1;
                const mv = Math.min(d, TUNE.lureSpeed * dt * groundPace(g));
                goatMove(g, dx / d * mv, dy / d * mv);
                g.face = Math.sign(dx) || g.face;
                if (dist(g, siren) < TUNE.eatRange) {
                    kill(g, "was eaten by the Siren", "siren");
                    siren.eatT = 1.4;
                    shake = .5;
                    popups.push({
                        x: siren.x,
                        y: siren.y - .4,
                        t: "CHOMP!",
                        life: 1.4,
                        big: true
                    });
                    for (let i = 0; i < 8; i++) puffs.push({
                        x: g.x,
                        y: g.y,
                        vx: Math.cos(i * .785) * 1.6,
                        vy: Math.sin(i * .785) * 1.6 - .6,
                        life: .8
                    });
                    continue;
                }
                if (dist(g, hero) < TUNE.grabRange && !heroInSong()) {
                    g.st = "follow";
                    g.grace = TUNE.grace;
                    flock.push(g);
                    pop(g.x, g.y, "got you");
                }
                continue;
            }
            if (g.st === "idle" && dist(g, hero) < TUNE.pickup && hero.lift < .5) {
                g.st = "follow";
                flock.push(g);
                pop(g.x, g.y, "baa");
            }
            if (g.st === "follow") {
                const home = tileAt(hero.x, hero.y) === "pen";
                const tgt = home ? hero : trailPoint((flock.indexOf(g) + 1) * TUNE.followGap);
                const dx = tgt.x - g.x, dy = tgt.y - g.y, d = Math.hypot(dx, dy);
                if (d > .01) {
                    const mv = Math.min(d, TUNE.goatSpeed * dt * groundPace(g) * Math.min(1, d * 2));
                    goatMove(g, dx / d * mv, dy / d * mv);
                    if (Math.abs(dx) > .05) g.face = Math.sign(dx);
                }
                if (tileAt(g.x, g.y) === "shrine") {
                    teleport(g);
                    continue;
                }
                if (tileAt(g.x, g.y) === "pen") {
                    flock.splice(flock.indexOf(g), 1);
                    pop(g.x, g.y, "saved!");
                    g.spot = penSpot();
                    g.st = "saved";
                    continue;
                }
                if (dist(g, hero) > TUNE.loseTrail) {
                    g.st = "idle";
                    flock.splice(flock.indexOf(g), 1);
                    pop(g.x, g.y, "baa?");
                    const fenceNear = [ [ 0, 0 ], [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ].some(([ox, oy]) => tileAt(g.x + ox, g.y + oy) === "fence");
                    say(fenceNear ? "Goats can't jump fences. Go back the long way." : "A goat lost the trail. Go back for it.");
                }
            }
        }
        updateHud();
        const saved = goats.filter(g => g.st === "saved").length, dead = goats.filter(g => g.st === "dead").length;
        if (saved + dead === goats.length) finish(saved > 0);
    }
    function moveAxis(o, ax, d, r, blocks, bounce) {
        o[ax] += d;
        const x0 = Math.floor(o.x - r), x1 = Math.floor(o.x + r), y0 = Math.floor(o.y - r), y1 = Math.floor(o.y + r);
        for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
            if (!blocks(tileAt(tx, ty))) continue;
            const v = bounce ? ax === "x" ? o.vx : o.vy : 0;
            if (ax === "x") o.x = d > 0 ? tx - r - 1e-4 : tx + 1 + r + 1e-4; else o.y = d > 0 ? ty - r - 1e-4 : ty + 1 + r + 1e-4;
            if (bounce) {
                if (ax === "x") o.vx = 0; else o.vy = 0;
            }
            return Math.abs(v);
        }
        return 0;
    }
    function goatMove(g, dx, dy) {
        moveAxis(g, "x", dx, TUNE.goatR, goatBlocks, false);
        moveAxis(g, "y", dy, TUNE.goatR, goatBlocks, false);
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
    function penSpot() {
        const n = goats.filter(o => o.st === "saved").length;
        return {
            x: penBox.x + .45 + n % 3 * .55,
            y: penBox.y + .7 + (n / 3 | 0) * .5
        };
    }
    function teleport(g) {
        const i = flock.indexOf(g);
        if (i >= 0) flock.splice(i, 1);
        for (let k = 0; k < 6; k++) puffs.push({
            x: g.x,
            y: g.y,
            vx: Math.cos(k * 1.05) * 1.2,
            vy: Math.sin(k * 1.05) * 1.2 - .8,
            life: .7
        });
        pop(g.x, g.y, "to the pen!");
        const sp = penSpot();
        g.st = "saved";
        g.spot = sp;
        g.x = sp.x;
        g.y = sp.y;
        for (let k = 0; k < 6; k++) puffs.push({
            x: g.x,
            y: g.y,
            vx: Math.cos(k * 1.05) * 1.2,
            vy: Math.sin(k * 1.05) * 1.2 - .8,
            life: .7
        });
    }
    function thud() {
        shake = .25;
        say("Thud! Easy on the hedges.");
        for (const g of flock) if (dist(g, hero) < TUNE.thudRange) g.fear += TUNE.thudFear * (1 - dist(g, hero) / TUNE.thudRange / 1.5);
    }
    function faint(g, secs, quiet) {
        g.st = "fainted";
        g.t = secs;
        g.tMax = secs;
        g.fear = 100;
        const i = flock.indexOf(g);
        if (i >= 0) flock.splice(i, 1);
        pop(g.x, g.y, "faint!");
        if (quiet) return;
        say("A goat fainted. It'll get back up in a moment.");
        for (const o of goats) if (o !== g && (o.st === "follow" || o.st === "idle") && dist(o, g) < TUNE.startleRange) o.fear += TUNE.startle;
    }
    function kill(g, why, cause) {
        g.st = "dead";
        g.t = 0;
        lastCause = cause;
        shake = .35;
        const i = flock.indexOf(g);
        if (i >= 0) flock.splice(i, 1);
        say(`Oh no, a goat ${why}.`);
    }
    function updateHud() {
        hud.saved.textContent = goats.filter(g => g.st === "saved").length;
        hud.alive.textContent = goats.filter(g => g.st !== "dead").length;
        hud.total.textContent = goats.length;
        const s = Math.max(0, Math.ceil(seasonT));
        $("seasonName").textContent = season === "summer" ? "Summer" : "Winter";
        $("seasonTime").textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, "0")}`;
        const lt = Math.max(0, Math.ceil(levelT));
        $("levelTime").textContent = `${lt / 60 | 0}:${String(lt % 60).padStart(2, "0")}`;
        $("levelTime").parentNode.classList.toggle("low", lt <= 15);
        const ic = ASSETS[season].icon;
        if (!$("seasonIcon").src.endsWith(ic)) $("seasonIcon").src = ic;
    }
    function resize() {
        const st = $("stage"), dpr = Math.min(devicePixelRatio || 1, 2);
        const availW = (rot ? innerHeight : innerWidth) - (isPhone() ? 30 : 0);
        const wrapW = Math.min(st.clientWidth - 16, availW);
        const availH = (rot ? innerWidth : innerHeight) - st.offsetTop - (isPhone() ? 40 : 70);
        const fitT = Math.floor(Math.min(wrapW / W, availH / H));
        T = Math.max(10, fitT, Math.min(96, Math.floor(Math.min(wrapW / 13, availH / 8))));
        VW = Math.min(W * T, Math.floor(wrapW));
        VH = Math.min(H * T, Math.floor(availH));
        cv.style.width = VW + "px";
        cv.style.height = VH + "px";
        cv.width = VW * dpr;
        cv.height = VH * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        aimCamera(1);
    }
    let VW = 400, VH = 300, cam = {
        x: 0,
        y: 0,
        z: 1
    };
    function camTarget() {
        if (state === "open" && opn) return openView();
        if (state === "play" && per && per.scene) {
            const cl0 = (v, view, world) => world <= view ? world / 2 : Math.max(view / 2, Math.min(world - view / 2, v));
            return {
                x: cl0(per.x * T, VW, W * T),
                y: cl0(per.y * T, VH, H * T),
                z: 1
            };
        }
        const cl = (v, view, world) => world <= view ? world / 2 : Math.max(view / 2, Math.min(world - view / 2, v));
        return {
            x: cl(hero.x * T, VW, W * T),
            y: cl(hero.y * T, VH, H * T),
            z: 1
        };
    }
    const overview = () => ({
        x: W * T / 2,
        y: H * T / 2,
        z: Math.min(1, VW / (W * T), VH / (H * T))
    });
    const focus = (o, z = .85) => o ? {
        x: o.x * T,
        y: o.y * T,
        z: z
    } : overview();
    function aimCamera(k) {
        if (!hero || !grid) return;
        const t = camTarget();
        cam.x += (t.x - cam.x) * k;
        cam.y += (t.y - cam.y) * k;
        cam.z += (t.z - cam.z) * k;
    }
    function drawMiniMap() {
        if (VW >= W * T && VH >= H * T || state === "open") return;
        const c = Math.max(3, Math.floor(Math.min(VW * .26 / W, VH * .34 / H))), mw = W * c, mh = H * c, mx = VW - mw - 8, my = 8;
        const winter = season === "winter";
        const col = {
            wall: winter ? "#4d5a4a" : "#3f7a2c",
            floor: winter ? "#eef1f4" : "#efc27a",
            mud: winter ? "#a9d3ee" : "#7a4a2a",
            pond: winter ? "#bfe3f5" : "#2f8fd0",
            fence: "#a5642c",
            shrine: "#b07ad8",
            pen: "#e9b23a"
        };
        ctx.save();
        ctx.globalAlpha = .9;
        ctx.fillStyle = "#0b0805";
        ctx.fillRect(mx - 3, my - 3, mw + 6, mh + 6);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            ctx.fillStyle = PUSHW.has(y * W + x) ? PUSHW.miniColor : col[grid[y * W + x]] || col.floor;
            ctx.fillRect(mx + x * c, my + y * c, c, c);
        }
        const dot = (o, r, f) => {
            ctx.fillStyle = f;
            ctx.beginPath();
            ctx.arc(mx + o.x * c, my + o.y * c, r, 0, 7);
            ctx.fill();
            ctx.strokeStyle = "#0b0805";
            ctx.lineWidth = 1;
            ctx.stroke();
        };
        for (const g of goats) if (g.st !== "dead") dot(g, Math.max(1.5, c * .35), g.st === "lured" ? "#ff7aa8" : "#ffffff");
        if (siren) dot(siren, Math.max(2.5, c * .55), "#e8335f");
        if (per && !per.gone) dot(per, Math.max(2.5, c * .55), "#7ccf5a");
        dot(hero, Math.max(3, c * .6), "#2c55c9");
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        const vw = VW / cam.z / T, vh = VH / cam.z / T;
        ctx.strokeRect(mx + (cam.x / T - vw / 2) * c, my + (cam.y / T - vh / 2) * c, vw * c, vh * c);
        ctx.restore();
    }
    addEventListener("resize", layout);
    function drawFeet(im, x, footY, h, flip, alpha = 1) {
        if (!im) return false;
        const w = h * im.width / im.height;
        ctx.save();
        ctx.globalAlpha *= alpha;
        ctx.translate(x, footY);
        if (flip) ctx.scale(-1, 1);
        ctx.drawImage(im, -w / 2, -h, w, h);
        ctx.restore();
        return true;
    }
    function drawFit(im, x, y, w, h) {
        if (!im) return false;
        const k = Math.min(w / im.width, h / im.height), dw = im.width * k, dh = im.height * k;
        ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
        return true;
    }
    function drawTiles() {
        const A = ASSETS[season], floors = [].concat(A.floor), mud = art(A.mud), fence = art(A.fence), shrine = art(A.shrine), hedges = [].concat(A.hedge);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const k = PUSHW.has(y * W + x) ? PUSHW.under(y * W + x) : grid[y * W + x], px = x * T, py = y * T;
            const floor = k === "mud" && mud ? mud : art(floors[tileHash(x, y) % floors.length]);
            if (floor) ctx.drawImage(floor, px, py, T + .5, T + .5); else {
                ctx.fillStyle = season === "summer" ? "#dacf64" : "#eaf1f6";
                ctx.fillRect(px, py, T + .5, T + .5);
            }
            if (k === "wall") {
                if (L.map[y][x] === "X") {
                    const pr = [].concat(A.prop || []);
                    shadow(px + T / 2, py + T * .84, T * .42);
                    drawFit(art(pr[tileHash(x, y) % pr.length]), px - T * .06, py - T * .12, T * 1.12, T * 1.12);
                    continue;
                }
                ctx.fillStyle = A.hedgeBase;
                ctx.fillRect(px, py + T * .15, T + .5, T * .75);
                drawFit(art(hedges[tileHash(x, y) % hedges.length]), px - T * .04, py - T * .02, T * 1.08, T * 1.04);
            }
        }
        const big = pondBox && L.pond && art(ASSETS[season]["pond" + (L.pond === "large" ? "Large" : "Medium")]);
        if (big) drawFit(big, pondBox.x * T - T * .1, pondBox.y * T - T * .12, pondBox.w * T + T * .2, pondBox.h * T + T * .24); else for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (grid[y * W + x] === "pond") drawPondTile(x, y);
        if (penBox) {
            const p = penBox;
            drawFit(art(A.pen), p.x * T, p.y * T, p.w * T, p.h * T);
        }
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const k = grid[y * W + x], px = x * T, py = y * T;
            if (k === "shrine") drawFit(shrine, px - T * .08, py - T * .28, T * 1.16, T * 1.2);
            if (k === "fence") TERRAIN.drawFence(ctx, fence, art(A.fenceAlong), px, py, T, TERRAIN.fenceAlong(tileAt, x, y));
        }
        PUSHW.draw(ctx, T, art(PUSH_ART));
    }
    function drawPondTile(x, y) {
        const im = art(ASSETS[season].pond), px = x * T, py = y * T;
        if (!im) {
            ctx.fillStyle = season === "winter" ? "#cfe9f5" : "#58bfe6";
            ctx.fillRect(px, py, T + .5, T + .5);
            return;
        }
        const iw = im.width, ih = im.height, h = T / 2;
        const open = (dx, dy) => tileAt(x + dx, y + dy) === "pond";
        for (const qy of [ 0, 1 ]) for (const qx of [ 0, 1 ]) {
            const dx = qx ? 1 : -1, dy = qy ? 1 : -1;
            const sx = open(dx, 0) ? iw * .3 : qx ? iw / 2 : 0;
            const sy = open(0, dy) ? ih * .3 : qy ? ih / 2 : 0;
            ctx.drawImage(im, sx, sy, iw / 2 - (open(dx, 0) ? iw * .1 : 0), ih / 2 - (open(0, dy) ? ih * .1 : 0), px + qx * h, py + qy * h, h + .5, h + .5);
        }
        const decor = art(ASSETS[season].pondDecor);
        if (decor && tileHash(x, y) % 3 === 0) drawFit(decor, px + T * .18, py + T * .3, T * .64, T * .4);
    }
    function shadow(x, y, r) {
        ctx.fillStyle = "rgba(0,0,0,0.18)";
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * .35, 0, 0, 7);
        ctx.fill();
    }
    function drawGoat(g) {
        const x = g.x * T, foot = (g.y + .3) * T, h = T * (g.st === "fainted" ? .6 : .82);
        const key = g.st === "dead" ? null : g.st === "fainted" ? "faint" : g.st === "lured" || g.fear > 55 ? "scared" : "calm";
        if (g.st === "dead") return;
        shadow(x, foot, T * .3);
        const moving = (g.st === "follow" || g.st === "lured" || g.st === "shrine" || g.st === "bolt" || g.st === "penned") && Math.hypot(g.x - (g.lx ?? g.x), g.y - (g.ly ?? g.y)) > .002;
        g.lx = g.x;
        g.ly = g.y;
        const im = key === "faint" ? sprite("goatFaint") : key === "scared" ? sprite("goatScared") : moving ? sprite("goatWalk", time + g.x * .13) : sprite("goatIdle");
        const bob = 0;
        const jit = key === "scared" ? Math.sin(time * 60) * T * .025 : 0;
        if (!drawFeet(im, x + jit, foot - bob, h, g.face < 0)) {
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(x, foot - h / 2, h / 3, 0, 7);
            ctx.fill();
        }
        if (g.st === "idle") {
            ctx.fillStyle = "#1d1b18";
            ctx.globalAlpha = .5 + .5 * Math.sin(time * 4);
            ctx.font = `700 ${T * .32}px Inter, sans-serif`;
            ctx.textAlign = "center";
            ctx.fillText("?", x, foot - h - T * .05);
            ctx.globalAlpha = 1;
            ctx.textAlign = "start";
        }
        if (g.st === "lured") {
            ctx.fillStyle = "#c2185b";
            ctx.font = `700 ${T * .34}px Inter, sans-serif`;
            ctx.textAlign = "center";
            ctx.fillText("♪", x + Math.sin(time * 6) * T * .15, foot - h - T * .05);
            ctx.textAlign = "start";
        }
        if (g.fear > 2 && g.st !== "fainted" && g.st !== "lured" && g.st !== "shrine") {
            const w = T * .6, f = g.fear / 100, bh = Math.max(3, T / 10);
            ctx.fillStyle = "rgba(0,0,0,.3)";
            ctx.fillRect(x - w / 2, foot - h - bh - 2, w, bh);
            ctx.fillStyle = f > .6 ? "#d2452b" : "#e3b23c";
            ctx.fillRect(x - w / 2, foot - h - bh - 2, w * f, bh);
        }
        if (g.st === "fainted") {
            ctx.strokeStyle = "#2f7d3a";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(x, foot - h * .45, T * .42, -Math.PI / 2, -Math.PI / 2 + (1 - g.t / (g.tMax || TUNE.faintTime)) * 6.283);
            ctx.stroke();
        }
    }
    function drawHero() {
        const x = hero.x * T, foot = (hero.y + .32) * T - hero.lift * T * .38, h = T * 1.18;
        shadow(x, (hero.y + .32) * T, T * .32 * (1 - hero.lift * .3));
        const up = hero.walk > 0 && hero.vy < -.3 && -hero.vy > Math.abs(hero.vx) * .8;
        const im = hero.walk > 0 ? sprite(up ? "shepBack" : "shepWalk", hero.walk) : sprite("shepStand");
        if (!drawFeet(im, x, foot, h, !up && hero.face < 0 && hero.walk > 0)) {
            ctx.fillStyle = "#2c55c9";
            ctx.beginPath();
            ctx.arc(x, foot - h / 2, h / 3, 0, 7);
            ctx.fill();
        }
    }
    function drawSiren() {
        if (!siren) return;
        const x = siren.x * T, y = siren.y * T, R = L.siren.radius * T, singing = siren.mode === "sing";
        ctx.save();
        ctx.fillStyle = singing ? "rgba(214,40,110,0.14)" : "rgba(120,40,80,0.05)";
        ctx.beginPath();
        ctx.arc(x, y, R, 0, 7);
        ctx.fill();
        ctx.setLineDash([ T * .25, T * .18 ]);
        ctx.lineDashOffset = -time * T * (singing ? 1.2 : .2);
        ctx.strokeStyle = singing ? "rgba(150,30,70,0.75)" : "rgba(150,30,70,0.25)";
        ctx.lineWidth = Math.max(2, T / 14);
        ctx.beginPath();
        ctx.arc(x, y, R, 0, 7);
        ctx.stroke();
        ctx.restore();
        if (singing) {
            ctx.fillStyle = "#1d1b18";
            ctx.font = `700 ${T * .5}px Inter, sans-serif`;
            ctx.textAlign = "center";
            for (let i = 0; i < 4; i++) {
                const a = time * .9 + i * 1.57, rr = R * (.45 + .4 * ((time * .5 + i * .25) % 1));
                ctx.globalAlpha = .75;
                ctx.fillText(i % 2 ? "♪" : "♫", x + Math.cos(a) * rr, y + Math.sin(a) * rr);
            }
            ctx.globalAlpha = 1;
            ctx.textAlign = "start";
        }
        for (const g of goats) if (g.st === "lured") {
            const gx = g.x * T, gy = g.y * T, d = Math.hypot(gx - x, gy - y), n = Math.max(6, d / (T * .2));
            ctx.save();
            ctx.strokeStyle = "rgba(194,24,91,0.8)";
            ctx.lineWidth = Math.max(2, T / 12);
            ctx.setLineDash([ T * .18, T * .12 ]);
            ctx.lineDashOffset = time * T * 2;
            ctx.beginPath();
            for (let i = 0; i <= n; i++) {
                const k = i / n, w = Math.sin(k * 9 - time * 10) * T * .12 * Math.sin(k * Math.PI);
                ctx[i ? "lineTo" : "moveTo"](x + (gx - x) * k - (gy - y) / d * w, y - T * .3 * (1 - k) + (gy - y) * k + (gx - x) / d * w);
            }
            ctx.stroke();
            ctx.restore();
        }
        const near = goats.some(g => g.st === "lured" && dist(g, siren) < TUNE.chompRange);
        const pulling = goats.some(g => g.st === "lured");
        const pose = state !== "play" ? "sirenIdle" : siren.eatT > 0 ? "sirenEat" : near ? "sirenChomp" : pulling ? "sirenSing" : singing ? "sirenWander" : "sirenIdle";
        shadow(x, y + T * .38, T * .4);
        const bob = singing ? Math.sin(time * 5) * T * .04 : 0;
        const big = siren.eatT > 0 ? 1 + .18 * Math.sin(Math.min(1, (1.4 - siren.eatT) * 3) * Math.PI) : 1;
        const flipH = pose === "sirenWander" && siren.x < (siren.lx ?? siren.x) - .001;
        siren.lx = siren.x;
        drawFeet(sprite(pose, time), x, y + T * .45 + bob, T * 1.55 * big, flipH);
    }
    function drawPersephone() {
        const x = per.x * T, y = per.y * T, sc = per.scene, P = L.persephone;
        if (!sc && !per.gone) {
            const R = P.radius * T;
            ctx.save();
            ctx.fillStyle = "rgba(120,190,70,0.14)";
            ctx.beginPath();
            ctx.arc(x, y, R, 0, 7);
            ctx.fill();
            ctx.setLineDash([ T * .22, T * .16 ]);
            ctx.lineDashOffset = time * T * .6;
            ctx.strokeStyle = "rgba(60,130,40,0.7)";
            ctx.lineWidth = Math.max(2, T / 14);
            ctx.beginPath();
            ctx.arc(x, y, R, 0, 7);
            ctx.stroke();
            ctx.restore();
            ctx.fillStyle = "#d9577a";
            ctx.font = `700 ${T * .42}px Inter, sans-serif`;
            ctx.textAlign = "center";
            ctx.globalAlpha = .8;
            for (let i = 0; i < 3; i++) {
                const a = -time * .6 + i * 2.09;
                ctx.fillText("✿", x + Math.cos(a) * R * .8, y + Math.sin(a) * R * .8);
            }
            ctx.globalAlpha = 1;
            ctx.textAlign = "start";
        }
        let key = "persephone", h = T * 1.35, flip = false;
        if (sc && sc.k === "leave" && sc.t < 2) {
            key = sc.t < 1 ? "hadesA" : "hadesB";
            h = T * 1.75;
        } else if (sc && sc.k === "leave") {
            key = "hadesPoof";
            h = T * 1.7 * (1 + (sc.t - 2) * .3);
        } else if (sc && sc.k === "back") {
            const p = sc.t < .7;
            key = p ? "hadesPoof" : "comesBack";
            h = T * (p ? 1.7 * (1.3 - sc.t * .4) : 1.7);
        } else if (per.poseT > 0) {
            key = "spawnGoats";
            h = T * 1.6;
        } else {
            const mv = Math.hypot(per.x - (per.lx ?? per.x), per.y - (per.ly ?? per.y)) > 5e-4;
            if (mv) {
                key = "persephoneWalk";
                flip = per.x < per.lx - 5e-4;
            }
        }
        per.lx = per.x;
        per.ly = per.y;
        const fade = sc && sc.k === "leave" && sc.t >= 2 ? Math.max(0, 1 - (sc.t - 2) / .9) : sc && sc.k === "back" ? Math.min(1, sc.t * 4) : 1;
        shadow(x, y + T * .38, T * .38);
        drawFeet(sprite(key, time), x, y + T * .45, h, flip, fade);
    }
    function drawFlip() {
        if (flipFx <= 0) return;
        const k = flipFx / 1.4;
        ctx.fillStyle = season === "winter" ? `rgba(225,240,250,${.55 * k})` : `rgba(255,235,150,${.45 * k})`;
        ctx.fillRect(0, 0, W * T, H * T);
    }
    function draw() {
        ctx.fillStyle = "#2f4a22";
        ctx.fillRect(0, 0, VW, VH);
        ctx.save();
        ctx.translate(VW / 2, VH / 2);
        ctx.scale(cam.z, cam.z);
        ctx.translate(-cam.x, -cam.y);
        if (shake > 0) ctx.translate((Math.random() - .5) * T * .25, (Math.random() - .5) * T * .25);
        drawTiles();
        ctx.fillStyle = ASSETS[season].tint;
        ctx.fillRect(0, 0, W * T, H * T);
        const things = goats.filter(g => g.st !== "dead").map(g => ({
            y: g.y,
            d: () => drawGoat(g)
        }));
        things.push({
            y: hero.y + .01,
            d: drawHero
        });
        if (siren) things.push({
            y: siren.y,
            d: drawSiren
        });
        if (per && !per.hide && (!per.gone || per.scene)) things.push({
            y: per.y,
            d: drawPersephone
        });
        things.sort((a, b) => a.y - b.y).forEach(t => t.d());
        ctx.font = `600 ${Math.max(11, T * .34)}px Inter, system-ui, sans-serif`;
        ctx.textAlign = "center";
        for (const f of puffs) {
            ctx.globalAlpha = Math.max(0, f.life / .8);
            ctx.fillStyle = "#fbf6e6";
            ctx.strokeStyle = "#0b0805";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(f.x * T, f.y * T, T * .14 * (1.6 - f.life), 0, 7);
            ctx.fill();
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
        for (const p of popups) {
            ctx.globalAlpha = Math.min(1, p.life);
            if (p.big) {
                ctx.save();
                ctx.font = `800 ${T * .7}px Inter, system-ui, sans-serif`;
                ctx.lineWidth = T * .12;
                ctx.strokeStyle = "#0b0805";
                ctx.fillStyle = "#e8335f";
                const yy = (p.y - 1.3 - (1.4 - p.life) * .4) * T;
                ctx.strokeText(p.t, p.x * T, yy);
                ctx.fillText(p.t, p.x * T, yy);
                ctx.restore();
                continue;
            }
            ctx.fillStyle = "#1d1b18";
            ctx.fillText(p.t, p.x * T, (p.y - .9 - (1.2 - p.life) * .6) * T);
        }
        ctx.globalAlpha = 1;
        ctx.textAlign = "start";
        drawGate();
        drawFlip();
        ctx.restore();
        ctx.save();
        drawMiniMap();
        drawStory();
        if (stick) {
            ctx.strokeStyle = "rgba(0,0,0,.4)";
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
        const dt = window.levelPaused ? 0 : Math.min(.05, (now - prev) / 1e3);
        prev = now;
        if (pauseCard) {
            pauseCard.t += dt;
            time += dt;
        } else if (state === "play") {
            if (dt) {
                step(dt);
                if (state === "play") {
                    discover(dt);
                    checkPause();
                    stepFloats(dt);
                }
            }
        } else {
            time += dt;
            if (state === "open" && opn && dt) stepOpen(dt);
        }
        aimCamera(Math.min(1, dt * (state === "open" ? 3 : 8)));
        shake = Math.max(0, shake - dt);
        for (const p of popups) p.life -= dt;
        popups = popups.filter(p => p.life > 0);
        for (const f of puffs) {
            f.life -= dt;
            f.x += f.vx * dt;
            f.y += f.vy * dt;
        }
        puffs = puffs.filter(f => f.life > 0);
        draw();
        requestAnimationFrame(frame);
    }
    layout();
    loadLevel(level);
    markLevel();
    requestAnimationFrame(frame);
    window.GAME = {
        tiltEvent: e => onTilt(e),
        get push() {
            return PUSHW;
        },
        get state() {
            return state;
        },
        get grid() {
            return grid;
        },
        get W() {
            return W;
        },
        get H() {
            return H;
        },
        get penBox() {
            return penBox;
        },
        heroBlocks: t => heroBlocks(t),
        goatBlocks: t => goatBlocks(t),
        get hero() {
            return hero;
        },
        get goats() {
            return goats;
        },
        get flock() {
            return flock;
        },
        get season() {
            return season;
        },
        get siren() {
            return siren;
        },
        get per() {
            return per;
        },
        get pauseShown() {
            return pauseShown;
        },
        get clock() {
            return levelT;
        },
        get pauseCard() {
            return pauseCard;
        },
        get floats() {
            return floats.map(f => f.text);
        },
        get seen() {
            return [ ...seen ];
        },
        get caption() {
            const c = opn && OPEN.caption.find(c => opn.t >= c[0] && opn.t < c[1]);
            return c ? c[2] : null;
        },
        get says() {
            return opn && opn.t >= OPEN.says[0] && opn.t < OPEN.says[1] ? OPEN.says[2] : null;
        },
        get gate() {
            return opn ? opn.gate : null;
        },
        get openT() {
            return opn ? opn.t : null;
        },
        skip: () => skipOpen(),
        tap: () => closePause(),
        step: step,
        go: go
    };
}