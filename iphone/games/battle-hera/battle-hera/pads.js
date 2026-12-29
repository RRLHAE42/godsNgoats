(() => {
    const NS = "http://www.w3.org/2000/svg", mk = (t, a, up) => {
        const e = document.createElementNS(NS, t);
        for (const k in a) e.setAttribute(k, a[k]);
        if (up) up.append(e);
        return e;
    };
    const css = document.createElement("style");
    css.textContent = `.pad{position:absolute;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;cursor:pointer}.pad svg{display:block;width:100%;height:100%;overflow:visible;pointer-events:none}.pad.stick{border-radius:50%}\n.pad.button{border:3px solid #0b0805;border-radius:50%;display:grid;place-items:center;font:800 16px/1 Inter,system-ui,sans-serif;color:#1d1b18;opacity:.86;padding:0;min-height:0}.pad.button.down{opacity:1;box-shadow:0 0 0 4px #fff}.pad.button::after{content:"";position:absolute;inset:-10px;border-radius:50%}`;
    document.head.append(css);
    function make(box, o) {
        const stick = document.createElement("div"), btn = document.createElement("div");
        stick.className = "pad stick";
        btn.className = "pad button";
        stick.setAttribute("role", "group");
        stick.setAttribute("aria-label", "Move");
        btn.setAttribute("role", "button");
        btn.textContent = o.label || "";
        btn.style.background = o.color;
        if (o.ink) btn.style.color = o.ink;
        box.append(stick, btn);
        const pad = {
            out: {
                x: 0,
                y: 0,
                act: false
            },
            kind: o.kind
        };
        let finger = null, thumb = null, R = 60, at = {
            x: 0,
            y: 0
        };
        function paint() {
            stick.textContent = "";
            const s = mk("svg", {
                viewBox: "-100 -100 200 200"
            }, stick);
            mk("circle", {
                r: 96,
                fill: "#14240f",
                "fill-opacity": .5,
                stroke: finger === null ? "#fbf6e6" : o.color,
                "stroke-width": 6
            }, s);
            if (pad.kind === "arrows") {
                for (const [i, [x, y]] of [ [ 1, 0 ], [ 0, 1 ], [ -1, 0 ], [ 0, -1 ] ].entries()) mk("path", {
                    d: "M36 -26L84 0L36 26Z",
                    transform: `rotate(${i * 90})`,
                    fill: x && Math.sign(at.x) === x || y && Math.sign(at.y) === y ? o.color : "#fbf6e6",
                    stroke: "#0b0805",
                    "stroke-width": 5,
                    "stroke-linejoin": "round"
                }, s);
            } else mk("circle", {
                cx: at.x * 56,
                cy: at.y * 56,
                r: 42,
                fill: o.color,
                stroke: "#0b0805",
                "stroke-width": 5
            }, s);
        }
        const local = e => {
            const b = stick.getBoundingClientRect(), x = e.clientX - (b.left + b.width / 2), y = e.clientY - (b.top + b.height / 2);
            return o.turned && o.turned() ? [ y, -x ] : [ x, y ];
        };
        function move(e) {
            const [x, y] = local(e), d = Math.hypot(x, y), far = d / R;
            let v;
            if (pad.kind === "arrows") {
                if (far < .2) v = [ 0, 0 ]; else {
                    const ax = Math.abs(x), ay = Math.abs(y), slant = Math.min(ax, ay) > Math.max(ax, ay) * .55;
                    v = [ slant || ax >= ay ? Math.sign(x) : 0, slant || ay > ax ? Math.sign(y) : 0 ];
                }
                at = {
                    x: v[0],
                    y: v[1]
                };
                const n = Math.hypot(...v) || 1;
                pad.out.x = v[0] / n;
                pad.out.y = v[1] / n;
            } else {
                const k = Math.min(1, far);
                at = d ? {
                    x: x / d * k,
                    y: y / d * k
                } : {
                    x: 0,
                    y: 0
                };
                const s = far < .16 ? 0 : .4 + .6 * Math.min(1, (far - .16) / .6);
                pad.out.x = d ? x / d * s : 0;
                pad.out.y = d ? y / d * s : 0;
            }
            paint();
            if (o.change) o.change(pad.out);
        }
        function rest() {
            finger = null;
            at = {
                x: 0,
                y: 0
            };
            pad.out.x = pad.out.y = 0;
            paint();
            if (o.change) o.change(pad.out);
        }
        const press = on => {
            pad.out.act = on;
            btn.classList.toggle("down", on);
            if (!on) thumb = null;
            if (o.change) o.change(pad.out);
        };
        stick.addEventListener("pointerdown", e => {
            if (finger !== null) return;
            e.preventDefault();
            finger = e.pointerId;
            try {
                stick.setPointerCapture(finger);
            } catch (_) {}
            move(e);
        });
        stick.addEventListener("pointermove", e => {
            if (e.pointerId === finger) move(e);
        });
        btn.addEventListener("pointerdown", e => {
            e.preventDefault();
            thumb = e.pointerId;
            try {
                btn.setPointerCapture(thumb);
            } catch (_) {}
            press(true);
        });
        for (const t of [ "pointerup", "pointercancel", "lostpointercapture" ]) {
            stick.addEventListener(t, e => {
                if (e.pointerId === finger) rest();
            });
            btn.addEventListener(t, e => {
                if (e.pointerId === thumb) press(false);
            });
        }
        for (const el of [ stick, btn ]) {
            el.addEventListener("contextmenu", e => e.preventDefault());
            el.addEventListener("touchstart", e => e.preventDefault(), {
                passive: false
            });
        }
        pad.place = (s, b) => {
            R = s.r;
            for (const [e, q] of [ [ stick, s ], [ btn, b ] ]) Object.assign(e.style, {
                left: q.x - q.r + "px",
                top: q.y - q.r + "px",
                width: q.r * 2 + "px",
                height: q.r * 2 + "px"
            });
            btn.style.fontSize = Math.max(12, b.r * .4) + "px";
            paint();
        };
        pad.letGo = () => {
            rest();
            press(false);
        };
        pad.set = k => {
            pad.kind = k;
            rest();
        };
        pad.label = t => {
            btn.textContent = t;
        };
        pad.remove = () => {
            stick.remove();
            btn.remove();
        };
        pad.stick = stick;
        pad.btn = btn;
        paint();
        return pad;
    }
    window.PADS = {
        make: make
    };
})();