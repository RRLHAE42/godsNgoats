// ============================================================
//  FLOORS  -  Kelly's new floor pack (Dec 28: "I love your new floor packs. Use them throughout.")
//  One picture set for every kind of ground, and the round, inked edge a patch of special ground gets. Pictures only: speeds
//  and who may walk where stay in terrain.js. Pictures: terrain/art/floors/ (256 x 256, they repeat with no seam; the takes
//  -1, -2, -3 of one floor share the same edge, so they mix).
//  Kept as they were, at Kelly's word: the meadow path and its winter look (terrain/art/meadow-path-*, snow-path-*).
//  AI assumptions she has seen and said yes to: the look, colors and names, Mud A, the round edges.
//
//  How a level uses it (load after terrain.js):  <script src="../terrain/floors.js"></script>
//    v2 engine levels: assets.js says   ground: { path: "ash-path", on: { mud: "underworld-mud", lava: "lava" } }
//                      drawTiles calls  FLOORS.engine(E)  once, before its loop, and the loop draws only walls and pieces
//    any other engine: FLOORS.paint(ctx, { T, W, H, path, on, kind: (x, y) => tile kind, wall: (x, y) => true for a wall })
//    by land name (terrain.js "lands"): FLOORS.LANDS[land] is a ready { path, on }
// ============================================================
(() => {
  const DIR = "../terrain/art/floors/", OLD = "../terrain/art/";
  // name: [how many takes, its plain color (shown until the picture has loaded), edge line, lip]; no edge line = drawn square, as it is
  const F = {
    "meadow-path": [3, "#ecb15c"], "snow-path": [3, "#dfe3ea"],
    "ash-path": [3, "#bdb4c2"], "forest-path": [3, "#c3bd7e"], "pine-path": [3, "#aebca4"], "grass-path": [3, "#a9cd74"], "mountain-path": [3, "#c4bfb6"],
    "sand-path": [3, "#f0d8a2"], "vineyard-path": [3, "#c89c78"], "orchard-path": [3, "#e2d4ba"], "egg-path": [3, "#ecd9bd"], "race-track": [3, "#e0a377"], "night-path": [3, "#98a3c2"],
    "mud": [2, "#a87650", "#3a2415", "#c79a72"], "mud-b": [2, "#a87650", "#3a2415", "#c79a72"], "underworld-mud": [2, "#9e8aab", "#2b1d38", "#b7a4c4"],
    "quicksand": [2, "#e2bd7c", "#8a5f2c", "#efcf96"], "spilled-honey": [2, "#f0a62c", "#5b3208", "#ffcf6a"], "toffee": [1, "#e59f42", "#5b3208", "#ffd48a"],
    "shallow-water": [2, "#a5dfdf", "#3b7f8c", "#e9f7f2"], "marsh-water": [2, "#9db98a", "#39502c", "#c4d3a4"], "deep-water": [2, "#3da5cf", "#174c66", "#d8f1f8"],
    "dry-riverbed": [2, "#dcb27c", "#8f6536", "#f1d5a8"], "ice": [2, "#bfe2f3", "#5c93b5", "#f4fbff"],
    "pond-frozen": [2, "#86c4e4", "#4b86ab", "#f4fbff"], "pond-freezing": [1, "#3da5cf", "#1d5673", "#f4fbff"],
    "spilled-wine": [2, "#b64a78", "#4a1530", "#d98aae"], "dance-floor": [1, "#f3d9b0", "#3a2020", "#fbe9cb"],
    "lava": [2, "#f4681c", "#2b1212", "#ffd34a"], "pink-lava": [2, "#f04a92", "#2e1224", "#ffc4dd"], "cooled-lava": [1, "#bba6ae", "#6d5661", "#e0a9bd"],
    "field-bare": [2, "#dba06c"], "field-planted": [2, "#dba06c"], "field-sprouting": [2, "#dba06c"], "field-grown": [2, "#dba06c"], "field-overgrown": [2, "#5c9a34"],
    "agora-floor": [1, null], "web": [1, null], "web-clear": [1, null], "moonlight-pool": [1, null], "moonlight-pool-clear": [1, null]
  };
  const files = n => { const [k] = F[n], d = n === "meadow-path" || n === "snow-path" ? OLD : DIR; return k === 1 ? [d + n + ".png"] : Array.from({ length: k }, (_, i) => `${d}${n}-${i + 1}.png`); };
  // the ground for each land in terrain.js. Deep water ("water-full") and the rest keep the level's own rules.
  const water = { "water-full": "deep-water", "water-partial": "shallow-water", "water-dry": "dry-riverbed", "water-still": "deep-water", stagnant: "marsh-water" };
  const LANDS = {
    meadow: { path: "meadow-path", on: { mud: "mud" } }, "winter-meadow": { path: "snow-path", on: { mud: "ice" } }, grove: { path: "meadow-path", on: { mud: "mud" } },
    underworld: { path: "ash-path", on: { mud: "underworld-mud", lava: "lava", "hardened-lava": "cooled-lava", "pink-lava": "pink-lava" } },
    "underworld-stone": { path: "mountain-path", on: { quicksand: "quicksand", mud: "mud" } },
    "deep-forest": { path: "forest-path", on: { mud: "mud" } }, "pine-forest": { path: "pine-path", on: {} },
    andes: { path: "field-bare", on: { "potato-bare": "field-bare", "potato-planted": "field-planted", "potato-sprouting": "field-sprouting", "potato-grown": "field-grown", "potato-overgrown": "field-overgrown", ...water } },
    marsh: { path: "sand-path", on: { mud: "mud", quicksand: "quicksand", ...water } }, highland: { path: "mountain-path", on: { mud: "mud", quicksand: "quicksand", ...water } },
    desert: { path: "sand-path", on: { quicksand: "quicksand", ...water } }, steppe: { path: "grass-path", on: { mud: "mud", ...water } },
    vineyard: { path: "vineyard-path", on: { mud: "mud", wine: "spilled-wine" } }, orchard: { path: "orchard-path", on: { mud: "mud" } }, oakwood: { path: "forest-path", on: { mud: "spilled-honey" } },
    egg: { path: "egg-path", on: { mud: "mud" } }, mountain: { path: "mountain-path", on: { mud: "mud" } }, track: { path: "race-track", on: { mud: "mud" } }, "night-hill": { path: "night-path", on: { mud: "mud" } }
  };

  const IMG = {};
  const load = src => { if (IMG[src]) return IMG[src]; const im = new Image(); im.onload = () => { im.ok = true; }; im.src = src; return IMG[src] = im; };
  const get = src => { const im = load(src); return im.ok ? im : null; };
  const preload = names => [].concat(names).forEach(n => F[n] && files(n).forEach(load));
  const hash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;   // the same steady pick as the engines' tileHash
  const pick = (n, x, y) => { const f = files(n); return f[hash(x, y) % f.length]; };

  // ---------- the round edge ----------
  // Each patch square is drawn from a small ready-made picture: the floor, cut to a soft round edge with a lip and an ink line.
  // Which edge it gets depends on its eight neighbors, so a level needs only a few dozen, each made once.
  const S = 160, M = 18, N = S + 2 * M, SIG = .11;
  const phi = z => { const t = 1 / (1 + .3275911 * Math.abs(z) / Math.SQRT2), e = 1 - t * (.254829592 + t * (-.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-z * z / 2); return z >= 0 ? (1 + e) / 2 : (1 - e) / 2; };
  const COL = [-1, 0, 1].map(d => Float32Array.from({ length: N }, (_, i) => { const u = (i + .5 - M) / S; return phi((u - d) / SIG) - phi((u - d - 1) / SIG); }));
  const mk = () => { const c = document.createElement("canvas"); c.width = c.height = N; return c; };
  const MASKS = {}, SPRITES = {};
  // bits: 9 flags, left to right and top to bottom, 1 where that neighbor is the same patch (or a wall beside it, which hides the
  // join); 9 more for which of them are walls. own: a real patch square; false: the part of the patch that runs under a wall,
  // drawn a little smaller so it never shows past the wall
  function masks(bits, own) {
    const key = bits + (own ? "o" : "w"); if (MASKS[key]) return MASKS[key];
    const inn = (dx, dy) => bits >> ((dy + 1) * 3 + dx + 1) & 1, wal = (dx, dy) => bits >> ((dy + 1) * 3 + dx + 10) & 1, cuts = own ? [.36, .52, .7] : [.8, .92, .97], out = cuts.map(() => new Uint8ClampedArray(N * N));
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const rx = i < M ? -1 : i >= M + S ? 1 : 0, ry = j < M ? -1 : j >= M + S ? 1 : 0;
      if (rx || ry) { const far = Math.max(rx < 0 ? M - i : rx ? i - M - S + 1 : 0, ry < 0 ? M - j : ry ? j - M - S + 1 : 0); if ((inn(rx, ry) || !own || (rx && ry && (wal(rx, 0) || wal(0, ry)))) && far > 1) continue; }
      let f = 0; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) if (inn(a - 1, b - 1)) f += COL[a][i] * COL[b][j];
      cuts.forEach((lo, n) => { out[n][j * N + i] = Math.max(0, Math.min(1, (f - lo) * S * .3 + .5)) * 255; });
    }
    return MASKS[key] = out.map(a => { const c = mk(), x = c.getContext("2d"), d = x.createImageData(N, N); for (let i = 0; i < a.length; i++) d.data[i * 4 + 3] = a[i]; x.putImageData(d, 0, 0); return c; });
  }
  function patchSprite(name, src, bits, own) {
    const key = src + bits + own; if (SPRITES[key]) return SPRITES[key];
    const im = get(src); if (!im) return null;
    const [, , ink, lip] = F[name], [a, b, c] = masks(bits, own), out = mk(), ox = out.getContext("2d");
    const lay = (mask, fn) => { const k = mk(), x = k.getContext("2d"); fn(x); x.globalCompositeOperation = "destination-in"; x.drawImage(mask, 0, 0); ox.drawImage(k, 0, 0); };
    lay(a, x => { x.fillStyle = ink; x.fillRect(0, 0, N, N); });
    lay(b, x => { x.fillStyle = lip; x.fillRect(0, 0, N, N); });
    lay(c, x => { x.imageSmoothingQuality = "high"; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) x.drawImage(im, M + u * S, M + v * S, S, S); });
    return SPRITES[key] = out;
  }

  // ---------- painting ----------
  // o: { T, W, H, path: a floor name (or a list of picture files), on: { tile kind: floor name }, kind(x, y), wall(x, y) }
  // Draws every square's path, then the patches. Walls, ponds, the pen and everything else are the level's, drawn after.
  function paint(ctx, o) {
    const { T, W, H, on = {} } = o;
    let x0 = 0, x1 = W, y0 = 0, y1 = H;   // only what is on screen
    const m = ctx.getTransform && ctx.getTransform();
    if (m && m.a > 0 && m.d > 0 && !m.b && !m.c && ctx.canvas) {
      x0 = Math.max(0, Math.floor(-m.e / m.a / T) - 1); x1 = Math.min(W, Math.ceil((ctx.canvas.width - m.e) / m.a / T) + 1);
      y0 = Math.max(0, Math.floor(-m.f / m.d / T) - 1); y1 = Math.min(H, Math.ceil((ctx.canvas.height - m.f) / m.d / T) + 1);
    }
    const list = Array.isArray(o.path) ? o.path : null, plain = list ? "#d8c8a4" : F[o.path][1];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const im = get(list ? list[hash(x, y) % list.length] : pick(o.path, x, y));
      if (im) ctx.drawImage(im, x * T, y * T, T + .5, T + .5); else { ctx.fillStyle = plain; ctx.fillRect(x * T, y * T, T + .5, T + .5); }
    }
    const name = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? null : on[o.kind(x, y)] || null;
    const wall = (x, y) => x >= 0 && y >= 0 && x < W && y < H && o.wall && o.wall(x, y);
    const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    // a wall beside a patch hides the join: the patch runs on under it
    const under = (x, y, n) => wall(x, y) && SIDES.some(([a, b]) => name(x + a, y + b) === n);
    const e = M / S * T, size = N / S * T;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const own = name(x, y), names = own ? [own] : wall(x, y) ? [...new Set(SIDES.map(([a, b]) => name(x + a, y + b)).filter(n => n && F[n][2]))] : [];
      for (const n of names) {
        const src = pick(n, x, y);
        if (!F[n][2]) { const im = get(src); if (im) ctx.drawImage(im, x * T, y * T, T + .5, T + .5); else if (F[n][1]) { ctx.fillStyle = F[n][1]; ctx.fillRect(x * T, y * T, T + .5, T + .5); } continue; }
        let bits = 16; const bit = (a, b) => 1 << ((b + 1) * 3 + a + 1), has = (a, b) => bits & bit(a, b);
        for (const [a, b] of SIDES) if (name(x + a, y + b) === n) bits |= bit(a, b); else if (under(x + a, y + b, n)) bits |= bit(a, b) | bit(a, b) << 9;
        for (const a of [-1, 1]) for (const b of [-1, 1]) if (name(x + a, y + b) === n || (has(a, 0) && has(0, b) && under(x + a, y + b, n))) bits |= bit(a, b);   // a wall on the corner counts only where it can't bend the edge
        const sp = patchSprite(n, src, bits, !!own);
        if (sp) ctx.drawImage(sp, x * T - e, y * T - e, size, size); else { ctx.fillStyle = F[n][1]; ctx.fillRect(x * T, y * T, T + .5, T + .5); }
      }
    }
  }
  // one picture on one square (a web, the agora stone)
  function one(ctx, n, x, y, T, over = 0) { const im = get(pick(n, x, y)); if (im) ctx.drawImage(im, x * T, y * T, T + over, T + over); return !!im; }
  // the shared version 2 engine: E is what the engine hands a god. The level's assets say ground: { path, on }.
  function engine(E, o = {}) {
    const g = Object.assign({}, E.assets.ground, o), push = E.push, W = E.W;
    const raw = (x, y) => { const i = y * W + x; return push.has(i) ? push.under(i) : E.grid[i]; };
    paint(E.ctx, { T: E.T, W, H: E.H, path: g.path, on: g.on, kind: g.kind || raw, wall: (x, y) => E.grid[y * W + x] === "wall" && !push.has(y * W + x) });
  }
  window.FLOORS = { F, LANDS, files, pick, preload, paint, one, engine, get, hash };
})();
