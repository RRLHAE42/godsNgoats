window.GNG_PLAYER = true;

document.documentElement.classList.add("player");

(() => {
    const GODS = [ [ "hades-final", "Hades (final level)", "hades" ] ];
    const MENU = "../index.html";
    const here = location.pathname.split("/").filter(p => p && p !== "index.html").pop();
    const make = (tag, cls, text) => {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text) e.textContent = text;
        return e;
    };
    const css = make("style");
    css.textContent = `\n.chip[hidden]{display:none!important}\n#navOpen{min-height:44px;padding:6px 18px;font-size:16px;order:3}\nbody.phone #navOpen{min-height:34px;padding:2px 14px;font-size:14px}\nbody.phone header{align-items:center;flex-wrap:nowrap}\n#nav{position:fixed;inset:0;z-index:50;background:rgba(12,26,10,.94);overflow:auto;-webkit-overflow-scrolling:touch;padding:16px max(3vw,12px) 28px}\n#nav[hidden]{display:none}\n#nav .in{max-width:1000px;margin:0 auto}\n#nav .top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px}\n#nav h2{font:400 28px/1.1 Marcellus,Georgia,serif;margin:0 auto 0 0;color:#fbf6e6}\n#nav a{color:#1d1b18;text-decoration:none}\n#nav .main,#nav .keep{display:inline-flex;align-items:center;min-height:44px;padding:6px 18px;border:3px solid #0b0805;border-radius:999px;font:700 16px Inter,system-ui,sans-serif;background:#f2c230}\n#nav .keep{background:#fff}\n#nav .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}\n#nav .g{display:flex;align-items:center;gap:10px;min-height:60px;padding:6px 10px;background:#fbf6e6;border:3px solid #0b0805;border-radius:12px;font:700 15px/1.2 Inter,system-ui,sans-serif}\n#nav .g img,#nav .g i{width:44px;height:44px;flex:none;object-fit:contain;border-radius:50%;background:#efe6c4}\n#nav .g i{background:radial-gradient(circle,#fff4cf 0 40%,#f2c230 42%)}\n#nav .g small{display:block;font-weight:600;font-size:12px;color:#7a4f00}\n#nav .g[aria-current]{background:#f2e3a6}\n#nav a:focus-visible,#nav button:focus-visible{outline:3px solid #fff;outline-offset:2px}\n#nav .logo{height:64px;width:auto;flex:none}\nbody.phone #nav .logo{height:44px}\n.card .brandmark{display:block;width:130px;height:auto;margin:0 0 4px}\nbody.phone .card .brandmark{width:70px;margin:0 0 2px}\n@media(max-width:640px){.card .brandmark{width:90px;margin:0 auto 4px}}`;
    document.head.append(css);
    let target = "_self";
    try {
        if (window.top !== window.self && window.top.location.origin === location.origin) target = "_top";
    } catch (_) {}
    const link = (href, cls, text) => {
        const a = make("a", cls, text);
        a.href = href;
        a.target = target;
        return a;
    };
    const btn = make("button", "", "Menu");
    btn.id = "navOpen";
    btn.type = "button";
    btn.setAttribute("aria-label", "Menu: pick a different god");
    btn.setAttribute("aria-haspopup", "dialog");
    document.querySelector("header").append(btn);
    const nav = make("div");
    nav.id = "nav";
    nav.hidden = true;
    nav.setAttribute("role", "dialog");
    nav.setAttribute("aria-modal", "true");
    nav.setAttribute("aria-label", "Pick a different god");
    const inn = make("div", "in"), top = make("div", "top"), grid = make("div", "grid");
    const keep = make("button", "keep", "Keep playing");
    keep.type = "button";
    const logo = make("img", "logo");
    logo.src = "../terrain/art/brand/logo-small.png";
    logo.alt = "Gods N Goats";
    top.append(logo, make("h2", "", "Pick a god"), link(MENU, "main", "Main menu"), keep);
    for (const [id, name, pic, lofi] of GODS) {
        const a = link("../" + id + "/index.html", "g"), t = make("span", "", name);
        if (pic) {
            const im = make("img");
            im.src = "../" + id + "/art/clean/" + pic + ".png";
            im.alt = "";
            im.loading = "lazy";
            a.append(im);
        } else a.append(make("i"));
        if (id === here) {
            a.setAttribute("aria-current", "page");
            t.append(make("small", "", "You're here"));
        } else if (lofi) t.append(make("small", "", "Low fidelity"));
        a.append(t);
        grid.append(a);
    }
    inn.append(top, grid);
    nav.append(inn);
    document.body.append(nav);
    let wasFull = false;
    const full = on => {
        try {
            if (on) {
                const g = document.documentElement.requestFullscreen({
                    navigationUI: "hide"
                });
                if (g && g.then) g.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape")).catch(() => {});
            } else if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
        } catch (_) {}
    };
    const show = on => {
        if (on) {
            wasFull = !!document.fullscreenElement;
            if (wasFull) full(false);
        } else if (wasFull) {
            wasFull = false;
            full(true);
        }
        nav.hidden = !on;
        window.levelPaused = on;
        document.body.classList.toggle("navopen", on);
        nav.scrollTop = 0;
        window.dispatchEvent(new Event("resize"));
        if (on) keep.focus(); else {
            btn.blur();
            window.dispatchEvent(new Event("levelresume"));
        }
    };
    btn.addEventListener("click", () => show(true));
    keep.addEventListener("click", () => show(false));
    window.addEventListener("keydown", e => {
        if (!nav.hidden) {
            if (e.key === "Escape") show(false);
            e.stopPropagation();
        } else if (e.target === btn && (e.key === "Enter" || e.key === " ")) e.stopPropagation();
    }, true);
    window.addEventListener("pageshow", e => {
        if (e.persisted && !nav.hidden) show(false);
    });
})();

