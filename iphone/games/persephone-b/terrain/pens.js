(() => {
    const GATE = "flat";
    let DIR = "../terrain/art/pens/";
    const pic = (season, n) => DIR + (season === "winter" ? "winter/" : "summer/") + n + ".png";
    function piece(ctx, im, x, y, T, flip, n = 1) {
        if (!im) return;
        const s = T * n;
        if (flip) {
            ctx.save();
            ctx.translate(x * T + s, y * T);
            ctx.scale(-1, 1);
            ctx.drawImage(im, 0, 0, s, s);
            ctx.restore();
        } else ctx.drawImage(im, x * T, y * T, s, s);
    }
    const gateAt = b => ({
        x: b.x + b.w,
        y: b.y
    });
    const onRing = (b, x, y) => !!b && x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + b.h && !(x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
    function drawPen(ctx, art, season, b, T, k) {
        const get = n => art(pic(season, n)), x0 = b.x - 1, y0 = b.y - 1, x1 = b.x + b.w, y1 = b.y + b.h, g = gateAt(b);
        const floor = get("07-pen-floor");
        ctx.save();
        ctx.beginPath();
        ctx.rect((x0 + .5) * T, (y0 + .6) * T, (b.w + 1) * T, (b.h + 1.3) * T);
        ctx.clip();
        if (floor) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) ctx.drawImage(floor, x * T, y * T, T + .5, T + .5); else {
            ctx.fillStyle = "#e8c77e";
            ctx.fillRect(x0 * T, y0 * T, (b.w + 2) * T, (b.h + 2) * T);
        }
        ctx.restore();
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            if (!onRing(b, x, y) || x === g.x && y === g.y) continue;
            const side = x === x0 || x === x1, end = y === y0 || y === y1;
            piece(ctx, get(side && end ? y === y0 ? "03-fence-corner-top" : "04-fence-corner-bottom" : side ? "02-fence-along" : "01-fence-straight"), x, y, T, side && x === x1);
        }
        if (GATE === "slide") piece(ctx, get("05-gate-side-shut"), g.x, g.y + k, T); else piece(ctx, get(k < .25 ? "05-gate-side-shut" : k < .75 ? "10-gate-side-opening" : "06-gate-side-open"), g.x, g.y, T);
    }
    const drawFence = (ctx, art, season, x, y, T, along) => piece(ctx, art(pic(season, along ? "02-fence-along" : "01-fence-straight")), x, y, T);
    function drawShrine(ctx, art, season, x, y, T, used) {
        piece(ctx, art(pic(season, "08-shrine")), x, y, T, false, 2);
        if (used) {
            ctx.save();
            ctx.fillStyle = "rgba(255,200,30,.85)";
            ctx.beginPath();
            ctx.ellipse((x + 1) * T, (y + 1.46) * T, T * .7, T * .225, 0, 0, 7);
            ctx.fill();
            ctx.restore();
        }
    }
    function viaGate(b, g, to) {
        const d = gateAt(b), line = d.x, inside = o => o.x < line, my = d.y + .5;
        if (inside(g) === inside(to) && !(to.x < line + 1 && to.y >= d.y + 1 && !inside(to))) return to;
        const lined = Math.abs(g.y - my) < .2, inDoor = g.x >= line && g.x < line + 1 && g.y < d.y + 1;
        if (inside(to)) return lined || inDoor ? {
            x: line - .4,
            y: my
        } : {
            x: line + 1.4,
            y: my
        };
        if (inside(g)) return lined ? {
            x: line + .6,
            y: my
        } : {
            x: line - .45,
            y: my
        };
        return to;
    }
    const NAMES = [ "01-fence-straight", "02-fence-along", "03-fence-corner-top", "04-fence-corner-bottom", "05-gate-side-shut", "06-gate-side-open", "07-pen-floor", "08-shrine", "10-gate-side-opening", "14-whole-pen-shut" ];
    const filesOf = names => [ "summer", "winter" ].flatMap(s => names.map(n => pic(s, n)));
    window.PENS = {
        GATE: GATE,
        files: filesOf(NAMES),
        use(dir) {
            DIR = dir;
            this.files = filesOf(NAMES.filter(n => n !== "08-shrine"));
        },
        pic: pic,
        piece: piece,
        gateAt: gateAt,
        onRing: onRing,
        drawPen: drawPen,
        drawFence: drawFence,
        drawShrine: drawShrine,
        viaGate: viaGate
    };
})();