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
        startle: 26,
        startleRange: 1.3,
        tiltMax: 22,
        tiltDead: 3,
        stickDead: .12,
        stickRun: .9
    };
    const HERA = {
        PATIENCE: 6,
        WARN: 3,
        RAGE: 3.5,
        RAGEMAX: 9,
        LOOK: .9,
        CHARGE: 1.4,
        WAVE: 1.3,
        AFTER: 3,
        STAGGER: .3,
        APPLE: {
            FEATHERS: .6,
            POWER: 1.2,
            ZAP: 1.6,
            END: 2.5
        }
    };
    const BOLT = {
        PACE: 4.4,
        FAR: 9,
        NEAR: 5,
        DAZE: 1.3,
        RUN: [ 3, 5 ],
        FLEE: [ 3, 9 ]
    };
    const BIRD = {
        EVERY: 20,
        WARN: 1.4,
        SECS: 1.2,
        REACH: 2.2,
        NEAR: 9
    };
    const WATER = {
        FILL: 1,
        REACH: .62,
        SPLASH: 1.05,
        CURE: .9
    };
    const APPLE = .42;
    const FLAME = {
        up: .7,
        down: 1.6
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
    (function loadAll(o) {
        if (typeof o === "string") {
            if (/\.(png|svg|jpg)$/.test(o)) load(o);
        } else if (o && typeof o === "object") for (const k in o) loadAll(o[k]);
    })(ASSETS);
    const SPEECH = window.SPEECH || {
        voices: {},
        lines: {}
    };
    for (const v of Object.values(SPEECH.voices)) for (const f of Object.values(v.faces || {})) load(f[0]);
    const SHEP_FACE = [ "art/shepherd/shep-front.png", .25, 0, .5, .5 ];
    if (window.TREATS) load(TREATS.art);
    let TR = null;
    const tileHash = (x, y) => (x * 73856093 ^ y * 19349663) >>> 0;
    const art = src => {
        const im = IMG[src];
        return im && im.ok ? im : null;
    };
    const sprite = (k, t = 0) => {
        const a = ASSETS.sprites[k], f = a.frames.length > 1 ? Math.floor(t * (a.fps || 6)) % a.frames.length : 0;
        return art(a.frames[f]);
    };
    const frameOf = (k, i) => art(ASSETS.sprites[k].frames[Math.max(0, Math.min(ASSETS.sprites[k].frames.length - 1, i))]);
    let level = 0, L, grid, W, H, T = 40, hero, goats, trail, flock, state = "ready";
    let levelT = 0, puffs = [], shake = 0, time = 0, popups = [], heroTile = -1;
    let goal = 0, visit = null, hush = false, fenceT = 0;
    let hera = null, throne = null;
    let look = [], palaceEnd = 0, doors = null, deco = new Map;
    let usedShrines = new Set;
    const keys = new Set;
    const input = {
        kx: 0,
        ky: 0,
        tx: 0,
        ty: 0,
        sx: 0,
        sy: 0,
        ex: 0,
        ey: 0
    };
    const KIND = {
        "#": "wall",
        T: "wall",
        K: "wall",
        C: "wall",
        B: "wall",
        V: "wall",
        W: "wall",
        Q: "wall",
        I: "wall",
        ".": "floor",
        ",": "floor",
        m: "mud",
        F: "fence",
        S: "shrine",
        P: "pen",
        D: "floor",
        a: "floor",
        "@": "floor",
        g: "floor"
    };
    let penBox = null;
    const PENS = {
        gateAt: b => ({
            x: b.x - 1,
            y: b.y
        }),
        onRing: (b, x, y) => !!b && x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + b.h && !(x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h),
        piece(im, x, y, flip) {
            if (!im) return;
            if (flip) {
                ctx.save();
                ctx.translate((x + 1) * T, y * T);
                ctx.scale(-1, 1);
                ctx.drawImage(im, 0, 0, T + .5, T + .5);
                ctx.restore();
            } else ctx.drawImage(im, x * T, y * T, T + .5, T + .5);
        },
        drawPen(b, k) {
            const A = ASSETS.pen, x0 = b.x - 1, y0 = b.y - 1, x1 = b.x + b.w, y1 = b.y + b.h, g = PENS.gateAt(b), fl = art(A.floor);
            for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (fl) ctx.drawImage(fl, x * T, y * T, T + .5, T + .5);
            for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
                if (!PENS.onRing(b, x, y) || x === g.x && y === g.y) continue;
                const side = x === x0 || x === x1, end = y === y0 || y === y1;
                PENS.piece(art(side && end ? y === y0 ? A.cornerTop : A.cornerBottom : side ? A.up : A.across), x, y, side && x === x1);
            }
            PENS.piece(art(A.gate[k < .25 ? 0 : k < .75 ? 1 : 2]), g.x, g.y, false);
        },
        viaGate(b, g, to) {
            const d = PENS.gateAt(b), line = d.x + 1, inside = o => o.x >= line, my = d.y + .5;
            if (inside(g) === inside(to) && !(to.x > line - 1 && to.y >= d.y + 1 && !inside(to))) return to;
            const lined = Math.abs(g.y - my) < .2, inDoor = g.x < line && g.x >= line - 1 && g.y < d.y + 1;
            if (inside(to)) return lined || inDoor ? {
                x: line + .4,
                y: my
            } : {
                x: line - 1.4,
                y: my
            };
            if (inside(g)) return lined ? {
                x: line - .6,
                y: my
            } : {
                x: line + .45,
                y: my
            };
            return to;
        }
    };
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
    let PUSHW = null, hopT = null, mapVer = 0, springSide = [];
    const PUSH_PLAIN = "#.,I@gTmCKDQVWa";
    function makePush() {
        const keyStatic = [];
        L.map.forEach((row, y) => [ ...row ].forEach((c, x) => {
            if (!PUSH_PLAIN.includes(c)) keyStatic.push(y * W + x);
        }));
        springSide = [];
        L.map.forEach((row, y) => [ ...row ].forEach((c, x) => {
            if (c !== "W" && !heroBlocks(grid[y * W + x]) && [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ].some(([dx, dy]) => (L.map[y + dy] || "")[x + dx] === "W")) springSide.push(y * W + x);
        }));
        const away = () => goats.filter(g => g.st !== "saved");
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
            }, ...away().map(g => ({
                x: g.x,
                y: g.y,
                r: TUNE.goatR
            })), ...pushBodies() ],
            heroPass: i => !heroBlocks(grid[i]),
            goatPass: i => !goatBlocks(grid[i]),
            maybeOpen: () => false,
            dynGroup: () => null,
            floorOK: i => [ "floor", "mud" ].includes(grid[i]),
            goatTiles: () => away().map(g => idx(g.x, g.y)),
            homes: () => {
                const o = [];
                for (let i = 0; i < W * H; i++) if (grid[i] === "pen" || grid[i] === "shrine") o.push(i);
                return o;
            },
            icy: () => false,
            ice: () => {},
            bump: true,
            link: () => true,
            hop: (x, y) => {
                hopT = {
                    x0: hero.x,
                    y0: hero.y,
                    x: x,
                    y: y,
                    t: 0
                };
                hero.vx = hero.vy = 0;
            },
            lean: (dx, dy) => {
                const [ix, iy] = moveInput();
                const v = dx ? iy : ix;
                return Math.abs(v) > .08 ? v : dx ? Math.floor(hero.y) + .5 - hero.y : Math.floor(hero.x) + .5 - hero.x;
            },
            canClear: (t, dx, dy) => (!onTile(t).length || !!backOff(t, dx, dy) && !onTile(t).some(g => !live(g))) && !pushBodies().some(o => idx(o.x, o.y) === t),
            clear: (t, dx, dy) => {
                const b = backOff(t, dx, dy);
                for (const g of onTile(t)) g.shove = {
                    x: b.x + (Math.random() - .5) * .3,
                    y: b.y + (Math.random() - .5) * .2,
                    t: 0
                };
            },
            allow: () => true,
            keys: () => [ ...keyStatic, ...springSide, ...apples.keys(), ...[ ...vases ].filter(([, v]) => v.broken).map(([i]) => i), ...goats.filter(g => !live(g) && g.st !== "saved").map(g => idx(g.x, g.y)), ...TR ? TR.keys() : [] ],
            say: say,
            pop: pop,
            moved: a => {
                if (TR) {
                    if (TR.hidden.has(a)) shake = .12;
                    TR.moved(a);
                }
                mapChanged();
            }
        });
        L.map.forEach((row, y) => [ ...row ].forEach((c, x) => {
            if (c === "I") PUSHW.add(y * W + x, "floor");
        }));
    }
    const onTile = t => goats.filter(g => g.st !== "saved" && Math.abs(g.x - (t % W + .5)) < .5 + TUNE.goatR && Math.abs(g.y - ((t / W | 0) + .5)) < .5 + TUNE.goatR);
    const backOff = (t, dx, dy) => {
        for (const d of [ -dy * W - dx, dx ? W : 1, dx ? -W : -1 ]) {
            const n = t + d;
            if (!goatBlocks(grid[n]) && grid[n] !== "shrine") return {
                x: n % W + .5,
                y: (n / W | 0) + .5
            };
        }
        return null;
    };
    const pushBodies = () => [ hera ].filter(Boolean).map(o => ({
        x: o.x,
        y: o.y,
        r: .32
    }));
    const inPalace = x => x < palaceEnd + .5;
    function loadLevel(i) {
        L = LEVELS[i];
        H = L.map.length;
        W = L.map[0].length;
        grid = [];
        look = [];
        goats = [];
        trail = [];
        flock = [];
        popups = [];
        puffs = [];
        hera = null;
        throne = null;
        bird = null;
        spring = null;
        deco = new Map;
        vases = new Map;
        apples = new Map;
        rubble = new Map;
        water = 0;
        jug = false;
        golds = 0;
        mad = 0;
        appleQ = [];
        cutin = null;
        fenceT = 0;
        const D = L.decor || {}, kinds = L.vases || [];
        doors = D.doors ? {
            x: D.doors[0],
            y: D.doors[1]
        } : null;
        let nv = 0;
        palaceEnd = 0;
        L.map.forEach(r => {
            const k = r.indexOf("D");
            if (k > palaceEnd) palaceEnd = k;
        });
        L.map.forEach((row, y) => [ ...row ].forEach((c, x) => {
            const i = y * W + x;
            grid[i] = KIND[c] || "floor";
            look[i] = c === "#" ? "brick" : c === "T" ? "hedge" : c === "C" ? "column" : null;
            if (c === "@") hero = {
                x: x + .5,
                y: y + .5,
                vx: 0,
                vy: 0,
                face: -1,
                walk: 0,
                lift: 0
            };
            if (c === "g") goats.push({
                x: x + .5,
                y: y + .5,
                hx: x + .5,
                hy: y + .5,
                fear: 0,
                st: "idle",
                t: 0,
                face: Math.random() < .5 ? -1 : 1,
                grace: 0,
                id: goats.length
            });
            if (c === "Q") bird = {
                x: x + .5,
                y: y + .5,
                i: i,
                blink: 0,
                warn: 0,
                scream: 0,
                next: 8,
                count: 0
            };
            if (c === "a") apples.set(i, true);
            if (c === "V") {
                vases.set(i, {
                    kind: kinds[nv] != null ? kinds[nv] : nv % ASSETS.vases.length,
                    broken: false
                });
                nv++;
            }
            if (c === "K" && !throne) throne = {
                x: x,
                y: y
            };
            if (c === "W" && !spring) spring = {
                x: x,
                y: y
            };
        }));
        for (const [kind, list] of Object.entries(D)) if (kind !== "doors" && kind !== "flames") for (const [x, y] of list) deco.set(y * W + x, kind);
        for (const [x, y] of D.flames || []) look[y * W + x] = "flame";
        {
            const [x, y] = L.hera.at;
            hera = {
                x: x + .5,
                y: y + .5,
                sx: x,
                sy: y,
                tx: x,
                ty: y,
                px: -1,
                py: -1,
                face: -1,
                home: null
            };
        }
        const pb = box("P");
        penBox = pb ? {
            x: pb.x + 1,
            y: pb.y + 1,
            w: pb.w - 2,
            h: pb.h - 2
        } : null;
        if (penBox) for (let y = pb.y; y < pb.y + pb.h; y++) for (let x = pb.x; x < pb.x + pb.w; x++) {
            const i = y * W + x, g = PENS.gateAt(penBox);
            grid[i] = PENS.onRing(penBox, x, y) ? x === g.x && y === g.y ? "floor" : "wall" : "pen";
            look[i] = PENS.onRing(penBox, x, y) ? "pen" : null;
        }
        TR = TERRAIN.treats ? TERRAIN.treats({
            cfg: L.treats,
            god: window.TREATS,
            W: W,
            hero: () => hero,
            goats: () => goats,
            art: art,
            pop: pop,
            popBig: popBig,
            burst: (x, y) => {
                for (let k = 0; k < 8; k++) puffs.push({
                    x: x,
                    y: y,
                    vx: Math.cos(k * .785) * 1.5,
                    vy: Math.sin(k * .785) * 1.5 - .5,
                    life: .6
                });
            },
            sound: k => voiceNote("harp", {
                treat: 1,
                eat: 0,
                found: 2,
                power: 4
            }[k] || 0),
            snub: g => speak("snub", g),
            gotPower: () => {}
        }) : null;
        goal = goats.length;
        visit = null;
        guide = null;
        hopT = null;
        mapVer = 0;
        makePush();
        levelT = L.time;
        heroTile = -1;
        usedShrines = new Set;
        mood = {
            k: "calm",
            t: 0,
            stay: 0
        };
        flameK = 0;
        if (hera) {
            hera.home = homeAround(hera, L.hera.range || 2);
            pickStep(hera, hera.home);
        }
        $("levelName").textContent = `${L.name} · ${L.difficulty}`;
        resize();
        updateHud();
    }
    const tileAt = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? "wall" : grid[(y | 0) * W + (x | 0)];
    const idx = (x, y) => (y | 0) * W + (x | 0);
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const safeTile = t => t === "pen" || t === "shrine";
    const kindOf = t => t;
    const groundPace = o => TERRAIN.pace(kindOf(tileAt(o.x, o.y)), o === hero ? "hero" : "herd");
    const heroBlocks = t => TERRAIN.blocks(kindOf(t), "hero");
    const goatBlocks = t => TERRAIN.blocks(kindOf(t), "herd");
    const walks = t => t === "floor" || t === "mud";
    function canHear(a, b) {
        const n = Math.ceil(dist(a, b) / .2);
        for (let i = 1; i < n; i++) if (tileAt(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n) === "wall") return false;
        return true;
    }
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
                if (!(n in d) && walks(tileAt(cx + dx, cy + dy)) && !(PUSHW && PUSHW.has(n))) {
                    d[n] = d[c] + 1;
                    home.add(n);
                    q.push(n);
                }
            }
        }
        return home;
    }
    function pickStep(o, home) {
        const cx = o.tx, cy = o.ty, opts = [];
        for (const [dx, dy] of [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ]) {
            const nx = cx + dx, ny = cy + dy;
            if (walks(tileAt(nx, ny)) && home.has(ny * W + nx) && !(nx === o.px && ny === o.py) && !(PUSHW && PUSHW.has(ny * W + nx))) opts.push([ nx, ny ]);
        }
        const pick = opts.length ? opts[Math.random() * opts.length | 0] : o.px >= 0 ? [ o.px, o.py ] : [ cx, cy ];
        o.px = cx;
        o.py = cy;
        o.tx = pick[0];
        o.ty = pick[1];
    }
    function stroll(o, speed, dt, home) {
        const gx = o.tx + .5, gy = o.ty + .5, dx = gx - o.x, dy = gy - o.y, d = Math.hypot(dx, dy), mv = speed * dt * groundPace(o);
        if (d <= mv) {
            o.x = gx;
            o.y = gy;
            pickStep(o, home);
        } else {
            o.x += dx / d * mv;
            o.y += dy / d * mv;
        }
        if (Math.abs(dx) > .02) o.face = Math.sign(dx);
        return true;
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
    function mapChanged() {
        mapVer++;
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
        wakeSound();
        if (KEYMAP[k]) {
            keys.add(k);
            e.preventDefault();
        }
        if (window.levelPaused) return;
        if (state === "open") {
            if (k === "Enter" && !e.repeat && opn) opn.enter = true;
            if (k === "Enter" || k === " ") e.preventDefault();
            return;
        }
        if (e.repeat && k === "Enter") {
            e.preventDefault();
            return;
        }
        if (state === "end") {
            if (k === "Enter" || k === " ") {
                e.preventDefault();
                if (!e.repeat) tapEnd();
            }
            return;
        }
        if (stop) {
            if (!e.repeat) {
                e.preventDefault();
                tapStop();
            }
            return;
        }
        if (state === "play" && (k === "Enter" || k === " ")) {
            e.preventDefault();
            tapLine();
            return;
        }
        if (state !== "play" && (k === "Enter" || k === " ")) {
            e.preventDefault();
            go(level);
        }
        if (state !== "play" && "123".includes(k) && LEVELS[+k - 1]) go(+k - 1);
        if (k === "r" && state === "play") start();
    });
    addEventListener("keyup", e => {
        if (opn && e.key === "Enter") opn.enter = false;
    });
    addEventListener("keyup", e => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));
    const STEER_KEY = "gngSteer", ASK_KEY = "gngTiltAsk";
    const steerMode = () => {
        try {
            return localStorage.getItem(STEER_KEY) === "tilt" ? "tilt" : "thumb";
        } catch (_) {
            return window.GNG_STEER === "tilt" ? "tilt" : "thumb";
        }
    };
    function setSteer(m) {
        if (m === "tilt") {
            chooseTilt("menu");
            return;
        }
        keepSteer("thumb");
        input.tx = input.ty = 0;
        tiltWhy = "";
        zeroTilt();
        steerNote();
        syncSteerUI();
    }
    function keepSteer(m) {
        window.GNG_STEER = m;
        try {
            if (m === "tilt") localStorage.setItem(STEER_KEY, "tilt"); else localStorage.removeItem(STEER_KEY);
        } catch (_) {}
    }
    const store = (k, v) => {
        for (const s of [ "sessionStorage", "localStorage" ]) try {
            if (v) window[s].setItem(k, v); else window[s].removeItem(k);
        } catch (_) {}
    };
    const stored = k => {
        for (const s of [ "sessionStorage", "localStorage" ]) try {
            const v = window[s].getItem(k);
            if (v) return v;
        } catch (_) {}
        return "";
    };
    let tiltBase = null, tiltSeen = false, tiltOn = false, tiltLast = 0, tiltWhy = "", tiltBusy = false;
    const zeroTilt = () => {
        tiltBase = null;
        if (window.TERRAIN && TERRAIN.steer && TERRAIN.steer.zero) TERRAIN.steer.zero();
    };
    addEventListener("levelresume", () => {
        zeroTilt();
    });
    const tiltLive = () => tiltSeen && Date.now() - tiltLast < 3e3;
    function onTilt(e) {
        if (e.beta == null || e.gamma == null) {
            input.tx = input.ty = 0;
            return;
        }
        tiltSeen = true;
        tiltLast = Date.now();
        if (steerMode() !== "tilt") {
            input.tx = input.ty = 0;
            return;
        }
        if (window.TERRAIN && TERRAIN.steer && TERRAIN.steer.tilt) {
            [input.tx, input.ty] = TERRAIN.steer.tilt(e.beta, e.gamma, rot, TUNE);
            return;
        }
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
    const onTestPage = false;
    let PERMS = null, platMotion = onTestPage ? "unknown" : "none";
    function readPlat() {
        if (!PERMS || typeof PERMS.state !== "function") return;
        try {
            const s = PERMS.state("motion"), put = v => {
                if (typeof v === "string") {
                    platMotion = v;
                    steerNote();
                    syncSteerUI();
                }
            };
            if (s && typeof s.then === "function") s.then(put, () => {}); else put(s);
        } catch (_) {}
    }
    const WHY = {
        app: "Tilt needs Safari. Open this game in Safari to steer by tilting. Your thumb controls still steer.",
        denied: "Tilt wasn't allowed, so your thumb controls still steer. To ask again, reload this game (or close and reopen Safari) and pick Tilt.",
        blocked: "Motion is blocked for this game. Allow motion, then pick Tilt again.",
        silent: "No tilt is coming through in this browser, so your thumb controls still steer. Tilt needs Safari on an iPhone.",
        again: "Motion is allowed. Pick Tilt once more to turn it on.",
        play: "Motion is allowed. Tilt turns on when you tap a map to start.",
        asking: "Asking this phone for tilt…",
        wait: "Still checking this phone for tilt. Pick Tilt again in a moment.",
        tvThumb: "On a TV, your thumb controls are still steering. To fly by tilting, pick Tilt above."
    };
    function failTilt(why) {
        tiltBusy = false;
        keepSteer("thumb");
        input.tx = input.ty = 0;
        tiltWhy = onTestPage && (why === "silent" || why === "denied") && platMotion !== "granted" ? "app" : why;
        steerNote();
        syncSteerUI();
    }
    function askDevice(done) {
        const hasEv = "DeviceOrientationEvent" in window;
        if (!hasEv) return done("silent");
        let p = null;
        try {
            const Ev = typeof DeviceOrientationEvent.requestPermission === "function" ? DeviceOrientationEvent : window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === "function" ? DeviceMotionEvent : null;
            if (Ev) p = Ev.requestPermission();
        } catch (_) {
            return done("silent");
        }
        const listen = () => {
            if (!tiltOn) {
                addEventListener("deviceorientation", onTilt);
                tiltOn = true;
            }
            if (tiltLive()) return done("ok");
            const t0 = Date.now(), look = () => {
                if (tiltLive()) done("ok"); else if (Date.now() - t0 > 1500) done("silent"); else setTimeout(look, 100);
            };
            setTimeout(look, 100);
        };
        if (p && typeof p.then === "function") p.then(r => r === "granted" ? listen() : done("denied"), () => done("silent")); else listen();
    }
    function tiltDone(r) {
        if (r === "ok") {
            tiltBusy = false;
            tiltWhy = "";
            store(ASK_KEY, "");
            keepSteer("tilt");
            zeroTilt();
            steerNote();
            syncSteerUI();
        } else failTilt(r);
    }
    function chooseTilt(from) {
        if (tiltBusy) return;
        if (tiltLive()) {
            tiltDone("ok");
            return;
        }
        if (platMotion === "unavailable") {
            failTilt("app");
            return;
        }
        if (platMotion === "denied") {
            failTilt("blocked");
            return;
        }
        if (platMotion === "unknown") {
            tiltWhy = "wait";
            keepSteer("thumb");
            syncSteerUI();
            return;
        }
        if (onTestPage && PERMS && platMotion !== "granted" && typeof PERMS.request === "function") {
            tiltBusy = true;
            tiltWhy = "asking";
            steerNote();
            syncSteerUI();
            store(ASK_KEY, from || "menu");
            let r;
            try {
                r = PERMS.request([ "motion" ]);
            } catch (_) {
                store(ASK_KEY, "");
                failTilt("app");
                return;
            }
            Promise.resolve(r).then(() => {
                tiltBusy = false;
                readPlat();
                setTimeout(() => {
                    if (platMotion === "granted") {
                        tiltWhy = "again";
                        steerNote();
                        syncSteerUI();
                    } else {
                        store(ASK_KEY, "");
                        failTilt(platMotion === "unavailable" ? "app" : "blocked");
                    }
                }, 150);
            }, () => {
                store(ASK_KEY, "");
                failTilt("blocked");
            });
            return;
        }
        tiltBusy = true;
        tiltWhy = "asking";
        syncSteerUI();
        askDevice(tiltDone);
    }
    function afterReload() {
        if (!stored(ASK_KEY)) return;
        if (platMotion === "granted") {
            tiltWhy = "play";
            steerNote();
            syncSteerUI();
        } else if (platMotion !== "unknown") {
            store(ASK_KEY, "");
            tiltWhy = platMotion === "unavailable" ? "app" : platMotion === "denied" ? "blocked" : "";
            syncSteerUI();
        }
    }
    function tiltOnPlay() {
        const want = steerMode() === "tilt" || stored(ASK_KEY) && platMotion === "granted";
        if (!want || tiltBusy) return;
        if (tiltLive()) {
            tiltDone("ok");
            return;
        }
        if (platMotion === "unavailable") {
            failTilt("app");
            return;
        }
        tiltBusy = true;
        askDevice(tiltDone);
    }
    function toLocal(x, y) {
        const r = cv.getBoundingClientRect(), sx = x - (r.left + r.width / 2), sy = y - (r.top + r.height / 2);
        const [lx, ly] = rot ? [ sy, -sx ] : [ sx, sy ];
        return {
            x: lx + VW / 2,
            y: ly + (BH + VH) / 2
        };
    }
    let stopBtn = null;
    let stick = null, stickShown = !(typeof location === "object" && /[?&]stick=off\b/.test(location.search)), extStick = false;
    const stickR = () => Math.max(44, Math.min(70, T * 1.1));
    cv.addEventListener("pointerdown", e => {
        wakeSound();
        if (window.levelPaused) return;
        if (state === "open") {
            if (opn) opn.press = opn.on > .7 && onSkip(e) ? e.pointerId : null;
            e.stopImmediatePropagation();
            return;
        }
        if (state === "end") {
            tapEnd();
            e.stopImmediatePropagation();
            return;
        }
        if (stop) {
            tapStop();
            e.stopImmediatePropagation();
            return;
        }
    });
    const onSkip = e => {
        const p = toLocal(e.clientX, e.clientY), b = opn && opn.btn;
        return !!b && p.x >= b.x - 6 && p.x <= b.x + b.w + 8 && p.y >= b.y - 6 && p.y <= b.y + b.h + 6;
    };
    cv.addEventListener("pointerup", e => {
        if (state !== "open" || !opn || opn.press == null || opn.press !== e.pointerId) return;
        opn.press = null;
        if (!window.levelPaused && onSkip(e)) skipOpen();
    });
    cv.addEventListener("pointercancel", () => {
        if (opn) opn.press = null;
    });
    cv.addEventListener("pointerdown", e => {
        if (state !== "play") return;
        const p = toLocal(e.clientX, e.clientY);
        if (stopBtn && canStop() && p.x >= stopBtn.x - 8 && p.y >= stopBtn.y - 10 && p.x <= stopBtn.x + stopBtn.w + 8 && p.y <= stopBtn.y + stopBtn.h + 10) {
            gateShut = .001;
            return;
        }
        if (e.pointerType === "mouse" || !stickShown || p.x > VW / 2 || p.y < BH) {
            tapLine();
            return;
        }
        stick = {
            id: e.pointerId,
            x: p.x,
            y: p.y,
            cx: p.x,
            cy: p.y
        };
        input.sx = input.sy = 0;
        try {
            cv.setPointerCapture(e.pointerId);
        } catch (_) {}
    });
    cv.addEventListener("pointermove", e => {
        if (!stick || e.pointerId !== stick.id) return;
        const p = toLocal(e.clientX, e.clientY);
        stick.cx = p.x;
        stick.cy = p.y;
        const dx = stick.cx - stick.x, dy = stick.cy - stick.y, r = stickR(), m = Math.hypot(dx, dy);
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
    function lineUp(x, y) {
        const m = Math.min(1, Math.hypot(x, y));
        if (m < TUNE.stickDead) return [ 0, 0, 0 ];
        const horiz = Math.abs(x) >= Math.abs(y), main = horiz ? [ Math.sign(x), 0 ] : [ 0, Math.sign(y) ], other = horiz ? [ 0, Math.sign(y) ] : [ Math.sign(x), 0 ];
        const lean = (horiz ? Math.abs(y) : Math.abs(x)) / (Math.hypot(x, y) || 1);
        const ahead = d => {
            const i = idx(Math.floor(hero.x) + .5 + d[0], Math.floor(hero.y) + .5 + d[1]);
            return {
                open: !heroBlocks(tileAt(Math.floor(hero.x) + .5 + d[0], Math.floor(hero.y) + .5 + d[1])),
                push: PUSHW && PUSHW.has(i)
            };
        };
        const a = ahead(main);
        if (a.open || a.push) return [ main[0] * m, main[1] * m, m ];
        if (lean > .26 && (other[0] || other[1]) && ahead(other).open) return [ other[0] * m, other[1] * m, m ];
        return [ main[0] * m, main[1] * m, m ];
    }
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
        let run = shiftDown, push = 0;
        const sx = extStick ? input.ex : input.sx, sy = extStick ? input.ey : input.sy;
        if (stick || extStick) {
            const [lx, ly, m] = lineUp(sx, sy);
            x += lx;
            y += ly;
            push = m;
        }
        const tiltOnNow = steerMode() === "tilt" && tiltSeen && !keys.size && !stick && !extStick;
        if (tiltOnNow) {
            x += input.tx;
            y += input.ty;
        }
        if (push >= TUNE.stickRun) run = true;
        if (tiltOnNow && Math.hypot(input.tx, input.ty) > .96) run = true;
        const m = Math.hypot(x, y);
        return m > 1 ? [ x / m, y / m, run, tiltOnNow ] : [ x, y, run, tiltOnNow ];
    }
    const GNG = window.GNG = {
        setStick(dx, dy) {
            dx = +dx || 0;
            dy = +dy || 0;
            const m = Math.hypot(dx, dy);
            if (m > 1) {
                dx /= m;
                dy /= m;
            }
            input.ex = dx;
            input.ey = dy;
            extStick = true;
        },
        releaseStick() {
            input.ex = input.ey = 0;
            extStick = false;
        },
        showStick(on) {
            stickShown = on !== false;
            if (!stickShown) {
                stick = null;
                input.sx = input.sy = 0;
            }
        },
        tap() {
            if (state === "open") return;
            if (state === "end") tapEnd(); else if (stop) tapStop(); else if (state === "play") tapLine();
        },
        get intro() {
            return state === "open";
        },
        get ending() {
            return state === "end";
        },
        skipIntro() {
            skipOpen();
        },
        finish() {
            if (canStop()) gateShut = .001;
        },
        get canFinish() {
            return canStop();
        },
        get state() {
            return state === "end" ? "play" : state;
        },
        get stickShown() {
            return stickShown;
        }
    };
    addEventListener("message", e => {
        const d = e && e.data;
        if (!d || typeof d !== "object" || typeof d.type !== "string") return;
        if (d.type === "gng-stick") GNG.setStick(d.dx, d.dy); else if (d.type === "gng-stick-release") GNG.releaseStick(); else if (d.type === "gng-show-stick") GNG.showStick(d.on); else if (d.type === "gng-tap") GNG.tap(); else if (d.type === "gng-skip-intro") GNG.skipIntro();
    });
    const steerUI = [];
    let steerWhy = null;
    function syncSteerUI() {
        const m = steerMode();
        for (const r of steerUI) {
            r.checked = r.value === m;
            if (r.value === "tilt") {
                r.disabled = platMotion === "unavailable";
                r.parentNode.classList.toggle("off", r.disabled);
            }
        }
        if (!steerWhy) return;
        const tvOn = window.TERRAIN && TERRAIN.steer && TERRAIN.steer.tv ? TERRAIN.steer.tv() : false;
        const text = tiltWhy ? WHY[tiltWhy] || "" : platMotion === "unavailable" ? WHY.app : tvOn && m === "thumb" ? WHY.tvThumb : "";
        steerWhy.textContent = text;
        steerWhy.hidden = !text;
    }
    (function addSteerChoice() {
        const nav = document.getElementById("nav");
        if (!nav || !matchMedia("(pointer: coarse)").matches) return;
        const st = document.createElement("style");
        st.textContent = `#nav .steer{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:0 0 10px;padding:6px 12px;border:2px solid #0b0805;border-radius:14px;background:#fbf6e6;color:#1d1b18;font:700 15px/1.3 Inter,system-ui,sans-serif}\n#nav .steer label{display:flex;align-items:center;gap:6px;min-height:40px;cursor:pointer}#nav .steer input{width:22px;height:22px;margin:0;accent-color:#2c5424}\n#nav .steer label.off{opacity:.45;cursor:default}\n#nav .steer small{flex-basis:100%;font-weight:500;font-size:13px;color:#4a4036}\n#nav .steer .why{flex-basis:100%;margin:0;padding:6px 10px;border-radius:10px;background:#f2e3a6;color:#1d1b18;font:600 14px/1.35 Inter,system-ui,sans-serif}\n#nav .steer .why[hidden]{display:none}`;
        document.head.append(st);
        const f = document.createElement("div");
        f.className = "steer";
        f.setAttribute("role", "radiogroup");
        f.setAttribute("aria-label", "Steer");
        const t = document.createElement("span");
        t.textContent = "Steer:";
        f.append(t);
        for (const [v, name] of [ [ "thumb", "Thumb controls" ], [ "tilt", "Tilt" ] ]) {
            const l = document.createElement("label"), i = document.createElement("input");
            i.type = "radio";
            i.name = "gngsteer";
            i.value = v;
            i.addEventListener("click", () => setSteer(v));
            l.append(i, document.createTextNode(name));
            f.append(l);
            steerUI.push(i);
        }
        const s = document.createElement("small");
        s.textContent = "Thumb controls: pick arrows or a joystick, on the left or the right, below. Tilt: tilt the phone to roll the shepherd (on a TV, turn on Playing on a TV).";
        f.append(s);
        steerWhy = document.createElement("p");
        steerWhy.className = "why";
        steerWhy.setAttribute("role", "status");
        steerWhy.hidden = true;
        f.append(steerWhy);
        const tv = nav.querySelector(".tvmode"), top = nav.querySelector(".top");
        if (tv) tv.before(f); else if (top) top.after(f); else nav.prepend(f);
        const box = tv && tv.querySelector("input");
        if (box) box.addEventListener("change", () => {
            if (box.checked && steerMode() !== "tilt") chooseTilt("tv"); else {
                if (!box.checked && tiltWhy === "tvThumb") tiltWhy = "";
                syncSteerUI();
            }
        });
        addEventListener("gngtv", () => {
            steerNote();
            syncSteerUI();
        });
        const open = document.getElementById("navOpen");
        if (open) open.addEventListener("click", () => {
            readPlat();
            syncSteerUI();
        });
        syncSteerUI();
    })();
    function steerNote() {
        const n = $("controlsNote");
        if (!n) return;
        const tilt = steerMode() === "tilt" && isPhone();
        n.textContent = tilt && tiltLive() ? TERRAIN.steer ? TERRAIN.steer.how() : "Tilt phone to steer." : tilt ? "Tilt is picked. It turns on when you tap a map to start; if no tilt comes through, your thumb controls steer." : isPhone() ? "The arrows or the joystick walk. Hold Run to hurry: running scares the goats. Change your controls in the Menu." : "Arrow keys or WASD to move, Shift to run. R restarts.";
    }
    let rot = false;
    const isPhone = () => matchMedia("(pointer: coarse)").matches;
    function layout() {
        if (window.TERRAIN && TERRAIN.steer && TERRAIN.steer.held && TERRAIN.steer.held()) return;
        const was = rot;
        const pg = isPhone() && !overlay.hidden;
        rot = isPhone() && innerHeight > innerWidth && !pg && !document.body.classList.contains("navopen");
        document.body.classList.toggle("paged", pg);
        document.body.classList.toggle("rot", rot);
        document.body.classList.toggle("phone", isPhone());
        document.body.classList.toggle("playing", state === "open" || state === "play" || state === "end");
        placeMenu();
        if (was !== rot) tiltBase = null;
        if (rot && !was && window.scrollTo) scrollTo(0, 0);
        if (L) resize();
    }
    function placeMenu() {
        const b = $("navOpen"), st = $("stage");
        if (!b || !st) return;
        const inPlay = state === "open" || state === "play" || state === "end";
        if (inPlay && b.parentNode !== st) {
            st.append(b);
            b.classList.add("inbar");
        }
        if (!inPlay && b.parentNode === st) {
            const h = document.querySelector("header");
            if (h) h.append(b);
            b.classList.remove("inbar");
            b.style.cssText = "";
        }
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
    let AC = null;
    function wakeSound() {
        try {
            if (!AC && (window.AudioContext || window.webkitAudioContext)) AC = new (window.AudioContext || window.webkitAudioContext);
            if (AC && AC.state === "suspended") AC.resume();
        } catch (_) {
            AC = null;
        }
    }
    function voiceNote(kind, n) {
        if (!AC || AC.state !== "running" || !kind || hush) return;
        try {
            const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
            o.connect(g);
            g.connect(AC.destination);
            if (kind === "harp") {
                const f = [ 523, 587, 659, 784, 880 ][n % 5];
                o.type = "triangle";
                o.frequency.setValueAtTime(f, t0);
                g.gain.setValueAtTime(1e-4, t0);
                g.gain.exponentialRampToValueAtTime(.16, t0 + .008);
                g.gain.exponentialRampToValueAtTime(1e-4, t0 + .32);
                o.start(t0);
                o.stop(t0 + .34);
            } else if (kind === "sung") {
                const f = n % 2 ? 196 : 220, lfo = AC.createOscillator(), lg = AC.createGain();
                o.type = "sine";
                o.frequency.setValueAtTime(f, t0);
                lfo.frequency.value = 5.5;
                lg.gain.value = 4;
                lfo.connect(lg);
                lg.connect(o.frequency);
                lfo.start(t0);
                lfo.stop(t0 + .42);
                g.gain.setValueAtTime(1e-4, t0);
                g.gain.exponentialRampToValueAtTime(.14, t0 + .08);
                g.gain.setValueAtTime(.14, t0 + .28);
                g.gain.exponentialRampToValueAtTime(1e-4, t0 + .4);
                o.start(t0);
                o.stop(t0 + .42);
            } else if (kind === "deep") {
                const f = [ 98, 110, 123, 131 ][n % 4];
                o.type = "sine";
                o.frequency.setValueAtTime(f, t0);
                g.gain.setValueAtTime(1e-4, t0);
                g.gain.exponentialRampToValueAtTime(.2, t0 + .03);
                g.gain.exponentialRampToValueAtTime(1e-4, t0 + .36);
                o.start(t0);
                o.stop(t0 + .38);
            } else if (kind === "woof") {
                o.type = "square";
                o.frequency.setValueAtTime(190 - n % 3 * 20, t0);
                o.frequency.exponentialRampToValueAtTime(90, t0 + .12);
                g.gain.setValueAtTime(1e-4, t0);
                g.gain.exponentialRampToValueAtTime(.09, t0 + .01);
                g.gain.exponentialRampToValueAtTime(1e-4, t0 + .14);
                o.start(t0);
                o.stop(t0 + .15);
            } else if (kind === "queen") {
                const f = [ 294, 330, 370, 440, 494, 587 ][n % 6];
                o.type = "triangle";
                o.frequency.setValueAtTime(f, t0);
                o.frequency.linearRampToValueAtTime(f * 1.04, t0 + .18);
                g.gain.setValueAtTime(1e-4, t0);
                g.gain.exponentialRampToValueAtTime(.17, t0 + .02);
                g.gain.exponentialRampToValueAtTime(1e-4, t0 + .3);
                o.start(t0);
                o.stop(t0 + .32);
            } else if (kind === "scream") {
                o.type = "sawtooth";
                o.frequency.setValueAtTime(780, t0);
                o.frequency.linearRampToValueAtTime(1180, t0 + .16);
                o.frequency.linearRampToValueAtTime(620, t0 + .7);
                g.gain.setValueAtTime(1e-4, t0);
                g.gain.exponentialRampToValueAtTime(.1, t0 + .05);
                g.gain.exponentialRampToValueAtTime(1e-4, t0 + .75);
                o.start(t0);
                o.stop(t0 + .78);
            } else if (kind === "smash") {
                o.type = "square";
                [ 1900, 1300, 2300, 900, 1500 ].forEach((f, k) => o.frequency.setValueAtTime(f, t0 + k * .045));
                g.gain.setValueAtTime(.07, t0);
                g.gain.exponentialRampToValueAtTime(1e-4, t0 + .3);
                o.start(t0);
                o.stop(t0 + .32);
            } else if (kind === "water") {
                o.type = "sine";
                o.frequency.setValueAtTime(420, t0);
                o.frequency.exponentialRampToValueAtTime(n ? 1200 : 860, t0 + .16);
                g.gain.setValueAtTime(1e-4, t0);
                g.gain.exponentialRampToValueAtTime(.16, t0 + .03);
                g.gain.exponentialRampToValueAtTime(1e-4, t0 + .28);
                o.start(t0);
                o.stop(t0 + .3);
            } else if (kind === "bleat") {
                o.type = "sawtooth";
                o.frequency.setValueAtTime(420 + n % 3 * 40, t0);
                o.frequency.linearRampToValueAtTime(360, t0 + .09);
                const lfo = AC.createOscillator(), lg = AC.createGain();
                lfo.frequency.value = 28;
                lg.gain.value = .06;
                lfo.connect(lg);
                lg.connect(g.gain);
                lfo.start(t0);
                lfo.stop(t0 + .11);
                g.gain.setValueAtTime(1e-4, t0);
                g.gain.exponentialRampToValueAtTime(.07, t0 + .01);
                g.gain.exponentialRampToValueAtTime(1e-4, t0 + .1);
                o.start(t0);
                o.stop(t0 + .11);
            }
        } catch (_) {}
    }
    let talk = null, talkQ = [], heard = new Set;
    const NUM = [ "no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve" ], numWord = n => NUM[n] || String(n), cap = s => s[0].toUpperCase() + s.slice(1);
    const fillIn = (s, v, n) => s.replace(/\{(\w+)\}|\[([^|\]]*)\|([^\]]*)\]/g, (m, k, a, b) => {
        if (k == null) return n === 1 ? a : b;
        const x = v[k.toLowerCase()];
        if (x == null) return m;
        n = x;
        const w = numWord(x);
        return /^[A-Z]/.test(k) ? cap(w) : w;
    });
    function makeLine(id, at, vars) {
        let L0 = SPEECH.lines[id];
        if (!L0) return null;
        if (vars) L0 = {
            ...L0,
            text: L0.text.map(t => fillIn(t, vars, vars.n))
        };
        const v = SPEECH.voices[L0.who] || {}, p = v.pace || {
            word: .2,
            gap: .6
        }, rows = L0.text.map(r => r.split(" "));
        const times = [];
        let t = 0, n = 0;
        rows.forEach((ws, r) => {
            if (r) t += p.gap || .6;
            ws.forEach((w, i) => {
                if (n) t += p.think && n === 1 ? p.think : p.word || .2;
                times.push(t);
                n++;
            });
        });
        const words = n, done = t, hold = Math.max(2.4, Math.min(4.5, 1.6 + words * .35));
        return {
            id: id,
            who: L0.who,
            v: v,
            face: v.faces && (v.faces[L0.face] || Object.values(v.faces)[0]),
            rows: rows,
            times: times,
            t: 0,
            done: done,
            life: done + hold,
            at: at,
            sounded: 0,
            close: null,
            waited: 0
        };
    }
    function speak(id, at) {
        if (heard.has(id) || !SPEECH.lines[id]) return;
        heard.add(id);
        const s = makeLine(id, at);
        if (!s) return;
        if (!talk) talk = s; else talkQ.push(s);
    }
    function speakNow(id, at, closeAt) {
        heard.add(id);
        const s = makeLine(id, at);
        if (!s) return;
        if (closeAt) s.life = closeAt;
        talk = s;
        talkQ = [];
    }
    function stepTalk(dt) {
        for (const q of talkQ) q.waited += dt;
        talkQ = talkQ.filter(q => q.waited < 3 || q.who === "storyteller");
        if (!talk) {
            if (talkQ.length) talk = talkQ.shift(); else return;
        }
        talk.t += dt;
        while (talk.sounded < talk.times.length && talk.t >= talk.times[talk.sounded]) {
            voiceNote(talk.v.sound, talk.sounded);
            talk.sounded++;
        }
        if (talk.t >= talk.life + .25) talk = talkQ.length ? talkQ.shift() : null;
    }
    function tapLine() {
        if (!talk) return false;
        if (talk.t < talk.done) {
            talk.t = talk.done;
            talk.sounded = talk.times.length;
        } else talk.life = Math.min(talk.life, talk.t);
        return true;
    }
    let stop = null, stopShown = 0, met = false;
    function checkStop() {
        if (met) return;
        const s = goats.find(g => g.st === "statue" && dist(g, hero) < 3.4);
        if (!s) return;
        met = true;
        heard.add("curse");
        heard.add("rule");
        stopShown++;
        if (HEADLESS) return;
        talk = null;
        talkQ = [];
        stop = {
            t: 0,
            first: makeLine("curse", hera),
            rule: makeLine("rule", null),
            ruleAt: 0
        };
        stop.ruleAt = stop.first.done + .6;
    }
    function stepStop(dt) {
        const s = stop;
        s.t += dt;
        for (const [ln, t0] of [ [ s.first, 0 ], [ s.rule, s.ruleAt ] ]) {
            ln.t = Math.max(0, s.t - t0);
            while (ln.sounded < ln.times.length && ln.t >= ln.times[ln.sounded]) {
                if (s.t >= t0) voiceNote(ln.v.sound, ln.sounded);
                ln.sounded++;
            }
        }
    }
    const stopReady = () => stop && stop.t >= stop.ruleAt + stop.rule.done;
    function tapStop() {
        if (!stop) return false;
        if (!stopReady()) {
            stop.t = Math.max(stop.t, stop.ruleAt + stop.rule.done);
            stop.first.sounded = stop.first.times.length;
            stop.rule.sounded = stop.rule.times.length;
            stop.goT = stop.t;
            return true;
        }
        if (stop.goT != null && stop.t - stop.goT < .3) return true;
        stop = null;
        zeroTilt();
        return true;
    }
    function start(withIntro) {
        loadLevel(level);
        overlay.hidden = true;
        $("ovGoal").hidden = false;
        $("nextGod").hidden = true;
        stop = null;
        met = false;
        talk = null;
        talkQ = [];
        heard = new Set;
        opn = null;
        fin = null;
        if (withIntro) {
            beginOpen();
            layout();
            zeroTilt();
            return;
        }
        firstRage();
        state = "play";
        layout();
        zeroTilt();
        speak("goal", null);
    }
    const firstRage = () => {
        hush = true;
        settleRage();
        hush = false;
    };
    const HEADLESS = typeof process === "object" && !!(process && process.versions && process.versions.node);
    const smooth = k => {
        k = Math.max(0, Math.min(1, k));
        return k * k * (3 - 2 * k);
    };
    let opn = null, told = false;
    function beginOpen() {
        state = "open";
        let t = 0;
        const beats = INTRO.beats.map(b => {
            const ln = makeLine(b.line, null), n = ln ? ln.times.length : 0, need = (b.wait || 0) + (ln ? ln.done : 0) + .95 + n * .065, secs = Math.max(b.secs || 0, need), o = {
                ...b,
                t0: t,
                t1: t + secs
            };
            t += secs;
            return o;
        });
        opn = {
            beats: beats,
            len: t,
            i: -1,
            t: told ? (beats.find(b => b.id === INTRO.replay) || beats[0]).t0 : 0,
            on: 0,
            enter: false,
            hold: 0,
            press: null,
            btn: null,
            walk: false
        };
        goats.filter(g => g.hx < palaceEnd).sort((a, b) => a.hx - b.hx).forEach((g, k) => {
            g.guest = true;
            g.x = palaceEnd + 1.5;
            g.y = [ 2.5, 4.5, 1.5, 5.4, 3.5 ][k % 5];
            g.face = -1;
        });
        stepBeat(0);
        Object.assign(cam, openView());
    }
    const beat = () => opn.beats[opn.i];
    function stepBeat(dt) {
        let i = opn.beats.findIndex(b => opn.t < b.t1);
        if (i < 0) i = opn.beats.length - 1;
        if (i !== opn.i) {
            opn.i = i;
            opn.from = {
                ...cam
            };
            opn.said = false;
            const b = opn.beats[i];
            if (b.see === "map" || b.cut) opn.from = null;
            if (b.act === "walk") opn.walk = true;
            if (b.act === "warn") {
                for (const g of goats) if (g.guest) {
                    g.x = g.hx;
                    g.y = g.hy;
                }
                heraGo(throneSpot());
                mood = {
                    k: "warn",
                    t: 0
                };
                voiceNote("queen", 0);
            }
            if (b.act === "rage") startRage(false);
            if (b.act === "gild") startGild();
        }
        const b = beat();
        if (!opn.said && opn.t >= b.t0 + (b.wait || 0)) {
            opn.said = true;
            const s = SPEECH.lines[b.line];
            if (s) speakNow(b.line, s.who === "hera" ? hera : null, b.t1 - opn.t - .25);
        }
    }
    function stepOpen(dt) {
        opn.on += dt;
        opn.hold = opn.enter && opn.on > .7 ? opn.hold + dt / .8 : 0;
        if (opn.hold >= 1) {
            skipOpen();
            return;
        }
        opn.t += dt;
        if (opn.t >= opn.len) {
            endOpen();
            return;
        }
        stepBeat(dt);
        if (opn.walk && mood.k === "calm") for (const g of goats) if (g.guest) {
            const d = bfs(idx(g.hx, g.hy), roams), to = {
                x: g.hx,
                y: g.hy
            }, tg = d[at(g)] ? downhill(g, d, to) : to, dx = tg.x - g.x, dy = tg.y - g.y, m = Math.hypot(dx, dy), mv = Math.min(m, dt * (L.hera.stroll || 4));
            if (m > .02) {
                g.x += dx / m * mv;
                g.y += dy / m * mv;
                if (Math.abs(dx) > .05) g.face = Math.sign(dx);
            }
        }
        if (mood.k !== "calm") {
            mood.t += dt;
            stepFlames(dt);
            if (mood.k === "gild") stepGild();
            stepGoatsAlone(dt);
        }
        if (bird) bird.blink += dt;
        if (talk) stepTalk(dt);
    }
    function downhill(o, f, to) {
        const c = at(o), cx = c % W, cy = c / W | 0;
        let best = null, bd = f[c];
        for (const [dx, dy] of N4) {
            const n = (cy + dy) * W + cx + dx;
            if (f[n] < bd) {
                bd = f[n];
                best = {
                    x: cx + dx + .5,
                    y: cy + dy + .5
                };
            }
        }
        if (best && (Math.abs(o.x - (cx + .5)) > .15 && best.y !== cy + .5 || Math.abs(o.y - (cy + .5)) > .15 && best.x !== cx + .5)) return {
            x: cx + .5,
            y: cy + .5
        };
        return best || to;
    }
    function endOpen() {
        if (state !== "open") return;
        opn = null;
        told = true;
        loadLevel(level);
        firstRage();
        state = "play";
        talk = null;
        talkQ = [];
        keys.clear();
        layout();
        zeroTilt();
        input.tx = input.ty = 0;
        speak("goal", null);
    }
    function skipOpen() {
        if (state === "open") endOpen();
    }
    const clampView = o => {
        const cl = (v, view, world) => world <= view ? world / 2 : Math.max(view / 2, Math.min(world - view / 2, v));
        const E = window.GNG_edge, wide = v => Math.max(VW / 2 - E.l, Math.min(W * T - VW / 2 + E.r, v));
        return {
            x: E && W * T > VW ? wide(o.x * T) : cl(o.x * T, VW, W * T),
            y: cl(o.y * T, VH, H * T),
            z: 1
        };
    };
    const GODZ = 1.6;
    const godView = o => {
        const half = VW / 2 / GODZ;
        return {
            x: Math.max(half, Math.min(W * T - half, o.x * T)),
            y: o.y * T - VH * .03,
            z: GODZ
        };
    };
    const openView = () => {
        const b = beat(), t = opn.t, k0 = (t - b.t0) / (b.t1 - b.t0);
        if (b.see === "map") {
            const k = smooth(k0), z = .5 + (GODZ - .5) * smooth((k0 - .6) / .4), half = VW / 2 / z, end = godView(hera).x;
            return {
                x: Math.max(half, W * T - VW / 2 / .5) * (1 - k) + end * k,
                y: H * T / 2 + (godView(hera).y - H * T / 2) * smooth((k0 - .6) / .4),
                z: z
            };
        }
        const run = b.see === "run" ? clampView({
            x: Math.min(palaceEnd - 1, 5 + (palaceEnd - 9) * smooth(k0 * 1.6)),
            y: H / 2
        }) : null;
        const statue = goats.filter(g => g.st === "statue").sort((a, c) => c.x - a.x)[0] || hera;
        if (b.see === "wave") {
            const k = smooth((t - b.t0 - HERA.CHARGE + .2) / .7), u = Math.max(0, Math.min(1, (t - b.t0 - HERA.CHARGE) / HERA.WAVE)), f = godView(hera), g = clampView({
                x: 2 + (palaceEnd - 2) * u,
                y: H / 2
            }), q = opn.from ? smooth((t - b.t0) / .6) : 1, v = {
                x: f.x + (g.x - f.x) * k,
                y: f.y + (g.y - f.y) * k,
                z: f.z + (g.z - f.z) * k
            };
            return opn.from ? {
                x: opn.from.x + (v.x - opn.from.x) * q,
                y: opn.from.y + (v.y - opn.from.y) * q,
                z: opn.from.z + (v.z - opn.from.z) * q
            } : v;
        }
        const to = b.see === "god" ? godView(hera) : b.see === "doors" ? clampView({
            x: palaceEnd - 2,
            y: H / 2
        }) : b.see === "run" ? run : b.see === "gold" ? {
            ...godView(statue),
            y: Math.max(VH / 2 / GODZ, Math.min(H * T - VH / 2 / GODZ, statue.y * T))
        } : clampView(hero), over = b.see === "hero" ? 1.8 : .8;
        const f = opn.from, k = f ? smooth((t - b.t0) / over) : 1;
        return f ? {
            x: f.x + (to.x - f.x) * k,
            y: f.y + (to.y - f.y) * k,
            z: f.z + (to.z - f.z) * k
        } : to;
    };
    function drawTitle() {
        const b = beat();
        if (!b.title) return;
        const t = opn.t - b.t0, left = b.see === "map" ? b.t0 + (b.t1 - b.t0) * .66 - opn.t : b.t1 - opn.t, a = Math.min(1, t / .4, left / .4);
        if (a <= 0) return;
        const fs = Math.min(VH * .13, VW * .07), y = BH + fs * .95;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineJoin = "round";
        ctx.font = `800 ${fs}px Fredoka, Inter, system-ui, sans-serif`;
        ctx.lineWidth = fs * .2;
        ctx.strokeStyle = "#0b0805";
        ctx.fillStyle = "#ffd34a";
        ctx.strokeText(b.title[0], VW / 2, y);
        ctx.fillText(b.title[0], VW / 2, y);
        const f2 = fs * .42;
        ctx.font = `700 ${f2}px Inter, system-ui, sans-serif`;
        ctx.lineWidth = f2 * .28;
        ctx.fillStyle = "#fbf6e6";
        ctx.strokeText(b.title[1], VW / 2, y + fs * .86);
        ctx.fillText(b.title[1], VW / 2, y + fs * .86);
        ctx.restore();
    }
    function drawSkip() {
        const h = Math.max(40, Math.min(54, BH * 1.2)), fs = h * .4, touch = isPhone(), label = "Skip intro";
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, (opn.on - .3) / .4));
        ctx.font = `700 ${fs}px Inter, system-ui, sans-serif`;
        const tw = ctx.measureText(label).width, w = tw + h * 1.35, x = VW - w - 12, y = BH + 8;
        ctx.fillStyle = opn.press != null ? "#f2c230" : "#fbf6e6";
        ctx.strokeStyle = "#0b0805";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, h / 2);
        ctx.fill();
        if (opn.hold > 0) {
            ctx.save();
            ctx.clip();
            ctx.fillStyle = "#f2c230";
            ctx.fillRect(x, y, w * Math.min(1, opn.hold), h);
            ctx.restore();
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, h / 2);
        }
        ctx.stroke();
        ctx.fillStyle = "#1d1b18";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(label, x + h * .42, y + h / 2 + 1);
        const ax = x + h * .42 + tw + h * .2, ay = y + h / 2, r = h * .15;
        ctx.beginPath();
        for (const d of [ 0, r * 1.25 ]) {
            ctx.moveTo(ax + d, ay - r);
            ctx.lineTo(ax + d + r * 1.2, ay);
            ctx.lineTo(ax + d, ay + r);
            ctx.closePath();
        }
        ctx.fill();
        if (!touch) {
            const f2 = Math.max(11, fs * .72);
            ctx.font = `600 ${f2}px Inter, system-ui, sans-serif`;
            ctx.textAlign = "center";
            ctx.lineWidth = 3.5;
            ctx.lineJoin = "round";
            ctx.strokeStyle = "#0b0805";
            ctx.fillStyle = "#fbf6e6";
            ctx.strokeText("on your phone", x + w / 2, y + h + f2);
            ctx.fillText("on your phone", x + w / 2, y + h + f2);
        }
        opn.btn = {
            x: x,
            y: y,
            w: w,
            h: h
        };
        ctx.restore();
    }
    let mood = null, flameK = 0, vases = new Map, apples = new Map, rubble = new Map, bird = null, spring = null, water = 0, jug = false, golds = 0, mad = 0, appleQ = [], cutin = null;
    const live = g => g.st !== "saved" && g.st !== "statue" && g.st !== "cure" && !(g.st === "dazed" && g.gold);
    const guests = () => goats.filter(g => live(g) && inPalace(g.x) && !safeTile(tileAt(g.x, g.y)));
    const throneSpot = () => throne ? {
        x: throne.x + 2.55,
        y: throne.y + 1.5
    } : {
        x: hera.sx + .5,
        y: hera.sy + .5
    };
    function bfs(from, ok) {
        const d = new Array(W * H).fill(1e9), q = [].concat(from).filter(i => i >= 0);
        for (const i of q) d[i] = 0;
        for (let k = 0; k < q.length; k++) {
            const c = q[k], cx = c % W, cy = c / W | 0;
            for (const [dx, dy] of N4) {
                const nx = cx + dx, ny = cy + dy, n = ny * W + nx;
                if (nx < 0 || ny < 0 || nx >= W || ny >= H || d[n] <= d[c] + 1 || !ok(n)) continue;
                d[n] = d[c] + 1;
                q.push(n);
            }
        }
        return d;
    }
    const N4 = [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ];
    const at = o => idx(o.x, o.y);
    const roams = i => !goatBlocks(grid[i]) && !safeTile(grid[i]);
    const boltable = i => vases.has(i) && !vases.get(i).broken || PUSHW && PUSHW.at.has(i) && !PUSHW.slides.some(s => s.from === i || s.to === i);
    function pathTo(d, i) {
        const p = [];
        let c = i;
        while (d[c] > 0) {
            p.push(c);
            let b = -1;
            for (const [dx, dy] of N4) {
                const n = c + dy * W + dx;
                if (d[n] === d[c] - 1) {
                    b = n;
                    break;
                }
            }
            if (b < 0) break;
            c = b;
        }
        return p.reverse();
    }
    function targetsFor(g, far) {
        const d = bfs(at(g), roams), o = [];
        for (let i = 0; i < W * H; i++) {
            if (!boltable(i) || goats.some(k => k !== g && k.st === "bolt" && k.hit === i)) continue;
            let best = -1;
            for (const [dx, dy] of N4) {
                const n = i + dy * W + dx;
                if (d[n] <= far && (best < 0 || d[n] < d[best])) best = n;
            }
            if (best >= 0) o.push({
                i: i,
                n: d[best] + 1,
                vase: vases.has(i),
                path: [ ...pathTo(d, best), i ]
            });
        }
        return o.sort((a, b) => a.n - b.n || a.i - b.i);
    }
    function bolt(g, how = {}) {
        const k = flock.indexOf(g);
        if (k >= 0) flock.splice(k, 1);
        const t = how.target || (how.only === "none" ? null : targetsFor(g, how.far || BOLT.NEAR)[0]);
        g.st = "bolt";
        g.fear = 0;
        g.wait = how.wait || 0;
        g.hit = t ? t.i : -1;
        g.run = t ? t.path : runAway(g, how.from || g, how.flee ? BOLT.FLEE : BOLT.RUN);
        g.t = 0;
        if (!how.quiet) pop(g.x, g.y, "MEH!");
    }
    function runAway(g, from, RUN = BOLT.RUN) {
        const d = bfs(at(g), i => roams(i) && !apples.has(i));
        let best = at(g), bd = -1;
        for (let i = 0; i < W * H; i++) if (d[i] >= RUN[0] && d[i] <= RUN[1]) {
            const v = Math.hypot(i % W + .5 - from.x, (i / W | 0) + .5 - from.y);
            if (v > bd) {
                bd = v;
                best = i;
            }
        }
        return pathTo(d, best);
    }
    function scareAll(list, quiet) {
        let n = 0;
        const f = throneSpot(), todo = list.slice().sort((a, b) => a.x - b.x || a.id - b.id);
        const go = (g, t) => {
            bolt(g, {
                target: t,
                only: t ? null : "none",
                from: f,
                flee: true,
                wait: n++ * HERA.STAGGER,
                quiet: quiet
            });
            todo.splice(todo.indexOf(g), 1);
        };
        let bw = null;
        for (const g of todo) {
            const t = targetsFor(g, BOLT.FAR).find(o => !o.vase);
            if (t && (!bw || t.n < bw.t.n)) bw = {
                g: g,
                t: t
            };
        }
        if (bw && todo.length > 1) go(bw.g, bw.t);
        for (const g of todo.slice().reverse()) {
            const t = targetsFor(g, BOLT.FAR).find(o => o.vase);
            if (t) go(g, t);
        }
        for (const g of todo.slice()) go(g, null);
    }
    const shards = (x, y, c, n = 9) => {
        for (let k = 0; k < n; k++) puffs.push({
            x: x,
            y: y - .3,
            vx: Math.cos(k * 6.28 / n) * 2.1,
            vy: Math.sin(k * 6.28 / n) * 1.6 - 1,
            life: .7,
            c: c
        });
    };
    function crash(g) {
        const i = g.hit, x = i % W + .5, y = (i / W | 0) + .5;
        g.hit = -1;
        g.run = [];
        if (!boltable(i)) {
            g.st = "idle";
            return;
        }
        shake = Math.max(shake, .22);
        voiceNote("smash", 0);
        if (vases.has(i)) {
            const v = vases.get(i);
            g.kind0 = v.kind === 0;
            v.broken = true;
            v.at = time;
            grid[i] = "floor";
            g.x = x;
            g.y = y;
            shards(x, y, "#2f6fd0");
            g.st = "dazed";
            g.t = mood.k === "rage" ? 99 : BOLT.DAZE;
            g.gold = null;
            popBig(x, y - .3, "CRASH!");
            mood.broke = (mood.broke || 0) + 1;
            if (mood.k === "calm") mad = 1;
            if (state === "play") say("A goat smashed one of Hera's vases!");
        } else {
            PUSHW.drop(i);
            grid[i] = "floor";
            rubble.set(i, time);
            g.x = x;
            g.y = y;
            shards(x, y, "#e2b64a");
            popBig(x, y - .3, "SMASH!");
            if (TR) TR.moved(i);
            g.st = "dazed";
            g.t = BOLT.DAZE;
            g.gold = null;
            if (state === "play") {
                say("A goat ran right through a moving wall!");
                speak("smash", null);
            }
        }
        mapChanged();
    }
    function stepBolt(g, dt) {
        if (g.wait > 0) {
            g.wait -= dt;
            return;
        }
        let left = BOLT.PACE * dt * Math.max(.6, groundPace(g));
        while (left > 0 && g.run.length) {
            const i = g.run[0], tx = i % W + .5, ty = (i / W | 0) + .5, dx = tx - g.x, dy = ty - g.y, d = Math.hypot(dx, dy);
            if (Math.abs(dx) > .05) g.face = Math.sign(dx);
            if (g.run.length === 1 && g.hit >= 0) {
                if (d < .62) {
                    crash(g);
                    return;
                }
            } else if (goatBlocks(grid[i])) {
                g.run = [];
                g.hit = -1;
                break;
            }
            if (d <= left) {
                g.x = tx;
                g.y = ty;
                g.run.shift();
                left -= d;
            } else {
                g.x += dx / d * left;
                g.y += dy / d * left;
                left = 0;
            }
        }
        if (!g.run.length) {
            g.st = "idle";
            g.hit = -1;
        }
    }
    function eatApple(g, i) {
        apples.delete(i);
        const k = flock.indexOf(g);
        if (k >= 0) flock.splice(k, 1);
        g.st = "dazed";
        g.t = 99;
        g.gold = "apple";
        g.x += (i % W + .5 - g.x) * .5;
        pop(g.x, g.y, "crunch!");
        voiceNote("bleat", 1);
        appleQ.push(g);
        say("A goat ate one of Hera's golden apples!");
    }
    function toGold(g) {
        g.st = "statue";
        g.fear = 0;
        g.t = 0;
        g.gold = null;
        golds++;
        for (let k = 0; k < 8; k++) puffs.push({
            x: g.x,
            y: g.y - .3,
            vx: Math.cos(k * .785) * 1.1,
            vy: Math.sin(k * .785) * 1.1 - .6,
            life: .7,
            c: "#ffd34a"
        });
        pop(g.x, g.y, "gold!");
        voiceNote("harp", 4);
        if (state === "play") speak("gold", null);
    }
    function stepWater() {
        if (!spring) return;
        const dx = Math.max(spring.x - hero.x, 0, hero.x - spring.x - 2), dy = Math.max(spring.y - hero.y, 0, hero.y - spring.y - 2);
        if (water < WATER.FILL && Math.hypot(dx, dy) < WATER.REACH) {
            water = WATER.FILL;
            jug = true;
            pop(hero.x, hero.y - .5, "splash!");
            voiceNote("water", 0);
            say("The jug is full. Splash a golden goat with it.");
            speak("fill", null);
        }
        if (water) {
            const g = goats.find(g => g.st === "statue" && dist(g, hero) < WATER.SPLASH);
            if (g) {
                water--;
                g.st = "cure";
                g.t = WATER.CURE;
                g.won = true;
                hero.face = Math.sign(g.x - hero.x) || hero.face;
                for (let k = 0; k < 12; k++) puffs.push({
                    x: g.x,
                    y: g.y - .5,
                    vx: Math.cos(k * .52) * 1.5,
                    vy: Math.sin(k * .52) * 1.2 - 1,
                    life: .8,
                    c: "#7fd3f2"
                });
                voiceNote("water", 1);
                popBig(g.x, g.y - .3, "SPLASH!");
            }
        }
    }
    function heraGo(p) {
        for (const s of [ hera, p ]) for (let k = 0; k < 8; k++) puffs.push({
            x: s.x,
            y: s.y - .4,
            vx: Math.cos(k * .785) * 1.5,
            vy: Math.sin(k * .785) * 1.2 - .6,
            life: .8,
            c: k % 2 ? "#1f8f7a" : "#2f6fd0"
        });
        hera.x = p.x;
        hera.y = p.y;
        hera.face = 1;
    }
    function showCut(face, big, small, c, bg, o) {
        if (state === "play") {
            cutin = {
                t: 0,
                face: face,
                big: big,
                small: small,
                c: c,
                bg: bg,
                life: 1.9,
                ...o
            };
            talk = null;
        }
    }
    function startRage(quiet) {
        mood = {
            k: "rage",
            t: 0,
            broke: 0,
            done: 0
        };
        if (!quiet) {
            if (state === "play") popBig(hera.x, hera.y - .6, "OUT OF MY HOUSE!");
            shake = .4;
            voiceNote("queen", 5);
            showCut(2, "Jealous rage!", "It scares the goats. They smash things.", "#d9ff5a", "#14532d");
        }
        scareAll(guests(), quiet);
    }
    function startGild() {
        const n = mood.broke;
        mood = {
            k: "gild",
            t: 0,
            broke: n
        };
        if (state === "play") popBig(hera.x, hera.y - .6, n ? "MY VASES!" : "MY FLOOR!");
        shake = .3;
        voiceNote("queen", 0);
        showCut(3, n ? "You broke my vases!" : "Still in my house?", "Now you're ALL gold!", "#ffd34a", "#6b3f00");
    }
    const front = () => mood && mood.k === "gild" ? Math.max(0, (mood.t - HERA.CHARGE) / HERA.WAVE) * (palaceEnd + 1.5) : -1;
    function stepGild() {
        const f = front();
        if (mood.t < HERA.CHARGE) return;
        if (!mood.swept) {
            mood.swept = true;
            shake = Math.max(shake, .3);
            voiceNote("harp", 0);
        }
        for (const g of guests()) if (g.x <= f) gild(g);
    }
    function gild(g) {
        const k = flock.indexOf(g);
        if (k >= 0) flock.splice(k, 1);
        g.st = "dazed";
        g.gold = "power";
        g.t = .3;
        g.run = [];
        g.hit = -1;
    }
    function stepFlames(dt) {
        const m = mood, tall = m.k === "rage" || m.k === "gild" ? 1 : m.k === "warn" ? .22 + .2 * Math.abs(Math.sin(m.t * 5)) : 0;
        flameK += Math.max(-dt / FLAME.down, Math.min(dt / FLAME.up, tall - flameK));
    }
    const heraHome = () => {
        heraGo({
            x: hera.sx + .5,
            y: hera.sy + .5
        });
        hera.tx = hera.sx;
        hera.ty = hera.sy;
        hera.px = hera.py = -1;
    };
    function besideGoat(g) {
        let d = g.x >= hero.x ? 1 : -1;
        if (g.x + d * 1.7 < 1.2 || g.x + d * 1.7 > W - 1.2) d = -d;
        return {
            x: g.x + d * 1.7,
            y: g.y
        };
    }
    function stepApple(m) {
        const A = HERA.APPLE, g = m.g;
        if (!m.zapped && m.t >= A.ZAP) {
            m.zapped = true;
            g.gold = "power";
            g.t = .3;
            shake = Math.max(shake, .2);
            voiceNote("queen", 0);
        }
        if (cutin && m.t >= A.POWER) cutin.face = 3;
        if (m.t >= A.END) {
            heraHome();
            mood = {
                k: "calm",
                t: 0,
                stay: 0
            };
        }
    }
    function stepHera(dt) {
        if (!hera) return;
        const m = mood;
        m.t += dt;
        if (cutin && (cutin.t += dt) > cutin.life) cutin = null;
        stepFlames(dt);
        if (m.k === "calm") {
            if (m.stay > 0) {
                if ((m.stay -= dt) <= 0) heraHome();
                hera.moving = false;
            } else {
                const x0 = hera.x, y0 = hera.y;
                stroll(hera, L.hera.speed || .5, dt, hera.home);
                hera.moving = Math.hypot(hera.x - x0, hera.y - y0) > 1e-4;
            }
            const in_ = guests().length;
            if (in_) {
                if (!mad) speak("notice", hera);
                mad += dt / (L.hera.patience || HERA.PATIENCE);
            } else mad = Math.max(0, mad - dt * 2 / HERA.PATIENCE);
            if (appleQ.length) {
                const g = appleQ.shift();
                if (m.stay > 0) heraHome();
                mood = {
                    k: "apple",
                    t: 0,
                    g: g
                };
                heraGo(besideGoat(g));
                hera.face = Math.sign(g.x - hera.x) || 1;
                hera.moving = false;
                voiceNote("queen", 0);
                showCut(1, "My APPLE!", "You like gold? BE gold.", "#ffd34a", "#6b3f00", {
                    low: g.y < 4,
                    life: 2.5
                });
            } else if (mad >= 1 && in_) {
                mad = 0;
                mood = {
                    k: "warn",
                    t: 0
                };
                heraGo(throneSpot());
                hera.moving = false;
                say("Hera is mad: goats in her house. Get them out, quick!");
                showCut(1, "Goats! In MY house!", "Quick, get them out!", "#fbf6e6", "#1f4f8a");
                voiceNote("queen", 0);
            } else if (mad >= 1) mad = .99;
        } else if (m.k === "warn") {
            if (!guests().length) {
                mood = {
                    k: "calm",
                    t: 0,
                    stay: 1.5
                };
                mad = 0;
                cutin = null;
                speak("beaten", hera);
                say("Nobody here. Hera calms down.");
            } else if (m.t >= HERA.WARN) startRage();
        } else if (m.k === "rage") {
            for (const g of goats) if (g.st === "follow" && inPalace(g.x) && !safeTile(tileAt(g.x, g.y)) && m.t > .3) bolt(g, {
                far: BOLT.NEAR,
                from: hera,
                flee: true
            });
            m.done = goats.some(g => g.st === "bolt" && inPalace(g.x)) ? 0 : m.done + dt;
            if (m.t >= HERA.RAGE && m.done >= HERA.LOOK || m.t >= HERA.RAGEMAX) {
                if (guests().length) startGild(); else {
                    mood = {
                        k: "calm",
                        t: 0,
                        stay: HERA.AFTER
                    };
                    speak("beaten", hera);
                }
            }
        } else if (m.k === "gild") {
            stepGild();
            if (m.t >= HERA.CHARGE + HERA.WAVE + .5) {
                mad = 0;
                mood = {
                    k: "calm",
                    t: 0,
                    stay: HERA.AFTER
                };
            }
        } else if (m.k === "apple") stepApple(m);
    }
    function stepBird(dt) {
        if (!bird) return;
        const b = bird;
        b.blink += dt;
        if (b.warn > 0) {
            if ((b.warn -= dt) <= 0) {
                b.warn = 0;
                b.scream = BIRD.SECS;
                popBig(b.x, b.y - .9, "SCREEEE!");
                shake = Math.max(shake, .25);
                voiceNote("scream", 0);
                const g = goats.filter(g => (g.st === "follow" || g.st === "idle") && dist(g, b) <= BIRD.REACH && !safeTile(tileAt(g.x, g.y))).sort((p, q) => dist(p, b) - dist(q, b))[0];
                b.count++;
                if (g) {
                    bolt(g, {
                        far: BOLT.NEAR,
                        from: b
                    });
                    say("The peacock screamed and scared a goat!");
                    speak("scream", null);
                }
            }
            return;
        }
        if (b.scream > 0) {
            b.scream -= dt;
            return;
        }
        if (b.next > 0) b.next -= dt;
        if (b.next <= 0 && mood && mood.k === "calm" && dist(hero, b) < BIRD.NEAR) {
            b.warn = BIRD.WARN;
            b.next = BIRD.EVERY;
        }
    }
    function settleRage() {
        mood = {
            k: "rage",
            t: 0,
            broke: 0
        };
        scareAll(guests(), true);
        for (let k = 0; k < 2e3 && goats.some(g => g.st === "bolt" || g.st === "dazed" && g.t < 50); k++) stepGoatsAlone(1 / 30);
        for (const g of guests()) toGold(g);
        mood = {
            k: "calm",
            t: 0,
            stay: 0
        };
        mad = 0;
        flameK = 0;
        puffs = [];
        popups = [];
        shake = 0;
    }
    function stepGoatsAlone(dt) {
        for (const g of goats) {
            if (g.st === "bolt") stepBolt(g, dt); else if (g.st === "dazed" && (g.t -= dt) <= 0) {
                if (g.gold) toGold(g); else g.st = "idle";
            }
        }
    }
    let gateShut = 0, gateK = 0;
    function stepGate(dt) {
        if (!penBox) return;
        if (state === "end" && fin) {
            gateK += Math.max(-dt * 4, Math.min(dt * 4, (fin.out ? 0 : 1) - gateK));
            return;
        }
        const d = PENS.gateAt(penBox), c = {
            x: d.x + .5,
            y: d.y + .5
        };
        const want = state === "play" && !gateShut && (dist(hero, c) < 1.35 || goats.some(g => g.st === "follow" && dist(g, c) < 1)) ? 1 : 0;
        gateK += Math.max(-dt * 4, Math.min(dt * 4, want - gateK));
    }
    function go(i) {
        level = i;
        wakeSound();
        tiltOnPlay();
        lockLandscape();
        start(true);
        setTimeout(steerNote, 300);
    }
    document.querySelectorAll("[data-level]").forEach(b => b.addEventListener("click", () => go(+b.dataset.level)));
    function markLevel() {
        document.querySelectorAll("[data-level]").forEach(b => b.classList.toggle("on", +b.dataset.level === level));
    }
    let fin = null;
    const ENDZ = 1.5;
    const endView = () => ({
        x: Math.min((penBox.x + penBox.w + 2) * T - VW / 2 / ENDZ, (penBox.x + penBox.w / 2) * T + VW * .02),
        y: (penBox.y + penBox.h / 2) * T,
        z: ENDZ
    });
    function endFate() {
        let left = goal - homeCount();
        const by = f => {
            const n = Math.max(0, Math.min(left, goats.filter(f).length));
            left -= n;
            return n;
        };
        return {
            gold: by(g => g.st === "statue" || g.st === "cure" || g.st === "dazed" && g.gold),
            out: by(g => g.st !== "saved" && g.st !== "statue")
        };
    }
    function endText() {
        const n = homeCount(), all = n >= goal, w = (s, k) => cap(fillIn(s, {
            n: k,
            goal: goal
        }, k)), fate = endFate(), more = [];
        if (!all) {
            if (fin && fin.timeUp) more.push(ENDING.time);
            for (const k in fate) if (fate[k]) more.push(w(ENDING[k], fate[k]));
        }
        return {
            big: n ? w(ENDING.count, n) : cap(fillIn(ENDING.none, {
                goal: goal
            })),
            small: n > goal ? ENDING.more : all ? ENDING.good : ENDING.bad,
            more: more.join(" ")
        };
    }
    function beginEnd(timeUp) {
        const n = homeCount(), all = n >= goal;
        state = "end";
        stop = null;
        talk = null;
        talkQ = [];
        stick = null;
        input.sx = input.sy = input.tx = input.ty = 0;
        hero.vx = hero.vy = 0;
        popups = [];
        const d = Math.hypot(cam.x - endView().x, cam.y - endView().y) / T, pan = Math.max(1.5, Math.min(3, 1.1 + d * .07));
        if (dist(hero, {
            x: penBox.x - 1,
            y: penBox.y
        }) > 6) fin = {
            late: true
        }; else fin = {};
        const herd = goats.filter(g => g.st === "saved" && g.spot).sort((a, b) => b.spot.x - a.spot.x || a.spot.y - b.spot.y), gap = Math.min(.32, 3 / Math.max(1, n));
        Object.assign(fin, {
            t: 0,
            n: n,
            all: all,
            timeUp: !!timeUp,
            fate: endFate(),
            pan: pan,
            herd: herd,
            gap: gap,
            count0: pan + .35,
            said: 0,
            from: {
                ...cam
            },
            out: false,
            title: pan + .35 + gap * n + .25
        });
        fin.ready = fin.title + (all ? 3.4 : 2.4);
        fin.pale = [];
        if (!all) {
            const used = new Set(goats.filter(g => g.st === "saved").map(g => g.slot));
            let k = 0;
            for (let i = 0; i < goal - n; i++) {
                while (used.has(k)) k++;
                used.add(k);
                if (k > 11) break;
                fin.pale.push({
                    ...slotAt(k),
                    at: fin.title + .3 + i * .15
                });
            }
        }
        layout();
    }
    function stepEnd(dt) {
        const f = fin, t0 = f.t;
        f.t += dt;
        const t = f.t, at = k => t0 < k && t >= k;
        const spot = {
            x: penBox.x - 1.75,
            y: penBox.y + .62
        };
        if (f.late && t >= f.pan * .8) {
            f.late = false;
            hero.x = penBox.x - 4.4;
            hero.y = penBox.y + .5;
        }
        if (!f.late) {
            const to = PENS.viaGate(penBox, hero, spot), dx = to.x - hero.x, dy = to.y - hero.y, d = Math.hypot(dx, dy), mv = Math.min(d, 2.4 * dt);
            if (d > .03) {
                hero.x += dx / d * mv;
                hero.y += dy / d * mv;
                hero.vx = dx / d;
                hero.vy = dy / d;
                hero.walk += dt;
                if (Math.abs(dx) > .02) hero.face = Math.sign(dx);
            } else {
                hero.vx = hero.vy = 0;
                hero.walk = 0;
                hero.face = 1;
            }
            hero.lift = 0;
            if (hero.x < penBox.x - .95) f.out = true;
        }
        f.herd.forEach((g, i) => {
            const s = g.spot;
            g.x += (s.x - g.x) * Math.min(1, dt * 5);
            g.y += (s.y - g.y) * Math.min(1, dt * 5);
            const c = f.count0 + i * f.gap;
            if (at(c)) {
                f.said = i + 1;
                g.face = i % 2 ? 1 : -1;
                voiceNote("harp", i);
                popups.push({
                    x: g.x,
                    y: g.y + .15,
                    t: String(i + 1),
                    life: 1.2
                });
            }
            const u = t - c, v = t - f.title - .2 - i % 4 * .17, w = v > 0 && f.all ? v % 1.5 : -1;
            g.up = g.joy ? 0 : u > 0 && u < .42 ? Math.sin(u / .42 * Math.PI) * .42 : w >= 0 && w < .4 ? Math.sin(w / .4 * Math.PI) * .3 : 0;
            g.fear = 0;
        });
        if (at(f.title)) {
            for (let k = 0; k < (f.all ? 4 : 3); k++) setTimeout(() => voiceNote("harp", f.all ? k + 1 : 2 - k), k * (f.all ? 110 : 240));
            if (f.all) shake = .12;
        }
        if (f.all) {
            if (t > f.title && t < f.title + 7) for (let k = Math.random() < dt * 26 ? 1 : 0; k > 0; k--) f.fall = (f.fall || []).concat({
                x: Math.random(),
                y: -.05,
                r: Math.random() * 6,
                c: Math.random() * 3 | 0,
                s: .16 + Math.random() * .12
            });
            for (const p of f.fall || []) {
                p.y += p.s * dt;
                p.r += dt * 1.4;
            }
            if (f.fall) f.fall = f.fall.filter(p => p.y < 1.1);
            if (at(f.title + 1)) speakNow(ENDING.line, null, 60);
        }
        if (talk) stepTalk(dt);
    }
    const endCam = () => {
        const f = fin, to = endView(), k = smooth(f.t / f.pan);
        return {
            x: f.from.x + (to.x - f.from.x) * k,
            y: f.from.y + (to.y - f.from.y) * k,
            z: f.from.z + (to.z - f.from.z) * smooth(f.t / f.pan * 1.3 - .3)
        };
    };
    function tapEnd() {
        if (state !== "end" || !fin || fin.t < fin.ready + .25) return false;
        fin.shot = penShot();
        finish();
        return true;
    }
    function penShot() {
        try {
            const a = toScreen(penBox.x - 1, penBox.y - 1), b = toScreen(penBox.x + penBox.w + 1, penBox.y + penBox.h + 1), k = cv.width / (parseFloat(cv.style.width) || cv.width), c = document.createElement("canvas");
            c.width = c.height = 360;
            c.getContext("2d").drawImage(cv, a.x * k, a.y * k, (b.x - a.x) * k, (b.y - a.y) * k, 0, 0, 360, 360);
            return c.toDataURL("image/png");
        } catch (_) {
            return null;
        }
    }
    function drawEnd() {
        const f = fin, t = f.t - f.title;
        ctx.save();
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, BH, VW, VH);
        ctx.clip();
        if (!f.all) {
            ctx.fillStyle = `rgba(22,18,50,${.34 * smooth(f.t / f.pan)})`;
            ctx.fillRect(0, BH, VW, VH);
            for (const p of f.pale) {
                const k = Math.max(0, Math.min(1, (f.t - p.at) / .5));
                if (!k) continue;
                const q = toScreen(p.x, p.y), z = T * ENDZ;
                ctx.globalAlpha = k * (.38 + .1 * Math.sin(time * 2.4 + p.x * 9));
                drawFeet(sprite("boerIdle"), q.x, q.y + z * .32, z * ASSETS.tall.goat.boerIdle, false);
                ctx.globalAlpha = 1;
            }
        }
        for (const p of f.fall || []) {
            const x = p.x * VW + Math.sin(p.r) * T * .3, y = BH + p.y * VH, r = T * .1;
            ctx.fillStyle = [ "#ffd34a", "#ffffff", "#2f8fd0" ][p.c];
            ctx.strokeStyle = "#0b0805";
            ctx.lineWidth = 1.2;
            for (let k = 0; k < 5; k++) {
                ctx.beginPath();
                ctx.arc(x + Math.cos(k * 1.257 + p.r) * r, y + Math.sin(k * 1.257 + p.r) * r, r * .82, 0, 7);
                ctx.fill();
                ctx.stroke();
            }
            ctx.fillStyle = "#f2c230";
            ctx.beginPath();
            ctx.arc(x, y, r * .62, 0, 7);
            ctx.fill();
        }
        ctx.restore();
        if (t > 0) {
            const R0 = toScreen(penBox.x - 2.35, 0).x, right = Math.min(R0, VW * .56), cx = right / 2, room = right - 24;
            const words = endText(), big = words.big, small = words.small;
            const bounce = t < .35 ? .6 + Math.sin(t / .35 * 2.1) * .52 : 1, font = s => `800 ${s}px Fredoka, Inter, system-ui, sans-serif`, inter = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
            const fb = Math.max(16, Math.min(24, T * .34)), h = Math.max(46, fb * 2.4), top = BH + 8, foot = f.all ? BH + VH - T * 1.15 - h : BH + VH - 14 - h;
            const lay = z => {
                let fs = VH * .15;
                ctx.font = font(fs);
                fs *= Math.min(1, room / ctx.measureText(big).width);
                let rows = [ big ];
                if (fs < VH * .1) {
                    const ws = big.split(" "), n = Math.ceil(ws.length / 2);
                    rows = [ ws.slice(0, n).join(" "), ws.slice(n).join(" ") ];
                    fs = VH * .15;
                    ctx.font = font(fs);
                    fs *= Math.min(1, room / Math.max(...rows.map(r => ctx.measureText(r).width)));
                }
                fs *= z;
                let f1 = Math.max(15, Math.min(fs * .62, VH * .085));
                ctx.font = inter(700, f1);
                f1 *= Math.min(1, room / ctx.measureText(small).width);
                const f3 = Math.max(12, Math.min(fs * .4, VH * .055)), line = [];
                if (words.more) {
                    ctx.font = inter(600, f3);
                    line.push("");
                    for (const wd of words.more.split(" ")) {
                        const c = (line[line.length - 1] + " " + wd).trim();
                        if (ctx.measureText(c).width > room) line.push(wd); else line[line.length - 1] = c;
                    }
                }
                let y0 = BH + VH * .32;
                const ys = rows.length * fs * .55 + f1 * .8, last = ys + (line.length ? f3 * (.5 + 1.25 * line.length) : 0), under = last + (line.length ? f3 : f1) * 1.3;
                const up = Math.max(0, y0 + under - foot);
                y0 -= up;
                return {
                    fs: fs,
                    rows: rows,
                    f1: f1,
                    f3: f3,
                    line: line,
                    y0: y0,
                    y1: y0 + ys,
                    by: y0 + under,
                    fits: y0 - rows.length * fs * .55 >= top
                };
            };
            let o = lay(1);
            for (let z = .94; !o.fits && z > .4; z -= .06) o = lay(z);
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.lineJoin = "round";
            ctx.save();
            ctx.translate(cx, o.y0);
            ctx.scale(bounce, bounce);
            ctx.font = font(o.fs);
            ctx.lineWidth = o.fs * .2;
            ctx.strokeStyle = "#0b0805";
            ctx.fillStyle = "#ffd34a";
            o.rows.forEach((r, i) => {
                const y = (i - (o.rows.length - 1) / 2) * o.fs * 1.02;
                ctx.strokeText(r, 0, y);
                ctx.fillText(r, 0, y);
            });
            ctx.restore();
            ctx.globalAlpha = Math.max(0, Math.min(1, (t - .4) / .3));
            ctx.font = inter(700, o.f1);
            ctx.lineWidth = o.f1 * .3;
            ctx.strokeStyle = "#0b0805";
            ctx.fillStyle = "#fbf6e6";
            ctx.strokeText(small, cx, o.y1);
            ctx.fillText(small, cx, o.y1);
            ctx.globalAlpha = Math.max(0, Math.min(1, (t - .9) / .3));
            ctx.font = inter(600, o.f3);
            ctx.lineWidth = o.f3 * .3;
            const ly = k => o.y1 + o.f3 * (.5 + 1.25 * (k + 1));
            o.line.forEach((r, k) => {
                ctx.strokeText(r, cx, ly(k));
                ctx.fillText(r, cx, ly(k));
            });
            f.words = {
                top: o.y0 - o.rows.length * o.fs * .55,
                bottom: o.line.length ? ly(o.line.length - 1) + o.f3 * .6 : o.y1 + o.f1 * .6
            };
            if (f.t >= f.ready) {
                const k = Math.min(1, (f.t - f.ready) / .25);
                ctx.globalAlpha = k;
                ctx.font = inter(700, fb);
                const w = ctx.measureText(ENDING.button).width + h * 1.1, y = o.by;
                ctx.fillStyle = "#f2c230";
                ctx.strokeStyle = "#0b0805";
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.roundRect(cx - w / 2, y, w, h, h / 2);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = "#1d1b18";
                ctx.fillText(ENDING.button, cx, y + h / 2 + 1);
                f.btn = {
                    x: cx - w / 2,
                    y: y,
                    w: w,
                    h: h
                };
            }
        }
        ctx.restore();
    }
    function finish() {
        state = homeCount() >= goal ? "won" : "lost";
        stop = null;
        stick = null;
        input.sx = input.sy = 0;
        const all = homeCount() >= goal, w = endText();
        for (const g of goats) g.up = 0;
        ovImg.src = fin && fin.shot ? fin.shot : ASSETS.pen.floor;
        ovTitle.textContent = w.big;
        ovText.textContent = `${w.small} ${w.more}`.trim();
        ovRule.textContent = all ? SPEECH.lines.end.text.join(" ") : "Go again and get them all home.";
        ovIcons.hidden = true;
        $("ovGoal").hidden = true;
        $("nextGod").hidden = true;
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
    function step(dt) {
        time += dt;
        if (msgTimer > 0 && (msgTimer -= dt) <= 0) hud.msg.textContent = "";
        if (gateShut > 0) {
            gateShut += dt;
            if (gateShut > .35) {
                gateShut = 0;
                beginEnd();
            }
            return;
        }
        if ((levelT -= dt) <= 0) {
            levelT = 0;
            updateHud();
            beginEnd(true);
            return;
        }
        const [ix, iy, run, tilted] = moveInput();
        let sp;
        if (tilted && TERRAIN.steer) {
            const pace = groundPace(hero);
            sp = TERRAIN.steer.move(hero, ix, iy, dt, {
                walk: TUNE.maxSpeed * pace,
                run: TUNE.runSpeed * pace,
                pace: pace,
                ice: 0
            });
        } else {
            hero.vx += ix * TUNE.accel * dt;
            hero.vy += iy * TUNE.accel * dt;
            const fr = Math.max(0, 1 - TUNE.friction * dt * (ix || iy ? .35 : 1));
            hero.vx *= fr;
            hero.vy *= fr;
            sp = Math.hypot(hero.vx, hero.vy);
            const push = Math.min(1, Math.hypot(ix, iy));
            const top = (run ? TUNE.runSpeed : TUNE.maxSpeed * (push > 0 && push < 1 && !keys.size ? Math.max(.35, push / TUNE.stickRun) : 1)) * groundPace(hero);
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
        if (hopT) {
            hopT.t = Math.min(1, hopT.t + dt / .3);
            const k = smooth(hopT.t);
            hero.x = hopT.x0 + (hopT.x - hopT.x0) * k;
            hero.y = hopT.y0 + (hopT.y - hopT.y0) * k;
            hero.vx = hero.vy = 0;
            hero.lift = Math.sin(hopT.t * Math.PI) * 1.5;
            if (hopT.t >= 1) {
                hopT = null;
                trail = [ {
                    x: hero.x,
                    y: hero.y
                } ];
            }
        }
        const hitX = hopT ? 0 : moveAxis(hero, "x", hero.vx * dt, TUNE.heroR, heroBlocks, true), hitY = hopT ? 0 : moveAxis(hero, "y", hero.vy * dt, TUNE.heroR, heroBlocks, true);
        if (!hopT) PUSHW.press(dt, ix, iy);
        PUSHW.step(dt);
        if (TR) TR.step(dt);
        if (Math.max(hitX, hitY) > TUNE.thudSpeed) thud();
        if (sp > TUNE.maxSpeed * 1.15) for (const g of flock) if (dist(g, hero) < 3.5) g.fear += TUNE.rushFear * dt;
        const onFence = tileAt(hero.x, hero.y) === "fence";
        fenceT = Math.max(0, fenceT - dt);
        if (onFence && hero.lift < .3 && fenceT <= 0) {
            fenceT = 6;
            pop(hero.x, hero.y - .4, "Goats can't jump fences");
            say("Goats can't jump fences. They go the long way.");
        }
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
                const near = flock.filter(g => dist(g, hero) < TUNE.loseTrail + .5);
                usedShrines.add(shrineId(ht));
                near.forEach(g => teleport(g, ht, true));
                if (near.length) {
                    pop(hero.x, hero.y, `+${near.length} home`);
                    say(`The shrine sent ${near.length} goat${near.length === 1 ? "" : "s"} to the pen!`);
                    speak("shrine", hero);
                }
            }
        }
        stepHera(dt);
        stepBird(dt);
        stepWater();
        for (const g of goats) {
            if (g.eatT > 0) g.eatT -= dt;
            if (g.shove) {
                const s = g.shove, k = Math.min(1, dt * 12);
                g.x += (s.x - g.x) * k;
                g.y += (s.y - g.y) * k;
                if ((s.t += dt) > .25) {
                    g.x = s.x;
                    g.y = s.y;
                    g.shove = null;
                }
                continue;
            }
            if (g.st === "saved") {
                const dx = g.spot.x - g.x, dy = g.spot.y - g.y, d = Math.hypot(dx, dy);
                if (d > .02) {
                    const mv = Math.min(d, 2.5 * dt);
                    g.x += dx / d * mv;
                    g.y += dy / d * mv;
                }
                continue;
            }
            if (g.st === "bolt") {
                stepBolt(g, dt);
                continue;
            }
            if (g.st === "dazed") {
                if ((g.t -= dt) <= 0) {
                    if (g.gold) toGold(g); else g.st = "idle";
                }
                continue;
            }
            if (g.st === "statue") continue;
            if (g.st === "cure") {
                if ((g.t -= dt) <= 0) {
                    g.st = "follow";
                    g.met = true;
                    flock.push(g);
                    pop(g.x, g.y, "baa!");
                    speak("cured", g);
                }
                continue;
            }
            g.grace = Math.max(0, g.grace - dt);
            const tile = tileAt(g.x, g.y);
            if (g.st === "shrine") continue;
            g.fear = Math.max(0, Math.min(100, g.fear - (tile === "shrine" ? TUNE.shrineRate : TUNE.calmRate) * dt));
            if (g.fear >= 100) {
                bolt(g, {
                    from: hero
                });
                say("Too much running! A goat bolted.");
                speak("run", null);
                continue;
            }
            if (g.st === "idle" && dist(g, hero) < TUNE.pickup && hero.lift < .5 && (!TR || g.won || TR.feed(g))) {
                const again = !TR || g.won && g.met;
                g.met = true;
                g.st = "follow";
                flock.push(g);
                if (again) pop(g.x, g.y, "baa");
            }
            if (g.st === "follow") {
                const home = inPen(hero);
                let tgt = home ? hero : trailPoint((flock.indexOf(g) + 1) * TUNE.followGap);
                if (penBox && dist(g, hero) < TUNE.loseTrail + 1 && g.x > penBox.x - 4) tgt = PENS.viaGate(penBox, g, tgt);
                const dx = tgt.x - g.x, dy = tgt.y - g.y, d = Math.hypot(dx, dy);
                if (d > .01) {
                    const mv = Math.min(d, TUNE.goatSpeed * dt * groundPace(g) * Math.min(1, d * 2));
                    goatMove(g, dx / d * mv, dy / d * mv);
                    if (Math.abs(dx) > .05) g.face = Math.sign(dx);
                }
                if (tileAt(g.x, g.y) === "shrine") {
                    usedShrines.add(shrineId(idx(g.x, g.y)));
                    teleport(g, idx(g.x, g.y));
                    speak("shrine", g);
                    continue;
                }
                if (inPen(g)) {
                    flock.splice(flock.indexOf(g), 1);
                    pop(g.x, g.y, "home!");
                    speak("home", g);
                    g.st = "saved";
                    penSpot(g);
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
            if (g.st === "follow" || g.st === "idle") {
                const i = at(g);
                if (apples.has(i) && Math.hypot(i % W + .5 - g.x, (i / W | 0) + .5 - g.y) < APPLE) eatApple(g, i);
            }
        }
        updateHud();
        stepGuide(dt);
        if (homeCount() >= goal && !flock.length) gateShut = .001;
    }
    function moveAxis(o, ax, d, r, blocks, bounce) {
        const px0 = Math.floor(o.x - r), px1 = Math.floor(o.x + r), py0 = Math.floor(o.y - r), py1 = Math.floor(o.y + r);
        o[ax] += d;
        const x0 = Math.floor(o.x - r), x1 = Math.floor(o.x + r), y0 = Math.floor(o.y - r), y1 = Math.floor(o.y + r);
        for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
            if (!blocks(tileAt(tx, ty)) || tx >= px0 && tx <= px1 && ty >= py0 && ty <= py1) continue;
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
    const shrineId = i => {
        while (grid[i - 1] === "shrine" && i % W) i--;
        while (grid[i - W] === "shrine") i -= W;
        return i;
    };
    const inPen = o => tileAt(o.x, o.y) === "pen";
    const homeCount = () => goats.filter(g => g.st === "saved").length;
    const shortBy = () => 0;
    const canStop = () => false;
    const slotAt = n => ({
        x: penBox.x + .45 + n % 3 * .55,
        y: penBox.y + [ .7, 1.5, 1.1, 1.85 ][(n / 3 | 0) % 4]
    });
    function penSpot(g) {
        const used = new Set(goats.filter(o => o !== g && o.st === "saved").map(o => o.slot));
        let n = 0;
        while (used.has(n)) n++;
        g.slot = n;
        g.spot = slotAt(n);
    }
    const GUIDE = {
        find: 14,
        arrow: 9,
        again: 16
    };
    let guide = null;
    function stepGuide(dt) {
        if (!guide) guide = {
            t: 0,
            stage: "",
            next: 0,
            mark: "",
            at: null,
            bleat: 0
        };
        const u = guide, out = goats.filter(g => [ "idle", "bolt", "dazed" ].includes(g.st) && !g.gold), gold = goats.filter(g => g.st === "statue"), sq = i => ({
            x: i % W + .5,
            y: (i / W | 0) + .5
        });
        const near = l => l.slice().sort((a, b) => dist(a, hero) - dist(b, hero))[0], pen = {
            x: penBox.x + penBox.w / 2,
            y: penBox.y + penBox.h / 2
        };
        let stage = "", at = null, face = null;
        if (water && gold.length) {
            stage = "splash";
            at = near(gold);
            face = "gold";
        } else if (out.length && !flock.length) {
            if (TR && !TR.bag && out.every(g => TR.wants(g))) {
                const c = [ ...TR.items ].filter(([, o]) => o.kind === "treat").map(([i]) => sq(i)), w = [ ...TR.hidden.keys() ].filter(i => PUSHW.has(i)).map(sq), l = c.length ? c : w;
                if (l.length) {
                    stage = "carrot";
                    at = near(l);
                    face = "carrot";
                }
            }
            if (!stage) {
                stage = "find";
                at = near(out.filter(g => !TR || !TR.wants(g) || TR.bag)) || near(out);
                face = "goat";
            }
        } else if (gold.length && !out.length) {
            stage = "water";
            at = {
                x: spring.x + 1,
                y: spring.y + 1
            };
            face = "jug";
        } else if (flock.length && !out.length && !gold.length) {
            stage = "home2";
            at = pen;
            face = "pen";
        }
        const mark = stage + flock.length + "," + homeCount() + "," + gold.length + "," + water;
        if (mark !== u.mark) {
            const same = stage === u.stage;
            u.mark = mark;
            u.t = 0;
            u.stage = stage;
            u.next = same ? Math.max(u.next, GUIDE.arrow) : stage === "find" || stage === "carrot" ? GUIDE.find : 1.5;
        }
        const wander = stage === "find" || stage === "carrot", by = at && dist(at, hero) < (stage === "water" ? 2 : 3) && (face !== "goat" || canHear(hero, at));
        if (by) u.t = Math.min(u.t, wander ? 0 : GUIDE.arrow);
        u.t += dt;
        const now = stage === "water" || stage === "splash";
        u.at = at;
        u.face = face;
        u.show = !!at && !by && (now || u.t > (wander ? GUIDE.find : GUIDE.arrow));
        if (u.show && face === "goat" && (u.bleat -= dt) <= 0) {
            u.bleat = 4;
            voiceNote("bleat", 0);
        }
        if (talk || talkQ.length) return;
        if (by) u.next = Math.max(u.next, 4); else u.next -= dt;
        if (stage && u.next <= 0 && !by && SPEECH.lines[stage]) {
            u.next = GUIDE.again;
            talk = makeLine(stage, null, {
                out: out.length,
                gold: gold.length,
                n: wander ? out.length : gold.length
            });
        }
    }
    function drawGuide() {
        const u = guide;
        if (state !== "play" || !u || !u.show || !u.at || stop) return;
        const f = u.face === "goat" ? SPEECH.voices.goat.faces.blank : null, r = Math.max(15, T * .36), p = toScreen(u.at.x, u.at.y), b = Math.sin(time * 6) * T * .06;
        const m = r * 1.7, on = p.x > m * .6 && p.x < VW - m * .6;
        let x, y, a;
        if (on) {
            const up = p.y - T * 1.25 - r > BH + r;
            x = p.x;
            y = up ? p.y - T * 1.2 - r + b : p.y + T * .75 + r + b;
            a = up ? Math.PI / 2 : -Math.PI / 2;
        } else {
            const s = p.x < VW / 2 ? -1 : 1;
            x = s < 0 ? m + b : VW - m + b;
            y = Math.max(BH + T * 1.5, Math.min(BH + VH * .5, p.y));
            a = Math.atan2((p.y - y) * .35, p.x - x);
        }
        ctx.save();
        ctx.fillStyle = "#ffd34a";
        ctx.strokeStyle = "#0b0805";
        ctx.lineWidth = 3;
        ctx.lineJoin = "round";
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(r * 1.65, 0);
        ctx.lineTo(r * .75, -r * .72);
        ctx.lineTo(r * .75, r * .72);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        if (f) faceDot(f, x, y, r, "#fbf6e6", "#0b0805"); else {
            ctx.fillStyle = "#fbf6e6";
            ctx.beginPath();
            ctx.arc(x, y, r, 0, 7);
            ctx.fill();
            ctx.stroke();
            drawFit(art({
                jug: ASSETS.items.jugFull,
                carrot: TREATS.art,
                gold: ASSETS.sprites.boerGold.frames[0],
                pen: ASSETS.pen.gate[0]
            }[u.face]), x - r * .72, y - r * .72, r * 1.44, r * 1.44);
        }
        ctx.restore();
    }
    function teleport(g, at, quiet) {
        const i = flock.indexOf(g);
        if (i >= 0) flock.splice(i, 1);
        for (let k = 0; k < 6; k++) puffs.push({
            x: g.x,
            y: g.y,
            vx: Math.cos(k * 1.05) * 1.2,
            vy: Math.sin(k * 1.05) * 1.2 - .8,
            life: .7
        });
        if (!quiet) pop(g.x, g.y, "home!");
        g.st = "saved";
        penSpot(g);
        g.x = g.spot.x;
        g.y = g.spot.y;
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
        say("Thud! Easy on the walls.");
        for (const g of flock) if (dist(g, hero) < TUNE.thudRange) g.fear += TUNE.thudFear * (1 - dist(g, hero) / TUNE.thudRange / 1.5);
    }
    function updateHud() {
        hud.saved.textContent = homeCount();
        hud.alive.textContent = goats.length;
        hud.total.textContent = goal;
        const lt = Math.max(0, Math.ceil(levelT));
        $("levelTime").textContent = `${lt / 60 | 0}:${String(lt % 60).padStart(2, "0")}`;
        $("levelTime").parentNode.classList.toggle("low", lt <= 15);
    }
    let VW = 400, VH = 300, BH = 30, cam = {
        x: 0,
        y: 0,
        z: 1
    };
    function resize() {
        const st = $("stage"), dpr = Math.min(devicePixelRatio || 1, 2), phonePlay = isPhone() && document.body.classList.contains("playing");
        const fullW = rot ? innerHeight : innerWidth, fullH = rot ? innerWidth : innerHeight;
        let availW, availH;
        if (phonePlay) {
            availW = fullW;
            availH = fullH;
        } else {
            availW = Math.min(st.clientWidth - 16, fullW - (isPhone() ? 30 : 0));
            availH = fullH - st.offsetTop - (isPhone() ? 40 : 70);
        }
        BH = Math.round(Math.max(24, Math.min(40, availH * .068)));
        T = Math.max(10, Math.min(phonePlay ? 200 : 84, Math.floor((availH - BH) / H)));
        VW = Math.max(200, Math.floor(phonePlay ? availW : Math.min(W * T, availW)));
        VH = H * T;
        cv.style.width = VW + "px";
        cv.style.height = BH + VH + "px";
        cv.width = VW * dpr;
        cv.height = (BH + VH) * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const b = $("navOpen");
        if (b && b.parentNode === st) {
            const bh = Math.max(22, BH - 6);
            Object.assign(b.style, {
                position: "absolute",
                top: cv.offsetTop + (BH - bh) / 2 + "px",
                right: Math.max(4, st.clientWidth - cv.offsetLeft - VW + 6) + "px",
                height: bh + "px",
                minHeight: "0",
                padding: "0 14px",
                fontSize: Math.round(bh * .5) + "px",
                zIndex: 5
            });
        }
        aimCamera(1);
    }
    const toScreen = (x, y) => ({
        x: (x * T - cam.x) * cam.z + VW / 2,
        y: (y * T - cam.y) * cam.z + BH + VH / 2
    });
    function camTarget() {
        if (state === "open" && opn) return openView();
        if (state === "end" && fin) return endCam();
        if ((state === "won" || state === "lost") && fin) return endView();
        return clampView(hero);
    }
    const overview = () => ({
        x: W * T / 2,
        y: H * T / 2,
        z: Math.min(1, VW / (W * T), VH / (H * T))
    });
    function aimCamera(k) {
        if (!hero || !grid) return;
        const t = camTarget();
        cam.x += (t.x - cam.x) * k;
        cam.y += (t.y - cam.y) * k;
        cam.z += (t.z - cam.z) * k;
    }
    addEventListener("resize", window.TERRAIN && TERRAIN.steer && TERRAIN.steer.calm ? TERRAIN.steer.calm(layout) : layout);
    const mmss = s => {
        s = Math.max(0, Math.ceil(s));
        return `${s / 60 | 0}:${String(s % 60).padStart(2, "0")}`;
    };
    function pill(x, y, h, text, bg, fg, fs, border) {
        ctx.font = `700 ${fs}px Inter, system-ui, sans-serif`;
        const w = ctx.measureText(text).width + h * .9;
        ctx.fillStyle = bg;
        ctx.strokeStyle = border || "rgba(251,246,230,.55)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, h / 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = fg;
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        ctx.fillText(text, x + h * .45, y + h / 2 + .5);
        return w;
    }
    function faceDot(f, cx, cy, r, bg, line) {
        ctx.save();
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, 7);
        ctx.fill();
        const im = f && art(f[0]);
        if (im) {
            const iw = im.width, ih = im.height, sx = f[1] * iw, sy = f[2] * ih, sw = Math.min(f[3] * iw, iw - sx), sh = Math.min(f[4] * ih, ih - sy);
            ctx.clip();
            ctx.drawImage(im, sx, sy, sw, sh, cx - r, cy - r, r * 2 * sw / (f[3] * iw), r * 2 * sh / (f[4] * ih));
        }
        ctx.restore();
        ctx.strokeStyle = line;
        ctx.lineWidth = Math.max(1.5, r * .16);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, 7);
        ctx.stroke();
    }
    function drawBar() {
        const h = Math.round(BH * .72), y = (BH - h) / 2, fs = Math.max(10, Math.round(BH * .36)), menuW = Math.max(64, BH * 2.3);
        ctx.save();
        ctx.fillStyle = !mood || mood.k === "calm" ? "#1c2a4a" : mood.k === "gild" || mood.k === "apple" ? "#5a3c08" : "#1f4a1c";
        ctx.fillRect(0, 0, VW, BH);
        ctx.fillStyle = "#0b0805";
        ctx.fillRect(0, BH - 2, VW, 2);
        if (state === "open") {
            ctx.restore();
            return;
        }
        let x = 8;
        x += pill(x, y, h, `Home ${homeCount()} of ${goal}`, "#140f1f", "#fbf6e6", fs) + 6;
        if (TR) x += TR.drawBar(ctx, x, y, h, fs) + 2;
        if (jug || spring) {
            const r = h * .54;
            ctx.fillStyle = water ? "#7fd3f2" : "#fbf6e6";
            ctx.strokeStyle = "#0b0805";
            ctx.lineWidth = 1.5;
            ctx.globalAlpha = water || jug ? 1 : .55;
            ctx.beginPath();
            ctx.arc(x + r, y + h / 2, r, 0, 7);
            ctx.fill();
            ctx.stroke();
            drawFit(art(water ? ASSETS.items.jugFull : ASSETS.items.jugEmpty), x + r * .2, y + h / 2 - r * .8, r * 1.6, r * 1.6);
            ctx.globalAlpha = 1;
            x += r * 2 + (water && WATER.FILL > 1 ? 1 : 6);
            if (water && WATER.FILL > 1) {
                ctx.font = `800 ${fs}px Inter, system-ui, sans-serif`;
                ctx.textAlign = "left";
                ctx.textBaseline = "middle";
                ctx.fillStyle = "#fbf6e6";
                ctx.fillText("×" + water, x + 2, y + h / 2 + 1);
                x += ctx.measureText("×" + water).width + 9;
            }
        }
        const ng = goats.filter(g => g.st === "statue").length;
        if (ng) x += pill(x, y, h, `Gold ${ng}`, "#ffd34a", "#1d1b18", fs, "#0b0805") + 6;
        const mk = mood ? mood.k : "calm", hot = mk !== "calm", gildy = mk === "gild" || mk === "apple", label = mk === "warn" ? `Get goats out! ${Math.ceil(HERA.WARN - mood.t)}` : mk === "rage" ? "Jealous rage!" : mk === "gild" ? "Turning them gold!" : mk === "apple" ? "Her apple!" : mad > 0 ? "Goats in her house" : "Hera calm";
        const px = x, pw = pill(x, y, h, label, gildy ? "#ffd34a" : hot ? "#b6f04a" : "#140f1f", hot ? "#1d1b18" : "#fbf6e6", fs, hot ? "#0b0805" : null);
        x += pw + 10;
        if (!hot && mad > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(px, y, pw, h, h / 2);
            ctx.clip();
            ctx.beginPath();
            ctx.rect(px, y, pw * Math.min(1, mad), h);
            ctx.clip();
            pill(px, y, h, label, "#b6f04a", "#1d1b18", fs, "#0b0805");
            ctx.restore();
        }
        ctx.font = `700 ${fs}px Inter, system-ui, sans-serif`;
        const tt = mmss(levelT), tw = ctx.measureText(tt).width + h * .9, tx = VW - menuW - tw - 6;
        pill(tx, y, h, tt, levelT <= 15 ? "#e8335f" : "#140f1f", "#fbf6e6", fs);
        const x0 = x + 4, x1 = tx - 14 - h * .6, cy = BH * .42, along = gx => x0 + (x1 - x0 - h * .5) * Math.max(0, Math.min(1, gx / W));
        if (x1 - x0 > 60) {
            drawFit(art(ASSETS.pen.gate[0]), x1 - h * .1, cy - h * .45, h * .9, h * .9);
            ctx.strokeStyle = "rgba(251,246,230,.75)";
            ctx.lineWidth = Math.max(2, BH * .08);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(x0, cy);
            ctx.lineTo(x1 - h * .3, cy);
            ctx.stroke();
            for (let i = 0; i < W * H; i++) if (grid[i] === "shrine" && shrineId(i) === i) {
                const sx = along(i % W + 1);
                ctx.fillStyle = usedShrines.has(i) ? "#f2c230" : "#fbf6e6";
                ctx.strokeStyle = "#0b0805";
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(sx, cy, h * .2, 0, 7);
                ctx.fill();
                ctx.stroke();
            }
            ctx.lineWidth = 1;
            ctx.strokeStyle = "#0b0805";
            for (const g of goats) if (g.st !== "saved" && g.st !== "follow") {
                ctx.fillStyle = g.st === "statue" ? "#ffd34a" : "#ff7aa8";
                ctx.beginPath();
                ctx.arc(along(g.x), BH * .8, Math.max(2, h * .1), 0, 7);
                ctx.fill();
                ctx.stroke();
            }
            faceDot(SHEP_FACE, along(hero.x), cy, h * .42, "#fbf6e6", "#0b0805");
        }
        ctx.restore();
    }
    const voiceOf = ln => ln.v || {};
    function lineBox(ln) {
        const fs = Math.max(11, Math.min(22, T * .29)), v = voiceOf(ln), face = ln.face ? T * .74 : 0;
        ctx.font = `600 ${fs}px Inter, system-ui, sans-serif`;
        const pad = fs * .62, lh = fs * 1.18, tw = Math.max(...ln.rows.map(r => ctx.measureText(r.join(" ")).width));
        const w = Math.min(VW - 16, (face ? face + pad * .7 : 0) + tw + pad * 2), h = Math.min(T * .96, Math.max(face + 6, ln.rows.length * lh + pad * .9));
        return {
            fs: fs,
            pad: pad,
            lh: lh,
            w: w,
            h: h,
            face: face,
            v: v
        };
    }
    function drawLine(ln, place) {
        const b = lineBox(ln), {fs: fs, pad: pad, lh: lh, w: w, h: h, face: face, v: v} = b, t = ln.t;
        const alpha = Math.min(1, t / .12, place.fade != null ? place.fade : Math.max(0, (ln.life + .25 - t) / .25));
        if (alpha <= 0) return null;
        const top = v.row !== "bottom", rowY = opn || state === "end" ? top ? BH + T * .5 : BH + VH - T * .5 : top ? toScreen(0, .5).y : toScreen(0, H - .5).y, y = rowY - h / 2;
        let x, side = 0, sx = null;
        if (top) {
            const who = ln.at && ln.at.x != null ? ln.at : null;
            sx = who ? toScreen(who.x, 0).x : VW / 2;
            if (who && sx < 4) side = -1; else if (who && sx > VW - 4) side = 1;
            x = Math.max(8 + (side < 0 ? T * .25 : 0), Math.min(VW - w - 8 - (side > 0 ? T * .25 : 0) - (opn && opn.btn ? opn.btn.w + 14 : 0), sx - w / 2));
        } else {
            const z0 = VW * .235;
            x = Math.max(z0, z0 + (VW - 8 - z0 - w) / 2);
            if (place.rightRoom) x = Math.max(z0, Math.min(x, VW - 8 - w - place.rightRoom));
        }
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = v.bg || "#fbf6e6";
        ctx.strokeStyle = v.line || "#0b0805";
        ctx.lineWidth = Math.max(2, fs * .17);
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, Math.min(h / 2, fs * .9));
        ctx.fill();
        ctx.stroke();
        if (top && ln.at && ln.at.x != null) {
            ctx.beginPath();
            if (side) {
                const ex = side < 0 ? x : x + w, d = side * T * .24;
                ctx.moveTo(ex - side * 1, y + h * .3);
                ctx.lineTo(ex + d, y + h / 2);
                ctx.lineTo(ex - side * 1, y + h * .7);
            } else {
                const tx = Math.max(x + h * .5, Math.min(x + w - h * .5, sx));
                ctx.moveTo(tx - T * .1, y + h - 1);
                ctx.lineTo(tx, y + h + T * .2);
                ctx.lineTo(tx + T * .1, y + h - 1);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = v.bg || "#fbf6e6";
            if (!side) {
                const tx = Math.max(x + h * .5, Math.min(x + w - h * .5, sx));
                ctx.fillRect(tx - T * .09, y + h - ctx.lineWidth * 1.2, T * .18, ctx.lineWidth * 1.4);
            }
        }
        let tx0 = x + pad;
        if (face) {
            const r = Math.min(face, h - 6) / 2, fx = x + pad * .45 + r;
            faceDot(ln.face, fx, y + h / 2, r, v.faceBg || v.bg, v.line || "#0b0805");
            tx0 = fx + r + pad * .55;
        }
        let n = 0;
        while (n < ln.times.length && t >= ln.times[n]) n++;
        ctx.fillStyle = "#0b0805";
        ctx.font = `600 ${fs}px Inter, system-ui, sans-serif`;
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        const y0 = y + h / 2 - (ln.rows.length - 1) * lh / 2;
        let k = 0;
        ln.rows.forEach((r, ri) => {
            const show = r.filter(() => k++ < n);
            if (show.length) ctx.fillText(show.join(" "), tx0, y0 + ri * lh);
        });
        ctx.restore();
        return ln.rect = {
            x: x,
            y: y,
            w: w,
            h: h,
            side: side
        };
    }
    function drawTalk() {
        if (stop) return drawStop();
        let room = 0;
        stopBtn = null;
        if (canStop()) {
            const fs = Math.max(11, Math.min(20, T * .27)), label = `Finish with ${homeCount()}`;
            ctx.save();
            ctx.font = `700 ${fs}px Inter, system-ui, sans-serif`;
            const w = ctx.measureText(label).width + fs * 1.6, bh = fs * 2.2, bx = VW - w - 10, by = toScreen(0, H - .5).y - bh / 2;
            ctx.fillStyle = "#fbf6e6";
            ctx.strokeStyle = "#0b0805";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.roundRect(bx, by, w, bh, bh / 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#1d1b18";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(label, bx + w / 2, by + bh / 2 + .5);
            ctx.restore();
            stopBtn = {
                x: bx,
                y: by,
                w: w,
                h: bh
            };
            room = w + 12;
        }
        if (talk && (state === "play" || state === "open" || state === "end")) drawLine(talk, {
            rightRoom: room
        });
    }
    function drawStop() {
        const s = stop;
        ctx.save();
        ctx.fillStyle = "rgba(30,8,16,.38)";
        ctx.fillRect(0, BH, VW, VH);
        ctx.restore();
        drawLine(s.first, {
            fade: 1
        });
        if (s.t >= s.ruleAt) {
            const fs = Math.max(11, Math.min(20, T * .27));
            ctx.font = `700 ${fs}px Inter, system-ui, sans-serif`;
            const kw = ctx.measureText("Keep going").width + fs * 1.6, ready = stopReady();
            const r = drawLine(s.rule, {
                fade: 1,
                rightRoom: kw + 10
            });
            if (r && ready) {
                const bx = Math.min(VW - kw - 8, r.x + r.w + 10), bh = Math.min(r.h, fs * 2.2), by = r.y + (r.h - bh) / 2;
                ctx.save();
                ctx.fillStyle = "#f2c230";
                ctx.strokeStyle = "#0b0805";
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.roundRect(bx, by, kw, bh, bh / 2);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = "#1d1b18";
                ctx.textBaseline = "middle";
                ctx.textAlign = "center";
                ctx.fillText("Keep going", bx + kw / 2, by + bh / 2 + .5);
                ctx.restore();
                s.button = {
                    x: bx,
                    y: by,
                    w: kw,
                    h: bh
                };
            }
        }
    }
    function drawStick() {
        if (!stick || !stickShown || state !== "play") return;
        const R = stickR(), dx = stick.cx - stick.x, dy = stick.cy - stick.y, m = Math.hypot(dx, dy), k = m > R ? R / m : 1, kx = stick.x + dx * k, ky = stick.y + dy * k;
        const runAt = TUNE.stickRun, running = Math.min(1, m / R) >= runAt;
        ctx.save();
        ctx.fillStyle = running ? "rgba(242,194,48,.28)" : "rgba(251,246,230,.18)";
        ctx.strokeStyle = running ? "#f2c230" : "rgba(251,246,230,.85)";
        ctx.lineWidth = running ? 4 : 2.5;
        ctx.beginPath();
        ctx.arc(stick.x, stick.y, R, 0, 7);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([ 6, 6 ]);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = "rgba(11,8,5,.5)";
        ctx.beginPath();
        ctx.arc(stick.x, stick.y, R * runAt, 0, 7);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = running ? "#f2c230" : "#fbf6e6";
        ctx.strokeStyle = "#0b0805";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(kx, ky, R * .42, 0, 7);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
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
    function piece(key, x, y, alpha = 1) {
        const im = art(ASSETS.walls[key]);
        if (!im || alpha <= 0) return false;
        const b = ASSETS.box[key] || [ 0, 0, im.width, im.height ], k = T / 192;
        if (alpha < 1) {
            ctx.save();
            ctx.globalAlpha *= alpha;
        }
        ctx.drawImage(im, x * T + b[0] * k, y * T + b[1] * k, b[2] * k, b[3] * k);
        if (alpha < 1) ctx.restore();
        return true;
    }
    const firstOf = (x, y, c) => L.map[y][x] === c && (x === 0 || L.map[y][x - 1] !== c) && (y === 0 || L.map[y - 1][x] !== c);
    function flames(x, y, spots, seed) {
        if (flameK <= .02) return;
        const f = ASSETS.flame, n = f.frames.length, k = Math.min(1, flameK), i = Math.min(n - 1, Math.floor(k * n * .999)), im = art(f.frames[i]);
        for (const [sx, sy, s] of spots) {
            const px = (x + sx) * T, py = (y + sy) * T, w = 1 + Math.sin(time * 11 + seed + sx * 9) * .05, gl = T * (.5 + k * .8);
            const g = ctx.createRadialGradient(px, py - T * .3 * s, 0, px, py - T * .3 * s, gl);
            g.addColorStop(0, `rgba(190,255,60,${.42 * k})`);
            g.addColorStop(1, "rgba(120,255,60,0)");
            ctx.fillStyle = g;
            ctx.fillRect(px - gl, py - T * .3 * s - gl, gl * 2, gl * 2);
            if (im) {
                const u = T / 192 * s, W0 = im.width * u, H0 = im.height * u * w;
                ctx.globalAlpha = Math.min(1, k * 3);
                ctx.drawImage(im, px - f.foot[0] * u, py - f.foot[1] * u * w, W0, H0);
                ctx.globalAlpha = 1;
            }
        }
    }
    function hedgeKey(x, y) {
        const j = (a, b) => a >= 0 && b >= 0 && a < W && b < H && look[b * W + a] === "hedge" ? 1 : 0;
        return `${j(x, y - 1)}${j(x + 1, y)}${j(x, y + 1)}${j(x - 1, y)}`;
    }
    function drawTiles() {
        const A = ASSETS.walls, isWall = (x, y) => look[y * W + x] === "hedge" || look[y * W + x] === "brick", under = (x, y) => {
            const i = y * W + x;
            return PUSHW.has(i) ? PUSHW.under(i) : grid[i] === "wall" ? "floor" : grid[i];
        };
        FLOORS.paint(ctx, {
            T: T,
            W: W,
            H: H,
            path: ASSETS.ground.path,
            on: ASSETS.ground.on,
            kind: under,
            wall: isWall
        });
        const pf = art(ASSETS.palaceFloor);
        if (pf) {
            const w = palaceEnd + 1, s = pf.width / 40;
            ctx.drawImage(pf, 0, 0, w * s, H * s, 0, 0, w * T, H * T);
        }
        const hw = VW / 2 / cam.z + T * 2.5, seen = x => !((x + 1) * T < cam.x - hw || x * T > cam.x + hw);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (look[y * W + x] === "brick" && seen(x)) piece(deco.get(y * W + x) || "brick", x, y);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (look[y * W + x] === "hedge" && seen(x)) drawFit(art(ASSETS.hedge[hedgeKey(x, y)][tileHash(x, y) % 3]), x * T, y * T, T + .5, T + .5);
        if (doors) drawFit(art(A.doors), doors.x * T, doors.y * T, T * 2, T * 5);
        if (penBox) PENS.drawPen(penBox, gateK);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const i = y * W + x;
            if (!seen(x)) continue;
            if (grid[i] === "shrine" && shrineId(i) === i) {
                if (usedShrines.has(i)) {
                    ctx.save();
                    ctx.fillStyle = "rgba(255,200,30,.7)";
                    ctx.beginPath();
                    ctx.ellipse((x + 1) * T, (y + 1.6) * T, T * (.8 + Math.sin(time * 3) * .02), T * .24, 0, 0, 7);
                    ctx.fill();
                    ctx.restore();
                }
                drawFit(art(A.shrine), x * T, y * T, T * 2, T * 2);
            }
            if (grid[i] === "fence") {
                const along = TERRAIN.fenceAlong(tileAt, x, y);
                drawFit(art(along ? ASSETS.pen.up : ASSETS.pen.across), x * T, y * T, T, T);
            }
            if (rubble.has(i)) drawFit(art(A.movingBroken), x * T, y * T, T, T);
            if (vases.has(i) && vases.get(i).broken) drawVase(x, y, vases.get(i));
        }
        for (const i of apples.keys()) {
            const x = i % W + .5, y = (i / W | 0) + .5;
            if (!seen(i % W)) continue;
            const s = .5 + .5 * Math.sin(time * 2.4 + i);
            shadow(x * T, (y + .22) * T, T * .2);
            drawFit(art(ASSETS.items.apple), (x - .32) * T, (y - .36) * T, T * .64, T * .64);
            if (s > .93) {
                ctx.fillStyle = "#fffbe0";
                ctx.beginPath();
                ctx.arc((x + .12) * T, (y - .14) * T, T * .05, 0, 7);
                ctx.fill();
            }
        }
        if (TR) TR.draw(ctx, T, time);
        PUSHW.draw(ctx, T, () => art(A.moving));
        for (const [i, kind] of deco) if (kind === "torch" && seen(i % W)) flames(i % W, i / W | 0, ASSETS.flame.torch, i);
    }
    function drawVase(x, y, v) {
        const V = ASSETS.vases[v.kind % ASSETS.vases.length], foot = (y + 1) * T - T * .02;
        if (v.broken) {
            const u = time - v.at;
            if (v.kind === 0 && u < .4) return;
            drawFeet(art(ASSETS.vaseBroken), (x + .5) * T, foot, T * ASSETS.tall.vaseBroken, false);
            if (u < .4) {
                drawFeet(art(V), (x + .5) * T, foot, T * ASSETS.tall.vase, false, Math.max(0, 1 - u / .16));
                drawFit(art(ASSETS.vaseBurst), x * T - T * .1, y * T - T * .55, T * 1.2, T * 1.2);
            }
            return;
        }
        shadow((x + .5) * T, foot - T * .06, T * .4);
        drawFeet(art(V), (x + .5) * T, foot, T * ASSETS.tall.vase, false);
    }
    function shadow(x, y, r) {
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * .35, 0, 0, 7);
        ctx.fill();
    }
    function drawGoat(g) {
        const Tl = ASSETS.tall, x = g.x * T, gold = g.st === "statue" || g.st === "cure" && g.t > WATER.CURE * .45, foot = (g.y + .34) * T;
        let h, im;
        shadow(x, foot, T * .32 * (1 - (g.up || 0) * .5));
        const moved = Math.hypot(g.x - (g.lx ?? g.x), g.y - (g.ly ?? g.y)) > .002;
        g.lx = g.x;
        g.ly = g.y;
        const scared = g.fear > 55 || g.st === "bolt" && g.wait > 0;
        const key = gold ? "boerGold" : g.st === "bolt" ? g.wait > 0 ? "boerScared" : g.hit >= 0 ? "boerCharge" : "boerBolt" : g.st === "dazed" ? g.gold && g.t < .3 ? "boerTurning" : g.gold === "apple" ? "boerEat" : g.kind0 && BOLT.DAZE - g.t < .4 ? "boerHits" : "boerDazed" : g.st === "cure" ? "boerTurning" : scared ? "boerScared" : moved && [ "follow", "idle", "saved" ].includes(g.st) ? "boerWalk" : "boerIdle";
        im = sprite(key, time + g.x * .13);
        h = T * Tl.goat[key];
        const bob = (g.up || 0) * T, jit = scared || g.st === "cure" && gold ? Math.sin(time * 60) * T * .025 : 0;
        if (g.st === "dazed" && g.gold && g.t < .35) {
            ctx.save();
            ctx.globalAlpha = 1 - g.t / .35;
            const r = T * .8, c = ctx.createRadialGradient(x, foot - h * .45, 0, x, foot - h * .45, r);
            c.addColorStop(0, "rgba(255,225,90,.95)");
            c.addColorStop(1, "rgba(255,211,74,0)");
            ctx.fillStyle = c;
            ctx.fillRect(x - r, foot - h * .45 - r, r * 2, r * 2);
            ctx.restore();
        }
        if (!drawFeet(im, x + jit + (key === "boerHits" ? g.face * T * .1 : 0), foot - bob, h, g.face < 0)) {
            ctx.fillStyle = gold ? "#ffd34a" : "#8b4a2b";
            ctx.beginPath();
            ctx.arc(x, foot - h / 2, h / 3, 0, 7);
            ctx.fill();
        }
        if (window.GNG_PLAYER === false && ASSETS.sprites[key].standIn) standIn(x, foot + T * .22);
        if (g.st === "statue") {
            const p = (time * .7 + g.id * .37) % 1.6;
            if (p < .5) {
                const s = Math.sin(p / .5 * Math.PI) * T * .13, sx = x + T * .16, sy = foot - h * .72;
                ctx.fillStyle = "#fffbe0";
                ctx.beginPath();
                ctx.moveTo(sx, sy - s);
                ctx.quadraticCurveTo(sx, sy, sx + s, sy);
                ctx.quadraticCurveTo(sx, sy, sx, sy + s);
                ctx.quadraticCurveTo(sx, sy, sx - s, sy);
                ctx.quadraticCurveTo(sx, sy, sx, sy - s);
                ctx.fill();
            }
        }
        if (state !== "play") return;
        if (g.st === "statue") {
            const r = T * .2, y = foot - h - r * .6 + Math.sin(time * 3 + g.x) * T * .02;
            ctx.save();
            ctx.fillStyle = water ? "#7fd3f2" : "#fff";
            ctx.strokeStyle = "#0b0805";
            ctx.lineWidth = Math.max(1.3, T / 34);
            ctx.beginPath();
            ctx.arc(x, y, r, 0, 7);
            ctx.fill();
            ctx.stroke();
            drawFit(art(ASSETS.items.jugFull), x - r * .74, y - r * .74, r * 1.48, r * 1.48);
            ctx.restore();
            return;
        }
        if (g.st === "dazed" || g.st === "bolt" || g.st === "cure") return;
        if (TR && g.st === "idle" && TR.wants(g) && !TR.free()) TR.drawWant(ctx, T, x, foot - h - T * .02, time); else if (g.st === "idle") {
            ctx.fillStyle = "#1d1b18";
            ctx.globalAlpha = .5 + .5 * Math.sin(time * 4);
            ctx.font = `700 ${T * .32}px Inter, sans-serif`;
            ctx.textAlign = "center";
            ctx.fillText("?", x, foot - h - T * .05);
            ctx.globalAlpha = 1;
            ctx.textAlign = "start";
        }
        if (g.fear > 2) {
            const w = T * .6, f = g.fear / 100, bh = Math.max(3, T / 10);
            ctx.fillStyle = "rgba(0,0,0,.3)";
            ctx.fillRect(x - w / 2, foot - h - bh - 2, w, bh);
            ctx.fillStyle = f > .6 ? "#d2452b" : "#e3b23c";
            ctx.fillRect(x - w / 2, foot - h - bh - 2, w * f, bh);
        }
    }
    function standIn(x, y) {
        ctx.save();
        ctx.font = `600 ${Math.max(9, T * .18)}px Inter, sans-serif`;
        ctx.fillStyle = "#c62839";
        ctx.textAlign = "center";
        ctx.fillText("(stand-in)", x, y);
        ctx.restore();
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
        if (jug) drawFit(art(water ? ASSETS.items.jugFull : ASSETS.items.jugEmpty), x + (hero.face || 1) * T * .26 - T * .21, foot - T * .6, T * .42, T * .42);
    }
    function drawHera() {
        if (!hera) return;
        const x = hera.x * T, m = mood || {
            k: "calm"
        };
        let foot = (hera.y + .42) * T, im, h = T * ASSETS.tall.hera, flip = false;
        const A = HERA.APPLE, jealous = m.k === "warn" ? m.t < .7 ? 0 : 1 : m.k === "rage" ? 2 : m.k === "gild" ? 3 : m.k === "apple" ? m.t < A.FEATHERS ? 0 : m.t < A.POWER ? 1 : 3 : m.stay > HERA.AFTER - 1.8 ? 4 : -1;
        const glow = (c1, c2, r) => {
            const g = ctx.createRadialGradient(x, foot - T * .8, 0, x, foot - T * .8, r);
            g.addColorStop(0, c1);
            g.addColorStop(1, c2);
            ctx.fillStyle = g;
            ctx.fillRect(x - r, foot - T * .8 - r, r * 2, r * 2);
        };
        if (jealous === 2) glow("rgba(190,255,60,.55)", "rgba(120,255,60,0)", T * (1.8 + Math.sin(time * 9) * .1));
        if (jealous === 3) glow("rgba(255,214,70,.75)", "rgba(255,200,40,0)", T * (1.4 + Math.min(1.2, (m.k === "apple" ? m.t - A.POWER : m.t) * .9) + Math.sin(time * 14) * .08));
        if (jealous >= 0) {
            im = frameOf("heraJealous", jealous);
            h = T * ASSETS.tall.heraJealous;
        } else if (hera.moving) {
            im = sprite("heraWalk", time);
            flip = hera.face < 0;
        } else im = sprite("heraStand");
        shadow(x, foot - T * .04, T * .34);
        if (jealous === 2 || jealous === 3) h *= 1.12;
        if (m.k === "apple") foot = Math.max(foot, h + T * .1);
        drawFeet(im, x, foot + (jealous >= 0 ? T * .05 : 0), h, flip);
        if (m.k === "apple" && m.t >= A.ZAP - .25 && m.t < A.ZAP + .3) {
            const x0 = x + T * .42, y0 = foot - h * .86, x1 = m.g.x * T, y1 = m.g.y * T - T * .2, a = 1 - Math.abs(m.t - A.ZAP) / .3;
            ctx.save();
            ctx.lineCap = "round";
            ctx.globalAlpha = Math.max(0, a);
            for (const [w, c] of [ [ .26, "rgba(255,200,40,.6)" ], [ .1, "#fffbe0" ] ]) {
                ctx.strokeStyle = c;
                ctx.lineWidth = T * w;
                ctx.beginPath();
                ctx.moveTo(x0, y0);
                for (let k = 1; k < 5; k++) ctx.lineTo(x0 + (x1 - x0) * k / 5 + Math.sin(k * 5 + time * 40) * T * .09, y0 + (y1 - y0) * k / 5 + Math.cos(k * 7 + time * 40) * T * .09);
                ctx.lineTo(x1, y1);
                ctx.stroke();
            }
            ctx.restore();
        }
    }
    function drawGild() {
        const m = mood;
        if (!m || m.k !== "gild") return;
        const f = Math.min(front(), palaceEnd + 1) * T, out = m.t > HERA.CHARGE + HERA.WAVE ? Math.max(0, 1 - (m.t - HERA.CHARGE - HERA.WAVE) / .5) : 1, w = T * 2.2;
        ctx.fillStyle = `rgba(255,205,50,${.1 * Math.min(1, m.t / .8) * out})`;
        ctx.fillRect(0, 0, (palaceEnd + 1) * T, H * T);
        if (m.t < HERA.CHARGE) return;
        ctx.fillStyle = `rgba(255,205,50,${.22 * out})`;
        ctx.fillRect(0, 0, f, H * T);
        const g = ctx.createLinearGradient(f - w, 0, f, 0);
        g.addColorStop(0, "rgba(255,215,70,0)");
        g.addColorStop(.8, "rgba(255,226,110,.8)");
        g.addColorStop(1, "rgba(255,252,225,.95)");
        ctx.globalAlpha = out;
        ctx.fillStyle = g;
        ctx.fillRect(Math.max(0, f - w), 0, Math.min(w, f), H * T);
        ctx.fillStyle = "#fffbe0";
        for (let k = 0; k < 12; k++) {
            const yy = (k * .37 + time * .6) % 1 * H * T, xx = f - k * .61 % 1 * w * 1.4;
            if (xx > 0) {
                ctx.beginPath();
                ctx.arc(xx, yy, T * (.04 + k % 3 * .02), 0, 7);
                ctx.fill();
            }
        }
        ctx.globalAlpha = 1;
    }
    function drawCut() {
        const c = cutin;
        if (!c) return;
        const a = smooth(c.t / .22) * smooth((c.life - c.t) / .25), h = Math.min(VH * .25, T * 1.75), y = c.low ? BH + VH - h : BH, im = frameOf("heraJealous", c.face), ih = h * (c.low ? 1.02 : 1.32), iw = im && im.width ? ih * im.width / im.height : ih, off = (1 - a) * -VW * .35;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.rect(0, y, VW, h * 1.4);
        ctx.clip();
        ctx.fillStyle = c.bg;
        ctx.fillRect(0, y, VW, h);
        ctx.fillStyle = c.c;
        ctx.fillRect(0, c.low ? y : y + h - 4, VW, 4);
        const fs = Math.min(h * .4, VW * .05), f2 = Math.max(13, fs * .55);
        ctx.font = `800 ${fs}px Inter, system-ui, sans-serif`;
        const tw = Math.max(ctx.measureText(c.big).width, (ctx.font = `700 ${f2}px Inter, system-ui, sans-serif`, 
        ctx.measureText(c.small).width)), x = Math.max(8, (VW - tw - iw * .8) / 2) + off;
        if (im) ctx.drawImage(im, x, y + h * .04, iw, ih);
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        const tx = x + iw * .98;
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#0b0805";
        ctx.font = `800 ${fs}px Inter, system-ui, sans-serif`;
        ctx.lineWidth = fs * .16;
        ctx.fillStyle = c.c;
        ctx.strokeText(c.big, tx, y + h * .37);
        ctx.fillText(c.big, tx, y + h * .37);
        ctx.font = `700 ${f2}px Inter, system-ui, sans-serif`;
        ctx.fillStyle = "#fff";
        ctx.fillText(c.small, tx, y + h * .74);
        ctx.restore();
    }
    function drawBird() {
        const b = bird;
        if (!b) return;
        const x = b.x * T, foot = (b.y + .5) * T, P = ASSETS.tall, up = foot - T * P.perchTop, c = b.blink % 4.2;
        const f = b.scream > 0 ? 0 : b.warn > 0 ? Math.floor(b.warn * 8) % 2 : c < 2.6 ? 0 : c < 2.85 ? 1 : c < 3.7 ? 2 : c < 3.95 ? 1 : 0;
        if (b.scream > 0) {
            const R = BIRD.REACH * T;
            ctx.save();
            ctx.lineWidth = T * .07;
            for (let n = 0; n < 3; n++) {
                const p = ((BIRD.SECS - b.scream) * 1.8 + n / 3) % 1;
                ctx.globalAlpha = (1 - p) * .9;
                ctx.strokeStyle = n % 2 ? "#1f5fa8" : "#fbf6e6";
                ctx.beginPath();
                ctx.arc(x, up - T * .5, p * R, 0, 7);
                ctx.stroke();
            }
            ctx.restore();
        }
        shadow(x, foot - T * .05, T * .34);
        drawFeet(art(ASSETS.walls.perch), x, foot, T * P.perch, false);
        const j = b.warn > 0 || b.scream > 0 ? Math.sin(time * 55) * T * .03 : 0;
        drawFeet(frameOf("birdFan", f), x + j, up, T * P.bird * (b.scream > 0 ? 1.14 : b.warn > 0 ? 1 + .1 * (1 - b.warn / BIRD.WARN) : 1), false);
        if (b.warn > 0) {
            ctx.save();
            ctx.font = `800 ${T * .5}px Inter, system-ui, sans-serif`;
            ctx.textAlign = "center";
            ctx.lineWidth = T * .1;
            ctx.lineJoin = "round";
            ctx.strokeStyle = "#0b0805";
            ctx.fillStyle = "#ffd34a";
            ctx.strokeText("!", x + T * .62, up - T * .8);
            ctx.fillText("!", x + T * .62, up - T * .8);
            ctx.restore();
        }
        if (b.scream > 0 && window.GNG_PLAYER === false) standIn(x, foot + T * .22);
    }
    function draw() {
        ctx.fillStyle = "#1c2a4a";
        ctx.fillRect(0, 0, VW, BH + VH);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, BH, VW, VH);
        ctx.clip();
        ctx.translate(VW / 2, BH + VH / 2);
        ctx.scale(cam.z, cam.z);
        ctx.translate(-cam.x, -cam.y);
        if (shake > 0) ctx.translate((Math.random() - .5) * T * .2, (Math.random() - .5) * T * .2);
        drawTiles();
        const things = goats.map(g => ({
            y: g.y + (g.st === "statue" || g.st === "dazed" ? .3 : 0),
            d: () => drawGoat(g)
        }));
        things.push({
            y: hero.y + .01,
            d: drawHero
        });
        if (hera) things.push({
            y: hera.y + (mood.k === "apple" ? 1 : 0),
            d: drawHera
        });
        if (bird) things.push({
            y: bird.y + .4,
            d: drawBird
        });
        if (throne) things.push({
            y: throne.y + 1.45,
            d: () => drawFit(art(ASSETS.walls.throne), (throne.x - .04) * T, (throne.y - .1) * T, T * 2.1, T * 2.1)
        });
        if (spring) things.push({
            y: spring.y + 1.45,
            d: () => {
                drawFit(art(ASSETS.walls.spring), spring.x * T, spring.y * T, T * 2, T * 2);
                if (!jug) drawFit(art(ASSETS.items.jugFull), (spring.x + 1.52) * T, (spring.y + 1.38) * T, T * .7, T * .7);
            }
        });
        for (const [i, v] of vases) if (!v.broken) {
            const x = i % W, y = i / W | 0;
            things.push({
                y: y + .42,
                d: () => drawVase(x, y, v)
            });
        }
        for (let i = 0; i < W * H; i++) if (look[i] === "column" || look[i] === "flame") {
            const x = i % W, y = i / W | 0;
            things.push({
                y: y + .41,
                d: () => {
                    shadow((x + .5) * T, (y + .94) * T, T * .42);
                    piece(look[i], x, y);
                    if (look[i] === "flame") flames(x, y, ASSETS.flame.column, i);
                }
            });
        }
        things.sort((a, b) => a.y - b.y).forEach(t => t.d());
        if (flameK > .05 && mood.k !== "gild") {
            ctx.fillStyle = `rgba(150,255,60,${.07 * flameK})`;
            ctx.fillRect(0, 0, (palaceEnd + 1) * T, H * T);
        }
        drawGild();
        ctx.font = `600 ${Math.max(11, T * .34)}px Inter, system-ui, sans-serif`;
        ctx.textAlign = "center";
        for (const f of puffs) {
            ctx.globalAlpha = Math.max(0, Math.min(1, f.life / .8));
            ctx.fillStyle = f.c || "#fbf6e6";
            ctx.strokeStyle = "#0b0805";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(f.x * T, f.y * T, T * (f.c ? .1 : .14) * (1.6 - f.life), 0, 7);
            ctx.fill();
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
        for (const p of popups) {
            ctx.globalAlpha = Math.min(1, p.life);
            if (p.big) {
                ctx.save();
                ctx.font = `800 ${T * .6}px Inter, system-ui, sans-serif`;
                ctx.lineWidth = T * .1;
                ctx.lineJoin = "round";
                ctx.strokeStyle = "#0b0805";
                ctx.fillStyle = "#ffd34a";
                const yy = Math.max(cam.y - VH / 2 / cam.z + T * .62, (p.y - 1.1 - (1.4 - p.life) * .3) * T);
                ctx.strokeText(p.t, p.x * T, yy);
                ctx.fillText(p.t, p.x * T, yy);
                ctx.restore();
                continue;
            }
            const yy = Math.max(cam.y - VH / 2 / cam.z + T * .4, (p.y - .9 - (1.2 - p.life) * .5) * T), tw = ctx.measureText(p.t).width + T * .3, th = T * .42;
            ctx.fillStyle = "rgba(251,246,230,.92)";
            ctx.strokeStyle = "#0b0805";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(p.x * T - tw / 2, yy - th * .72, tw, th, th / 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#1d1b18";
            ctx.textBaseline = "alphabetic";
            ctx.fillText(p.t, p.x * T, yy);
        }
        ctx.globalAlpha = 1;
        ctx.textAlign = "start";
        if (TR) TR.drawOver(ctx, T);
        ctx.restore();
        ctx.save();
        drawGuide();
        drawBar();
        if (state === "open" && opn) drawTitle();
        if (state === "end" && fin) drawEnd();
        if (cutin && state === "play") drawCut(); else drawTalk();
        if (state === "open" && opn) drawSkip();
        drawStick();
        ctx.restore();
    }
    let prev = performance.now();
    function frame(now) {
        const dt = window.levelPaused ? 0 : Math.min(.05, (now - prev) / 1e3);
        prev = now;
        if (stop) {
            if (dt) stepStop(dt);
            time += dt;
        } else if (state === "play") {
            if (dt) {
                step(dt);
                if (state === "play") {
                    if (!gateShut) checkStop();
                    if (!stop && !cutin) stepTalk(dt);
                }
            }
        } else {
            time += dt;
            if (state === "open" && opn && dt) stepOpen(dt); else if (state === "end" && fin && dt) {
                stepEnd(dt);
                if (bird) bird.blink += dt;
            }
        }
        aimCamera(state === "open" || state === "end" ? 1 : Math.min(1, dt * 8));
        stepGate(dt);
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
    steerNote();
    requestAnimationFrame(frame);
    const lineText = ln => {
        if (!ln) return null;
        let n = 0;
        while (n < ln.times.length && ln.t >= ln.times[n]) n++;
        let k = 0;
        return ln.rows.map(r => r.filter(() => k++ < n).join(" ")).filter(Boolean).join(" / ");
    };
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
        get T() {
            return T;
        },
        get BH() {
            return BH;
        },
        get VW() {
            return VW;
        },
        get VH() {
            return VH;
        },
        get cam() {
            return cam;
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
        get hera() {
            return hera;
        },
        get mood() {
            return mood;
        },
        get flame() {
            return flameK;
        },
        get bird() {
            return bird;
        },
        get vases() {
            return vases;
        },
        get apples() {
            return apples;
        },
        get rubble() {
            return rubble;
        },
        get spring() {
            return spring;
        },
        get springSide() {
            return springSide;
        },
        get water() {
            return water;
        },
        set water(v) {
            water = v === true ? WATER.FILL : +v;
            jug = !!v;
        },
        get mad() {
            return mad;
        },
        set mad(v) {
            mad = v;
        },
        get cutin() {
            return cutin;
        },
        get front() {
            return front();
        },
        get palaceEnd() {
            return palaceEnd;
        },
        get golds() {
            return golds;
        },
        HERA: HERA,
        BIRD: BIRD,
        WATER: WATER,
        BOLT: BOLT,
        get pauseShown() {
            return stopShown;
        },
        get stop() {
            return stop ? {
                t: stop.t,
                ready: stopReady(),
                first: lineText(stop.first),
                rule: stop.t >= stop.ruleAt ? lineText(stop.rule) : null
            } : null;
        },
        get clock() {
            return levelT;
        },
        set clock(v) {
            levelT = v;
        },
        get seen() {
            return [ ...heard ];
        },
        get usedShrines() {
            return [ ...usedShrines ];
        },
        get treats() {
            return TR;
        },
        get goal() {
            return goal;
        },
        homeCount: homeCount,
        shortBy: () => 0,
        canStop: () => false,
        inPen: o => inPen(o),
        dist: dist,
        get bar() {
            return BH;
        },
        updateHud: updateHud,
        endHop() {
            hopT = null;
        },
        get puffs() {
            return puffs;
        },
        get popups() {
            return popups;
        },
        bolt: bolt,
        toGold: toGold,
        startRage: startRage,
        get line() {
            return talk ? {
                id: talk.id,
                who: talk.who,
                shown: lineText(talk),
                full: talk.rows.map(r => r.join(" ")).join(" / ")
            } : null;
        },
        get guide() {
            return guide && state === "play" ? {
                stage: guide.stage,
                show: !!guide.show,
                face: guide.face
            } : null;
        },
        get fate() {
            return endFate();
        },
        get openT() {
            return opn ? opn.t : null;
        },
        get openBeat() {
            return opn ? beat().id : null;
        },
        get skipBtn() {
            return opn && opn.btn;
        },
        get ending() {
            return fin && state === "end" ? {
                t: fin.t,
                ready: fin.t >= fin.ready,
                btn: fin.btn,
                all: fin.all,
                words: fin.words,
                bottom: BH + VH
            } : null;
        },
        get stick() {
            return stick ? {
                x: stick.x,
                y: stick.y,
                r: stickR()
            } : null;
        },
        get steer() {
            return steerMode();
        },
        input: input,
        skip: () => skipOpen(),
        tap: () => GNG.tap(),
        speak: speak,
        step: step,
        go: go,
        start: start
    };
}