(() => {
    const KEY = "gngTV";
    const get = () => {
        try {
            return localStorage.getItem(KEY) === "1";
        } catch (_) {
            return !!window.GNG_TV;
        }
    };
    const set = on => {
        window.GNG_TV = on;
        try {
            if (on) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY);
        } catch (_) {}
        if (window.TERRAIN && TERRAIN.steer) TERRAIN.steer._tv = on;
        window.dispatchEvent(new Event("gngtv"));
    };
    const css = document.createElement("style");
    css.textContent = `\n.tvmode{display:flex;align-items:center;gap:10px;min-height:44px;margin:6px 0 4px;padding:4px 12px;border:2px solid #0b0805;border-radius:14px;background:#fbf6e6;color:#1d1b18;font:700 15px/1.3 Inter,system-ui,sans-serif;cursor:pointer;text-align:left}\n.tvmode input{width:24px;height:24px;flex:none;margin:0;accent-color:#2c5424}\n.tvmode small{display:block;font-weight:500;font-size:13px;color:#4a4036}\n.tvmode:focus-within{outline:3px solid #2c5424;outline-offset:2px}\nbody.phone .card .tvmode{font-size:13px;min-height:40px;padding:2px 10px;margin:4px 0 2px}\nbody.phone .card .tvmode small{font-size:12px}\n#nav .tvmode{margin:0 0 14px;background:#fbf6e6}`;
    document.head.append(css);
    const boxes = [];
    const make = () => {
        const l = document.createElement("label"), i = document.createElement("input"), t = document.createElement("span"), s = document.createElement("small");
        l.className = "tvmode";
        i.type = "checkbox";
        i.checked = get();
        t.textContent = "Playing on a TV?";
        const say = () => {
            s.textContent = i.checked ? "On: hold the phone sideways, tipped toward you a little, and tilt gently, like flying a drone. A small tilt is full speed; hold still to stop." : "Off: on the phone's own screen the shepherd rolls like a marble.";
        };
        say();
        t.append(s);
        l.append(i, t);
        i.addEventListener("change", () => {
            set(i.checked);
            for (const b of boxes) {
                b.i.checked = i.checked;
                b.say();
            }
        });
        l.addEventListener("pointerdown", e => e.stopPropagation());
        boxes.push({
            i: i,
            say: say
        });
        return l;
    };
    const touch = matchMedia("(pointer: coarse)").matches;
    const pick = document.getElementById("pickLabel");
    if (pick && touch) pick.before(make());
    const top = document.querySelector("#nav .top");
    if (top) top.after(make());
    window.addEventListener("gngtv", () => {
        const on = get();
        for (const b of boxes) {
            b.i.checked = on;
            b.say();
        }
    });
})();