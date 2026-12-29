(async () => {
    const $ = id => document.getElementById(id), el = (t, c, x) => {
        const e = document.createElement(t);
        if (c) e.className = c;
        if (x != null) e.textContent = x;
        return e;
    };
    const Q = new URLSearchParams(location.search), god = window.BATTLE_GOD || ([ "hades", "hera" ].includes(Q.get("god")) ? Q.get("god") : "persephone");
    const script = s => new Promise((ok, no) => {
        const e = el("script");
        e.src = s;
        e.onload = ok;
        e.onerror = no;
        document.body.append(e);
    });
    for (const f of (window.BATTLE_FILES || {
        hades: [ "thorn-hedge.js", "soul-lakes.js" ]
    })[god] || []) await script(god + "/" + f);
    await script(god + "/god.js");
    await script(god + "/art.js");
    VIEW.use(ART);
    VIEW.warm(GOD);
    const MON = GOD.monster, MONSTER = {
        siren: "Siren",
        hound: "Cerberus",
        hera: "Hera"
    }[MON], ROLE = {
        shepherd: "Shepherd",
        [MON]: MONSTER
    };
    let touch = matchMedia("(pointer: coarse)").matches, keep = {
        get(k, d) {
            try {
                return localStorage.getItem("gngBattle" + k) || d;
            } catch (_) {
                return d;
            }
        },
        set(k, v) {
            try {
                localStorage.setItem("gngBattle" + k, v);
            } catch (_) {}
        }
    };
    const roles = [ "shepherd", MON ], how = [ touch ? "screen" : "keys", touch ? "screen" : "keys" ], wins = [ 0, 0 ];
    let solo = keep.get("Foe", "friend") === "computer", level = keep.get("Level", "easy"), friend = how[1];
    if (solo) how[1] = "cpu";
    let kind = keep.get("Pad", "joystick"), hand = keep.get("Hand", "left"), quiet = keep.get("Quiet", "") === "1";
    $("place").textContent = GOD.name;
    $("clock").querySelector("img").src = GOD.winter ? "../persephone/art/sun.svg" : ART.clockFace || "";
    if (!GOD.winter && !ART.clockFace) $("clock").querySelector("img").hidden = true;
    const KEYS = [ {
        up: "KeyW",
        down: "KeyS",
        left: "KeyA",
        right: "KeyD",
        act: [ "Space", "ShiftLeft" ]
    }, {
        up: "ArrowUp",
        down: "ArrowDown",
        left: "ArrowLeft",
        right: "ArrowRight",
        act: [ "Enter", "ShiftRight", "Slash", "NumpadEnter" ]
    } ];
    const ACT = {
        shepherd: "Run",
        siren: "Sing",
        hound: "Howl",
        hera: "Rage"
    };
    const face = i => i && roles[0] === roles[1] && ART.faces2 && ART.faces2[roles[i]] || ART.faces[roles[i]];
    const onTV = () => !!(window.GNG_APP && GNG_APP.onTV), place = () => {
        touch = !onTV();
        how[0] = onTV() ? "app" : "screen";
        how[1] = solo ? "cpu" : onTV() || LINK.on ? "phone" : "screen";
        how[1] === "phone" ? LINK.open() : LINK.close();
    };
    place();
    const LEVEL = {
        easy: "Easy",
        medium: "Medium",
        hard: "Hard"
    };
    if (!LEVEL[level]) level = "easy";
    function against(cpu) {
        if (cpu === solo) return;
        solo = cpu;
        keep.set("Foe", cpu ? "computer" : "friend");
        if (cpu) {
            friend = how[1] === "phone" ? touch ? "screen" : "keys" : how[1];
            if (how[1] === "phone") LINK.close();
            how[1] = "cpu";
        } else how[1] = friend === "cpu" ? touch ? "screen" : "keys" : friend;
        wins[0] = wins[1] = 0;
        place();
        look();
    }
    for (const [c, t] of [ [ false, "Play a friend" ], [ true, "Play the computer" ] ]) {
        const b = el("button", "", t);
        b.type = "button";
        b.dataset.cpu = c ? "1" : "";
        b.onclick = () => against(c);
        $("foe").append(b);
    }
    const goals = () => {
        const S = roles.filter(r => r === "shepherd").length;
        return roles.map(r => r === "shepherd" ? S === 2 ? ART.goal.shepherds : ART.goal.shepherd : S ? ART.goal.monster : ART.goal.monsters);
    };
    const cards = [ 0, 1 ].map(i => {
        const c = el("section", "card c" + i), h = el("h2");
        const nm = el("span");
        h.append(el("span", "num", i + 1), nm);
        const rs = el("div", "roles");
        for (const r of [ "shepherd", MON ]) {
            const b = el("button");
            b.type = "button";
            b.dataset.role = r;
            const im = el("img");
            im.src = ART.faces[r];
            im.alt = "";
            b.append(im, ROLE[r]);
            b.onclick = () => {
                roles[i] = r;
                look();
            };
            rs.append(b);
        }
        const w = el("div", "how");
        c.append(h, rs, w);
        $("who").append(c);
        return {
            c: c,
            rs: rs,
            w: w,
            nm: nm
        };
    });
    function look() {
        $("foe").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(!!b.dataset.cpu === solo)));
        cards.forEach(({rs: rs, w: w, nm: nm}, i) => {
            nm.textContent = solo ? i ? "Computer" : "You" : "Player " + (i + 1);
            rs.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.role === roles[i])));
            w.textContent = "";
            if (i === 1 && solo) {
                w.append(el("p", "", "How good is it?"));
                const r = el("div", "row");
                w.append(r);
                for (const k in LEVEL) {
                    const b = el("button", "", LEVEL[k]);
                    b.type = "button";
                    b.setAttribute("aria-pressed", String(k === level));
                    b.onclick = () => {
                        keep.set("Level", level = k);
                        look();
                    };
                    r.append(b);
                }
                return;
            }
            w.append(el("p", "", solo ? "You play with" : "Plays with"));
            const row = el("div", "row");
            w.append(row);
            const opts = onTV() ? [ i ? [ "phone", "Their own phone" ] : [ "app", "This phone" ] ] : [ [ "screen", "This phone, a thumb each" ] ];
            if (i && !onTV()) opts.push([ "phone", "Their own phone" ]);
            if (opts.length > 1) for (const [k, t] of opts) {
                const b = el("button", "", t);
                b.type = "button";
                b.setAttribute("aria-pressed", String(how[i] === k));
                b.onclick = () => {
                    how[i] = k;
                    if (i === 1) k === "phone" ? LINK.open() : LINK.close();
                    look();
                };
                row.append(b);
            } else row.append(el("span", "", opts[0][1]));
            if (how[i] === "keys") {
                const p = el("p", "keys");
                const k = (...a) => a.forEach(x => p.append(el("kbd", "", x), " "));
                i ? k("←", "↑", "↓", "→") : k("W", "A", "S", "D");
                if (solo) {
                    p.append("or ");
                    k("←", "↑", "↓", "→");
                }
                p.append("to move, ");
                k(i ? "Enter" : "Space");
                p.append("to " + ACT[roles[i]].toLowerCase());
                w.append(p);
            }
            if (i === 1 && how[1] === "phone") w.append(LINK.panel(el));
        });
        const g = goals();
        $("match").textContent = roles[0] === roles[1] ? g[0].same : `${ROLE[roles[0]]} against ${ROLE[roles[1]]}. ${(roles[0] === "shepherd" ? g[0] : g[1]).vs}`;
        $("start").disabled = false;
        $("start").textContent = how[1] === "phone" && !LINK.on ? "Waiting for their phone" : "Start the round";
        $("start").disabled = how[1] === "phone" && !LINK.on;
        $("thumbs").hidden = !touch;
        if (touch) {
            $("thumbs").textContent = "";
            $("thumbs").append(el("p", "", "Thumb controls"));
            const r = el("div", "row");
            $("thumbs").append(r);
            const b = (t, on, f) => {
                const x = el("button", "", t);
                x.type = "button";
                x.setAttribute("aria-pressed", String(on));
                x.onclick = () => {
                    f();
                    look();
                };
                r.append(x);
            };
            b("Joystick", kind === "joystick", () => keep.set("Pad", kind = "joystick"));
            b("Arrows", kind === "arrows", () => keep.set("Pad", kind = "arrows"));
            if (how[1] !== "screen") {
                b("On the left", hand === "left", () => keep.set("Hand", hand = "left"));
                b("On the right", hand === "right", () => keep.set("Hand", hand = "right"));
            }
        }
        LINK.tell({
            role: roles[1],
            names: ROLE,
            state: "choose"
        });
    }
    for (const t of ART.rules) $("rules").append(el("li", "", t));
    LINK.start({
        god: god,
        change: () => {
            if (LINK.wants && ROLE[LINK.wants] && how[1] === "phone" && state === "setup") {
                roles[1] = LINK.wants;
                LINK.wants = null;
            }
            if (LINK.again) {
                LINK.again = false;
                if (state === "done") return begin();
            }
            if (state === "setup") look(); else if (state === "play" && how[1] === "phone" && !LINK.on) pause("Player 2's phone dropped out", "It joins again by itself when they open the page. The game waits."); else if (state === "paused" && LINK.on && droppedOut) {
                droppedOut = false;
                resume();
            }
        }
    });
    let B = null, state = "setup", T = 40, last = 0, over = 0, droppedOut = false, pads = [ null, null ];
    const cv = $("game"), ctx = cv.getContext("2d"), stage = $("stage"), down = new Set;
    const turned = () => stage.classList.contains("turn");
    function layout() {
        const vw = document.documentElement.clientWidth || innerWidth, vh = innerHeight, side = touch && vw < vh;
        stage.classList.toggle("turn", side);
        const W = side ? vh : vw, H = side ? vw : vh;
        stage.style.width = W + "px";
        stage.style.height = H + "px";
        const small = H < 520, thumbs = [ 0, 1 ].map(i => how[i] === "screen"), any = thumbs[0] || thumbs[1];
        const bar = small ? 32 : 46, gap = small ? 4 : 10, low = any ? small ? 44 : 150 : gap;
        T = Math.max(12, Math.min((W - 12) / GW, (H - bar - gap * 2 - low) / GH));
        const w = GW * T, h = GH * T, x = (W - w) / 2, y = Math.max(bar + gap, any ? bar + gap : (H - h + bar) / 2);
        VIEW.dpr = Math.min(2, window.devicePixelRatio || 1);
        Object.assign(cv.style, {
            left: x + "px",
            top: y + "px",
            width: w + "px",
            height: h + "px"
        });
        const cw = Math.round(w * VIEW.dpr), ch = Math.round(h * VIEW.dpr);
        if (cv.width !== cw || cv.height !== ch) {
            cv.width = cw;
            cv.height = ch;
        }
        Object.assign($("bar").style, {
            left: Math.max(6, x) + "px",
            width: Math.min(W - 12, w) + "px",
            top: y - bar - gap / 2 + "px",
            height: bar + "px",
            fontSize: small ? "14px" : "19px"
        });
        const r = small ? Math.min(60, H * .155) : 78, b = small ? Math.min(38, H * .1) : 48, m = 12, sy = H - r - 8, by = H - b - 8;
        pads.forEach((p, i) => {
            if (!p) return;
            const alone = thumbs[0] !== thumbs[1];
            if (alone) {
                const flip = hand === "right", X = v => flip ? W - v : v;
                p.place({
                    x: X(m + r),
                    y: sy,
                    r: r
                }, {
                    x: X(W - m - b * 1.25),
                    y: H - b * 1.25 - 10,
                    r: b * 1.25
                });
            } else {
                const X = v => i ? W - v : v;
                p.place({
                    x: X(m + r),
                    y: sy,
                    r: r
                }, {
                    x: X(m + 2 * r + 12 + b),
                    y: by,
                    r: b
                });
            }
        });
    }
    let GW = GOD.map[0].length * 2, GH = GOD.map.length;
    let brain = null;
    const input = i => {
        if (window.GNG_PADS && GNG_PADS[i]) return GNG_PADS[i];
        if (i === 1 && solo) return brain ? brain(B) : {};
        if (how[i] === "phone") return LINK.on ? LINK.out : {};
        if (how[i] === "screen" && pads[i]) {
            const o = pads[i].out;
            if (o.x || o.y || o.act) return o;
        }
        const ks = solo ? KEYS : [ KEYS[i] ], on = n => ks.some(k => down.has(k[n])), x = on("right") - on("left"), y = on("down") - on("up"), d = Math.hypot(x, y) || 1;
        return {
            x: x / d,
            y: y / d,
            act: ks.some(k => k.act.some(c => down.has(c)))
        };
    };
    function begin() {
        B = window.B = BATTLE.make(GOD, roles.slice(), Math.random() * 1e9 | 0);
        B.cpu = solo;
        brain = solo ? BOTS.cpu(1, level) : null;
        VIEW.reset();
        state = "play";
        over = 0;
        $("setup").hidden = true;
        stage.hidden = false;
        $("sheet").hidden = true;
        scrollTo(0, 0);
        wake();
        pads.forEach(p => p && p.remove());
        pads = [ 0, 1 ].map(i => how[i] === "screen" ? PADS.make($("pads"), {
            kind: kind,
            color: VIEW.COLORS[i],
            ink: i ? "#fff" : "#1d1b18",
            label: ACT[roles[i]],
            turned: turned
        }) : null);
        [ "p0", "p1" ].forEach((c, i) => {
            const m = $("bar").querySelector("." + c + ">img");
            VIEW.face(face(i), ART.crop[roles[i]]).then(u => {
                m.src = u;
            });
        });
        $("count").hidden = false;
        const g = goals(), c = $("count");
        c.textContent = "";
        c.append(el("b", "", "3"));
        g.forEach((q, i) => {
            if (solo && i) {
                const d = el("div", "c1", "The computer is " + (roles[1] === "shepherd" ? "the shepherd." : roles[1] === "siren" ? "the Siren." : MONSTER + "."));
                d.append(el("small", "", "It plays on " + LEVEL[level] + ". The bubble over its head shows what it's after."));
                c.append(d);
                return;
            }
            const d = el("div", "c" + i, q.you);
            const s = how[i] === "keys" ? i ? "Arrows move, Enter: " : "WASD moves, Space: " : "The round button: ";
            d.append(el("small", "", s + ACT[roles[i]].toLowerCase() + ". " + ART.tip[roles[i]]));
            c.append(d);
        });
        layout();
        last = 0;
        tell();
    }
    const tell = () => LINK.tell({
        role: roles[1],
        names: ROLE,
        state: state === "play" ? B.state === "over" ? "over" : "play" : state,
        act: ACT[roles[1]],
        score: B ? B.score : [ 0, 0 ],
        bag: B ? B.players[1].bag : 0,
        winner: B ? B.winner : null,
        goal: goals()[1].you
    });
    function sheet(fill) {
        const s = $("sheet"), b = el("div", "box");
        s.textContent = "";
        fill(b);
        s.append(b);
        s.hidden = false;
        const m = b.querySelector("button.main");
        if (m && !touch) m.focus();
    }
    const btn = (t, f, m) => {
        const b = el("button", m ? "main" : "", t);
        b.type = "button";
        b.onclick = f;
        return b;
    };
    function pause(title = "Paused", text = "") {
        if (state !== "play" || B.state === "over") return;
        state = "paused";
        droppedOut = !!text;
        down.clear();
        pads.forEach(p => p && p.letGo());
        tell();
        sheet(b => {
            b.append(el("h2", "", title));
            if (text) b.append(el("p", "", text));
            const r = el("div", "row");
            r.append(btn("Keep playing", resume, true), btn("Start over", begin), btn("Change players", leave), btn(quiet ? "Turn sound on" : "Turn sound off", e => {
                quiet = !quiet;
                keep.set("Quiet", quiet ? "1" : "");
                e.target.textContent = quiet ? "Turn sound on" : "Turn sound off";
            }));
            b.append(r);
        });
    }
    function resume() {
        state = "play";
        $("sheet").hidden = true;
        last = 0;
        tell();
    }
    function leave() {
        state = "setup";
        stage.hidden = true;
        $("setup").hidden = false;
        pads.forEach(p => p && p.remove());
        pads = [ null, null ];
        if (how[1] === "phone" && !LINK.on) LINK.open();
        look();
    }
    function result() {
        const w = B.winner;
        if (w >= 0) wins[w]++;
        tell();
        sheet(b => {
            const S = B.score, who = i => solo ? i ? "The computer" : "You" : roles[0] === roles[1] ? "Player " + (i + 1) : "The " + ROLE[roles[i]];
            b.append(el("h2", "", w < 0 ? "It's a draw!" : who(w).replace("The Cerberus", "Cerberus").replace("The Hera", "Hera") + (solo && !w ? " win!" : " wins!")));
            const f = el("div", "faces");
            [ 0, 1 ].forEach(i => {
                const d = el("div", "c" + i + (w >= 0 && w !== i ? " lost" : "")), im = el("img");
                im.src = face(i);
                im.alt = "";
                d.append(im, String(S[i]));
                f.append(d);
            });
            b.append(f);
            const did = i => `${S[i]} ${S[i] === 1 ? "goat" : "goats"} ${ART.did[roles[i]]}`;
            b.append(el("p", "", (solo ? `You: ${did(0)}. Computer, on ${LEVEL[level]}: ${did(1)}.` : `Player 1: ${did(0)}. Player 2: ${did(1)}.`) + (wins[0] + wins[1] > 1 ? ` Rounds won: ${wins[0]} to ${wins[1]}.` : "")));
            const r = el("div", "row");
            r.append(btn("Rematch", begin, true), btn("Swap roles", () => {
                roles.reverse();
                wins.reverse();
                wins.reverse();
                begin();
            }), btn(solo ? "Change sides or strength" : "Change players", leave));
            if (roles[0] === roles[1]) r.children[1].remove();
            b.append(r);
        });
    }
    function power(d, p) {
        if (!ART.power || !GOD.power || !B.roles.includes(MON)) return;
        let w = d.querySelector(".pw");
        const o = ART.power(p), k = o.on || String(Math.max(0, Math.ceil(B.powerT)));
        if (!w) {
            w = el("span", "pw");
            w.append(el("img"), el("i"));
            p.i ? d.prepend(w) : d.append(w);
        }
        if (w.dataset.k === k && w.dataset.r === p.role) return;
        w.dataset.k = k;
        w.dataset.r = p.role;
        w.classList.toggle("on", !!o.on);
        const im = w.firstChild;
        if (im.getAttribute("src") !== o.im) im.src = o.im;
        im.alt = p.role === "shepherd" ? "jug" : "rage";
        w.lastChild.textContent = o.on || k;
    }
    function bar() {
        const s = $("bar");
        [ 0, 1 ].forEach(i => {
            const d = s.querySelector(".p" + i), p = B.players[i];
            const n = String(B.score[i]), sc = d.querySelector(".score");
            if (sc.textContent !== n) sc.textContent = n;
            const g = d.querySelector(".bag"), k = p.role === "shepherd" ? p.bag : -1;
            if (+g.dataset.k !== k) {
                g.dataset.k = k;
                g.textContent = "";
                if (k >= 0) {
                    const im = el("img");
                    im.src = ART.treat;
                    im.alt = "carrots";
                    g.append(im, String(k));
                }
            }
            power(d, p);
        });
        const t = Math.max(0, Math.ceil(B.left)), c = $("clock"), x = `${t / 60 | 0}:${String(t % 60).padStart(2, "0")}`, b = c.querySelector("b");
        if (b.textContent !== x) b.textContent = x;
        c.classList.toggle("low", t <= 10);
        if (GOD.winter) {
            const u = "../persephone/art/" + (B.season === "winter" ? "snow.svg" : "sun.svg"), im = c.querySelector("img");
            if (im.getAttribute("src") !== u) im.src = u;
        }
    }
    let left = 0, saidT = 0;
    function frame(now) {
        requestAnimationFrame(frame);
        if (stage.hidden || !B) return;
        const dt = last ? Math.min(.1, (now - last) / 1e3) : 1 / 60;
        last = now;
        if (state === "play") {
            left += dt;
            while (left >= 1 / 60) {
                left -= 1 / 60;
                B.step(1 / 60, [ input(0), input(1) ]);
            }
        }
        const c = $("count");
        if (B.state === "count") {
            c.hidden = false;
            const n = String(Math.max(1, Math.ceil(B.count))), b = c.querySelector("b");
            if (b.textContent !== n) b.textContent = n;
        } else c.hidden = true;
        ctx.setTransform(VIEW.dpr, 0, 0, VIEW.dpr, 0, 0);
        VIEW.draw(ctx, B, T, state === "paused" ? 0 : dt);
        bar();
        if (B.state === "over" && state === "play") {
            over += dt;
            if (over > 1.3) {
                state = "done";
                result();
            }
        }
        if (now - saidT > 250) {
            saidT = now;
            if (state === "play") tell();
        }
    }
    requestAnimationFrame(frame);
    addEventListener("keydown", e => {
        if (state === "play") {
            if (e.code === "Escape" || e.code === "KeyP") {
                e.preventDefault();
                return pause();
            }
            if (KEYS.some(k => [ k.up, k.down, k.left, k.right, ...k.act ].includes(e.code))) {
                e.preventDefault();
                down.add(e.code);
            }
        } else if (state === "paused" && e.code === "Escape") resume();
    });
    addEventListener("keyup", e => down.delete(e.code));
    addEventListener("blur", () => {
        down.clear();
        pads.forEach(p => p && p.letGo());
    });
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) pause();
    });
    addEventListener("resize", () => {
        if (!stage.hidden) layout();
    });
    $("pause").onclick = () => pause();
    $("start").onclick = begin;
    document.addEventListener("touchmove", e => {
        if (!stage.hidden && !e.target.closest("#sheet")) e.preventDefault();
    }, {
        passive: false
    });
    for (const t of [ "gesturestart", "dblclick" ]) document.addEventListener(t, e => {
        if (!stage.hidden) e.preventDefault();
    });
    let ac = null;
    const wake = () => {
        try {
            ac = ac || new (window.AudioContext || window.webkitAudioContext);
            ac.resume();
        } catch (_) {}
    };
    const beep = (f, t, o = {}) => {
        if (!ac || quiet) return;
        const a = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + (o.at || 0);
        a.type = o.type || "triangle";
        a.frequency.setValueAtTime(f, n);
        if (o.to) a.frequency.exponentialRampToValueAtTime(o.to, n + t);
        g.gain.setValueAtTime(o.v || .08, n);
        g.gain.exponentialRampToValueAtTime(.001, n + t);
        a.connect(g).connect(ac.destination);
        a.start(n);
        a.stop(n + t);
    };
    VIEW.sound = e => {
        const k = e.k;
        if (k === "tick") beep(440, .12); else if (k === "go") beep(880, .3); else if (k === "home") {
            beep(660, .12);
            beep(990, .2, {
                at: .1
            });
        } else if (k === "eat") {
            beep(180, .18, {
                type: "sawtooth",
                to: 70,
                v: .1
            });
            beep(140, .16, {
                type: "sawtooth",
                to: 60,
                at: .16,
                v: .09
            });
        } else if (k === "faint") beep(520, .3, {
            to: 130,
            v: .05
        }); else if (k === "carrot") beep(780, .08); else if (k === "join") beep(420, .16, {
            type: "square",
            to: 360,
            v: .035
        }); else if (k === "steal") beep(300, .2, {
            to: 700
        }); else if (k === "gift") {
            [ 523, 659, 784 ].forEach((f, i) => beep(f, .16, {
                at: i * .08
            }));
        } else if (k === "winter") beep(900, .7, {
            to: 300,
            type: "sine"
        }); else if (k === "thaw") beep(300, .6, {
            to: 900,
            type: "sine"
        }); else if (k === "gild") {
            beep(1180, .1, {
                type: "sine"
            });
            beep(1570, .25, {
                at: .08,
                type: "sine"
            });
        } else if (k === "rage") {
            beep(160, .7, {
                type: "sawtooth",
                to: 420,
                v: .09
            });
        } else if (k === "splash") beep(900, .3, {
            to: 250,
            type: "sine"
        }); else if (k === "fill") beep(500, .2, {
            to: 900,
            type: "sine"
        }); else if (k === "scream") beep(1300, .5, {
            type: "sawtooth",
            to: 700,
            v: .05
        }); else if (k === "smash") {
            beep(240, .12, {
                type: "square",
                to: 90,
                v: .06
            });
            beep(1900, .12, {
                v: .03
            });
        } else if (k === "power") beep(988, .35, {
            type: "sine",
            v: .06
        }); else if (k === "howl") beep(300, .8, {
            to: 480,
            type: "sine",
            v: .12
        }); else if (k === "over") [ 523, 659, 784, 1047 ].forEach((f, i) => beep(f, .22, {
            at: i * .13
        }));
    };
    look();
    addEventListener("gng-moved", () => {
        const was = how.join();
        place();
        if (how.join() === was) return;
        if (state !== "setup") leave();
        look();
    });
    window.GAME = {
        acts: ACT,
        get solo() {
            return solo;
        },
        against: against,
        set level(v) {
            level = v;
        },
        get level() {
            return level;
        },
        get state() {
            return state;
        },
        get B() {
            return B;
        },
        begin: begin,
        roles: roles,
        how: how,
        look: look,
        pause: pause,
        input: input,
        skip(secs, inp = input) {
            for (let i = 0; i < secs * 60 && B.state !== "over"; i++) {
                B.step(1 / 60, [ inp(0), inp(1) ]);
                if (i < secs * 60 - 60) B.events.length = 0;
            }
        }
    };
})();