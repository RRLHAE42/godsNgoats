(() => {
    const GNG = window.GNG, touch = matchMedia("(pointer: coarse)"), KEY = "gngPad";
    if (!GNG || !window.GAME) return;
    const $ = id => document.getElementById(id), stage = $("stage"), wrap = document.querySelector(".wrap");
    const ALL = [ [ "arrows", "left" ], [ "arrows", "right" ], [ "joystick", "left" ], [ "joystick", "right" ] ];
    const title = ([k, s]) => (k === "arrows" ? "Arrows" : "Joystick") + " on the " + s;
    const read = () => {
        for (const s of [ "localStorage", "sessionStorage" ]) try {
            const v = window[s].getItem(KEY), c = ALL.find(a => a.join("-") === v);
            if (c) return c;
        } catch (_) {}
        return null;
    };
    let kept = read(), now = kept || ALL[0], own = GNG.stickShown;
    const inner = GNG.showStick;
    inner(false);
    GNG.showStick = on => {
        own = on !== false;
        look();
    };
    const css = document.createElement("style");
    css.textContent = `\n#pad{position:absolute;z-index:4;left:0;top:0;right:0;bottom:0;pointer-events:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}\n#pad[hidden]{display:none}\nbody.phone.playing:not(.rot) .wrap{position:relative;min-height:100vh;min-height:100dvh}\n#pad .zone,#pad button{position:absolute;pointer-events:auto;touch-action:none}\n#pad svg{position:absolute;overflow:visible;pointer-events:none;opacity:.66;transition:opacity .15s}\n#pad.on svg{opacity:.86}\n#pad button{display:grid;place-items:center;margin:0;padding:0;min-height:0;border:3px solid #0b0805;border-radius:50%;background:#fbf6e6;color:#1d1b18;font:700 16px/1.1 Inter,system-ui,sans-serif;opacity:.74}\n#pad button.run{background:#f2c230;font-size:18px}\n#pad button.down{background:#fff;opacity:1;border-width:5px}\n#pad button::after{content:"";position:absolute;inset:-14px;border-radius:50%}\n#pad.wait svg,#pad.wait button{opacity:0}\n#pad.done .zone,#pad.done button{pointer-events:none}\n.padpick{display:grid;grid-template-columns:repeat(auto-fit,minmax(212px,1fr));gap:10px}\n.padpick button{display:flex;align-items:center;gap:12px;min-height:60px;margin:0;padding:8px 12px;border:3px solid #0b0805;border-radius:14px;background:#fff;color:#1d1b18;font:700 16px/1.2 Inter,system-ui,sans-serif;text-align:left;cursor:pointer}\n.padpick button[aria-pressed=true]{background:#f2c230}\n.padpick button:focus-visible{outline:3px solid #2c5424;outline-offset:2px}\n.padpick svg{width:58px;height:32px;flex:none}\n#padAsk{position:fixed;inset:0;z-index:60;overflow:auto;-webkit-overflow-scrolling:touch;display:grid;background:#1d3b18;padding:calc(16px + env(safe-area-inset-top,0px)) calc(16px + env(safe-area-inset-right,0px)) calc(16px + env(safe-area-inset-bottom,0px)) calc(16px + env(safe-area-inset-left,0px))}\n#padAsk .box{margin:auto;width:100%;max-width:600px;background:#fbf6e6;color:#1d1b18;border:4px solid #0b0805;border-radius:16px;padding:18px 20px}\n#padAsk h2{font:700 24px/1.15 Inter,system-ui,sans-serif;margin:0 0 6px}\n#padAsk p{margin:0 0 14px;font-size:15px}\n@media(max-height:420px){#padAsk .box{padding:12px 16px}#padAsk h2{font-size:20px}#padAsk p{margin-bottom:8px;font-size:14px}.padpick button{min-height:52px}}\n#nav .padpick{flex-basis:100%}\n@media(min-width:560px){.padpick{grid-template-columns:repeat(2,minmax(0,1fr))}}\nbody.phone.playing .tvtip{display:none!important}`;
    document.head.append(css);
    const icon = ([k, s]) => {
        const x = s === "left" ? 16 : 42, b = s === "left" ? 46 : 12;
        return `<svg viewBox="0 0 58 32" aria-hidden="true"><rect x="1.5" y="1.5" width="55" height="29" rx="6" fill="#2c5424" stroke="#0b0805" stroke-width="3"/>` + (k === "arrows" ? `<path d="M${x} 9v14M${x - 7} 16h14" stroke="#fbf6e6" stroke-width="5" stroke-linecap="round"/>` : `<circle cx="${x}" cy="16" r="8" fill="none" stroke="#fbf6e6" stroke-width="2.5"/><circle cx="${x + 2}" cy="14" r="4.5" fill="#fbf6e6"/>`) + `<circle cx="${b}" cy="13" r="4" fill="#f2c230"/><circle cx="${b + (s === "left" ? -7 : 7)}" cy="21" r="3.2" fill="#fbf6e6"/></svg>`;
    };
    const picks = [];
    function chooser(then) {
        const d = document.createElement("div");
        d.className = "padpick";
        for (const c of ALL) {
            const b = document.createElement("button");
            b.type = "button";
            b.dataset.pad = c.join("-");
            b.innerHTML = icon(c);
            b.append(title(c));
            b.addEventListener("click", e => {
                e.stopPropagation();
                use(c);
                if (then) then();
            });
            d.append(b);
            picks.push(b);
        }
        return d;
    }
    function use(c) {
        letGo();
        now = kept = c;
        for (const s of [ "localStorage", "sessionStorage" ]) try {
            window[s].setItem(KEY, c.join("-"));
        } catch (_) {}
        if (window.GAME.steer === "tilt" && window.GAME.setSteer) window.GAME.setSteer("thumb");
        mark();
        place();
        look();
    }
    const mark = () => picks.forEach(b => b.setAttribute("aria-pressed", String(!!kept && b.dataset.pad === now.join("-"))));
    const pad = document.createElement("div");
    pad.id = "pad";
    pad.hidden = true;
    pad.setAttribute("role", "group");
    pad.setAttribute("aria-label", "Game controls");
    pad.innerHTML = `<div class="zone"></div><svg class="arrows"><g></g></svg><svg class="stick"><g></g></svg><button type="button" class="skip" tabindex="-1">Skip</button><button type="button" class="run" tabindex="-1">Run</button>`;
    (wrap || stage).append(pad);
    const zone = pad.querySelector(".zone"), arrows = pad.querySelector(".arrows"), stick = pad.querySelector(".stick"), run = pad.querySelector(".run"), skip = pad.querySelector(".skip");
    const probe = document.createElement("i");
    probe.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;width:0;height:0;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)";
    document.body.append(probe);
    let R = 78, at = {
        x: 100,
        y: 200
    }, home = {
        x: 100,
        y: 200
    }, ringR = 70, W = 0, H = 0, top = 30;
    let push = {
        x: 0,
        y: 0
    }, way = [ 0, 0 ], thumb = null, holding = new Set;
    const turned = () => document.body.classList.contains("rot");
    function place() {
        W = pad.clientWidth;
        H = pad.clientHeight;
        if (!W || !H) return;
        const p = getComputedStyle(probe), px = k => parseFloat(p[k]) || 0, ends = turned() ? Math.max(px("paddingTop"), px("paddingBottom")) : Math.max(px("paddingLeft"), px("paddingRight"));
        const G = window.GAME, side = ends ? ends + 6 : 16, row = G.T || H / 7.5, low = (G.BH || 30) + (G.VH || H) - row;
        top = G.BH || 30;
        const tall = low - top;
        R = Math.max(56, Math.min(96, tall * .28, W * .15));
        ringR = R * .9;
        const flip = now[1] === "right", X = v => flip ? W - v : v, cy = Math.min(low - R - 4, top + tall * .62);
        home = {
            x: X(side + R),
            y: cy
        };
        if (!thumb) at = {
            ...home
        };
        const big = Math.max(58, Math.min(100, tall * .3, W * .13)), next = big * .86;
        const a = {
            x: X(W - side - big / 2),
            y: cy - big * .28
        }, b = {
            x: X(W - side - big * 1.5),
            y: cy + big * .36
        };
        const put = (el, c, d) => Object.assign(el.style, {
            left: c.x - d / 2 + "px",
            top: c.y - d / 2 + "px",
            width: d + "px",
            height: d + "px"
        });
        put(run, a, big);
        put(skip, b, next);
        const zw = Math.max(W * .36, side + 2 * R + 10);
        Object.assign(zone.style, {
            left: (flip ? W - zw : 0) + "px",
            width: zw + "px",
            top: top + "px",
            height: Math.max(0, H - top) + "px"
        });
        window.GNG_edge = {
            l: 0,
            r: 0
        };
        const pe = side + 2 * R + 10, be = side + big * 1.5 + next / 2 + 10;
        window.GNG_edge = flip ? {
            l: be,
            r: pe
        } : {
            l: pe,
            r: be
        };
        drawArrows();
        drawStick();
    }
    const leaf = (dx, dy) => {
        const a = R * .32, b = R * .88, m = (a + b) / 2, f = R * .36, p = (l, c) => `${(dx * l - dy * c).toFixed(1)} ${(dy * l + dx * c).toFixed(1)}`;
        return `M${p(b, 0)}Q${p(m, f)} ${p(a, 0)}Q${p(m, -f)} ${p(b, 0)}Z`;
    };
    function drawArrows() {
        Object.assign(arrows.style, {
            display: now[0] === "arrows" ? "" : "none",
            left: home.x + "px",
            top: home.y + "px",
            width: "1px",
            height: "1px"
        });
        if (now[0] !== "arrows") return;
        arrows.firstChild.innerHTML = `<circle r="${R}" fill="#1d3b18" fill-opacity=".62" stroke="#0b0805" stroke-width="3"/><circle r="${R * .2}" fill="#2c5424" stroke="#0b0805" stroke-width="3"/>` + [ [ 0, -1 ], [ 1, 0 ], [ 0, 1 ], [ -1, 0 ] ].map(d => `<path d="${leaf(...d)}" fill="${d[0] && d[0] === way[0] || d[1] && d[1] === way[1] ? "#f2c230" : "#fbf6e6"}" stroke="#0b0805" stroke-width="2.5" stroke-linejoin="round"/>`).join("");
    }
    function drawStick(k) {
        Object.assign(stick.style, {
            display: now[0] === "joystick" ? "" : "none",
            left: at.x + "px",
            top: at.y + "px",
            width: "1px",
            height: "1px"
        });
        if (now[0] !== "joystick") return;
        const o = k || {
            x: 0,
            y: 0
        };
        stick.firstChild.innerHTML = `<circle r="${ringR}" fill="#1d3b18" fill-opacity=".45" stroke="#fbf6e6" stroke-width="4"/><circle cx="${o.x}" cy="${o.y}" r="${ringR * .44}" fill="#f2c230" stroke="#0b0805" stroke-width="3"/>`;
    }
    const spot = e => {
        const r = pad.getBoundingClientRect(), sx = e.clientX - (r.left + r.width / 2), sy = e.clientY - (r.top + r.height / 2), [x, y] = turned() ? [ sy, -sx ] : [ sx, sy ];
        return {
            x: x + W / 2,
            y: y + H / 2
        };
    };
    const TRAIL = 1.45, STILL = .14;
    function steer(p) {
        if (now[0] === "arrows") {
            const dx = p.x - home.x, dy = p.y - home.y, ax = Math.abs(dx), ay = Math.abs(dy), old = way.join();
            if (Math.hypot(dx, dy) <= R * .2) way = [ 0, 0 ]; else {
                const slant = Math.min(ax, ay) > Math.max(ax, ay) * .6;
                way = [ slant || ax >= ay ? Math.sign(dx) : 0, slant || ay > ax ? Math.sign(dy) : 0 ];
            }
            const d = Math.hypot(...way);
            push = d ? {
                x: way[0] / d * .85,
                y: way[1] / d * .85
            } : {
                x: 0,
                y: 0
            };
            if (way.join() !== old) drawArrows();
        } else {
            let dx = p.x - at.x, dy = p.y - at.y, d = Math.hypot(dx, dy);
            const most = ringR * TRAIL;
            if (d > most) {
                at.x += dx * (1 - most / d);
                at.y += dy * (1 - most / d);
                dx = p.x - at.x;
                dy = p.y - at.y;
                d = most;
            }
            const far = d / ringR, k = d > 0 ? Math.min(1, ringR / d) : 0, size = far <= STILL ? 0 : .35 + .5 * Math.min(1, (far - STILL) / (1 - STILL));
            push = size ? {
                x: dx / d * size,
                y: dy / d * size
            } : {
                x: 0,
                y: 0
            };
            drawStick({
                x: dx * k,
                y: dy * k
            });
        }
        drive();
    }
    function rest() {
        const was = thumb !== null;
        thumb = null;
        way = [ 0, 0 ];
        push = {
            x: 0,
            y: 0
        };
        at = {
            ...home
        };
        pad.classList.toggle("on", false);
        if (was) {
            drawArrows();
            drawStick();
        }
        drive();
    }
    function lift(b) {
        holding.delete(b);
        b.classList.remove("down");
        if (b === run) drive();
    }
    function letGo() {
        rest();
        lift(run);
        lift(skip);
        fingers.clear();
    }
    const fingers = new Map;
    let steering = false;
    function drive() {
        const go = mode === "play" && !window.levelPaused;
        let {x: x, y: y} = push;
        const d = Math.hypot(x, y);
        if (go && d) {
            if (holding.has(run)) {
                x /= d;
                y /= d;
            }
            GNG.setStick(x, y);
            steering = true;
        } else if (steering) {
            GNG.releaseStick();
            steering = false;
        }
    }
    const hold = (el, e) => {
        try {
            el.setPointerCapture(e.pointerId);
        } catch (_) {}
    };
    zone.addEventListener("pointerdown", e => {
        e.preventDefault();
        e.stopPropagation();
        if (mode !== "play" || thumb !== null) return;
        thumb = e.pointerId;
        hold(zone, e);
        pad.classList.add("on");
        const p = spot(e);
        if (now[0] === "joystick") {
            at = {
                x: p.x,
                y: p.y
            };
        }
        steer(p);
    });
    zone.addEventListener("pointermove", e => {
        if (e.pointerId === thumb) steer(spot(e));
    });
    for (const t of [ "pointerup", "pointercancel", "lostpointercapture" ]) zone.addEventListener(t, e => {
        if (e.pointerId === thumb) rest();
    });
    for (const b of [ run, skip ]) {
        b.addEventListener("pointerdown", e => {
            e.preventDefault();
            e.stopPropagation();
            if (mode !== "play") return;
            hold(b, e);
            fingers.set(e.pointerId, b);
            holding.add(b);
            b.classList.add("down");
            if (b === run) drive(); else GNG.tap();
        });
        for (const t of [ "pointerup", "pointercancel", "lostpointercapture" ]) b.addEventListener(t, e => {
            if (fingers.get(e.pointerId) === b) {
                fingers.delete(e.pointerId);
                lift(b);
            }
        });
    }
    for (const el of [ zone, run, skip ]) for (const t of [ "touchstart", "touchmove" ]) el.addEventListener(t, e => {
        if (e.cancelable) e.preventDefault();
    }, {
        passive: false
    });
    pad.addEventListener("contextmenu", e => e.preventDefault());
    addEventListener("blur", letGo);
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) letGo();
    });
    let mode = "", since = 0, size = "";
    function look() {
        const G = window.GAME, b = document.body.classList, tilting = G.steer === "tilt" && G.tilt && G.tilt.live;
        const use = own && touch.matches && !tilting && b.contains("playing") && !b.contains("navopen") && !b.contains("paged");
        const m = !use ? "off" : G.state === "play" ? G.stop ? "stop" : "play" : "open";
        if (m !== mode) {
            const was = mode;
            mode = m;
            since = performance.now();
            if (m === "play" || m === "stop") drive(); else letGo();
            pad.hidden = m === "off" || m === "open";
            pad.classList.toggle("wait", m === "stop");
            if (m === "play" || was === "off") size = "";
        }
        pad.classList.toggle("done", mode === "stop" && performance.now() - since > 600);
        if (!use) {
            if (window.GNG_edge) window.GNG_edge = null;
            size = "";
            return;
        }
        const s = [ innerWidth, innerHeight, G.VW, G.VH, turned(), now.join() ].join();
        if (s !== size) {
            const h = pad.hidden;
            pad.hidden = false;
            place();
            pad.hidden = h;
            if (W && H) size = s;
        }
    }
    (function loop() {
        look();
        requestAnimationFrame(loop);
    })();
    const steerBox = document.querySelector("#nav .steer");
    if (steerBox) steerBox.append(chooser());
    mark();
    if (touch.matches && own && !kept && !document.documentElement.classList.contains("gng-app")) {
        const ask = document.createElement("div");
        ask.id = "padAsk";
        ask.setAttribute("role", "dialog");
        ask.setAttribute("aria-modal", "true");
        ask.setAttribute("aria-labelledby", "padAskT");
        const box = document.createElement("div");
        box.className = "box";
        box.innerHTML = `<h2 id="padAskT">How do you want to steer?</h2><p>You can change it any time in the Menu.</p>`;
        box.append(chooser(() => {
            ask.remove();
        }));
        ask.append(box);
        document.body.append(ask);
        for (const t of [ "keydown", "pointerdown" ]) ask.addEventListener(t, e => e.stopPropagation());
    }
    window.GNG_PAD = {
        use(name) {
            const c = ALL.find(a => a.join("-") === name);
            if (c) use(c);
        },
        get now() {
            return now.join("-");
        },
        get kept() {
            return !!kept;
        },
        get mode() {
            return mode;
        },
        get push() {
            return {
                ...push
            };
        },
        get spots() {
            const c = el => {
                const r = el.getBoundingClientRect();
                return {
                    x: r.left + r.width / 2,
                    y: r.top + r.height / 2,
                    w: r.width,
                    h: r.height
                };
            };
            const r = pad.getBoundingClientRect(), o = turned(), x = home.x - W / 2, y = home.y - H / 2;
            return {
                pad: {
                    x: r.left + r.width / 2 + (o ? -y : x),
                    y: r.top + r.height / 2 + (o ? x : y),
                    r: R
                },
                run: c(run),
                skip: c(skip)
            };
        }
    };
})();