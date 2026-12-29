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
        tiltDead: 3,
        stickDead: .12,
        stickRun: .9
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
    for (const o of window.SIRENS || []) if (o.swap) for (const k in ASSETS.sprites) if (/^siren/.test(k)) ASSETS.sprites[k].frames.map(o.swap).forEach(load);
    const SPEECH = window.SPEECH || {
        voices: {},
        lines: {}
    };
    for (const v of Object.values(SPEECH.voices)) for (const f of Object.values(v.faces || {})) load(f[0]);
    const SHEP_FACE = [ "art/clean/shep-front.png", .25, 0, .5, .5 ];
    Object.values(WALLS).forEach(load);
    if (window.TREATS) {
        load(TREATS.art);
        for (const p of Object.values(TREATS.powers)) load(p.art);
    }
    let TR = null;
    const POM_ART = "art/treats/pomegranate.png", BONES = {
        stand: "art/bones/skeleton-stand.png",
        walk: [ "art/bones/skeleton-walk-1.png", "art/bones/skeleton-walk-2.png" ]
    };
    [ ...PENS.files, POM_ART, BONES.stand, ...BONES.walk ].forEach(load);
    const tileHash = (x, y) => (x * 73856093 ^ y * 19349663) >>> 0;
    const art = src => {
        const im = IMG[src];
        return im && im.ok ? im : null;
    };
    const sprite = (k, t = 0, swap) => {
        const a = ASSETS.sprites[k], f = a.frames.length > 1 ? Math.floor(t * (a.fps || 6)) % a.frames.length : 0;
        return art(swap ? swap(a.frames[f]) : a.frames[f]);
    };
    let level = 1, L, grid, W, H, T = 40, hero, goats, siren, sirens = [], trail, flock, state = "ready";
    let levelT = 0, per = null, perHome = new Set, puffs = [], season, seasonT, flipFx = 0, shake = 0, time = 0, popups = [], lastCause = "", heroTile = -1;
    let poms = [], myth = null, goal = 0, visit = null;
    let petals = [];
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
    let penBox = null;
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
    function penToHer() {
        if (!per) return true;
        const to = per.sy * W + per.sx, seen = new Set, q = [];
        for (let i = 0; i < W * H; i++) if (grid[i] === "pen") {
            seen.add(i);
            q.push(i);
        }
        while (q.length) {
            const c = q.pop();
            if (c === to) return true;
            for (const d of [ 1, -1, W, -W ]) {
                const n = c + d;
                if (!seen.has(n) && !goatBlocks(grid[n]) && grid[n] !== "shrine" && !nearPom(n)) {
                    seen.add(n);
                    q.push(n);
                }
            }
        }
        return false;
    }
    const nearPom = i => poms.some(p => i === p.i || i === p.i + 1 || i === p.i - 1 || i === p.i + W || i === p.i - W);
    let PUSHW = null;
    const PUSH_PLAIN = "#.I@gmqsXTBp";
    function makePush() {
        const keyStatic = [];
        L.map.forEach((row, y) => [ ...row ].forEach((c, x) => {
            if (!PUSH_PLAIN.includes(c)) keyStatic.push(y * W + x);
        }));
        const live = () => goats.filter(g => g.st !== "dead" && g.st !== "saved" && g.st !== "bones");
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
            goatPass: i => !goatBlocks(grid[i]) && !nearPom(i),
            maybeOpen: i => pushMaybeOpen(i),
            dynGroup: i => pushMaybeOpen(i) ? pushFieldGroup(i) || grid[i] : null,
            floorOK: i => pushFloorOK(i),
            goatTiles: () => live().map(g => idx(g.x, g.y)),
            homes: () => {
                const o = [];
                for (let i = 0; i < W * H; i++) if (grid[i] === "pen" || grid[i] === "shrine") o.push(i);
                return o;
            },
            icy: () => season === "winter",
            ice: () => speak("ice", null),
            bump: true,
            link: () => penToHer(),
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
            canClear: (t, dx, dy) => onTile(t).every(g => g) && (!onTile(t).length || !!backOff(t, dx, dy)) && !pushBodies().some(o => idx(o.x, o.y) === t),
            clear: (t, dx, dy) => {
                const b = backOff(t, dx, dy);
                for (const g of onTile(t)) g.shove = {
                    x: b.x + (Math.random() - .5) * .3,
                    y: b.y + (Math.random() - .5) * .2,
                    t: 0
                };
            },
            allow: (a, b) => {
                const was = penToHer(), g0 = grid[a], g1 = grid[b];
                grid[a] = "floor";
                grid[b] = "wall";
                const ok = !was || penToHer();
                grid[a] = g0;
                grid[b] = g1;
                return ok;
            },
            keys: () => TR ? [ ...keyStatic, ...TR.keys(), ...poms.map(p => p.i) ] : keyStatic,
            say: say,
            pop: pop,
            moved: (a, b) => pushMoved(a, b)
        });
        L.map.forEach((row, y) => [ ...row ].forEach((c, x) => {
            if (c === "I") PUSHW.add(y * W + x, "floor");
        }));
    }
    let hopT = null;
    const onTile = t => goats.filter(g => ![ "dead", "saved", "bones" ].includes(g.st) && Math.abs(g.x - (t % W + .5)) < .5 + TUNE.goatR && Math.abs(g.y - ((t / W | 0) + .5)) < .5 + TUNE.goatR);
    const backOff = (t, dx, dy) => {
        for (const d of [ -dy * W - dx, dx ? W : 1, dx ? -W : -1 ]) {
            const n = t + d;
            if (!goatBlocks(grid[n]) && grid[n] !== "shrine" && !nearPom(n)) return {
                x: n % W + .5,
                y: (n / W | 0) + .5
            };
        }
        return null;
    };
    const pushBodies = () => [ per && !per.gone && per ].filter(o => o && o.x != null).map(o => ({
        x: o.x,
        y: o.y,
        r: .32
    }));
    const pushMaybeOpen = i => grid[i] === "pond";
    const pushFloorOK = i => [ "floor", "mud" ].includes(grid[i]);
    const pushFieldGroup = i => null;
    const pushMoved = (a, b) => {
        if (TR) {
            if (TR.hidden.has(a)) shake = .12;
            TR.moved(a);
        }
        const bx = b % W, by = b / W | 0, on = [ bx - a % W, by - (a / W | 0) ];
        for (const siren of sirens) {
            if (idx(siren.x, siren.y) !== b && siren.ty * W + siren.tx !== b) continue;
            for (const [dx, dy] of [ on, [ on[1], on[0] ], [ -on[1], -on[0] ], [ -on[0], -on[1] ] ]) if (sirenWalks(tileAt(bx + dx, by + dy)) || by * W + bx + dy * W + dx === a) {
                siren.eatT = 0;
                siren.px = bx;
                siren.py = by;
                siren.tx = bx + dx;
                siren.ty = by + dy;
                break;
            }
        }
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
        puffs = [];
        petals = [];
        siren = null;
        sirens = [];
        per = null;
        bloom = new Float32Array(W * H);
        bloomAll = null;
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
                stuck: 0,
                id: goats.length
            });
            if (c === "M") sirens.push({
                x: x + .5,
                y: y + .5,
                mode: "sing",
                eatT: 0,
                tx: x,
                ty: y,
                px: -1,
                py: -1,
                met: false
            });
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
            gotPower: id => speak(id, null)
        }) : null;
        if (TR && TR.sniff) {
            const g = goats.find(g => idx(g.x, g.y) === TR.sniff.goatAt);
            if (g) {
                g.sniffs = true;
                g.x += TR.sniff.push[0] * .16;
                g.y += TR.sniff.push[1] * .16;
                g.face = TR.sniff.push[0] || 1;
            }
        }
        poms = (L.poms || []).map(([x, y]) => ({
            x: x + .5,
            y: y + .5,
            i: y * W + x
        }));
        firstPom();
        myth = null;
        pomAt = -99;
        pomOn = false;
        goal = goats.length;
        visit = null;
        guide = null;
        hopT = null;
        fence = {
            on: false,
            told: false,
            at: -99,
            said: -99
        };
        penBox = box("P");
        makePush();
        season = "summer";
        seasonT = L.summer;
        levelT = L.time;
        flipFx = 0;
        heroTile = -1;
        usedShrines = new Set;
        document.body.classList.remove("winter");
        sirens.sort((a, b) => a.x - b.x).forEach((s, n) => {
            s.n = n;
            s.look = SIRENS[n % SIRENS.length];
            s.home = sirenHome(s, [].concat(L.siren.range)[n] || 4);
            pickSirenStep(s);
        });
        siren = sirens[0] || null;
        spellOn = null;
        if (per) {
            perHome = homeAround(per, L.persephone.range);
            per.spawnT = L.persephone.every;
            pickPerStep();
        }
        mapSirens();
        $("levelName").textContent = `${L.name} · ${L.difficulty}`;
        resize();
        updateHud();
    }
    const tileAt = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? "wall" : grid[(y | 0) * W + (x | 0)];
    const idx = (x, y) => (y | 0) * W + (x | 0);
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const safeTile = t => t === "pen" || t === "shrine";
    let spellOn = null;
    const spelled = o => !!(TR && TR.on("narcissus") && (!o || o === spellOn));
    const SIRENS = window.SIRENS || [ {} ];
    const ringOf = (o, more = 0) => sirens.find(s => !spelled(s) && dist(o, s) < L.siren.radius + more) || null;
    const nearSiren = o => sirens.reduce((a, s) => !a || dist(o, s) < dist(o, a) ? s : a, null);
    const heroInSong = () => ringOf(hero);
    const kindOf = t => t === "mud" ? season === "summer" ? "mud" : "ice" : t === "pond" ? season === "summer" ? "pond" : "frozen-pond" : t;
    const groundPace = o => TERRAIN.pace(kindOf(tileAt(o.x, o.y)), o === hero ? "hero" : "herd");
    function canHear(a, b) {
        const n = Math.ceil(dist(a, b) / .2);
        for (let i = 1; i < n; i++) if (tileAt(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n) === "wall") return false;
        return true;
    }
    function mapSiren(siren) {
        const far = siren.far = new Array(W * H).fill(1e9), q = [ idx(siren.x, siren.y) ];
        far[q[0]] = 0;
        for (let k = 0; k < q.length; k++) {
            const c = q[k], cx = c % W, cy = c / W | 0;
            for (const [dx, dy] of [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ]) {
                const nx = cx + dx, ny = cy + dy, n = ny * W + nx;
                if (nx < 0 || ny < 0 || nx >= W || ny >= H || goatBlocks(grid[n]) || far[n] <= far[c] + 1) continue;
                far[n] = far[c] + 1;
                q.push(n);
            }
        }
    }
    const mapSirens = () => sirens.forEach(mapSiren);
    const sirenHome = (s, range) => homeAround(s, range);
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
            if (d[c] >= lo && sirenWalks(grid[c]) && sirens.every(s => Math.hypot(cx + .5 - s.x, cy + .5 - s.y) > L.siren.radius + 1)) {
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
    function pickSirenStep(siren) {
        const cx = siren.tx, cy = siren.ty, opts = [];
        for (const [dx, dy] of [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ]) {
            const nx = cx + dx, ny = cy + dy;
            if (sirenWalks(tileAt(nx, ny)) && siren.home.has(ny * W + nx) && !(nx === siren.px && ny === siren.py)) opts.push([ nx, ny ]);
        }
        const pick = opts.length ? opts[Math.random() * opts.length | 0] : [ siren.px, siren.py ];
        siren.px = cx;
        siren.py = cy;
        siren.tx = pick[0];
        siren.ty = pick[1];
    }
    function lureTarget(g) {
        const siren = g.lure, sirenDist = siren.far;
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
        if (state !== "play" && "123".includes(k)) go(+k - 1);
        if (k === "r" && state === "play") start();
        if (k === "f" && canStop()) gateShut = .001;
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
        if (myth) {
            tapLine();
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
        if (!AC || AC.state !== "running" || !kind) return;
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
            face: faceOf(v, L0, at),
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
    const faceOf = (v, L0, at) => {
        const f = v.faces && (v.faces[L0.face] || Object.values(v.faces)[0]), k = at && at.look && at.look.swap;
        return f && k ? [ k(f[0]), ...f.slice(1) ] : f;
    };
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
    let stop = null, stopShown = 0;
    let pomAt = -99, pomOn = false;
    function checkStop() {
        const onPom = poms.some(p => dist(p, hero) < .8);
        if (onPom && !pomOn && !myth && time - pomAt > 20) {
            pomAt = time;
            heard.add("warn");
            const s = makeLine("pom", null);
            if (s) {
                if (talk && talk.id === "fence" && talk.t < talk.done) {
                    const f = makeLine("fence", null);
                    f.waited = 0;
                    talkQ.unshift(f);
                }
                talk = s;
            }
        }
        pomOn = onPom;
        if (TR && TR.sniff && !TR.sniff.done && heard.has("goal") && !heard.has("wall") && !doomOn() && !(guide && (guide.owe || guide.say.length || shortBy() > guide.short0)) && (!talk || talk.id === "goal" && talk.t > talk.done + .4)) {
            const g = goats.find(g => g.sniffs && g.st === "idle");
            if (g && dist(g, hero) < 7) speakNow("wall", g);
        }
        if (per && !per.gone && !talk && heard.has("goal") && !heard.has("warn") && !doomOn() && poms.some(p => dist(p, hero) < 5)) speak("warn", per);
        if (myth || heard.has("snacks") || !sirens.length || spelled() || per && per.scene) return;
        const siren = nearSiren(hero), R = L.siren.radius;
        if (!heard.has("hungry") && dist(siren, hero) < 8) speak("hungry", siren);
        const meet = dist(siren, hero) < R + 2 && canHear(hero, siren) ? siren : sirens.find(s => goats.some(g => g.st === "follow" && dist(g, s) < R + 1));
        if (!meet) return;
        heard.add("snacks");
        heard.add("rule");
        stopShown++;
        if (HEADLESS) return;
        talk = null;
        talkQ = [];
        stop = {
            t: 0,
            siren: makeLine("snacks", meet),
            rule: makeLine("rule", null),
            ruleAt: 0
        };
        stop.ruleAt = stop.siren.done + .6;
    }
    function stepStop(dt) {
        const s = stop;
        s.t += dt;
        for (const [ln, t0] of [ [ s.siren, 0 ], [ s.rule, s.ruleAt ] ]) {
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
            stop.siren.sounded = stop.siren.times.length;
            stop.rule.sounded = stop.rule.times.length;
            stop.goT = stop.t;
            return true;
        }
        if (stop.goT != null && stop.t - stop.goT < .3) return true;
        stop = null;
        zeroTilt();
        return true;
    }
    let fence = {
        on: false,
        told: false,
        at: -99,
        said: -99
    };
    function sayFence() {
        const s = makeLine("fence", null);
        if (!s) return;
        fence.told = true;
        fence.said = time;
        heard.add("fence");
        if (talk && talk.who === "storyteller" && talk.id !== "goal" && talk.t < talk.done) talkQ.unshift(s); else talk = s;
    }
    function start(withIntro) {
        loadLevel(level);
        overlay.hidden = true;
        $("ovGoal").hidden = false;
        $("nextGod").hidden = true;
        stop = null;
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
        state = "play";
        layout();
        zeroTilt();
        speak("goal", null);
    }
    const HEADLESS = typeof process === "object" && !!(process && process.versions && process.versions.node);
    const smooth = k => {
        k = Math.max(0, Math.min(1, k));
        return k * k * (3 - 2 * k);
    };
    const SHOCK = {
        stand: 1,
        each: .13,
        lie: 1.9
    };
    let opn = null, told = false;
    function beginOpen() {
        state = "open";
        let t = 0;
        const beats = INTRO.beats.map(b => {
            const ln = makeLine(b.line, null), n = ln ? ln.times.length : 0, need = (b.wait || 0) + (ln ? ln.done : 0) + .95 + n * .065, cue = b.act === "snow" ? (b.wait || 0) + (ln ? ln.times[Math.max(0, ln.rows.flat().findIndex(w => w.startsWith(b.cue)))] : 0) : b.after || 0, secs = Math.max(b.secs || 0, need, b.act === "snow" ? cue + SHOCK.stand + goats.length * SHOCK.each + SHOCK.lie : 0), o = {
                ...b,
                t0: t,
                t1: t + secs,
                cue: t + cue
            };
            t += secs;
            return o;
        });
        const at = id => beats.find(b => b.act === id) || beats[beats.length - 1], smell = at("smell"), bang = at("bang");
        opn = {
            beats: beats,
            len: t,
            i: -1,
            t: told ? (beats.find(b => b.id === INTRO.replay) || beats[0]).t0 : 0,
            on: 0,
            gate: 0,
            food: null,
            enter: false,
            hold: 0,
            press: null,
            btn: null,
            scent: [ smell.t0 - .3, bang.t0 ],
            push: [ smell.t0 + 1, bang.t0 - .1 ],
            bang: bang.t0,
            bolt: [ bang.t0 + .3, bang.t1 - .1 ],
            faintFor: 1.6
        };
        const gx = penBox.x + penBox.w, n = goats.length;
        goats.forEach((g, i) => {
            g.home = {
                x: g.x,
                y: g.y
            };
            g.sniffs = false;
            g.x = penBox.x + .35 + i % 4 * .43;
            g.y = penBox.y + .5 + (i / 4 | 0) * .5;
            g.face = 1;
            g.rest = {
                x: g.x,
                y: g.y
            };
            g.press = {
                x: gx + .12 - i % 4 * .2,
                y: PENS.gateAt(penBox).y + .36 + (i / 4 | 0) * .2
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
            g.bolt = {
                pts: pts,
                cum: cum,
                len: len,
                t0: opn.bolt[0] + i * Math.min(.14, 1.2 / n),
                t1: opn.bolt[1]
            };
            g.st = "penned";
        });
        const first = goats.slice().sort((a, b) => b.press.x - a.press.x)[0];
        if (first) {
            first.bang = true;
            first.bolt.t0 = opn.bang + opn.faintFor;
            first.bolt.t1 = Math.max(first.bolt.t1, first.bolt.t0 + 2.4);
        }
        const near = TR ? [ ...TR.items ].filter(([, it]) => it.kind === "treat").map(([i]) => ({
            x: i % W + .5,
            y: (i / W | 0) + .5
        })).sort((a, b) => a.x - b.x)[0] : null;
        opn.food = near || (per ? {
            x: per.x,
            y: per.y
        } : null);
        opn.up = (beats.find(b => b.act === "back") || beats[0]).cue;
        stepBeat(0);
        Object.assign(cam, openView());
    }
    const BLOOM = {
        more: .5,
        on: .4,
        off: .9,
        speed: 9,
        keep: 4
    };
    let bloom = new Float32Array(0), bloomAll = null;
    const bloomK = i => season === "summer" ? bloom[i] || 0 : 0;
    function stepBloom(dt) {
        if (bloom.length !== W * H) bloom = new Float32Array(W * H);
        if (season !== "summer" || !per) {
            bloom.fill(0);
            bloomAll = null;
            return;
        }
        if (bloomAll && (bloomAll.t += dt) > Math.hypot(W, H) / BLOOM.speed + BLOOM.keep) bloomAll = null;
        const r = L.persephone.radius + BLOOM.more, up = dt / BLOOM.on, down = dt / BLOOM.off;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const i = y * W + x;
            let on = !per.gone && Math.hypot(x + .5 - per.x, y + .5 - per.y) <= r;
            if (!on && bloomAll) {
                const t = bloomAll.t - Math.hypot(x + .5 - bloomAll.x, y + .5 - bloomAll.y) / BLOOM.speed;
                on = t >= 0 && t < BLOOM.keep;
            }
            bloom[i] = on ? Math.min(1, bloom[i] + up) : Math.max(0, bloom[i] - down);
        }
    }
    const popUp = k => k >= 1 ? 1 : 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
    let flowerPics = null, flowerT = 0;
    function flowerPic(c) {
        if (!flowerPics || flowerT !== T) {
            flowerT = T;
            flowerPics = [ "#ff7aa8", "#ffffff", "#b98cf0" ].map(col => {
                const s = Math.ceil(T * .34 * 2), cv2 = document.createElement("canvas");
                cv2.width = cv2.height = s;
                const g = cv2.getContext("2d"), r = s / 2;
                g.fillStyle = col;
                g.strokeStyle = "#0b0805";
                g.lineWidth = Math.max(1.5, s * .05);
                for (let k = 0; k < 5; k++) {
                    g.beginPath();
                    g.arc(r + Math.cos(k * 1.257 - 1.57) * r * .46, r + Math.sin(k * 1.257 - 1.57) * r * .46, r * .36, 0, 7);
                    g.stroke();
                    g.fill();
                }
                g.fillStyle = "#f2c230";
                g.beginPath();
                g.arc(r, r, r * .27, 0, 7);
                g.fill();
                g.stroke();
                return cv2;
            });
        }
        return flowerPics[c];
    }
    function drawBloom() {
        if (season !== "summer") return;
        const im = art(ASSETS.summer.hedgeBloom), hw = VW / 2 / cam.z + T, hh = VH / 2 / cam.z + T;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const px = x * T, py = y * T;
            if (px + T < cam.x - hw || px > cam.x + hw || py + T < cam.y - hh || py > cam.y + hh) continue;
            const i = y * W + x, k = bloomK(i);
            if (k <= 0) continue;
            const t = grid[i], h = tileHash(x, y);
            if (t === "wall" && !PUSHW.has(i)) {
                if (PENS.onRing(penBox, x, y) || L.map[y][x] === "X") continue;
                const s = .8 + .2 * popUp(k);
                ctx.globalAlpha = Math.min(1, k * 1.4);
                drawFit(im, px + T / 2 - T * .54 * s, py + T * .5 - T * .52 * s, T * 1.08 * s, T * 1.04 * s);
                ctx.globalAlpha = 1;
            } else if (t === "floor" && !PUSHW.has(i) && !(TR && TR.items.has(i) && !TR.hidden.has(i)) && !(!opn && poms.some(p => p.i === i))) for (let n = 0; n < 3; n++) {
                const q = h >>> n * 5 & 1023, k2 = Math.min(1, Math.max(0, k * 1.6 - n * .3));
                if (k2 <= 0) continue;
                const s = T * (.2 + q % 4 * .025) * popUp(k2);
                ctx.drawImage(flowerPic((q + n) % 3), px + T * (.17 + .33 * n + q % 7 * .018) - s / 2, py + T * (.2 + (q >> 3) % 9 * .075) - s / 2, s, s);
            }
        }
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
            if (b.act === "snow") {
                if (per) {
                    per.scene = null;
                    per.gone = true;
                }
                opn.snow = b.cue;
            }
            if (b.act === "taken" && per) {
                per.poseT = 0;
                per.scene = {
                    k: "leave",
                    t: 0,
                    hold: Math.max(.5, (b.t1 - b.t0 - 1.1) / 2)
                };
            }
        }
        if (beat().act === "back" && !opn.back && opn.t >= opn.up) {
            opn.back = true;
            if (per) {
                introSeason("summer");
                bloomAll = {
                    x: per.x,
                    y: per.y,
                    t: -.35
                };
                per.gone = false;
                per.scene = {
                    k: "back",
                    t: 0
                };
            }
        }
        const b = beat();
        if (!opn.said && opn.t >= b.t0 + (b.wait || 0)) {
            opn.said = true;
            const s = SPEECH.lines[b.line];
            speakNow(b.line, s && s.who === "goat" ? goats[0] : s && s.who === "persephone" ? per : null, b.t1 - opn.t - .25);
        }
    }
    function strollOn() {
        const cx = per.tx, cy = per.ty, run = (dx, dy) => {
            let n = 0;
            while (n < 12 && sirenWalks(tileAt(cx + dx * (n + 1), cy + dy * (n + 1)))) n++;
            return n;
        };
        const ahead = [ cx - per.px, cy - per.py ];
        let best = per.px >= 0 && Math.abs(ahead[0]) + Math.abs(ahead[1]) === 1 && run(...ahead) ? ahead : null, n = 0;
        if (!best) for (const d of [ [ -1, 0 ], [ 1, 0 ], [ 0, 1 ], [ 0, -1 ] ]) {
            const r = run(...d);
            if (r > n && !(cx + d[0] === per.px && cy + d[1] === per.py)) {
                n = r;
                best = d;
            }
        }
        if (!best) best = [ per.px - cx, per.py - cy ];
        per.px = cx;
        per.py = cy;
        per.tx = cx + best[0];
        per.ty = cy + best[1];
    }
    function introSeason(s) {
        if (season === s) return;
        season = s;
        flipFx = 1.4;
        if (s === "winter") for (const p of petals) p.life = Math.min(p.life, .5);
        document.body.classList.toggle("winter", s === "winter");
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
        flipFx = Math.max(0, flipFx - dt);
        opn.on += dt;
        opn.hold = opn.enter && opn.on > .7 ? opn.hold + dt / .8 : 0;
        if (opn.hold >= 1) {
            skipOpen();
            return;
        }
        const t0 = opn.t;
        opn.t += dt;
        const t = opn.t;
        if (t >= opn.len) {
            endOpen();
            return;
        }
        stepBeat(dt);
        if (per) {
            const act = beat().act;
            if (act === "stroll" || act === "grow" || beat().see === "map") {
                const gx = per.tx + .5, gy = per.ty + .5, dx = gx - per.x, dy = gy - per.y, d = Math.hypot(dx, dy), mv = 1.1 * dt;
                if (d <= mv) {
                    per.x = gx;
                    per.y = gy;
                    strollOn();
                } else {
                    per.x += dx / d * mv;
                    per.y += dy / d * mv;
                }
            }
            per.poseT = Math.max(0, per.poseT - dt);
            const sc = per.scene;
            if (sc) {
                if (sc.k === "leave" && sc.t < 2) {
                    sc.t = Math.min(2, sc.t + dt / sc.hold);
                } else sc.t += dt;
                if (sc.k === "leave" && sc.t > 2.9) {
                    per.scene = null;
                    per.gone = true;
                } else if (sc.k === "back" && sc.t > 2) per.scene = null;
            }
        }
        if (opn.snow && t >= opn.snow && t < opn.up && season !== "winter") {
            introSeason("winter");
            shake = .3;
            goats.forEach(g => {
                g.shock = true;
            });
        }
        if (opn.snow && t < opn.up) goats.forEach((g, i) => {
            if (g.shock && t >= opn.snow + SHOCK.stand + i * SHOCK.each) {
                g.shock = false;
                g.st = "fainted";
                g.t = g.tMax = opn.up - t;
                if (i % 2 === 0) pop(g.x, g.y, "faint!");
            }
        });
        for (const g of goats) if (g.st === "fainted" && !(g.bang && t >= opn.bang)) {
            g.t = opn.up - t;
            if (g.t <= 0) g.st = "penned";
        }
        opn.gate = Math.max(0, Math.min(1, (t - opn.bang) / .5));
        if (t0 < opn.bang && t >= opn.bang) {
            shake = .25;
            pop(penBox.x + penBox.w, penBox.y + .6, "BANG!");
        }
        const k = (t - opn.push[0]) / (opn.push[1] - opn.push[0]), e = smooth(k);
        for (const g of goats) if (g.bolt) {
            if (g.bang && t >= opn.bang && t < g.bolt.t0) {
                if (g.st !== "fainted") {
                    g.st = "fainted";
                    g.t = opn.faintFor;
                    g.tMax = opn.faintFor;
                    pop(g.x, g.y, "faint!");
                }
                g.t = g.bolt.t0 - t;
                continue;
            }
            if (t >= g.bolt.t0) {
                g.st = "bolt";
                const p = boltAt(g, t);
                if (Math.abs(p.x - g.x) > .01) g.face = Math.sign(p.x - g.x);
                g.x = p.x;
                g.y = p.y;
            } else {
                const w = k > 0 && k < 1 ? Math.sin(t * 22 + g.rest.y * 7) * .03 : k >= 1 ? Math.sin(t * 30 + g.rest.y * 5) * .04 : 0;
                g.x = g.rest.x + (g.press.x - g.rest.x) * e + w;
                g.y = g.rest.y + (g.press.y - g.rest.y) * e;
                g.face = 1;
            }
        }
        if (talk) stepTalk(dt);
    }
    function endOpen() {
        if (state !== "open") return;
        opn = null;
        told = true;
        loadLevel(level);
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
        const b = beat(), t = opn.t, god = per || hero, pen = {
            x: penBox.x + penBox.w * .5 + .5,
            y: penBox.y + penBox.h * .5
        };
        if (b.see === "map") {
            const k = smooth((t - b.t0) / (b.t1 - b.t0)), z = .5 + (GODZ - .5) * smooth(((t - b.t0) / (b.t1 - b.t0) - .6) / .4), half = VW / 2 / z, end = godView(god).x;
            return {
                x: Math.max(half, W * T - VW / 2 / .5) * (1 - k) + end * k,
                y: H * T / 2 + (godView(god).y - H * T / 2) * smooth(((t - b.t0) / (b.t1 - b.t0) - .6) / .4),
                z: z
            };
        }
        let to = b.see === "god" ? godView(god) : b.see === "pen" ? clampView(pen) : clampView(hero), over = b.see === "god" ? .8 : 1.8;
        if (b.see === "run") {
            const e = smooth((t - b.t0) / (b.t1 - b.t0));
            return clampView({
                x: pen.x + (Math.min(god.x, pen.x + 16) - pen.x) * e,
                y: pen.y
            });
        }
        if (b.act === "snow") to = {
            x: Math.max(VW / 2 / 1.6, pen.x * T),
            y: (pen.y - .1) * T,
            z: 1.6
        };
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
        ctx.fillStyle = "#f2c230";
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
    function drawFood() {
        const f = opn.food, t = opn.t;
        if (!f || t < opn.scent[0] || t >= opn.scent[1]) return;
        ctx.save();
        ctx.strokeStyle = window.TREATS && TREATS.scent || "#e8862a";
        ctx.lineWidth = Math.max(2, T / 16);
        ctx.lineCap = "round";
        const x0 = Math.min(f.x * T, cam.x + VW / 2 / cam.z), x1 = (penBox.x + penBox.w * .5) * T;
        for (let k = 0; k < 3; k++) {
            const ph = (t * .45 + k / 3) % 1, y0 = (penBox.y + .3 + k * .3) * T;
            ctx.globalAlpha = Math.sin(ph * Math.PI) * .8;
            ctx.beginPath();
            for (let j = 0; j <= 14; j++) {
                const u = j / 14, x = x0 + (x1 - x0) * Math.min(1, ph * 1.3) * u, y = y0 + Math.sin(u * 11 + t * 4 + k) * T * .12;
                j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
            }
            ctx.stroke();
        }
        ctx.restore();
    }
    let gateShut = 0;
    let gateK = 0;
    function stepGate(dt) {
        if (!penBox) return;
        if (state === "end" && fin) {
            gateK += Math.max(-dt * 4, Math.min(dt * 4, (fin.out && !(fin.fate && fin.fate.out) ? 0 : 1) - gateK));
            return;
        }
        if (state === "open" && opn) {
            gateK = opn.gate;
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
        x: Math.max(penBox.x * T - T + VW / 2 / ENDZ, (penBox.x + penBox.w / 2) * T - VW * .02),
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
            out: by(g => ![ "saved", "dead", "bones" ].includes(g.st)),
            siren: by(g => g.st === "dead" && g.by === "siren"),
            hades: by(g => g.st === "bones" || g.st === "dead" && g.run),
            ice: by(g => g.st === "dead" && g.by === "season")
        };
    }
    function endText() {
        const n = homeCount(), all = n >= goal, made = goats.filter(g => g.st === "saved" && g.born).length, w = (s, k) => cap(fillIn(s, {
            n: k,
            goal: goal
        }, k)), fate = endFate(), more = [];
        if (all) {
            if (made) more.push(w(ENDING.made, made));
        } else {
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
        if (per) per.scene = null;
        talkQ = [];
        stick = null;
        input.sx = input.sy = input.tx = input.ty = 0;
        hero.vx = hero.vy = 0;
        popups = [];
        const d = Math.hypot(cam.x - endView().x, cam.y - endView().y) / T, pan = Math.max(1.5, Math.min(3, 1.1 + d * .07));
        if (dist(hero, {
            x: penBox.x + penBox.w,
            y: penBox.y
        }) > 6) fin = {
            late: true
        }; else fin = {};
        const herd = goats.filter(g => g.st === "saved" && g.spot).sort((a, b) => a.spot.x - b.spot.x || a.spot.y - b.spot.y), gap = Math.min(.32, 3 / Math.max(1, n));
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
                    x: penBox.x + .45 + k % 3 * .55,
                    y: penBox.y + [ .7, 1.5, 1.1, 1.85 ][(k / 3 | 0) % 4],
                    bone: i >= goal - n - fin.fate.hades - fin.fate.ice && i < goal - n - fin.fate.ice,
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
            x: penBox.x + penBox.w + 1.75,
            y: penBox.y + .62
        };
        if (f.late && t >= f.pan * .8) {
            f.late = false;
            hero.x = penBox.x + penBox.w + 4.4;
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
            }
            hero.lift = 0;
            if (hero.x > penBox.x + penBox.w + .95) f.out = true;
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
            if (at(f.title + 1.3) && f.herd.length > 1) {
                const g = f.herd[f.herd.length / 2 | 0];
                g.joy = true;
                pop(g.x, g.y, "faint!");
            }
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
            ctx.fillStyle = `rgba(22,28,66,${.34 * smooth(f.t / f.pan)})`;
            ctx.fillRect(0, BH, VW, VH);
            for (const p of f.pale) {
                const k = Math.max(0, Math.min(1, (f.t - p.at) / .5));
                if (!k) continue;
                const q = toScreen(p.x, p.y), z = T * ENDZ;
                ctx.globalAlpha = k * (.38 + .1 * Math.sin(time * 2.4 + p.x * 9));
                drawFeet(p.bone ? art(BONES.stand) : sprite("goatIdle"), q.x, q.y + z * .32, z * .86, false);
                ctx.globalAlpha = 1;
            }
        }
        for (const p of f.fall || []) {
            const x = p.x * VW + Math.sin(p.r) * T * .3, y = BH + p.y * VH, r = T * .1;
            ctx.fillStyle = [ "#ff7aa8", "#ffffff", "#b98cf0" ][p.c];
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
            const L0 = toScreen(penBox.x + penBox.w + 2.35, 0).x, cx = (Math.max(L0, VW * .44) + VW) / 2, room = VW - Math.max(L0, VW * .44) - 24;
            const words = endText(), big = words.big, small = words.small;
            const bounce = t < .35 ? .6 + Math.sin(t / .35 * 2.1) * .52 : 1, font = s => `800 ${s}px Fredoka, Inter, system-ui, sans-serif`;
            let fs = VH * .15;
            ctx.font = font(fs);
            fs *= Math.min(1, room / ctx.measureText(big).width);
            let rows = [ big ];
            if (fs < VH * .1) {
                const ws = big.split(" "), h = Math.ceil(ws.length / 2);
                rows = [ ws.slice(0, h).join(" "), ws.slice(h).join(" ") ];
                fs = VH * .15;
                ctx.font = font(fs);
                fs *= Math.min(1, room / Math.max(...rows.map(r => ctx.measureText(r).width)));
            }
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.lineJoin = "round";
            const y0 = BH + VH * .32;
            ctx.save();
            ctx.translate(cx, y0);
            ctx.scale(bounce, bounce);
            ctx.font = font(fs);
            ctx.lineWidth = fs * .2;
            ctx.strokeStyle = "#0b0805";
            ctx.fillStyle = "#f2c230";
            rows.forEach((r, i) => {
                const y = (i - (rows.length - 1) / 2) * fs * 1.02;
                ctx.strokeText(r, 0, y);
                ctx.fillText(r, 0, y);
            });
            ctx.restore();
            let f2 = Math.max(15, Math.min(fs * .62, VH * .085)), y1 = y0 + rows.length * fs * .55 + f2 * .8;
            ctx.globalAlpha = Math.max(0, Math.min(1, (t - .4) / .3));
            ctx.font = `700 ${f2}px Inter, system-ui, sans-serif`;
            {
                const w = ctx.measureText(small).width;
                if (w > room) {
                    f2 *= room / w;
                    ctx.font = `700 ${f2}px Inter, system-ui, sans-serif`;
                }
            }
            ctx.lineWidth = f2 * .3;
            ctx.strokeStyle = "#0b0805";
            ctx.fillStyle = "#fbf6e6";
            ctx.strokeText(small, cx, y1);
            ctx.fillText(small, cx, y1);
            if (words.more) {
                f2 = Math.max(12, Math.min(fs * .4, VH * .055));
                ctx.font = `600 ${f2}px Inter, system-ui, sans-serif`;
                ctx.lineWidth = f2 * .3;
                ctx.globalAlpha = Math.max(0, Math.min(1, (t - .9) / .3));
                const line = [ "" ];
                for (const wd of words.more.split(" ")) {
                    const c = (line[line.length - 1] + " " + wd).trim();
                    if (ctx.measureText(c).width > room) line.push(wd); else line[line.length - 1] = c;
                }
                y1 += f2 * .5;
                for (const r of line) {
                    y1 += f2 * 1.25;
                    ctx.strokeText(r, cx, y1);
                    ctx.fillText(r, cx, y1);
                }
            }
            if (f.t >= f.ready) {
                const fb = Math.max(16, Math.min(24, T * .34)), h = Math.max(46, fb * 2.4), k = Math.min(1, (f.t - f.ready) / .25);
                ctx.globalAlpha = k;
                ctx.font = `700 ${fb}px Inter, system-ui, sans-serif`;
                const w = ctx.measureText(ENDING.button).width + h * 1.1, y = Math.min(y1 + f2 * 1.3, BH + VH - T * 1.15 - h);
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
        const s = homeCount(), all = s >= goal, his = goats.filter(g => g.st === "bones" || g.st === "dead" && g.run).length;
        const w = endText();
        for (const g of goats) {
            g.up = 0;
        }
        ovImg.src = fin && fin.shot ? fin.shot : PENS.pic("summer", "14-whole-pen-shut");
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
    function flipSeason() {
        const thaw = season === "winter";
        season = thaw ? "summer" : "winter";
        seasonT = L[season];
        flipFx = 1.4;
        shake = .3;
        if (per && thaw) {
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
            bloomAll = {
                x: per.x,
                y: per.y,
                t: -.35
            };
            speak("spring", per);
            pickPerStep();
        }
        if (!thaw) speak(Object.values((L.treats || {}).hide || {}).includes("wheat") ? "winter" : "winterPlain", null);
        document.body.classList.toggle("winter", season === "winter");
        let fainted = 0;
        const warm = TR && flock.some(g => !safeTile(tileAt(g.x, g.y))) && TR.use("wheat", hero.x, hero.y);
        for (const g of goats) {
            if (g.st === "dead" || g.st === "saved" || g.st === "shrine" || g.st === "bones") continue;
            if (thaw && tileAt(g.x, g.y) === "pond") {
                kill(g, "fell through the thawing ice", "season");
                continue;
            }
            if (safeTile(tileAt(g.x, g.y)) || warm && g.st === "follow") continue;
            faint(g, TUNE.seasonFaint, true);
            fainted++;
        }
        if (thaw && tileAt(hero.x, hero.y) === "pond") pushOffPond();
        if (thaw) {
            offEdge(hero, TUNE.heroR);
            for (const g of goats) if (g.st !== "saved" && g.st !== "dead") offEdge(g, TUNE.goatR);
        }
        mapSirens();
        say(thaw ? `The thaw! ${fainted} goat${fainted === 1 ? "" : "s"} fainted. The pond is water again.` : `Winter! ${fainted} goat${fainted === 1 ? "" : "s"} fainted. The pond froze over.`);
    }
    function offEdge(o, r) {
        const tx = Math.floor(o.x), ty = Math.floor(o.y), wet = (a, b) => tileAt(tx + a, ty + b) === "pond", e = .001;
        if (tileAt(o.x, o.y) === "pond") return;
        if (wet(-1, 0)) o.x = Math.max(o.x, tx + r + e);
        if (wet(1, 0)) o.x = Math.min(o.x, tx + 1 - r - e);
        if (wet(0, -1)) o.y = Math.max(o.y, ty + r + e);
        if (wet(0, 1)) o.y = Math.min(o.y, ty + 1 - r - e);
        for (const a of [ -1, 1 ]) for (const b of [ -1, 1 ]) if (wet(a, b)) {
            const dx = a > 0 ? o.x + r - tx - 1 : tx - o.x + r, dy = b > 0 ? o.y + r - ty - 1 : ty - o.y + r;
            if (dx > 0 && dy > 0) {
                if (dx < dy) o.x -= a * (dx + e); else o.y -= b * (dy + e);
            }
        }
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
        if (gateShut > 0) {
            gateShut += dt;
            if (gateShut > .35) {
                gateShut = 0;
                beginEnd();
            }
            return;
        }
        if (myth) {
            stepMyth(dt);
            return;
        }
        if ((levelT -= dt) <= 0) {
            levelT = 0;
            updateHud();
            beginEnd(true);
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
                speak("ride", per);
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
        if (Math.max(hitX, hitY) > TUNE.thudSpeed && !(TR && TR.on("crown"))) thud();
        const rushing = sp > TUNE.maxSpeed * 1.15, crowned = TR && TR.on("crown");
        if (crowned) {
            for (const g of flock) g.fear = 0;
            if (sp > .5 && Math.random() < dt * 9) petals.push({
                x: hero.x + (Math.random() - .5) * .5,
                y: hero.y + .3 + (Math.random() - .5) * .3,
                life: 3,
                c: Math.random() * 3 | 0
            });
        }
        if (rushing && !crowned) for (const g of flock) if (dist(g, hero) < 3.5) g.fear += TUNE.rushFear * dt;
        const onFence = tileAt(hero.x, hero.y) === "fence";
        if (onFence && !fence.on) {
            fence.at = time;
            if (!fence.told) sayFence();
        }
        fence.on = onFence;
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
        for (const siren of sirens) {
            siren.eatT = Math.max(0, siren.eatT - dt);
            if (!siren.met && (dist(siren, hero) < L.siren.radius + 2 && canHear(hero, siren) || flock.some(g => dist(g, siren) < L.siren.radius + 1))) siren.met = true;
            if (TR && !spelled() && (flock.length && dist(hero, siren) < L.siren.radius || flock.some(g => dist(g, siren) < L.siren.radius + .5)) && TR.has("narcissus")) {
                spellOn = siren;
                TR.use("narcissus", siren.x, siren.y - .4);
            }
            if (spelled(siren)) for (const g of goats) if (g.st === "lured" && g.lure === siren) {
                g.st = "idle";
                g.fear = 0;
            }
            if (siren.eatT <= 0 && !spelled(siren)) {
                const gx = siren.tx + .5, gy = siren.ty + .5, dx = gx - siren.x, dy = gy - siren.y, d = Math.hypot(dx, dy), mv = L.siren.speed * dt * groundPace(siren);
                if (d <= mv) {
                    siren.x = gx;
                    siren.y = gy;
                    pickSirenStep(siren);
                    mapSiren(siren);
                } else {
                    siren.x += dx / d * mv;
                    siren.y += dy / d * mv;
                }
            }
            if (flock.length && !spelled(siren) && dist(hero, siren) < L.siren.radius && !safeTile(tileAt(hero.x, hero.y))) {
                const n = flock.length;
                for (const g of [ ...flock ]) {
                    g.st = "lured";
                    g.lure = siren;
                    g.grace = 0;
                    flock.splice(flock.indexOf(g), 1);
                    pop(g.x, g.y, "♪");
                }
                say(`You walked into the Siren's song and ${n} goat${n === 1 ? "" : "s"} left you for her! Get out of her circle, then touch them to pull them back.`);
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
                if (near.length && (per.born < P.max || shortBy() > 0) && (per.spawnT -= dt) <= 0) {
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
                        stuck: 0,
                        born: true,
                        won: true,
                        id: goats.length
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
                    pop(kid.x, kid.y, "+1 goat");
                    say("Persephone blessed your herd with a new goat!");
                    speak("grow", per);
                    updateHud();
                }
            }
        }
        for (const g of goats) {
            if (g.st === "dead") continue;
            if (g.st === "bones") {
                stepBones(g, dt);
                continue;
            }
            if (doomed && doomed.g === g) {
                stepDoomed(dt);
                continue;
            }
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
            if (g.out && (!inPen(g) || !shortBy())) g.out = false;
            if (g.out && g.st !== "follow") {
                g.out = false;
                g.st = "idle";
                if (inPen(g)) {
                    g.st = "saved";
                    penSpot(g);
                }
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
            if (g.st !== "fainted" && !safeTile(tile)) {
                const p = poms.find(p => (!p.by || p.by === g) && dist(g, p) < 1.15 && canHear(g, p));
                if (p) {
                    if (!p.by) {
                        p.by = g;
                        pop(g.x, g.y, "ooh, fruit!");
                    }
                    const d = dist(g, p);
                    if (d < .22) {
                        eatPom(g, p);
                        continue;
                    }
                    const mv = Math.min(d, 2.6 * dt);
                    goatMove(g, (p.x - g.x) / d * mv, (p.y - g.y) / d * mv);
                    g.face = Math.sign(p.x - g.x) || g.face;
                    continue;
                }
            }
            const song = (g.st === "follow" || g.st === "idle") && g.grace <= 0 && !safeTile(tile) && ringOf(g);
            if (song && (song.met || g.st === "follow")) {
                g.st = "lured";
                g.lure = song;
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
                const siren = g.lure;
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
                    g.won = true;
                    g.grace = TUNE.grace;
                    flock.push(g);
                    pop(g.x, g.y, "got you");
                    speak("salad", siren);
                }
                continue;
            }
            if (g.sniffs && TR && TR.sniff.done) g.sniffs = false;
            if (g.st === "idle" && dist(g, hero) < TUNE.pickup && hero.lift < .5 && (!TR || g.won || TR.feed(g))) {
                g.sniffs = false;
                const again = !TR || g.won && g.met;
                g.met = true;
                g.st = "follow";
                flock.push(g);
                if (again) pop(g.x, g.y, "baa");
            }
            if (g.st === "follow") {
                const home = inPen(hero) && !g.out;
                let tgt = g.out && inPen(hero) ? {
                    x: hero.x - .45 - flock.indexOf(g) * .1,
                    y: hero.y + (flock.indexOf(g) % 2 ? .3 : -.2)
                } : home ? hero : trailPoint((flock.indexOf(g) + 1) * TUNE.followGap);
                if (penBox && dist(g, hero) < TUNE.loseTrail + 1 && g.x < penBox.x + penBox.w + 3) tgt = PENS.viaGate(penBox, g, tgt);
                const dx = tgt.x - g.x, dy = tgt.y - g.y, d = Math.hypot(dx, dy);
                if (d > .01) {
                    const mv = Math.min(d, TUNE.goatSpeed * dt * groundPace(g) * Math.min(1, d * 2));
                    goatMove(g, dx / d * mv, dy / d * mv);
                    if (Math.abs(dx) > .05) g.face = Math.sign(dx);
                }
                if (season === "winter" && tileAt(g.x, g.y) === "pond") speak("wet", g);
                if (tileAt(g.x, g.y) === "shrine") {
                    usedShrines.add(shrineId(idx(g.x, g.y)));
                    teleport(g, idx(g.x, g.y));
                    speak("shrine", g);
                    continue;
                }
                if (inPen(g) && !g.out) {
                    flock.splice(flock.indexOf(g), 1);
                    pop(g.x, g.y, "home!");
                    speak("home", g);
                    if (visit) visit.drop = true;
                    g.st = "saved";
                    penSpot(g);
                    continue;
                }
                if (dist(g, hero) > TUNE.loseTrail && !(TR && TR.on("crown"))) {
                    g.st = "idle";
                    flock.splice(flock.indexOf(g), 1);
                    pop(g.x, g.y, "baa?");
                    const fenceNear = [ [ 0, 0 ], [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ].some(([ox, oy]) => tileAt(g.x + ox, g.y + oy) === "fence");
                    if (fenceNear && time - fence.at < 10 && time - fence.said > 8) sayFence();
                    say(fenceNear ? "Goats can't jump fences. Go back the long way." : "A goat lost the trail. Go back for it.");
                }
            }
        }
        updateHud();
        stepPen(dt);
        if (goats.some(g => g.st === "bones") || myth) return;
        if (homeCount() >= goal && !flock.length) gateShut = .001; else if (!goats.some(g => g.st !== "dead")) beginEnd();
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
    const shortBy = () => Math.max(0, goal - goats.filter(g => g.st !== "dead" && g.st !== "bones").length);
    const canStop = () => state === "play" && !gateShut && !myth && shortBy() > 0 && homeCount() > 0 && !flock.length && !goats.some(g => [ "idle", "lured", "fainted", "shrine", "bones" ].includes(g.st));
    function penSpot(g) {
        const used = new Set(goats.filter(o => o !== g && o.st === "saved").map(o => o.slot));
        let n = 0;
        while (used.has(n)) n++;
        g.slot = n;
        g.out = false;
        g.spot = {
            x: penBox.x + .45 + n % 3 * .55,
            y: penBox.y + [ .7, 1.5, 1.1, 1.85 ][(n / 3 | 0) % 4]
        };
    }
    const PULL = {
        first: 1.1,
        next: .8,
        max: 4
    };
    function stepPen(dt) {
        const short = shortBy();
        if (!inPen(hero)) visit = null; else if (!visit) visit = {
            drop: flock.length > 0,
            t: 0,
            need: PULL.first,
            n: 0
        }; else if (visit.drop && canStop() && Math.hypot(hero.vx, hero.vy) < .4) {
            if ((visit.rest = (visit.rest || 0) + dt) > 2) visit = {
                drop: false,
                t: 0,
                need: PULL.first,
                n: 0
            };
        }
        if (visit && short && !visit.drop && visit.n < PULL.max && homeCount() > 0 && Math.hypot(hero.vx, hero.vy) < .4) {
            visit.t += dt;
            if (visit.t >= visit.need) {
                const g = goats.filter(g => g.st === "saved").sort((a, b) => dist(a, hero) - dist(b, hero))[0];
                g.st = "follow";
                g.out = true;
                g.grace = 0;
                g.fear = 0;
                flock.push(g);
                visit.n++;
                visit.t = 0;
                visit.need = PULL.next;
                trail = [ {
                    x: hero.x,
                    y: hero.y
                } ];
                pop(g.x, g.y, "me!");
            }
        } else if (visit && Math.hypot(hero.vx, hero.vy) >= .4) visit.t = 0;
        stepGuide(dt);
    }
    const GUIDE = {
        find: 14,
        first: 1.5,
        after: 9,
        again: 16,
        arrow: 9
    };
    let guide = null;
    function stepGuide(dt) {
        if (!guide) guide = {
            t: 0,
            stage: "",
            next: 0,
            say: [],
            mark: "",
            at: null,
            short0: 0,
            bleat: 0
        };
        const u = guide, short = shortBy(), out = goats.filter(g => [ "idle", "lured", "fainted" ].includes(g.st)), her = per && !per.gone && !per.scene;
        const vars = {
            goal: goal,
            short: short,
            out: out.length,
            n: short
        };
        if (short > u.short0 || short && u.owe) {
            u.owe = true;
            if (goats.some(g => g.st === "bones") || talk && talk.who !== "storyteller" && talk.t < talk.done) {
                u.short0 = Math.max(u.short0, short);
            } else {
                u.owe = false;
                u.short0 = short;
                u.say = goats.some(g => ![ "dead", "bones" ].includes(g.st)) ? [ "math", per && per.gone ? "fillWinter" : "fill" ] : [];
                talkQ = [];
                if (talk && [ "math", "fill", "fillWinter" ].includes(talk.id)) talk = null;
                u.t = 0;
                u.hush = true;
            }
        }
        if (short < u.short0) {
            if (!short && !u.owe) u.say = [ "again" ];
            u.short0 = short;
        }
        const near = l => l.slice().sort((a, b) => dist(a, hero) - dist(b, hero))[0], pen = {
            x: penBox.x + penBox.w / 2,
            y: penBox.y + penBox.h / 2
        };
        let stage = "", at = null, face = null;
        if (short) {
            if (flock.length) {
                stage = per && per.gone ? "toHerWait" : "toHer";
                if (her) {
                    at = per;
                    face = "her";
                }
            } else if (out.length) {
                stage = "grab";
                at = near(out);
                face = "goat";
            } else if (homeCount()) {
                stage = "fetch";
                if (!inPen(hero)) {
                    at = pen;
                    face = "pen";
                }
            }
        } else if (!flock.length && out.length) {
            stage = "find";
            at = near(out);
            face = "goat";
        } else if (flock.length && !out.length) {
            stage = "home";
            at = pen;
            face = "pen";
        }
        const mark = stage + flock.length + "," + homeCount() + "," + short;
        if (mark !== u.mark) {
            const same = stage === u.stage;
            u.mark = mark;
            u.t = 0;
            u.stage = stage;
            u.next = same ? Math.max(u.next, GUIDE.arrow) : short && !out.length ? GUIDE.first : GUIDE.find;
        }
        if (u.hush) {
            u.hush = false;
            u.next = GUIDE.after;
        }
        const by = at && (stage === "fetch" ? false : dist(at, hero) < (face === "her" ? L.persephone.radius : 3) && (face !== "goat" || canHear(hero, at)));
        if (by) u.t = Math.min(u.t, stage === "find" ? 0 : GUIDE.arrow);
        u.t += dt;
        const only = short && !out.length;
        u.at = at;
        u.face = face;
        u.show = !!at && !by && (only || u.t > (stage === "find" ? GUIDE.find : GUIDE.arrow));
        if (u.show && face === "goat" && (u.bleat -= dt) <= 0) {
            u.bleat = 4;
            voiceNote("bleat", 0);
        }
        if (talk || talkQ.length) return;
        if (u.say.length) {
            talk = makeLine(u.say.shift(), null, vars);
            return;
        }
        if (by) u.next = Math.max(u.next, 4); else u.next -= dt;
        if (stage && u.next <= 0 && !by && SPEECH.lines[stage] && !(visit && !visit.drop && visit.t)) {
            u.next = GUIDE.again;
            talk = makeLine(stage, null, vars);
        }
    }
    function drawGuide() {
        const u = guide;
        if (state !== "play" || !u || !u.show || !u.at || myth || stop || per && per.scene) return;
        const f = u.face === "her" ? SPEECH.voices.persephone.faces.glad : u.face === "goat" ? SPEECH.voices.goat.faces.blank : null, r = Math.max(15, T * .36), p = toScreen(u.at.x, u.at.y), b = Math.sin(time * 6) * T * .06;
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
        ctx.fillStyle = "#f2c230";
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
            drawFit(art(ASSETS[season].pen), x - r * .72, y - r * .72, r * 1.44, r * 1.44);
        }
        ctx.restore();
    }
    const FIRST = {
        wait: 1.5,
        speed: 2.2
    };
    let doomed = null, mythTold = false;
    function firstPom() {
        doomed = null;
        const f = L.first;
        if (!f) return;
        const g = goats.find(g => (g.x | 0) === f.goat[0] && (g.y | 0) === f.goat[1]);
        if (!g) return;
        g.x = f.from[0] + .5;
        g.y = f.from[1] + .5;
        g.face = Math.sign(f.pom[0] - f.from[0]) || 1;
        const p = {
            x: f.pom[0] + .5,
            y: f.pom[1] + .5,
            i: f.pom[1] * W + f.pom[0],
            by: g,
            first: true
        };
        poms.push(p);
        doomed = {
            g: g,
            p: p,
            t: 0,
            seen: false
        };
    }
    const doomOn = () => doomed && doomed.g.st !== "dead";
    function stepDoomed(dt) {
        const {g: g, p: p} = doomed;
        g.fear = 0;
        if ((doomed.t += dt) < FIRST.wait) return;
        if (!doomed.seen) {
            doomed.seen = true;
            pop(g.x, g.y, "ooh, fruit!");
        }
        const d = dist(g, p), mv = Math.min(d, FIRST.speed * dt);
        if (d < .1) {
            eatPom(g, p);
            return;
        }
        g.x += (p.x - g.x) / d * mv;
        g.y += (p.y - g.y) / d * mv;
        g.face = Math.sign(p.x - g.x) || g.face;
    }
    const POMT = window.GOAT.eats ? 1 : 0;
    function eatPom(g, p) {
        poms = poms.filter(o => o !== p);
        lastCause = "pomegranate";
        shake = .3;
        const i = flock.indexOf(g);
        if (i >= 0) flock.splice(i, 1);
        g.st = "bones";
        g.t = 0;
        g.fear = 0;
        g.out = false;
        g.puff = true;
        loseToHades();
        if (mythTold) {
            popBig(g.x, g.y, "Hades' goat now!");
            return;
        }
        if (talk && talk.id === "fence" && talk.t < talk.done) fence.told = false;
        mythTold = true;
        myth = {
            g: g,
            k: 0,
            t: 0,
            line: null
        };
        talk = null;
        talkQ = [];
    }
    function stepMyth(dt) {
        const m = myth, ids = [ "myth1", "myth2" ];
        m.t += dt;
        m.g.t += dt;
        bonePuff(m.g);
        if (m.t < POMT + .5) return;
        if (m.k < ids.length) {
            if (!m.line) {
                speakNow(ids[m.k], null);
                m.line = talk;
                m.from = m.t;
                return;
            }
            if (talk !== m.line || m.t - m.from > m.line.life + .3) {
                if (talk === m.line) talk = null;
                m.line = null;
                m.k++;
            }
            return;
        }
        m.g.run = true;
        stepBones(m.g, dt);
        if (m.g.st === "dead") myth = null;
    }
    const bonePuff = g => {
        if (g.puff && g.t >= POMT) {
            g.puff = false;
            for (let k = 0; k < 10; k++) puffs.push({
                x: g.x,
                y: g.y,
                vx: Math.cos(k * .63) * 1.7,
                vy: Math.sin(k * .63) * 1.7 - .6,
                life: .8
            });
        }
    };
    function stepBones(g, dt) {
        bonePuff(g);
        if (!g.run) {
            if (!myth && (g.t += dt) > POMT + .4) g.run = true;
            if (!g.run) return;
        }
        g.hop = (g.hop || 0) + dt;
        if (!g.dir) g.dir = g.x > W - 5 ? -1 : 1;
        g.face = g.dir;
        g.x += g.dir * 1.7 * dt;
        g.y += 2.5 * dt;
        if (g.y > H + .9) g.st = "dead";
    }
    const LOST_KEY = "gngHadesGoats";
    function loseToHades() {
        let n = 0;
        for (const s of [ "localStorage", "sessionStorage" ]) try {
            n = Math.max(n, +window[s].getItem(LOST_KEY) || 0);
        } catch (_) {}
        n = Math.max(n, window.GNG_LOST || 0) + 1;
        window.GNG_LOST = n;
        for (const s of [ "localStorage", "sessionStorage" ]) try {
            window[s].setItem(LOST_KEY, String(n));
        } catch (_) {}
        const a = $("nextGod");
        if (a) a.dataset.lost = n;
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
        say("Thud! Easy on the hedges.");
        for (const g of flock) if (dist(g, hero) < TUNE.thudRange) g.fear += TUNE.thudFear * (1 - dist(g, hero) / TUNE.thudRange / 1.5);
    }
    function faint(g, secs, quiet) {
        if (doomed && doomed.g === g) return;
        g.st = "fainted";
        g.t = secs;
        g.tMax = secs;
        g.fear = 100;
        const i = flock.indexOf(g);
        if (i >= 0) flock.splice(i, 1);
        pop(g.x, g.y, "faint!");
        if (quiet) return;
        if (per && !per.gone && !per.scene) speak("napping", per);
        say("A goat fainted. It'll get back up in a moment.");
        for (const o of goats) if (o !== g && (o.st === "follow" || o.st === "idle") && dist(o, g) < TUNE.startleRange) o.fear += TUNE.startle;
    }
    function kill(g, why, cause) {
        g.st = "dead";
        g.t = 0;
        g.by = cause;
        lastCause = cause;
        shake = .35;
        const i = flock.indexOf(g);
        if (i >= 0) flock.splice(i, 1);
        say(`Oh no, a goat ${why}.`);
    }
    function updateHud() {
        hud.saved.textContent = goats.filter(g => g.st === "saved").length;
        hud.alive.textContent = goats.filter(g => g.st !== "dead").length;
        hud.total.textContent = goal;
        const s = Math.max(0, Math.ceil(seasonT));
        $("seasonName").textContent = season === "summer" ? "Summer" : "Winter";
        $("seasonTime").textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, "0")}`;
        const lt = Math.max(0, Math.ceil(levelT));
        $("levelTime").textContent = `${lt / 60 | 0}:${String(lt % 60).padStart(2, "0")}`;
        $("levelTime").parentNode.classList.toggle("low", lt <= 15);
        const ic = ASSETS[season].icon;
        if (!$("seasonIcon").src.endsWith(ic)) $("seasonIcon").src = ic;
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
        if (state === "play" && per && per.scene) return clampView(per);
        if (state === "play" && myth) return clampView(myth.g);
        if (state === "play" && doomOn()) {
            const g = doomed.g, half = Math.max(0, VW / T / 2 - 1.2);
            return clampView({
                x: Math.max(g.x - half, Math.min(g.x + half, hero.x)),
                y: hero.y
            });
        }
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
        const winter = season === "winter", h = Math.round(BH * .72), y = (BH - h) / 2, fs = Math.max(10, Math.round(BH * .36)), menuW = Math.max(64, BH * 2.3);
        ctx.save();
        ctx.fillStyle = winter ? "#24405a" : "#1d3b18";
        ctx.fillRect(0, 0, VW, BH);
        ctx.fillStyle = "#0b0805";
        ctx.fillRect(0, BH - 2, VW, 2);
        if (state === "open") {
            ctx.restore();
            return;
        }
        const saved = goats.filter(g => g.st === "saved").length;
        let x = 8;
        x += pill(x, y, h, `Home ${saved} of ${goal}`, "#0f240c", "#fbf6e6", fs) + 6;
        const less = shortBy();
        if (less) x += pill(x - 2, y, h, `${less} short`, Math.sin(time * 5) > 0 ? "#ff7aa8" : "#ffb0cb", "#1d1b18", fs, "#0b0805") + 4;
        if (TR) x += TR.drawBar(ctx, x, y, h, fs) + 2;
        const scene = per && per.scene && per.scene.k === "leave", low = seasonT <= 5 || scene;
        x += pill(x, y, h, scene ? "Winter now" : `${winter ? "Winter" : "Summer"} ${mmss(seasonT)}`, low ? "#f2c230" : "#0f240c", low ? "#1d1b18" : "#fbf6e6", fs, low ? "#0b0805" : null) + 10;
        ctx.font = `700 ${fs}px Inter, system-ui, sans-serif`;
        const tt = mmss(levelT), tw = ctx.measureText(tt).width + h * .9, tx = VW - menuW - tw - 6;
        pill(tx, y, h, tt, levelT <= 15 ? "#e8335f" : "#0f240c", "#fbf6e6", fs);
        const x0 = x + h * .6, x1 = tx - 14, cy = BH * .42, along = gx => x0 + h * .5 + (x1 - x0 - h * .5) * Math.max(0, Math.min(1, gx / W));
        if (x1 - x0 > 60) {
            const pen = art(ASSETS[season].pen);
            if (pen) drawFit(pen, x0 - h * .45, cy - h * .45, h * .9, h * .9); else {
                ctx.fillStyle = "#e9b23a";
                ctx.fillRect(x0 - h * .3, cy - h * .3, h * .6, h * .6);
            }
            ctx.strokeStyle = "rgba(251,246,230,.75)";
            ctx.lineWidth = Math.max(2, BH * .08);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(x0 + h * .5, cy);
            ctx.lineTo(x1, cy);
            ctx.stroke();
            for (let i = 0; i < W * H; i++) if (grid[i] === "shrine" && shrineId(i) === i) {
                const sx = along(i % W + (grid[i + 1] === "shrine" ? 1 : .5));
                ctx.fillStyle = usedShrines.has(i) ? "#f2c230" : "#fbf6e6";
                ctx.strokeStyle = "#0b0805";
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(sx, cy, h * .2, 0, 7);
                ctx.fill();
                ctx.stroke();
            }
            ctx.fillStyle = "#ff7aa8";
            ctx.strokeStyle = "#0b0805";
            ctx.lineWidth = 1;
            for (const g of goats) if (g.st !== "saved" && g.st !== "dead" && g.st !== "follow" && g.st !== "bones") {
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
        drawLine(s.siren, {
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
    function drawShrine(x, y, used) {
        if (used) {
            ctx.save();
            ctx.fillStyle = "rgba(255,200,30,.75)";
            ctx.beginPath();
            ctx.ellipse((x + 1) * T, (y + 1.84) * T, T * (1.02 + Math.sin(time * 3) * .02), T * .3, 0, 0, 7);
            ctx.fill();
            ctx.restore();
        } else shadow((x + 1) * T, (y + 1.84) * T, T * .94);
        drawFit(art(ASSETS[season].shrine), x * T - T * .04, y * T - T * .1, T * 2.08, T * 2.1);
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
    function drawTiles() {
        const A = ASSETS[season], hedges = [].concat(A.hedge);
        const isWall = (x, y) => grid[y * W + x] === "wall" && !PUSHW.has(y * W + x), under = (x, y) => PUSHW.has(y * W + x) ? PUSHW.under(y * W + x) : grid[y * W + x];
        FLOORS.paint(ctx, {
            T: T,
            W: W,
            H: H,
            path: A.ground.path,
            on: A.ground.on,
            kind: under,
            wall: isWall
        });
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const k = PUSHW.has(y * W + x) ? PUSHW.under(y * W + x) : grid[y * W + x], px = x * T, py = y * T;
            if (k === "wall") {
                if (PENS.onRing(penBox, x, y)) continue;
                ctx.fillStyle = A.hedgeBase;
                ctx.fillRect(px, py + T * .15, T + .5, T * .75);
                drawFit(art(hedges[tileHash(x, y) % hedges.length]), px - T * .04, py - T * .02, T * 1.08, T * 1.04);
            }
        }
        drawBloom();
        const pondState = season === "winter" ? "frozen" : seasonT <= 5 && state === "play" ? "freezing" : "summer", isPond = (x, y) => tileAt(x, y) === "pond";
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (isPond(x, y)) PONDS.draw(ctx, isPond, x, y, T, pondState);
        if (penBox) PENS.drawPen(ctx, art, season, penBox, T, gateK);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const k = grid[y * W + x], px = x * T, py = y * T;
            if (k === "shrine" && shrineId(y * W + x) === y * W + x) drawShrine(x, y, usedShrines.has(y * W + x));
            if (k === "fence" && !PENS.onRing(penBox, x, y)) PENS.drawFence(ctx, art, season, x, y, T, TERRAIN.fenceAlong(tileAt, x, y));
        }
        if (TR) {
            if (TR.sniff) PUSHW.nudge = TR.sniff.done ? null : {
                i: TR.sniff.wall,
                d: TR.sniff.push,
                k: TR.butt()
            };
            TR.draw(ctx, T, time);
        }
        if (!opn) for (const p of poms) {
            const x = p.x * T, y = (p.y + Math.sin(time * 2 + p.i) * .03) * T, pulse = .5 + .5 * Math.sin(time * 2.4 + p.i);
            ctx.save();
            ctx.fillStyle = `rgba(70,20,110,${.26 + pulse * .14})`;
            ctx.beginPath();
            ctx.arc(x, y, T * (.44 + pulse * .05), 0, 7);
            ctx.fill();
            ctx.strokeStyle = "rgba(90,30,140,.75)";
            ctx.lineWidth = Math.max(2, T / 20);
            ctx.lineCap = "round";
            for (let k = 0; k < 3; k++) {
                const ph = (time * .4 + k / 3) % 1;
                ctx.globalAlpha = Math.sin(ph * Math.PI) * .8;
                ctx.beginPath();
                for (let j = 0; j <= 6; j++) {
                    const u = j / 6 * .35, xx = x + (k - 1) * T * .24 + Math.sin(u * 16 + time * 3 + k) * T * .05, yy = y - T * (.15 + ph * .35 + u);
                    j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
                }
                ctx.stroke();
            }
            ctx.restore();
            drawFit(art(POM_ART), x - T * .3, y - T * .32, T * .6, T * .64);
        }
        PUSHW.draw(ctx, T, i => art(season === "summer" ? WALLS.summer : PUSHW.stuck(i) ? WALLS.frozen : WALLS.moved));
    }
    function shadow(x, y, r) {
        ctx.fillStyle = "rgba(0,0,0,0.18)";
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * .35, 0, 0, 7);
        ctx.fill();
    }
    function drawGoat(g) {
        const x = (g.x + (g.sniffs && g.st === "idle" ? (TR.butt() * .16 - (TR.butt() ? 0 : Math.max(0, Math.sin(time * 9)) * .02)) * TR.sniff.push[0] : 0)) * T, foot = (g.y + .3) * T, down = g.st === "fainted" || g.joy, stiff = down && window.GOAT.eats && (g.joy ? fin && fin.t < fin.title + 1.75 : (g.tMax || 9) - g.t < .45), h = T * (down && !stiff ? window.GOAT.lying : window.GOAT.tall);
        const key = g.st === "dead" ? null : stiff ? "stiff" : down ? "faint" : g.st === "lured" || g.fear > 55 || g.shock ? "scared" : "calm";
        if (g.st === "dead") return;
        if (g.st === "bones") {
            const hop = g.run ? Math.abs(Math.sin((g.hop || 0) * 7)) * T * .45 : Math.sin(time * 40) * T * .02 * (g.t < .9 ? 1 : .3);
            if (!g.run && g.t < POMT) {
                shadow(x, foot, T * .3);
                drawFeet(sprite("goatPom"), x, foot, T * .86, g.face < 0);
                return;
            }
            shadow(x, foot, T * .3);
            drawFeet(art(g.run ? BONES.walk[Math.floor(time * 9) % 2] : BONES.stand), x, foot - Math.max(0, hop), T * .86, g.face < 0);
            return;
        }
        shadow(x, foot, T * .3 * (1 - (g.up || 0) * .5));
        const moving = (g.st === "follow" || g.st === "lured" || g.st === "shrine" || g.st === "bolt" || g.st === "penned") && Math.hypot(g.x - (g.lx ?? g.x), g.y - (g.ly ?? g.y)) > .002;
        g.lx = g.x;
        g.ly = g.y;
        const im = key === "stiff" ? sprite("goatStiff") : key === "faint" ? sprite("goatFaint") : key === "scared" ? sprite("goatScared") : g.eatT > 0 && g.eatT < 1.15 && window.GOAT.eats ? sprite("goatCarrot") : moving ? sprite("goatWalk", time + g.x * .13) : sprite("goatIdle");
        const bob = (g.up || 0) * T;
        const jit = key === "scared" ? Math.sin(time * 60) * T * .025 : 0;
        if (!drawFeet(im, x + jit, foot - bob, h, g.face < 0)) {
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(x, foot - h / 2, h / 3, 0, 7);
            ctx.fill();
        }
        if (TR && g.st === "idle" && TR.wants(g) && !TR.free() && !(doomed && doomed.seen && doomed.g === g)) TR.drawWant(ctx, T, x, foot - h - T * .06, time); else if (g.st === "idle") {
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
        if (g.st === "fainted" && !opn) {
            ctx.strokeStyle = "#2f7d3a";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(x, foot - h * .45, T * .42, -Math.PI / 2, -Math.PI / 2 + (1 - g.t / (g.tMax || TUNE.faintTime)) * 6.283);
            ctx.stroke();
        }
    }
    function drawPull() {
        if (!visit || visit.drop || !shortBy() || visit.n >= PULL.max || !visit.t || !homeCount()) return;
        ctx.save();
        ctx.strokeStyle = "#0b0805";
        ctx.lineWidth = Math.max(5, T / 8);
        ctx.beginPath();
        ctx.arc(hero.x * T, hero.y * T, T * .62, 0, 7);
        ctx.globalAlpha = .35;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#f2c230";
        ctx.lineWidth = Math.max(3.5, T / 11);
        ctx.beginPath();
        ctx.arc(hero.x * T, hero.y * T, T * .62, -Math.PI / 2, -Math.PI / 2 + Math.min(1, visit.t / visit.need) * 6.283);
        ctx.stroke();
        ctx.restore();
    }
    function drawHero() {
        const x = hero.x * T, foot = (hero.y + .32) * T - hero.lift * T * .38, h = T * 1.18;
        shadow(x, (hero.y + .32) * T, T * .32 * (1 - hero.lift * .3));
        const up = hero.walk > 0 && hero.vy < -.3 && -hero.vy > Math.abs(hero.vx) * .8;
        const im = hero.walk > 0 ? sprite(up ? "shepBack" : "shepWalk", hero.walk) : sprite("shepStand");
        const drew = drawFeet(im, x, foot, h, !up && hero.face < 0 && hero.walk > 0);
        if (TR && TR.on("crown")) {
            const left = TR.left("crown"), on = TREATS.powers.crown.secs - left, drop = Math.max(0, 1 - on / .35), cw = T * .66, im = art(TREATS.powers.crown.art);
            if (im && (left > 2 || Math.sin(time * 14) > -.4)) ctx.drawImage(im, x - cw / 2, foot - T * 1.3 - drop * T * .8, cw, cw * im.height / im.width * .7);
        }
        if (!drew) {
            ctx.fillStyle = "#2c55c9";
            ctx.beginPath();
            ctx.arc(x, foot - h / 2, h / 3, 0, 7);
            ctx.fill();
        }
    }
    function drawSiren(siren) {
        const x = siren.x * T, y = siren.y * T, R = L.siren.radius * T, singing = siren.mode === "sing" && !spelled(siren);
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
        for (const g of goats) if (g.st === "lured" && g.lure === siren) {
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
        const near = goats.some(g => g.st === "lured" && g.lure === siren && dist(g, siren) < TUNE.chompRange);
        const pulling = goats.some(g => g.st === "lured" && g.lure === siren);
        const pose = state !== "play" ? "sirenIdle" : siren.eatT > 0 ? "sirenEat" : near ? "sirenChomp" : pulling ? "sirenSing" : singing ? "sirenWander" : "sirenIdle";
        shadow(x, y + T * .38, T * .4);
        const bob = singing ? Math.sin(time * 5) * T * .04 : 0;
        const big = siren.eatT > 0 ? 1 + .18 * Math.sin(Math.min(1, (1.4 - siren.eatT) * 3) * Math.PI) : 1;
        const flipH = pose === "sirenWander" && siren.x < (siren.lx ?? siren.x) - .001;
        siren.lx = siren.x;
        drawFeet(sprite(spelled(siren) ? "sirenIdle" : pose, time, siren.look.swap), x, y + T * .45 + bob, T * 1.55 * big, flipH);
        if (spelled(siren)) {
            TR.icon(ctx, "narcissus", x + T * .5, y + T * .2, T * .6);
            ctx.fillStyle = "#e8335f";
            ctx.font = `700 ${T * .34}px Inter, sans-serif`;
            ctx.textAlign = "center";
            for (let i = 0; i < 3; i++) {
                const p = (time * .6 + i / 3) % 1;
                ctx.globalAlpha = 1 - p;
                ctx.fillText("♥", x + Math.sin(i * 2 + time) * T * .3, y - T * (1 + p * .6));
            }
            ctx.globalAlpha = 1;
            ctx.textAlign = "start";
        }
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
        if (sc && sc.k === "leave" && sc.t < .6) {
            shadow(x - T * .38, y + T * .38, T * .34);
            shadow(x + T * .52, y + T * .38, T * .38);
            drawFeet(sprite("persephone", time), x - T * .38, y + T * .45, T * 1.35, false, 1);
            drawFeet(sprite("hadesStand", time), x + T * .52, y + T * .45, T * 1.6, false, Math.min(1, sc.t * 6));
            per.lx = per.x;
            per.ly = per.y;
            return;
        }
        if (sc && sc.k === "leave" && sc.t < 2) {
            const hug = sc.t >= 1.3;
            key = hug ? "hadesHug" : "hadesKiss";
            h = T * (hug ? 2 : 1.75);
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
        ctx.fillRect(0, 0, VW, BH + VH);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, BH, VW, VH);
        ctx.clip();
        ctx.translate(VW / 2, BH + VH / 2);
        ctx.scale(cam.z, cam.z);
        ctx.translate(-cam.x, -cam.y);
        if (shake > 0) ctx.translate((Math.random() - .5) * T * .25, (Math.random() - .5) * T * .25);
        drawTiles();
        ctx.fillStyle = ASSETS[season].tint;
        ctx.fillRect(0, 0, W * T, H * T);
        for (const p of petals) {
            ctx.globalAlpha = Math.min(1, p.life);
            ctx.fillStyle = [ "#ff7aa8", "#ffffff", "#b98cf0" ][p.c];
            ctx.strokeStyle = "#0b0805";
            ctx.lineWidth = 1;
            for (let k = 0; k < 5; k++) {
                ctx.beginPath();
                ctx.arc(p.x * T + Math.cos(k * 1.257) * T * .06, p.y * T + Math.sin(k * 1.257) * T * .06, T * .05, 0, 7);
                ctx.fill();
                ctx.stroke();
            }
            ctx.fillStyle = "#f2c230";
            ctx.beginPath();
            ctx.arc(p.x * T, p.y * T, T * .04, 0, 7);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        const things = goats.filter(g => g.st !== "dead").map(g => ({
            y: g.y,
            d: () => drawGoat(g)
        }));
        things.push({
            y: hero.y + .01,
            d: drawHero
        });
        if (!opn) for (const s of sirens) things.push({
            y: s.y,
            d: () => drawSiren(s)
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
                ctx.font = `800 ${T * .6}px Inter, system-ui, sans-serif`;
                ctx.lineWidth = T * .1;
                ctx.strokeStyle = "#0b0805";
                ctx.fillStyle = "#e8335f";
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
        drawPull();
        if (state === "open" && opn) drawFood();
        drawFlip();
        ctx.restore();
        ctx.save();
        drawGuide();
        drawBar();
        if (state === "open" && opn) drawTitle();
        if (state === "end" && fin) drawEnd();
        drawTalk();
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
                    if (!stop) stepTalk(dt);
                }
            }
        } else {
            time += dt;
            if (state === "open" && opn && dt) stepOpen(dt); else if (state === "end" && fin && dt) stepEnd(dt);
        }
        aimCamera(state === "open" || state === "end" ? 1 : Math.min(1, dt * (per && per.scene || myth ? 3 : 8)));
        stepGate(dt);
        if (dt && !stop) stepBloom(dt);
        shake = Math.max(0, shake - dt);
        for (const p of popups) p.life -= dt;
        popups = popups.filter(p => p.life > 0);
        for (const f of puffs) {
            f.life -= dt;
            f.x += f.vx * dt;
            f.y += f.vy * dt;
        }
        puffs = puffs.filter(f => f.life > 0);
        if (dt && !stop) for (const p of petals) p.life -= dt;
        petals = petals.filter(p => p.life > 0);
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
        get season() {
            return season;
        },
        get seasonT() {
            return seasonT;
        },
        get siren() {
            return siren;
        },
        get sirens() {
            return sirens;
        },
        get spellOn() {
            return spelled() ? spellOn : null;
        },
        get per() {
            return per;
        },
        get pauseShown() {
            return stopShown;
        },
        get pauseCard() {
            return stop;
        },
        get clock() {
            return levelT;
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
        get poms() {
            return poms;
        },
        get goal() {
            return goal;
        },
        get doomed() {
            return doomed;
        },
        shortBy: shortBy,
        homeCount: homeCount,
        canStop: canStop,
        get visit() {
            return visit;
        },
        get myth() {
            return myth;
        },
        penToHer: () => penToHer(),
        dist: dist,
        tapMyth: () => {
            if (myth) {
                myth.k = 2;
                myth.t = Math.max(1, myth.t);
                talk = null;
            }
        },
        get stopBtn() {
            return stopBtn;
        },
        inPen: o => inPen(o),
        kill: g => kill(g, "was taken by a test", "test"),
        get bar() {
            return BH;
        },
        spelled: spelled,
        flipSeason: flipSeason,
        updateHud: updateHud,
        get line() {
            return talk ? {
                id: talk.id,
                who: talk.who,
                row: (talk.v || {}).row,
                shown: lineText(talk),
                full: talk.rows.map(r => r.join(" ")).join(" / "),
                t: talk.t,
                done: talk.done,
                box: (() => {
                    const b = lineBox(talk);
                    return {
                        w: b.w,
                        h: b.h
                    };
                })()
            } : null;
        },
        get stop() {
            return stop ? {
                t: stop.t,
                ready: stopReady(),
                siren: lineText(stop.siren),
                rule: stop.t >= stop.ruleAt ? lineText(stop.rule) : null
            } : null;
        },
        get stick() {
            return stick ? {
                x: stick.x,
                y: stick.y,
                cx: stick.cx,
                cy: stick.cy,
                r: stickR()
            } : null;
        },
        get steer() {
            return steerMode();
        },
        setSteer: setSteer,
        input: input,
        get tilt() {
            return {
                live: tiltLive(),
                seen: tiltSeen,
                why: tiltWhy,
                line: tiltWhy ? WHY[tiltWhy] : "",
                plat: platMotion,
                busy: tiltBusy
            };
        },
        get guide() {
            return guide && state === "play" ? {
                stage: guide.stage,
                show: !!guide.show,
                face: guide.face,
                at: guide.at && [ guide.at.x, guide.at.y ]
            } : null;
        },
        get fate() {
            return endFate();
        },
        endHop() {
            hopT = null;
        },
        get openT() {
            return opn ? opn.t : null;
        },
        get openBeat() {
            return opn ? beat().id : null;
        },
        get blooming() {
            return [ ...bloom.keys() ].filter(i => bloomK(i) > 0);
        },
        get skipBtn() {
            return opn && opn.btn;
        },
        get ending() {
            return fin && state === "end" ? {
                t: fin.t,
                ready: fin.t >= fin.ready,
                btn: fin.btn,
                pan: fin.pan,
                title: fin.title
            } : null;
        },
        get gate() {
            return opn ? opn.gate : null;
        },
        skip: () => skipOpen(),
        tap: () => GNG.tap(),
        speak: speak,
        step: step,
        go: go,
        get rects() {
            return {
                line: talk && talk.rect,
                siren: stop && stop.siren.rect,
                rule: stop && stop.rule.rect
            };
        }
    };
}