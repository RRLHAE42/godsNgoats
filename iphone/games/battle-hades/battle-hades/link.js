window.LINK = (() => {
    const send = m => {
        try {
            webkit.messageHandlers.goats.postMessage({
                link: m
            });
        } catch (_) {
            if (window.GNG_HOST) window.GNG_HOST({
                link: m
            });
        }
    };
    let o = {}, at = null, said = "", want = false;
    const none = () => ({
        x: 0,
        y: 0,
        act: false
    });
    const change = () => {
        if (o.change) o.change();
    };
    const L = {
        can: true,
        on: false,
        out: none(),
        wants: null,
        again: false,
        start(opts) {
            o = opts;
        },
        quiet() {},
        open() {
            if (!want) {
                want = true;
                send({
                    do: "open"
                });
            }
        },
        close() {
            if (want) {
                want = false;
                L.on = false;
                L.out = none();
                at = null;
                send({
                    do: "close"
                });
            }
        },
        tell(m) {
            if (!want) return;
            const s = JSON.stringify(m);
            if (s !== said) {
                said = s;
                send({
                    do: "tell",
                    text: s
                });
            }
        },
        panel(el) {
            const d = el("div", "qr");
            if (L.on) {
                d.append(el("p", "ok", "Their phone is in."));
                return d;
            }
            if (!at) d.append(el("p", "", "Getting the code ready.")); else if (!at.url) d.append(el("p", "bad", "Connect this phone to Wi-Fi first. Both phones need the same Wi-Fi.")); else {
                const im = el("img");
                im.src = at.qr;
                im.alt = "A code to scan";
                d.append(im, el("p", "", "Scan this with the other phone's camera. Both phones need the same Wi-Fi."), el("p", "url", at.url.replace("http://", "")));
            }
            return d;
        },
        at(i) {
            at = i;
            change();
        },
        joined(on) {
            if (on === L.on) return;
            L.on = on;
            L.out = none();
            said = "";
            change();
        },
        from(x, y, act) {
            L.out.x = x;
            L.out.y = y;
            L.out.act = act;
        },
        role(r) {
            L.wants = r;
            change();
        },
        more() {
            L.again = true;
            change();
        }
    };
    return L;
})();