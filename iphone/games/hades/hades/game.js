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
        startle: 26,
        startleRange: 1.3,
        tiltMax: 22,
        tiltDead: 3,
        stickDead: .12,
        stickRun: .9
    };
    const CERB = window.CERBERUS.NUM;
    const CAKE_REACH = .75;
    const RULE = window.RULES || {};
    if (/[?&]held=1/.test(location.search || "") && window.LEVELS_HELD) LEVELS.push(...window.LEVELS_HELD);
    const SCENE = {
        heart: 1.8,
        smoke: .9,
        back: 1.6,
        kiss: 1.3,
        leave: .9
    };
    const BLOOM = {
        on: .4,
        off: .9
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
    let levelT = 0, puffs = [], phase = "alone", phaseT = 0, flipFx = 0, shake = 0, time = 0, popups = [], heroTile = -1;
    let goal = 0, visit = null;
    let hades = null, per = null, cerb = null, cake = null, cakeHeld = false, scene = null;
    let dark = 0, lit = true, litAt = new Map;
    let look = [], palaceEnd = 0, doors = null, souls = [], deco = new Map;
    let usedShrines = new Set;
    let furn = [];
    const FURN_ART = name => "art/furniture/" + name + ".png";
    for (const list of Object.values((window.HADES_MAPS || {}).furniture || {})) for (const f of list) for (const p of f.pictures) if (!/^\.\.\/tiles\/|lake squares/.test(p)) load(FURN_ART(p));
    function makeFurniture() {
        const sizes = (window.HADES_MAPS || {}).pictureSizes || {};
        furn = (L.furniture || []).filter(f => !f.pictures.some(p => /^\.\.\/tiles\/|lake squares/.test(p))).map(f => {
            const pics = f.pictures, lit = pics.find(p => /-lit$/.test(p)), out = pics.find(p => /-out$/.test(p)), bloomPic = pics.find(p => /in-bloom$/.test(p));
            const base = out || pics.find(p => p !== bloomPic) || pics[0], blocks = f.kind === "blocks", wall = !blocks && f.y === 0;
            const sq = [];
            for (let y = Math.floor(f.y); y < Math.ceil(f.y + f.h); y++) for (let x = Math.floor(f.x); x < Math.ceil(f.x + f.w); x++) sq.push(y * W + x);
            return {
                name: f.piece,
                x: f.x,
                y: f.y,
                w: f.w,
                h: f.h,
                kind: blocks ? "block" : wall ? "wall" : "floor",
                base: base,
                lit: lit || null,
                bloom: bloomPic || null,
                size: sizes[base] || [ f.w, f.h ],
                flip: /hers$/.test(base),
                at: Math.floor(f.y) * W + Math.floor(f.x),
                sq: sq
            };
        });
    }
    function drawPiece(f) {
        const im = art(FURN_ART(f.lit && torchLit(f.at) ? f.lit : f.base));
        if (!im) return;
        const put = (pic, alpha) => {
            const p = art(FURN_ART(pic));
            if (!p || alpha <= 0) return;
            let x, y, w, h;
            if (f.kind === "block") {
                w = f.size[0] * T;
                h = f.size[1] * T;
                x = (f.x + f.w / 2) * T - w / 2;
                y = (f.y + f.h) * T - h;
            } else {
                const k = Math.min(f.w / f.size[0], f.h / f.size[1]);
                w = f.size[0] * k * T;
                h = f.size[1] * k * T;
                x = (f.x + f.w / 2) * T - w / 2;
                y = (f.y + f.h / 2) * T - h / 2;
            }
            ctx.save();
            ctx.globalAlpha *= alpha;
            if (f.flip) {
                ctx.translate(x + w, y);
                ctx.scale(-1, 1);
                ctx.drawImage(p, 0, 0, w, h);
            } else ctx.drawImage(p, x, y, w, h);
            ctx.restore();
        };
        put(f.lit && torchLit(f.at) ? f.lit : f.base, 1);
        if (f.bloom) {
            const k = Math.max(...f.sq.map(bloomK));
            if (k > 0) put(f.bloom, Math.min(1, k * 1.4));
        }
    }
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
    const PIECES = window.PIECES || {};
    const PASS = {
        walk: "floor",
        block: "wall",
        push: "wall",
        hop: "fence",
        lake: "pond",
        shrine: "shrine",
        pen: "pen",
        mud: "mud"
    };
    const KIND = Object.fromEntries(Object.entries(PIECES).map(([k, p]) => [ k, PASS[p.pass] || "floor" ]));
    let penBox = null;
    const together = () => phase === "together";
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
    let PUSHW = null, hopT = null, mapVer = 0;
    function makePush() {
        const keyStatic = [];
        L.map.forEach((row, y) => [ ...row ].forEach((c, x) => {
            if (PIECES[c] && PIECES[c].keep) keyStatic.push(y * W + x);
        }));
        const live = () => goats.filter(g => g.st !== "saved");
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
            maybeOpen: () => false,
            dynGroup: () => null,
            floorOK: i => [ "floor", "mud" ].includes(grid[i]),
            goatTiles: () => live().map(g => idx(g.x, g.y)),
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
            canClear: (t, dx, dy) => (!onTile(t).length || !!backOff(t, dx, dy)) && !pushBodies().some(o => idx(o.x, o.y) === t),
            clear: (t, dx, dy) => {
                const b = backOff(t, dx, dy);
                for (const g of onTile(t)) g.shove = {
                    x: b.x + (Math.random() - .5) * .3,
                    y: b.y + (Math.random() - .5) * .2,
                    t: 0
                };
            },
            allow: () => true,
            keys: () => TR ? [ ...keyStatic, ...TR.keys() ] : keyStatic,
            say: say,
            pop: pop,
            moved: (a, b) => {
                if (TR) {
                    if (TR.hidden.has(a)) shake = .12;
                    TR.moved(a);
                }
                mapChanged();
            }
        });
        L.map.forEach((row, y) => [ ...row ].forEach((c, x) => {
            if (PIECES[c] && PIECES[c].pass === "push") PUSHW.add(y * W + x, "floor");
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
    const pushBodies = () => [ hades, per && !per.gone && per, cerb ].filter(o => o && o.x != null).map(o => ({
        x: o.x,
        y: o.y,
        r: .32
    }));
    const inPalace = x => x <= palaceEnd;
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
        hades = null;
        per = null;
        cerb = null;
        dog = null;
        cake = null;
        scene = null;
        bloom = new Float32Array(W * H);
        deco = new Map;
        litAt = new Map;
        const D = L.decor || {};
        doors = D.doors ? {
            x: D.doors[0],
            y: D.doors[1]
        } : null;
        palaceEnd = 0;
        L.map.forEach(r => {
            const k = r.indexOf("D");
            if (k > palaceEnd) palaceEnd = k;
        });
        if (!palaceEnd) palaceEnd = L.map[0].lastIndexOf("#");
        L.map.forEach((row, y) => [ ...row ].forEach((c, x) => {
            const i = y * W + x;
            grid[i] = KIND[c] || "floor";
            const pc = PIECES[c] || {};
            look[i] = pc.look || null;
            if (pc.who === "shepherd") hero = {
                x: x + .5,
                y: y + .5,
                vx: 0,
                vy: 0,
                face: -1,
                walk: 0,
                lift: 0
            };
            if (pc.who === "goat") goats.push({
                x: x + .5,
                y: y + .5,
                fear: 0,
                st: "idle",
                t: 0,
                face: Math.random() < .5 ? -1 : 1,
                grace: 0,
                stuck: 0,
                id: goats.length,
                fur: 0
            });
            if (pc.who === "hades") hades = {
                x: x + .5,
                y: y + .5,
                sx: x,
                sy: y,
                tx: x,
                ty: y,
                px: -1,
                py: -1,
                face: 1,
                gone: false,
                home: null
            };
            if (pc.who === "cake") cake = {
                x: x + .5,
                y: y + .5,
                sx: x,
                sy: y
            };
        }));
        for (const [kind, list] of Object.entries(D)) if (kind !== "doors") for (const [x, y] of list) deco.set(y * W + x, kind);
        makeFurniture();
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
        cakeHeld = false;
        mapVer = 0;
        if (cake) {
            cake.x = cake.sx + .5;
            cake.y = cake.sy + .5;
            cake.gone = false;
        }
        makePush();
        phase = "alone";
        phaseT = L.alone;
        levelT = L.time;
        flipFx = 0;
        heroTile = -1;
        usedShrines = new Set;
        if (hades) {
            hades.home = homeAround(hades, L.hades.range);
            pickStep(hades, hades.home);
        }
        dogInit();
        fenceTip = {
            shown: 0,
            t: 0,
            text: ""
        };
        lastHop = -99;
        pom = {
            due: true,
            said: false,
            t: 0
        };
        souls = window.SOULS ? SOULS.place((x, y) => tileAt(x, y) === "pond", W, H) : [];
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
    let stop = null, stopShown = 0;
    function checkStop() {
        if (!cerb || cerb.met || scene) return;
        const R = L.cerberus.radius;
        if (!heard.has("hear") && dist(cerb, hero) < 8) speak("hear", cerb);
        const meet = dist(cerb, hero) < R + 2 && canHear(hero, cerb) || flock.some(g => dist(g, cerb) < R + 1);
        if (!meet) return;
        cerb.met = true;
        heard.add("woof");
        heard.add("rule");
        stopShown++;
        if (HEADLESS) return;
        talk = null;
        talkQ = [];
        stop = {
            t: 0,
            first: makeLine("woof", cerb),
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
        talk = null;
        talkQ = [];
        heard = new Set;
        opn = null;
        fin = null;
        dark = 0;
        lit = true;
        if (withIntro) {
            beginOpen();
            layout();
            zeroTilt();
            return;
        }
        state = "play";
        layout();
        zeroTilt();
    }
    const HEADLESS = typeof process === "object" && !!(process && process.versions && process.versions.node);
    const smooth = k => {
        k = Math.max(0, Math.min(1, k));
        return k * k * (3 - 2 * k);
    };
    let opn = null, told = false;
    const TORCH = {
        first: .9,
        each: .2,
        fade: 2.4
    };
    function torches() {
        const o = [];
        for (let i = 0; i < W * H; i++) if (look[i] === "flame" || deco.get(i) === "lamp") o.push(i);
        for (const f of furn) if (f.lit && !o.includes(f.at)) o.push(f.at);
        const h = hades || hero;
        return o.sort((a, b) => Math.hypot(a % W - h.x, (a / W | 0) - h.y) - Math.hypot(b % W - h.x, (b / W | 0) - h.y));
    }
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
            power: null
        };
        dark = 1;
        lit = false;
        litAt = new Map;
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
            if (b.act === "power" && !opn.power) {
                opn.power = b.t0;
                torches().forEach((k, n) => litAt.set(k, b.t0 + TORCH.first + n * TORCH.each));
                for (let k = 0; k < 12; k++) puffs.push({
                    x: hades.x,
                    y: hades.y - .3,
                    vx: Math.cos(k * .52) * 2,
                    vy: Math.sin(k * .52) * 1.4 - .6,
                    life: .9,
                    teal: true
                });
                shake = .3;
            }
        }
        const b = beat();
        if (!opn.said && opn.t >= b.t0 + (b.wait || 0)) {
            opn.said = true;
            const s = SPEECH.lines[b.line];
            speakNow(b.line, s && s.who === "hades" ? hades : null, b.t1 - opn.t - .25);
        }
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
        if (opn.power != null) {
            dark = 1 - smooth((t - opn.power - TORCH.first) / TORCH.fade);
            for (const [i, at] of litAt) if (t0 < at && t >= at) {
                const x = i % W + .5, y = (i / W | 0) + .5;
                for (let k = 0; k < 5; k++) puffs.push({
                    x: x,
                    y: y - .3,
                    vx: Math.cos(k * 1.26) * 1.1,
                    vy: Math.sin(k * 1.26) * 1.1 - .6,
                    life: .6,
                    teal: true
                });
                voiceNote("harp", (litAt.size + [ ...litAt.keys() ].indexOf(i)) % 5);
            }
        } else dark = 1;
        if (talk) stepTalk(dt);
    }
    function endOpen() {
        if (state !== "open") return;
        opn = null;
        told = true;
        loadLevel(level);
        dark = 0;
        lit = true;
        state = "play";
        talk = null;
        talkQ = [];
        keys.clear();
        layout();
        zeroTilt();
        input.tx = input.ty = 0;
    }
    function skipOpen() {
        if (state === "open") endOpen();
    }
    const torchLit = i => state !== "open" || !opn || litAt.has(i) && opn.t >= litAt.get(i);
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
        const b = beat(), t = opn.t, god = hades || hero;
        if (b.see === "map") {
            const k = smooth((t - b.t0) / (b.t1 - b.t0)), z = .5 + (GODZ - .5) * smooth(((t - b.t0) / (b.t1 - b.t0) - .6) / .4), half = VW / 2 / z, end = godView(god).x;
            return {
                x: Math.max(half, W * T - VW / 2 / .5) * (1 - k) + end * k,
                y: H * T / 2 + (godView(god).y - H * T / 2) * smooth(((t - b.t0) / (b.t1 - b.t0) - .6) / .4),
                z: z
            };
        }
        if (b.see === "goats") {
            const e = smooth((t - b.t0) / (b.t1 - b.t0)), a = god.x, z = GODZ + (1 - GODZ) * smooth(e * 3);
            return {
                ...clampView({
                    x: a + (hero.x - a) * e,
                    y: H / 2
                }),
                z: z
            };
        }
        const to = b.see === "god" ? godView(god) : clampView(hero), over = b.see === "god" ? .8 : 1.8;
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
        ctx.fillStyle = "#62f8d5";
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
    let bloom = new Float32Array(0);
    const bloomK = i => bloom[i] || 0;
    const perHere = () => !!per && !per.gone && !(scene && scene.hidePer);
    const inCircle = o => perHere() && Math.hypot(o.x - per.x, o.y - per.y) <= L.persephone.radius;
    function stepBloom(dt) {
        if (bloom.length !== W * H) bloom = new Float32Array(W * H);
        const on = perHere(), r = L.persephone.radius, up = dt / BLOOM.on, down = dt / BLOOM.off;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const i = y * W + x, a = on && Math.hypot(x + .5 - per.x, y + .5 - per.y) <= r;
            bloom[i] = a ? Math.min(1, bloom[i] + up) : Math.max(0, bloom[i] - down);
        }
    }
    function stepFur() {
        for (const g of goats) {
            const f = inCircle(g);
            if (f !== !!g.fur) {
                g.fur = f;
                if (state === "play") {
                    for (let k = 0; k < 5; k++) puffs.push({
                        x: g.x,
                        y: g.y - .2,
                        vx: Math.cos(k * 1.26) * 1,
                        vy: Math.sin(k * 1.26) * 1 - .5,
                        life: .45,
                        teal: !f
                    });
                    if (f && g.st === "follow") speak("bloom", null);
                }
            }
        }
    }
    function startScene(k) {
        if (k === "leave") scene = {
            k: k,
            t: 0,
            at: {
                x: per.x,
                y: per.y
            }
        }; else scene = {
            k: k,
            t: 0,
            at: {
                x: hades.x,
                y: hades.y
            },
            to: {
                x: L.persephone.at[0] + .5,
                y: L.persephone.at[1] + .5
            }
        };
    }
    const LEAVE = [ SCENE.kiss, SCENE.kiss + SCENE.leave, SCENE.kiss + SCENE.leave + SCENE.heart, SCENE.kiss + SCENE.leave + SCENE.heart + SCENE.smoke ];
    const FETCH = [ SCENE.heart * .8, SCENE.heart * .8 + SCENE.smoke, SCENE.heart * .8 + SCENE.smoke + SCENE.back ];
    const sayOnce = (id, at) => {
        if (heard.has(id) || !SPEECH.lines[id]) return;
        speakNow(id, at, null);
    };
    const tealPuff = (x, y, n = 10) => {
        for (let k = 0; k < n; k++) puffs.push({
            x: x,
            y: y - .3,
            vx: Math.cos(k * 6.28 / n) * 1.6,
            vy: Math.sin(k * 6.28 / n) * 1.2 - .7,
            life: .9,
            teal: true
        });
    };
    function stepScene(dt) {
        const s = scene, t0 = s.t;
        s.t += dt;
        const at = k => t0 < k && s.t >= k;
        if (s.k === "leave") {
            if (t0 === 0) {
                tealPuff(s.at.x + .5, s.at.y);
                hades.x = s.at.x + .55;
                hades.y = s.at.y;
                hades.face = -1;
            }
            if (at(LEAVE[0])) {
                for (let k = 0; k < 10; k++) puffs.push({
                    x: per.x,
                    y: per.y - .4,
                    vx: Math.cos(k * .63) * 1.4,
                    vy: Math.sin(k * .63) * 1.4 - .9,
                    life: .9,
                    pink: true
                });
                per.gone = true;
                s.hidePer = true;
                flipFx = 1.4;
            }
            if (at(LEAVE[1])) sayOnce("heartbreak", hades);
            if (at(LEAVE[2])) {
                tealPuff(hades.x, hades.y, 12);
                hades.gone = true;
            }
            if (s.t >= LEAVE[3]) {
                const h = hades;
                h.gone = false;
                h.x = h.sx + .5;
                h.y = h.sy + .5;
                h.tx = h.sx;
                h.ty = h.sy;
                h.px = h.py = -1;
                tealPuff(h.x, h.y, 8);
                per = null;
                scene = null;
                phase = "alone";
                phaseT = L.alone;
                say("Persephone went back up. Hades is alone, so nothing grows.");
            }
        } else {
            if (t0 === 0) sayOnce("fetch", hades);
            if (at(FETCH[0])) {
                tealPuff(hades.x, hades.y, 12);
                hades.gone = true;
            }
            if (at(FETCH[1])) {
                tealPuff(s.to.x, s.to.y, 14);
                flipFx = 1.4;
                s.hug = true;
            }
            if (s.t >= FETCH[2]) {
                const [px, py] = L.persephone.at;
                per = {
                    x: px + .5,
                    y: py + .5,
                    tx: px,
                    ty: py,
                    px: -1,
                    py: -1,
                    face: -1,
                    gone: false,
                    home: null
                };
                per.home = homeAround({
                    x: px + .5,
                    y: py + .5
                }, L.persephone.range);
                pickStep(per, per.home);
                Object.assign(hades, {
                    gone: false,
                    x: px + .5,
                    y: py + .5,
                    face: -1,
                    back: true
                });
                scene = null;
                phase = "together";
                phaseT = L.together;
                sayOnce("back", per);
                say("Persephone is back! Near her, things grow.");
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
        const his = g => g.st === "kept" || g.st === "chased";
        return {
            cerberus: by(his),
            out: by(g => g.st !== "saved" && !his(g))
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
        scene = null;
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
            ctx.fillStyle = `rgba(22,18,50,${.34 * smooth(f.t / f.pan)})`;
            ctx.fillRect(0, BH, VW, VH);
            for (const p of f.pale) {
                const k = Math.max(0, Math.min(1, (f.t - p.at) / .5));
                if (!k) continue;
                const q = toScreen(p.x, p.y), z = T * ENDZ;
                ctx.globalAlpha = k * (.38 + .1 * Math.sin(time * 2.4 + p.x * 9));
                drawFeet(sprite("bonesIdle"), q.x, q.y + z * .32, z * ASSETS.tall.goat, false);
                ctx.globalAlpha = 1;
            }
        }
        for (const p of f.fall || []) {
            const x = p.x * VW + Math.sin(p.r) * T * .3, y = BH + p.y * VH, r = T * .1;
            ctx.fillStyle = [ "#62f8d5", "#ffffff", "#ff7aa8" ][p.c];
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
            const bounce = t < .35 ? .6 + Math.sin(t / .35 * 2.1) * .52 : 1, font = s => `800 ${s}px Fredoka, Inter, system-ui, sans-serif`;
            const fb = Math.max(16, Math.min(24, T * .34)), bh = Math.max(46, fb * 2.4), yMax = BH + VH - T * 1.15, yTop = BH + VH * .32;
            const lay = k => {
                let fs = VH * .15 * k;
                ctx.font = font(fs);
                fs *= Math.min(1, room / ctx.measureText(big).width);
                let rows = [ big ];
                if (fs < VH * .1 * k) {
                    const ws = big.split(" "), h = Math.ceil(ws.length / 2);
                    rows = [ ws.slice(0, h).join(" "), ws.slice(h).join(" ") ];
                    fs = VH * .15 * k;
                    ctx.font = font(fs);
                    fs *= Math.min(1, room / Math.max(...rows.map(r => ctx.measureText(r).width)));
                }
                let f2 = Math.max(15 * k, Math.min(fs * .62, VH * .085 * k));
                ctx.font = `700 ${f2}px Inter, system-ui, sans-serif`;
                f2 *= Math.min(1, room / ctx.measureText(small).width);
                let y = rows.length * fs * .55 + f2 * .8;
                const ys = y, lines = [], fm = Math.max(12 * k, Math.min(fs * .4, VH * .055 * k));
                if (words.more) {
                    ctx.font = `600 ${fm}px Inter, system-ui, sans-serif`;
                    const line = [ "" ];
                    for (const wd of words.more.split(" ")) {
                        const c = (line[line.length - 1] + " " + wd).trim();
                        if (ctx.measureText(c).width > room) line.push(wd); else line[line.length - 1] = c;
                    }
                    y += fm * .5;
                    for (const r of line) {
                        y += fm * 1.25;
                        lines.push({
                            r: r,
                            y: y
                        });
                    }
                }
                const by = y + (words.more ? fm : f2) * 1.3;
                return {
                    fs: fs,
                    rows: rows,
                    f2: f2,
                    fm: fm,
                    ys: ys,
                    lines: lines,
                    by: by,
                    top: -((rows.length - 1) / 2 * fs * 1.02 + fs * .6),
                    bottom: by + bh
                };
            };
            let L = lay(1), y0 = yTop;
            if (y0 + L.bottom > yMax) for (let k = 1; k > .49; k -= .05) {
                L = lay(k);
                y0 = Math.max(BH + 4 - L.top, Math.min(yTop, yMax - L.bottom));
                if (y0 + L.bottom <= yMax) break;
            }
            const {fs: fs, rows: rows} = L;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.lineJoin = "round";
            ctx.save();
            ctx.translate(cx, y0);
            ctx.scale(bounce, bounce);
            ctx.font = font(fs);
            ctx.lineWidth = fs * .2;
            ctx.strokeStyle = "#0b0805";
            ctx.fillStyle = "#62f8d5";
            rows.forEach((r, i) => {
                const y = (i - (rows.length - 1) / 2) * fs * 1.02;
                ctx.strokeText(r, 0, y);
                ctx.fillText(r, 0, y);
            });
            ctx.restore();
            let f2 = L.f2, y1 = y0 + L.ys;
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
                f2 = L.fm;
                ctx.font = `600 ${f2}px Inter, system-ui, sans-serif`;
                ctx.lineWidth = f2 * .3;
                ctx.globalAlpha = Math.max(0, Math.min(1, (t - .9) / .3));
                for (const {r: r, y: y} of L.lines) {
                    y1 = y0 + y;
                    ctx.strokeText(r, cx, y1);
                    ctx.fillText(r, cx, y1);
                }
            }
            if (f.t >= f.ready) {
                const h = bh, k = Math.min(1, (f.t - f.ready) / .25);
                ctx.globalAlpha = k;
                ctx.font = `700 ${fb}px Inter, system-ui, sans-serif`;
                const w = ctx.measureText(ENDING.button).width + h * 1.1, y = y0 + L.by;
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
    const TIP = window.TIPS || {
        fence: "Goats can't jump fences."
    }, TIP_SECS = 2.8;
    let fenceTip = {
        shown: 0,
        t: 0,
        text: ""
    }, lastHop = -99;
    function showTip(text, firstOnly) {
        if (firstOnly && fenceTip.shown) return;
        fenceTip.shown++;
        fenceTip.text = text;
        fenceTip.t = TIP_SECS;
    }
    function drawTip() {
        if (!fenceTip.t || state !== "play" || stop) return;
        const k = Math.min(1, fenceTip.t / .3, (TIP_SECS - fenceTip.t) / .15 + .2);
        const fs = Math.max(13, Math.min(20, T * .36));
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, k));
        ctx.font = `800 ${fs}px Inter, system-ui, sans-serif`;
        const tw = ctx.measureText(fenceTip.text).width + fs * 1.6, th = fs * 1.9, hp = toScreen(hero.x, hero.y);
        const x = Math.max(6, Math.min(VW - tw - 6, hp.x - tw / 2));
        let y = hp.y - T * 1.35 - th;
        if (y < BH + fs * 4.2) y = hp.y + T * .75;
        ctx.fillStyle = "#fbf6e6";
        ctx.strokeStyle = "#0b0805";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(x, y, tw, th, th / 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#1d1b18";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(fenceTip.text, x + tw / 2, y + th / 2 + 1);
        ctx.restore();
    }
    let pom = {
        due: true,
        said: false,
        t: 0
    };
    const onScreen = o => {
        const p = toScreen(o.x, o.y);
        return p.x > T * .3 && p.x < VW - T * .3 && p.y > BH && p.y < BH + VH;
    };
    function stepPom(dt) {
        if (!pom.due || stop) return;
        pom.t += dt;
        const g = dark <= 0 && goats.find(o => o.st !== "saved" && !o.fur && onScreen(o));
        if (g) {
            pom.due = false;
            pom.said = true;
            pom.goat = g.id;
            pom.at = levelT;
            heard.delete("pomShep");
            speakNow("pomShep", hero, null);
            speak("goal", null);
        } else if (pom.t > 3) speak("goal", null);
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
    let dog = null, dogP = null, gateIdx = -1;
    const dogTile = i => i >= 0 && i < W * H && walks(grid[i]) && !(PUSHW && PUSHW.has(i)) && i !== gateIdx && i % W > palaceEnd;
    function bfs(from, ok) {
        const d = new Array(W * H).fill(1e9), q = [].concat(from).filter(i => i >= 0);
        for (const i of q) d[i] = 0;
        for (let k = 0; k < q.length; k++) {
            const c = q[k], cx = c % W, cy = c / W | 0;
            for (const [dx, dy] of [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ]) {
                const nx = cx + dx, ny = cy + dy, n = ny * W + nx;
                if (nx < 0 || ny < 0 || nx >= W || ny >= H || d[n] <= d[c] + 1 || !ok(n) || dogP && CERBERUS.edgeBlocked(dogP, c, n)) continue;
                d[n] = d[c] + 1;
                q.push(n);
            }
        }
        return d;
    }
    const at = o => idx(o.x, o.y);
    function downhill(o, f, to) {
        const c = at(o), cx = c % W, cy = c / W | 0;
        let best = null, bd = f[c];
        for (const [dx, dy] of [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ]) {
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
    function scatterSpot(g, from) {
        const s = at(g), d = new Map([ [ s, 0 ] ]), q = [ s ];
        let best = s, bd = -1;
        for (let k = 0; k < q.length; k++) {
            const c = q[k], n0 = d.get(c);
            if (n0 >= 2) {
                const v = Math.hypot(c % W + .5 - from.x, (c / W | 0) + .5 - from.y) + Math.random() * .6;
                if (v > bd) {
                    bd = v;
                    best = c;
                }
            }
            if (n0 >= 4) continue;
            for (const [dx, dy] of [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ]) {
                const n = c + dy * W + dx;
                if (!d.has(n) && !goatBlocks(grid[n]) && !safeTile(grid[n]) && !(PUSHW && PUSHW.has(n)) && !(dogP && (CERBERUS.edgeBlocked(dogP, c, n) || dogP.inSq(n % W, n / W | 0)))) {
                    d.set(n, n0 + 1);
                    q.push(n);
                }
            }
        }
        return {
            x: best % W + .5,
            y: (best / W | 0) + .5
        };
    }
    function scatter(g, from) {
        g.st = "scatter";
        g.spot = scatterSpot(g, from);
        g.t = L.cerberus.scatter;
        g.fear = Math.min(90, g.fear + 30);
    }
    function respawnCake() {
        const y = L.map.findIndex(r => [ ...r ].some(c => (PIECES[c] || {}).who === "cake"));
        if (y < 0) return;
        const x = [ ...L.map[y] ].findIndex(c => (PIECES[c] || {}).who === "cake");
        cake = {
            x: x + .5,
            y: y + .5,
            sx: x,
            sy: y,
            fresh: true
        };
        for (let k = 0; k < 8; k++) puffs.push({
            x: cake.x,
            y: cake.y - .2,
            vx: Math.cos(k * .785) * 1.3,
            vy: Math.sin(k * .785) * 1.3 - .5,
            life: .7
        });
        say("A new honey cake waits in Hades' house.");
        speak("cakeAgain", null);
    }
    function dogInit() {
        gateIdx = penBox ? (() => {
            const g = PENS.gateAt(penBox);
            return g.y * W + g.x;
        })() : -1;
        dogP = L.dogPen ? CERBERUS.pen(L.dogPen, W) : null;
        dog = null;
        cerb = null;
        if (!dogP) return;
        dog = CERBERUS.create({
            pen: dogP,
            cfg: L.cerberus,
            W: () => W,
            H: () => H,
            grid: i => grid[i],
            dogTile: dogTile,
            goatPass: i => !goatBlocks(grid[i]) && !(PUSHW && PUSHW.has(i)),
            goats: () => goats,
            hero: () => hero,
            flock: () => flock,
            safe: i => safeTile(grid[i]),
            pace: o => groundPace(o),
            goatMove: goatMove,
            scatter: scatter,
            cakeHeld: () => cakeHeld,
            cakeExists: () => !!cake && !cake.gone,
            eatCake: () => {
                cakeHeld = false;
                cake = null;
            },
            respawnCake: respawnCake,
            mapVer: () => mapVer,
            on: dogSaid
        });
        cerb = dog.c;
    }
    function dogSaid(ev, a, b, c) {
        if (ev === "took") {
            pop(a.x, a.y, "woof!");
            voiceNote("woof", 0);
            say("Cerberus is chasing a goat into his pen.");
            speak("herd", cerb);
        } else if (ev === "kept") {
            if (b) for (let k = 0; k < 6; k++) puffs.push({
                x: a.x,
                y: a.y,
                vx: Math.cos(k * 1.05) * 1.2,
                vy: Math.sin(k * 1.05) * 1.2 - .8,
                life: .7
            });
            say(`Cerberus has ${c} in his pen.`);
        } else if (ev === "bark") {
            if (a) {
                popBig(cerb.x, cerb.y - .4, "WOOF!");
                shake = .3;
                voiceNote("woof", 1);
                say(`Cerberus barked and ${a} of your goat${a === 1 ? "" : "s"} scattered! Bring him the honey cake.`);
                speak("nocake", cerb);
            }
        } else if (ev === "growl") {
            voiceNote("woof", 2);
        } else if (ev === "fed") {
            popBig(cerb.x, cerb.y - .5, "nom nom");
            shake = .2;
            say(a ? `Cerberus is eating the honey cake. Lead your ${a} goat${a === 1 ? "" : "s"} out of his pen!` : "Cerberus is eating the honey cake.");
            speak("nap", cerb);
        } else if (ev === "sleep") {
            popBig(cerb.x, cerb.y - .5, "Z z z");
            if (goats.some(g => g.st === "idle" && dogP.inside(g))) speak("napOut", null);
        } else if (ev === "waking") popBig(cerb.x, cerb.y - .5, "WOOF?"); else if (ev === "wake") {
            heard.delete("wakeHerd");
            if (a) speak("wakeHerd", cerb);
            say(a ? `Cerberus woke up. ${a} goat${a === 1 ? " is" : "s are"} stuck in his pen again.` : "Cerberus woke up and is on guard again.");
        }
    }
    const asleep = () => !!dog && dog.asleep();
    const busyDog = () => !dog || dog.busy();
    const keptCount = () => dog ? dog.keptCount() : 0;
    function feed() {
        if (dog) dog.feed();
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
        if (scene) {
            stepScene(dt);
            return;
        }
        if ((levelT -= dt) <= 0) {
            levelT = 0;
            updateHud();
            beginEnd(true);
            return;
        }
        if ((phaseT -= dt) <= 0) {
            startScene(together() ? "leave" : "fetch");
            return;
        }
        flipFx = Math.max(0, flipFx - dt);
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
        if (dogP && CERBERUS.crossed(dogP, hero.prev || hero, hero)) {
            hero.hopK = 1;
            lastHop = time;
            showTip(TIP.fence, true);
        }
        if (onFence && !hero.wasOn) {
            lastHop = time;
            showTip(TIP.fence, true);
        }
        hero.wasOn = onFence;
        hero.prev = {
            x: hero.x,
            y: hero.y
        };
        hero.hopK = Math.max(0, (hero.hopK || 0) - dt / .35);
        hero.lift += ((onFence ? 1 : 0) + Math.sin((hero.hopK || 0) * Math.PI) * .9 - hero.lift) * Math.min(1, dt * 14);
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
        if (hades && !hades.gone) {
            if (hades.back) {
                const f = bfs(hades.sy * W + hades.sx, i => walks(grid[i]) && !PUSHW.has(i)), i = at(hades);
                if (f[i] >= 1e9 || f[i] === 0) {
                    hades.back = false;
                    hades.tx = Math.floor(hades.x);
                    hades.ty = Math.floor(hades.y);
                    hades.px = hades.py = -1;
                } else {
                    const tg = downhill(hades, f, {
                        x: hades.sx + .5,
                        y: hades.sy + .5
                    }), dx = tg.x - hades.x, dy = tg.y - hades.y, d = Math.hypot(dx, dy), mv = L.hades.speed * 2 * dt;
                    if (d <= mv) {
                        hades.x = tg.x;
                        hades.y = tg.y;
                    } else {
                        hades.x += dx / d * mv;
                        hades.y += dy / d * mv;
                    }
                    if (Math.abs(dx) > .02) hades.face = Math.sign(dx);
                    hades.moving = true;
                }
            } else {
                const x0 = hades.x, y0 = hades.y;
                stroll(hades, L.hades.speed * (together() ? 1 : .6), dt, hades.home);
                hades.moving = Math.hypot(hades.x - x0, hades.y - y0) > 1e-4;
            }
        }
        if (per && !per.gone) {
            const x0 = per.x, y0 = per.y;
            stroll(per, L.persephone.speed, dt, per.home);
            per.moving = Math.hypot(per.x - x0, per.y - y0) > 1e-4;
        }
        stepFur();
        if (cake && !cakeHeld && !cake.gone && dist(hero, cake) < CAKE_REACH) {
            cakeHeld = true;
            pop(hero.x, hero.y - .6, "honey cake!");
            say("You found the honey cake. Walk into Cerberus' ring to feed it to him.");
            speak("cake", hades && !hades.gone ? hades : null);
        }
        if (dog) dog.step(dt);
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
            if (g.st === "chased" || g.st === "kept") {
                if (g.st === "kept" && dist(g, hero) < TUNE.pickup) {
                    pop(g.x, g.y, "grr");
                    speak("mine", cerb);
                }
                dog.stepGoat(g, dt);
                continue;
            }
            g.grace = Math.max(0, g.grace - dt);
            const tile = tileAt(g.x, g.y);
            if (g.st === "shrine") continue;
            if (g.st === "scatter") {
                const dx = g.spot.x - g.x, dy = g.spot.y - g.y, d = Math.hypot(dx, dy);
                if (d > .03) {
                    const mv = Math.min(d, 3.4 * dt * groundPace(g));
                    goatMove(g, dx / d * mv, dy / d * mv);
                    if (Math.abs(dx) > .05) g.face = Math.sign(dx);
                }
                if ((g.t -= dt) <= 0 || d <= .03) {
                    g.st = "idle";
                    g.fear = Math.min(g.fear, 40);
                }
                continue;
            }
            g.fear = Math.max(0, Math.min(100, g.fear - (tile === "shrine" ? TUNE.shrineRate : TUNE.calmRate) * dt));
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
                    const fenceNear = [ [ 0, 0 ], [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ].some(([ox, oy]) => tileAt(g.x + ox, g.y + oy) === "fence") || time - lastHop < 5;
                    say(fenceNear ? "Goats can't jump fences. Go back the long way." : "A goat lost the trail. Go back for it.");
                    if (fenceNear) showTip(TIP.fence);
                }
            }
        }
        updateHud();
        stepGuide(dt);
        stepPom(dt);
        fenceTip.t = Math.max(0, fenceTip.t - dt);
        if (homeCount() >= goal && !flock.length) gateShut = .001;
    }
    function moveAxis(o, ax, d, r, blocks, bounce) {
        const px0 = Math.floor(o.x - r), px1 = Math.floor(o.x + r), py0 = Math.floor(o.y - r), py1 = Math.floor(o.y + r);
        o[ax] += d;
        const x0 = Math.floor(o.x - r), x1 = Math.floor(o.x + r), y0 = Math.floor(o.y - r), y1 = Math.floor(o.y + r);
        for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
            if (!blocks(tileAt(tx, ty), tx, ty) || tx >= px0 && tx <= px1 && ty >= py0 && ty <= py1) continue;
            const v = bounce ? ax === "x" ? o.vx : o.vy : 0;
            if (ax === "x") o.x = d > 0 ? tx - r - 1e-4 : tx + 1 + r + 1e-4; else o.y = d > 0 ? ty - r - 1e-4 : ty + 1 + r + 1e-4;
            if (bounce) {
                if (ax === "x") o.vx = 0; else o.vy = 0;
            }
            return Math.abs(v);
        }
        return 0;
    }
    const goatStop = (t, x, y) => goatBlocks(t) || !!dog && dog.blocksGoat(x, y);
    function goatMove(g, dx, dy) {
        for (const [ax, d] of [ [ "x", dx ], [ "y", dy ] ]) {
            const o = g[ax];
            moveAxis(g, ax, d, TUNE.goatR, goatStop, false);
            if (dogP) CERBERUS.clamp(dogP, g, ax, o, TUNE.goatR);
        }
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
        const u = guide, out = goats.filter(g => [ "idle", "scatter", "fainted" ].includes(g.st)), held = keptCount();
        const near = l => l.slice().sort((a, b) => dist(a, hero) - dist(b, hero))[0], pen = {
            x: penBox.x + penBox.w / 2,
            y: penBox.y + penBox.h / 2
        };
        let stage = "", at = null, face = null;
        if (out.length && !flock.length) {
            stage = "find";
            at = near(out);
            face = "goat";
        } else if (held && !out.length && !busyDog()) {
            if (cakeHeld) {
                stage = "feed";
                at = cerb;
                face = "cerberus";
            } else if (cake) {
                stage = "fetchCake";
                at = cake;
                face = "cake";
            }
        } else if (flock.length && !out.length && !held) {
            stage = "home2";
            at = pen;
            face = "pen";
        }
        const mark = stage + flock.length + "," + homeCount() + "," + held + "," + cakeHeld;
        if (mark !== u.mark) {
            const same = stage === u.stage;
            u.mark = mark;
            u.t = 0;
            u.stage = stage;
            u.next = same ? Math.max(u.next, GUIDE.arrow) : stage === "find" ? GUIDE.find : 1.5;
        }
        const by = at && dist(at, hero) < 3 && (face !== "goat" || canHear(hero, at));
        if (by) u.t = Math.min(u.t, stage === "find" ? 0 : GUIDE.arrow);
        u.t += dt;
        const now = stage === "fetchCake" || stage === "feed";
        u.at = at;
        u.face = face;
        u.show = !!at && !by && (now || u.t > (stage === "find" ? GUIDE.find : GUIDE.arrow));
        if (u.show && face === "goat" && (u.bleat -= dt) <= 0) {
            u.bleat = 4;
            voiceNote("bleat", 0);
        }
        if (held && !cakeHeld && cake && !heard.has("cakeWhere") && (!talk || talk.who === "storyteller")) {
            speak("cakeWhere", null);
        }
        if (talk || talkQ.length) return;
        if (by) u.next = Math.max(u.next, 4); else u.next -= dt;
        if (stage && u.next <= 0 && !by && SPEECH.lines[stage]) {
            u.next = GUIDE.again;
            talk = makeLine(stage, null, {
                out: out.length,
                held: held,
                n: stage === "find" ? out.length : held
            });
        }
    }
    function drawGuide() {
        const u = guide;
        if (state !== "play" || !u || !u.show || !u.at || stop || scene) return;
        const f = u.face === "goat" ? SPEECH.voices.goat.faces.blank : u.face === "cerberus" ? SPEECH.voices.cerberus.faces.plain : null, r = Math.max(15, T * .36), p = toScreen(u.at.x, u.at.y), b = Math.sin(time * 6) * T * .06;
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
        ctx.fillStyle = "#62f8d5";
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
            drawFit(art(u.face === "cake" ? ASSETS.items.cake : ASSETS.pen.gate[0]), x - r * .72, y - r * .72, r * 1.44, r * 1.44);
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
    function updateHud() {
        hud.saved.textContent = homeCount();
        hud.alive.textContent = goats.length;
        hud.total.textContent = goal;
        const s = Math.max(0, Math.ceil(phaseT));
        $("seasonName").textContent = together() ? "Persephone" : "Alone";
        $("seasonTime").textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, "0")}`;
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
        if (state === "play" && scene) return clampView(scene.k === "leave" ? scene.at : scene.t >= FETCH[0] + SCENE.smoke * .5 ? scene.to : scene.at);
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
        ctx.fillStyle = together() ? "#1d3b3a" : "#241c33";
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
        if (cakeHeld) {
            const r = h * .54;
            ctx.fillStyle = "#f2c230";
            ctx.strokeStyle = "#0b0805";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(x + r, y + h / 2, r, 0, 7);
            ctx.fill();
            ctx.stroke();
            drawFit(art(ASSETS.items.cake), x + r * .2, y + h / 2 - r * .8, r * 1.6, r * 1.6);
            x += r * 2 + 6;
        }
        if (keptCount()) x += pill(x, y, h, `Cerberus ${keptCount()}`, "#7a3a12", "#fbf6e6", fs, "#0b0805") + 6;
        const low = phaseT <= 5 || !!scene, label = scene ? scene.k === "leave" ? "Hades alone" : "Persephone!" : together() ? `Persephone ${mmss(phaseT)}` : `Hades alone ${mmss(phaseT)}`;
        x += pill(x, y, h, label, low ? "#62f8d5" : "#140f1f", low ? "#1d1b18" : "#fbf6e6", fs, low ? "#0b0805" : null) + 10;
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
                ctx.fillStyle = g.st === "kept" || g.st === "chased" ? "#e8862a" : "#ff7aa8";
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
    function wallPiece(key, x, y, scale = 1, alpha = 1) {
        const im = art(ASSETS.walls[key]);
        if (!im || alpha <= 0) return;
        const b = ASSETS.wallBox[key] || [ 0, 0, 192, 192 ], k = T * scale / 192;
        const ox = x * T + (T - T * scale) / 2, oy = y * T + T - T * scale;
        if (alpha < 1) {
            ctx.save();
            ctx.globalAlpha *= alpha;
        }
        ctx.drawImage(im, ox + b[0] * k, oy + b[1] * k, b[2] * k, b[3] * k);
        if (alpha < 1) ctx.restore();
    }
    const firstOf = (x, y, c) => L.map[y][x] === c && (x === 0 || L.map[y][x - 1] !== c) && (y === 0 || L.map[y - 1][x] !== c);
    function drawTiles() {
        const A = ASSETS.walls, isWall = (x, y) => grid[y * W + x] === "wall" && !PUSHW.has(y * W + x), under = (x, y) => PUSHW.has(y * W + x) ? PUSHW.under(y * W + x) : grid[y * W + x];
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
            const w = Math.min(palaceEnd + 1, 40), s = pf.width / 40;
            ctx.drawImage(pf, 0, 0, w * s, Math.min(H, 10) * s, 0, 0, w * T, Math.min(H, 10) * T);
        }
        for (const f of furn) if (f.kind === "floor") drawPiece(f);
        const hw = VW / 2 / cam.z + T * 2, hh = VH / 2 / cam.z + T * 2, seen = (x, y) => !((x + 1) * T < cam.x - hw || x * T > cam.x + hw || (y + 1) * T < cam.y - hh || y * T > cam.y + hh);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (look[y * W + x] === "brick" && seen(x, y)) {
            ctx.fillStyle = ASSETS.behind;
            ctx.fillRect(x * T, y * T, T + .5, T + .5);
        }
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const i = y * W + x;
            if (look[i] !== "brick" || !seen(x, y)) continue;
            const d = deco.get(i), k = bloomK(i);
            if (d === "lamp") wallPiece(torchLit(i) ? "lampLit" : "lampOut", x, y); else if (d === "niche") {
                wallPiece("niche", x, y, 1, 1 - k * .6);
                if (k > 0) wallPiece("nicheBloom", x, y, 1, Math.min(1, k * 1.4));
            } else wallPiece(d === "carving" ? "carving" : "brick", x, y);
        }
        for (const f of furn) if (f.kind === "wall") drawPiece(f);
        const isHedge = (x, y) => x >= 0 && y >= 0 && x < W && y < H && look[y * W + x] === "hedge" && bloomK(y * W + x) < .5;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const i = y * W + x;
            if (look[i] !== "hedge" || !seen(x, y)) continue;
            const k = bloomK(i);
            if (k < .9) {
                ctx.save();
                ctx.globalAlpha = 1 - smooth((k - .3) / .6);
                if (window.HEDGE) HEDGE.draw(ctx, isHedge, x, y, T); else {
                    ctx.fillStyle = "#5c1f24";
                    ctx.fillRect(x * T, y * T, T, T);
                }
                ctx.restore();
            }
            if (k > 0) {
                ctx.save();
                ctx.globalAlpha = Math.min(1, k * 1.5);
                drawFit(art(A.hedgeTeal), x * T - T * .05, y * T - T * .05, T * 1.1, T * 1.1);
                ctx.restore();
            }
        }
        const isLake = (x, y) => tileAt(x, y) === "pond";
        if (window.SOULS) {
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (isLake(x, y) && seen(x, y)) SOULS.draw(ctx, isLake, x, y, T);
            SOULS.drawGhosts(ctx, souls, T, time);
        }
        if (doors) drawFit(art(A.doors), doors.x * T, doors.y * T, T * 2, T * 5);
        if (penBox) PENS.drawPen(penBox, gateK);
        if (dogP) CERBERUS.drawPen(ctx, dogP, T, {
            floor: art(ASSETS.pen.floor),
            house: art(ASSETS.dogPen.house),
            rail: art(ASSETS.dogPen.rail),
            post: art(ASSETS.dogPen.post),
            end: art(ASSETS.dogPen.end)
        });
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const i = y * W + x, c = L.map[y][x];
            if (!seen(x, y)) continue;
            const pc = PIECES[c];
            if (pc && pc.art && firstOf(x, y, c)) {
                const [sw, sh] = pc.size || [ 1, 1 ];
                drawFit(art(A[pc.art]), x * T - T * .02, y * T - T * .06, T * (sw + .04), T * (sh + .06));
            }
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
            if (c === "C") {
                const k = bloomK(i);
                wallPiece("column", x, y, 1.25, 1 - smooth(k * 1.4));
                if (k > 0) wallPiece("columnBloom", x, y, 1.25, Math.min(1, k * 1.4));
            }
            if (c === "B") wallPiece(torchLit(i) ? "flameLit" : "flameOut", x, y, 1.25);
            if (grid[i] === "fence") {
                const along = TERRAIN.fenceAlong(tileAt, x, y);
                drawFit(art(along ? ASSETS.pen.up : ASSETS.pen.across), x * T, y * T, T, T);
            }
        }
        if (TR) TR.draw(ctx, T, time);
        if (cake && !cakeHeld && !cake.gone) {
            const b = Math.sin(time * 2.6) * .04;
            shadow(cake.x * T, (cake.y + .3) * T, T * .3);
            drawFit(art(ASSETS.items.cake), (cake.x - .42) * T, (cake.y - .5 + b) * T, T * .84, T * .84);
        }
        PUSHW.draw(ctx, T, i => art(inPalace(i % W) ? A.movablePalace : A.movableGarden));
    }
    function shadow(x, y, r) {
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * .35, 0, 0, 7);
        ctx.fill();
    }
    function drawGoat(g) {
        const x = g.x * T, foot = (g.y + .3) * T, down = g.st === "fainted" || g.joy, sk = g.fur ? "rust" : "bones", h = T * (down ? ASSETS.tall.goatLying : ASSETS.tall.goat);
        if (g.st === "chased") {
            ctx.save();
            ctx.strokeStyle = "#c62839";
            ctx.lineWidth = Math.max(2, T / 16);
            ctx.beginPath();
            ctx.ellipse(x, foot, T * .3, T * .11, 0, 0, 7);
            ctx.stroke();
            ctx.restore();
        }
        shadow(x, foot, T * .3 * (1 - (g.up || 0) * .5));
        const moving = [ "follow", "scatter", "chased", "kept" ].includes(g.st) && Math.hypot(g.x - (g.lx ?? g.x), g.y - (g.ly ?? g.y)) > .002;
        g.lx = g.x;
        g.ly = g.y;
        const scared = g.st === "scatter" || g.fear > 55, im = down ? sprite(sk + "Faint") : scared ? sprite(sk + "Scared") : moving ? sprite(sk + "Walk", time + g.x * .13) : sprite(sk + "Idle");
        const bob = (g.up || 0) * T, jit = scared && !down ? Math.sin(time * 60) * T * .025 : 0;
        if (!drawFeet(im, x + jit, foot - bob, h, g.face < 0)) {
            ctx.fillStyle = "#62f8d5";
            ctx.beginPath();
            ctx.arc(x, foot - h / 2, h / 3, 0, 7);
            ctx.fill();
        }
        if (state !== "play") return;
        if (TR && g.st === "idle" && TR.wants(g) && !TR.free()) TR.drawWant(ctx, T, x, foot - h - T * .06, time); else if (g.st === "idle") {
            ctx.fillStyle = "#fbf6e6";
            ctx.globalAlpha = .5 + .5 * Math.sin(time * 4);
            ctx.font = `700 ${T * .32}px Inter, sans-serif`;
            ctx.textAlign = "center";
            ctx.fillText("?", x, foot - h - T * .05);
            ctx.globalAlpha = 1;
            ctx.textAlign = "start";
        }
        if (g.fear > 2 && !down && g.st !== "scatter" && g.st !== "chased" && g.st !== "kept") {
            const w = T * .6, f = g.fear / 100, bh = Math.max(3, T / 10);
            ctx.fillStyle = "rgba(0,0,0,.3)";
            ctx.fillRect(x - w / 2, foot - h - bh - 2, w, bh);
            ctx.fillStyle = f > .6 ? "#d2452b" : "#e3b23c";
            ctx.fillRect(x - w / 2, foot - h - bh - 2, w * f, bh);
        }
        if (g.st === "fainted") {
            ctx.strokeStyle = "#62f8d5";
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
        if (cakeHeld) drawFit(art(ASSETS.items.cake), x + (hero.face || 1) * T * .26 - T * .22, foot - T * .62, T * .44, T * .44);
    }
    function drawCerberus() {
        if (!cerb) return;
        const x = cerb.x * T, y = cerb.y * T, R = L.cerberus.radius * T, calm = busyDog(), Tl = ASSETS.tall.cerberus;
        if (!calm && state === "play") {
            ctx.save();
            const gold = cakeHeld, p = .5 + .5 * Math.sin(time * 5);
            ctx.fillStyle = gold ? `rgba(242,194,48,${.14 + p * .08})` : "rgba(232,134,42,.14)";
            ctx.beginPath();
            ctx.arc(x, y, R, 0, 7);
            ctx.fill();
            ctx.setLineDash([ T * .22, T * .16 ]);
            ctx.lineDashOffset = -time * T * .5;
            ctx.strokeStyle = gold ? "#f2c230" : "rgba(232,134,42,.9)";
            ctx.lineWidth = Math.max(2, T / 14);
            ctx.beginPath();
            ctx.arc(x, y, R, 0, 7);
            ctx.stroke();
            ctx.restore();
        }
        let im, h = T * Tl, flip = cerb.face < 0, rot = 0;
        if (cerb.eatT > 0) im = sprite("cerbCake"); else if (asleep()) {
            const s = cerb.slept, k = s < CERB.SLEEP_FRAMES[0] ? 0 : s < CERB.SLEEP_FRAMES[0] + CERB.SLEEP_FRAMES[1] ? 1 : 2;
            im = frameOf("cerbSleep", k);
            flip = false;
        } else if (cerb.wakeT >= 0) {
            let k = 0, t = cerb.wakeT;
            while (k < 3 && t >= CERB.WAKE_FRAMES[k]) {
                t -= CERB.WAKE_FRAMES[k];
                k++;
            }
            im = frameOf("cerbWake", k);
            flip = false;
            h = T * Tl * 1.08;
        } else if (cerb.show === "growl" || cerb.mode === "guard") im = sprite("cerbGuard"); else if (cerb.mode === "drive" && cerb.moving) {
            im = sprite("cerbRun", time);
            h = T * Tl * .95;
        } else if (cerb.moving) {
            im = sprite("cerbWalk", time);
            h = T * Tl * .92;
        } else im = sprite("cerbSit");
        shadow(x, y + T * .4, T * .55);
        if (rot) {
            ctx.save();
            ctx.translate(x, y + T * .45);
            ctx.rotate(rot);
            drawFeet(im, 0, 0, h, flip);
            ctx.restore();
        } else drawFeet(im, x, y + T * .45, h, flip);
        if (asleep() && state === "play") {
            ctx.save();
            ctx.fillStyle = "#e3d6f2";
            ctx.strokeStyle = "#3b2b52";
            ctx.lineWidth = 2;
            ctx.font = `800 ${T * .34}px Inter, sans-serif`;
            ctx.textAlign = "center";
            for (let i = 0; i < 3; i++) {
                const p = (time * .45 + i / 3) % 1;
                ctx.globalAlpha = 1 - p;
                ctx.strokeText("z", x + T * (.3 + p * .4), y - T * (1 + p * .8));
                ctx.fillText("z", x + T * (.3 + p * .4), y - T * (1 + p * .8));
            }
            ctx.restore();
        }
    }
    function drawHades() {
        if (!hades || hades.gone) return;
        const x = hades.x * T, foot = hades.y * T + T * .45;
        let key = together() ? "hadesStand" : "hadesSad", h = T * (key === "hadesSad" ? 1.85 : ASSETS.tall.hades), bob = 0;
        if (state === "open" && opn) {
            const a = beat().act, pw = opn.power != null && opn.t >= opn.power && a !== "sad";
            key = pw ? "hadesPower" : a === "sad" ? "hadesSad" : "hadesStand";
            h = T * (pw ? 2.5 : key === "hadesSad" ? 1.85 : ASSETS.tall.hades);
        } else if (scene && scene.k === "leave") {
            if (scene.t < LEAVE[0]) return;
            key = scene.t < LEAVE[1] ? "hadesStand" : "hadesSad";
            h = T * (key === "hadesSad" ? 2.1 : ASSETS.tall.hades);
        } else if (scene && scene.k === "fetch") {
            key = "hadesSad";
            h = T * 2.1;
        } else if (hades.moving) bob = Math.abs(Math.sin(time * 7)) * T * .05;
        shadow(x, foot - T * .07, T * .38);
        if (key === "hadesPower") {
            const g = ctx.createRadialGradient(x, foot - h * .4, 0, x, foot - h * .4, T * 2.2);
            g.addColorStop(0, "rgba(98,248,213,.45)");
            g.addColorStop(1, "rgba(98,248,213,0)");
            ctx.fillStyle = g;
            ctx.fillRect(x - T * 2.2, foot - h * .4 - T * 2.2, T * 4.4, T * 4.4);
        }
        drawFeet(sprite(key), x, foot - bob, h, key !== "hadesSad" && hades.face < 0);
        if (window.GNG_PLAYER === false && hades.moving && key === "hadesStand") {
            ctx.save();
            ctx.font = `600 ${Math.max(10, T * .2)}px Inter, sans-serif`;
            ctx.fillStyle = "#fbf6e6";
            ctx.textAlign = "center";
            ctx.fillText("(stand-in)", x, foot + T * .25);
            ctx.restore();
        }
    }
    function drawPersephone() {
        if (scene && scene.k === "fetch" && scene.hug) {
            const s = scene;
            drawFeet(sprite("hadesHug"), s.to.x * T, (s.to.y + .45) * T, T * 2.3, false, Math.min(1, (s.t - FETCH[1]) * 4));
            return;
        }
        if (!per) return;
        const x = per.x * T, y = per.y * T;
        if (scene && scene.k === "leave" && scene.t < LEAVE[0]) {
            shadow(x, y + T * .38, T * .5);
            drawFeet(sprite("hadesKiss"), x + T * .2, y + T * .45, T * 2.1, false);
            return;
        }
        if (per.gone) return;
        const R = L.persephone.radius * T;
        ctx.save();
        ctx.fillStyle = "rgba(98,248,213,0.07)";
        ctx.beginPath();
        ctx.arc(x, y, R, 0, 7);
        ctx.fill();
        ctx.setLineDash([ T * .22, T * .16 ]);
        ctx.lineDashOffset = time * T * .6;
        ctx.strokeStyle = "rgba(98,248,213,0.75)";
        ctx.lineWidth = Math.max(2, T / 14);
        ctx.beginPath();
        ctx.arc(x, y, R, 0, 7);
        ctx.stroke();
        ctx.restore();
        drawFit(art(ASSETS.items.flowers), x - T * .62, y - T * .1, T * 1.24, T * .8);
        const im = per.moving ? sprite("persephoneWalk", time) : sprite("persephone"), flip = per.moving && per.face < 0;
        shadow(x, y + T * .38, T * .34);
        drawFeet(im, x, y + T * .45, T * ASSETS.tall.persephone, flip);
    }
    function drawDark() {
        if (dark <= 0) return;
        ctx.save();
        ctx.fillStyle = `rgba(7,4,16,${.8 * dark})`;
        ctx.fillRect(0, 0, W * T, H * T);
        ctx.globalCompositeOperation = "lighter";
        if (opn) for (const [i, a] of litAt) {
            if (opn.t < a) continue;
            const k = Math.min(1, (opn.t - a) / .35), x = (i % W + .5) * T, y = ((i / W | 0) + .3) * T, g = ctx.createRadialGradient(x, y, 0, x, y, T * 2);
            g.addColorStop(0, `rgba(98,248,213,${.5 * k * dark})`);
            g.addColorStop(1, "rgba(98,248,213,0)");
            ctx.fillStyle = g;
            ctx.fillRect(x - T * 2, y - T * 2, T * 4, T * 4);
        }
        ctx.restore();
    }
    function drawFlip() {
        if (flipFx <= 0) return;
        const k = flipFx / 1.4;
        ctx.fillStyle = scene ? scene.k === "fetch" ? `rgba(98,248,213,${.12 * k})` : `rgba(90,30,100,${.16 * k})` : together() ? `rgba(98,248,213,${.12 * k})` : `rgba(90,30,100,${.16 * k})`;
        ctx.fillRect(0, 0, W * T, H * T);
    }
    function draw() {
        ctx.fillStyle = "#1b1426";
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
        const things = goats.map(g => ({
            y: g.y,
            d: () => drawGoat(g)
        }));
        things.push({
            y: hero.y + .01,
            d: drawHero
        });
        if (cerb && state !== "open") things.push({
            y: cerb.y,
            d: drawCerberus
        });
        if (hades) things.push({
            y: hades.y,
            d: drawHades
        });
        for (const f of furn) if (f.kind === "block") things.push({
            y: f.y + f.h - .52,
            d: () => drawPiece(f)
        });
        if (per || scene) things.push({
            y: per ? per.y : scene.to ? scene.to.y : 3,
            d: drawPersephone
        });
        things.sort((a, b) => a.y - b.y).forEach(t => t.d());
        ctx.font = `600 ${Math.max(11, T * .34)}px Inter, system-ui, sans-serif`;
        ctx.textAlign = "center";
        for (const f of puffs) {
            ctx.globalAlpha = Math.max(0, f.life / .8);
            ctx.fillStyle = f.teal ? "#62f8d5" : f.pink ? "#f7b6d2" : "#fbf6e6";
            ctx.strokeStyle = f.teal ? "#0d5961" : "#0b0805";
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
                ctx.fillStyle = "#62f8d5";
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
        drawDark();
        drawFlip();
        ctx.restore();
        ctx.save();
        drawGuide();
        drawBar();
        drawTip();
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
        aimCamera(state === "open" || state === "end" ? 1 : Math.min(1, dt * (scene ? 6 : 8)));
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
        get herd() {
            return dog ? dog.kept() : [];
        },
        get dog() {
            return dog;
        },
        get dogPen() {
            return dogP;
        },
        get tip() {
            return fenceTip.t > 0 ? fenceTip.text : null;
        },
        get tipsShown() {
            return fenceTip.shown;
        },
        get pom() {
            return pom;
        },
        edgeBlocked: (a, b) => !!dogP && CERBERUS.edgeBlocked(dogP, a, b),
        goatStop: (x, y) => goatStop(tileAt(x, y), x, y),
        onScreen: o => onScreen(o),
        respawnCake: respawnCake,
        get cerb() {
            return cerb;
        },
        get cake() {
            return cake;
        },
        get cakeHeld() {
            return cakeHeld;
        },
        get hades() {
            return hades;
        },
        get per() {
            return per;
        },
        get phase() {
            return phase;
        },
        get phaseT() {
            return phaseT;
        },
        set phaseT(v) {
            phaseT = v;
        },
        get scene() {
            return scene;
        },
        get dark() {
            return dark;
        },
        get litCount() {
            return [ ...litAt.keys() ].filter(i => torchLit(i)).length;
        },
        get torchCount() {
            return torches().length;
        },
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
        get talk() {
            return talk ? {
                id: talk.id,
                who: talk.who,
                t: talk.t
            } : null;
        },
        get furniture() {
            return furn.map(f => ({
                name: f.name,
                kind: f.kind,
                x: f.x,
                y: f.y,
                w: f.w,
                h: f.h,
                sq: f.sq,
                lit: !!f.lit,
                pic: art(FURN_ART(f.base)) ? 1 : 0
            }));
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
        rules: RULE,
        endHop() {
            hopT = null;
        },
        get puffs() {
            return puffs;
        },
        get popups() {
            return popups;
        },
        get bloomAll() {
            return bloom;
        },
        get blooming() {
            let n = 0;
            for (let i = 0; i < bloom.length; i++) if (bloom[i] > .5) n++;
            return n;
        },
        bloomAt: (x, y) => bloomK(y * W + x),
        fur: () => goats.filter(g => g.fur).length,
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
                all: fin.all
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
        start: start,
        startScene: startScene,
        feed: () => {
            if (dog) {
                cakeHeld = true;
                feed();
            }
        },
        set cakeHeld(v) {
            cakeHeld = v;
        },
        set cake(v) {
            cake = v;
        }
    };
}